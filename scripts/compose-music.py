"""
Composes Jollof Throne's five original background loops.
Pure synthesis with numpy (no samples, no loops from anywhere else), so the
music is 100% original and free to use. Needs ffmpeg to encode MP3.

  python3 scripts/compose-music.py

Writes assets/music/<track>.mp3 and src/data/musicTracks.ts.
Each MP3 holds its loop twice; the game loops the middle window, which is
seamless regardless of MP3 encoder padding.
"""
import numpy as np, subprocess, wave, os, tempfile

SR = 44100
ROOT = os.path.join(os.path.dirname(__file__), '..')

NOTE = {}
for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']):
    for octv in range(1, 7):
        NOTE[f'{n}{octv}'] = 440.0 * 2 ** ((i - 9) / 12 + (octv - 4))


# ---------- instruments ----------
def t(sec): return np.arange(int(sec * SR)) / SR
def env(n, a=0.002, d=0.2):
    x = np.arange(n) / SR
    return np.minimum(1, x / a) * np.exp(-x / d)

def kick(punch=110):
    x = t(0.35); f = punch * np.exp(-x * 18) + 42
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), 0.001, 0.12)

def tom(base, bend):  # talking-drum style pitch glide
    x = t(0.4); f = base * (1 + bend * np.exp(-x * 9))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.25 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return s * env(len(x), 0.002, 0.16)

def shaker(rng, acc, length=0.06):
    n = int(length * SR); w = np.diff(rng.standard_normal(n), prepend=0)
    return w * env(n, 0.004, 0.018) * acc

def clap(rng):
    n = int(0.18 * SR); w = rng.standard_normal(n)
    e = np.zeros(n)
    for k in (0, 0.012, 0.024):
        e += env(n, 0.001, 0.02) * (np.arange(n) >= int(k * SR))
    return np.diff(w, prepend=0) * (e * 0.5 + env(n, 0.001, 0.09) * 0.6)

def bell(freq, d=0.07):
    x = t(0.35)
    s = sum(a * np.sin(2 * np.pi * freq * r * x) for r, a in [(1, 1), (2.76, 0.5), (5.4, 0.25)])
    return s * env(len(x), 0.001, d)

def kalimba(freq, dur=0.6):
    x = t(dur)
    s = np.sin(2 * np.pi * freq * x) + 0.3 * np.sin(2 * np.pi * freq * 2.01 * x) * np.exp(-x * 30)
    return s * env(len(x), 0.002, 0.25)

def kora(freq, dur=0.9):  # harp-like pluck with soft overtones
    x = t(dur)
    s = sum(a * np.sin(2 * np.pi * freq * h * x) * np.exp(-x * (2 + h * 1.5)) for h, a in [(1, 1), (2, 0.45), (3, 0.22), (4, 0.1)])
    return s * env(len(x), 0.003, 0.6)

def guitar(freq, dur=0.45):  # Karplus-Strong plucked string: highlife-style picking
    n = int(dur * SR); p = max(2, int(SR / freq))
    rng = np.random.default_rng(int(freq))
    buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.996
    return out * env(n, 0.001, 0.35)

def stab(freq, dur=0.22):  # brassy synth stab
    x = t(dur)
    s = sum(np.sin(2 * np.pi * freq * h * x) / h for h in range(1, 9))
    return np.tanh(1.4 * s) * env(len(x), 0.004, 0.09)

def bass(freq, dur=0.45, grit=1.6):
    x = t(dur)
    s = np.sin(2 * np.pi * freq * x) + 0.35 * np.sin(4 * np.pi * freq * x)
    return np.tanh(grit * s) * env(len(x), 0.004, 0.22)

def logdrum(freq):  # Afrobeats/amapiano-style "log drum" bass hit
    x = t(0.5); f = freq * (1 + 0.6 * np.exp(-x * 30))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR)
    return np.tanh(2.2 * s) * env(len(x), 0.002, 0.25)


# ---------- arranger ----------
class Track:
    def __init__(self, bpm, bars=4, seed=7):
        self.step = 60 / bpm / 4
        self.loop = bars * 16 * self.step
        self.n = int(round(self.loop * SR))
        self.bars = bars
        self.buf = np.zeros(self.n)
        self.rng = np.random.default_rng(seed)

    def at(self, sig, step, gain=1.0):
        i = int(step * self.step * SR) % self.n
        end = i + len(sig)
        if end <= self.n:
            self.buf[i:end] += sig * gain
        else:  # wrap tails so the loop is seamless
            k = self.n - i
            self.buf[i:] += sig[:k] * gain
            self.buf[: end - self.n] += sig[k:] * gain

    def render(self, name, title, mood):
        mix = np.tanh(self.buf * 1.15)
        mix = mix / np.max(np.abs(mix)) * 0.85
        two = np.concatenate([mix, mix])
        out = os.path.join(ROOT, 'assets', 'music', f'{name}.mp3')
        with tempfile.TemporaryDirectory() as d:
            wav = os.path.join(d, 'loop.wav')
            with wave.open(wav, 'wb') as w:
                w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
                w.writeframes((two * 32767).astype('<i2').tobytes())
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-ac', '1', '-ar', '44100', '-b:a', '48k', out], check=True)
        print(f'{name:15s} {self.loop:6.3f}s  {os.path.getsize(out) // 1024:4d} KB  {mood}')
        return dict(id=name, title=title, mood=mood, loop=round(self.loop, 4))


tracks = []

# 1. Market Day: home screen. 108 BPM, kalimba, A minor pentatonic.
T = Track(108)
for bar in range(4):
    b = bar * 16
    for s in [0, 7, 10]: T.at(kick(), b + s, 0.9)
    for s, base, bend, g in [(4, 180, 0.6, 0.45), (12, 150, 0.9, 0.5), (14, 200, 0.4, 0.35)] + ([(15, 240, 0.5, 0.3)] if bar % 2 else []):
        T.at(tom(base, bend), b + s, g)
    for s in range(16): T.at(shaker(T.rng, 1.0 if s % 4 == 2 else 0.45), b + s, 0.22)
    for s, f in [(0, 820), (3, 820), (6, 610), (8, 820), (10, 610), (13, 820)]: T.at(bell(f), b + s, 0.16)
for s, n in [(0, 'E5'), (3, 'D5'), (6, 'C5'), (8, 'A4'), (11, 'C5'), (14, 'D5'), (16, 'E5'), (19, 'G4'), (22, 'A4'), (24, 'C5'), (27, 'A4'),
             (32, 'E5'), (35, 'D5'), (38, 'C5'), (40, 'A4'), (43, 'C5'), (46, 'E5'), (48, 'D5'), (51, 'C5'), (54, 'A4'), (56, 'G4'), (59, 'A4')]:
    T.at(kalimba(NOTE[n]), s, 0.32)
for bar, root in enumerate(['A3', 'A3', 'C4', 'G4']):
    for s, mul in [(0, 1), (6, 1), (8, 1.5), (14, 1)]: T.at(bass(NOTE[root] / 2 * mul), bar * 16 + s, 0.42)
tracks.append(T.render('market-day', 'Market Day', 'home'))

# 2. Harmattan Road: map & menus. 92 BPM, kora plucks, D major pentatonic, laid back.
T = Track(92, seed=11)
for bar in range(4):
    b = bar * 16
    for s in [0, 10]: T.at(kick(90), b + s, 0.6)
    T.at(tom(160, 0.5), b + 8, 0.28)
    for s in range(0, 16, 2): T.at(shaker(T.rng, 0.9 if s % 8 == 4 else 0.4, 0.08), b + s, 0.16)
arp = ['D4', 'F#4', 'A4', 'B4', 'D5', 'B4', 'A4', 'F#4']
chords = [['D4', 'F#4', 'A4'], ['B3', 'D4', 'F#4'], ['G3', 'B3', 'D4'], ['A3', 'E4', 'A4']]
for bar in range(4):
    root = chords[bar][0]
    for k in range(8):
        n = arp[k] if bar % 2 == 0 else arp[(k + 3) % 8]
        T.at(kora(NOTE[n]), bar * 16 + k * 2, 0.26)
    T.at(kora(NOTE[root] / 2, 1.6), bar * 16, 0.4)
    T.at(bass(NOTE[root] / 2, 0.8, 1.2), bar * 16, 0.3)
for s, n in [(4, 'A5'), (6, 'F#5'), (20, 'E5'), (22, 'D5'), (36, 'B4'), (38, 'D5'), (52, 'E5'), (54, 'F#5')]:
    T.at(kalimba(NOTE[n], 0.8), s, 0.18)
tracks.append(T.render('harmattan-road', 'Harmattan Road', 'map & menus'))

# 3. Party Smoke: campaign cook-offs. 118 BPM, Afrobeats-style claps + log drum + stabs, E minor.
T = Track(118, seed=23)
for bar in range(4):
    b = bar * 16
    for s in [0, 6, 10]: T.at(kick(120), b + s, 0.85)
    for s in [4, 12]: T.at(clap(T.rng), b + s, 0.35)
    for s in range(16): T.at(shaker(T.rng, 1.0 if s % 2 else 0.5), b + s, 0.2)
    for s, f in [(2, 900), (5, 900), (9, 680), (13, 900)]: T.at(bell(f, 0.05), b + s, 0.12)
    for s in [3, 7, 11, 14]: T.at(tom(210, 0.5), b + s, 0.22)
roots = ['E3', 'E3', 'C3', 'D3']
for bar, r in enumerate(roots):
    for s, mul in [(0, 1), (3, 1), (7, 1.5), (10, 1), (13, 1.335)]:
        T.at(logdrum(NOTE[r] * mul / 2), bar * 16 + s, 0.45)
for s, n in [(2, 'B4'), (6, 'G4'), (18, 'B4'), (22, 'A4'), (34, 'G4'), (38, 'E4'), (50, 'A4'), (54, 'B4')]:
    T.at(stab(NOTE[n]), s, 0.2)
for s, n in [(8, 'E5'), (9, 'G5'), (11, 'A5'), (40, 'D5'), (41, 'E5'), (43, 'G5')]:
    T.at(kalimba(NOTE[n], 0.4), s, 0.22)
tracks.append(T.render('party-smoke', 'Party Smoke', 'campaign cook-offs'))

# 4. Daily Special: Daily Challenge. 112 BPM, highlife-style guitar picking, G major.
T = Track(112, seed=31)
for bar in range(4):
    b = bar * 16
    for s in [0, 8]: T.at(kick(100), b + s, 0.75)
    for s in [4, 12]: T.at(tom(240, 0.3), b + s, 0.25)
    for s in range(16): T.at(shaker(T.rng, 0.9 if s % 4 == 2 else 0.35), b + s, 0.18)
    for s, f in [(0, 760), (3, 760), (6, 760), (10, 570), (12, 760)]: T.at(bell(f), b + s, 0.13)
pick = {0: ['G4', 'B4', 'D5', 'B4', 'G5', 'D5', 'B4', 'D5'], 1: ['C5', 'E5', 'G5', 'E5', 'C5', 'G4', 'E5', 'G5'],
        2: ['D5', 'F#5', 'A5', 'F#5', 'D5', 'A4', 'F#5', 'A5'], 3: ['G4', 'B4', 'D5', 'G5', 'D5', 'B4', 'A4', 'B4']}
for bar in range(4):
    for k, n in enumerate(pick[bar]):
        T.at(guitar(NOTE[n]), bar * 16 + k * 2 + (1 if k % 2 else 0), 0.3)
    T.at(bass(NOTE[pick[bar][0]] / 4, 0.5), bar * 16, 0.4)
    T.at(bass(NOTE[pick[bar][2]] / 4, 0.4), bar * 16 + 10, 0.32)
tracks.append(T.render('daily-special', 'Daily Special', 'daily challenge'))

# 5. Kitchen Rush: endless mode. 132 BPM, four-on-the-floor, urgent C minor riff.
T = Track(132, seed=47)
for bar in range(4):
    b = bar * 16
    for s in [0, 4, 8, 12]: T.at(kick(130), b + s, 0.85)
    for s in [4, 12]: T.at(clap(T.rng), b + s, 0.3)
    for s in range(16): T.at(shaker(T.rng, 1.0 if s % 2 else 0.6, 0.05), b + s, 0.22)
    for s in [2, 6, 10, 14]: T.at(tom(260, 0.7), b + s, 0.25)
    T.at(tom(180, 1.0), b + 15, 0.3)
riff = ['C5', 'D#5', 'G5', 'D#5', 'F5', 'D#5', 'C5', 'A#4']
for bar in range(4):
    for k, n in enumerate(riff):
        T.at(stab(NOTE[n], 0.14), bar * 16 + k * 2, 0.16 + (0.04 if bar == 3 else 0))
    for s in [0, 3, 6, 8, 11, 14]:
        T.at(bass(NOTE['C3'] if bar < 2 else NOTE['G#2'], 0.25, 2.0), bar * 16 + s, 0.38)
tracks.append(T.render('kitchen-rush', 'Kitchen Rush', 'endless mode'))

# ---------- manifest for the app ----------
lines = [
    '// Generated by scripts/compose-music.py. Do not edit by hand.',
    '/** Original background music. Each file holds its loop twice (see useMusic). */',
    'export const MUSIC_TRACKS = {',
]
for tr in tracks:
    lines.append(f"  '{tr['id']}': {{ title: '{tr['title']}', mood: '{tr['mood']}', loop: {tr['loop']}, file: require('../../assets/music/{tr['id']}.mp3') }},")
lines += ['} as const;', '', 'export type TrackId = keyof typeof MUSIC_TRACKS;', '']
open(os.path.join(ROOT, 'src', 'data', 'musicTracks.ts'), 'w').write('\n'.join(lines))
print('wrote src/data/musicTracks.ts')

"""
Composes the original "Market Day" background loop for Jollof Throne.
Pure synthesis (numpy), no samples, so the music is 100% original and free to use.

  python3 scripts/compose-music.py   ->  assets/music/market-day.mp3 (needs ffmpeg)

The file holds the 4-bar loop twice; the game loops the middle window, which is
seamless regardless of MP3 encoder padding.
"""
import numpy as np, subprocess, wave, os, tempfile

SR = 44100
BPM = 108
BEAT = 60 / BPM
STEP = BEAT / 4            # 16th notes
BARS = 4
LOOP = BARS * 4 * BEAT
N = int(round(LOOP * SR))
rng = np.random.default_rng(7)

def t(sec): return np.arange(int(sec * SR)) / SR
def env(n, a=0.002, d=0.2):
    x = np.arange(n) / SR
    return np.minimum(1, x / a) * np.exp(-x / d)

def place(track, sig, at, gain=1.0):
    i = int(at * SR) % N
    end = i + len(sig)
    if end <= N:
        track[i:end] += sig * gain
    else:                   # wrap tails around so the loop is seamless
        k = N - i
        track[i:] += sig[:k] * gain
        track[: end - N] += sig[k:] * gain

def kick():
    x = t(0.35); f = 110 * np.exp(-x * 18) + 42
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), 0.001, 0.12)

def tom(base, bend):        # talking-drum style pitch glide
    x = t(0.4); f = base * (1 + bend * np.exp(-x * 9))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.25 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return s * env(len(x), 0.002, 0.16)

def shaker(acc):
    n = int(0.06 * SR); w = rng.standard_normal(n)
    w = np.diff(w, prepend=0)            # bright
    return w * env(n, 0.004, 0.018) * acc

def bell(freq):
    x = t(0.35)
    s = sum(a * np.sin(2 * np.pi * freq * r * x) for r, a in [(1, 1), (2.76, 0.5), (5.4, 0.25)])
    return s * env(len(x), 0.001, 0.07)

def kalimba(freq, dur=0.6):
    x = t(dur)
    s = np.sin(2 * np.pi * freq * x) + 0.3 * np.sin(2 * np.pi * freq * 2.01 * x) * np.exp(-x * 30)
    return s * env(len(x), 0.002, 0.25)

def bass(freq):
    x = t(0.45)
    s = np.sin(2 * np.pi * freq * x) + 0.35 * np.sin(4 * np.pi * freq * x)
    return np.tanh(1.6 * s) * env(len(x), 0.004, 0.22)

drums, perc, mel, low = (np.zeros(N) for _ in range(4))

for bar in range(BARS):
    b0 = bar * 16 * STEP
    for s in [0, 7, 10]:                                  # syncopated kick
        place(drums, kick(), b0 + s * STEP, 0.9)
    for s, base, bend, g in [(4, 180, 0.6, 0.45), (12, 150, 0.9, 0.5), (14, 200, 0.4, 0.35)] + ([(15, 240, 0.5, 0.3)] if bar % 2 else []):
        place(drums, tom(base, bend), b0 + s * STEP, g)
    for s in range(16):                                   # shaker 16ths, accented offbeats
        place(perc, shaker(1.0 if s % 4 == 2 else 0.45), b0 + s * STEP, 0.22)
    for s, f in [(0, 820), (3, 820), (6, 610), (8, 820), (10, 610), (13, 820)]:  # two-tone bell
        place(perc, bell(f), b0 + s * STEP, 0.16)

# A minor pentatonic: A C D E G
NOTE = {'A3': 220.0, 'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'G4': 392.0, 'A4': 440.0, 'C5': 523.25, 'D5': 587.33, 'E5': 659.25}
riff = [  # (step, note) over 4 bars
    (0, 'E5'), (3, 'D5'), (6, 'C5'), (8, 'A4'), (11, 'C5'), (14, 'D5'),
    (16, 'E5'), (19, 'G4'), (22, 'A4'), (24, 'C5'), (27, 'A4'),
    (32, 'E5'), (35, 'D5'), (38, 'C5'), (40, 'A4'), (43, 'C5'), (46, 'E5'),
    (48, 'D5'), (51, 'C5'), (54, 'A4'), (56, 'G4'), (59, 'A4'),
]
for s, n in riff:
    place(mel, kalimba(NOTE[n]), s * STEP, 0.32)
for bar, root in enumerate(['A3', 'A3', 'C4', 'G4']):
    r = NOTE[root] / 2
    for s, mul in [(0, 1), (6, 1), (8, 1.5), (14, 1)]:
        place(low, bass(r * mul), bar * 16 * STEP + s * STEP, 0.42)

mix = drums + perc + mel + low
mix = np.tanh(mix * 1.15)
mix = mix / np.max(np.abs(mix)) * 0.85
two = np.concatenate([mix, mix])

out = os.path.join(os.path.dirname(__file__), '..', 'assets', 'music', 'market-day.mp3')
with tempfile.TemporaryDirectory() as d:
    wav = os.path.join(d, 'loop.wav')
    with wave.open(wav, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((two * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-ac', '1', '-ar', '44100', '-b:a', '56k', out], check=True)
print(f'loop {LOOP:.3f}s · wrote {os.path.getsize(out)//1024} KB -> assets/music/market-day.mp3')

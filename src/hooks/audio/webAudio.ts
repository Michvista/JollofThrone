/**
 * Low-latency sound engine for the web build (mobile browsers).
 *
 * Why not <audio>/expo-audio on web? Mobile Safari/Chrome only allow audio
 * that is started inside a user gesture, HTMLAudio has noticeable lag, and
 * re-triggering the same element cuts sounds off. Web Audio decodes each
 * clip once, is unlocked on the first touch, and can overlap rapid taps.
 */
import { Asset } from 'expo-asset';

type Ctx = AudioContext;
let ctx: Ctx | null = null;
const buffers: Record<string, AudioBuffer> = {};
let started = false;

let music: { src: AudioBufferSourceNode; gain: GainNode; id: string } | null = null;
let musicWanted = false;
let musicId = '';
let musicModule: any = null;
let musicLoop = 0; // seconds of one loop; the file holds two copies
let starting = false;

const getCtx = (): Ctx | null => {
  if (ctx) return ctx;
  if (typeof window === 'undefined') return null;
  const AC = (window as any).AudioContext || (window as any).webkitAudioContext;
  if (!AC) return null;
  ctx = new AC() as Ctx;
  return ctx;
};

const decode = (c: Ctx, data: ArrayBuffer) =>
  new Promise<AudioBuffer>((resolve, reject) => {
    // callback form for older Safari
    const p = c.decodeAudioData(data, resolve, reject);
    if (p && typeof (p as Promise<AudioBuffer>).then === 'function') (p as Promise<AudioBuffer>).then(resolve, reject);
  });

const unlock = () => {
  const c = getCtx();
  if (!c) return;
  if (c.state !== 'running')
    c.resume()
      .then(() => {
        if (musicWanted && !music) startMusicNow();
      })
      .catch(() => {});
  // a silent blip inside the gesture fully unlocks iOS
  try {
    const b = c.createBuffer(1, 1, 22050);
    const s = c.createBufferSource();
    s.buffer = b;
    s.connect(c.destination);
    s.start(0);
  } catch {
    /* ignore */
  }
  if (musicWanted && !music) startMusicNow();
  if (c.state === 'running') {
    ['pointerdown', 'touchstart', 'touchend', 'mousedown', 'keydown'].forEach((e) =>
      window.removeEventListener(e, unlock, true)
    );
  }
};

const loadBuffer = async (name: string, mod: any) => {
  const c = getCtx();
  if (!c) return null;
  if (buffers[name]) return buffers[name];
  const uri = Asset.fromModule(mod).uri;
  const res = await fetch(uri);
  buffers[name] = await decode(c, await res.arrayBuffer());
  return buffers[name];
};

const fadeOut = (m: NonNullable<typeof music>, secs = 0.6) => {
  const c = getCtx();
  const now = c?.currentTime ?? 0;
  try {
    m.gain.gain.cancelScheduledValues(now);
    m.gain.gain.setValueAtTime(m.gain.gain.value, now);
    m.gain.gain.linearRampToValueAtTime(0, now + secs);
    m.src.stop(now + secs + 0.05);
  } catch {
    /* ignore */
  }
};

const startMusicNow = async () => {
  const c = getCtx();
  if (!c || !musicModule || starting) return;
  if (music && music.id === musicId) return; // already playing this track
  if (c.state !== 'running') return; // waits for the first touch
  starting = true;
  try {
    const id = musicId;
    const loop = musicLoop;
    const buf = await loadBuffer(`__music:${id}`, musicModule);
    if (!buf || !musicWanted || id !== musicId) return;
    if (music) fadeOut(music); // crossfade from the previous track
    const src = c.createBufferSource();
    const gain = c.createGain();
    gain.gain.value = 0;
    gain.gain.linearRampToValueAtTime(0.32, c.currentTime + 1.2);
    src.buffer = buf;
    src.loop = true;
    // loop the middle window of the doubled file: seamless whatever the MP3 padding
    src.loopStart = loop * 0.5;
    src.loopEnd = loop * 1.5;
    src.connect(gain).connect(c.destination);
    src.start(0);
    music = { src, gain, id };
  } catch {
    /* music is optional */
  } finally {
    starting = false;
    // the wanted track may have changed while this one was loading
    if (musicWanted && music?.id !== musicId) startMusicNow();
  }
};

// Pause everything when the player leaves the tab/app (or locks the phone); resume on return.
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    const c = ctx;
    if (!c) return;
    if (document.hidden) {
      c.suspend().catch(() => {});
    } else {
      c.resume().catch(() => {});
      armed = false; // some browsers need a fresh touch to resume
      armUnlock();
    }
  });
  window.addEventListener('pagehide', () => ctx?.suspend().catch(() => {}));
}

let armed = false;
/** Listen for the first touch anywhere in the app to unlock audio (browsers require a gesture). */
const armUnlock = () => {
  if (armed || typeof window === 'undefined') return;
  armed = true;
  // iOS 17+: play game sounds even when the ringer switch is on silent
  try {
    const nav = navigator as any;
    if (nav.audioSession) nav.audioSession.type = 'playback';
  } catch {
    /* ignore */
  }
  ['pointerdown', 'touchstart', 'touchend', 'mousedown', 'keydown'].forEach((e) =>
    window.addEventListener(e, unlock, { capture: true, passive: true } as any)
  );
};

export const webAudio = {
  /** Play (or crossfade to) a looping track, or stop music when `on` is false. */
  setMusic(id: string, mod: any, loopSeconds: number, on: boolean) {
    armUnlock();
    musicId = id;
    musicModule = mod;
    musicLoop = loopSeconds;
    musicWanted = on;
    if (on) startMusicNow();
    else if (music) {
      const m = music;
      music = null;
      fadeOut(m, 0.3);
    }
  },

  init(sources: Record<string, any>) {
    if (started || typeof window === 'undefined') return;
    started = true;
    armUnlock();
    const c = getCtx();
    if (!c) return;
    Object.entries(sources).forEach(async ([name, mod]) => {
      try {
        await loadBuffer(name, mod);
      } catch {
        /* missing sound is never fatal */
      }
    });
  },

  play(name: string, volume = 0.8) {
    const c = getCtx();
    const buf = buffers[name];
    if (!c || !buf) return;
    if (c.state !== 'running') c.resume().catch(() => {});
    try {
      const src = c.createBufferSource();
      const gain = c.createGain();
      gain.gain.value = volume;
      src.buffer = buf;
      src.connect(gain).connect(c.destination);
      src.start(0);
    } catch {
      /* ignore */
    }
  },
};

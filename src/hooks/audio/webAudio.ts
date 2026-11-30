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

let music: { src: AudioBufferSourceNode; gain: GainNode } | null = null;
let musicWanted = false;
let musicModule: any = null;
let musicLoop = 0; // seconds of one loop; the file holds two copies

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

const startMusicNow = async () => {
  const c = getCtx();
  if (!c || !musicModule || music) return;
  if (c.state !== 'running') return; // waits for the first touch
  try {
    const buf = await loadBuffer('__music', musicModule);
    if (!buf || !musicWanted || music) return;
    const src = c.createBufferSource();
    const gain = c.createGain();
    gain.gain.value = 0;
    gain.gain.linearRampToValueAtTime(0.32, c.currentTime + 1.2);
    src.buffer = buf;
    src.loop = true;
    // loop the middle window of the doubled file: seamless whatever the MP3 padding
    src.loopStart = musicLoop * 0.5;
    src.loopEnd = musicLoop * 1.5;
    src.connect(gain).connect(c.destination);
    src.start(0);
    music = { src, gain };
  } catch {
    /* music is optional */
  }
};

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
  setMusic(mod: any, loopSeconds: number, on: boolean) {
    armUnlock();
    musicModule = mod;
    musicLoop = loopSeconds;
    musicWanted = on;
    if (on) startMusicNow();
    else if (music) {
      const c = getCtx();
      const m = music;
      music = null;
      try {
        m.gain.gain.linearRampToValueAtTime(0, (c?.currentTime ?? 0) + 0.3);
        m.src.stop((c?.currentTime ?? 0) + 0.35);
      } catch {
        /* ignore */
      }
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

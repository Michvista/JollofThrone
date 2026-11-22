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
  if (c.state !== 'running') c.resume().catch(() => {});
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
  if (c.state === 'running') {
    ['pointerdown', 'touchstart', 'touchend', 'mousedown', 'keydown'].forEach((e) =>
      window.removeEventListener(e, unlock, true)
    );
  }
};

export const webAudio = {
  init(sources: Record<string, any>) {
    if (started || typeof window === 'undefined') return;
    started = true;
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
    const c = getCtx();
    if (!c) return;
    Object.entries(sources).forEach(async ([name, mod]) => {
      try {
        const uri = Asset.fromModule(mod).uri;
        const res = await fetch(uri);
        buffers[name] = await decode(c, await res.arrayBuffer());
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

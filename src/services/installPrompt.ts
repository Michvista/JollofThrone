/**
 * Web only: captures Chrome's "install this app" prompt (it fires once, early,
 * often before the home screen mounts) so a button can show it later.
 */
type Listener = () => void;
let deferred: any = null;
const listeners = new Set<Listener>();

if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('beforeinstallprompt', (e: any) => {
    e.preventDefault();
    deferred = e;
    listeners.forEach((l) => l());
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    listeners.forEach((l) => l());
  });
}

export const canPromptInstall = () => !!deferred;

export async function promptInstall(): Promise<boolean> {
  if (!deferred) return false;
  const e = deferred;
  deferred = null;
  listeners.forEach((l) => l());
  try {
    e.prompt();
    const choice = await e.userChoice;
    return choice?.outcome === 'accepted';
  } catch {
    return false;
  }
}

export function onInstallChange(l: Listener) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

/** Which phone we are on, and whether the game is already running as an installed app. */
export function deviceInfo() {
  if (typeof navigator === 'undefined' || typeof window === 'undefined') return { ios: false, android: false, installed: true };
  const ua = navigator.userAgent || '';
  const ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && (navigator as any).maxTouchPoints > 1);
  const android = /Android/i.test(ua);
  const installed =
    (typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches) ||
    (navigator as any).standalone === true ||
    /JollofThroneApp/.test(ua);
  return { ios, android, installed };
}

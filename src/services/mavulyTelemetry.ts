/**
 * Mavuly Hackathon session tracking (https://mavuly.com/hackathon).
 *
 * - session-start when the game opens (and again if a player returns after a long break)
 * - heartbeat every 45 s while the game is on screen (spec: every 30–60 s)
 * - a device id that stays the same between launches
 *
 * Disabled on localhost and in automated browsers, so development and our
 * end-to-end tests never send sessions (Mavuly's anti-cheat flags automated
 * traffic). Failures are silent: telemetry must never affect play, and the game
 * keeps working offline.
 */
import { AppState, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../utils/storage/storageKeys';

const API = 'https://api.mavuly.com/api/v1/hackathon/sdk';
const APP_KEY = 'pk_live_75c2ca2b7038c0ec45a89588ea17adc3'; // public SDK key (safe in app code)
const HEARTBEAT_MS = 45_000;
const NEW_SESSION_AFTER_MS = 30 * 60_000; // away for 30+ min = a new session

let sessionId: string | null = null;
let timer: ReturnType<typeof setInterval> | null = null;
let hiddenAt = 0;
let started = false;

const enabled = () => {
  if (Platform.OS !== 'web') return !__DEV__;
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1' || host.endsWith('.local')) return false;
  if ((navigator as any).webdriver) return false; // automated browsers (tests, bots)
  return true;
};

const post = async (path: string, body: object) => {
  const res = await fetch(`${API}/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(String(res.status));
  return res.json().catch(() => ({}));
};

const newId = () =>
  'jt-' +
  Date.now().toString(36) +
  '-' +
  Array.from({ length: 16 }, () => Math.floor(Math.random() * 36).toString(36)).join('');

const deviceId = async () => {
  try {
    const saved = await AsyncStorage.getItem(STORAGE_KEYS.DEVICE_ID);
    if (saved) return saved;
    const id = newId();
    await AsyncStorage.setItem(STORAGE_KEYS.DEVICE_ID, id);
    return id;
  } catch {
    return newId();
  }
};

const startSession = async () => {
  try {
    const r = await post('session-start', { appKey: APP_KEY, deviceId: await deviceId() });
    sessionId = r?.sessionId ?? null;
  } catch {
    sessionId = null; // offline or server busy: retried on the next tick
  }
};

const beat = async () => {
  if (!sessionId) return startSession();
  try {
    await post('heartbeat', { sessionId });
  } catch {
    sessionId = null; // expired or offline: start a fresh session next tick
  }
};

const stopBeats = () => {
  if (timer) clearInterval(timer);
  timer = null;
};

const startBeats = () => {
  stopBeats();
  timer = setInterval(beat, HEARTBEAT_MS);
};

const onShow = () => {
  if (hiddenAt && Date.now() - hiddenAt > NEW_SESSION_AFTER_MS) sessionId = null;
  hiddenAt = 0;
  beat();
  startBeats();
};

const onHide = () => {
  hiddenAt = Date.now();
  stopBeats();
};

/** Call once when the app starts. */
export const startMavulyTelemetry = () => {
  if (started || !enabled()) return;
  started = true;
  startSession().then(startBeats);
  if (Platform.OS === 'web') {
    document.addEventListener('visibilitychange', () => (document.hidden ? onHide() : onShow()));
  } else {
    AppState.addEventListener('change', (s) => (s === 'active' ? onShow() : onHide()));
  }
};

import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../utils/storage/storageKeys';

export interface Settings {
  music: boolean;
  sfx: boolean;
  vibration: boolean;
  /** 'auto' = each screen picks its own track; or a fixed track id */
  track: string;
}

const DEFAULTS: Settings = { music: true, sfx: true, vibration: true, track: 'auto' };
let state: Settings = { ...DEFAULTS };
let loaded = false;
const listeners = new Set<(s: Settings) => void>();

const loadPromise = AsyncStorage.getItem(STORAGE_KEYS.SETTINGS)
  .then((raw) => {
    if (raw) state = { ...DEFAULTS, ...JSON.parse(raw) };
  })
  .catch(() => {})
  .finally(() => {
    loaded = true;
    listeners.forEach((fn) => fn(state));
  });

/** Synchronous read for audio/haptics code paths. */
export const getSettings = () => state;
export const settingsReady = () => loadPromise;

export const setSetting = <K extends keyof Settings>(key: K, value: Settings[K]) => {
  state = { ...state, [key]: value };
  listeners.forEach((fn) => fn(state));
  AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(state)).catch(() => {});
};

export const subscribeSettings = (fn: (s: Settings) => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

export const useSettings = () => {
  const [s, setS] = useState<Settings>(state);
  useEffect(() => {
    setS(state);
    return subscribeSettings(setS);
  }, []);
  return { settings: s, loaded, set: setSetting };
};

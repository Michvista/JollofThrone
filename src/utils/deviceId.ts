import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from './storage/storageKeys';

let cached: string | null = null;

const make = () =>
  'jt-' + Date.now().toString(36) + '-' + Array.from({ length: 16 }, () => Math.floor(Math.random() * 36).toString(36)).join('');

/** A random id for this phone that stays the same between launches (no personal data). */
export const getDeviceId = async () => {
  if (cached) return cached;
  try {
    const saved = await AsyncStorage.getItem(STORAGE_KEYS.DEVICE_ID);
    if (saved) return (cached = saved);
    const id = make();
    await AsyncStorage.setItem(STORAGE_KEYS.DEVICE_ID, id);
    return (cached = id);
  } catch {
    return (cached = make());
  }
};

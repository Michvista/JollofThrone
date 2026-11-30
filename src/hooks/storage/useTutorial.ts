import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../../utils/storage/storageKeys';

/** True until the player has finished their first round (drives the coach hints). */
export const useTutorial = () => {
  const [firstTime, setFirstTime] = useState<boolean | null>(null);
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEYS.TUTORIAL_DONE)
      .then((v) => setFirstTime(v !== '1'))
      .catch(() => setFirstTime(false));
  }, []);
  const markDone = useCallback(() => {
    setFirstTime(false);
    AsyncStorage.setItem(STORAGE_KEYS.TUTORIAL_DONE, '1').catch(() => {});
  }, []);
  return { firstTime: !!firstTime, markDone };
};

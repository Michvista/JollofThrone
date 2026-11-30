import { useCallback } from 'react';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { getSettings } from '../useSettings';

/** Android browsers support navigator.vibrate (iOS Safari silently ignores it). */
const webVibrate = (pattern: number | number[]) => {
  try {
    if (typeof navigator !== 'undefined' && typeof (navigator as any).vibrate === 'function') {
      (navigator as any).vibrate(pattern);
    }
  } catch {
    // unsupported
  }
};

export const useHaptics = () => {
  const triggerSuccess = useCallback(() => {
    if (!getSettings().vibration) return;
    if (Platform.OS === 'web') {
      webVibrate(12);
      return;
    }
    {
      try {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch {
        // Fallback or unsupported
      }
    }
  }, []);

  const triggerError = useCallback(() => {
    if (!getSettings().vibration) return;
    if (Platform.OS === 'web') {
      webVibrate([40, 40, 40]);
      return;
    }
    {
      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      } catch {
        // Fallback or unsupported
      }
    }
  }, []);

  const triggerCombo = useCallback(() => {
    if (!getSettings().vibration) return;
    if (Platform.OS === 'web') {
      webVibrate(25);
      return;
    }
    {
      try {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      } catch {
        // Fallback or unsupported
      }
    }
  }, []);

  const triggerWin = useCallback(() => {
    if (!getSettings().vibration) return;
    if (Platform.OS === 'web') {
      webVibrate([30, 60, 80]);
      return;
    }
    {
      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch {
        // Fallback or unsupported
      }
    }
  }, []);

  return {
    triggerSuccess,
    triggerError,
    triggerCombo,
    triggerWin,
  };
};

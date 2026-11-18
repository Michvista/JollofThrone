import { useCallback } from 'react';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

export const useHaptics = () => {
  const triggerSuccess = useCallback(() => {
    if (Platform.OS !== 'web') {
      try {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch {
        // Fallback or unsupported
      }
    }
  }, []);

  const triggerError = useCallback(() => {
    if (Platform.OS !== 'web') {
      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      } catch {
        // Fallback or unsupported
      }
    }
  }, []);

  const triggerCombo = useCallback(() => {
    if (Platform.OS !== 'web') {
      try {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      } catch {
        // Fallback or unsupported
      }
    }
  }, []);

  const triggerWin = useCallback(() => {
    if (Platform.OS !== 'web') {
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

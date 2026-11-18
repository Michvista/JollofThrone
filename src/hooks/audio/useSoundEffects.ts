import { useEffect, useRef, useCallback } from 'react';
import { Platform } from 'react-native';
import { Audio } from 'expo-av';

let webUserHasInteracted = false;
if (Platform.OS === 'web' && typeof window !== 'undefined') {
  const registerInteraction = () => {
    webUserHasInteracted = true;
    window.removeEventListener('pointerdown', registerInteraction);
    window.removeEventListener('keydown', registerInteraction);
  };
  window.addEventListener('pointerdown', registerInteraction);
  window.addEventListener('keydown', registerInteraction);
}

export const useSoundEffects = () => {
  const soundsRef = useRef<{ [key: string]: Audio.Sound | null }>({
    correct: null,
    wrong: null,
    combo: null,
    win: null,
    lose: null,
    throne: null,
  });

  useEffect(() => {
    let isMounted = true;

    const loadSounds = async () => {
      try {
        await Audio.setAudioModeAsync({
          playsInSilentModeIOS: true,
          staysActiveInBackground: false,
          shouldDuckAndroid: true,
        });

        const soundSources = {
          correct: require('../../../assets/sounds/correct.mp3'),
          wrong: require('../../../assets/sounds/wrong.mp3'),
          combo: require('../../../assets/sounds/combo.mp3'),
          win: require('../../../assets/sounds/win.mp3'),
          lose: require('../../../assets/sounds/lose.mp3'),
          throne: require('../../../assets/sounds/throne.mp3'),
        };

        for (const [key, source] of Object.entries(soundSources)) {
          try {
            const { sound } = await Audio.Sound.createAsync(source, {
              shouldPlay: false,
            });
            if (isMounted) {
              soundsRef.current[key] = sound;
            } else {
              sound.unloadAsync();
            }
          } catch {
            // Audio loading error handled safely
          }
        }
      } catch {
        // Audio mode error handled safely
      }
    };

    loadSounds();

    return () => {
      isMounted = false;
      Object.values(soundsRef.current).forEach((sound) => {
        if (sound) {
          sound.unloadAsync().catch(() => {});
        }
      });
    };
  }, []);

  const playSound = useCallback(async (name: string) => {
    if (Platform.OS === 'web' && !webUserHasInteracted) {
      return;
    }
    try {
      const sound = soundsRef.current[name];
      if (sound) {
        await sound.replayAsync();
      }
    } catch {
      // Replay failure ignored safely
    }
  }, []);

  return {
    playCorrect: useCallback(() => playSound('correct'), [playSound]),
    playWrong: useCallback(() => playSound('wrong'), [playSound]),
    playCombo: useCallback(() => playSound('combo'), [playSound]),
    playWin: useCallback(() => playSound('win'), [playSound]),
    playLose: useCallback(() => playSound('lose'), [playSound]),
    playThrone: useCallback(() => playSound('throne'), [playSound]),
  };
};

import { useEffect, useRef, useCallback } from 'react';
import { Platform } from 'react-native';

// Safe dynamic loader to prevent ExponentAV crashes in environments where native module is absent
let expoAudioModule: any = null;
try {
  expoAudioModule = require('expo-audio');
} catch {
  expoAudioModule = null;
}

let expoAvModule: any = null;
if (!expoAudioModule) {
  try {
    expoAvModule = require('expo-av');
  } catch {
    expoAvModule = null;
  }
}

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
  const audioPlayersRef = useRef<{ [key: string]: any }>({});
  const avSoundsRef = useRef<{ [key: string]: any }>({});

  useEffect(() => {
    let isMounted = true;

    const loadSounds = async () => {
      const soundSources: Record<string, any> = {
        correct: require('../../../assets/sounds/correct.mp3'),
        wrong: require('../../../assets/sounds/wrong.mp3'),
        combo: require('../../../assets/sounds/combo.mp3'),
        win: require('../../../assets/sounds/win.mp3'),
        lose: require('../../../assets/sounds/lose.mp3'),
        throne: require('../../../assets/sounds/throne.mp3'),
      };

      // 1. Try modern expo-audio (SDK 58 native audio standard)
      if (expoAudioModule && typeof expoAudioModule.createAudioPlayer === 'function') {
        try {
          for (const [key, source] of Object.entries(soundSources)) {
            try {
              const player = expoAudioModule.createAudioPlayer(source);
              if (isMounted) {
                audioPlayersRef.current[key] = player;
              }
            } catch {
              // Player create error handled safely
            }
          }
          return;
        } catch {
          // Fallback handled safely
        }
      }

      // 2. Fallback to legacy expo-av if present and functional
      if (expoAvModule && expoAvModule.Audio) {
        try {
          await expoAvModule.Audio.setAudioModeAsync({
            playsInSilentModeIOS: true,
            staysActiveInBackground: false,
            shouldDuckAndroid: true,
          });

          for (const [key, source] of Object.entries(soundSources)) {
            try {
              const { sound } = await expoAvModule.Audio.Sound.createAsync(source, {
                shouldPlay: false,
              });
              if (isMounted) {
                avSoundsRef.current[key] = sound;
              } else {
                sound.unloadAsync();
              }
            } catch {
              // Sound create error handled safely
            }
          }
        } catch {
          // Audio mode error handled safely
        }
      }
    };

    loadSounds();

    return () => {
      isMounted = false;
      Object.values(avSoundsRef.current).forEach((sound) => {
        if (sound && typeof sound.unloadAsync === 'function') {
          sound.unloadAsync().catch(() => {});
        }
      });
      Object.values(audioPlayersRef.current).forEach((player) => {
        if (player && typeof player.release === 'function') {
          try {
            player.release();
          } catch {
            // ignore release error
          }
        }
      });
    };
  }, []);

  const playSound = useCallback((name: string) => {
    if (Platform.OS === 'web' && !webUserHasInteracted) {
      return;
    }

    try {
      // 1. Check expo-audio player
      const player = audioPlayersRef.current[name];
      if (player) {
        if (typeof player.seekTo === 'function') {
          player.seekTo(0);
        }
        if (typeof player.play === 'function') {
          player.play();
        }
        return;
      }

      // 2. Check expo-av sound
      const avSound = avSoundsRef.current[name];
      if (avSound && typeof avSound.replayAsync === 'function') {
        avSound.replayAsync().catch(() => {});
      }
    } catch {
      // Playback error caught safely - no crashes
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

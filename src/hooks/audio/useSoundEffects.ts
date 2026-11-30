import { useEffect, useRef, useCallback } from 'react';
import { Platform } from 'react-native';
import { webAudio } from './webAudio';
import { getSettings } from '../useSettings';

// expo-audio is loaded defensively so a missing native module never crashes the game.
let expoAudioModule: any = null;
try {
  expoAudioModule = require('expo-audio');
} catch {
  expoAudioModule = null;
}

const IS_WEB = Platform.OS === 'web';

const SOURCES: Record<string, any> = {
  correct: require('../../../assets/sounds/correct.wav'),
  wrong: require('../../../assets/sounds/wrong.wav'),
  combo: require('../../../assets/sounds/combo.wav'),
  win: require('../../../assets/sounds/win.wav'),
  lose: require('../../../assets/sounds/lose.wav'),
  throne: require('../../../assets/sounds/throne.wav'),
};

const VOLUME: Record<string, number> = { correct: 0.7, wrong: 0.8, combo: 0.75, win: 0.9, lose: 0.9, throne: 0.9 };

/**
 * Sound effects.
 * - Web: Web Audio engine (unlocked on first touch, overlapping, low latency).
 * - iOS/Android: expo-audio players, one per clip.
 */
export const useSoundEffects = () => {
  const players = useRef<Record<string, any>>({});

  useEffect(() => {
    if (IS_WEB) {
      webAudio.init(SOURCES);
      return;
    }
    if (!expoAudioModule?.createAudioPlayer) return;
    try {
      expoAudioModule.setAudioModeAsync?.({ playsInSilentMode: true }).catch?.(() => {});
    } catch {
      // older expo-audio
    }
    for (const [key, source] of Object.entries(SOURCES)) {
      try {
        const p = expoAudioModule.createAudioPlayer(source);
        p.volume = VOLUME[key] ?? 0.8;
        players.current[key] = p;
      } catch {
        // a missing clip is never fatal
      }
    }
    return () => {
      Object.values(players.current).forEach((p) => {
        try {
          p?.release?.();
        } catch {
          // ignore
        }
      });
      players.current = {};
    };
  }, []);

  const playSound = useCallback((name: string) => {
    if (!getSettings().sfx) return;
    if (IS_WEB) {
      webAudio.play(name, VOLUME[name] ?? 0.8);
      return;
    }
    try {
      const p = players.current[name];
      p?.seekTo?.(0);
      p?.play?.();
    } catch {
      // playback errors never crash the game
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

import { useEffect } from 'react';
import { Platform } from 'react-native';
import { webAudio } from './webAudio';
import { getSettings, settingsReady, subscribeSettings } from '../useSettings';

/** Original loop composed by scripts/compose-music.py. The file holds the loop twice. */
const MUSIC = require('../../../assets/music/market-day.mp3');
const LOOP_SECONDS = 8.889;

let expoAudio: any = null;
try {
  expoAudio = require('expo-audio');
} catch {
  expoAudio = null;
}

/** Background music for the whole app, following the Music setting. Mount once (root layout). */
export const useMusic = () => {
  useEffect(() => {
    let player: any = null;
    const apply = (on: boolean) => {
      if (Platform.OS === 'web') {
        webAudio.setMusic(MUSIC, LOOP_SECONDS, on);
        return;
      }
      try {
        if (on) {
          if (!player && expoAudio?.createAudioPlayer) {
            player = expoAudio.createAudioPlayer(MUSIC);
            player.loop = true;
            player.volume = 0.32;
          }
          player?.play?.();
        } else {
          player?.pause?.();
        }
      } catch {
        // music is optional
      }
    };
    settingsReady().then(() => apply(getSettings().music));
    const unsub = subscribeSettings((s) => apply(s.music));
    return () => {
      unsub();
      try {
        player?.release?.();
      } catch {
        // ignore
      }
    };
  }, []);
};

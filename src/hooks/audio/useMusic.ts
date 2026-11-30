import { useEffect, useRef } from 'react';
import { AppState, Platform } from 'react-native';
import { webAudio } from './webAudio';
import { getSettings, settingsReady, subscribeSettings } from '../useSettings';
import { MUSIC_TRACKS, TrackId } from '../../data/musicTracks';

let expoAudio: any = null;
try {
  expoAudio = require('expo-audio');
} catch {
  expoAudio = null;
}

/** Which track suits each screen when the setting is "Auto". */
export const trackForRoute = (path: string, mode?: string): TrackId => {
  if (path.startsWith('/game')) {
    if (mode === 'rush') return 'kitchen-rush';
    if (mode === 'daily') return 'daily-special';
    if (mode === 'versus') return 'daily-special';
    return 'party-smoke';
  }
  if (path === '/' || path === '/culture-card') return 'market-day';
  return 'harmattan-road';
};

/**
 * Background music for the whole app. Follows the Music on/off and Track
 * settings, crossfades between tracks, and pauses when the app/tab is left.
 * Mount once in the root layout.
 */
export const useMusic = (routeTrack: TrackId) => {
  const route = useRef(routeTrack);
  route.current = routeTrack;
  const apply = useRef<() => void>(() => {});

  useEffect(() => {
    const players: Record<string, any> = {};
    let current = '';
    let active = AppState.currentState === 'active';

    apply.current = () => {
      const s = getSettings();
      const id = (s.track !== 'auto' && s.track in MUSIC_TRACKS ? s.track : route.current) as TrackId;
      const track = MUSIC_TRACKS[id];
      if (Platform.OS === 'web') {
        webAudio.setMusic(id, track.file, track.loop, s.music);
        return;
      }
      try {
        const want = s.music && active;
        if (current && (current !== id || !want)) players[current]?.pause?.();
        if (want) {
          if (!players[id] && expoAudio?.createAudioPlayer) {
            const p = expoAudio.createAudioPlayer(track.file);
            p.loop = true;
            p.volume = 0.32;
            players[id] = p;
          }
          players[id]?.play?.();
          current = id;
        }
      } catch {
        // music is optional
      }
    };

    settingsReady().then(() => apply.current());
    const unsub = subscribeSettings(() => apply.current());
    // native: stop when the app goes to the background, resume on return
    const sub = AppState.addEventListener('change', (st) => {
      active = st === 'active';
      apply.current();
    });
    return () => {
      unsub();
      sub.remove();
      Object.values(players).forEach((p) => {
        try {
          p?.release?.();
        } catch {
          // ignore
        }
      });
    };
  }, []);

  // switch track when the screen changes
  useEffect(() => {
    apply.current();
  }, [routeTrack]);
};

import '../src/polyfills';
import '../src/services/installPrompt';
import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet, View, ActivityIndicator, Platform, Text, Pressable } from 'react-native';
import { useFonts } from 'expo-font';
// Import single weights only: the package index would bundle all 18 Nunito files (~2.3 MB).
import { LilitaOne_400Regular } from '@expo-google-fonts/lilita-one/400Regular';
import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold';
import { Nunito_900Black } from '@expo-google-fonts/nunito/900Black';
import { C, MAX_APP_WIDTH } from '../src/theme';
import { useMusic, trackForRoute } from '../src/hooks/audio/useMusic';
import { startMavulyTelemetry } from '../src/services/mavulyTelemetry';
import { usePathname, useGlobalSearchParams } from 'expo-router';

/**
 * Never a black screen: if any screen crashes or fails to load, show a friendly
 * card with a Reload button and the error text (so players can screenshot it).
 * A failed code download (e.g. right after an update) reloads itself once.
 */
export function ErrorBoundary({ error, retry }: { error: Error; retry: () => Promise<void> }) {
  const msg = String(error?.message || error);
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const chunk = /chunk|dynamically imported|Unexpected token '<'|Requiring unknown module|Failed to fetch|Loading/i.test(msg);
    try {
      if (chunk && !sessionStorage.getItem('jt-auto-reloaded')) {
        sessionStorage.setItem('jt-auto-reloaded', '1');
        window.location.reload();
      }
    } catch {
      // storage blocked: show the card
    }
  }, [msg]);
  const reload = () => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') window.location.replace('/');
    else retry();
  };
  return (
    <View style={styles.errWrap}>
      <View style={styles.errCard}>
        <Text style={styles.errTitle}>Oops, the kitchen tripped</Text>
        <Text style={styles.errBody}>Something went wrong loading this screen. Tap reload to get back in.</Text>
        <Pressable onPress={reload} style={styles.errBtn} accessibilityRole="button">
          <Text style={styles.errBtnText}>RELOAD GAME</Text>
        </Pressable>
        <Text style={styles.errDetail} selectable>
          {msg.slice(0, 200)}
        </Text>
      </View>
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    LilitaOne_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
    Nunito_900Black,
  });

  const pathname = usePathname();
  const { mode } = useGlobalSearchParams<{ mode?: string }>();
  useMusic(trackForRoute(pathname, mode));
  // apply a deferred update once the player is out of a round
  useEffect(() => {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && (window as any).__jtPendingReload && !pathname.startsWith('/game')) {
      window.location.reload();
    }
  }, [pathname]);

  // Mavuly Hackathon session tracking (real players only; see src/services/mavulyTelemetry.ts)
  useEffect(() => {
    startMavulyTelemetry();
  }, []);

  // web: register the offline service worker (production builds only)
  useEffect(() => {
    if (Platform.OS !== 'web' || __DEV__ || typeof navigator === 'undefined') return;
    if ('serviceWorker' in navigator) {
      // Auto-update: when a newer version of the game has been deployed, the new
      // service worker takes over and the page reloads once onto the new version.
      let hasVersion = !!navigator.serviceWorker.controller;
      let reloaded = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!hasVersion) {
          hasVersion = true; // very first install: nothing old to replace
          return;
        }
        if (reloaded) return;
        // never interrupt a round: defer until the player leaves the game screen
        if (window.location.pathname.startsWith('/game')) {
          (window as any).__jtPendingReload = true;
          return;
        }
        reloaded = true;
        window.location.reload();
      });
      navigator.serviceWorker
        .register('/sw.js', { updateViaCache: 'none' })
        .then((reg) => {
          reg.update().catch(() => {});
          // also check for updates whenever the player comes back to the tab/app
          document.addEventListener('visibilitychange', () => {
            if (!document.hidden) reg.update().catch(() => {});
          });
        })
        .catch(() => {});
    }
    // Vercel Web Analytics: anonymous visit counts (no cookies). Enable it in the Vercel dashboard.
    try {
      const host = window.location.hostname;
      if (host !== 'localhost' && host !== '127.0.0.1') {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        require('@vercel/analytics').inject({ mode: 'production' });
      }
    } catch {
      // analytics are optional
    }
  }, []);

  // web: remove the HTML boot splash once the game can paint
  useEffect(() => {
    if (Platform.OS === 'web' && fontsLoaded && typeof document !== 'undefined') {
      document.getElementById('boot')?.remove();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    if (Platform.OS === 'web') return null; // the HTML splash stays visible
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={C.jollof} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <StatusBar style="dark" />
      <View style={styles.column}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: C.cream },
          animation: 'fade',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="world-map" />
        {/* a new screen per round (e.g. Player 1 -> Player 2), never a reused one */}
        <Stack.Screen
          name="game"
          getId={({ params }) => JSON.stringify([params?.mode, params?.turn, params?.seed, params?.c, params?.countryId, params?.dishIndex, params?.round])}
        />
        <Stack.Screen name="versus" />
        <Stack.Screen name="live" />
        <Stack.Screen name="friends" />
        <Stack.Screen name="culture-card" />
        <Stack.Screen name="cookbook" />
        <Stack.Screen name="leaderboard" />
        <Stack.Screen name="settings" />
      </Stack>
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  errWrap: { flex: 1, backgroundColor: C.jollof, alignItems: 'center', justifyContent: 'center', padding: 20 },
  errCard: { width: '100%', maxWidth: 380, backgroundColor: C.paper, borderRadius: 22, borderWidth: 3, borderColor: C.ink, padding: 20, alignItems: 'center', gap: 10 },
  errTitle: { fontFamily: 'LilitaOne_400Regular', fontSize: 26, color: C.ink, textAlign: 'center' },
  errBody: { fontFamily: 'Nunito_700Bold', fontSize: 15, color: C.inkSoft, textAlign: 'center' },
  errBtn: { backgroundColor: C.leaf, borderWidth: 3, borderColor: C.ink, borderRadius: 999, paddingVertical: 12, paddingHorizontal: 26, marginTop: 4 },
  errBtnText: { fontFamily: 'LilitaOne_400Regular', fontSize: 20, color: C.white },
  errDetail: { fontSize: 11, color: C.muted, textAlign: 'center', marginTop: 6 },
  root: {
    flex: 1,
    backgroundColor: Platform.OS === 'web' ? 'transparent' : C.cream,
  },
  // phones: full screen. Tablets/desktop web: a centred phone-sized column.
  column: {
    flex: 1,
    width: '100%',
    maxWidth: MAX_APP_WIDTH,
    alignSelf: 'center',
    overflow: 'hidden',
    backgroundColor: C.cream,
    ...(Platform.OS === 'web'
      ? { boxShadow: '0 0 0 3px #2A1A10, 0 20px 60px rgba(0,0,0,0.45)' }
      : null),
  } as object,
  loadingContainer: {
    flex: 1,
    backgroundColor: C.cream,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

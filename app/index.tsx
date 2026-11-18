import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeScreen } from '../src/components/layout/SafeScreen';
import { Button } from '../src/components/ui/Button';
import { TYPOGRAPHY } from '../src/constants/typography';
import { LAYOUT } from '../src/constants/layout';
import { NigeriaPattern } from '../src/components/patterns/NigeriaPattern';

const { width } = Dimensions.get('window');

export default function SplashScreen() {
  const router = useRouter();
  const potScale = useRef(new Animated.Value(0.8)).current;
  const flameFloat = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(potScale, {
      toValue: 1,
      friction: 4,
      tension: 60,
      useNativeDriver: true,
    }).start();

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(flameFloat, {
          toValue: -8,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(flameFloat, {
          toValue: 0,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();

    return () => loop.stop();
  }, [potScale, flameFloat]);

  return (
    <SafeScreen backgroundColor="#0D0D0D">
      {/* Background Textile Subtle Motif */}
      <View style={styles.patternLayer}>
        <NigeriaPattern opacity={0.08} />
      </View>

      <View style={styles.container}>
        {/* Top Tagline */}
        <View style={styles.taglineBadge}>
          <Text style={styles.taglineText}>WEST AFRICA KITCHEN WARS</Text>
        </View>

        {/* Hero Illustration */}
        <Animated.View
          style={[
            styles.heroContainer,
            { transform: [{ scale: potScale }] },
          ]}
        >
          <Animated.Text
            style={[
              styles.crownEmoji,
              { transform: [{ translateY: flameFloat }] },
            ]}
          >
            👑
          </Animated.Text>
          <Text style={styles.potEmoji}>🍲</Text>
          <View style={styles.fireRow}>
            <Text style={styles.fireEmoji}>🔥</Text>
            <Text style={styles.fireEmoji}>🔥</Text>
            <Text style={styles.fireEmoji}>🔥</Text>
          </View>
        </Animated.View>

        {/* Titles */}
        <View style={styles.header}>
          <Text style={styles.title}>JOLLOF</Text>
          <Text style={styles.titleAccent}>THRONE</Text>
          <Text style={styles.subtitle}>
            16 Nations. 1 Sacred Grain. Claim the Crown.
          </Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <Button
            title="CLAIM THE THRONE"
            icon="⚔️"
            color="#008751"
            onPress={() => router.push('/world-map')}
            style={styles.mainButton}
          />

          <View style={styles.subActions}>
            <Button
              title="Cookbook"
              icon="📖"
              variant="ghost"
              color="#F5D142"
              onPress={() => router.push('/cookbook')}
              style={styles.halfButton}
            />
            <Button
              title="High Scores"
              icon="🏆"
              variant="ghost"
              color="#F5D142"
              onPress={() => router.push('/leaderboard')}
              style={styles.halfButton}
            />
          </View>
        </View>

        {/* Footer Cultural Notice */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Dedicated to the rich culinary heritage of West Africa
          </Text>
        </View>
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  patternLayer: {
    ...StyleSheet.absoluteFill,
    zIndex: 1,
  },
  container: {
    flex: 1,
    zIndex: 2,
    paddingHorizontal: LAYOUT.spacingL,
    justifyContent: 'space-between',
    paddingVertical: LAYOUT.spacingM,
  },
  taglineBadge: {
    alignSelf: 'center',
    backgroundColor: 'rgba(245, 209, 66, 0.12)',
    paddingHorizontal: LAYOUT.spacingM,
    paddingVertical: LAYOUT.spacingXS + 2,
    borderRadius: LAYOUT.radiusPill,
    borderWidth: 1,
    borderColor: 'rgba(245, 209, 66, 0.3)',
    marginTop: LAYOUT.spacingS,
  },
  taglineText: {
    ...TYPOGRAPHY.labelUpper,
    color: '#F5D142',
    letterSpacing: 2,
    fontSize: 11,
  },
  heroContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: LAYOUT.spacingS,
  },
  crownEmoji: {
    fontSize: 48,
    marginBottom: -16,
    zIndex: 10,
  },
  potEmoji: {
    fontSize: 100,
    includeFontPadding: false,
  },
  fireRow: {
    flexDirection: 'row',
    marginTop: -20,
    gap: 4,
  },
  fireEmoji: {
    fontSize: 26,
  },
  header: {
    alignItems: 'center',
  },
  title: {
    ...TYPOGRAPHY.titleLarge,
    fontSize: 44,
    color: '#F5F5F0',
    letterSpacing: 2,
    lineHeight: 46,
  },
  titleAccent: {
    ...TYPOGRAPHY.titleLarge,
    fontSize: 46,
    color: '#F5D142',
    letterSpacing: 3,
    lineHeight: 48,
    textShadowColor: 'rgba(245, 209, 66, 0.4)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  subtitle: {
    ...TYPOGRAPHY.dishName,
    fontSize: 16,
    color: '#9B9B8F',
    marginTop: LAYOUT.spacingS,
    textAlign: 'center',
  },
  actions: {
    width: '100%',
    gap: LAYOUT.spacingM,
  },
  mainButton: {
    width: '100%',
  },
  subActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: LAYOUT.spacingM,
  },
  halfButton: {
    flex: 1,
  },
  footer: {
    alignItems: 'center',
    paddingBottom: LAYOUT.spacingXS,
  },
  footerText: {
    ...TYPOGRAPHY.label,
    color: '#666666',
    fontSize: 11,
    textAlign: 'center',
  },
});

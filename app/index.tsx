import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import Svg, { Path, Rect, Ellipse } from 'react-native-svg';
import {
  Crown,
  FireFlame,
  Book,
  Trophy,
} from 'iconoir-react-native';
import { SafeScreen } from '../src/components/layout/SafeScreen';
import { Button } from '../src/components/ui/Button';
import { TYPOGRAPHY } from '../src/constants/typography';
import { LAYOUT } from '../src/constants/layout';
import { NigeriaPattern } from '../src/components/patterns/NigeriaPattern';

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
          <Animated.View
            style={[
              styles.crownWrapper,
              { transform: [{ translateY: flameFloat }] },
            ]}
          >
            <Crown width={56} height={56} color="#F5D142" strokeWidth={2.2} />
          </Animated.View>

          <View style={styles.potWrapper}>
            <Svg width={110} height={90} viewBox="0 0 110 90">
              <Path d="M12 36 C4 36, 4 52, 14 54" stroke="#F5D142" strokeWidth={3.5} strokeLinecap="round" fill="none" />
              <Path d="M98 36 C106 36, 106 52, 96 54" stroke="#F5D142" strokeWidth={3.5} strokeLinecap="round" fill="none" />
              <Rect x="16" y="24" width="78" height="10" rx="5" fill="#E6A100" stroke="#F5D142" strokeWidth={1.5} />
              <Path d="M20 34 Q15 68 55 74 Q95 68 90 34 Z" fill="#1C1814" stroke="#F5D142" strokeWidth={2.5} />
              <Ellipse cx="55" cy="40" rx="26" ry="6" fill="#C0392B" opacity={0.85} />
              <Path d="M30 72 L24 86" stroke="#F5D142" strokeWidth={3.5} strokeLinecap="round" />
              <Path d="M55 74 L55 88" stroke="#F5D142" strokeWidth={3.5} strokeLinecap="round" />
              <Path d="M80 72 L86 86" stroke="#F5D142" strokeWidth={3.5} strokeLinecap="round" />
            </Svg>
          </View>

          <View style={styles.fireRow}>
            <FireFlame width={26} height={26} color="#E74C3C" strokeWidth={2.5} />
            <FireFlame width={32} height={32} color="#F39C12" strokeWidth={2.5} />
            <FireFlame width={26} height={26} color="#E74C3C" strokeWidth={2.5} />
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
            icon={<FireFlame width={20} height={20} color="#FFFFFF" strokeWidth={2.2} />}
            color="#008751"
            onPress={() => router.push('/world-map')}
            style={styles.mainButton}
          />

          <View style={styles.subActions}>
            <Button
              title="Cookbook"
              icon={<Book width={18} height={18} color="#F5D142" strokeWidth={2} />}
              variant="ghost"
              color="#F5D142"
              onPress={() => router.push('/cookbook')}
              style={styles.halfButton}
            />
            <Button
              title="High Scores"
              icon={<Trophy width={18} height={18} color="#F5D142" strokeWidth={2} />}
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
  crownWrapper: {
    marginBottom: -16,
    zIndex: 10,
  },
  potWrapper: {
    padding: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 60,
  },
  fireRow: {
    flexDirection: 'row',
    marginTop: -10,
    gap: 8,
    alignItems: 'center',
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

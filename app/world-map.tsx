import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeScreen } from '../src/components/layout/SafeScreen';
import { CountryCard } from '../src/components/ui/CountryCard';
import { ALL_COUNTRIES } from '../src/data/countries';
import { useUnlockedCountries } from '../src/hooks/storage/useUnlockedCountries';
import { useBestScores } from '../src/hooks/storage/useBestScores';
import { TYPOGRAPHY } from '../src/constants/typography';
import { LAYOUT } from '../src/constants/layout';
import { COLORS } from '../src/constants/colors';

export default function WorldMapScreen() {
  const router = useRouter();
  const { unlockedIds, isUnlocked } = useUnlockedCountries();
  const { getBestScore } = useBestScores();

  const handleSelectCountry = (countryId: string) => {
    router.push({
      pathname: '/game',
      params: { countryId, dishIndex: '0' },
    });
  };

  const unlockedCount = ALL_COUNTRIES.filter((c) => isUnlocked(c.id)).length;

  return (
    <SafeScreen backgroundColor={COLORS.background}>
      <View style={styles.header}>
        <View style={styles.navRow}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.backText}>← HOME</Text>
          </Pressable>

          <View style={styles.trophyLinks}>
            <Pressable
              onPress={() => router.push('/cookbook')}
              style={styles.iconButton}
            >
              <Text style={styles.iconButtonText}>📖</Text>
            </Pressable>
            <Pressable
              onPress={() => router.push('/leaderboard')}
              style={styles.iconButton}
            >
              <Text style={styles.iconButtonText}>🏆</Text>
            </Pressable>
          </View>
        </View>

        <Text style={styles.title}>WEST AFRICA ARENA</Text>
        <Text style={styles.subtitle}>
          Select a kitchen to defend your culinary pride
        </Text>

        <View style={styles.progressContainer}>
          <Text style={styles.progressText}>
            CONQUERED: {unlockedCount} / {ALL_COUNTRIES.length} NATIONS
          </Text>
          <View style={styles.progressBarBg}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${(unlockedCount / ALL_COUNTRIES.length) * 100}%` },
              ]}
            />
          </View>
        </View>
      </View>

      {/* 2-Column Grid using ScrollView (NOT FlatList as per Section 6 rule) */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.grid}>
          {ALL_COUNTRIES.map((country) => {
            const unlocked = isUnlocked(country.id);
            const bestScore = getBestScore(country.id);

            return (
              <CountryCard
                key={country.id}
                country={country}
                isUnlocked={unlocked}
                bestScore={bestScore}
                onPress={() => handleSelectCountry(country.id)}
              />
            );
          })}
        </View>
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: LAYOUT.spacingL,
    paddingTop: LAYOUT.spacingS,
    paddingBottom: LAYOUT.spacingM,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  navRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: LAYOUT.spacingS,
  },
  backButton: {
    paddingVertical: 4,
  },
  backText: {
    ...TYPOGRAPHY.labelUpper,
    color: '#9B9B8F',
    fontSize: 12,
  },
  trophyLinks: {
    flexDirection: 'row',
    gap: 12,
  },
  iconButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconButtonText: {
    fontSize: 18,
  },
  title: {
    ...TYPOGRAPHY.titleMedium,
    fontSize: 26,
    color: '#F5F5F0',
    letterSpacing: 0.5,
  },
  subtitle: {
    ...TYPOGRAPHY.body,
    fontSize: 13,
    color: '#9B9B8F',
    marginTop: 2,
  },
  progressContainer: {
    marginTop: LAYOUT.spacingM,
  },
  progressText: {
    ...TYPOGRAPHY.labelUpper,
    color: '#F5D142',
    fontSize: 10,
    marginBottom: 6,
  },
  progressBarBg: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#008751',
  },
  scrollContent: {
    paddingHorizontal: LAYOUT.spacingL,
    paddingTop: LAYOUT.spacingM,
    paddingBottom: LAYOUT.spacingXL,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
});

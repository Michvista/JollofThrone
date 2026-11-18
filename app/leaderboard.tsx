import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Trophy, Crown, Medal, Star, Hat } from 'iconoir-react-native';
import { SafeScreen } from '../src/components/layout/SafeScreen';
import { useBestScores } from '../src/hooks/storage/useBestScores';
import { useUnlockedCountries } from '../src/hooks/storage/useUnlockedCountries';
import { COUNTRIES_MAP, ALL_COUNTRIES } from '../src/data/countries';
import { TYPOGRAPHY } from '../src/constants/typography';
import { LAYOUT } from '../src/constants/layout';
import { COLORS } from '../src/constants/colors';

export default function LeaderboardScreen() {
  const router = useRouter();
  const { scores, bestScoresByCountry } = useBestScores();
  const { unlockedIds } = useUnlockedCountries();

  // Calculate Cumulative Score
  const totalScore = Object.values(bestScoresByCountry).reduce(
    (sum, val) => sum + val,
    0
  );

  // Culinary Rank
  const getCulinaryRank = () => {
    const conquered = unlockedIds.length;
    if (conquered >= 16) {
      return {
        title: 'EMPEROR OF THE JOLLOF THRONE',
        icon: <Crown width={36} height={36} color="#F5D142" strokeWidth={2.2} />,
      };
    }
    if (conquered >= 12) {
      return {
        title: 'GRAND MASTER CHEF OF WEST AFRICA',
        icon: <Trophy width={36} height={36} color="#F5D142" strokeWidth={2.2} />,
      };
    }
    if (conquered >= 8) {
      return {
        title: 'PARTY JOLLOF MAESTRO',
        icon: <Medal width={36} height={36} color="#F5D142" strokeWidth={2.2} />,
      };
    }
    if (conquered >= 4) {
      return {
        title: 'STREET FOOD SENSATION',
        icon: <Star width={36} height={36} color="#F5D142" strokeWidth={2.2} />,
      };
    }
    return {
      title: 'KITCHEN APPRENTICE',
      icon: <Hat width={36} height={36} color="#F5D142" strokeWidth={2.2} />,
    };
  };

  const rank = getCulinaryRank();

  return (
    <SafeScreen backgroundColor={COLORS.background}>
      <View style={styles.header}>
        <View style={styles.navRow}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.backText}>← ARENA</Text>
          </Pressable>
        </View>

        <View style={styles.titleRow}>
          <Text style={styles.title}>LEADERBOARD & RANKS</Text>
          <View style={styles.titleIconWrapper}>
            <Trophy width={24} height={24} color="#F5D142" strokeWidth={2} />
          </View>
        </View>
        <Text style={styles.subtitle}>
          Track your culinary supremacy across 16 nations
        </Text>

        {/* Player Culinary Title Card */}
        <View style={styles.rankCard}>
          <View style={styles.rankIconWrapper}>{rank.icon}</View>
          <View style={styles.rankMeta}>
            <Text style={styles.rankLabel}>CURRENT TITLE</Text>
            <Text style={styles.rankTitle}>{rank.title}</Text>
            <Text style={styles.rankScore}>TOTAL BEST SCORE: {totalScore} PTS</Text>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Country Bests Grid */}
        <Text style={styles.sectionHeader}>PERSONAL BESTS BY NATION</Text>
        <View style={styles.bestsGrid}>
          {ALL_COUNTRIES.map((country) => {
            const best = bestScoresByCountry[country.id] || 0;
            return (
              <View key={country.id} style={styles.bestItem}>
                <Text style={styles.bestFlag}>{country.flag}</Text>
                <View style={styles.bestInfo}>
                  <Text style={styles.bestCountry}>{country.name}</Text>
                  <Text style={styles.bestScoreText}>{best > 0 ? `${best} pts` : '—'}</Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Recent Matches History */}
        <Text style={styles.sectionHeader}>RECENT BATTLE HISTORY</Text>
        {scores.length === 0 ? (
          <View style={styles.emptyHistory}>
            <Text style={styles.emptyText}>No battles recorded yet. Play a match!</Text>
          </View>
        ) : (
          <View style={styles.historyList}>
            {scores.map((score, index) => {
              const country = COUNTRIES_MAP[score.countryId];
              return (
                <View key={index} style={styles.historyItem}>
                  <Text style={styles.historyFlag}>{country?.flag || '🍲'}</Text>
                  <View style={styles.historyMeta}>
                    <Text style={styles.historyDish}>{score.dishName}</Text>
                    <Text style={styles.historyDate}>
                      {new Date(score.date).toLocaleDateString()}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.resultBadge,
                      { backgroundColor: score.won ? '#2ECC71' : '#E74C3C' },
                    ]}
                  >
                    <Text style={styles.resultText}>
                      {score.won ? 'VICTORY' : 'DEFEAT'} +{score.value}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}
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
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  titleIconWrapper: {
    marginLeft: 8,
  },
  rankIconWrapper: {
    marginRight: LAYOUT.spacingM,
  },
  rankCard: {
    backgroundColor: COLORS.surfaceHigh,
    borderRadius: LAYOUT.radiusMed,
    padding: LAYOUT.spacingM,
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: LAYOUT.spacingM,
    borderWidth: 1,
    borderColor: 'rgba(245, 209, 66, 0.3)',
  },
  rankIcon: {
    fontSize: 36,
    marginRight: LAYOUT.spacingM,
  },
  rankMeta: {
    flex: 1,
  },
  rankLabel: {
    ...TYPOGRAPHY.labelUpper,
    color: '#F5D142',
    fontSize: 10,
    letterSpacing: 1.5,
  },
  rankTitle: {
    ...TYPOGRAPHY.titleMedium,
    fontSize: 16,
    color: '#FFFFFF',
    marginTop: 2,
  },
  rankScore: {
    ...TYPOGRAPHY.label,
    color: '#9B9B8F',
    fontSize: 12,
    marginTop: 4,
  },
  scrollContent: {
    paddingHorizontal: LAYOUT.spacingL,
    paddingTop: LAYOUT.spacingM,
    paddingBottom: LAYOUT.spacingXL,
  },
  sectionHeader: {
    ...TYPOGRAPHY.labelUpper,
    color: '#9B9B8F',
    fontSize: 11,
    letterSpacing: 1.5,
    marginVertical: LAYOUT.spacingM,
  },
  bestsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  bestItem: {
    width: '48%',
    backgroundColor: COLORS.surface,
    padding: LAYOUT.spacingS,
    borderRadius: LAYOUT.radiusSmall,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  bestFlag: {
    fontSize: 24,
    marginRight: 8,
  },
  bestInfo: {
    flex: 1,
  },
  bestCountry: {
    ...TYPOGRAPHY.label,
    fontSize: 11,
    color: '#F5F5F0',
  },
  bestScoreText: {
    ...TYPOGRAPHY.score,
    fontSize: 13,
    color: '#F5D142',
  },
  emptyHistory: {
    paddingVertical: LAYOUT.spacingL,
    alignItems: 'center',
  },
  emptyText: {
    ...TYPOGRAPHY.body,
    color: '#777777',
    fontSize: 13,
  },
  historyList: {
    gap: 8,
  },
  historyItem: {
    backgroundColor: COLORS.surface,
    padding: LAYOUT.spacingM,
    borderRadius: LAYOUT.radiusSmall,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  historyFlag: {
    fontSize: 26,
    marginRight: 12,
  },
  historyMeta: {
    flex: 1,
  },
  historyDish: {
    ...TYPOGRAPHY.bodyStrong,
    color: '#F5F5F0',
    fontSize: 14,
  },
  historyDate: {
    ...TYPOGRAPHY.label,
    color: '#777777',
    fontSize: 11,
  },
  resultBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: LAYOUT.radiusPill,
  },
  resultText: {
    ...TYPOGRAPHY.labelUpper,
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
});

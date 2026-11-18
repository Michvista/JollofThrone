import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Book, Trophy, Star } from 'iconoir-react-native';
import { SafeScreen } from '../src/components/layout/SafeScreen';
import { CountryCard } from '../src/components/ui/CountryCard';
import { Button } from '../src/components/ui/Button';
import { ALL_COUNTRIES } from '../src/data/countries';
import { Country, Dish } from '../src/types/Country';
import { useUnlockedCountries } from '../src/hooks/storage/useUnlockedCountries';
import { useBestScores } from '../src/hooks/storage/useBestScores';
import { useCookbook } from '../src/hooks/storage/useCookbook';
import { TYPOGRAPHY } from '../src/constants/typography';
import { LAYOUT } from '../src/constants/layout';
import { COLORS } from '../src/constants/colors';

export default function WorldMapScreen() {
  const router = useRouter();
  const { unlockedIds, isUnlocked } = useUnlockedCountries();
  const { getBestScore } = useBestScores();
  const { isRecipeCollected } = useCookbook();

  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);

  const handleSelectCountry = (country: Country) => {
    setSelectedCountry(country);
  };

  const handleStartDish = (dishIndex: number) => {
    if (!selectedCountry) return;
    const cid = selectedCountry.id;
    setSelectedCountry(null);
    router.push({
      pathname: '/game',
      params: { countryId: cid, dishIndex: dishIndex.toString() },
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
              <Book width={18} height={18} color="#F5D142" strokeWidth={2} />
            </Pressable>
            <Pressable
              onPress={() => router.push('/leaderboard')}
              style={styles.iconButton}
            >
              <Trophy width={18} height={18} color="#F5D142" strokeWidth={2} />
            </Pressable>
          </View>
        </View>

        <Text style={styles.title}>WEST AFRICA ARENA</Text>
        <Text style={styles.subtitle}>
          32 Culinary Battles Across 16 Nations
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

      {/* 2-Column Grid using ScrollView */}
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
                onPress={() => handleSelectCountry(country)}
              />
            );
          })}
        </View>
      </ScrollView>

      {/* Dish Selection Modal */}
      {selectedCountry && (
        <Modal
          transparent
          animationType="fade"
          visible={true}
          onRequestClose={() => setSelectedCountry(null)}
        >
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setSelectedCountry(null)}
          >
            <Pressable
              style={[
                styles.modalContent,
                { borderColor: selectedCountry.palette.primary },
              ]}
              onPress={(e) => e.stopPropagation()}
            >
              <View style={styles.modalHeader}>
                <Text style={styles.modalFlag}>{selectedCountry.flag}</Text>
                <View style={styles.modalTitleBlock}>
                  <Text
                    style={[
                      styles.modalCountryName,
                      { color: selectedCountry.palette.primary },
                    ]}
                  >
                    {selectedCountry.name}
                  </Text>
                  <Text style={styles.modalCapital}>
                    Capital: {selectedCountry.capital} • Level {selectedCountry.difficulty}
                  </Text>
                </View>
              </View>

              <Text style={styles.modalInstruction}>
                CHOOSE YOUR CULINARY CHALLENGE:
              </Text>

              <View style={styles.dishesList}>
                {selectedCountry.dishes.map((dish: Dish, idx: number) => {
                  const isDishMastered = isRecipeCollected(selectedCountry.id, dish.name);

                  return (
                    <Pressable
                      key={dish.name}
                      onPress={() => handleStartDish(idx)}
                      style={[
                        styles.dishCard,
                        {
                          borderColor:
                            idx === 0
                              ? selectedCountry.palette.primary
                              : selectedCountry.palette.secondary,
                        },
                      ]}
                    >
                      <View style={styles.dishCardHeader}>
                        <Text style={styles.dishCardEmoji}>
                          {dish.cultureCard.emoji}
                        </Text>
                        <View style={styles.dishCardMeta}>
                          <Text style={styles.dishLevelTag}>
                            {idx === 0 ? 'DISH 1: NATIONAL STAPLE' : 'DISH 2: HERITAGE SPECIALTY'}
                          </Text>
                          <Text style={styles.dishCardTitle}>{dish.name}</Text>
                          {dish.nativeName && (
                            <Text style={styles.dishCardNative}>
                              ({dish.nativeName})
                            </Text>
                          )}
                        </View>
                        {isDishMastered && (
                          <View style={styles.masteredBadge}>
                            <Star width={10} height={10} color="#FFFFFF" strokeWidth={2.5} />
                            <Text style={styles.masteredText}>WON</Text>
                          </View>
                        )}
                      </View>
                      <Text style={styles.dishCardFact} numberOfLines={2}>
                        {dish.cultureCard.body}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Button
                title="CANCEL"
                variant="ghost"
                color="#9B9B8F"
                onPress={() => setSelectedCountry(null)}
                style={styles.cancelBtn}
              />
            </Pressable>
          </Pressable>
        </Modal>
      )}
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
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.82)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: LAYOUT.spacingL,
  },
  modalContent: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: COLORS.surfaceHigh,
    borderRadius: LAYOUT.radiusLarge,
    padding: LAYOUT.spacingL,
    borderWidth: 2,
    ...LAYOUT.shadowCard,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: LAYOUT.spacingM,
  },
  modalFlag: {
    fontSize: 48,
    marginRight: 12,
  },
  modalTitleBlock: {
    flex: 1,
  },
  modalCountryName: {
    ...TYPOGRAPHY.titleMedium,
    fontSize: 22,
  },
  modalCapital: {
    ...TYPOGRAPHY.label,
    color: '#9B9B8F',
    fontSize: 12,
    marginTop: 2,
  },
  modalInstruction: {
    ...TYPOGRAPHY.labelUpper,
    color: '#F5D142',
    fontSize: 11,
    letterSpacing: 1,
    marginBottom: LAYOUT.spacingS,
  },
  dishesList: {
    gap: 12,
    marginBottom: LAYOUT.spacingM,
  },
  dishCard: {
    backgroundColor: COLORS.surface,
    borderRadius: LAYOUT.radiusMed,
    padding: LAYOUT.spacingM,
    borderWidth: 1.5,
  },
  dishCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  dishCardEmoji: {
    fontSize: 28,
    marginRight: 10,
  },
  dishCardMeta: {
    flex: 1,
  },
  dishLevelTag: {
    ...TYPOGRAPHY.labelUpper,
    color: '#F5D142',
    fontSize: 9,
  },
  dishCardTitle: {
    ...TYPOGRAPHY.titleMedium,
    fontSize: 16,
    color: '#FFFFFF',
  },
  dishCardNative: {
    ...TYPOGRAPHY.dishNameSmall,
    color: '#9B9B8F',
    fontSize: 12,
  },
  masteredBadge: {
    backgroundColor: '#008751',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: LAYOUT.radiusPill,
  },
  masteredText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  dishCardFact: {
    ...TYPOGRAPHY.body,
    fontSize: 12,
    color: '#9B9B8F',
    lineHeight: 16,
  },
  cancelBtn: {
    width: '100%',
    marginTop: 4,
  },
});

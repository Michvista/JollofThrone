import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Crown, Book, Check, Map } from 'iconoir-react-native';
import { SafeScreen } from '../src/components/layout/SafeScreen';
import { AnimatedBackground } from '../src/components/layout/AnimatedBackground';
import { CultureCardView } from '../src/components/ui/CultureCardView';
import { Button } from '../src/components/ui/Button';
import { COUNTRIES_MAP } from '../src/data/countries';
import { useCookbook } from '../src/hooks/storage/useCookbook';
import { TYPOGRAPHY } from '../src/constants/typography';
import { LAYOUT } from '../src/constants/layout';

export default function CultureCardScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    countryId: string;
    dishIndex?: string;
    score?: string;
  }>();

  const countryId = params.countryId || 'nigeria';
  const dishIndex = parseInt(params.dishIndex || '0', 10);
  const score = params.score || '0';

  const country = COUNTRIES_MAP[countryId] || COUNTRIES_MAP['nigeria'];
  const dish = country.dishes[dishIndex] || country.dishes[0];

  const { addRecipe, isRecipeCollected } = useCookbook();
  const [saved, setSaved] = useState(false);

  const isAlreadySaved = isRecipeCollected(country.id, dish.name) || saved;

  const handleSaveToCookbook = () => {
    addRecipe({
      countryId: country.id,
      countryName: country.name,
      countryFlag: country.flag,
      dishName: dish.name,
      card: dish.cultureCard,
      dateUnlocked: new Date().toLocaleDateString(),
    });
    setSaved(true);
  };

  const handleContinue = () => {
    router.replace('/world-map');
  };

  return (
    <SafeScreen backgroundColor={country.palette.primary}>
      <AnimatedBackground
        primaryColor={country.palette.primary}
        secondaryColor={country.palette.secondary}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Victory Banner */}
          <View style={styles.victoryBanner}>
            <View style={styles.bannerRow}>
              <Text style={styles.victoryLabel}>KITCHEN CONQUERED!</Text>
              <View style={styles.crownWrapper}>
                <Crown width={16} height={16} color="#F5D142" strokeWidth={2.5} />
              </View>
            </View>
            <Text style={styles.scoreText}>SCORE: {score} PTS</Text>
          </View>

          {/* Top Country Identity */}
          <View style={styles.topSection}>
            <Text style={styles.flagEmoji}>{country.flag}</Text>
            <Text style={styles.countryTitle}>{country.name}</Text>
            <Text style={styles.dishSubtitle}>{dish.name}</Text>
          </View>

          {/* Rendered Culture Card */}
          <View style={styles.cardWrapper}>
            <CultureCardView
              card={dish.cultureCard}
              accentColor={country.palette.primary}
            />
          </View>

          {/* Action Buttons */}
          <View style={styles.actions}>
            <Button
              title={isAlreadySaved ? 'SAVED TO COOKBOOK' : 'ADD TO COOKBOOK'}
              icon={
                isAlreadySaved ? (
                  <Check width={18} height={18} color="#1A1A1A" strokeWidth={2.5} />
                ) : (
                  <Book width={18} height={18} color="#1A1A1A" strokeWidth={2} />
                )
              }
              color="#F5D142"
              textColor="#1A1A1A"
              disabled={isAlreadySaved}
              onPress={handleSaveToCookbook}
              style={styles.actionButton}
            />

            <Button
              title="CONTINUE CAMPAIGN"
              icon={<Map width={18} height={18} color="#FFFFFF" strokeWidth={2} />}
              variant="ghost"
              color="#FFFFFF"
              onPress={handleContinue}
              style={styles.actionButton}
            />
          </View>
        </ScrollView>
      </AnimatedBackground>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: LAYOUT.spacingL,
    paddingTop: LAYOUT.spacingM,
    paddingBottom: LAYOUT.spacingXL,
    alignItems: 'center',
  },
  victoryBanner: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    paddingHorizontal: LAYOUT.spacingL,
    paddingVertical: LAYOUT.spacingS,
    borderRadius: LAYOUT.radiusPill,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    marginBottom: LAYOUT.spacingM,
  },
  bannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  crownWrapper: {
    marginLeft: 6,
  },
  victoryLabel: {
    ...TYPOGRAPHY.labelUpper,
    color: '#F5D142',
    letterSpacing: 2,
    fontSize: 12,
  },
  scoreText: {
    ...TYPOGRAPHY.score,
    color: '#FFFFFF',
    fontSize: 14,
    marginTop: 2,
  },
  topSection: {
    alignItems: 'center',
    marginBottom: LAYOUT.spacingL,
  },
  flagEmoji: {
    fontSize: 72,
    marginBottom: 4,
  },
  countryTitle: {
    ...TYPOGRAPHY.titleLarge,
    fontSize: 36,
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: -0.5,
    textShadowColor: 'rgba(0, 0, 0, 0.4)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  dishSubtitle: {
    ...TYPOGRAPHY.dishName,
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 2,
  },
  cardWrapper: {
    width: '100%',
    maxWidth: 420,
    marginBottom: LAYOUT.spacingL,
  },
  actions: {
    width: '100%',
    maxWidth: 420,
    gap: LAYOUT.spacingM,
  },
  actionButton: {
    width: '100%',
  },
});

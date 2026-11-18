import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Pressable,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Xmark, FireFlame, Refresh, Map } from 'iconoir-react-native';
import { SafeScreen } from '../src/components/layout/SafeScreen';
import { COUNTRIES_MAP, ALL_COUNTRIES } from '../src/data/countries';
import { MASTER_INGREDIENTS } from '../src/data/ingredients/master-ingredients';
import { FallingIngredient } from '../src/components/game/FallingIngredient';
import { CookingPot } from '../src/components/game/CookingPot';
import { OpponentPot } from '../src/components/game/OpponentPot';
import { ComboFlash } from '../src/components/game/ComboFlash';
import { MissEffect } from '../src/components/game/MissEffect';
import { GameTimer } from '../src/components/game/GameTimer';
import { ScoreCounter } from '../src/components/game/ScoreCounter';
import { DishBadge } from '../src/components/ui/DishBadge';
import { Button } from '../src/components/ui/Button';
import { patternSelector } from '../src/utils/ui/patternSelector';
import { useGameLoop } from '../src/hooks/game/useGameLoop';
import { useUnlockedCountries } from '../src/hooks/storage/useUnlockedCountries';
import { useBestScores } from '../src/hooks/storage/useBestScores';
import { TYPOGRAPHY } from '../src/constants/typography';
import { LAYOUT } from '../src/constants/layout';
import { COLORS } from '../src/constants/colors';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function GameScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ countryId: string; dishIndex?: string }>();
  const countryId = params.countryId || 'nigeria';
  const dishIndex = parseInt(params.dishIndex || '0', 10);

  const country = COUNTRIES_MAP[countryId] || COUNTRIES_MAP['nigeria'];
  const PatternComponent = patternSelector.getPattern(country.id);

  const { unlockCountry } = useUnlockedCountries();
  const { recordScore } = useBestScores();

  const [hasProcessedWin, setHasProcessedWin] = useState(false);

  const {
    score,
    combo,
    playerFill,
    opponentFill,
    timeLeft,
    status,
    activeDish,
    activeIngredients,
    difficultyParams,
    wrongEffectTrigger,
    isHitWrong,
    handleIngredientTap,
    removeIngredient,
    restartGame,
  } = useGameLoop({
    country,
    dishIndex,
    onGameEnd: (won, finalScore) => {
      recordScore({
        countryId: country.id,
        dishName: activeDish.name,
        value: finalScore,
        date: new Date().toISOString(),
        won,
      });

      if (won) {
        // Unlock next country in sequence
        const currentIndex = ALL_COUNTRIES.findIndex((c) => c.id === country.id);
        if (currentIndex !== -1 && currentIndex + 1 < ALL_COUNTRIES.length) {
          unlockCountry(ALL_COUNTRIES[currentIndex + 1].id);
        }
      }
    },
  });

  // Once won, navigate to culture-card
  useEffect(() => {
    if (status === 'won' && !hasProcessedWin) {
      setHasProcessedWin(true);
      const timer = setTimeout(() => {
        router.replace({
          pathname: '/culture-card',
          params: {
            countryId: country.id,
            dishIndex: dishIndex.toString(),
            score: score.toString(),
          },
        });
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [status, hasProcessedWin, country.id, dishIndex, score, router]);

  const handleRetry = () => {
    setHasProcessedWin(false);
    restartGame();
  };

  const handleExit = () => {
    router.replace('/world-map');
  };

  return (
    <SafeScreen backgroundColor="#0D0D0D">
      {/* Country Background Textile Pattern at 15% opacity */}
      <View style={styles.patternBackground}>
        <PatternComponent opacity={0.15} />
      </View>

      {/* Top HUD */}
      <View style={styles.hudContainer}>
        <View style={styles.hudTopRow}>
          <Pressable onPress={handleExit} style={styles.exitBtn}>
            <View style={styles.exitRow}>
              <Xmark width={13} height={13} color="#9B9B8F" strokeWidth={2.2} />
              <Text style={styles.exitText}>EXIT</Text>
            </View>
          </Pressable>

          <View style={styles.countryHeader}>
            <Text style={styles.countryFlag}>{country.flag}</Text>
            <Text style={[styles.countryName, { color: country.palette.secondary }]}>
              {country.name.toUpperCase()}
            </Text>
          </View>

          <GameTimer secondsRemaining={timeLeft} />
        </View>

        {/* Dish Name Badge & Score */}
        <View style={styles.hudBottomRow}>
          <DishBadge
            name={activeDish.name}
            nativeName={activeDish.nativeName}
            color={country.palette.secondary}
          />
          <ScoreCounter score={score} />
        </View>
      </View>

      {/* Playfield Area for Falling Ingredients */}
      <View style={styles.playfield}>
        {/* Combo Overlay */}
        <ComboFlash combo={combo} />

        {/* Miss Red Flash Overlay */}
        <MissEffect triggerKey={wrongEffectTrigger} />

        {/* Active Falling Ingredients (Plain View with map, NOT FlatList as per Section 8) */}
        {activeIngredients.map((item) => {
          const ingredientData =
            MASTER_INGREDIENTS[item.ingredientId] || {
              id: item.ingredientId,
              emoji: '🍲',
              label: item.ingredientId,
            };

          return (
            <FallingIngredient
              key={item.id}
              id={item.id}
              ingredient={ingredientData}
              isCorrect={item.isCorrect}
              xNormalized={item.x}
              fallDuration={difficultyParams.fallDuration}
              screenHeight={SCREEN_HEIGHT}
              screenWidth={SCREEN_WIDTH}
              primaryColor={country.palette.primary}
              accentColor={country.palette.secondary}
              onTap={(tappedId, isCorrect) => {
                handleIngredientTap(tappedId, isCorrect);
                removeIngredient(tappedId);
              }}
              onMiss={(missedId) => {
                removeIngredient(missedId);
              }}
            />
          );
        })}
      </View>

      {/* Cooking Duel Pots Section at Bottom */}
      <View style={styles.potsSection}>
        <CookingPot
          fillPercentage={playerFill}
          fillColor={country.palette.potFill}
          isHitWrong={isHitWrong}
        />

        <View style={styles.vsBadge}>
          <Text style={styles.vsText}>VS</Text>
        </View>

        <OpponentPot
          fillPercentage={opponentFill}
          countryName={country.name}
        />
      </View>

      {/* Defeat Overlay Modal */}
      {status === 'lost' && (
        <View style={styles.gameOverOverlay}>
          <View style={styles.gameOverCard}>
            <View style={styles.gameOverIconWrapper}>
              <FireFlame width={54} height={54} color="#E74C3C" strokeWidth={2} />
            </View>
            <Text style={styles.gameOverTitle}>POT BURNT!</Text>
            <Text style={styles.gameOverSubtitle}>
              The rival chef served their {activeDish.name} first!
            </Text>
            <View style={styles.statsRow}>
              <Text style={styles.statLabel}>FINAL SCORE: </Text>
              <Text style={styles.statValue}>{score}</Text>
            </View>

            <View style={styles.modalActions}>
              <Button
                title="TRY AGAIN"
                icon={<Refresh width={18} height={18} color="#FFFFFF" strokeWidth={2.2} />}
                color={country.palette.primary}
                onPress={handleRetry}
                style={styles.modalBtn}
              />
              <Button
                title="BACK TO MAP"
                icon={<Map width={18} height={18} color="#F5D142" strokeWidth={2.2} />}
                variant="ghost"
                color="#F5D142"
                onPress={handleExit}
                style={styles.modalBtn}
              />
            </View>
          </View>
        </View>
      )}
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  patternBackground: {
    ...StyleSheet.absoluteFill,
    zIndex: 1,
  },
  hudContainer: {
    zIndex: 10,
    paddingHorizontal: LAYOUT.spacingL,
    paddingTop: LAYOUT.spacingS,
    paddingBottom: LAYOUT.spacingS,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
    backgroundColor: 'rgba(13, 13, 13, 0.85)',
  },
  hudTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: LAYOUT.spacingXS,
  },
  exitBtn: {
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  exitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  exitText: {
    ...TYPOGRAPHY.labelUpper,
    color: '#9B9B8F',
    fontSize: 11,
  },
  countryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  countryFlag: {
    fontSize: 22,
  },
  countryName: {
    ...TYPOGRAPHY.titleMedium,
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 1,
  },
  hudBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  playfield: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
    zIndex: 5,
  },
  potsSection: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    paddingVertical: LAYOUT.spacingM,
    paddingHorizontal: LAYOUT.spacingM,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
    backgroundColor: 'rgba(13, 13, 13, 0.92)',
    zIndex: 10,
  },
  vsBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'center',
    marginBottom: 20,
  },
  vsText: {
    ...TYPOGRAPHY.labelUpper,
    color: '#F5D142',
    fontSize: 12,
    fontWeight: '900',
  },
  gameOverOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
    padding: LAYOUT.spacingL,
  },
  gameOverCard: {
    backgroundColor: COLORS.surfaceHigh,
    borderRadius: LAYOUT.radiusLarge,
    padding: LAYOUT.spacingXL,
    width: '100%',
    maxWidth: 380,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E74C3C',
    ...LAYOUT.shadowCard,
  },
  gameOverIconWrapper: {
    marginBottom: LAYOUT.spacingS,
  },
  gameOverTitle: {
    ...TYPOGRAPHY.titleMedium,
    color: '#E74C3C',
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 1,
  },
  gameOverSubtitle: {
    ...TYPOGRAPHY.body,
    color: '#F5F5F0',
    textAlign: 'center',
    marginTop: LAYOUT.spacingS,
    marginBottom: LAYOUT.spacingM,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: LAYOUT.spacingM,
  },
  statLabel: {
    ...TYPOGRAPHY.labelUpper,
    color: '#9B9B8F',
    fontSize: 12,
  },
  statValue: {
    ...TYPOGRAPHY.score,
    color: '#F5D142',
    fontSize: 22,
  },
  modalActions: {
    width: '100%',
    gap: LAYOUT.spacingM,
    marginTop: LAYOUT.spacingM,
  },
  modalBtn: {
    width: '100%',
  },
});

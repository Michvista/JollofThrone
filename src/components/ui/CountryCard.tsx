import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
} from 'react-native';
import { Star } from 'iconoir-react-native';
import { Country } from '../../types/Country';
import { TYPOGRAPHY } from '../../constants/typography';
import { LAYOUT } from '../../constants/layout';
import { FlagEmoji } from './FlagEmoji';
import { LockedOverlay } from './LockedOverlay';
import { patternSelector } from '../../utils/ui/patternSelector';
import { ANIMATIONS } from '../../constants/animations';

interface CountryCardProps {
  country: Country;
  isUnlocked: boolean;
  bestScore?: number;
  onPress: () => void;
}

export const CountryCard: React.FC<CountryCardProps> = ({
  country,
  isUnlocked,
  bestScore,
  onPress,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const PatternComponent = patternSelector.getPattern(country.id);
  const activeDish = country.dishes[country.activeDishIndex || 0];

  const handlePressIn = () => {
    if (isUnlocked) {
      Animated.spring(scaleAnim, {
        toValue: ANIMATIONS.buttonPressScale,
        useNativeDriver: true,
        damping: ANIMATIONS.springConfig.damping,
        stiffness: ANIMATIONS.springConfig.stiffness,
      }).start();
    }
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      damping: ANIMATIONS.springConfig.damping,
      stiffness: ANIMATIONS.springConfig.stiffness,
    }).start();
  };

  return (
    <Animated.View
      style={[
        styles.wrapper,
        { transform: [{ scale: scaleAnim }] },
      ]}
    >
      <Pressable
        onPress={isUnlocked ? onPress : undefined}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.card,
          {
            backgroundColor: country.palette.surface,
            borderColor: isUnlocked
              ? country.palette.primary
              : 'rgba(255,255,255,0.1)',
            borderWidth: isUnlocked ? 2 : 1,
          },
          isUnlocked && {
            shadowColor: country.palette.primary,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.35,
            shadowRadius: 10,
            elevation: 7,
          },
        ]}
      >
        {/* Background Cultural Textile Pattern */}
        <View style={styles.patternContainer}>
          <PatternComponent opacity={0.12} />
        </View>

        {/* Content Container */}
        <View style={[styles.content, !isUnlocked && styles.lockedContent]}>
          <View style={styles.topRow}>
            <FlagEmoji flag={country.flag} size={40} />
            {bestScore !== undefined && bestScore > 0 ? (
              <View style={[styles.scoreBadge, { backgroundColor: country.palette.primary }]}>
                <Star width={9} height={9} color="#FFFFFF" strokeWidth={2.5} />
                <Text style={styles.scoreText}>{bestScore}</Text>
              </View>
            ) : null}
          </View>

          <View style={styles.textBlock}>
            <Text
              style={[styles.countryName, { color: country.palette.primary }]}
              numberOfLines={1}
            >
              {country.name}
            </Text>
            <Text style={styles.dishName} numberOfLines={2}>
              {activeDish.name}
            </Text>
          </View>

          {/* Difficulty Dots (1 to 5) */}
          <View style={styles.difficultyContainer}>
            <Text style={styles.difficultyLabel}>LEVEL {country.difficulty}</Text>
            <View style={styles.dotsRow}>
              {[1, 2, 3, 4, 5].map((level) => (
                <View
                  key={level}
                  style={[
                    styles.dot,
                    {
                      backgroundColor:
                        level <= country.difficulty
                          ? country.palette.secondary
                          : 'rgba(255, 255, 255, 0.15)',
                    },
                  ]}
                />
              ))}
            </View>
          </View>
        </View>

        {/* Lock Overlay if Locked */}
        {!isUnlocked && <LockedOverlay difficulty={country.difficulty} />}
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: '48%',
    marginVertical: LAYOUT.spacingS,
    aspectRatio: 3 / 4,
  },
  card: {
    flex: 1,
    borderRadius: LAYOUT.radiusMed,
    overflow: 'hidden',
    position: 'relative',
  },
  patternContainer: {
    ...StyleSheet.absoluteFill,
    zIndex: 1,
  },
  content: {
    flex: 1,
    padding: LAYOUT.spacingM,
    justifyContent: 'space-between',
    zIndex: 2,
  },
  lockedContent: {
    opacity: 0.38,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  scoreBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: LAYOUT.radiusPill,
  },
  scoreText: {
    ...TYPOGRAPHY.label,
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 10,
  },
  textBlock: {
    marginVertical: LAYOUT.spacingXS,
  },
  countryName: {
    ...TYPOGRAPHY.titleMedium,
    fontSize: 19,
    marginBottom: 2,
  },
  dishName: {
    ...TYPOGRAPHY.dishNameSmall,
    color: '#333333',
    fontSize: 13,
  },
  difficultyContainer: {
    marginTop: LAYOUT.spacingXS,
  },
  difficultyLabel: {
    ...TYPOGRAPHY.labelUpper,
    color: '#777777',
    fontSize: 9,
    marginBottom: 4,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});

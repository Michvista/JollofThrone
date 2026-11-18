import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeScreen } from '../src/components/layout/SafeScreen';
import { CultureCardView } from '../src/components/ui/CultureCardView';
import { Button } from '../src/components/ui/Button';
import { useCookbook, CollectedRecipe } from '../src/hooks/storage/useCookbook';
import { ALL_COUNTRIES } from '../src/data/countries';
import { TYPOGRAPHY } from '../src/constants/typography';
import { LAYOUT } from '../src/constants/layout';
import { COLORS } from '../src/constants/colors';

export default function CookbookScreen() {
  const router = useRouter();
  const { recipes, isLoading } = useCookbook();
  const [selectedRecipe, setSelectedRecipe] = useState<CollectedRecipe | null>(null);

  const totalPossible = ALL_COUNTRIES.reduce(
    (acc, curr) => acc + curr.dishes.length,
    0
  );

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
          <View style={styles.counterBadge}>
            <Text style={styles.counterText}>
              {recipes.length} / {totalPossible} DISHES UNLOCKED
            </Text>
          </View>
        </View>

        <Text style={styles.title}>ROYAL COOKBOOK 📖</Text>
        <Text style={styles.subtitle}>
          The ancient recipes and culinary secrets of West Africa
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {recipes.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>📜</Text>
            <Text style={styles.emptyTitle}>YOUR COOKBOOK IS EMPTY</Text>
            <Text style={styles.emptyBody}>
              Win kitchen battles across West Africa to claim and record each nation's
              authentic recipe secrets and UNESCO heritage cards!
            </Text>
            <Button
              title="START COOKING"
              icon="🍲"
              color="#008751"
              onPress={() => router.push('/world-map')}
              style={styles.emptyBtn}
            />
          </View>
        ) : (
          <View style={styles.recipeList}>
            {recipes.map((recipe, index) => (
              <View key={`${recipe.countryId}-${recipe.dishName}-${index}`} style={styles.recipeEntry}>
                <View style={styles.entryHeader}>
                  <Text style={styles.entryFlag}>{recipe.countryFlag}</Text>
                  <View style={styles.entryMeta}>
                    <Text style={styles.entryCountry}>{recipe.countryName}</Text>
                    <Text style={styles.entryDish}>{recipe.dishName}</Text>
                  </View>
                  <Text style={styles.entryDate}>{recipe.dateUnlocked}</Text>
                </View>

                <CultureCardView
                  card={recipe.card}
                  accentColor="#008751"
                />
              </View>
            ))}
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
  counterBadge: {
    backgroundColor: 'rgba(245, 209, 66, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: LAYOUT.radiusPill,
    borderWidth: 1,
    borderColor: 'rgba(245, 209, 66, 0.3)',
  },
  counterText: {
    ...TYPOGRAPHY.labelUpper,
    color: '#F5D142',
    fontSize: 10,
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
  scrollContent: {
    paddingHorizontal: LAYOUT.spacingL,
    paddingTop: LAYOUT.spacingM,
    paddingBottom: LAYOUT.spacingXL,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: LAYOUT.spacingXL,
    paddingHorizontal: LAYOUT.spacingL,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: LAYOUT.spacingM,
  },
  emptyTitle: {
    ...TYPOGRAPHY.titleMedium,
    color: '#F5F5F0',
    fontSize: 20,
    textAlign: 'center',
    marginBottom: LAYOUT.spacingS,
  },
  emptyBody: {
    ...TYPOGRAPHY.body,
    color: '#9B9B8F',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: LAYOUT.spacingL,
  },
  emptyBtn: {
    width: 220,
  },
  recipeList: {
    gap: LAYOUT.spacingL,
  },
  recipeEntry: {
    marginBottom: LAYOUT.spacingM,
  },
  entryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: LAYOUT.spacingS,
  },
  entryFlag: {
    fontSize: 32,
    marginRight: 10,
  },
  entryMeta: {
    flex: 1,
  },
  entryCountry: {
    ...TYPOGRAPHY.labelUpper,
    color: '#F5D142',
    fontSize: 11,
  },
  entryDish: {
    ...TYPOGRAPHY.titleMedium,
    fontSize: 18,
    color: '#F5F5F0',
  },
  entryDate: {
    ...TYPOGRAPHY.label,
    color: '#777777',
    fontSize: 10,
  },
});

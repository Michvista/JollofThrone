/**
 * "What's cooking now": real local time in each capital mapped to the meal
 * people there are typically eating. Drives the live map.
 */
export const UTC_OFFSET: Record<string, number> = {
  nigeria: 1, niger: 1, benin: 1,
  ghana: 0, senegal: 0, 'ivory-coast': 0, gambia: 0, guinea: 0, 'guinea-bissau': 0,
  liberia: 0, mali: 0, mauritania: 0, 'sierra-leone': 0, togo: 0, 'burkina-faso': 0,
  'cape-verde': -1,
};

type Meal = 'breakfast' | 'lunch' | 'dinner' | 'late';

const MEALS: Record<string, Record<Meal, string>> = {
  nigeria: { breakfast: 'Akara & pap', lunch: 'Jollof & dodo', dinner: 'Eba & egusi', late: 'Suya by the roadside' },
  ghana: { breakfast: 'Hausa koko & koose', lunch: 'Waakye', dinner: 'Banku & tilapia', late: 'Kelewele' },
  senegal: { breakfast: 'Café Touba & bread', lunch: 'Thiéboudienne', dinner: 'Mafé', late: 'Dibi grilled lamb' },
  'ivory-coast': { breakfast: 'Bouillie & bread', lunch: 'Garba (attiéké & tuna)', dinner: 'Foutou & sauce graine', late: 'Alloco' },
  gambia: { breakfast: 'Tapalapa bread', lunch: 'Benachin', dinner: 'Domoda', late: 'Afra grilled meat' },
  guinea: { breakfast: 'Millet bouillie', lunch: 'Riz sauce feuille', dinner: 'Sauce arachide', late: 'Brochettes' },
  'guinea-bissau': { breakfast: 'Bread & coffee', lunch: 'Caldo de peixe', dinner: 'Caldo de mancarra', late: 'Grilled fish' },
  liberia: { breakfast: 'Rice bread', lunch: 'Palm butter & rice', dinner: 'Potato greens', late: 'Roasted corn' },
  mali: { breakfast: 'Moni millet porridge', lunch: 'Tigadèguèna', dinner: 'Tô & gombo', late: 'Brochettes' },
  mauritania: { breakfast: 'Bread & mint tea', lunch: 'Thiébou yapp', dinner: 'Couscous', late: 'Three rounds of tea' },
  niger: { breakfast: 'Koko millet porridge', lunch: 'Riz sauce', dinner: 'Dambou', late: 'Kilishi' },
  'sierra-leone': { breakfast: 'Akara', lunch: 'Cassava leaf & rice', dinner: 'Groundnut soup', late: 'Roasted fish' },
  togo: { breakfast: 'Koko & bread', lunch: 'Fufu & groundnut soup', dinner: 'Akume & gboma', late: 'Grilled tilapia' },
  benin: { breakfast: 'Bouillie', lunch: 'Amiwo', dinner: 'Pâte & sauce', late: 'Fried wagashi cheese' },
  'burkina-faso': { breakfast: 'Millet bouillie', lunch: 'Riz gras', dinner: 'Tô & sauce gombo', late: 'Poulet bicyclette' },
  'cape-verde': { breakfast: 'Cachupa refogada', lunch: 'Cachupa', dinner: 'Grilled fish', late: 'Pastel com diabo' },
};

const MEAL_META: Record<Meal, { label: string; emoji: string }> = {
  breakfast: { label: 'Breakfast', emoji: '🌅' },
  lunch: { label: 'Lunch', emoji: '☀️' },
  dinner: { label: 'Dinner', emoji: '🌆' },
  late: { label: 'Late night', emoji: '🌙' },
};

export const localTime = (countryId: string, now = new Date()) => {
  const off = UTC_OFFSET[countryId] ?? 0;
  const mins = (now.getUTCHours() * 60 + now.getUTCMinutes() + off * 60 + 1440) % 1440;
  return { h: Math.floor(mins / 60), m: mins % 60 };
};

export const mealNow = (countryId: string, now = new Date()) => {
  const { h, m } = localTime(countryId, now);
  const meal: Meal = h >= 5 && h < 11 ? 'breakfast' : h >= 11 && h < 17 ? 'lunch' : h >= 17 && h < 22 ? 'dinner' : 'late';
  const dish = MEALS[countryId]?.[meal] ?? 'Something delicious';
  const isNight = h < 6 || h >= 19;
  return {
    meal,
    ...MEAL_META[meal],
    dish,
    isNight,
    clock: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`,
  };
};

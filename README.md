# Jollof Throne 👑🍲
> Claim the Jollof Throne by mastering 16 West African dishes.

[![Mavuly Hackathon 2026](https://img.shields.io/badge/Mavuly%20Hackathon-2026%20Entry-008751.svg)](https://mavuly.com/hackathon)
[![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB.svg)](https://reactnative.dev/)
[![Expo](https://img.shields.io/badge/Expo-SDK%2058-000020.svg)](https://expo.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6.svg)](https://www.typescriptlang.org/)

---

## 🌍 Overview

The **Jollof Wars** have raged across dinner tables, street markets, and social media for decades. Every West African nation claims undisputed culinary supremacy.

**Jollof Throne: West Africa Kitchen Wars** is a fast-paced, replayable mobile arcade rhythm game designed for players who understand authentic West African food culture. Step into 16 national arenas from Lagos to Dakar, Banjul to Yamoussoukro, and Praia to Niamey. Tap the true, authentic ingredients that belong in each sacred pot, dodge foreign impostors, outcook the rival CPU chef, and claim the **Jollof Throne**!

---

## 🎨 "Market Day" Redesign

A bright, tactile 2.5D look: chunky ink outlines, hard drop-shadows, a spinning sunburst title screen, a cast-iron pot on a real wood fire, and a fully hand-built vector art set (no emojis): ~40 illustrated ingredient shapes coloured per ingredient, custom UI icons, rival chef portraits and plated finished dishes.

| Home | Live Kitchen Map | Order Ticket | Gameplay |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/1-home.png" width="180"/> | <img src="docs/screenshots/2-map.png" width="180"/> | <img src="docs/screenshots/3-game-intro.png" width="180"/> | <img src="docs/screenshots/4-game-fact.png" width="180"/> |
| **Kitchen Quiz** | **Served!** | **Cookbook** | **Hall of Chefs** |
| <img src="docs/screenshots/5-game-quiz.png" width="180"/> | <img src="docs/screenshots/6-victory.png" width="180"/> | <img src="docs/screenshots/7-cookbook.png" width="180"/> | <img src="docs/screenshots/8-leaderboard.png" width="180"/> |

**New gameplay layers**
- 📜 **Signature recipe card**: collect the dish's 6 key ingredients for a +10% bonus.
- 🧠 **Fact Unlocked**: the first time each ingredient lands in your pot, you learn something real about it.
- 🧩 **Kitchen Quiz**: a mid-round question (impostor ingredient, dish origin, local dish names). Get it right for +10%; get it wrong and the rival gains ground.
- 🌶️ **Golden Pepper → Spice Rush**: 1.5x fill for 5 seconds.
- 👩🏾‍🍳 **Named rival chefs** for each kitchen, with their own trash talk.
- 🗺️ **Live Kitchen Map**: real country outlines (Natural Earth), each capital's real local time and what's typically being eaten there right now, a campaign route, and "Kitchen Radio" food facts.

---

## 🌐 Play on the web (mobile-first) and deploy to Vercel

The game runs as a mobile web app with the same code as the native build.

- **Phones:** full-screen. Pinch-zoom and double-tap zoom are off, so fast taps register. Pull-to-refresh is off mid-game, and the layout uses dynamic viewport height so the browser bar never hides the pot.
- **Home screen:** installable via "Add to Home Screen" (web manifest, app icons, theme colour, splash while loading).
- **Tablets and desktop:** the game is centred in a phone-sized column.
- **Sharing:** links show a preview image (`public/og-image.png`).

### Deploy

1. Push this repo to GitHub.
2. In Vercel, click **Add New → Project**, then import the repo.
3. Leave the settings as they are. `vercel.json` already sets:
   - build command: `npm run build:web` (`expo export --platform web`)
   - output directory: `dist`
   - an SPA rewrite so deep links like `/world-map` work on refresh
   - long-term caching for the hashed JS bundles
4. Click **Deploy**.

### Run the web build locally

```bash
npm install
npm run build:web      # outputs to dist/
npx serve -s dist      # or: npm run web (dev server)
```

---

## 🍽️ 16 Countries Covered

Every country features authentic local recipes, native ingredient names, unique color palettes, and custom SVG textile background patterns (Adire, Kente, Bogolan, Azulejo, Tuareg, and more):

| Flag | Country | Primary Dish | Native Dish Title | Difficulty | Textile Pattern Motif |
| :---: | :--- | :--- | :--- | :---: | :--- |
| 🇳🇬 | **Nigeria** | Party Jollof Rice | *Jollof Iresi* | Level 1 ⭐ | Adire indigo geometric diamond grid |
| 🇬🇭 | **Ghana** | Waakye | *Waakye* | Level 2 ⭐⭐ | Kente woven strip loom weave |
| 🇸🇳 | **Senegal** | Thiéboudienne (UNESCO) | *Ceebu Jën* | Level 3 ⭐⭐⭐ | Wolof geometric textile motif |
| 🇨🇮 | **Côte d'Ivoire** | Attiéké + Poisson Braisé | *Attiéké* | Level 3 ⭐⭐⭐ | Baoulé diamond gold & emerald |
| 🇬🇲 | **The Gambia** | Domoda & Benachin | *Domoda* | Level 2 ⭐⭐ | Groundnut tie-dye radial ring |
| 🇬🇳 | **Guinea** | Poulet Yassa Guinéen | *Yassa Sigui* | Level 3 ⭐⭐⭐ | Fula geometric chevron bands |
| 🇬🇼 | **Guinea-Bissau** | Caldo de Mancarra | *Caldo di Mancarra* | Level 4 ⭐⭐⭐⭐ | Lusophone-African Azulejo floral medallion |
| 🇱🇷 | **Liberia** | Palava Sauce | *Palava Sauce* | Level 3 ⭐⭐⭐ | Quilted Americo-Liberian patchwork grid |
| 🇲🇱 | **Mali** | Tigadèguèna (Peanut Stew) | *Tigadèguèna* | Level 4 ⭐⭐⭐⭐ | Bogolanfini mud-cloth hatchings |
| 🇲🇷 | **Mauritania** | Thiébou Yapp | *Ceebu Yapp* | Level 4 ⭐⭐⭐⭐ | Islamic 8-pointed star tessellation |
| 🇳🇪 | **Niger** | Dambou & Kilishi | *Dambou* | Level 5 ⭐⭐⭐⭐⭐ | Tuareg Agadez cross motif |
| 🇸🇱 | **Sierra Leone** | Plasas | *Plasas* | Level 4 ⭐⭐⭐⭐ | Gara fabric tie-dye swirl |
| 🇹🇬 | **Togo** | Akume + Gboma Dessi | *Akume* | Level 3 ⭐⭐⭐ | Kpokpo traditional woven stripe |
| 🇧🇯 | **Benin** | Amiwo & Gbegiri | *Amiwo* | Level 3 ⭐⭐⭐ | Dahomey Fon appliqué warrior chevrons |
| 🇧🇫 | **Burkina Faso** | Tô + Sauce Gombo | *Tô* | Level 4 ⭐⭐⭐⭐ | Faso Danfani handwoven cotton weave |
| 🇨🇻 | **Cape Verde** | Cachupa Rica & Xerém | *Cachupa* | Level 5 ⭐⭐⭐⭐⭐ | Atlantic Azulejo crescent wave tile |

---

## 🎮 How to Play

1. **Pick an Arena**: Start in Nigeria and progress across all 16 nations of West Africa.
2. **Watch the Ingredients Fall**: Authentic items (Scotch bonnet, locust beans, smoked fish, crayfish, broken rice, etc.) fall from the kitchen ceiling.
3. **Tap Correct Ingredients**:
   - Each correct ingredient adds **+5% fill** to your pot and **+10 points**.
   - Hitting 3 or more correct ingredients in a row triggers **COMBO MODE 🔥** (bonus pot acceleration + score multipliers!).
4. **Avoid Wrong Ingredients**:
   - Tapping an ingredient that doesn't belong burns the pot (**-2% fill penalty**, **-5 points**, breaks your combo, and flashes red).
5. **Beat the Rival Chef**:
   - The CPU rival chef's pot continuously cooks.
   - Fill your pot to **100%** before the rival chef does, or hold the highest fill when the 60-second timer runs out.
6. **Collect Culture Cards**:
   - Each victory unlocks the country's official **Culture Card** with authentic food history facts, UNESCO origins, and culinary trivia added to your **Royal Cookbook**.

---

## 🏆 Replayability & Win Criteria

Built strictly around the **Mavuly Hackathon 2026** criteria (*"Build something people would actually open twice"*):
- **16-Country Progressive Campaign**: Overcoming each nation unlocks the next challenge along the West African map.
- **Dynamic Difficulty Scaler**: Fall speed, spawn intervals, and false ingredient deception ratios accelerate as the round timer ticks.
- **The Royal Cookbook (Trophy Room)**: 16+ unlockable recipe secret cards documenting centuries of culinary heritage.
- **High Scores & Culinary Ranks**: Earn promotions from *Kitchen Apprentice* 👨🏾‍🍳 to *Party Jollof Maestro* 🍲, up to the ultimate *Emperor of the Jollof Throne* 👑.

---

## 🚀 How to Run

### Prerequisites
- Node.js (v18 or newer)
- npm or yarn
- Expo Go app on your iOS or Android device (or an emulator/simulator)

### Installation
```bash
# Clone the repository
git clone https://github.com/Michvista/Jollof-Throne.git
cd Jollof-Throne

# Install dependencies
npm install

# Start the Expo development server
npx expo start
```

### Running on Device
1. Scan the displayed QR code with the **Expo Go** app (Android) or **Camera** app (iOS).
2. Or press `a` for Android Emulator, `i` for iOS Simulator, or `w` for Web Browser.

---

## 📱 APK Download

Direct build link for testing on real Android hardware:
- **Download APK**: [Jollof Throne Android Build](https://expo.dev/artifacts/eas/jollof-throne.apk) *(or build directly via `npx eas build -p android --profile preview`)*

---

## 🛠️ Tech Stack

- **Framework**: React Native with Expo SDK 58
- **Navigation**: Expo Router (v58 file-based routing)
- **Language**: TypeScript (100% strict, zero `any` types)
- **Animations**: React Native Reanimated (60fps thread-decoupled `useSharedValue`)
- **Graphics**: React Native SVG (16 custom hand-crafted cultural textile patterns)
- **Icons**: Iconoir (`iconoir-react-native` lightweight, clean SVG iconography)
- **Audio & Haptics**: Expo AV (preloaded sound effects) & Expo Haptics
- **Storage**: AsyncStorage (persistent offline unlocked stages, cookbook cards, and high scores)
- **Typography**: `@expo-google-fonts/inter` & `@expo-google-fonts/playfair-display`

---

## 📸 Screenshots

| Splash & Coronation | Arena World Map | Kitchen Battle (60fps) |
| :---: | :---: | :---: |
| ![Splash Screen](assets/screenshots/splash.png) | ![World Map](assets/screenshots/world-map.png) | ![Kitchen Game](assets/screenshots/game.png) |

| Victory Culture Card | Royal Cookbook | Leaderboard & Titles |
| :---: | :---: | :---: |
| ![Culture Card](assets/screenshots/culture-card.png) | ![Cookbook](assets/screenshots/cookbook.png) | ![Leaderboard](assets/screenshots/leaderboard.png) |

---

## 📜 Cultural Dedication

*Jollof Throne* honors the culinary artisans, market women, street stall cooks, and grandmothers across West Africa whose recipes have fed generations and crossed oceans.

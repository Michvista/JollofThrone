# Jollof Throne 👑🍲
### West Africa Kitchen Wars

> Cook your way across 16 West African kitchens. Catch the right ingredients, dodge the impostors, out-cook a rival chef who fights back, and claim the Jollof Throne.

[![Mavuly Hackathon 2026](https://img.shields.io/badge/Mavuly%20Hackathon-2026%20Entry-008751.svg)](https://mavuly.com/hackathon)
[![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB.svg)](https://reactnative.dev/)
[![Expo](https://img.shields.io/badge/Expo-SDK%2058-000020.svg)](https://expo.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6.svg)](https://www.typescriptlang.org/)
[![Mavuly Hackathon 2026](https://img.shields.io/badge/Mavuly%20Hackathon%202026-read%20the%20entry-E5432D.svg)](HACKATHON.md)
[![Web](https://img.shields.io/badge/Web-Vercel%20ready-000000.svg)](#-play-on-the-web--deploy-to-vercel)

<p align="center">
  <img src="docs/art/og-image.png" alt="Jollof Throne" width="720"/>
</p>

<p align="center"><b>▶ Play now: <a href="https://jollofthroneplay.vercel.app">jollofthroneplay.vercel.app</a></b> (any phone browser, works offline after the first visit)<br/><b>Android app:</b> <a href="https://jollofthroneplay.vercel.app/download/jollof-throne.apk">download the APK</a> · <b>iPhone:</b> Safari → Share → Add to Home Screen</p>

> 🏁 **Mavuly Hackathon 2026:** entered as an existing game with documented improvements. See **[HACKATHON.md](HACKATHON.md)** for what was built before and during the hackathon, the playtest results, and the end-to-end test report.

---

## 📖 Contents

1. [The game in 30 seconds](#-the-game-in-30-seconds)
2. [Screenshots](#-screenshots)
3. [How to play](#-how-to-play)
4. [Four ways to play](#-four-ways-to-play)
5. [The 16 kitchens](#-the-16-kitchens)
6. [Built from scratch: the custom art](#-built-from-scratch-the-custom-art)
7. [The live kitchen map](#-the-live-kitchen-map)
8. [Gameplay systems](#-gameplay-systems)
9. [Learning through play](#-learning-through-play)
10. [Mobile web & Vercel](#-play-on-the-web--deploy-to-vercel)
11. [Under the hood](#-under-the-hood)
12. [Project structure](#-project-structure)
13. [Run it locally](#-run-it-locally)
14. [The build journey](#-the-build-journey)
15. [Authorship & AI use](#-authorship--ai-use)
16. [Cultural dedication](#-cultural-dedication)

---

## ⚡ The game in 30 seconds

The **Jollof Wars** have raged across dinner tables, street markets and social media for decades. Every West African nation claims culinary supremacy. This game settles it in the kitchen.

- **16 countries, 48 dishes.** From Party Jollof in Lagos to Pastel com Diabo Dentro in Praia.
- **60-second cook-offs.** Ingredients fall into your kitchen. Tap the ones that belong in the dish, dodge the impostors from other kitchens, and fill your pot before the rival chef fills theirs.
- **A rival who fights back.** Each kitchen has a named chef who chases you, goes into stirring frenzies, and profits from your mistakes.
- **Learn as you cook.** Every ingredient you catch unlocks a real food fact. Each round has a Kitchen Quiz, and every win adds a recipe card to your cookbook.
- **Four modes.** The 16-kitchen campaign, a **Daily Challenge** that's the same for everyone (with streaks and a shareable result), **Kitchen Rush** (endless), and **Play a Friend** (pass & play on one phone, or a WhatsApp challenge link).
- **Plenty to collect.** 144 stars, 48 recipe cards, 6 chef ranks and personal bests.
- **Built for real phones.** Works offline, loads light on slow data, and has a 5-track original soundtrack that pauses when you leave the app.
- **One codebase, three platforms.** iOS, Android, and a mobile-first web app you can install on your home screen.

---

## 📸 Screenshots

| Home | Live Kitchen Map | Order Ticket | Cooking |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/1-home.png" width="190"/> | <img src="docs/screenshots/2-map.png" width="190"/> | <img src="docs/screenshots/3-game-intro.png" width="190"/> | <img src="docs/screenshots/4-game-fact.png" width="190"/> |
| **Kitchen Quiz** | **Served!** | **Cookbook** | **Hall of Chefs** |
| <img src="docs/screenshots/5-game-quiz.png" width="190"/> | <img src="docs/screenshots/6-victory.png" width="190"/> | <img src="docs/screenshots/7-cookbook.png" width="190"/> | <img src="docs/screenshots/8-leaderboard.png" width="190"/> |
| **Live Match lobby** | **Live race** | **Live result** | **Friends Record** |
| <img src="docs/screenshots/14-live-lobby.png" width="190"/> | <img src="docs/screenshots/15-live-race.png" width="190"/> | <img src="docs/screenshots/16-live-result.png" width="190"/> | <img src="docs/screenshots/17-friends-record.png" width="190"/> |
| **Daily Challenge** | **Kitchen Rush** | **Play a Friend** | **Challenge won** |
| <img src="docs/screenshots/9-daily.png" width="190"/> | <img src="docs/screenshots/10-rush.png" width="190"/> | <img src="docs/screenshots/12-versus.png" width="190"/> | <img src="docs/screenshots/13-challenge.png" width="190"/> |

**Every finished dish is drawn from its own recipe:**

<p align="center"><img src="docs/art/dish-gallery.png" alt="Plated finished dishes" width="820"/></p>

**Before → after the "Market Day" redesign:**

<p align="center"><img src="docs/art/before-after.png" alt="Before and after the redesign" width="820"/></p>

---

## 🎮 How to play

1. **Pick a kitchen on the map.** You start in Nigeria. Each win unlocks the next country along the campaign route.
2. **Read the order ticket.** It shows the dish, its local name, its **6 signature ingredients**, and the rival chef you're up against.
3. **Light the fire.** After a 3-2-1 countdown, ingredients start falling.
4. **Tap what belongs in the pot:**

   | Action | Effect |
   | :--- | :--- |
   | ✅ Tap a real ingredient | **+3% pot**, +10 pts, builds your combo |
   | 🔥 3+ in a row (combo) | bonus fill and a score multiplier |
   | 📜 Collect all 6 signature ingredients | **SIGNATURE RECIPE: +10%** and +100 pts |
   | 🌶️ Tap the Golden Pepper | **SPICE RUSH:** 1.5× fill for 5 s |
   | ❌ Tap an impostor | **−5% pot**, −15 pts, combo broken, **rival +2%** |
   | ⬇️ Let a real ingredient drop | combo broken, **rival grabs it (+1%)** |

5. **Kitchen Quiz.** Halfway through the round (or once your pot reaches 45%), the game pauses for a question. A right answer gives **+10%**; a wrong one gives the rival a big push.
6. **Win the cook-off.** Fill your pot to 100% first, or have the fuller pot when the 60-second clock runs out.
7. **Get served.** You see your plated dish, earn up to 3 stars, read the dish's story, and the recipe card goes into your cookbook.

---

## 🕹️ Four ways to play

### 1. Campaign: 16 kitchens, 48 dishes
Travel from Nigeria to Cape Verde. Each kitchen has three dishes (a national staple, a heritage dish and a local favourite), a named rival chef, and a heat level from 1 to 5. Winning unlocks the next country.

### 2. Daily Challenge: same dish for everyone
- **One dish a day, worked out from the date.** It needs no server, so it works offline, and days roll over at midnight WAT.
- **The same ingredient sequence and quiz for every player,** generated from a seeded random number generator (`src/utils/game/rng.ts`). Everyone plays the exact same round, so scores are directly comparable.
- **Your first try counts.** Later attempts are practice and don't change your official score.
- **Streaks** count the days you've played in a row.
- **A shareable result card** for WhatsApp, Wordle-style:
  ```
  Jollof Throne Daily #1 🍲
  Sauce Feuille 🇬🇳
  ⭐⭐⭐ · 630 pts
  🔥 Streak 1
  ```

### 3. Kitchen Rush: endless
- **3 lives.** Orders come from all 48 dishes, one after another.
- **Each order has a time limit:** 30 seconds, then 2 seconds less per order, down to 16. Running out of time or tapping an impostor costs a life.
- **The kitchen gets faster** with every order served. How many can you serve?

### 4. Play a Friend: live, same phone, or by link
**Live Match (real time):** you and a friend race the **same round at the same time**, each on your own phone. You see the game from your own view as usual, but the AI chef's pot is replaced by **your friend's pot filling live** (name, %, score, fire indicator), with banners when they're on fire or nearly done. The first pot full wins; if the bell rings first, the fuller pot wins.
- **Connect with a 5-character code** (e.g. `Q2DRA`) or a WhatsApp invite link. Both phones count down 3-2-1 together.
- **Rematch** on a new dish with a running **series score**. Dropped connections are handled: you keep cooking, and win if your friend leaves.
- **How it works:** a tiny MQTT-over-WebSocket client (`src/services/mqttLite.ts`, no dependencies, so it runs in browsers and React Native) relays small JSON messages through a free public broker on port 443, with two backup brokers. The code's last letter says which broker the room is on. Only names, the dish and scores are sent. Tested with two emulated phones (Android + iPhone) through the real broker: they paired in 1.8 s, raced, agreed on the winner, and started a rematch.

**Friends Record:** every friend match (live, same phone, challenge link) is saved: wins–losses per friend, ranked, plus your recent matches.

The turn-based options need no internet connection between the phones:
Both players get the **identical round**: same dish, same ingredients in the same order, same quiz. There's no AI rival, and finishing the pot before the bell earns **+15 points per second left**.
- **Same phone (pass & play):** enter two names and pick or shuffle a dish. Player 1 cooks, then passes the phone. Player 2 sees the score to beat, and the winner screen shows both scores, with a rematch on a new dish.
- **Challenge link:** cook first, then tap **SEND CHALLENGE** to share a link on WhatsApp. The round and your score travel inside the link itself, so it needs no server and works offline. Your friend plays the same round, sees whether they beat you, and can **challenge back**.

### Collect everything
- **Stars:** up to 3 per dish (for winning, a 5+ combo, and discovering 6+ ingredients). That's **144 stars**, shown on the home screen, the map's dish cards and the Hall of Chefs.
- **Also tracked:** 48 recipe cards, 6 chef ranks, best scores per kitchen, day streak and your best Rush run.

---

## 🍽️ The 16 kitchens

| | Country | Capital | National staple | Heritage dish | Local favourite | Heat | Rival chef |
| :---: | :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| 🇳🇬 | Nigeria | Abuja | Party Jollof Rice | Egusi Soup + Pounded Yam | Suya | 🔥 | Aunty Bisi |
| 🇬🇭 | Ghana | Accra | Waakye | Fufu + Palm Nut Soup | Red Red | 🔥🔥 | Auntie Akos |
| 🇸🇳 | Senegal | Dakar | Thiéboudienne | Poulet Yassa | Dibi | 🔥🔥🔥 | Yaay Fatou |
| 🇨🇮 | Côte d'Ivoire | Yamoussoukro | Attiéké + Poisson Braisé | Kedjenou | Alloco | 🔥🔥🔥 | Tantie Awa |
| 🇬🇲 | The Gambia | Banjul | Domoda | Benachin | Superkanja | 🔥🔥 | Ma Isatou |
| 🇬🇳 | Guinea | Conakry | Poulet Yassa Guinéen | Sauce Feuille | Kansiyé (Groundnut Sauce) | 🔥🔥🔥 | Chef Mamadou |
| 🇬🇼 | Guinea-Bissau | Bissau | Caldo de Mancarra | Arroz de Cabidela | Caldo de Peixe | 🔥🔥🔥🔥 | Dona Nhima |
| 🇱🇷 | Liberia | Monrovia | Palava Sauce | Palm Butter Soup | Potato Greens | 🔥🔥🔥 | Ma Musu |
| 🇲🇱 | Mali | Bamako | Tigadèguèna | Tô | Capitaine Braisé | 🔥🔥🔥🔥 | Mama Kadia |
| 🇲🇷 | Mauritania | Nouakchott | Thiébou Yapp | Méchoui | Mauritanian Couscous | 🔥🔥🔥🔥 | Lalla Mariem |
| 🇳🇪 | Niger | Niamey | Dambou | Kilishi | Fura da Nono | 🔥🔥🔥🔥🔥 | Hadjia Zara |
| 🇸🇱 | Sierra Leone | Freetown | Plasas | Groundnut Soup | Pepper Soup | 🔥🔥🔥🔥 | Ma Fatmata |
| 🇹🇬 | Togo | Lomé | Akume + Gboma Dessi | Tolo (Chicken Peanut Stew) | Ablo | 🔥🔥🔥 | Dada Afi |
| 🇧🇯 | Benin | Porto-Novo | Amiwo | Gbegiri | Wagasi | 🔥🔥🔥 | Mama Sena |
| 🇧🇫 | Burkina Faso | Ouagadougou | Tô + Sauce Gombo | Riz Gras | Poulet Bicyclette | 🔥🔥🔥🔥 | Tantie Rasmata |
| 🇨🇻 | Cape Verde | Praia | Cachupa Rica | Xerém | Pastel com Diabo Dentro | 🔥🔥🔥🔥🔥 | Nha Bia |

Each dish defines its real ingredients plus a list of **impostors**: ingredients from *other* West African kitchens that a casual player might confuse (banku in a jollof pot, broken rice in Nigerian jollof, and so on).

---

## 🎨 Built from scratch: the custom art

The game ships with **no emojis, no stock icons and no image assets for gameplay**. Everything you see is vector art drawn in code with `react-native-svg`, in one consistent style.

### The "Market Day" design system (`src/theme`)

The first version used a dark background with gold serif text, which looked like every other AI-generated game. It was replaced with a warm, tactile, toy-like system:

- **Palette:** cream paper `#FFF3DC`, ink `#2A1A10`, chili, jollof orange, palm-oil yellow, leaf green, sky and plum, plus `shade()`, `tint()` and `onColor()` helpers that pick readable text automatically.
- **Chunky surfaces:** every card, pill and button (`Chunky`, `ChunkyButton`, `IconBubble`) has a 2.5px ink outline and a solid offset shadow, so it looks like a raised sticker. Buttons physically press down into their shadow and have a glossy highlight.
- **Type:** *Lilita One* for chunky arcade headlines and *Nunito* (600–900) for body text. Big titles are SVG text with a thick ink stroke and a drop layer (`OutlineTitle`).
- **Backdrops:** a slowly rotating arcade **sunburst**, dotted paper, a tiled **kitchen wall**, and **party bunting** coloured in each country's flag colours.

### Ingredient art: 48 hand-built shapes → all 114 ingredients (`FoodIcon`)

<p align="center"><img src="docs/art/ingredients.png" alt="Ingredient art sheet" width="460"/></p>

Each ingredient maps to `[shape, mainColour, accentColour]`, so one well-drawn base shape covers a whole family:

- 🐟 **fish** draws grouper (pale), tilapia (grey), fried fish (orange), smoked catfish (brown), stockfish (bleached) and more.
- 🫙 **jar** draws groundnut paste, shito, harissa, mustard and peanut butter, each with its own content and lid colours.
- 🫘 **beans** draws black-eyed peas (with their black "eye"), kidney beans, egusi seeds, iru/dawadawa and cloves.
- Others: scotch bonnet vs. chili vs. bell pepper, rice bowl, burlap grain sack, spice mound, oil bottles, stock cube, yam and cassava with cut flesh, plantain vs. alloco slices, palm-nut cluster, cow tripe honeycomb, snail, crab, shrimp, clams, kenkey in its husk, a banku ball, sorghum stalks, and a sparkling **Golden Pepper**.

### UI icons (36) and rival chef portraits (16) (`UiIcon`, `ChefAvatar`)

<p align="center"><img src="docs/art/icons-and-chefs.png" alt="UI icons and chef portraits" width="460"/></p>

- **Icons:** stopwatch, star, flame, cookbook, trophy, crown, map, lock, quiz bubble, scroll, radio, sun/moon/sunrise, pot, and rank icons (wooden spoon, skewer, party popper, chef's hat), all in the same outline style.
- **Chef portraits:** each rival has a portrait with a headwrap (gele) in their country's colours. Chef Mamadou wears a toque and beard.

### Illustrated set pieces

| Piece | What it does |
| :--- | :--- |
| **`Pot`** | 2.5D cast-iron pot with gradient body, rim lip, handles and highlights, sitting on a log fire with **flickering animated flames**. The stew surface **grows as the pot fills**, gets rice grains and greens, and steam puffs rise. It shakes when you tap an impostor and wears a crown when you win. |
| **`FinishedDish`** | Plates the finished dish from its recipe in **5 styles**: rice mound (jollof red, waakye brown or white rice with a separate sauce), swallow + soup bowl (fufu, pounded yam, akume, tô), grain mound with sauce (attiéké, cachupa, dambou), stew bowl, and grill plate. Real toppings from the recipe are placed on top, with steam. |
| **`Flag`** | All 16 national flags drawn as vectors (stars, crescents and Cape Verde's ring of 10 stars included), because emoji flags don't render on Windows or many Android devices. |
| **`WestAfricaMap`** | Real country outlines (see below). |
| **App icon & share card** | Generated from the same SVG art: home-screen icons (192/512/maskable/Apple) and a 1200×630 link-preview image. |

---

## 🗺️ The live kitchen map

- **Real geography:** country outlines come from **Natural Earth 1:50m** data (public domain, via `world-atlas`), projected with Mercator and fitted to the 16 countries. A build script turned them into compact SVG paths in `src/data/map/westAfricaShapes.ts`, together with real capital-city pin positions. Neighbouring countries are drawn as sand-coloured context.
- **Your campaign at a glance:** conquered kitchens are filled in their national colour, unlocked ones are tinted, and locked ones are hatched. Your next battle **pulses**, a dotted **campaign route** links the capitals you've reached, open kitchens puff **steam**, and the selected country lifts off the map on a hard shadow.
- **Actually live:** the header clock shows Lagos time, and each capital's card shows its **real local time** and what people are typically eating there right now (e.g. *13:38 in Yamoussoukro → Lunch: Garba (attiéké & tuna)*). The map dims and shows a moon at night.
- **Kitchen Radio:** an "ON AIR" ticker rotating through food facts from all 48 dishes.

---

## ⚙️ Gameplay systems

### Rival chef AI (`useOpponentBot`)
The rival isn't a fixed-speed progress bar:
- **Chases:** cooks up to 50% faster when you're ahead, and eases off (down to −35%) when it's far ahead, so rounds stay tense.
- **Frenzies:** every 7–12 s it goes into a ~3 s stirring frenzy at about 2× speed. Its pot turns red and shakes, a 🔥 FRENZY tag appears, and a banner calls it out.
- **Closes:** in the last 15 seconds it pushes 25% harder if it's behind.
- **Punishes:** it gains whenever you tap an impostor or let a real ingredient drop.

### Difficulty & balancing (`difficultyFormula`)
Spawn rate, fall speed, decoy ratio and rival speed all ramp **every 8 seconds** within a round and with each country's **heat level (1–5)**. The balance was tuned by running automated players through real rounds in a headless browser:

| Simulated player | Typical result |
| :--- | :--- |
| 60% accuracy, occasional mis-taps | loses most kitchens |
| 85% accuracy | wins, including Cape Verde (heat 5) |

### Other systems
- **Signature recipe card:** 6 ingredient slots in the HUD tick off as you catch them.
- **Combo meter:** builds with each correct catch and turns red "ON FIRE" at 3+.
- **Golden Pepper:** ~4% spawn chance; it falls faster and triggers Spice Rush.
- **Instant touch response:** a tap counts the moment your finger touches down, and the token freezes where you touched it while it pops, so fast-falling items never "miss" a real tap.
- **Fair timer:** a 1-second countdown independent of renders, which pauses during the quiz and when the app goes to the background.
- **Progress saving:** unlocked kitchens, best scores, stars, daily results and your cookbook are stored on the device with AsyncStorage.
- **Gentle first round:** a player's very first round (Nigeria) has a slower rival and fewer impostors, plus TAP!/SKIP coaching labels for 20 seconds.

### Music, sound & settings
- **Five original tracks,** synthesised from scratch in code (`scripts/compose-music.py`, numpy + ffmpeg), so there are no samples and no licence issues:

  | Track | Plays on | Feel |
  | :--- | :--- | :--- |
  | Market Day | Home | 108 BPM: kick, talking-drum-style toms, shaker, bell, kalimba |
  | Harmattan Road | Map & menus | 92 BPM: calm, kora-style plucks |
  | Party Smoke | Campaign cook-offs | 118 BPM: Afrobeats-style claps, log drum, brass stabs |
  | Daily Special | Daily Challenge & Play a Friend | 112 BPM: highlife-style guitar picking |
  | Kitchen Rush | Endless mode | 132 BPM: four-on-the-floor, urgent riff |

- **Smart playback:** tracks switch automatically by screen with a crossfade, and loop seamlessly (each file holds its loop twice and the player loops the middle window). Music and sound **pause when you leave the app, switch tabs or lock the phone**, and resume when you return.
- **Settings screen:** music, sound effects and vibration toggles (saved), a **track picker** (Auto or any of the 5), how to play, reset progress (with confirmation), and credits, licences and privacy notes.

---

## 🧠 Learning through play

- **87 ingredient facts** (`src/data/lore/ingredientFacts.ts`). One appears the first time each ingredient lands in your pot. A few examples:
  - "gumbo" comes from *ki-ngombo*, a Bantu word for okra
  - Nigeria grows about two-thirds of the world's yams
  - attiéké joined UNESCO's heritage list in 2024
  - stockfish is Norwegian cod that Nigeria has bought for over a century
- **48 culture cards:** a story and a "Did you know?" for every dish, shown on the victory screen and collected in the cookbook.
- **Kitchen Quiz generator** (`trivia.ts`): questions are built from the game's own recipe data, so the answers are always consistent with what you just cooked. There are three question types:
  - *Which ingredient does NOT belong in this dish?*
  - *Which country is famous for this dish?*
  - *What is this dish's local name?*
- **Fact of the Day** on the home screen.
- **Victory breakdown:** after each win you see "What goes in the pot" and "Impostors you dodged".

---

## 🌐 Play on the web & deploy to Vercel

The same codebase builds a **mobile-first web app**:

- **Touch-tuned:** pinch-zoom and double-tap zoom are disabled so rapid taps register, pull-to-refresh is off mid-game, there's no tap highlight or text selection, and the layout uses dynamic viewport height (`100dvh`) so the browser bar never covers the pot.
- **Sound that works on phones:** a dedicated **Web Audio engine** (`src/hooks/audio/webAudio.ts`) decodes each clip once and unlocks audio on your first touch, which mobile Safari and Chrome require. It plays overlapping sounds with low latency and, on iOS 17+, still plays when the ringer switch is on silent. Android browsers also vibrate on catches and mistakes.
- **Installable (PWA):** a web manifest, app icons, theme colour, standalone display and a "Lighting the fire…" boot splash.
- **Desktop & tablets:** the game is centred in a phone-sized column.
- **Link previews:** Open Graph and Twitter tags with the custom share card.
- **Mavuly Hackathon tracking:** `src/services/mavulyTelemetry.ts` reports real play sessions (session start plus a heartbeat every 45 s while the game is on screen). It's disabled for localhost and automated browsers, so development and tests never send traffic.
- **Self-updating:** after each deploy, open copies of the game switch to the new version on their own, waiting until the player leaves a round.
- **Works offline:** a generated service worker caches the whole game after the first visit, so it loads and plays with no data.
- **Light on data:** about 0.9 MB compressed to first paint and 1.3 MB for everything. It was playable in about 7 s on simulated Fast 3G with a 4× slowed CPU, and loads instantly on later visits.

<p align="center"><img src="docs/art/desktop-web.png" alt="Desktop web view" width="640"/></p>

### Deploy to Vercel
1. In Vercel, click **Add New → Project** and import this repo.
2. Set **Application Preset** to **Other**. Leave everything else as it is; `vercel.json` already provides:
   - build command: `npm run build:web` (`expo export --platform web`)
   - output directory: `dist`
   - an SPA rewrite so deep links like `/world-map` survive a refresh
   - immutable caching for the hashed bundles
3. No environment variables are needed. Click **Deploy**.

### Build the web version locally
```bash
npm install
npm run build:web     # static site in dist/
npx serve -s dist     # preview it
```

---

## 🛠️ Under the hood

| Area | Choice |
| :--- | :--- |
| Framework | React Native 0.88 + **Expo SDK 58** (iOS, Android, Web) |
| Navigation | Expo Router (file-based, SPA on web) |
| Language | TypeScript (strict) |
| Animation | React Native Reanimated 4 for the falling ingredients; RN Animated for UI juice (springs, flicker, steam, confetti) |
| Graphics | **react-native-svg**: every icon, ingredient, flag, pot, dish and the map |
| Audio | expo-audio on native; a custom Web Audio engine on web |
| Haptics | expo-haptics on native; `navigator.vibrate` on Android web |
| Fonts | Lilita One + Nunito via `@expo-google-fonts` (only the 4 weights used are bundled) |
| Music | Original loop synthesised with numpy, encoded with ffmpeg (build-time script) |
| Randomness | Seeded PRNG (mulberry32) for the Daily Challenge |
| Storage | AsyncStorage (localStorage on web) |
| Map data | Natural Earth 1:50m via `world-atlas`, `topojson-client`, `d3-geo` (build-time only) |
| Hosting | Vercel static hosting |

---

## 🗂️ Project structure

```
app/                         Screens (Expo Router)
  index.tsx                  Home: sunburst, crowned pot, fact of the day
  world-map.tsx              Live kitchen map, country panel, Kitchen Radio
  game.tsx                   The cook-off
  culture-card.tsx           "Served!" victory screen
  cookbook.tsx               Collectible recipe cards
  leaderboard.tsx            Hall of Chefs: ranks, stars, streak, bests, history
  settings.tsx               Music / sound / vibration, track picker, reset, credits
  versus.tsx                 Play a Friend: live, pass & play or challenge link
  live.tsx                   Live Match lobby: create / join by code or link
  friends.tsx                Friends Record: head-to-head leaderboard + history
  _layout.tsx                Fonts, web phone-column, splash handling
public/                      Web shell: index.html, manifest, icons, share image
src/
  theme/                     "Market Day" design tokens + colour helpers
  components/
    art/FoodIcon.tsx         48 ingredient shapes → 114 ingredients
    art/UiIcon.tsx           36 UI icons + ChefAvatar portraits
    kit/                     Chunky, Pot, FinishedDish, Flag, OutlineTitle, Backdrops
    game/                    FallingIngredient, HUD (recipe strip, quiz, ticket, banners)
    map/WestAfricaMap.tsx    Interactive SVG map
  data/
    countries/               16 countries × 3 dishes (ingredients, impostors, culture cards)
    ingredients/             Master ingredient list (labels + local names)
    lore/                    Ingredient facts, rivals, meal times, quiz generator
    daily.ts                 Daily Challenge: date → dish, streaks, share card
    versus.ts                Play a Friend: seeded duels, challenge links
  services/
    liveMatch.ts             Live Match session: rooms, presence, rounds, results
    mqttLite.ts              Tiny MQTT-over-WebSocket client (web + native)
    mavulyTelemetry.ts       Mavuly hackathon session tracking
    musicTracks.ts           Generated list of the 5 music tracks
    map/                     Generated country outlines + capital pins
  hooks/
    game/                    Game loop, rival AI, spawner, difficulty, combo
    audio/                   Sound effects (native + Web Audio), haptics
    storage/                 Unlocks, best scores, cookbook
e2e/smoke.mjs                End-to-end test (real touch events, offline, console errors)
scripts/build-sw.mjs         Generates the offline service worker after the web build
docs/                        Screenshots, art sheets, PLAYTEST.md
scripts/compose-music.py     Synthesises the 5 original music tracks
HACKATHON.md                 Hackathon improvement log
```

---

## 🚀 Run it locally

**Prerequisites:** Node.js 20+, npm, and the **Expo Go** app on your phone (or an emulator/simulator).

```bash
git clone https://github.com/Michvista/Jollof-Throne.git
cd Jollof-Throne
npm install
npx expo start
```

- Scan the QR code with Expo Go (Android) or the Camera app (iOS).
- Or press `a` for Android, `i` for iOS, or `w` for web.
- To build an Android APK: `npx eas build -p android --profile preview`, or locally with the Android SDK: `npx expo prebuild -p android && cd android && ./gradlew assembleRelease`. Copy `app/build/outputs/apk/release/app-release.apk` to `public/download/jollof-throne.apk` and the home screen's **Download the app** button serves it (`APK_URL` in `src/config.ts`).

### Tests
```bash
npm run build:web && npx serve -s dist -l 8099   # terminal 1
npm run test:e2e                                 # terminal 2: 39 end-to-end checks
```

---

## 🧭 The build journey

| Stage | What changed |
| :--- | :--- |
| **v1: Hackathon build** | 16-country campaign, falling-ingredient gameplay, CPU rival, culture cards, cookbook, leaderboard. |
| **Market Day redesign** | Replaced the dark/gold look with the bright sticker design system. Added the SVG pot on a live fire, kitchen wall and bunting, sunburst title, order ticket with countdown, named rival chefs, the live map built from real geography, ingredient facts, signature recipe card, Kitchen Quiz and Golden Pepper. Fixed a countdown timer that stalled and a win screen that never appeared. |
| **Harder & smarter** | Rival AI with chasing, frenzies, a closing push and punishment for mistakes. Tougher tuning checked with simulated players. Plated finished dish at the end of each round. |
| **Custom art set** | Every emoji replaced with hand-built vector art: 48 ingredient shapes, 31 UI icons (36 today), 16 chef portraits, 16 vector flags and 5 plating styles. Unused legacy components and libraries removed. |
| **Mobile web** | Vercel-ready PWA with a touch-tuned viewport, Web Audio sound engine, instant touch-down taps, Android vibration, app icons, share card and a desktop phone-column. |
| **Hackathon week (from 30 Nov)** | Plays fully offline, first-round coaching and a "How to play" guide, playtesting tools, **Daily Challenge** with streaks and share cards, **Kitchen Rush** endless mode, **Play a Friend** (pass & play and challenge links), **16 new dishes** (48 total, 144 stars), a **5-track original soundtrack** that pauses when you leave, a settings screen, a 40% lighter download, Android build readiness, Live Match (real-time 2 players), a Friends Record, an Android APK download, and a 41-check end-to-end test. Details in [HACKATHON.md](HACKATHON.md). |

---

## ✍️ Authorship & AI use

**Built by [Michvista](https://github.com/Michvista), with AI-assisted development (Claude).**

In the interest of transparency, here's who did what:

- **Michvista (creator):**
  - the idea and game concept
  - choosing the 16 kitchens and 48 dishes, their ingredients and impostors
  - creative and design direction: what the game should feel like, what to change and what to cut
  - every decision on features and scope
  - playtesting with real players
  - the presentation and demo
- **Claude (AI coding assistant):** helped write and refactor code, implemented the vector art set and illustrations in SVG, wrote the music-synthesis script, ran balancing simulations and automated tests, and drafted documentation, all under the creator's direction and review.

The commit history shows this collaboration openly: AI-assisted commits carry a `Co-Authored-By: Claude` line.

---

## 📜 Cultural dedication

*Jollof Throne* honours the market women, street-stall cooks, chefs and grandmothers across West Africa whose recipes have fed generations and crossed oceans. The rival chefs are fictional and the rivalry is playful. Every kitchen on this map is a winner.

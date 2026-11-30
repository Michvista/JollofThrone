# Jollof Throne × Mavuly Hackathon 2026

**Track:** Game
**Category:** Existing product with documented improvements

Jollof Throne was started before the hackathon and is entered as an **existing game**, as the rules allow ("Enter with a mobile game you already have"). This file documents exactly what existed on **30 November 2026** and what was improved during the hackathon (30 Nov – 6 Dec 2026).

- **Play it:** _add your Vercel link here_
- **Demo video:** _add your video link here_
- **Repository:** https://github.com/Michvista/JollofThrone

---

## Starting point (before 30 November)

The full pre-hackathon history is kept in this repo with its original commit dates (18–22 November 2026), and frozen on the [`pre-hackathon`](https://github.com/Michvista/JollofThrone/tree/pre-hackathon) branch at commit `3706e6f`.

To compare the starting point with the current game:
<https://github.com/Michvista/JollofThrone/compare/pre-hackathon...main>

At that point the game already had:

- **The game itself:** a 16-country campaign with 32 dishes, falling-ingredient gameplay, a rival chef AI, a Kitchen Quiz, a cookbook and a leaderboard.
- **The look:** the "Market Day" visual design with a fully custom vector art set (ingredients, icons, chef portraits, flags, plated dishes).
- **The live kitchen map** built from real geography.
- **A mobile web build** deployable on Vercel.

---

## Improvements made during the hackathon

Each item is a separate dated commit. Judges can open any commit to see the exact change.

| Date | Improvement | Why (judging criteria) | Commit |
| :--- | :--- | :--- | :--- |
| 30 Nov | **Plays offline.** A service worker caches the whole game after the first visit, so it loads and plays with no internet. | "Real-world constraints such as poor or no internet connectivity" | `5aaea55` |
| 30 Nov | **First-time player guidance.** On the first round, falling ingredients are labelled TAP! / SKIP / BONUS!, with a tip banner, for 20 seconds. Plus a 5-step "How to play" guide on the home screen. | "Clear and understandable within the first 30 seconds" | `8e3bd4c` |
| 30 Nov | **Playtesting tools.** A "Challenge a friend" share button, feedback-form links in the game, anonymous visit analytics, and a playtest kit (`docs/PLAYTEST.md`). | "Real users have tested the product" / "Would people actually play it?" | `c3b6958` |
| 30 Nov | **End-to-end test.** `e2e/smoke.mjs` plays every flow with real touch events on an emulated phone, including offline, and fails on any console error. Result: **24/24 checks pass**. | "Works end to end with no broken flows or console errors" | `cb60f46` |
| _date_ | _next improvement_ | | |

---

## Playtesting

> Fill this in as results come in. See `docs/PLAYTEST.md` for how to run it.

- **Players:** _number, countries, phones_
- **Fun score:** _average out of 5_
- **Understood it in the first round:** _x%_
- **Rounds per player:** _typical number_
- **What players said:**
  - "_quote_"
  - "_quote_"
- **What we changed because of feedback:**
  - _change 1_
- **Visits (Vercel Analytics):** _screenshot / numbers_

---

## Quality checks

```bash
npm run build:web           # production web build + offline service worker
npx serve -s dist -l 8099   # serve it
npm run test:e2e            # 24 end-to-end checks on an emulated iPhone
```

Most recent run (30 Nov 2026): **24/24 passed, 0 console errors.**

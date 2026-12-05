# Jollof Throne × Mavuly Hackathon 2026

**Track:** Game
**Category:** Existing product with documented improvements

Jollof Throne was started before the hackathon and is entered as an **existing game**, as the rules allow ("Enter with a mobile game you already have"). This file documents exactly what existed on **30 November 2026** and what was improved during the hackathon (30 Nov – 6 Dec 2026).

- **Play it:** https://jollofthroneplay.vercel.app (works on any phone browser; add it to your home screen to install)
- **Demo video:** _add your video link here_
- **Repository:** https://github.com/Michvista/JollofThrone
- **Built by:** Michvista, with AI-assisted development (Claude). See [Authorship & AI use](README.md#-authorship--ai-use).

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
| 30 Nov | **End-to-end test.** `e2e/smoke.mjs` plays every flow with real touch events on an emulated phone, including offline, and fails on any console error. | "Works end to end with no broken flows or console errors" | `cb60f46` |
| 30 Nov | **Original soundtrack + settings.** A 108 BPM market-drums loop synthesised in code (no licence issues), plus music, sound effects and vibration toggles, reset progress, and credits. | Polish; "play on buses and in class" (mute) | `f60407c` |
| 30 Nov | **Daily Challenge.** Same dish and same ingredient sequence for everyone each day (seeded, works offline), first try counts, day streaks and a Wordle-style share card. **Kitchen Rush:** an endless mode with 3 lives and timed orders. **96 collectible stars.** First round eased for new players. | "A reason to play more than once"; gameplay & engagement; public interest | `ad2618d` |
| 30 Nov | **40% lighter download.** Only the font weights in use are bundled, sounds are compressed, and the offline cache dropped from 5.4 to 3.3 MB. Playable in ~7 s on Fast 3G. **Android APK config** (`eas.json`). | "Real-world constraints such as poor connectivity" | `2abb9b6` |
| 30 Nov | **End-to-end test extended** to Daily, Rush and Settings: **35/35 checks pass**, 0 console errors. Accessible switch states. | "No broken flows or console errors" | `a6e1970` |
| 1 Dec | **Android build readiness.** `expo-doctor` 20/20: added the missing native packages (would have crashed the APK on launch), moved to the SDK 58 splash-screen plugin, applied Expo updates. Quiz answers are now labelled for screen readers. | "Does it run without breaking?" | _see git log_ |
| 1 Dec | **16 new dishes (32 → 48).** A "local favourite" in every kitchen (Suya, Red Red, Dibi, Alloco, Superkanja, Kansiyé, Caldo de Peixe, Potato Greens, Capitaine Braisé, Mauritanian Couscous, Fura da Nono, Pepper Soup, Ablo, Wagasi, Poulet Bicyclette, Pastel com Diabo Dentro), each with a culture card and plated art. 144 stars. | Content depth; "a reason to play more than once" | `b09a8d6` |
| 1 Dec | **5-track original soundtrack** that switches by screen with crossfades, a track picker in Settings, and music/sound that **pause when you leave the app, change tabs or lock the phone**. | Polish; user experience | `d58388c` |
| 1 Dec | **Play a Friend.** Pass & play on one phone, or a WhatsApp **challenge link** carrying the exact same seeded round, with no server needed. End-to-end test: **39/39**. | Gameplay & engagement; public interest (shareable, social) | `b174988` |
| 1 Dec | **Mavuly session tracking** (SDK key, session-start + 45 s heartbeats, a device id that stays the same, paused while the app is hidden; disabled for localhost and automated browsers so tests never send traffic). **Live feedback form** in the game. **Auto-update** after each deploy. | Mavuly user-activity tracking; real users | _see git log_ |
| 2 Dec | **Live Match:** real-time 2-player races on two phones (code or WhatsApp link, synced countdown, your friend's pot filling live, first pot full wins, rematch + series, dropped-connection handling) over a dependency-free MQTT-over-WebSocket client. **Friends Record:** head-to-head W–L leaderboard across live, same-phone and link matches. Tested with two emulated phones through the real relay. | Gameplay & engagement; social play drives real users | _see git log_ |
| 2 Dec | **Playtest fix: Android players stuck after tapping PLAY.** Older Android browsers (Chrome < 97, older WebViews, WhatsApp's in-app browser) lacked features the navigation code needs. Added polyfills and down-levelled newer syntax for the web build, plus a friendly error screen instead of a black screen, auto-recovery from failed loads, and keeping the previous version cached after updates. Also fixed deep links (invite/challenge links) returning 404 for first-time visitors. | "Does it run without breaking?"; real-user feedback | _see git log_ |
| 2 Dec | **Playtest fix: Live Match failing on iPhone.** iOS Safari cuts the connection the moment you switch to WhatsApp to send the invite. Live Match now reconnects automatically (immediately when you come back to the app), talks through three relay servers at once so one blocked server can't break a match, and shows a "Reconnecting…" badge. Tested: iPhone host backgrounded during invite, Android guest joins, both paired and played. | "Does it run without breaking?"; real-user feedback | `bf54103` |
| 2 Dec | **Install it on your phone.** A "Get the app" card on the home screen: **Download the app (APK)** for Android with install steps, one-tap Add to Home Screen where Chrome supports it, and Add to Home Screen steps on iPhone. The APK is a real native build of the same code. | Public interest / real users; works on Android and iOS | _see git log_ |
| _date_ | _next improvement (e.g. a fix from playtest feedback)_ | | |

---

## Playtesting

Real players found the game through WhatsApp shares of the play link and the in-game challenge and Live Match links.

- **Visits (Vercel Analytics, 29 Nov – 5 Dec 2026):** **69 visitors, 285 page views** (about 4 pages per visit). Visits peaked at 30+ on 1 Dec, when the first playtest links went out, and have held at around 10 a day since.
- **Feedback form:** 3 responses so far (a small sample, reported as it is).
  - **Rating:** 4.7 / 5 average (5, 5 and 4); nobody rated it below 4.
  - **Why they played again:**
    - "Wanted to beat Aunty Bisi" (the rival chef)
    - "The geo facts"
    - "Rage baiting friends" (the challenge links and Live Match)
  - **What they learned:** "Surprised by the true origin of jollof"
- **Evidence** (screenshots, 5 Dec 2026):

<table>
  <tr>
    <td align="center"><img src="docs/playtest/vercel-analytics.png" width="250" alt="Vercel Analytics: 69 visitors, 285 page views in the last 7 days"/><br/><sub>Vercel Analytics: 69 visitors, 285 page views</sub></td>
    <td align="center"><img src="docs/playtest/feedback-rating.png" width="250" alt="Feedback form: two players rated 5 out of 5 and one rated 4"/><br/><sub>Rating: two 5s and one 4</sub></td>
    <td align="center"><img src="docs/playtest/feedback-answers.png" width="250" alt="Feedback form answers: why players came back"/><br/><sub>Why players came back</sub></td>
  </tr>
</table>

- **What we changed because of feedback:**
  - **Android players stuck on a black screen after tapping PLAY:** fixed for older Android browsers (see the 2 Dec rows above).
  - **Live Match failing on iPhone** (it worked on Android): fixed with auto-reconnect plus three relays, then **confirmed working on a real iPhone**.
  - **Players asked for an installable app:** added the Android APK download and the iPhone Add to Home Screen guide.

---

## Quality checks

```bash
npm run build:web           # production web build + offline service worker
npx serve -s dist -l 8099   # serve it
npm run test:e2e            # 41 end-to-end checks on an emulated iPhone
```

Most recent run (2 Dec 2026): **41/41 passed, 0 console errors.**

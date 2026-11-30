# Playtest kit

The judges expect a game that **real people have played**, not a prototype nobody touched. This kit gets you 10–20 real players and evidence of what they said, within the hackathon week.

---

## 1. Set up (15 minutes, once)

### a) Turn on visit counts
1. Vercel dashboard → your **JollofThrone** project → **Analytics** tab → **Enable**.
2. That's it. The game already includes Vercel Web Analytics: anonymous, cookie-free page-view counts.
3. Useful numbers for your submission:
   - visits to `/game` ≈ rounds started
   - visits to `/culture-card` ≈ rounds won
   - unique visitors ≈ players

### b) Create the feedback form
Make a **Google Form** with these questions:

| # | Question | Type |
| :-: | :--- | :--- |
| 1 | Which country are you from? | Short answer |
| 2 | On a scale of 1–5, how fun was it? | Linear scale 1–5 |
| 3 | Did you understand what to do within the first round? | Yes / Sort of / No |
| 4 | How many rounds did you play? | 1 / 2–3 / 4–6 / 7+ |
| 5 | What made you want to play again (or not)? | Paragraph |
| 6 | Did you learn something new about West African food? What? | Paragraph |
| 7 | Anything confusing, broken or annoying? | Paragraph |
| 8 | Which phone did you play on? | Short answer |
| 9 | Which mode did you enjoy most? | Campaign / Daily Challenge / Kitchen Rush / Play a Friend |

Then paste the form's link into `src/config.ts`:

```ts
export const FEEDBACK_URL = 'https://forms.gle/your-form-id';
```

Push the change. A **"Give feedback"** link then appears on the home screen, the victory screen and the "Pot burnt" screen.

---

## 2. Recruit players

- Send the Vercel link to **3–4 WhatsApp groups** (family, friends, class or work). Something like:

  > I made a game about West African food 🍲. Catch the right ingredients for jollof, egusi, thiéb… and beat the rival chef. Takes 1 minute, works on any phone. Would love your honest feedback: [link]

- The in-game **CHALLENGE A FRIEND** button (on the victory screen) lets players share their score to WhatsApp or other apps. Every share is a new tester.
- Aim for **at least 10 people** who fill in the form, ideally from more than one country.

---

## 3. Watch 3 people play (the most valuable 15 minutes)

Sit with 3 people, in person or on a video call, and **don't help them**:

1. Hand them the phone on the home screen. Say only: "Play this."
2. Note in the first 30 seconds:
   - Did they find PLAY?
   - Did they understand the order ticket?
   - Did they tap the right things?
3. Let them play 3 rounds. Note when they smile, frown or say "huh?".
4. Ask:
   - "What was the game about?"
   - "Would you play again? Why?"

Write down what confused them, fix the top 1–2 issues, and mention it in `HACKATHON.md` ("Playtest showed X, so we changed Y").

---

## 4. Evidence for the submission

Add a **Playtesting** section to `HACKATHON.md` with:

- number of players, countries and phones
- average fun score, and what % understood it in the first round
- 3–5 short quotes
- what you changed because of feedback
- a screenshot of the Vercel Analytics graph

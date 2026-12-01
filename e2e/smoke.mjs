/**
 * End-to-end smoke test for the web build: plays the game like a real person
 * on an emulated phone and fails on any broken flow or console error.
 *
 *   npm run build:web
 *   npx serve -s dist -l 8099          # in another terminal
 *   npx playwright install chromium     # first time only
 *   node e2e/smoke.mjs [baseUrl]
 */
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';

const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');
const BASE = process.argv[2] || 'http://localhost:8099';

// --- read the recipe data so the bot knows which ingredients are correct ---
const master = readFileSync('src/data/ingredients/master-ingredients.ts', 'utf8');
const LABEL = Object.fromEntries([...master.matchAll(/'([^']+)': \{ id: '[^']+', emoji: '[^']*', label: '([^']+)'/g)].map((m) => [m[1], m[2]]));
const correctLabels = (countryId, dishIndex = 0) => {
  const file = readdirSync('src/data/countries').find((f) => readFileSync(`src/data/countries/${f}`, 'utf8').includes(`id: '${countryId}'`));
  const src = readFileSync(`src/data/countries/${file}`, 'utf8');
  const block = src.split('correctIngredients: [')[dishIndex + 1].split(']')[0];
  return [...block.matchAll(/'([^']+)'/g)].map((m) => LABEL[m[1]]).concat('Golden Pepper');
};

// labels for any dish, looked up by its display name (Daily / Rush pick dishes at runtime)
const labelsForDish = (name) => {
  for (const f of readdirSync('src/data/countries')) {
    const src = readFileSync(`src/data/countries/${f}`, 'utf8');
    for (const blk of src.split("      name: '").slice(1)) {
      if (blk.split("'")[0] !== name) continue;
      const ids = [...blk.split('correctIngredients: [')[1].split(']')[0].matchAll(/'([^']+)'/g)].map((m) => m[1]);
      return ids.map((id) => LABEL[id]).concat('Golden Pepper');
    }
  }
  return [];
};

const results = [];
const check = (name, ok, extra = '') => {
  results.push({ name, ok });
  console.log(`${ok ? '✅' : '❌'} ${name}${extra ? ` (${extra})` : ''}`);
};

const browser = await chromium.launch();
const ctx = await browser.newContext({ ...devices['iPhone 13'] });
const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && !/_vercel\/insights/.test(m.text()) && errors.push(m.text()));

// a real finger: press, hold while the item keeps falling, release
const touch = async (x, y, hold = 150) => {
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  await page.waitForTimeout(hold);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
};
const tapText = async (text) => {
  // first *visible* match (the same word can also appear in hidden/animating text)
  let el = page.getByText(text, { exact: false }).first();
  for (const cand of await page.getByText(text, { exact: false }).all()) {
    if (await cand.isVisible().catch(() => false)) {
      el = cand;
      break;
    }
  }
  await el.scrollIntoViewIfNeeded();
  const box = await el.boundingBox();
  await touch(box.x + box.width / 2, box.y + box.height / 2, 80);
};
const visible = (text, timeout = 8000) =>
  page.getByText(text, { exact: false }).first().waitFor({ timeout }).then(() => true, () => false);

const playRound = async (labels, maxMs = 75000) => {
  const t0 = Date.now();
  let quiz = false;
  while (Date.now() - t0 < maxMs) {
    if (await page.getByText('SERVED!').count()) return { result: 'won', quiz };
    if (await page.getByText('POT BURNT').count()) return { result: 'lost', quiz };
    if (await page.getByText('KITCHEN CLOSED').count()) return { result: 'lost', quiz };
    if (await page.getByText('BACK TO THE POT').count()) {
      await tapText('BACK TO THE POT');
      continue;
    }
    if (await page.getByText('KITCHEN QUIZ').count()) {
      quiz = true;
      const opts = page.locator('[aria-label^="Answer:"]');
      const n = await opts.count();
      const box = await opts.nth(n - 1).boundingBox().catch(() => null);
      if (box) await touch(box.x + box.width / 2, box.y + box.height / 2, 80);
      await page.waitForTimeout(400);
      continue;
    }
    for (const el of await page.locator('[aria-label]').all()) {
      const label = await el.getAttribute('aria-label', { timeout: 100 }).catch(() => null);
      if (!label || !labels.includes(label)) continue;
      const b = await el.boundingBox().catch(() => null);
      if (b && b.y > 240 && b.y < 640) await touch(b.x + b.width / 2, b.y + 30);
    }
    await page.waitForTimeout(100);
  }
  return { result: 'timeout', quiz };
};

try {
  // 1. Home
  await page.goto(BASE);
  check('Home loads', await visible('PLAY', 15000));
  check('Fact of the day shown', await visible('FACT OF THE DAY'));
  check('Daily Challenge card on home', await visible('DAILY #'));
  check('Kitchen Rush card on home', await visible('Kitchen Rush'));
  check('Install card shows iPhone Add to Home Screen steps', await visible('Add to Home Screen'));
  {
    const r = await page.request.get(`${BASE}/download/jollof-throne.apk`).catch(() => null);
    const ok = !!r && r.ok() && (await r.body()).subarray(0, 2).toString() === 'PK';
    check('Android APK download is served', ok, r ? `HTTP ${r.status()}` : 'no response');
  }
  await tapText('How to play');
  check('How to play opens', await visible('Skip the impostors'));
  await tapText('GOT IT');
  await page.waitForTimeout(500);

  // 2. Map
  await tapText('PLAY');
  check('Kitchen map opens', await visible('Kitchen Map'));
  check('Live meal card shown', await visible('RIGHT NOW IN'));
  await tapText('Ghana');
  check('Locked kitchen explains how to unlock', await visible('to unlock Ghana'));
  await tapText('Nigeria');
  await tapText('Party Jollof Rice');

  // 3. First round (coached) to a win
  check('Order ticket shown', await visible('TODAY’S ORDER'));
  await tapText('LIGHT THE FIRE');
  await page.waitForTimeout(2600);
  check('First-round coaching shown', await visible('First round tip', 4000));
  const r1 = await playRound(correctLabels('nigeria'));
  check('Kitchen Quiz appeared and was answered', r1.quiz);
  check('Round won by tapping real ingredients', r1.result === 'won', r1.result);

  // 4. Victory
  check('Victory screen with finished dish', await visible('YOUR FINISHED DISH', 10000));
  check('Recipe added to cookbook', await visible('ADDED TO YOUR COOKBOOK'));
  check('Challenge-a-friend button', await visible('CHALLENGE A FRIEND'));
  check('Next kitchen unlocked', await visible('NEXT: GHANA'));

  // 5. Cookbook & leaderboard reflect the win
  await page.goto(`${BASE}/cookbook`);
  check('Cookbook shows 1 of 48 cards', await visible('1 / 48'));
  await page.goto(`${BASE}/leaderboard`);
  check('Hall of Chefs shows the win', await visible('WON'));

  // 6. Losing flow: do nothing until the rival wins, then rematch
  await page.goto(`${BASE}/game?countryId=nigeria&autostart=1`);
  const r2 = await playRound([], 80000);
  check('Idle round is lost (pot burnt)', r2.result === 'lost', r2.result);
  await tapText('REMATCH');
  await page.waitForTimeout(1500);
  check('Rematch restarts the round', !(await page.getByText('POT BURNT').count()));

  // 6b. Settings: toggles persist
  await page.goto(`${BASE}/settings`);
  check('Settings opens', await visible('Sound effects'));
  check('Three settings toggles', (await page.locator('[role="switch"]').count()) === 3);
  const sw = page.locator('[role="switch"]').first();
  const sb = await sw.boundingBox();
  await touch(sb.x + sb.width / 2, sb.y + sb.height / 2, 80);
  await page.waitForTimeout(400);
  await page.reload();
  await visible('Sound effects');
  await page.waitForTimeout(800); // saved settings load asynchronously
  check('Music toggle saved after reload', (await page.locator('[role="switch"]').first().getAttribute('aria-checked')) === 'false');
  const sb2 = await page.locator('[role="switch"]').first().boundingBox();
  await touch(sb2.x + sb2.width / 2, sb2.y + sb2.height / 2, 80); // back on

  // 6c. Daily Challenge: play today's dish to the share card
  await page.goto(`${BASE}/game?mode=daily`);
  check('Daily ticket shown', await visible('DAILY CHALLENGE #'));
  const dailyDish = (await page.getByText(/“.*”/).first().locator('xpath=preceding-sibling::*[1]').innerText().catch(() => '')).trim();
  await tapText('LIGHT THE FIRE');
  await page.waitForTimeout(2600);
  const rd = await playRound(labelsForDish(dailyDish), 80000);
  check(`Daily round finished (${dailyDish || 'dish'})`, rd.result === 'won' || rd.result === 'lost', rd.result);
  check('Daily share card + streak', (await visible('SHARE RESULT', 6000)) && (await visible('Streak 1')));
  await page.goto(BASE);
  check('Home shows Daily as played', await visible('day streak') && (await visible(' pts · next in')));

  // 6d. Kitchen Rush starts with lives and an order timer
  await page.goto(`${BASE}/game?mode=rush`);
  check('Rush ticket shown', await visible('KITCHEN RUSH'));
  await tapText('LIGHT THE FIRE');
  await page.waitForTimeout(6500);
  check('Rush running (orders card + falling ingredients)', (await visible('ORDERS SERVED')) && (await page.locator('[aria-label]').count()) > 3);

  // 6e. Play a Friend: setup screen and pass & play ticket
  await page.goto(BASE);
  check('Play a Friend card on home', await visible('Play a Friend'));
  await page.goto(`${BASE}/versus`);
  check('Play a Friend screen', await visible('Same phone'));
  await tapText('START:');
  check('Pass & play ticket', await visible("PLAYER 1'S TURN"));
  await page.goto(`${BASE}/game?mode=versus&c=WyJjYXBlLXZlcmRlIiwyLDc1NTEwNjczNiwiQWRhIiwzNTVd`);
  check('Challenge link opens the same round', (await visible('ADA CHALLENGES YOU')) && (await visible('Beat Ada: 355 pts')));

  // 7. Deep links survive a refresh
  for (const [route, title] of [['/world-map', 'Kitchen Map'], ['/cookbook', 'Cookbook'], ['/leaderboard', 'Hall of Chefs']]) {
    await page.goto(BASE + route);
    await page.reload();
    check(`Refresh on ${route}`, await visible(title));
  }

  // 8. Offline: reload and play with the network switched off
  await page.goto(BASE);
  await page.evaluate(() => navigator.serviceWorker && navigator.serviceWorker.ready);
  await page.waitForTimeout(3000);
  await ctx.setOffline(true);
  await page.reload();
  check('Loads offline', await visible('PLAY', 10000));
  await page.goto(`${BASE}/game?countryId=nigeria&autostart=1`);
  await page.waitForTimeout(4000);
  check('Plays offline', (await page.locator('[aria-label]').count()) > 2);
  await ctx.setOffline(false);
} catch (e) {
  check('Unexpected failure', false, e.message);
}

check('No console errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close();
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exit(failed ? 1 : 0);

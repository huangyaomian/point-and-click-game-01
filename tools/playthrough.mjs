// A real playthrough in the browser: click the title, find the key, talk to
// Marlow, unlock the door, light the keeper's room, gather oil, matches and
// cloth, climb up, clean the lens, fill the lamp and light the wick — then
// check the game reports itself won. Also counts page errors and any
// request that is not a local file served by the route.
//
//   node tools/playthrough.mjs

import { createRequire } from 'node:module';
// playwright-core lives in the shared test install, not in this repo.
const { chromium } = createRequire(import.meta.url)('/tmp/pwtest/node_modules/playwright-core');
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', 'game');

const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.json': 'application/json',
};

// Each step: where to click, and what the game state must show afterwards.
const STEPS = [
  { at: [640, 400], check: (g) => g.screen === 'play', note: 'title -> playing' },
  { at: [560, 580], check: (g) => g.inventory.includes('key'), note: 'stone -> brass key' },
  { at: [730, 475], check: (g) => g.dialogue && g.dialogue.speaker === 'Marlow', note: 'talk to Marlow' },
  { at: [469, 760], check: (g) => g.selected === 'key', note: 'select the key' },
  { at: [1052, 507], check: (g) => g.flags.doorOpen, note: 'key on door -> unlocked' },
  { at: [1052, 507], check: (g) => g.scene === 'room', note: 'door -> keeper’s room' },
  { at: [355, 760], check: (g) => g.selected === 'lantern', note: 'select the lantern' },
  { at: [655, 125], check: (g) => g.flags.roomLit, note: 'lantern on hanging lamp -> room lit' },
  { at: [295, 395], check: (g) => g.inventory.includes('oil'), note: 'cupboard -> oil can' },
  { at: [650, 495], check: (g) => g.inventory.includes('matches'), note: 'desk -> matches' },
  { at: [895, 300], check: (g) => g.inventory.includes('cloth'), note: 'hook -> cleaning cloth' },
  { at: [1140, 370], check: (g) => g.scene === 'lamp', note: 'stairs -> lamp room' },
  { at: [811, 760], check: (g) => g.selected === 'cloth', note: 'select the cloth' },
  { at: [645, 130], check: (g) => g.flags.lensClean, note: 'cloth on lens -> clean' },
  { at: [583, 760], check: (g) => g.selected === 'oil', note: 'select the oil can' },
  { at: [645, 330], check: (g) => g.flags.oilFilled, note: 'oil on lamp -> reservoir full' },
  { at: [697, 760], check: (g) => g.selected === 'matches', note: 'select the matches' },
  { at: [645, 330], check: (g) => g.screen === 'won', note: 'matches on lamp -> THE LIGHT IS LIT' },
];

const browser = await chromium.launch({
  executablePath: '/tmp/pwtest/launch.sh',
  args: ['--no-sandbox', '--disable-gpu'],
});

let failed = 0;
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const requests = [];
  const errors = [];
  page.on('request', (req) => requests.push(req.url()));
  page.on('pageerror', (err) => errors.push(String(err)));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    const p = url.pathname === '/' ? '/index.html' : url.pathname;
    const file = join(root, p);
    if (existsSync(file) && statSync(file).isFile()) {
      await route.fulfill({ contentType: MIME[extname(file)] ?? 'application/octet-stream', body: readFileSync(file) });
    } else {
      await route.abort();
    }
  });

  await page.goto('http://game.local/', { timeout: 20000 });
  await page.waitForTimeout(500);

  for (let i = 0; i < STEPS.length; i += 1) {
    const step = STEPS[i];
    await page.mouse.click(step.at[0], step.at[1]);
    await page.waitForTimeout(150);
    const ok = await page.evaluate((fnSrc) => {
      const check = new Function('g', `return (${fnSrc})(g)`);
      return check(window.__game);
    }, step.check.toString());
    console.log(`${ok ? 'PASS' : 'FAIL'}  step ${i + 1}/${STEPS.length}: ${step.note}`);
    if (!ok) {
      failed += 1;
      console.log('  state:', JSON.stringify(await page.evaluate(() => ({
        screen: window.__game.screen,
        scene: window.__game.scene,
        inventory: window.__game.inventory,
        selected: window.__game.selected,
        flags: window.__game.flags,
      }))));
    }
  }

  const external = requests.filter((u) => !u.startsWith('http://game.local/'));
  console.log(`\nrequests: ${requests.length} total, ${external.length} non-local`);
  if (external.length > 0) console.log('  non-local:', external);
  console.log(`page errors: ${errors.length}`);
  if (errors.length > 0) console.log('  errors:', errors);
  const won = await page.evaluate(() => window.__game.screen === 'won');
  console.log(`reached victory screen: ${won ? 'YES' : 'NO'}`);
  if (!won) failed += 1;
  if (errors.length > 0 || external.length > 0) failed += 1;
} finally {
  await browser.close();
}
console.log(failed === 0 ? 'PLAYTHROUGH OK' : `PLAYTHROUGH FAILED (${failed} problems)`);
process.exit(failed === 0 ? 0 : 1);

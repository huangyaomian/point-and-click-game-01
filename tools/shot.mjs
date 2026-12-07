// Take the three screenshots for The Last Lamp.
// Serves entry/game/ from disk through Playwright request interception
// (the sandboxed Chrome has no network and cannot see file:// or localhost),
// loads ?shot=start|play|end&seed=1, waits for window.__shotReady, and
// writes JPEGs into entry/screenshots/.
//
//   node tools/shot.mjs            (all three shots)
//   node tools/shot.mjs start      (one shot)

import { createRequire } from 'node:module';
// playwright-core lives in the shared test install, not in this repo.
const { chromium } = createRequire(import.meta.url)('/tmp/pwtest/node_modules/playwright-core');
import { readFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const entry = join(here, '..');
const root = join(entry, 'game');
const outDir = join(entry, 'screenshots');

const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.json': 'application/json',
};

const SHOTS = [
  { name: '1-start.jpg', query: '?shot=start&seed=1' },
  { name: '2-play.jpg', query: '?shot=play&seed=1' },
  { name: '3-end.jpg', query: '?shot=end&seed=1' },
];

const wanted = process.argv[2];
const jobs = wanted ? SHOTS.filter((s) => s.name.startsWith(wanted)) : SHOTS;
if (jobs.length === 0) {
  console.error(`unknown shot: ${wanted} (want start, play or end)`);
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({
  executablePath: '/tmp/pwtest/launch.sh',
  args: ['--no-sandbox', '--disable-gpu'],
});

try {
  for (const job of jobs) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const requests = [];
    page.on('request', (req) => requests.push(req.url()));
    const errors = [];
    page.on('pageerror', (err) => errors.push(String(err)));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.route('**/*', async (route) => {
      const url = new URL(route.request().url());
      const p = url.pathname === '/' ? '/index.html' : url.pathname;
      const file = join(root, p);
      if (existsSync(file) && statSync(file).isFile()) {
        await route.fulfill({
          contentType: MIME[extname(file)] ?? 'application/octet-stream',
          body: readFileSync(file),
        });
      } else {
        await route.abort();
      }
    });

    await page.goto(`http://game.local/${job.query}`, { timeout: 20000 });
    await page.waitForFunction(() => window.__shotReady === true, { timeout: 15000 });
    const out = join(outDir, job.name);
    await page.screenshot({ path: out, type: 'jpeg', quality: 82 });
    const bytes = statSync(out).size;
    console.log(`${job.name}: ${bytes} bytes (${(bytes / 1024).toFixed(1)} KiB), ${requests.length} requests, ${errors.length} page errors`);
    if (requests.some((u) => !u.startsWith('http://game.local/'))) {
      console.log('  !! non-local request seen:', requests.filter((u) => !u.startsWith('http://game.local/')));
    }
    if (errors.length > 0) console.log('  !! errors:', errors);
    if (bytes >= 262144) console.log('  !! OVER 256 KiB');
    await page.close();
  }
} finally {
  await browser.close();
}
console.log('done');

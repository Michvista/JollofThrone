/**
 * Generates dist/sw.js after `expo export --platform web`.
 * Precaches every file of the build so the game loads and plays with
 * no internet connection after the first visit.
 */
import { readdirSync, statSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { createHash } from 'node:crypto';

const DIST = 'dist';
// not needed to play offline: link-preview image and install-only icons
const SKIP = new Set(['sw.js', 'metadata.json', 'og-image.png', 'icon-maskable-512.png', 'apple-touch-icon.png']);

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const files = walk(DIST)
  .map((p) => relative(DIST, p).split('\\').join('/'))
  .filter((f) => !SKIP.has(f) && !f.startsWith('download/')) // app downloads are fetched on demand
  .sort();

const hash = createHash('sha256');
for (const f of files) hash.update(f).update(readFileSync(join(DIST, f)));
const version = hash.digest('hex').slice(0, 12);

const urls = ['/', ...files.filter((f) => f !== 'index.html').map((f) => '/' + encodeURI(f))];
const template = readFileSync('scripts/sw-template.js', 'utf8');
writeFileSync(
  join(DIST, 'sw.js'),
  template.replace('__VERSION__', version).replace('__PRECACHE__', JSON.stringify(urls))
);
const kb = files.reduce((n, f) => n + statSync(join(DIST, f)).size, 0) / 1024;
console.log(`sw.js: ${urls.length} files precached (${(kb / 1024).toFixed(1)} MB), version ${version}`);

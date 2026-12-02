import { cp, mkdir, rm } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = process.cwd();
const out = resolve(root, 'dist');
const gameSource = resolve(root, 'Vercel-Site');
const newSiteSource = resolve(root, 'New-Site');
const accountSource = resolve(root, 'account');
const browserClientSource = resolve(root, 'Windows-Client', 'bootstrap', 'app');

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

// Root is the new portal/home page, never the legacy game page.
await cp(newSiteSource, out, { recursive: true });

// Publish the existing browser game separately at /play/.
await mkdir(resolve(out, 'play'), { recursive: true });
await cp(gameSource, resolve(out, 'play'), { recursive: true });

// The packaged browser client is the canonical source when present.
// It contains the same game entry point and its static resources.
try {
  await cp(browserClientSource, resolve(out, 'play'), { recursive: true });
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

// Keep root-absolute game asset URLs working after moving the game to /play/.
// These are static assets only; game API/WebSocket routes remain untouched.
for (const dir of ['assets', 'legal', 'seo', 'android']) {
  try {
    await cp(resolve(gameSource, dir), resolve(out, dir), { recursive: true });
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}
for (const file of ['favicon.ico', 'favicon.png', 'apple-touch-icon.png', 'manifest.json', 'robots.txt', 'llms.txt', 'dmca-validation.html']) {
  try {
    await cp(resolve(gameSource, file), resolve(out, file));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

// Preserve the Supabase account portal at /account/.
await cp(accountSource, resolve(out, 'account'), { recursive: true });

console.log('Build complete: / is the new portal, /account/ is login, /play/ is the browser game.');

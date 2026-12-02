import { cp, mkdir, rm } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = process.cwd();
const out = resolve(root, 'dist');

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

// Public website and language pages.
await cp(resolve(root, 'Vercel-Site'), out, { recursive: true });

// Account portal and browser game routes.
await cp(resolve(root, 'account'), resolve(out, 'account'), { recursive: true });
await cp(resolve(root, 'game'), resolve(out, 'play'), { recursive: true });

// Launcher updater package: the launcher expects /bootstrap/manifest.json
// and the files listed by that manifest under /bootstrap/app/.
await cp(
  resolve(root, 'Windows-Client', 'bootstrap'),
  resolve(out, 'bootstrap'),
  { recursive: true }
);

console.log('Build complete: dist/ contains the website, /account, /play and /bootstrap launcher package.');

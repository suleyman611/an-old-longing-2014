import { cp, mkdir, rm, access, copyFile, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';

const root = process.cwd();
const out = resolve(root, 'dist');
const exists = async path => { try { await access(path); return true; } catch { return false; } };
const copyIfExists = async (from, to) => { if (await exists(from)) await cp(from, to, { recursive: true }); };

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

const publicSite = resolve(root, 'New-Site');
const gameSite = resolve(root, 'Vercel-Site');
const account = resolve(root, 'account');

if (!(await exists(join(publicSite, 'index.html')))) throw new Error('New-Site/index.html bulunamadı.');
if (!(await exists(join(gameSite, 'index.html')))) throw new Error('Vercel-Site/index.html oyun uygulaması bulunamadı.');

// Public landing page is the root site; the original game SPA is isolated at /play/.
await cp(publicSite, out, { recursive: true });
await mkdir(join(out, 'play'), { recursive: true });
await cp(gameSite, join(out, 'play'), { recursive: true });

// The existing game SPA uses root-absolute /assets/... URLs. Keep those paths valid
// without serving the old Vercel-Site homepage at the domain root.
await copyIfExists(join(gameSite, 'assets'), join(out, 'assets'));
for (const name of ['favicon.ico', 'favicon.png', 'apple-touch-icon.png', 'manifest.json']) {
  if (await exists(join(gameSite, name))) await copyFile(join(gameSite, name), join(out, name));
}

if (await exists(account)) await cp(account, join(out, 'account'), { recursive: true });

for (const required of ['index.html', 'config.js', 'account/index.html', 'account/app.js', 'play/index.html', 'assets']) {
  if (!(await exists(join(out, required)))) throw new Error(`Derleme çıktısında eksik dosya: ${required}`);
}

await writeFile(join(out, 'INTEGRATION-ROUTES.txt'),
  'An Old Longing 2014 route layout\n/          New-Site landing page\n/account/  Account login/register portal\n/play/     Original game application\n/assets/   Shared game assets required by absolute asset URLs\n', 'utf8');

console.log('Build complete: New-Site root, account portal at /account/, original game SPA at /play/.');

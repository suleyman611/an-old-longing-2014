import { access, cp, mkdir, rm } from 'node:fs/promises';
import { resolve, join } from 'node:path';

const root = process.cwd();
const out = resolve(root, 'dist');

async function exists(path) {
  try { await access(path); return true; }
  catch { return false; }
}

// Start with a clean deploy output.
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

// Publish the existing website without changing its contents.
const siteDir = resolve(root, 'Vercel-Site');
if (await exists(join(siteDir, 'index.html'))) {
  await cp(siteDir, out, { recursive: true });
} else if (await exists(join(root, 'index.html'))) {
  await cp(root, out, {
    recursive: true,
    filter: (source) => {
      const rel = source.slice(root.length + 1).replaceAll('\\', '/');
      return rel !== 'dist' && !rel.startsWith('dist/') &&
        rel !== 'node_modules' && !rel.startsWith('node_modules/') &&
        rel !== '.git' && !rel.startsWith('.git/');
    }
  });
} else {
  throw new Error('Ana sayfa bulunamadı: Vercel-Site/index.html veya kök index.html gerekli.');
}

// Keep the Supabase account portal available at /account/.
const accountDir = resolve(root, 'account');
if (await exists(join(accountDir, 'index.html'))) {
  await cp(accountDir, join(out, 'account'), { recursive: true });
} else {
  throw new Error('Hesap portalı bulunamadı: account/index.html gerekli.');
}

// Publish the supplied browser game client at /play/.
// Supports both the full project archive layout and a flattened repository layout.
const gameCandidates = [
  resolve(root, 'Windows-Client', 'bootstrap', 'app'),
  resolve(root, 'bootstrap', 'app'),
  resolve(root, 'game')
];
const gameDir = await (async () => {
    for (const candidate of gameCandidates) {
      if (await exists(join(candidate, 'index.html'))) return candidate;
    }
    return null;
  })();

if (!gameDir) {
  throw new Error('Oyun istemcisi bulunamadı. Windows-Client/bootstrap/app/index.html dosyası gerekli.');
}

const playDir = join(out, 'play');
await cp(gameDir, playDir, { recursive: true });

// The supplied client uses root-absolute URLs. Prefix its static asset routes
// so /play/ can coexist with the marketing site at /.
const rewritePrefixes = [
  '/assets/', '/ui/', '/boot/', '/sounds/', '/group-ui/', '/seo/',
  '/favicon.png', '/favicon.ico', '/apple-touch-icon.png', '/manifest.json'
];
async function rewriteGameAssets(dir) {
  const { readdir, readFile, writeFile, stat } = await import('node:fs/promises');
  for (const entry of await readdir(dir)) {
    const file = join(dir, entry);
    const info = await stat(file);
    if (info.isDirectory()) {
      await rewriteGameAssets(file);
      continue;
    }
    if (!/\.(html|js|css|json|webmanifest|xml|txt)$/i.test(entry)) continue;
    let source = await readFile(file, 'utf8');
    for (const prefix of rewritePrefixes) {
      source = source.split(prefix).join('/play' + prefix);
    }
    await writeFile(file, source, 'utf8');
  }
}
await rewriteGameAssets(playDir);

// Fail the build rather than silently deploying broken routes.
for (const required of [
  join(out, 'index.html'),
  join(out, 'account', 'index.html'),
  join(out, 'play', 'index.html')
]) {
  if (!(await exists(required))) throw new Error(`Derleme çıktısı eksik: ${required}`);
}

console.log('Build complete.');
console.log('Homepage: dist/index.html');
console.log('Account portal: dist/account/index.html');
console.log('Browser game client: dist/play/index.html');
console.log('Note: the separate game server/WebSocket service must still be deployed and configured.');

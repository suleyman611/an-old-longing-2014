import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const exists = async (p) => { try { await fs.access(p); return true; } catch { return false; } };
const projectRoot = await exists(path.join(repoRoot, 'Vercel-Site', 'index.html'))
  ? repoRoot
  : path.join(repoRoot, 'release');
const sourceSite = path.join(projectRoot, 'Vercel-Site');
const sourceHome = path.join(projectRoot, 'New-Site');
const sourceAccount = path.join(projectRoot, 'account');
const dist = path.join(repoRoot, 'dist');

for (const file of [
  path.join(sourceSite, 'index.html'),
  path.join(sourceHome, 'index.html'),
  path.join(sourceAccount, 'index.html'),
  path.join(sourceAccount, 'app.js'),
  path.join(sourceAccount, 'supabase-config.js'),
]) {
  if (!(await exists(file))) throw new Error(`Gerekli kaynak dosya bulunamadı: ${path.relative(projectRoot, file)}`);
}

await fs.rm(dist, { recursive: true, force: true });
await fs.mkdir(dist, { recursive: true });

// Copy the complete game client tree first. Its HTML uses absolute /assets and /ui paths.
// These assets remain at the site root while the game entry page lives at /play/.
await fs.cp(sourceSite, dist, { recursive: true });
await fs.cp(sourceSite, path.join(dist, 'play'), { recursive: true });
await fs.cp(sourceAccount, path.join(dist, 'account'), { recursive: true });

// The portal, not the old game shell or login form, is the public homepage.
await fs.copyFile(path.join(sourceHome, 'index.html'), path.join(dist, 'index.html'));
if (await exists(path.join(sourceHome, 'config.js'))) {
  await fs.copyFile(path.join(sourceHome, 'config.js'), path.join(dist, 'config.js'));
}
await fs.mkdir(path.join(dist, 'home'), { recursive: true });
await fs.copyFile(path.join(sourceHome, 'index.html'), path.join(dist, 'home', 'index.html'));

// Remove hard-coded links to the former Vercel host from copied static documents.
// Root-relative URLs then resolve on whichever domain (Render/Vercel) serves this build.
async function rewriteFormerHost(dir) {
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await rewriteFormerHost(full);
    else if (/\.(html|xml|txt|json)$/i.test(entry.name)) {
      const original = await fs.readFile(full, 'utf8');
      const updated = original.replaceAll('https://an-old-longing-2014.vercel.app', '');
      if (updated !== original) await fs.writeFile(full, updated);
    }
  }
}
await rewriteFormerHost(dist);
// The game entry point is intentionally a separate route.
const playIndex = path.join(dist, 'play', 'index.html');
let playHtml = await fs.readFile(playIndex, 'utf8');
playHtml = playHtml.replace(/(<link\s+rel=[\"']canonical[\"']\s+href=[\"'])\/[\"']/i, '$1/play/\"');
await fs.writeFile(playIndex, playHtml);

// Verify the three intended entry points and important game bundles.
const critical = [
  'index.html', 'home/index.html', 'account/index.html', 'account/app.js',
  'account/supabase-config.js', 'play/index.html', 'assets/index-rjvsJT9h-r3.js',
  'assets/vendor-BZjNz-4I-r3.js', 'assets/vendor-pixi-Doq0gW2U-r3.js',
  'assets/index-CColSzPc-r3.css'
];
for (const rel of critical) {
  if (!(await exists(path.join(dist, rel)))) throw new Error(`Çıktıda kritik dosya eksik: ${rel}`);
}

// Audit local references from the original game HTML against the copied public root.
const gameHtml = await fs.readFile(path.join(dist, 'play', 'index.html'), 'utf8');
const refs = new Set();
for (const match of gameHtml.matchAll(/(?:src|href)=["']([^"']+)["']/gi)) {
  const value = match[1];
  if (value.startsWith('/') && !value.startsWith('//')) {
    const clean = decodeURIComponent(value.split(/[?#]/)[0]);
    if (clean !== '/' && !clean.endsWith('/')) refs.add(clean);
  }
}
const missingRefs = [];
for (const ref of refs) {
  const candidate = path.join(dist, ref.replace(/^\/+/, ''));
  if (!(await exists(candidate))) missingRefs.push(ref);
}

async function countFiles(dir) {
  let count = 0;
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    count += entry.isDirectory() ? await countFiles(full) : 1;
  }
  return count;
}

console.log('An Old Longing 2014 build tamamlandı.');
console.log(`Kaynak klasörü: ${projectRoot}`);
console.log(`Yayın klasörü: ${dist}`);
console.log('Ekranlar: /account/ (Giriş/Kayıt), / (Ana Sayfa), /play/ (Oyun Ekranı - yeni sekmede açılır)');
console.log(`Yayınlanan dosya: ${await countFiles(dist)}`);
console.log(`Oyun HTML yerel bağlantı denetimi: ${refs.size} referans, ${missingRefs.length} eksik.`);
if (missingRefs.length) console.warn(`Arşivde bulunmayan gerçek dosyalar: ${missingRefs.join(', ')}`);
console.log('Not: Oyun istemcisinin gerçek zamanlı çalışması uyumlu oyun sunucusu gerektirir.');

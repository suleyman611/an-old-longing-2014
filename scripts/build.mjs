import { access, cp, mkdir, rm } from 'node:fs/promises';
import { resolve, join } from 'node:path';

const root = process.cwd();
const out = resolve(root, 'dist');

async function exists(path) {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

const siteDir = resolve(root, 'Vercel-Site');
const accountDir = resolve(root, 'account');
const gameDir = resolve(root, 'game');

if (!(await exists(join(siteDir, 'index.html')))) {
  throw new Error('Vercel-Site/index.html bulunamadı.');
}

// Ana siteyi ve mevcut dil klasörlerini koru.
await cp(siteDir, out, { recursive: true });

// Dil sayfalarını kontrol et.
for (const lang of ['en', 'de', 'fr', 'es', 'pt', 'ru']) {
  if (!(await exists(join(out, lang, 'index.html')))) {
    throw new Error(`Dil sayfası eksik: ${lang}/index.html`);
  }
}

// Hesap portalını ekle.
if (await exists(join(accountDir, 'index.html'))) {
  await cp(accountDir, join(out, 'account'), { recursive: true });
} else {
  throw new Error('account/index.html bulunamadı.');
}

// Oyun klasörü varsa yayınla; yoksa derlemeyi durdurma.
if (await exists(gameDir)) {
  await cp(gameDir, join(out, 'play'), { recursive: true });
}

if (!(await exists(join(out, 'index.html')))) {
  throw new Error('dist/index.html oluşturulamadı.');
}

console.log('Build başarılı.');
console.log('Ana sayfa: /');
console.log('Hesap portalı: /account/');
console.log('Oyun: ' + ((await exists(join(out, 'play'))) ? '/play/' : 'game klasörü bulunamadı'));

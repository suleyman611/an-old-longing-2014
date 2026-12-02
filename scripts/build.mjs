import { cp, mkdir, rm, access } from 'node:fs/promises';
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

// Her derlemede yalnÄ±zca Ã¶nceki Ã§Ä±ktÄ± klasÃ¶rÃ¼nÃ¼ temizle.
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

const siteDir = resolve(root, 'Vercel-Site');
const newSiteDir = resolve(root, 'New-Site');
const accountDir = resolve(root, 'account');
const gameDir = resolve(root, 'game');

let hasSite = false;

// Mevcut yayÄ±nlanmÄ±ÅŸ siteyi kÃ¶ke kopyala; oyun dosyalarÄ±na dokunma.
if (await exists(siteDir)) {
  await cp(siteDir, out, { recursive: true });
  hasSite = true;
} else if (await exists(join(newSiteDir, 'index.html'))) {
  // Vercel-Site yoksa yeni ana sayfayÄ± kÃ¶k sayfa olarak kullan.
  await cp(join(newSiteDir, 'index.html'), join(out, 'index.html'));
  hasSite = true;
}

// Yeni marka ana sayfasÄ± varsa yalnÄ±zca ana sayfayÄ± ve config dosyasÄ±nÄ± gÃ¼ncelle.
if (await exists(join(newSiteDir, 'index.html'))) {
  await cp(join(newSiteDir, 'index.html'), join(out, 'index.html'));
  if (await exists(join(newSiteDir, 'config.js'))) {
    await cp(join(newSiteDir, 'config.js'), join(out, 'config.js'));
  }
  hasSite = true;
}

// Ãœyelik portalÄ± isteÄŸe baÄŸlÄ±dÄ±r; klasÃ¶r yoksa derleme durmaz.
if (await exists(accountDir)) {
  await cp(accountDir, join(out, 'account'), { recursive: true });
}

// Oyun klasÃ¶rÃ¼ yalnÄ±zca gerÃ§ekten depoda varsa /play adresine yayÄ±nlanÄ±r.
// Eksik game klasÃ¶rÃ¼ artÄ±k ENOENT hatasÄ± oluÅŸturmaz.
if (await exists(gameDir)) {
  await cp(gameDir, join(out, 'play'), { recursive: true });
}

if (!hasSite) {
  throw new Error(
    'YayÄ±nlanacak site bulunamadÄ±. Depo kÃ¶kÃ¼nde Vercel-Site/ veya New-Site/index.html bulunmalÄ±.'
  );
}

console.log('Build complete: dist/ hazÄ±r.');
console.log(`Ana site: ${join(out, 'index.html')}`);
console.log(`Hesap portalÄ±: ${(await exists(join(out, 'account'))) ? 'eklendi' : 'yok, atlandÄ±'}`);
console.log(`Oyun: ${(await exists(join(out, 'play'))) ? '/play adresine eklendi' : 'game/ klasÃ¶rÃ¼ yok, atlandÄ±'}`);

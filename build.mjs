import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(root, 'dist');
const required = [
  'Vercel-Site/index.html', 'New-Site/index.html', 'New-Site/config.js',
  'account/index.html', 'account/app.js', 'account/supabase-config.js',
  'Vercel-Site/assets/index-rjvsJT9h-r3.js'
];
for (const file of required) {
  if (!fs.existsSync(path.join(root, file))) throw new Error(`Gerekli dosya bulunamadı: ${file}`);
}
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

// Preserve the compiled game application and its absolute /assets URLs.
fs.cpSync(path.join(root, 'Vercel-Site'), dist, { recursive: true });
fs.mkdirSync(path.join(dist, 'play'), { recursive: true });
fs.cpSync(path.join(root, 'Vercel-Site'), path.join(dist, 'play'), { recursive: true });

// Entry screen is the pirate-themed login/register portal.
let auth = fs.readFileSync(path.join(root, 'account/index.html'), 'utf8');
auth = auth.replace("from'./supabase-config.js'", "from'/account/supabase-config.js'")
           .replace('src="./app.js"', 'src="/account/app.js"')
           .replace('href="/home/"', 'href="/home/"');
fs.writeFileSync(path.join(dist, 'index.html'), auth);

// Management home is a separate page, shown only after authentication.
fs.mkdirSync(path.join(dist, 'home'), { recursive: true });
fs.copyFileSync(path.join(root, 'New-Site/index.html'), path.join(dist, 'home/index.html'));
fs.copyFileSync(path.join(root, 'New-Site/config.js'), path.join(dist, 'config.js'));
fs.cpSync(path.join(root, 'account'), path.join(dist, 'account'), { recursive: true });

// Inventory exact static asset paths referenced by game chunks; report gaps without fabricating art.
const refs = new Set();
const assetDir = path.join(root, 'Vercel-Site/assets');
for (const name of fs.readdirSync(assetDir)) {
  if (!name.endsWith('.js')) continue;
  const source = fs.readFileSync(path.join(assetDir, name), 'utf8');
  const re = /["'`]\/(?:assets|map|atlas)\/[^"'`]+/g;
  for (const match of source.matchAll(re)) {
    let ref = match[0].slice(1).split('?')[0];
    if (ref.includes('${') || ref.includes('..')) continue;
    if (/\.(png|jpe?g|webp|gif|json|svg|mp3|ogg|wav|avif|woff2?|ttf|otf)$/i.test(ref)) refs.add(ref);
  }
}
const missing = [...refs].filter(ref => !fs.existsSync(path.join(root, 'Vercel-Site', ref.slice(1)))).sort();
const critical = [
  '/map/maps.json', '/map/islands.json', '/map/maps52/islands.json',
  '/atlas/fx-index.json', '/atlas/ammo-index.json', '/atlas/monster-pixijs-frames.json'
];
const missingCritical = critical.filter(ref => !fs.existsSync(path.join(root, 'Vercel-Site', ref.slice(1))));
const audit = [
  'An Old Longing 2014 — Asset denetimi',
  `Kod içinden bulunan statik varlık referansı: ${refs.size}`,
  `Kaynak klasörde bulunamayan statik referans: ${missing.length}`,
  `Harita/animasyon için kritik veri dosyası eksik: ${missingCritical.length}/${critical.length}`,
  '',
  'Eksik dosyalar oyun görselleri/animasyonları veya harita verileri olabilir. Bu dosyalar uydurma placeholder ile doldurulmadı.',
  'Eksik kritik veri dosyaları:',
  ...missingCritical,
  '',
  'Eksik statik dosyaların listesi:',
  ...missing
].join('\n');
fs.writeFileSync(path.join(dist, 'INTEGRATION-ASSET-AUDIT.txt'), audit + '\n');
if (fs.existsSync(path.join(root, 'INTEGRATION-STATUS.md'))) fs.copyFileSync(path.join(root, 'INTEGRATION-STATUS.md'), path.join(dist, 'INTEGRATION-STATUS.md'));
fs.writeFileSync(path.join(dist, 'INTEGRATION-ROUTES.txt'), [
  'An Old Longing 2014',
  '/ = Giriş / kayıt / tanıtım ekranı',
  '/home/ = Ana sayfa ve oyuncu yönetim masası',
  '/account/ = Hesap işlemleri',
  '/play/ = Oyun uygulaması (ayrı sekmede açılır)',
  'Ana sayfa oyunu ayrı sekmede açar ve açık kalır.',
  'Oyun motorunun mevcut kontrolleri ve ayarları değiştirilmeden korunur.'
].join('\n') + '\n');
console.log(`Build tamamlandı: /, /home/, /account/, /play/`);
console.log(`Varlık denetimi: ${refs.size} referans, ${missing.length} eksik statik dosya; kritik harita/atlas verisi: ${missingCritical.length}/${critical.length} eksik.`);


import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, '..');

// Proje dosyaları ana dizinde veya release/ içinde olabilir.
const projectRoot = fs.existsSync(
  path.join(repoRoot, 'Vercel-Site', 'index.html')
)
  ? repoRoot
  : path.join(repoRoot, 'release');

const dist = path.join(repoRoot, 'dist');

const required = [
  'Vercel-Site/index.html',
  'New-Site/index.html',
  'New-Site/config.js',
  'account/index.html',
  'account/app.js',
  'account/supabase-config.js',
  'Vercel-Site/assets/index-rjvsJT9h-r3.js'
];

// Gerekli dosyaları kontrol et.
for (const file of required) {
  if (!fs.existsSync(path.join(projectRoot, file))) {
    throw new Error(`Gerekli dosya bulunamadı: ${file}`);
  }
}

// Eski derlemeyi temizle.
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

// Oyun uygulamasını ana dizine ve /play/ yoluna kopyala.
const game = path.join(projectRoot, 'Vercel-Site');

fs.cpSync(game, dist, { recursive: true });

fs.mkdirSync(path.join(dist, 'play'), { recursive: true });
fs.cpSync(game, path.join(dist, 'play'), { recursive: true });

// Giriş ekranını ana sayfa olarak hazırla.
let auth = fs.readFileSync(
  path.join(projectRoot, 'account/index.html'),
  'utf8'
);

auth = auth.replace(
  'src="./app.js"',
  'src="/account/app.js"'
);

fs.writeFileSync(
  path.join(dist, 'index.html'),
  auth
);

// Oyuncu ana sayfasını hazırla.
fs.mkdirSync(path.join(dist, 'home'), { recursive: true });

fs.copyFileSync(
  path.join(projectRoot, 'New-Site/index.html'),
  path.join(dist, 'home/index.html')
);

fs.copyFileSync(
  path.join(projectRoot, 'New-Site/config.js'),
  path.join(dist, 'config.js')
);

// Hesap dosyalarını kopyala.
fs.cpSync(
  path.join(projectRoot, 'account'),
  path.join(dist, 'account'),
  { recursive: true }
);

// Oyun varlıklarını denetle.
const refs = new Set();
const assetDir = path.join(game, 'assets');

for (const name of fs.readdirSync(assetDir)) {
  if (!name.endsWith('.js')) continue;

  const source = fs.readFileSync(
    path.join(assetDir, name),
    'utf8'
  );

  const re = /["'`]\/(?:assets|map|atlas)\/[^"'`]+/g;

  for (const match of source.matchAll(re)) {
    const ref = match[0].slice(1).split('?')[0];

    if (ref.includes('${') || ref.includes('..')) continue;

    if (/\.(png|jpe?g|webp|gif|json|svg|mp3|ogg|wav|avif|woff2?|ttf|otf)$/i.test(ref)) {
      refs.add(ref);
    }
  }
}

const missing = [...refs]
  .filter(ref => !fs.existsSync(
    path.join(game, ref.slice(1))
  ))
  .sort();

const critical = [
  '/map/maps.json',
  '/map/islands.json',
  '/map/maps52/islands.json',
  '/atlas/fx-index.json',
  '/atlas/ammo-index.json',
  '/atlas/monster-pixijs-frames.json'
];

const missingCritical = critical.filter(ref =>
  !fs.existsSync(path.join(game, ref.slice(1)))
);

// Denetim raporunu oluştur.
const audit = [
  'An Old Longing 2014 - Asset denetimi',
  `Bulunan varlık referansı: ${refs.size}`,
  `Eksik statik dosya: ${missing.length}`,
  `Eksik kritik harita/animasyon dosyası: ${missingCritical.length}/${critical.length}`,
  '',
  'Eksik dosyalar uydurma görsellerle doldurulmamıştır.',
  '',
  'Eksik kritik dosyalar:',
  ...missingCritical,
  '',
  'Eksik statik dosyalar:',
  ...missing
].join('\n');

fs.writeFileSync(
  path.join(dist, 'INTEGRATION-ASSET-AUDIT.txt'),
  audit + '\n'
);

// Varsa durum raporunu kopyala.
const status = path.join(projectRoot, 'INTEGRATION-STATUS.md');

if (fs.existsSync(status)) {
  fs.copyFileSync(
    status,
    path.join(dist, 'INTEGRATION-STATUS.md')
  );
}

// Site yollarını belgele.
fs.writeFileSync(
  path.join(dist, 'INTEGRATION-ROUTES.txt'),
  [
    'An Old Longing 2014',
    '/ = Giriş ve kayıt ekranı',
    '/home/ = Oyuncu ana sayfası',
    '/account/ = Hesap işlemleri',
    '/play/ = Oyun uygulaması',
    'Oyun ayrı sekmede açılır.',
    'Mevcut oyun dosyaları ve kontrolleri korunur.'
  ].join('\n') + '\n'
);

console.log('An Old Longing 2014 build tamamlandı.');
console.log('Proje kaynak klasörü:', projectRoot);
console.log('Çıktı klasörü:', dist);
console.log('Hazırlanan yollar: /, /home/, /account/, /play/');
console.log(`Bulunan varlık: ${refs.size}`);
console.log(`Eksik statik dosya: ${missing.length}`);
console.log(`Eksik kritik dosya: ${missingCritical.length}/${critical.length}`);

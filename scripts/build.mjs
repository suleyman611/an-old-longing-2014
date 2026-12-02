
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Build dosyası scripts klasöründe; ana proje klasörüne çık.
const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(scriptDir, '..');
const dist = path.join(root, 'dist');

// Derleme için gerekli dosyalar.
const required = [
  'Vercel-Site/index.html',
  'New-Site/index.html',
  'New-Site/config.js',
  'account/index.html',
  'account/app.js',
  'account/supabase-config.js',
  'Vercel-Site/assets/index-rjvsJT9h-r3.js'
];

for (const file of required) {
  if (!fs.existsSync(path.join(root, file))) {
    throw new Error(`Gerekli dosya bulunamadı: ${file}`);
  }
}

// Önceki derlemeyi temizle.
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

// Oyun uygulamasını ana dizine kopyala.
fs.cpSync(
  path.join(root, 'Vercel-Site'),
  dist,
  { recursive: true }
);

// Oyunu /play/ adresinde de sun.
fs.mkdirSync(path.join(dist, 'play'), { recursive: true });
fs.cpSync(
  path.join(root, 'Vercel-Site'),
  path.join(dist, 'play'),
  { recursive: true }
);

// Giriş ve kayıt ekranını ana sayfa yap.
let auth = fs.readFileSync(
  path.join(root, 'account/index.html'),
  'utf8'
);

auth = auth
  .replace("from'./supabase-config.js'", "from'/account/supabase-config.js'")
  .replace('src="./app.js"', 'src="/account/app.js"');

fs.writeFileSync(
  path.join(dist, 'index.html'),
  auth
);

// Oyuncu yönetim ana sayfası.
fs.mkdirSync(path.join(dist, 'home'), { recursive: true });

fs.copyFileSync(
  path.join(root, 'New-Site/index.html'),
  path.join(dist, 'home/index.html')
);

fs.copyFileSync(
  path.join(root, 'New-Site/config.js'),
  path.join(dist, 'config.js')
);

// Hesap dosyalarını kopyala.
fs.cpSync(
  path.join(root, 'account'),
  path.join(dist, 'account'),
  { recursive: true }
);

// Oyun dosyalarındaki statik varlık referanslarını tara.
const refs = new Set();
const assetDir = path.join(root, 'Vercel-Site/assets');

if (fs.existsSync(assetDir)) {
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
}

// Kaynakta bulunamayan varlıkları belirle.
const missing = [...refs]
  .filter(ref => !fs.existsSync(
    path.join(root, 'Vercel-Site', ref.slice(1))
  ))
  .sort();

// Kritik harita ve animasyon veri dosyaları.
const critical = [
  '/map/maps.json',
  '/map/islands.json',
  '/map/maps52/islands.json',
  '/atlas/fx-index.json',
  '/atlas/ammo-index.json',
  '/atlas/monster-pixijs-frames.json'
];

const missingCritical = critical.filter(ref =>
  !fs.existsSync(
    path.join(root, 'Vercel-Site', ref.slice(1))
  )
);

// Varlık denetim raporu.
const audit = [
  'An Old Longing 2014 - Asset denetimi',
  `Bulunan statik varlık referansı: ${refs.size}`,
  `Eksik statik dosya: ${missing.length}`,
  `Eksik kritik harita/animasyon dosyası: ${missingCritical.length}/${critical.length}`,
  '',
  'Eksik dosyalar placeholder ile doldurulmamıştır.',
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

// Varsa entegrasyon durum raporunu da kopyala.
const statusFile = path.join(root, 'INTEGRATION-STATUS.md');

if (fs.existsSync(statusFile)) {
  fs.copyFileSync(
    statusFile,
    path.join(dist, 'INTEGRATION-STATUS.md')
  );
}

// Site adreslerini belgeleyen dosya.
const routes = [
  'An Old Longing 2014',
  '/ = Giriş ve kayıt ekranı',
  '/home/ = Ana sayfa ve oyuncu yönetim ekranı',
  '/account/ = Hesap işlemleri',
  '/play/ = Oyun uygulaması',
  'Ana sayfa açık kalır; oyun ayrı sekmede açılır.',
  'Mevcut oyun kontrolleri ve ayarları korunur.'
];

fs.writeFileSync(
  path.join(dist, 'INTEGRATION-ROUTES.txt'),
  routes.join('\n') + '\n'
);

console.log('Build tamamlandı.');
console.log('Hazırlanan yollar: /, /home/, /account/, /play/');
console.log(`Bulunan varlık referansı: ${refs.size}`);
console.log(`Eksik statik dosya: ${missing.length}`);
console.log(
  `Eksik kritik harita/animasyon dosyası: ${missingCritical.length}/${critical.length}`
);

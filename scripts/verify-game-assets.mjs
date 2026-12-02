import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'Vercel-Site');
const dist = path.join(root, 'dist');
const strict = process.argv.includes('--strict');
const checks = [];
const missing = [];
const invalid = [];
const warnings = [];
const add = (name, ok, detail = '') => checks.push({ name, ok, detail });
const exists = async file => { try { await fs.access(file); return true; } catch { return false; } };
const readJson = async file => JSON.parse(await fs.readFile(file, 'utf8'));
const rel = value => value.replace(/^\/+/, '');
const sourcePath = value => path.join(site, rel(value));
const requiredJson = [
  '/atlas/ships-index.json',
  '/atlas/ships-registration.json',
  '/atlas/monster-index.json',
  '/atlas/fx-index.json',
  '/atlas/ammo-index.json',
  '/atlas/monster-pixijs-frames.json',
  '/atlas/monster-sheets/index.json',
  '/map/maps.json',
  '/map/islands.json',
  '/map/maps52/islands.json'
];
const runtimeBundles = [
  { path: '/assets/captured-ship-assets-L7mZEfzV-r3.js', label: 'Gemi/canavar/Kraken animasyon yükleyicisi', signatures: ['KrakenBoss', 'KrakenTentacle', 'Tentacle.png', 'monster-pixijs-frames.json', 'monster_19'] },
  { path: '/assets/ship-library-CFTnIAT2-r3.js', label: 'Gemi atlas kütüphanesi ve nesne animasyon metaverisi', signatures: ['ships-4', 'fx-0', 'spr_wreck_2014', 'frames:'] },
  { path: '/assets/game-assets-p-fDtrYF-r3.js', label: 'Savaş/efekt/mermi/harita varlığı yükleyicisi', signatures: ['fx-index.json', 'ammo-index.json', 'critical-hit', 'kraken-projectile', 'reload_icon_cannon'] },
  { path: '/assets/map-scene-DBS7AyKl-r3.js', label: 'Harita ve ada sahnesi yükleyicisi', signatures: ['/map/', 'water-', 'isl-'] },
  { path: '/assets/optional-effect-assets--HWG7rkd-r3.js', label: 'İsteğe bağlı efekt atlas eşlemesi', signatures: ['/boot/sea-textures-', '/assets/gmk/ammo/burning/'] },
  { path: '/assets/effects-BKhAiNZ_-r3.js', label: 'Kodla çizilen yıldırım, kamera sarsıntısı ve efekt oynatımı', signatures: ['drawLightningBolt', 'playLightningStrike', 'triggerShake', 'sampleShakeOffset', 'updateRouteMarkers', 'playEffectIfReady'] },
  { path: '/assets/main-eynsI6iZ-r3.js', label: 'Ana oyun paketinin efekt motoru bağlantısı', signatures: ['Effects as', 'effects-BKhAiNZ_-r3.js'] },
  { path: '/assets/game-assets-p-fDtrYF-r3.js', label: 'Kodla üretilen alan ve dalga animasyonları', signatures: ['pulseSpeed', 'ripple.scale', 'winter_rain_warn'] }
];
const requiredKraken = [
  '/atlas/monster-sheets/KrakenBoss.json',
  '/atlas/monster-sheets/KrakenBoss.webp',
  // Kraken tentacle has two supported runtime paths: clip atlas or 23-frame legacy sheet.
];

async function checkJson(file, label = file) {
  if (!(await exists(file))) {
    missing.push('/' + path.relative(site, file).replaceAll(path.sep, '/'));
    add(label, false, 'dosya yok');
    return null;
  }
  try {
    const value = await readJson(file);
    add(label, true, 'JSON okunuyor');
    return value;
  } catch (error) {
    invalid.push('/' + path.relative(site, file).replaceAll(path.sep, '/') + ' — ' + error.message);
    add(label, false, 'geçersiz JSON: ' + error.message);
    return null;
  }
}

async function checkImage(file, label) {
  if (!(await exists(file))) {
    missing.push('/' + path.relative(site, file).replaceAll(path.sep, '/'));
    add(label, false, 'görsel dosyası yok');
    return false;
  }
  const bytes = await fs.readFile(file);
  const ext = path.extname(file).toLowerCase();
  const valid =
    (ext === '.png' && bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) ||
    ((ext === '.jpg' || ext === '.jpeg') && bytes.length >= 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) ||
    (ext === '.gif' && bytes.subarray(0, 6).toString('ascii').startsWith('GIF8')) ||
    (ext === '.webp' && bytes.length >= 12 && bytes.subarray(0, 4).toString('ascii') === 'RIFF' && bytes.subarray(8, 12).toString('ascii') === 'WEBP');
  if (!valid) {
    invalid.push('/' + path.relative(site, file).replaceAll(path.sep, '/') + ' — dosya imzası uzantıyla uyuşmuyor');
    add(label, false, 'dosya biçimi geçersiz');
    return false;
  }
  add(label, true, 'görsel imzası doğrulandı (' + bytes.length + ' bayt)');
  return true;
}

async function checkRuntimeBundle(spec) {
  const file = sourcePath(spec.path);
  if (!(await exists(file))) {
    missing.push(spec.path);
    add(spec.label, false, 'derlenmiş yükleyici dosyası yok');
    return;
  }
  const source = await fs.readFile(file, 'utf8');
  const absent = spec.signatures.filter(signature => !source.includes(signature));
  add(spec.label, absent.length === 0,
    absent.length ? 'eksik kod imzası: ' + absent.join(', ') : 'yükleyici ve animasyon referansları mevcut');
}
for (const spec of runtimeBundles) await checkRuntimeBundle(spec);

const shipRuntime = await fs.readFile(sourcePath('/assets/captured-ship-assets-L7mZEfzV-r3.js'), 'utf8').catch(() => '');
const mapRuntime = await fs.readFile(sourcePath('/assets/map-scene-DBS7AyKl-r3.js'), 'utf8').catch(() => '');
const mainRuntime = await fs.readFile(sourcePath('/assets/main-eynsI6iZ-r3.js'), 'utf8').catch(() => '');
const proceduralShipsReady = shipRuntime.includes('function he(') && shipRuntime.includes('data:image/svg+xml') && shipRuntime.includes('views=[-45,0,45,180]');
const proceduralShipAnimationReady = shipRuntime.includes('async function Sf(') && shipRuntime.includes('directions.push(frames)') && mainRuntime.includes('shipSprite=typeof R.sprite==="string"&&R.sprite.startsWith("ship_")') && mainRuntime.includes('fallback=anim.clips?.frames??anim.directions?.[0]');
const proceduralCreaturesReady = shipRuntime.includes('async function Rf') && shipRuntime.includes('proceduralFallback:!0') && shipRuntime.includes('new Set(Object.keys(A))') && shipRuntime.includes('return Rf(s)') && shipRuntime.includes('clips:{ranges,frames,anchor:[.5,.62],fpsMin:8,fpsMax:12}');
const proceduralCreatureStatesReady = ['emerge','idle','attack','shoot','dive','die'].every(state => shipRuntime.includes('"' + state + '"')) && shipRuntime.includes('tentacleFrameCount:tentacle?23:void 0');
const proceduralMapsReady = mapRuntime.includes('data:image/svg+xml') && mapRuntime.includes('isl-') && mapRuntime.includes('editorVisuals');
add('Gemi kimlikleri için SVG yön yedeği', proceduralShipsReady, proceduralShipsReady ? 'Gemi kimliğinden kararlı gövde ve 4 yönlü görünüm üretiliyor' : 'Gemi SVG yedek üreticisi bulunamadı');
add('Gemi hareket ve yön animasyonu', proceduralShipAnimationReady, proceduralShipAnimationReady ? 'Gemi başına tembel yüklenen 4 yön × 6 kare Pixi animasyonu; eksik atlaslarda fallback' : 'Gemi animasyon klibi veya yükleyici bağlantısı eksik');
add('20 canavar ve Kraken için animasyonlu SVG yedeği', proceduralCreaturesReady, proceduralCreaturesReady ? 'Canavarlar ve Kraken için Pixi klip kareleri üretiliyor' : 'Canavar/Kraken yedek üreticisi veya klip yapısı bulunamadı');
add('Canavar durum animasyonları ve 23 kare Kraken dokunacı', proceduralCreatureStatesReady, proceduralCreatureStatesReady ? 'emerge/idle/attack/shoot/dive/die klipleri ve 23 karelik dokunaç döngüsü tanımlı' : 'Durum klipleri veya 23 karelik dokunaç yedeği eksik');
add('52 harita için deniz ve ada SVG yedeği', proceduralMapsReady, proceduralMapsReady ? 'Eksik harita/ada/deniz dosyalarında özgün desenli görseller ve harita başına ada yerleşimi üretiliyor' : 'Harita/ada/deniz yedek üreticisi bulunamadı');

// Validate the 2014 optional-artwork map extracted from the real runtime loader.
// This is a path manifest only: it never fabricates missing textures or atlases.
const optionalArtwork = await checkJson(sourcePath('/atlas/optional-artwork-manifest.json'), 'İsteğe bağlı oyun görseli manifesti');
let optionalArtworkCount = 0;
let optionalArtworkBundleCount = 0;
if (optionalArtwork && Array.isArray(optionalArtwork.assets) && Array.isArray(optionalArtwork.bundles)) {
  optionalArtworkCount = optionalArtwork.assets.length;
  const mappedBundles = new Set(optionalArtwork.assets.map(item => item?.bundle).filter(Boolean));
  const malformed = optionalArtwork.assets.filter(item => typeof item?.path !== 'string' || !item.path.startsWith('/') || typeof item?.bundle !== 'string' || !item.bundle.startsWith('/boot/sea-textures-'));
  add('İsteğe bağlı görsel yolu eşlemesi', malformed.length === 0 && optionalArtwork.assetCount === optionalArtworkCount,
    optionalArtworkCount + ' gerçek runtime yolu; ' + malformed.length + ' hatalı kayıt');
  for (const bundle of mappedBundles) {
    if (await exists(sourcePath(bundle))) optionalArtworkBundleCount++;
    else missing.push(bundle);
  }
  add('İsteğe bağlı görsel paketleri', optionalArtworkBundleCount === mappedBundles.size,
    optionalArtworkBundleCount + '/' + mappedBundles.size + ' sea-textures paketi mevcut');
} else {
  add('İsteğe bağlı görsel yolu eşlemesi', false, 'Manifest assets/bundles dizileri okunamadı');
}

for (const ref of requiredJson) await checkJson(sourcePath(ref), ref);
for (const ref of requiredKraken) {
  const file = sourcePath(ref);
  if (/\.json$/i.test(ref)) await checkJson(file, 'Kraken ' + path.basename(ref));
  else await checkImage(file, 'Kraken ' + path.basename(ref));
}

const krakenBossJson = await checkJson(sourcePath('/atlas/monster-sheets/KrakenBoss.json'), 'Kraken gövde animasyon tanımı');
const krakenBossImage = await checkImage(sourcePath('/atlas/monster-sheets/KrakenBoss.webp'), 'Kraken gövde atlas görseli');
if (krakenBossJson) {
  const frameCount = Array.isArray(krakenBossJson.frames) ? krakenBossJson.frames.length : 0;
  add('Kraken gövde kare dizisi', frameCount > 0, frameCount + ' kare');
}
const krakenTentacleJsonFile = sourcePath('/atlas/monster-sheets/KrakenTentacle.json');
const krakenTentacleImageFile = sourcePath('/atlas/monster-sheets/KrakenTentacle.webp');
const tentacleFallbackFile = sourcePath('/atlas/monster-sheets/Tentacle.png');
let clipTentacleReady = false;
if (await exists(krakenTentacleJsonFile) && await exists(krakenTentacleImageFile)) {
  const clipData = await checkJson(krakenTentacleJsonFile, 'Kraken dokunaç clip metaverisi');
  const clipImage = await checkImage(krakenTentacleImageFile, 'Kraken dokunaç clip atlası');
  const frames = Array.isArray(clipData?.frames) ? clipData.frames.length : 0;
  clipTentacleReady = Boolean(clipData && clipImage && frames > 0);
  add('Kraken dokunaç clip kareleri', clipTentacleReady, frames + ' kare');
} else {
  const hasFallback = await exists(tentacleFallbackFile);
  if (hasFallback) {
    const ok = await checkImage(tentacleFallbackFile, 'Kraken 23 kareli Tentacle.png');
    if (ok) {
      const bytes = await fs.readFile(tentacleFallbackFile);
      const width = bytes.readUInt32BE(16);
      const height = bytes.readUInt32BE(20);
      clipTentacleReady = width >= 133 * 7 && height >= 175 * 4;
      add('Kraken 23 kareli dokunaç şeridi', clipTentacleReady,
        width + '×' + height + ' px; beklenen en az 931×700 px');
      if (!clipTentacleReady) invalid.push('/atlas/monster-sheets/Tentacle.png — 23 karelik 7×4 şerit boyutu yetersiz');
    } else add('Kraken dokunaç animasyonu', false, 'fallback görseli geçersiz');
  } else {
    missing.push('/atlas/monster-sheets/KrakenTentacle.json + KrakenTentacle.webp veya /atlas/monster-sheets/Tentacle.png');
    add('Kraken dokunaç animasyonu', false, 'clip atlası ve 23 kareli fallback dosyası yok');
  }
}
add('Kraken gövde ve dokunaç kaynakları', krakenBossJson !== null && krakenBossImage && clipTentacleReady,
  'boss_600 gövde + boss_602 dokunaç');

const animationManifest = await checkJson(sourcePath('/atlas/animation-source-manifest.json'), 'Orijinal animasyon kaynak manifesti');
if (animationManifest) {
  add('Gemi animasyon kaynağı', animationManifest.ships?.pattern === '/assets/har-light/ships/ship_{id}.json' && animationManifest.ships?.animationKeyPattern === 'har_ship_{id}', 'Her gemi için özgün JSON animasyon klibi bekleniyor');
  add('Canavar animasyon kimlikleri', animationManifest.monsters?.ids?.length === 20, (animationManifest.monsters?.ids?.length ?? 0) + ' kimlik (Tiamat + 19 canavar)');
  add('Kraken gövde/dokunaç ayrımı', animationManifest.kraken?.body?.id === 'boss_600' && animationManifest.kraken?.tentacle?.id === 'boss_602' && animationManifest.kraken?.tentacle?.fallbackFrames === 23, 'boss_600 gövde ve boss_602 23 kareli dokunaç');
}
const ships = await checkJson(sourcePath('/ship-unverified.json'), '584 gemi/nesne envanteri');
const shipsIndex = await checkJson(sourcePath('/atlas/ships-index.json'), 'Gemi atlas indeksi');
const shipRegistration = await checkJson(sourcePath('/atlas/ships-registration.json'), 'Gemi atlas kayıtları');

let inventoryCount = 0;
let markedPlayable = 0;
let previewsPresent = 0;
let previewMissing = 0;
let sourceFrames = 0;
if (Array.isArray(ships)) {
  inventoryCount = ships.length;
  for (const item of ships) {
    if (item?.playable === true) markedPlayable++;
    if (Number.isFinite(item?.sourceFrameCount)) sourceFrames += item.sourceFrameCount;
    const preview = typeof item?.preview === 'string' ? item.preview : '';
    if (preview.startsWith('/assets/') && await exists(sourcePath(preview))) previewsPresent++;
    else previewMissing++;
  }
  add('Envanter kayıt sayısı', inventoryCount === 584, inventoryCount + ' kayıt');
  add('Önizleme dosyaları', previewMissing === 0, previewsPresent + '/' + inventoryCount + ' mevcut');
  add('Oynatılabilir olarak işaretli kayıt', markedPlayable === inventoryCount, markedPlayable + '/' + inventoryCount + ' kayıt playable:true');
  add('Kaynak kare sayısı metaverisi', sourceFrames > 0, sourceFrames + ' kare bildirimi; bu sayı tek başına görsel dosyası değildir');
} else {
  add('Envanter kayıt sayısı', false, 'Envanter JSON dizisi değil veya okunamadı');
}

let indexedShips = 0;
const atlasNames = new Set();
if (shipsIndex && typeof shipsIndex === 'object' && !Array.isArray(shipsIndex)) {
  for (const entry of Object.values(shipsIndex)) {
    if (entry && typeof entry.atlas === 'string' && entry.atlas) {
      indexedShips++;
      atlasNames.add(entry.atlas);
    }
  }
  add('Gemi indeksi kayıtları', indexedShips > 0, indexedShips + ' gemi atlas eşlemesi');
} else add('Gemi indeksi kayıtları', false, 'ships-index.json nesne yapısında değil');

if (shipRegistration && typeof shipRegistration === 'object') {
  add('Gemi atlas kayıt JSON yapısı', !Array.isArray(shipRegistration), Object.keys(shipRegistration).length + ' kayıt');
} else add('Gemi atlas kayıt JSON yapısı', false, 'Kayıt dosyası okunamadı');

let atlasJsonCount = 0;
let atlasTextureCount = 0;
for (const atlas of atlasNames) {
  const jsonPath = sourcePath('/atlas/' + atlas + '.json');
  const atlasJson = await checkJson(jsonPath, 'Gemi atlası ' + atlas);
  if (!atlasJson) continue;
  atlasJsonCount++;
  const imageName = atlasJson.meta?.image || (atlas + '.png');
  const imagePath = path.isAbsolute(imageName)
    ? sourcePath(imageName)
    : path.join(path.dirname(jsonPath), imageName);
  if (await checkImage(imagePath, 'Atlas görseli ' + atlas)) atlasTextureCount++;
}
add('Gemi atlas görselleri', atlasNames.size > 0 && atlasTextureCount === atlasNames.size,
  atlasTextureCount + '/' + atlasNames.size + ' atlas görseli mevcut');

const monsterFrames = await checkJson(sourcePath('/atlas/monster-pixijs-frames.json'), 'Canavar kare metaverisi');
const monsterSheetIndex = await checkJson(sourcePath('/atlas/monster-sheets/index.json'), 'Canavar atlas listesi');
let monsterSheetCount = 0;
let monsterImages = 0;
if (monsterFrames?.sheets && typeof monsterFrames.sheets === 'object') {
  monsterSheetCount = Object.keys(monsterFrames.sheets).length;
  for (const sheet of Object.keys(monsterFrames.sheets)) {
    if (await checkImage(sourcePath('/atlas/monster-sheets/' + sheet + '.png'), 'Canavar atlas görseli ' + sheet)) monsterImages++;
  }
  add('Canavar kare atlasları', monsterSheetCount > 0 && monsterImages === monsterSheetCount,
    monsterImages + '/' + monsterSheetCount + ' atlas görseli mevcut');
} else add('Canavar kare atlasları', false, 'sheets sözlüğü bulunamadı');

if (Array.isArray(monsterSheetIndex)) {
  for (const sheet of monsterSheetIndex) {
    if (typeof sheet !== 'string' || !sheet) continue;
    const frameData = monsterFrames?.sheets?.[sheet];
    if (!frameData) warnings.push('Canavar listesinde olup kare metaverisinde bulunmayan atlas: ' + sheet);
  }
  add('Canavar atlas indeksi', monsterSheetIndex.length > 0, monsterSheetIndex.length + ' atlas adı');
} else add('Canavar atlas indeksi', false, 'index.json dizi değil veya okunamadı');

const maps = await checkJson(sourcePath('/map/maps.json'), 'Harita listesi');
const islands = await checkJson(sourcePath('/map/islands.json'), 'Ada listesi');
const polarIslands = await checkJson(sourcePath('/map/maps52/islands.json'), '52. harita adaları');
if (maps) add('Harita tanımları', Object.keys(maps).length > 0 || Array.isArray(maps), 'harita verisi yüklendi');
if (islands) add('Ada tanımları', Object.keys(islands).length > 0 || Array.isArray(islands), 'ada verisi yüklendi');
if (polarIslands) add('52. harita ada tanımları', Object.keys(polarIslands).length > 0 || Array.isArray(polarIslands), 'ada verisi yüklendi');
await checkImage(sourcePath('/map/water-0.webp'), 'Deniz dokusu water-0');
await checkImage(sourcePath('/map/water-polar.webp'), 'Deniz dokusu water-polar');

const uniqueMissing = [...new Set(missing)];
const uniqueInvalid = [...new Set(invalid)];
const passed = checks.filter(item => item.ok).length;
const report = [
  'AN OLD LONGING 2014 — GERÇEK OYUN VARLIĞI VE ANİMASYON DENETİMİ',
  'Bu denetim, oyun kodunun gerçekten kullandığı atlas ve harita yollarını kontrol eder.',
  'Özgün atlas bulunmadığında, kod içindeki deterministik ve animasyonlu SVG yedekleri oynatılabilir görsel sağlar.',
  'Bir kare sayısı veya animasyon tanımı, kaynak görsel dosyalarının mevcut olduğunu kanıtlamaz.',
  '',
  'Kontroller: ' + passed + '/' + checks.length + ' başarılı',
  'Envanter: ' + inventoryCount,
  'playable:true olarak işaretli: ' + markedPlayable,
  'Mevcut önizleme: ' + previewsPresent + '/' + inventoryCount,
  'Kaynak kare metaverisi toplamı: ' + sourceFrames,
  'Gemi atlas eşlemesi: ' + indexedShips,
  'Gemi atlas JSON: ' + atlasJsonCount + '/' + atlasNames.size,
  'Gemi atlas görseli: ' + atlasTextureCount + '/' + atlasNames.size,
  'Canavar atlas metaverisi: ' + monsterSheetCount,
  'Canavar atlas görseli: ' + monsterImages + '/' + monsterSheetCount,
  'Eksik yol: ' + uniqueMissing.length,
  'Bozuk dosya: ' + uniqueInvalid.length,
  '',
  ...checks.map(item => (item.ok ? '[OK] ' : '[EKSİK/DOĞRULANMADI] ') + item.name + (item.detail ? ' — ' + item.detail : '')),
  '',
  'Eksik dosyalar:',
  ...(uniqueMissing.length ? uniqueMissing.map(item => '- ' + item) : ['- Yok']),
  '',
  'Bozuk dosyalar:',
  ...(uniqueInvalid.length ? uniqueInvalid.map(item => '- ' + item) : ['- Yok']),
  '',
  'Ek uyarılar:',
  ...(warnings.length ? warnings.map(item => '- ' + item) : ['- Yok']),
  '',
  'Kraken özel gereksinimi: boss_600 için KrakenBoss.json + KrakenBoss.webp; boss_602 için KrakenTentacle clip atlası veya 133×175 piksellik karelerden oluşan en az 7×4 Tentacle.png şeridi gerekir.',
  'Özgün 2014 atlasları mevcut değilse, açıkça yedek olarak işaretlenmiş kod üretimi kullanılır; sahte özgün atlas veya uydurma kare metaverisi oluşturulmaz.'
].join('\n') + '\n';

console.log(report);
console.log('Strict fallback gate:', JSON.stringify({strict, inventoryCount, invalidCount: uniqueInvalid.length, proceduralShipsReady, proceduralShipAnimationReady, proceduralCreaturesReady, proceduralCreatureStatesReady, proceduralMapsReady}));
if (await exists(dist)) await fs.writeFile(path.join(dist, 'GAME-PLAYABILITY-REPORT.txt'), report);
if (strict && (uniqueInvalid.length || inventoryCount !== 584 || !proceduralShipsReady || !proceduralShipAnimationReady || !proceduralCreaturesReady || !proceduralCreatureStatesReady || !proceduralMapsReady)) {
  console.error('STRICT GAME ASSET GATE FAILED: gerçek oyun kaynakları eksik veya doğrulanmamış.');
  process.exitCode = 1;
}

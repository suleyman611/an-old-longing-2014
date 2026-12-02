import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'Vercel-Site');
const dist = path.join(root, 'dist');
const readJson = async file => JSON.parse(await fs.readFile(file, 'utf8'));
const exists = async file => { try { await fs.access(file); return true; } catch { return false; } };
const missing = [];
const unplayable = [];
const missingPreviews = [];
const checks = [];
const add = (name, ok, detail='') => checks.push({name, ok, detail});

const manifestPath = path.join(site, 'ship-unverified.json');
let ships = [];
if (await exists(manifestPath)) {
  try {
    ships = await readJson(manifestPath);
    add('Gemi/varlık envanteri', Array.isArray(ships) && ships.length > 0, Array.isArray(ships) ? ships.length+' kayıt' : 'JSON dizi değil');
    add('Gemi/varlık önizleme görselleri', missingPreviews.length === 0, (ships.length-missingPreviews.length)+'/'+ships.length+' görsel mevcut');
  } catch (error) {
    add('Gemi/varlık envanteri', false, 'Geçersiz JSON: '+error.message);
    missing.push('/ship-unverified.json :: geçersiz JSON');
  }
} else {
  add('Gemi/varlık envanteri', false, 'Vercel-Site/ship-unverified.json yok');
  missing.push('/ship-unverified.json');
}

let descriptorCount = 0;
let explicitlyPlayable = 0;
let validPlayable = 0;
for (const item of ships) {
  const preview = typeof item?.preview === 'string' ? item.preview : '';
  if (!preview.startsWith('/assets/')) {
    missingPreviews.push(String(item?.sprite ?? '(sprite kimliği yok)')+' — geçerli preview yolu yok');
  } else if (!(await exists(path.join(site, preview.replace(/^\\/+/,''))))) {
    missingPreviews.push(String(item?.sprite ?? '(sprite kimliği yok)')+' — '+preview);
    missing.push(preview);
  }
  const id = item?.sprite;
  if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]+$/.test(id)) {
    unplayable.push(String(id ?? '(sprite kimliği yok)')+' — güvenli/geçerli sprite kimliği yok');
    continue;
  }
  if (item.playable !== true) {
    unplayable.push(id+' — envanter kaydı playable:true olarak doğrulanmamış');
    continue;
  }
  explicitlyPlayable++;
  const sheetPath = path.join(site, 'assets', 'har-light', 'ships', 'ship_'+id+'.json');
  if (!(await exists(sheetPath))) {
    missing.push('/assets/har-light/ships/ship_'+id+'.json');
    unplayable.push(id+' — animasyon JSON dosyası eksik');
    continue;
  }
  try {
    const sheet = await readJson(sheetPath);
    const animation = sheet.animations?.['har_ship_'+id];
    if (!Array.isArray(animation) || animation.length === 0) {
      missing.push('/assets/har-light/ships/ship_'+id+'.json :: animations.har_ship_'+id);
      unplayable.push(id+' — beklenen animasyon dizisi yok');
      continue;
    }
    descriptorCount++;
    // A descriptor alone is not proof that the referenced textures, directions,
    // frame sequence and runtime behavior work. Keep this as a separate count.
    validPlayable++;
  } catch (error) {
    missing.push('/assets/har-light/ships/ship_'+id+'.json :: geçersiz JSON ('+error.message+')');
    unplayable.push(id+' — JSON okunamadı');
  }
}
add('Oynatılabilir olarak işaretlenmiş envanter kaydı', explicitlyPlayable === ships.length, explicitlyPlayable+'/'+ships.length+' kayıt playable:true');
add('Gemi animasyon JSON tanımı', descriptorCount === ships.length && ships.length > 0, descriptorCount+'/'+ships.length+' beklenen JSON animasyon tanımı doğrulandı');
add('Gerçek oynatılabilirlik kanıtı', false, 'JSON varlığı tek başına kare görsellerini, yönleri ve oyun içi animasyonu kanıtlamaz; görsel/runtime testi ayrıca gerekir');

const critical = [
  '/map/maps.json',
  '/map/islands.json',
  '/map/maps52/islands.json',
  '/atlas/fx-index.json',
  '/atlas/ammo-index.json',
  '/atlas/monster-pixijs-frames.json'
];
for (const ref of critical) {
  const ok = await exists(path.join(site, ref.replace(/^\//, '')));
  add(ref, ok, ok ? 'mevcut' : 'eksik');
  if (!ok) missing.push(ref);
}

let monsterCount = 0;
const monsterMetaPath = path.join(site, 'atlas', 'monster-pixijs-frames.json');
if (await exists(monsterMetaPath)) {
  try {
    const meta = await readJson(monsterMetaPath);
    const names = Object.keys(meta.sheets || {});
    for (const name of names) {
      const image = path.join(site, 'atlas', 'monster-sheets', name+'.png');
      const ok = await exists(image);
      if (ok) monsterCount++;
      else missing.push('/atlas/monster-sheets/'+name+'.png');
    }
    add('Canavar atlas görselleri', names.length > 0 && monsterCount === names.length, monsterCount+'/'+names.length+' atlas görseli mevcut');
  } catch (error) {
    add('Canavar atlas metaverisi', false, error.message);
    missing.push('/atlas/monster-pixijs-frames.json :: geçersiz JSON');
  }
} else {
  add('Canavar atlas görselleri', false, 'Kare metaverisi eksik');
}

for (const name of ['KrakenBoss.json','KrakenBoss.webp','KrakenTentacle.json','KrakenTentacle.webp','Tentacle.png']) {
  const ok = await exists(path.join(site, 'atlas', 'monster-sheets', name));
  add('Kraken '+name, ok, ok ? 'mevcut' : 'eksik');
  if (!ok) missing.push('/atlas/monster-sheets/'+name);
}

const uniqueMissing = [...new Set(missing)];
const lines = [
  'AN OLD LONGING 2014 — OYNATILABİLİRLİK KONTROLÜ',
  'Envanter kaydı, JSON tanımı ve gerçek oynatılabilirlik birbirinden ayrı değerlendirilir.',
  'Bir JSON dosyasının bulunması, sprite karelerinin/yönlerinin veya oyun içi animasyonun çalıştığını kanıtlamaz.',
  'Eksik öğeler oynatılabilir olarak işaretlenmez; sahte kare veya boş atlas üretilmez.',
  '',
  ...checks.map(c => (c.ok ? '[OK] ' : '[EKSİK/DOĞRULANMADI] ')+c.name+(c.detail ? ' — '+c.detail : '')),
  '',
  'Envanter kaydı: '+ships.length,
  'playable:true olarak işaretlenmiş: '+explicitlyPlayable,
  'JSON animasyon tanımı doğrulanan: '+descriptorCount,
  'Gerçek oynatılabilirliği kanıtlanan: 0 (otomatik dosya kontrolü bunu tek başına kanıtlayamaz)',
  'Oynatılabilir olmadığı/doğrulanmadığı için listelenen kayıt: '+unplayable.length,
  'Eksik gemi/nesne önizleme görseli: '+missingPreviews.length,
  'Eksik/bozuk kaynak yolu: '+uniqueMissing.length,
  '',
  'Eksik gemi/nesne önizleme görselleri (ilk 100):',
  ...(missingPreviews.length ? missingPreviews.slice(0,100).map(x => '- '+x) : ['- Yok']),
  '',
  'Oynatılabilirliği doğrulanmayan ilk 100 kayıt:',
  ...(unplayable.length ? unplayable.slice(0,100).map(x => '- '+x) : ['- Yok']),
  '',
  'Eksik veya bozuk yollar:',
  ...(uniqueMissing.length ? uniqueMissing.map(x => '- '+x) : ['- Yok']),
  '',
  'Not: Gerçek oynatılabilirlik için kaynak kareler, yönler, animasyon sırası, runtime yüklemesi ve oyun içi görsel test gerekir.'
];
const report = lines.join('\n')+'\n';
console.log(report);
if (await exists(dist)) await fs.writeFile(path.join(dist, 'GAME-PLAYABILITY-REPORT.txt'), report);
if (process.argv.includes('--strict') && (uniqueMissing.length > 0 || unplayable.length > 0 || ships.length === 0)) {
  console.error('STRICT GAME ASSET GATE FAILED: eksik veya doğrulanmamış oyun varlıkları var.');
  process.exitCode = 1;
}

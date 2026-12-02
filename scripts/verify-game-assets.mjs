import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'Vercel-Site');
const dist = path.join(root, 'dist');
const readJson = async file => JSON.parse(await fs.readFile(file, 'utf8'));
const exists = async file => { try { await fs.access(file); return true; } catch { return false; } };
const missing = [];
const checks = [];
const add = (name, ok, detail='') => checks.push({name, ok, detail});

const manifestPath = path.join(site, 'ship-unverified.json');
let ships = [];
if (await exists(manifestPath)) {
  ships = await readJson(manifestPath);
  add('Gemi envanteri', Array.isArray(ships) && ships.length > 0, Array.isArray(ships) ? ships.length+' kayıt' : 'JSON dizi değil');
} else {
  add('Gemi envanteri', false, 'Vercel-Site/ship-unverified.json yok');
}

let playable = 0;
let shipSheets = 0;
for (const item of ships) {
  const id = item.sprite;
  if (!id) continue;
  const sheetPath = path.join(site, 'assets', 'har-light', 'ships', 'ship_'+id+'.json');
  if (!(await exists(sheetPath))) { missing.push('/assets/har-light/ships/ship_'+id+'.json'); continue; }
  try {
    const sheet = await readJson(sheetPath);
    const animation = sheet.animations?.['har_ship_'+id];
    if (!Array.isArray(animation) || animation.length === 0) {
      missing.push('/assets/har-light/ships/ship_'+id+'.json :: animations.har_ship_'+id);
      continue;
    }
    shipSheets++;
    playable++;
  } catch (error) {
    missing.push('/assets/har-light/ships/ship_'+id+'.json :: geçersiz JSON ('+error.message+')');
  }
}
add('Gerçek gemi animasyon atlasları', shipSheets === ships.length, shipSheets+'/'+ships.length+' gemi JSON atlası ve animasyon dizisi doğrulandı');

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
  }
} else {
  add('Canavar atlas görselleri', false, 'Kare metaverisi eksik');
}

for (const name of ['KrakenBoss.json','KrakenBoss.webp','KrakenTentacle.json','KrakenTentacle.webp','Tentacle.png']) {
  const ok = await exists(path.join(site, 'atlas', 'monster-sheets', name));
  add('Kraken '+name, ok, ok ? 'mevcut' : 'eksik');
  if (!ok) missing.push('/atlas/monster-sheets/'+name);
}

const lines = [
  'AN OLD LONGING 2014 — OYNATILABİLİRLİK KONTROLÜ',
  'Bu rapor kaynak dosyaların gerçekten varlığını ve beklenen yapısını doğrular.',
  'Eksik öğeler oynatılabilir olarak işaretlenmez; sahte kare veya boş atlas üretilmez.',
  '',
  ...checks.map(c => (c.ok ? '[OK] ' : '[EKSİK] ')+c.name+(c.detail ? ' — '+c.detail : '')),
  '',
  'Gemi envanteri: '+ships.length,
  'Gerçek gemi animasyon atlası doğrulanan: '+playable,
  'Eksik/bozuk kaynak yolu: '+missing.length,
  '',
  'Eksik veya bozuk yollar:',
  ...(missing.length ? [...new Set(missing)].map(x => '- '+x) : ['- Yok']),
  '',
  'Not: JSON atlasının varlığı tek başına oyunda oynatılabilirliği kanıtlamaz; tüm kare görselleri, yönler ve runtime bağlantıları ayrıca doğrulanmalıdır.'
];
const report = lines.join('\n')+'\n';
console.log(report);
if (await exists(dist)) await fs.writeFile(path.join(dist, 'GAME-PLAYABILITY-REPORT.txt'), report);
if (process.argv.includes('--strict') && missing.length) process.exitCode = 1;

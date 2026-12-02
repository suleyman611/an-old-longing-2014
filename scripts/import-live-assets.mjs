import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'Vercel-Site');
const bootstrap = path.join(root, 'Windows-Client', 'bootstrap', 'app');
const sourceBase = (process.env.LEGACY_ASSET_BASE || 'https://searetro.com').replace(/\/+$/, '');
const overwrite = process.argv.includes('--overwrite');
const manifest = JSON.parse(await fs.readFile(path.join(root, 'scripts', 'legacy-asset-paths.json'), 'utf8'));
const allowedRoots = ['/assets/', '/ui/', '/map/', '/atlas/', '/boot/'];
const imageExtensions = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg']);
const dataExtensions = new Set(['.json']);
const queue = new Set(manifest);
const queued = new Set(manifest);
const downloaded = [];
const skipped = [];
const failures = [];
const discoveredFromData = [];
const corePaths = [
  '/atlas/ships-index.json', '/atlas/ships-registration.json', '/atlas/monster-index.json',
  '/atlas/fx-index.json', '/atlas/ammo-index.json', '/atlas/monster-pixijs-frames.json',
  '/atlas/monster-sheets/index.json', '/atlas/monster-sheets/KrakenBoss.json',
  '/atlas/monster-sheets/KrakenBoss.webp', '/atlas/monster-sheets/KrakenTentacle.json',
  '/atlas/monster-sheets/KrakenTentacle.webp', '/atlas/monster-sheets/Tentacle.png',
  '/map/maps.json', '/map/islands.json', '/map/maps52/islands.json',
  '/map/water-0.webp', '/map/water-polar.webp'
];
for (const p of corePaths) { if (!queued.has(p)) { queued.add(p); queue.add(p); } }

function safePath(value) {
  if (typeof value !== 'string' || !value.startsWith('/') || value.includes('\\') || value.includes('\0')) return false;
  if (value.split('/').some(part => part === '..' || part === '.')) return false;
  return allowedRoots.some(prefix => value.startsWith(prefix));
}
function addPath(value, baseFile) {
  if (typeof value !== 'string' || !value.trim()) return;
  let candidate = value.trim().split(/[?#]/)[0];
  if (/^https?:\/\//i.test(candidate)) {
    try {
      const u = new URL(candidate);
      if (u.hostname !== new URL(sourceBase).hostname) return;
      candidate = u.pathname;
    } catch { return; }
  } else if (!candidate.startsWith('/')) {
    if (!baseFile) return;
    candidate = path.posix.join(path.posix.dirname(baseFile), candidate);
    if (!candidate.startsWith('/')) candidate = '/' + candidate;
  }
  if (!safePath(candidate)) return;
  const ext = path.posix.extname(candidate).toLowerCase();
  if (!imageExtensions.has(ext) && !dataExtensions.has(ext)) return;
  if (!queued.has(candidate)) {
    queued.add(candidate);
    queue.add(candidate);
    discoveredFromData.push(candidate);
  }
}
function scanJson(value, baseFile) {
  if (Array.isArray(value)) {
    for (const item of value) scanJson(item, baseFile);
  } else if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) {
      if (typeof item === 'string' && /(?:image|sheet|texture|sprite|atlas|file|url|src|path)/i.test(key)) addPath(item, baseFile);
      scanJson(item, baseFile);
    }
  } else if (typeof value === 'string') {
    if (/^\/(?:assets|ui|map|atlas|boot)\//.test(value)) addPath(value, baseFile);
  }
}
function validateBytes(filePath, bytes) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.png') return bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  if (ext === '.jpg' || ext === '.jpeg') return bytes.length >= 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  if (ext === '.gif') return bytes.subarray(0, 6).toString('ascii').startsWith('GIF8');
  if (ext === '.webp') return bytes.length >= 12 && bytes.subarray(0, 4).toString('ascii') === 'RIFF' && bytes.subarray(8, 12).toString('ascii') === 'WEBP';
  if (ext === '.svg') return /<svg[\s>]/i.test(bytes.toString('utf8', 0, Math.min(bytes.length, 4096)));
  if (ext === '.json') { try { JSON.parse(bytes.toString('utf8')); return true; } catch { return false; } }
  return false;
}
async function existingValid(file) {
  try {
    const st = await fs.stat(file);
    return st.isFile() && st.size > 0;
  } catch { return false; }
}
async function downloadOne(assetPath) {
  const target = path.join(site, assetPath.slice(1));
  if (!overwrite && await existingValid(target)) { skipped.push(assetPath); return; }
  try {
    const response = await fetch(sourceBase + assetPath, {
      redirect: 'follow',
      headers: { 'User-Agent': 'AnOldLonging2014-Asset-Recovery/1.0', 'Accept': 'image/*,application/json,*/*' },
      signal: AbortSignal.timeout(30000)
    });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const finalUrl = new URL(response.url);
    if (finalUrl.protocol !== 'https:' || finalUrl.hostname !== new URL(sourceBase).hostname) {
      throw new Error('Beklenmeyen yönlendirme alan adı: ' + finalUrl.hostname);
    }
    const bytes = Buffer.from(await response.arrayBuffer());
    if (!bytes.length || bytes.length > 50 * 1024 * 1024) throw new Error('Dosya boyutu geçersiz: ' + bytes.length);
    if (!validateBytes(assetPath, bytes)) throw new Error('Dosya imzası/JSON içeriği doğrulanamadı');
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, bytes);
    const mirror = path.join(bootstrap, assetPath.slice(1));
    await fs.mkdir(path.dirname(mirror), { recursive: true });
    await fs.writeFile(mirror, bytes);
    downloaded.push({ path: assetPath, bytes: bytes.length });
    if (path.extname(assetPath).toLowerCase() === '.json') {
      try {
        const data = JSON.parse(bytes.toString('utf8'));
        scanJson(data, assetPath);
        if (assetPath === '/atlas/ships-index.json' && data && typeof data === 'object') {
          for (const entry of Object.values(data)) if (entry?.atlas) addPath('/atlas/' + entry.atlas + '.json');
        }
        if (assetPath === '/atlas/monster-sheets/index.json') {
          const values = Array.isArray(data) ? data : Object.keys(data || {});
          for (const name of values) if (typeof name === 'string') addPath('/atlas/monster-sheets/' + name + '.json');
        }
        if (assetPath === '/map/maps.json' && data && typeof data === 'object') {
          for (const key of Object.keys(data)) if (/^[a-zA-Z0-9_-]+$/.test(key)) addPath('/map/' + key + '.json');
        }
        if (assetPath === '/atlas/monster-pixijs-frames.json' && data?.sheets) {
          for (const name of Object.keys(data.sheets)) {
            addPath('/atlas/monster-sheets/' + name + '.png');
            addPath('/atlas/monster-sheets/' + name + '.webp');
            addPath('/atlas/monster-sheets/' + name + '.json');
          }
        }
      } catch (error) {
        failures.push({ path: assetPath, error: 'JSON ayrıştırma: ' + error.message });
      }
    }
  } catch (error) {
    failures.push({ path: assetPath, error: error.message });
  }
}

const effectBundleDir = path.join(site, 'assets');
try {
  for (const name of await fs.readdir(effectBundleDir)) {
    if (!name.startsWith('optional-effect-assets-') || !name.endsWith('.js')) continue;
    const source = await fs.readFile(path.join(effectBundleDir, name), 'utf8');
    for (const match of source.matchAll(/\/boot\/sea-textures-[a-f0-9]+\.json/g)) addPath(match[0]);
  }
} catch {}
try {
  const ships = JSON.parse(await fs.readFile(path.join(site, 'ship-unverified.json'), 'utf8'));
  for (const item of ships) {
    if (item?.preview) addPath(item.preview);
    const match = String(item?.sprite || '').match(/^ship_(\d+)$/);
    if (match) addPath('/assets/har-light/ships/ship_' + match[1] + '.json');
  }
} catch {}

const concurrency = 8;
while (queue.size) {
  const batch = [...queue].slice(0, concurrency);
  for (const p of batch) queue.delete(p);
  await Promise.all(batch.map(downloadOne));
}
const report = {
  sourceBase,
  auditedStaticPaths: manifest.length,
  totalQueued: queued.size,
  downloadedCount: downloaded.length,
  skippedExistingCount: skipped.length,
  failedCount: failures.length,
  downloadedBytes: downloaded.reduce((sum, item) => sum + item.bytes, 0),
  dynamicPathsDiscovered: discoveredFromData.length,
  coreMissing: corePaths.filter(p => failures.some(f => f.path === p)),
  downloaded,
  failures
};
const reportDir = path.join(root, 'reports');
await fs.mkdir(reportDir, { recursive: true });
await fs.writeFile(path.join(reportDir, 'legacy-asset-import-report.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({
  sourceBase, auditedStaticPaths: manifest.length, totalQueued: queued.size,
  downloadedCount: report.downloadedCount, skippedExistingCount: report.skippedExistingCount,
  failedCount: report.failedCount, downloadedMB: (report.downloadedBytes / 1024 / 1024).toFixed(2),
  dynamicPathsDiscovered: report.dynamicPathsDiscovered, coreMissing: report.coreMissing
}, null, 2));
if (!downloaded.length && failures.length) process.exitCode = 1;

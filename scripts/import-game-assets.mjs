import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const sourceArg = args.find((value, index) => args[index - 1] === '--source');
const overwrite = args.includes('--overwrite');
if (!sourceArg) {
  console.error('Kullanım: npm run import:game-assets -- --source <çıkarılmış-kaynak-klasörü> [--overwrite]');
  process.exit(2);
}
const sourceRoot = path.resolve(sourceArg);
const targets = [
  path.join(repoRoot, 'Vercel-Site'),
  path.join(repoRoot, 'Windows-Client', 'bootstrap', 'app')
];
const roots = ['assets', 'ui', 'map', 'atlas'];
const exists = async file => { try { await fs.access(file); return true; } catch { return false; } };
const stat = async file => { try { return await fs.stat(file); } catch { return null; } };
const sourceCandidates = [sourceRoot, path.join(sourceRoot, 'Vercel-Site'), path.join(sourceRoot, 'release', 'Vercel-Site')];
let actualSource = null;
for (const candidate of sourceCandidates) {
  const present = [];
  for (const root of roots) if (await exists(path.join(candidate, root))) present.push(root);
  if (present.length) { actualSource = candidate; break; }
}
if (!actualSource) {
  throw new Error('Kaynak klasöründe assets/, ui/, map/ veya atlas/ bulunamadı. Arşivi açıp bu klasörleri içeren dizini --source olarak ver.');
}
const imageSignatures = {
  png: bytes => bytes.length >= 8 && bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])),
  jpg: bytes => bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff,
  jpeg: bytes => bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff,
  gif: bytes => bytes.subarray(0,6).toString('ascii').startsWith('GIF8'),
  webp: bytes => bytes.length >= 12 && bytes.subarray(0,4).toString('ascii') === 'RIFF' && bytes.subarray(8,12).toString('ascii') === 'WEBP'
};
const totals = { discovered: 0, copied: 0, skipped: 0, invalid: 0, bytes: 0 };
const invalid = [];
async function walk(dir, relativeRoot) {
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const rel = path.join(relativeRoot, entry.name);
    if (entry.isSymbolicLink()) { invalid.push(rel+' — sembolik bağlantı reddedildi'); totals.invalid++; continue; }
    if (entry.isDirectory()) { await walk(full, rel); continue; }
    if (!entry.isFile()) continue;
    totals.discovered++;
    const info = await stat(full);
    if (!info || info.size === 0) { invalid.push(rel+' — boş veya okunamayan dosya'); totals.invalid++; continue; }
    const ext = path.extname(entry.name).slice(1).toLowerCase();
    if (imageSignatures[ext]) {
      const handle = await fs.open(full, 'r');
      const header = Buffer.alloc(16);
      await handle.read(header, 0, 16, 0);
      await handle.close();
      if (!imageSignatures[ext](header)) { invalid.push(rel+' — dosya uzantısı ile gerçek görsel biçimi uyuşmuyor'); totals.invalid++; continue; }
    }
    if (ext === 'json') {
      try { JSON.parse(await fs.readFile(full, 'utf8')); }
      catch { invalid.push(rel+' — geçersiz JSON'); totals.invalid++; continue; }
    }
    for (const target of targets) {
      const destination = path.join(target, rel);
      const resolved = path.resolve(destination);
      if (!resolved.startsWith(path.resolve(target) + path.sep)) throw new Error('Güvensiz dosya yolu: '+rel);
      if (await exists(destination) && !overwrite) { totals.skipped++; continue; }
      await fs.mkdir(path.dirname(destination), { recursive: true });
      await fs.copyFile(full, destination);
      totals.copied++;
      totals.bytes += info.size;
    }
  }
}
for (const root of roots) {
  const folder = path.join(actualSource, root);
  if (await exists(folder)) await walk(folder, root);
}
console.log('Oyun varlığı içe aktarma raporu');
console.log('Kaynak: '+actualSource);
console.log('Bulunan dosya: '+totals.discovered);
console.log('Kopyalama işlemi: '+totals.copied);
console.log('Mevcut olduğu için atlanan kopya: '+totals.skipped);
console.log('Bozuk/boş dosya: '+totals.invalid);
console.log('Kopyalanan toplam MB: '+(totals.bytes/1024/1024).toFixed(2));
console.log('Hedefler: Vercel-Site ve Windows-Client/bootstrap/app');
if (invalid.length) console.log('Reddedilen dosyalar:\n'+invalid.join('\n'));
if (!totals.discovered) throw new Error('Kaynak paketinde aktarılabilir dosya bulunamadı.');
if (totals.invalid) process.exitCode = 1;

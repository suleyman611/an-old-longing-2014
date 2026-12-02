import { access, cp, mkdir, rm, readdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';

const root = process.cwd();
const out = resolve(root, 'dist');

// Kökteki dil klasörleri ve ek klasörler (kök > Vercel-Site önceliklidir).
const LANGS = ['tr', 'en', 'de', 'fr', 'es', 'pt', 'ru'];
const EXTRA = ['legal', 'seo'];

async function exists(path) {
  try { await access(path); return true; }
  catch { return false; }
}
async function isNonEmptyDir(path) {
  try { return (await readdir(path)).length > 0; }
  catch { return false; }
}

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

// 1) Statik dosyalar ve Türkçe ana sayfa.
const siteDir = resolve(root, 'Vercel-Site');
if (await exists(join(siteDir, 'index.html'))) {
  await cp(siteDir, out, { recursive: true });
} else if (await exists(join(root, 'index.html'))) {
  await cp(root, out, {
    recursive: true,
    filter: (source) => {
      const rel = source.slice(root.length + 1).replaceAll('\\', '/');
      return rel !== 'dist' && !rel.startsWith('dist/') && rel !== 'node_modules' && !rel.startsWith('node_modules/') && rel !== '.git' && !rel.startsWith('.git/');
    }
  });
} else {
  throw new Error('Ana sayfa bulunamadı: Vercel-Site/index.html veya kök index.html gerekli.');
}

// NOT: "/" oyunun kendisidir; tr/index.html ona DOKUNMAZ, yalnızca /tr/ olarak yayınlanır.

// 2) Dil sayfaları: kökteki klasör Vercel-Site içindekinin ÜZERİNE yazar.
const langSources = [root, resolve(root, 'New-Site'), resolve(root, 'site'), resolve(root, 'public')];
const missing = [];
for (const lang of LANGS) {
  let found = false;
  for (const base of langSources) {
    const dir = join(base, lang);
    if (await exists(join(dir, 'index.html'))) {
      await rm(join(out, lang), { recursive: true, force: true });
      await cp(dir, join(out, lang), { recursive: true });
      console.log(`Dil sayfası eklendi: ${lang} (kaynak: ${dir})`);
      found = true;
      break;
    }
  }
  if (!found && await exists(join(out, lang, 'index.html'))) {
    console.log(`Dil sayfası Vercel-Site içinden kullanıldı: ${lang}`);
    found = true;
  }
  if (!found) missing.push(lang);
}
if (missing.length) {
  throw new Error(`Derleme hatası: şu dil sayfaları bulunamadı: ${missing.join(', ')}`);
}

// 3) legal ve seo klasörleri.
for (const name of EXTRA) {
  const dir = join(root, name);
  if (await isNonEmptyDir(dir)) {
    await cp(dir, join(out, name), { recursive: true });
    console.log(`Klasör eklendi: ${name}`);
  } else if (!(await exists(join(out, name)))) {
    console.warn(`UYARI: ${name} klasörü bulunamadı veya boş.`);
  }
}

// 4) Hesap portalı.
const accountDir = resolve(root, 'account');
if (await exists(join(accountDir, 'index.html'))) {
  await cp(accountDir, join(out, 'account'), { recursive: true });
} else {
  console.warn('UYARI: account/index.html bulunamadı; hesap portalı yayın çıktısına eklenmedi.');
}

if (!(await exists(join(out, 'index.html')))) {
  throw new Error('Derleme hatası: dist/index.html oluşturulamadı.');
}
if (await exists(join(accountDir, 'index.html')) && !(await exists(join(out, 'account', 'index.html')))) {
  throw new Error('Derleme hatası: dist/account/index.html oluşturulamadı.');
}

console.log('Build complete.');
console.log('Homepage: dist/index.html');
console.log(`Languages: ${LANGS.map((l) => `/${l}/`).join(' ')}`);
console.log(`Account portal: ${(await exists(join(out, 'account', 'index.html'))) ? 'dist/account/index.html' : 'not included'}`);

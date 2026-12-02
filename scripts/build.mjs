import { access, cp, mkdir, rm } from 'node:fs/promises';
import { resolve, join } from 'node:path';

const root = process.cwd();
const out = resolve(root, 'dist');

// Dil klasörleri (Türkçe ana sayfa kökte olduğu için "tr" ayrı klasör değildir).
const LANGS = ['en', 'de', 'fr', 'es', 'pt', 'ru'];

async function exists(path) {
  try { await access(path); return true; }
  catch { return false; }
}

// Start from a clean static output directory.
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

// 1) Ana sayfa (Türkçe) ve statik dosyalar.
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

// 2) Dil sayfaları: Vercel-Site içinde yoksa başka olası konumlardan tamamla.
//    (Yalnızca dist/<dil>/index.html eksikse kopyalanır; Türkçe ana sayfanın üzerine yazılmaz.)
const langSources = [siteDir, root, resolve(root, 'New-Site'), resolve(root, 'site'), resolve(root, 'public')];
const missing = [];
for (const lang of LANGS) {
  if (await exists(join(out, lang, 'index.html'))) continue;
  let found = false;
  for (const base of langSources) {
    const dir = join(base, lang);
    if (await exists(join(dir, 'index.html'))) {
      await cp(dir, join(out, lang), { recursive: true });
      console.log(`Dil sayfası eklendi: ${lang} (kaynak: ${dir})`);
      found = true;
      break;
    }
  }
  if (!found) missing.push(lang);
}
if (missing.length) {
  throw new Error(`Derleme hatası: şu dil sayfaları bulunamadı: ${missing.join(', ')} (beklenen: <klasör>/<dil>/index.html)`);
}

// 3) Hesap portalı.
const accountDir = resolve(root, 'account');
if (await exists(join(accountDir, 'index.html'))) {
  await cp(accountDir, join(out, 'account'), { recursive: true });
} else {
  console.warn('UYARI: account/index.html bulunamadı; hesap portalı yayın çıktısına eklenmedi.');
}

// Never silently deploy a 404-only output.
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

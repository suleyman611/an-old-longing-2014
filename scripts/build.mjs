import { access, cp, mkdir, rm } from 'node:fs/promises';
import { resolve, join } from 'node:path';

const root = process.cwd();
const out = resolve(root, 'dist');

async function exists(path) {
  try { await access(path); return true; }
  catch { return false; }
}

// Start from a clean static output directory.
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

// The supplied project stores its published homepage and static assets here.
const siteDir = resolve(root, 'Vercel-Site');
if (await exists(join(siteDir, 'index.html'))) {
  await cp(siteDir, out, { recursive: true });
} else if (await exists(join(root, 'index.html'))) {
  // Also support repositories where the static site is already at the root.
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

// Keep account registration, confirmation and password-reset pages together.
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
console.log(`Account portal: ${(await exists(join(out, 'account', 'index.html'))) ? 'dist/account/index.html' : 'not included'}`);

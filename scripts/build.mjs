import { cp, mkdir, rm, access } from 'node:fs/promises';
import { resolve, join } from 'node:path';

const root = process.cwd();
const out = resolve(root, 'dist');
const exists = async path => { try { await access(path); return true; } catch { return false; } };

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

const site = resolve(root, 'Vercel-Site');
const account = resolve(root, 'account');
if (!(await exists(join(site, 'index.html')))) throw new Error('Vercel-Site/index.html bulunamadı.');
await cp(site, out, { recursive: true });
if (await exists(account)) await cp(account, join(out, 'account'), { recursive: true });

for (const required of ['index.html', 'account/index.html', 'account/app.js', 'account/supabase-config.js']) {
  if (!(await exists(join(out, required)))) throw new Error(`Derleme çıktısında eksik dosya: ${required}`);
}
console.log('Build complete: ana site ve /account/ üyelik portalı dist/ içine kopyalandı.');

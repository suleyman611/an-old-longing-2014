import { access, cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';

const root = process.cwd();
const out = resolve(root, 'dist');

async function exists(path) {
  try { await access(path); return true; } catch { return false; }
}

async function copyIfExists(from, to, options = {}) {
  if (await exists(from)) await cp(from, to, { recursive: true, force: true, ...options });
}

async function patchTextFiles(folder) {
  const allowed = new Set(['.html', '.js', '.css', '.json', '.webmanifest', '.xml', '.txt']);
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const full = join(folder, entry.name);
    if (entry.isDirectory()) {
      await patchTextFiles(full);
      continue;
    }
    const dot = entry.name.lastIndexOf('.');
    const ext = dot >= 0 ? entry.name.slice(dot).toLowerCase() : '';
    if (!allowed.has(ext)) continue;
    let content = await readFile(full, 'utf8');
    const original = content;
    // Rebrand visible portal text without changing legacy protocol/API identifiers.
    content = content.replaceAll('SeaRetro:', 'An Old Longing 2014:');
    content = content.replaceAll('alt="SeaRetro"', 'alt="An Old Longing 2014"');
    content = content.replaceAll('/assets/ui/2009/searetro-logo-integrated.png', '/AnOldLonging2014.ico');
    if (content !== original) await writeFile(full, content, 'utf8');
  }
}

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

const siteSource = resolve(root, 'Vercel-Site');
const newSiteSource = resolve(root, 'New-Site');
const accountSource = resolve(root, 'account');
const gameCandidates = [
  resolve(root, 'Windows-Client/bootstrap/app'),
  resolve(root, 'bootstrap/app'),
  resolve(root, 'game-client'),
];
const gameSource = (await Promise.all(gameCandidates.map(async p => (await exists(join(p, 'index.html'))) ? p : null))).find(Boolean);

if (!(await exists(join(siteSource, 'index.html')))) {
  throw new Error('Vercel-Site/index.html bulunamadı. Proje kaynak klasörünü kontrol edin.');
}
if (!(await exists(join(newSiteSource, 'index.html')))) {
  throw new Error('New-Site/index.html bulunamadı. Yeni ana sayfa kaynak dosyası eksik.');
}
if (!gameSource) {
  throw new Error('Oyun giriş ekranı bulunamadı. Windows-Client/bootstrap/app/index.html gerekli.');
}

// Public assets, legal pages and language resources remain at the site root.
await cp(siteSource, out, { recursive: true, force: true });
// The new marketing homepage replaces the previous game/legacy homepage.
await cp(newSiteSource, out, { recursive: true, force: true });
// Keep the separate Supabase web-account portal.
await copyIfExists(accountSource, join(out, 'account'));

// The actual game client/login portal lives at /play/; its legacy absolute
// /assets and /ui URLs continue to resolve from the site root.
const playDir = join(out, 'play');
await mkdir(playDir, { recursive: true });
await cp(join(gameSource, 'index.html'), join(playDir, 'index.html'));
const playIndexPath = join(playDir, 'index.html');
let playHtml = await readFile(playIndexPath, 'utf8');
const brandedLoader = `
<style id="aol-loading-style">#aol-loading{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 35%,#183d52 0,#0a1b2a 48%,#050d16 100%);color:#f4dfb0;font-family:Georgia,serif;transition:opacity .65s ease,visibility .65s ease}#aol-loading.aol-hidden{opacity:0;visibility:hidden;pointer-events:none}.aol-loader-card{width:min(440px,88vw);padding:34px 28px;text-align:center;border:1px solid #b58a4d88;border-radius:14px;background:linear-gradient(145deg,#183044ee,#091725f5);box-shadow:0 24px 80px #000a,inset 0 1px #fff2}.aol-loader-logo{width:82px;height:82px;object-fit:contain;filter:drop-shadow(0 5px 15px #0009);margin-bottom:12px}.aol-loader-title{font-size:clamp(21px,5vw,29px);font-weight:700;letter-spacing:.08em}.aol-loader-sub{font:11px/1.6 Segoe UI,Arial,sans-serif;color:#9fb8c9;letter-spacing:.22em;margin-top:7px}.aol-loader-track{height:5px;background:#ffffff18;border-radius:9px;overflow:hidden;margin:26px 4px 0}.aol-loader-bar{height:100%;width:38%;border-radius:9px;background:linear-gradient(90deg,#b88b4b,#f2d68c,#22b7c5);animation:aol-progress 1.35s ease-in-out infinite alternate}@keyframes aol-progress{from{transform:translateX(-10%);width:28%}to{transform:translateX(230%);width:48%}}</style>
<div id="aol-loading" role="status" aria-label="Oyun yükleniyor"><div class="aol-loader-card"><img class="aol-loader-logo" src="/AnOldLonging2014.ico" alt=""><div class="aol-loader-title">AN OLD LONGING 2014</div><div class="aol-loader-sub">DENİZLERDE YENİ BİR HİKÂYE BAŞLIYOR</div><div class="aol-loader-track"><div class="aol-loader-bar"></div></div></div></div>
<script>(function(){var el=document.getElementById('aol-loading');function hide(){if(el)setTimeout(function(){el.classList.add('aol-hidden');setTimeout(function(){el&&el.remove()},750)},650)}if(document.readyState==='complete')hide();else window.addEventListener('load',hide,{once:true});setTimeout(hide,7000)})();</script>
`;
playHtml = playHtml.replace('<body>', '<body>' + brandedLoader);
await writeFile(playIndexPath, playHtml, 'utf8');

// Reuse the user's An Old Longing 2014 Windows icon as the browser brand mark.
const brandIcon = resolve(root, 'Windows-Client/AnOldLonging2014.ico');
if (await exists(brandIcon)) {
  await copyIfExists(brandIcon, join(out, 'AnOldLonging2014.ico'));
  await copyIfExists(brandIcon, join(out, 'favicon.ico'));
}

// Ensure /game/ never falls back to the old site; it opens the game entry screen.
const gameRedirectDir = join(out, 'game');
await mkdir(gameRedirectDir, { recursive: true });
await writeFile(join(gameRedirectDir, 'index.html'), `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><meta http-equiv="refresh" content="0;url=/play/"><link rel="canonical" href="https://an-old-longing-2014.vercel.app/play/"><title>Oyuna Giriş</title></head><body><p>Oyun giriş ekranına yönlendiriliyorsunuz. <a href="/play/">Devam et</a></p><script>location.replace('/play/')</script></body></html>`, 'utf8');

// The uploaded archive contains the game interface bundles, but not the original
// /ui image directory. Keep all present files and rebrand only safe visible labels.
await patchTextFiles(out);

const required = [
  join(out, 'index.html'),
  join(out, 'config.js'),
  join(out, 'account/index.html'),
  join(out, 'play/index.html'),
  join(out, 'game/index.html'),
  join(out, 'assets/index-rjvsJT9h-r3.js'),
];
for (const path of required) {
  if (!(await exists(path))) throw new Error(`Derleme çıktısında eksik dosya: ${path}`);
}

console.log('Build complete:');
console.log('  /              Yeni An Old Longing 2014 ana sayfası');
console.log('  /account/      Supabase hesap portalı');
console.log('  /play/         Mevcut oyun giriş/istemci ekranı');
console.log('  /game/         /play/ adresine yönlendirme');
console.log('Not: Oyun sunucusu bağlantısı ve arşivde bulunmayan /ui görselleri ayrıca tamamlanmalıdır.');

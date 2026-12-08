import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const exists = async p => { try { await fs.access(p); return true; } catch { return false; } };
const projectRoot = await exists(path.join(repoRoot, 'Vercel-Site/index.html'))
  ? repoRoot : path.join(repoRoot, 'release');
const site = path.join(projectRoot, 'Vercel-Site');
const account = path.join(projectRoot, 'account');
const dist = path.join(repoRoot, '.dist-staging');
const finalDist = path.join(repoRoot, 'dist');
const backupDist = path.join(repoRoot, '.dist-backup');

for (const rel of ['Vercel-Site/index.html','account/index.html','account/app.js','account/supabase-config.js']) {
  if (!(await exists(path.join(projectRoot, rel)))) throw new Error(`Gerekli kaynak dosya bulunamadı: ${rel}`);
}
// Önce geçici dizinde derle; mevcut çalışan dist klasörünü hata halinde koru.
await fs.rm(dist,{recursive:true,force:true});
await fs.mkdir(dist,{recursive:true});

// Oyun istemcisinin /assets ve /ui gibi mutlak yolları için ana dosyaları kökte tut.
await fs.cp(site,dist,{recursive:true});
// /play/ eski pazarlama/giriş sayfası değil, Windows istemcisinin gerçek oyun kabuğudur.
const originalGameApp = path.join(projectRoot,'Windows-Client/bootstrap/app');
if (!(await exists(path.join(originalGameApp,'index.html')))) throw new Error('Orijinal oyun istemcisi Windows-Client/bootstrap/app/index.html bulunamadı.');
await fs.cp(originalGameApp,path.join(dist,'play'),{recursive:true});

// /play/ ve oyun istemcisi kaynakları Vercel-Site kopyasından aynen korunur.
await fs.cp(account,path.join(dist,'account'),{recursive:true});
// Eski portal kök dizinde çalışır; yeni tasarımlı portal artık giriş noktası değildir.
// Use the dedicated Render WebSocket service by default; Vercel must not try /ws on its static host.
const gameSocketUrl = (process.env.GAME_SOCKET_URL || 'wss://an-old-longing-2014-game-server.onrender.com/ws').trim();
if (gameSocketUrl) {
  let parsedSocketUrl;
  try { parsedSocketUrl = new URL(gameSocketUrl); } catch { throw new Error('GAME_SOCKET_URL geçerli bir WebSocket URL olmalı.'); }
  if (parsedSocketUrl.protocol !== 'wss:' || parsedSocketUrl.username || parsedSocketUrl.password) {
    throw new Error('GAME_SOCKET_URL yalnızca kimlik bilgisi içermeyen güvenli wss:// adresi olabilir.');
  }
}
const serverStatusUrl = (process.env.GAME_SERVER_STATUS_URL || 'https://an-old-longing-2014-game-server.onrender.com/status').trim();
if (serverStatusUrl) {
  let parsedStatusUrl;
  try { parsedStatusUrl = new URL(serverStatusUrl); } catch { throw new Error('GAME_SERVER_STATUS_URL geçerli bir HTTP(S) URL olmalı.'); }
  if (!['http:','https:'].includes(parsedStatusUrl.protocol)) throw new Error('GAME_SERVER_STATUS_URL http:// veya https:// olmalı.');
}
const config = `window.GAME_CONFIG = {
  gameName: 'An Old Longing 2014',
  websiteUrl: '/',
  homeUrl: '/',
  accountUrl: '/account/',
  gameUrl: '/',
  gameSocketUrl: ${JSON.stringify(gameSocketUrl)},
  launcherDownloadUrl: '#launcher-download',
  communityUrl: '',
  serverStatusUrl: ${JSON.stringify(serverStatusUrl)},
  newsUrl: '/#haberler'
};
`;
await fs.writeFile(path.join(dist,'config.js'),config);

// Önceki Vercel alan adına sabitlenmiş bağlantıları mevcut alan adına çevir.
async function rewrite(dir) {
  for (const e of await fs.readdir(dir,{withFileTypes:true})) {
    const f = path.join(dir,e.name);
    if (e.isDirectory()) await rewrite(f);
    else if (/\.(html|xml|txt|json|js)$/i.test(e.name)) {
      const before = await fs.readFile(f,'utf8');
      const after = before.replaceAll('https://an-old-longing-2014.vercel.app','');
      if (before !== after) await fs.writeFile(f,after);
    }
  }
}
await rewrite(dist);

const critical = ['index.html','account/index.html','account/app.js','account/supabase-config.js','play/index.html','assets/index-rjvsJT9h-r3.js'];
for (const rel of critical) if (!(await exists(path.join(dist,rel)))) throw new Error(`Yayın çıktısında kritik dosya eksik: ${rel}`);
const rootEntry = await fs.readFile(path.join(dist,'index.html'),'utf8');
const accountEntry = await fs.readFile(path.join(dist,'account/index.html'),'utf8');
const gameEntry = await fs.readFile(path.join(dist,'play/index.html'),'utf8');
const gameConfig = await fs.readFile(path.join(dist,'config.js'),'utf8');
if (!rootEntry.includes('id="hud"') || !rootEntry.includes('id="seo-prerender"') || !rootEntry.includes('src="/assets/index-rjvsJT9h-r3.js"')) {
  throw new Error('Eski An Old Longing 2014 portalı kök giriş sayfasında bulunamadı.');
}
if (!rootEntry.includes('/assets/brand/adem-alendar-logo.svg') || !rootEntry.includes('Adem Alendar')) {
  throw new Error('Adem Alendar site logosu eski portala eklenmemiş.');
}
if (!accountEntry.includes('id="authForm"') || !accountEntry.includes('src="./app.js"')) {
  throw new Error('/account/ giriş/kayıt ekranı eksik veya hesap betiği yanlış bağlanmış.');
}
if (!gameEntry.includes('src="/config.js"') || !gameEntry.includes('id="aol-loading-screen"')) {
  throw new Error('Orijinal oyun istemcisi ortak yapılandırmayı yüklemiyor.');
}
if (!gameConfig.includes("gameName: 'An Old Longing 2014'") || !gameConfig.includes("homeUrl: '/'") || !gameConfig.includes("gameUrl: '/'")) {
  throw new Error('Eski portal ana giriş rotaları yanlış yapılandırılmış.');
}
new Function(gameConfig);

const requiredPresentationAssets = [
  'favicon.ico','favicon.png','apple-touch-icon.png',
  'assets/fonts/Cabin-Regular.ttf','assets/fonts/Cabin-SemiBold.ttf',
  'assets/fonts/DejaVuSans.ttf','assets/fonts/DejaVuSans.woff2',
  'assets/fonts/liberation-sans.ttf','assets/fonts/liberation-sans.woff2',
  'assets/fonts/texgyrepagella-bold.otf'
];
const missingPresentationAssets=[];
for (const rel of requiredPresentationAssets) {
  if (!(await exists(path.join(dist,rel)))) missingPresentationAssets.push('/'+rel);
}
if (missingPresentationAssets.length) {
  throw new Error('Yayın paketinde gerekli logo/font dosyaları eksik: '+missingPresentationAssets.join(', '));
}

// Orijinal oyun girişinin dosyaları yalnızca dağıtımda bulunuyor mu diye doğrulanır.
// Oyun motoru, görselleri, haritası ve istemci kodu bu portal çalışmasında değiştirilmez.
for (const rel of ['play/index.html','assets/index-rjvsJT9h-r3.js']) {
  if (!(await exists(path.join(dist,rel)))) throw new Error('Orijinal oyun dosyası dağıtımda eksik: '+rel);
}

const count = async d => (await Promise.all((await fs.readdir(d,{withFileTypes:true})).map(e=>e.isDirectory()?count(path.join(d,e.name)):1))).reduce((a,b)=>a+b,0);
const placementMap = path.join(repoRoot,'GAME-ASSET-PLACEMENT-MAP.md');
if (await exists(placementMap)) await fs.copyFile(placementMap,path.join(dist,'GAME-ASSET-PLACEMENT-MAP.md'));

await fs.writeFile(path.join(dist,'INTEGRATION-ROUTES.txt'),[
  'An Old Longing 2014 — Klasik Portal',
  '/ = Eski oyun portalı ve ana giriş',
  '/account/ = Hesap kayıt / giriş',
  '/play/ = Orijinal oyun istemcisi (geriye dönük bağlantı)',
  '/home/ = Vercel yönlendirmesi ile eski ana portala döner',
  'Yeni tasarımlı portal yayın girişinde kullanılmaz; eski portalın kendi menüleri ve oyun modülleri korunur.',
  'Site sahibi / geliştirici markası: Adem Alendar'
].join('\\n')+'\\n');
const publishedCount = await count(dist);

// Tamamlanan derlemeyi tek hamlede yayına hazır dist konumuna al.
// Taşıma başarısız olursa önceki dist geri yüklenir.
await fs.rm(backupDist,{recursive:true,force:true});
const hadPreviousDist = await exists(finalDist);
if (hadPreviousDist) await fs.rename(finalDist,backupDist);
try {
  await fs.rename(dist,finalDist);
  await fs.rm(backupDist,{recursive:true,force:true});
} catch (error) {
  if (hadPreviousDist && !(await exists(finalDist)) && await exists(backupDist)) {
    await fs.rename(backupDist,finalDist);
  }
  throw error;
}

console.log('An Old Longing 2014 build tamamlandı.');
console.log(`Kaynak: ${projectRoot}`);
console.log(`Çıktı: ${finalDist}`);
console.log('Ekranlar: / (eski klasik portal), /account/ (hesap kayıt/giriş), /play/ (orijinal oyun istemcisi)');
console.log(`Yayınlanan dosya: ${publishedCount}`);

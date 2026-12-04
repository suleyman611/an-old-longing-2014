import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const exists = async p => { try { await fs.access(p); return true; } catch { return false; } };
const projectRoot = await exists(path.join(repoRoot, 'Vercel-Site/index.html'))
  ? repoRoot : path.join(repoRoot, 'release');
const site = path.join(projectRoot, 'Vercel-Site');
const nativeHome = path.join(projectRoot, 'Windows-Client','bootstrap','app','home');
const newHome = path.join(repoRoot, 'New-Site');
const account = path.join(projectRoot, 'account');
const dist = path.join(repoRoot, '.dist-staging');
const finalDist = path.join(repoRoot, 'dist');
const backupDist = path.join(repoRoot, '.dist-backup');

for (const rel of ['Vercel-Site/index.html','Windows-Client/bootstrap/app/home/index.html','Windows-Client/bootstrap/app/home/home-auth.js','account/index.html','account/app.js','account/supabase-config.js']) {
  if (!(await exists(path.join(projectRoot, rel)))) throw new Error(`Gerekli kaynak dosya bulunamadı: ${rel}`);
}
// Önce geçici dizinde derle; mevcut çalışan dist klasörünü hata halinde koru.
await fs.rm(dist,{recursive:true,force:true});
await fs.mkdir(dist,{recursive:true});

// Oyun istemcisinin /assets ve /ui gibi mutlak yolları için ana dosyaları kökte tut.
await fs.cp(site,dist,{recursive:true});
await fs.cp(site,path.join(dist,'play'),{recursive:true});

// Oyun sekmesini her durumda bu dağıtımın kendi /play/ adresinde aç.
// Eski/harici GAME_CONFIG.gameUrl değerleri yeni portalı başka siteye taşıyamaz.
const gameBundlePath = path.join(dist,'assets/index-rjvsJT9h-r3.js');
let gameBundle = await fs.readFile(gameBundlePath,'utf8');
const configuredGameUrl = 'const i=new URL(window.GAME_CONFIG&&window.GAME_CONFIG.gameUrl||location.href,location.href);if(i.hash="",i.searchParams.set("seaTab",n),Vl())';
const sameSiteGameUrl = 'const i=new URL("/play/",location.origin);if(i.hash="",i.searchParams.set("seaTab",n),Vl())';
if (!gameBundle.includes(configuredGameUrl) && !gameBundle.includes(sameSiteGameUrl)) {
  throw new Error('Oyun sekmesi başlatma kodu bulunamadı; güvenli aynı-site entegrasyonu uygulanamadı.');
}
if (gameBundle.includes(configuredGameUrl)) {
  gameBundle = gameBundle.replace(configuredGameUrl,sameSiteGameUrl);
  await fs.writeFile(gameBundlePath,gameBundle);
}
// /play yalnızca oyuncu merkezinin ürettiği tek kullanımlık deniz sekmesiyle açılır.
// /play/ doğrudan mevcut portal girişini gösterir; deniz oturumu oyun içi el sıkışmayla açılır.
let playEntry = await fs.readFile(path.join(dist,'play/index.html'),'utf8');
// /play/ aynı oyun istemcisini korur; yalnızca eski site markası ve eski ikon/metadata temizlenir.
playEntry = playEntry
  .replaceAll('An Old Longing 2014', 'Kodla Kodlama')
  .replaceAll('SeaRetro', 'Kodla Kodlama')
  .replaceAll('searetro', 'kodlakodlama')
  .replace(/<meta name="application-name"[^>]*>/i, '<meta name="application-name" content="Kodla Kodlama">')
  .replace(/<meta name="apple-mobile-web-app-title"[^>]*>/i, '<meta name="apple-mobile-web-app-title" content="Kodla Kodlama">')
  .replace(/<title>[^<]*<\/title>/i, '<title>Kodla Kodlama — Oyun</title>')
  .replace(/<link rel="(?:icon|shortcut icon|apple-touch-icon)"[^>]*>/gi, '')
  .replace(/<link rel="manifest"[^>]*>/i, '');
playEntry = playEntry.replace('</head>', '<link rel="icon" type="image/svg+xml" href="/brand-mark.svg"></head>');
await fs.copyFile(path.join(newHome,'brand-mark.svg'),path.join(dist,'play/brand-mark.svg'));
const gameBundleTag = '<script type="module" crossorigin src="/assets/index-rjvsJT9h-r3.js"></script>';
if (!playEntry.includes(gameBundleTag)) throw new Error('Oyun giriş betiği bulunamadı; /play/ portalı korunamadı.');
// /play/ yalnızca orijinal oyun istemcisini yükler. Yerel savaş simülasyonu
// gerçek oyun ekranına bağlanmaz ve yayınlanan oyun girişine eklenmez.
if (playEntry.includes('/game/local-playground.js')) {
  throw new Error('Yerel test simülasyonu /play/ gerçek oyun girişine eklenemez.');
}
await fs.writeFile(path.join(dist,'play/index.html'),playEntry);
await fs.cp(account,path.join(dist,'account'),{recursive:true});
// Hesap ekranı ayrı tutulur; ana sayfaya dönüş bağlantısı portal köküne gider.
let accountHtml = await fs.readFile(path.join(dist,'account/index.html'),'utf8');
accountHtml = accountHtml.replace('href="/">← Ana sayfaya dön','href="/">← Ana sayfaya dön');
await fs.writeFile(path.join(dist,'account/index.html'),accountHtml);

// account/app.js giriş/kayıt ve mevcut oturum yönlendirmesini yönetir; kaynak dosya aynen korunur.

// /home/ yeni bir tasarım değildir: oyunun özgün portalı kullanılır.
await fs.mkdir(path.join(dist,'home'),{recursive:true});
const nativeHomeHtml = await fs.readFile(path.join(nativeHome,'index.html'),'utf8');
if (!nativeHomeHtml.includes('/assets/index-rjvsJT9h-r3.js')) {
  throw new Error('Özgün oyun ana sayfası giriş dosyası bulunamadı.');
}
const portalModulePath = path.join(dist,'assets/home-DL-p9wh--r3.js');
const portalStylePath = path.join(dist,'assets/home-p8moULZz-r3.css');
if (!(await exists(portalModulePath)) || !(await exists(portalStylePath))) {
  throw new Error('Özgün portalın menü/arayüz modülü veya stilleri dağıtımda eksik.');
}
let portalModule = await fs.readFile(portalModulePath,'utf8');
for (const label of ['Oyunu Başlat','Kamara','Tersane','Tüccar','Pazar Yeri','Taverna','Donanma','Şeref Salonu','Etkinlik Mağazası','Görev İlerlemesi','Haberler','Öneriler']) {
  if (!portalModule.includes(label)) throw new Error('Oyun portalı menü/içerik kaynağı eksik: '+label);
}
// Yeni ana sayfadaki her oyun menüsü, özgün portalın izinli bir bölümüne karşılık gelmeli.
const newHomeRoutesHtml = await fs.readFile(path.join(newHome,'index.html'),'utf8');
const linkedPortalRoutes = [...newHomeRoutesHtml.matchAll(/href=["'][^"']*portal=([^"'&#]+)["']/g)]
  .map(match => decodeURIComponent(match[1]));
const allowedPortalRoutes = new Set(["home:start","home:news","home:overview","home:logbook","home:mail","home:ranks","home:wiki","home:guide","shipyard:manage","shipyard:depot","shipyard:designs","shipyard:castles","shipyard:ships","shipyard:decks","shipyard:sails","shipyard:extras","weapons:cannons","weapons:upgrade","weapons:ammo","weapons:harpoons","weapons:shrapnel","trader:supplies","trader:gear","trader:vip","market:auction","market:pokor","market:aruba","market:bonusmaps","market:event","pub:quests","pub:exams","pub:pirates","pub:hof","pub:spy","hideaway:specialists","hideaway:pets","hideaway:repair","fleet:info","fleet:islands","fleet:treasury","skills:tree"]);
for (const route of linkedPortalRoutes) {
  const key = route.split(':').slice(0,2).join(':');
  if (!allowedPortalRoutes.has(key)) throw new Error('Yeni ana sayfa, özgün oyunda karşılığı olmayan bir menüye bağlanmış: '+route);
  if (!portalModule.includes(key)) throw new Error('Yeni ana sayfa menüsü özgün portalda bulunamadı: '+route);
}
const originalPortalEntry = await fs.readFile(path.join(dist,'assets/portal-entry-Cw_I3ckv-r3.js'),'utf8');
for (const moduleName of ['game-assets-p-fDtrYF-r3.js','map-scene-DBS7AyKl-r3.js','ship-view-rXQFjYk6-r3.js','worldmap-classic52-bridge-CVQjGXG9-r3.js','ship-library-CFTnIAT2-r3.js']) {
  if (!originalPortalEntry.includes(moduleName)) throw new Error('Orijinal oyun modülü yeni portala bağlanmamış: '+moduleName);
}
// Gerçek deniz ekranı, portalın sunucudan aldığı seaLaunch biletiyle açılır.
const gameRuntimeBundle = await fs.readFile(path.join(dist,'assets/index-rjvsJT9h-r3.js'),'utf8');
const gameSocketRuntime = await fs.readFile(path.join(dist,'assets/winter-interface-Bcyw_pT1-r3.js'),'utf8');
for (const marker of ['seaTab','seaLaunch','map-scene-DBS7AyKl-r3.js']) {
  if (!gameRuntimeBundle.includes(marker)) throw new Error('Orijinal oyun girişinde deniz/harita başlatma bağlantısı eksik: '+marker);
}
for (const marker of ['new WebSocket','/api/ws-ticket','seaLaunch']) {
  if (!gameSocketRuntime.includes(marker)) throw new Error('Orijinal oyun sunucu el sıkışması eksik: '+marker);
}
// Yeni oyuncu merkezindeki menü kartlarının /play/?portal=... hedefini gerçek portal bölümüne bağla.
// Yalnızca tanımlı route kimlikleri kabul edilir; sunucuya bağlı işlemler oyun sunucusu yanıtı bekler.
const portalStateStart = portalModule.indexOf('let q="hunt"');
const portalStateEnd = portalModule.indexOf(';const Y=', portalStateStart);
if (portalStateStart < 0 || portalStateEnd < 0) throw new Error('Oyun portalının durum başlangıcı bulunamadı; route köprüsü güvenle uygulanmadı.');
const portalStateMarker = portalModule.slice(portalStateStart, portalStateEnd + 1);
const portalStateBridge = portalStateMarker + 'const __portalParams=new URLSearchParams(location.search),__portalParts=(__portalParams.get("portal")||"").split(":"),__portalAllowed=new Set(["home:start","home:news","home:overview","home:logbook","home:mail","home:ranks","home:wiki","home:guide","shipyard:manage","shipyard:depot","shipyard:designs","shipyard:castles","shipyard:ships","shipyard:decks","shipyard:sails","shipyard:extras","weapons:cannons","weapons:upgrade","weapons:ammo","weapons:harpoons","weapons:shrapnel","trader:supplies","trader:gear","trader:vip","market:auction","market:pokor","market:aruba","market:bonusmaps","market:event","pub:quests","pub:exams","pub:pirates","pub:hof","pub:spy","hideaway:specialists","hideaway:pets","hideaway:repair","fleet:info","fleet:islands","fleet:treasury","skills:tree"]);if(__portalAllowed.has(__portalParts.slice(0,2).join(":"))){B=__portalParts[0];T=__portalParts[1];if(B==="home"&&T==="start"&&__portalParts[2]==="tips")ae="tips";}'
for (const route of ["home:start","home:news","home:overview","home:logbook","home:mail","home:ranks","home:wiki","home:guide","shipyard:manage","shipyard:depot","shipyard:designs","shipyard:castles","shipyard:ships","shipyard:decks","shipyard:sails","shipyard:extras","weapons:cannons","weapons:upgrade","weapons:ammo","weapons:harpoons","weapons:shrapnel","trader:supplies","trader:gear","trader:vip","market:auction","market:pokor","market:aruba","market:bonusmaps","market:event","pub:quests","pub:exams","pub:pirates","pub:hof","pub:spy","hideaway:specialists","hideaway:pets","hideaway:repair","fleet:info","fleet:islands","fleet:treasury","skills:tree"]) { if (!portalModule.includes(route)) throw new Error('Portal alt menü hedefi eksik: '+route); }
if (!portalModule.includes(portalStateMarker)) throw new Error('Oyun portalı menü yönlendirme noktası bulunamadı; otomatik route köprüsü güvenle uygulanmadı.');
portalModule = portalModule.replace(portalStateMarker,portalStateBridge);
await fs.writeFile(portalModulePath,portalModule);
// Özgün altın temalı portal ana adres ve /home/ için aynı kaynak dosyadan yayınlanır.
await fs.copyFile(path.join(newHome,'index.html'),path.join(dist,'home/index.html'));
await fs.copyFile(path.join(newHome,'brand-mark.svg'),path.join(dist,'brand-mark.svg'));
await fs.copyFile(path.join(newHome,'brand-mark.svg'),path.join(dist,'home/brand-mark.svg'));
await fs.copyFile(path.join(newHome,'brand-mark.svg'),path.join(dist,'play/brand-mark.svg'));
await fs.copyFile(path.join(newHome,'home-auth.js'),path.join(dist,'home/home-auth.js'));

// The requested entry flow is / (login/register), /home/ (new branded captain portal), /play/ (game).
let rootLogin = await fs.readFile(path.join(account,'index.html'),'utf8');
rootLogin = rootLogin
  .replace('src="./app.js"','src="/account/app.js"')
  .replace('href="/home/">← Ana sayfaya dön','href="/home/">← Ana sayfaya dön')
  .replace('</head>','<link rel="icon" type="image/svg+xml" href="/brand-mark.svg"></head>');
await fs.writeFile(path.join(dist,'index.html'),rootLogin);
const gameSocketUrl = (process.env.GAME_SOCKET_URL || '').trim();
if (gameSocketUrl) {
  let parsedSocketUrl;
  try { parsedSocketUrl = new URL(gameSocketUrl); } catch { throw new Error('GAME_SOCKET_URL geçerli bir WebSocket URL olmalı.'); }
  if (parsedSocketUrl.protocol !== 'wss:' || parsedSocketUrl.username || parsedSocketUrl.password) {
    throw new Error('GAME_SOCKET_URL yalnızca kimlik bilgisi içermeyen güvenli wss:// adresi olabilir.');
  }
}
const serverStatusUrl = (process.env.GAME_SERVER_STATUS_URL || '').trim();
if (serverStatusUrl) {
  let parsedStatusUrl;
  try { parsedStatusUrl = new URL(serverStatusUrl); } catch { throw new Error('GAME_SERVER_STATUS_URL geçerli bir HTTP(S) URL olmalı.'); }
  if (!['http:','https:'].includes(parsedStatusUrl.protocol)) throw new Error('GAME_SERVER_STATUS_URL http:// veya https:// olmalı.');
}
const config = `window.GAME_CONFIG = {
  gameName: 'Kodla Kodlama',
  websiteUrl: '/',
  homeUrl: '/home/',
  accountUrl: '/account/',
  gameUrl: '/play/',
  gameSocketUrl: ${JSON.stringify(gameSocketUrl)},
  launcherDownloadUrl: '#launcher-download',
  communityUrl: '',
  serverStatusUrl: ${JSON.stringify(serverStatusUrl)},
  newsUrl: '/home/#news'
};\\n`;
await fs.writeFile(path.join(dist,'config.js'),config);
await fs.copyFile(path.join(dist,'config.js'),path.join(dist,'home/config.js'));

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

const critical = ['index.html','account/index.html','account/app.js','account/supabase-config.js','home/index.html','play/index.html','assets/index-rjvsJT9h-r3.js'];
for (const rel of critical) if (!(await exists(path.join(dist,rel)))) throw new Error(`Yayın çıktısında kritik dosya eksik: ${rel}`);
const rootEntry = await fs.readFile(path.join(dist,'index.html'),'utf8');
const homeEntry = await fs.readFile(path.join(dist,'home/index.html'),'utf8');
const builtPortalModule = await fs.readFile(path.join(dist,'assets/home-DL-p9wh--r3.js'),'utf8');
const accountEntry = await fs.readFile(path.join(dist,'account/index.html'),'utf8');
if (!rootEntry.includes('id="authForm"') || !rootEntry.includes('/account/app.js') || !rootEntry.includes('Kodla Kodlama')) {
  throw new Error('/ giriş/kayıt ekranı eksik veya hesap betiği yanlış bağlanmış.');
}
if (!homeEntry.includes('/home/home-auth.js') || !homeEntry.includes('Kodla Kodlama') || homeEntry.includes('classic-portal-skin') || homeEntry.includes('RetroTahoma') || homeEntry.includes('id="authForm"')) {
  throw new Error('/home/ yeni oyuncu merkezi eksik, eski tema içeriyor veya giriş ekranıyla karışmış olabilir.');
}
for (const label of ['Kamara','Tersane','Tüccar','Pazar Yeri','Taverna','Barınak','Donanma','Şeref Salonu','Etkinlik Mağazası','Görev İlerlemesi','Haberler','Öneriler','Aruba Kazanı']) {
  if (!homeEntry.includes(label)) throw new Error('Yeni oyuncu merkezinde menü eksik: '+label);
}
if (!homeEntry.includes('/assets/aruba-cauldron-feature.svg')) throw new Error('Aruba Kazanı görseli yeni ana sayfaya bağlanmamış.');
if (!accountEntry.includes('id="authForm"') || !accountEntry.includes('src="./app.js"')) {
  throw new Error('/account/ giriş/kayıt ekranı eksik veya hesap betiği yanlış bağlanmış.');
}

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

const gameHtml = await fs.readFile(path.join(dist,'play/index.html'),'utf8');
if (/SeaRetro|searetro|An Old Longing 2014/i.test(gameHtml)) throw new Error('Legacy brand remains in the /play/ game entry HTML.');
if (!gameHtml.includes('Kodla Kodlama') || !gameHtml.includes('/brand-mark.svg')) throw new Error('New game page brand/icon was not applied.');
if (gameHtml.includes('/game/local-playground.js')) throw new Error('Yerel test simülasyonu gerçek /play/ oyun girişine bağlanmış.');
const builtGameBundle = await fs.readFile(path.join(dist,'assets/index-rjvsJT9h-r3.js'),'utf8');
if (!builtGameBundle.includes('new URL("/play/",location.origin)')) {
  throw new Error('Oyun ayrı sekmede aynı alan adının /play/ adresine bağlanmadı.');
}
if (builtGameBundle.includes(configuredGameUrl)) {
  throw new Error('Eski/harici oyun adresi hâlâ oyun başlatma kodunda bulunuyor.');
}
if (gameHtml.includes("^[A-Za-z0-9_-]{16,80}$")) {
  throw new Error('/play/ doğrudan portal girişini engelleyen eski yönlendirme hâlâ mevcut.');
}
const refs = new Set();
for (const m of gameHtml.matchAll(/(?:src|href)=["']([^"']+)["']/gi)) {
  const v=m[1];
  if (v.startsWith('/') && !v.startsWith('//')) {
    const clean=decodeURIComponent(v.split(/[?#]/)[0]);
    if (clean!=='/' && !clean.endsWith('/')) refs.add(clean);
  }
}
const missing=[];
for (const ref of refs) if (!(await exists(path.join(dist,ref.replace(/^\/+/,''))))) missing.push(ref);
// Audit all game JS, CSS and HTML references for images, maps, atlases and UI skins.
const assetRefs = new Set();
const sourceFiles = [];
async function collectSourceFiles(dir) {
  for (const entry of await fs.readdir(dir,{withFileTypes:true})) {
    const file=path.join(dir,entry.name);
    if (entry.isDirectory()) await collectSourceFiles(file);
    else if (entry.isFile() && /\.(js|css|html|xml)$/i.test(entry.name)) sourceFiles.push(file);
  }
}
await collectSourceFiles(site);
const jsAssetPattern = /(["'\x60])((?:\/assets\/|\/map\/|\/atlas\/|\/ui\/)[^"'\x60\r\n]*?\.(?:png|jpe?g|webp|gif|json|svg|mp3|ogg|wav|avif|woff2?|ttf|otf))\1/gi;
const cssAssetPattern = /url\(\s*["']?([^)"'\s]+)["']?\s*\)/gi;
const htmlAssetPattern = /(?:src|href|content)=["']([^"']+)["']/gi;
const prefixes=['/assets/','/map/','/atlas/','/ui/'];
const isAssetPath = value => /\.(png|jpe?g|webp|gif|json|svg|mp3|ogg|wav|avif|woff2?|ttf|otf)$/i.test(value);
for (const file of sourceFiles) {
  const source=await fs.readFile(file,'utf8');
  if (file.endsWith('.js')) {
    for (const match of source.matchAll(jsAssetPattern)) {
      const ref=match[2].split('?')[0];
      if (!ref.includes(String.fromCharCode(36)+'{') && !ref.includes('..')) assetRefs.add(ref);
    }
  } else if (file.endsWith('.css')) {
    for (const match of source.matchAll(cssAssetPattern)) {
      const ref=match[1].split('?')[0];
      if (prefixes.some(prefix=>ref.startsWith(prefix)) && isAssetPath(ref) && !ref.includes('..')) assetRefs.add(ref);
    }
  } else {
    for (const match of source.matchAll(htmlAssetPattern)) {
      let ref=match[1];
      if (/^https?:\/\//i.test(ref)) {
        try { ref=new URL(ref).pathname; } catch { continue; }
      }
      ref=ref.split('?')[0];
      if (prefixes.some(prefix=>ref.startsWith(prefix)) && isAssetPath(ref) && !ref.includes('..')) assetRefs.add(ref);
    }
  }
}
const missingAssets=[];
for (const ref of assetRefs) {
  if (!(await exists(path.join(site,ref.replace(/^\/+/,''))))) missingAssets.push(ref);
}
missingAssets.sort();
const missingByRoot={};
for (const ref of missingAssets) {
  const rootName=ref.split('/')[1] || 'other';
  missingByRoot[rootName]=(missingByRoot[rootName] || 0)+1;
}
const criticalData=[
  '/map/maps.json','/map/islands.json','/map/maps52/islands.json','/map/procedural-maps.json',
  '/atlas/fx-index.json','/atlas/ammo-index.json','/atlas/monster-pixijs-frames.json'
];
const missingCritical=[];
for (const ref of criticalData) {
  if (!(await exists(path.join(site,ref.replace(/^\/+/,''))))) missingCritical.push(ref);
}
async function countImages(dir) {
  let n=0;
  for (const entry of await fs.readdir(dir,{withFileTypes:true})) {
    const file=path.join(dir,entry.name);
    if (entry.isDirectory()) n+=await countImages(file);
    else if (/\.(png|jpe?g|webp|gif|avif|bmp)$/i.test(entry.name)) n++;
  }
  return n;
}
const imageCount=await countImages(site);
const audit=[
  'Kodla Kodlama — Oyun varlıkları denetimi',
  'Kaynak kod dosyası (JS/CSS/HTML/XML): '+sourceFiles.length,
  'Kaynak sitedeki gerçek görsel dosyası: '+imageCount,
  'JS/CSS/HTML içindeki benzersiz statik görsel/veri yolu: '+assetRefs.size,
  'Kaynakta bulunamayan statik görsel/veri yolu: '+missingAssets.length,
  'Kaynakta mevcut statik görsel/veri yolu: '+(assetRefs.size-missingAssets.length),
  'Eksik kritik harita/atlas verisi: '+missingCritical.length+'/'+criticalData.length,
  '',
  'Eksik yol dağılımı:',
  ...Object.entries(missingByRoot).map(([name,count])=>'/'+name+'/ : '+count),
  '',
  'Eksik dosyalar sahte görsel veya boş JSON ile doldurulmadı.',
  'Dinamik şablon yolları tahmin edilmedi; yalnızca kaynakta açıkça yazılı statik yollar denetlendi.',
  '',
  'Eksik kritik harita/atlas dosyaları:',...missingCritical,
  '',
  'Bulunamayan statik dosya yolları:',...missingAssets
].join('\n');
await fs.writeFile(path.join(dist,'INTEGRATION-ASSET-AUDIT.txt'),audit+'\n');

const count = async d => (await Promise.all((await fs.readdir(d,{withFileTypes:true})).map(e=>e.isDirectory()?count(path.join(d,e.name)):1))).reduce((a,b)=>a+b,0);
const placementMap = path.join(repoRoot,'GAME-ASSET-PLACEMENT-MAP.md');
if (await exists(placementMap)) await fs.copyFile(placementMap,path.join(dist,'GAME-ASSET-PLACEMENT-MAP.md'));

await fs.writeFile(path.join(dist,'INTEGRATION-ROUTES.txt'),[
  'An Old Longing 2014',
  '/ = Giriş / Kayıt (account/index.html)',
  '/account/ = Giriş / Kayıt',
  '/home/ = Yeni tasarımlı oyuncu merkezi',
  '/play/ = Oyun Ekranı',
  'Başarılı girişten sonra yeni tasarımlı Kodla Kodlama oyuncu merkezi /home/ açılır.',
  'Ana sayfadaki Denize Açıl bağlantısı /play/ adresinde mevcut klasik oyun portalını açar.',
  'Deniz haritasına giriş, mevcut portalın seaTab nonce ve sunucu bileti akışıyla yapılır. Gerçek zamanlı oyun için uyumlu oyun sunucusu gereklidir.'
].join('\n')+'\n');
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
console.log('Ekranlar: / (Giriş/Kayıt), /account/ (Giriş/Kayıt), /home/ (Yeni oyuncu merkezi), /play/ (orijinal oyun istemcisi; yerel simülasyon bağlı değil)');
console.log(`Yayınlanan dosya: ${publishedCount}`);
console.log(`Oyun HTML referansları: ${refs.size}; eksik: ${missing.length}`);
console.log(`Kaynak dosyaları: ${sourceFiles.length}; statik varlık yolları: ${assetRefs.size}; eksik: ${missingAssets.length}`);
console.log(`Kritik harita/atlas dosyaları eksik: ${missingCritical.length}/${criticalData.length}`);
if (missing.length) console.warn('Eksik yerel HTML referansları: '+missing.join(', '));

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const exists = async p => { try { await fs.access(p); return true; } catch { return false; } };
const projectRoot = await exists(path.join(repoRoot, 'Vercel-Site/index.html'))
  ? repoRoot : path.join(repoRoot, 'release');
const site = path.join(projectRoot, 'Vercel-Site');
const newHome = path.join(repoRoot, 'New-Site');
const account = path.join(projectRoot, 'account');
const dist = path.join(repoRoot, '.dist-staging');
const finalDist = path.join(repoRoot, 'dist');
const backupDist = path.join(repoRoot, '.dist-backup');

for (const rel of ['Vercel-Site/index.html','New-Site/index.html','New-Site/home-auth.js','New-Site/brand-mark.svg','account/index.html','account/app.js','account/supabase-config.js']) {
  if (!(await exists(path.join(projectRoot, rel)))) throw new Error(`Gerekli kaynak dosya bulunamadı: ${rel}`);
}
// Önce geçici dizinde derle; mevcut çalışan dist klasörünü hata halinde koru.
await fs.rm(dist,{recursive:true,force:true});
await fs.mkdir(dist,{recursive:true});

// Oyun istemcisinin /assets ve /ui gibi mutlak yolları için ana dosyaları kökte tut.
await fs.cp(site,dist,{recursive:true});
// Tüm tanıtım dilleri aynı yayın paketinde korunur; dil seçimi giriş ekranına değil ilgili tanıtım sayfasına gider.
for (const locale of ['tr','en','de','fr','es','pt','ru']) {
  const sourcePage = path.join(site,locale,'index.html');
  if (!(await exists(sourcePage))) throw new Error(`Tanıtım dili kaynak dosyası eksik: ${locale}`);
  await fs.mkdir(path.join(dist,locale),{recursive:true});
  await fs.copyFile(sourcePage,path.join(dist,locale,'index.html'));
}
// /play/ eski pazarlama/giriş sayfası değil, Windows istemcisinin gerçek oyun kabuğudur.
const originalGameApp = path.join(projectRoot,'Windows-Client/bootstrap/app');
if (!(await exists(path.join(originalGameApp,'index.html')))) throw new Error('Orijinal oyun istemcisi Windows-Client/bootstrap/app/index.html bulunamadı.');
await fs.cp(originalGameApp,path.join(dist,'play'),{recursive:true});

// The legacy transport ignored GAME_CONFIG.gameSocketUrl and only accepted SeaRetro hosts.
// Bind the existing game's WebSocket transport to the owner's configured WSS endpoint.
const transportPath = path.join(dist,'play/assets/winter-interface-Bcyw_pT1-r3.js');
let transport = await fs.readFile(transportPath,'utf8');
const transportReplacements = [
  [
    'const Me="ws.searetro.com",Te="searetro.wsDirectFailed",Xt=2200,ot=new Set(["searetro.com","www.searetro.com"]),Qt=new Set([...ot,Me]),ea=new Set(["localhost","127.0.0.1","[::1]"]);',
    'const Me="",Te="aol.wsDirectFailed",Xt=2200,ot=new Set(),Qt=new Set(),ea=new Set(["localhost","127.0.0.1","[::1]"]);'
  ],
  [
    'return ea.has(t)||e.protocol==="wss:"&&Qt.has(t)&&(e.port===""||e.port==="443")?e.href:null',
    'return ea.has(t)||e.protocol==="wss:"?e.href:null'
  ],
  [
    'n=ta(location,{configured:void 0,override:l,directFailed:d})',
    'n=ta(location,{configured:typeof window<"u"&&window.GAME_CONFIG&&typeof window.GAME_CONFIG.gameSocketUrl==="string"?window.GAME_CONFIG.gameSocketUrl.trim():void 0,override:l,directFailed:d})'
  ]
];
for (const [before,after] of transportReplacements) {
  if (!transport.includes(before)) throw new Error('Oyun bağlantı katmanı beklenen eski sürümle eşleşmiyor; güvenli yama uygulanmadı: '+before.slice(0,90));
  transport = transport.replace(before,after);
}
await fs.writeFile(transportPath,transport);


// /play/ ve oyun istemcisi kaynakları Vercel-Site kopyasından aynen korunur.
await fs.cp(account,path.join(dist,'account'),{recursive:true});
// Hesap ekranı ayrı tutulur; ana sayfaya dönüş bağlantısı portal köküne gider.
let accountHtml = await fs.readFile(path.join(dist,'account/index.html'),'utf8');
accountHtml = accountHtml.replace('href="/">← Ana sayfaya dön','href="/">← Ana sayfaya dön');
await fs.writeFile(path.join(dist,'account/index.html'),accountHtml);

// account/app.js giriş/kayıt ve mevcut oturum yönlendirmesini yönetir; kaynak dosya aynen korunur.

// /home/ yeni portalı kullanır; menü tıklamaları /play/ içindeki mevcut istemciye yönlendirilir.
await fs.mkdir(path.join(dist,'home'),{recursive:true});
await fs.copyFile(path.join(newHome,'index.html'),path.join(dist,'home/index.html'));
await fs.copyFile(path.join(newHome,'brand-mark.svg'),path.join(dist,'brand-mark.svg'));
await fs.copyFile(path.join(newHome,'brand-mark.svg'),path.join(dist,'home/brand-mark.svg'));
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
  gameName: 'An Old Longing 2014',
  websiteUrl: '/',
  homeUrl: '/home/',
  accountUrl: '/account/',
  gameUrl: '/play/',
  gameSocketUrl: ${JSON.stringify(gameSocketUrl)},
  launcherDownloadUrl: '#launcher-download',
  communityUrl: '',
  serverStatusUrl: ${JSON.stringify(serverStatusUrl)},
  newsUrl: '/home/#haberler'
};
`;
await fs.writeFile(path.join(dist,'config.js'),config);
await fs.copyFile(path.join(dist,'config.js'),path.join(dist,'home/config.js'));
// The original game shell loads its own /play/config.js; keep it in sync with the root portal config.
await fs.copyFile(path.join(dist,'config.js'),path.join(dist,'play/config.js'));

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

const critical = ['index.html','account/index.html','account/app.js','account/supabase-config.js','home/index.html','play/index.html','assets/index-rjvsJT9h-r3.js', ...['tr','en','de','fr','es','pt','ru'].map(locale => locale+'/index.html')];
for (const rel of critical) if (!(await exists(path.join(dist,rel)))) throw new Error(`Yayın çıktısında kritik dosya eksik: ${rel}`);
const rootEntry = await fs.readFile(path.join(dist,'index.html'),'utf8');
const homeEntry = await fs.readFile(path.join(dist,'home/index.html'),'utf8');
const accountEntry = await fs.readFile(path.join(dist,'account/index.html'),'utf8');
const gameEntry = await fs.readFile(path.join(dist,'play/index.html'),'utf8');
const gameConfig = await fs.readFile(path.join(dist,'config.js'),'utf8');
for (const locale of ['tr','en','de','fr','es','pt','ru']) {
  const page = await fs.readFile(path.join(dist,locale,'index.html'),'utf8');
  if (!page.includes('<html lang="'+locale+'"') || !page.includes('class="sr-nav"') || !page.includes('/account/')) {
    throw new Error(locale+' tanıtım sayfasının dili, navigasyonu veya kayıt bağlantısı eksik.');
  }
}
if (!rootEntry.includes('id="authForm"') || !rootEntry.includes('/account/app.js') || !rootEntry.includes('An Old Longing 2014')) {
  throw new Error('/ giriş/kayıt ekranı eksik veya hesap betiği yanlış bağlanmış.');
}
if (!homeEntry.includes('/home/home-auth.js') || !homeEntry.includes('An Old Longing 2014') || homeEntry.includes('classic-portal-skin') || homeEntry.includes('RetroTahoma') || homeEntry.includes('id="authForm"')) {
  throw new Error('/home/ yeni oyuncu merkezi eksik, eski tema içeriyor veya giriş ekranıyla karışmış olabilir.');
}
for (const label of ['Kamara','Tersane','Tüccar','Pazar Yeri','Taverna','Barınak','Donanma','Şeref Salonu','Etkinlik Mağazası','Görev İlerlemesi','Haberler','Öneriler','Aruba Kazanı']) {
  if (!homeEntry.includes(label)) throw new Error('Yeni oyuncu merkezinde menü eksik: '+label);
}
if (!homeEntry.includes('/assets/aruba-cauldron-feature.svg')) throw new Error('Aruba Kazanı görseli yeni ana sayfaya bağlanmamış.');
const requiredGameRoutes = [
  'home:start','home:news','home:wiki','home:guide','home:overview','home:logbook','home:mail','home:ranks',
  'skills:tree','shipyard:manage','shipyard:depot','shipyard:designs','shipyard:castles','shipyard:ships','shipyard:decks','shipyard:sails','shipyard:extras',
  'weapons:cannons','weapons:upgrade','weapons:ammo','weapons:harpoons','weapons:shrapnel','weapons:sell_ammo','weapons:sell_cannons',
  'trader:supplies','trader:gear','trader:vip','market:auction','market:pokor','market:aruba','market:bonusmaps','market:event',
  'pub:quests','pub:exams','pub:pirates','pub:hof','pub:spy','hideaway:specialists','hideaway:pets','hideaway:repair',
  'fleet:info','fleet:islands','fleet:treasury'
];
for (const route of requiredGameRoutes) {
  if (!homeEntry.includes('data-game-route="'+route+'"')) throw new Error('Yeni ana sayfada oyun menü rotası eksik: '+route);
}
const gameHomeBundle = await fs.readFile(path.join(dist,'play/assets/home-DL-p9wh--r3.js'),'utf8');
for (const route of requiredGameRoutes) {
  if (!gameHomeBundle.includes('goto:"'+route+'"')) throw new Error('Orijinal oyun istemcisinde gerçek menü rotası bulunamadı: '+route);
}
if (!homeEntry.includes('data-game-route=') || !homeEntry.includes('aolRoute') || !gameEntry.includes("params.get('aolRoute')") || !gameEntry.includes('target.click()')) {
  throw new Error('Yeni ana sayfa ile orijinal oyun arasında oturum sonrası menü yönlendirmesi eksik.');
}
if (homeEntry.includes('class="side"') || homeEntry.includes('class="tile"') || homeEntry.includes('id="sections"')) {
  throw new Error('Yeni ana sayfada kaldırılması istenen yinelenen sol menü veya hizmet kartları hâlâ var.');
}
if (!accountEntry.includes('id="authForm"') || !accountEntry.includes('src="./app.js"')) {
  throw new Error('/account/ giriş/kayıt ekranı eksik veya hesap betiği yanlış bağlanmış.');
}
if (!homeEntry.includes('href="/play/"') || !homeEntry.includes('OYUNU BAŞLAT') || !homeEntry.includes('ARUBA KAZANI') || !homeEntry.includes('brand-logo') || !homeEntry.includes('/brand-mark.svg')) {
  throw new Error('Yeni ana sayfada markalı oyun başlat veya Aruba Kazanı kısayolu eksik.');
}
if (!gameEntry.includes('src="/config.js"') || !gameEntry.includes('id="aol-loading-screen"') || !gameEntry.includes('AN OLD LONGING 2014') || !gameEntry.includes('/brand-mark.svg')) {
  throw new Error('Orijinal oyun girişinde ortak site/oyun yapılandırması yüklenmiyor.');
}
if (/\\n/.test(gameConfig) || !gameConfig.endsWith('\n') || !gameConfig.includes("gameName: 'An Old Longing 2014'") || !gameConfig.includes("homeUrl: '/home/'") || !gameConfig.includes("gameUrl: '/play/'")) {
  throw new Error('Ortak oyun yapılandırması hatalı veya ana sayfa/oyun rotaları eksik.');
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
  'An Old Longing 2014',
  '/ = Giriş / Kayıt (account/index.html)',
  '/account/ = Giriş / Kayıt',
  '/home/ = Yeni tasarımlı oyuncu merkezi',
  '/play/ = Oyun Ekranı',
  'Başarılı girişten sonra yeni tasarımlı An Old Longing 2014 oyuncu merkezi /home/ açılır.',
  'Ana sayfadaki Denize Açıl bağlantısı /play/ adresinde mevcut klasik oyun portalını açar.',
  'Menüden seçilen oyun bölümü aolRoute ile korunur ve mevcut oyun oturumu açıldıktan sonra orijinal istemcinin data-goto menüsü tetiklenir. Oyunun kendi kullanıcı girişi ve uyumlu oyun sunucusu gereklidir.'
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

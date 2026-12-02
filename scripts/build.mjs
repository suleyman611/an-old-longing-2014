import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const exists = async p => { try { await fs.access(p); return true; } catch { return false; } };
const projectRoot = await exists(path.join(repoRoot, 'Vercel-Site/index.html'))
  ? repoRoot : path.join(repoRoot, 'release');
const site = path.join(projectRoot, 'Vercel-Site');
const home = path.join(projectRoot, 'New-Site');
const account = path.join(projectRoot, 'account');
const dist = path.join(repoRoot, 'dist');

for (const rel of ['Vercel-Site/index.html','New-Site/index.html','account/index.html','account/app.js','account/supabase-config.js']) {
  if (!(await exists(path.join(projectRoot, rel)))) throw new Error(`Gerekli kaynak dosya bulunamadı: ${rel}`);
}
await fs.rm(dist,{recursive:true,force:true});
await fs.mkdir(dist,{recursive:true});

// Oyun istemcisinin /assets ve /ui gibi mutlak yolları için ana dosyaları kökte tut.
await fs.cp(site,dist,{recursive:true});
await fs.cp(site,path.join(dist,'play'),{recursive:true});
await fs.cp(account,path.join(dist,'account'),{recursive:true});
let accountHtml = await fs.readFile(path.join(dist,'account/index.html'),'utf8');
accountHtml = accountHtml.replace('href="/">← Ana sayfaya dön','href="/home/">← Ana sayfaya dön');
await fs.writeFile(path.join(dist,'account/index.html'),accountHtml);

// İlk açılış giriş/kayıt; giriş sonrası oyuncu merkezi.
let auth = await fs.readFile(path.join(account,'index.html'),'utf8');
auth = auth.replace('src="./app.js"','src="/account/app.js"').replace('href="/"','href="/home/"');
await fs.writeFile(path.join(dist,'index.html'),auth);
await fs.writeFile(path.join(dist,'account/index.html'),auth.replace('src="/account/app.js"','src="./app.js"'));

// Eski app.js davranışını dağıtım çıktısında düzelt: başarılı giriş/kayıt ve mevcut oturum ana sayfaya gider.
const appPath = path.join(dist,'account/app.js');
let app = await fs.readFile(appPath,'utf8');
app = app.replaceAll('showSignedIn(data.user);', "showSignedIn(data.user);\n      window.location.assign('/home/');");
app = app.replace(
  'else if (data.session?.user) showSignedIn(data.session.user);',
  "else if (data.session?.user) { showSignedIn(data.session.user); window.location.replace('/home/'); }"
);
await fs.writeFile(appPath,app);

// Oyuncu ana sayfası /home/ altında ayrı kalır.
await fs.mkdir(path.join(dist,'home'),{recursive:true});
await fs.copyFile(path.join(home,'index.html'),path.join(dist,'home/index.html'));
const config = `window.GAME_CONFIG = {
  gameName: 'An Old Longing 2014',
  websiteUrl: '/',
  accountUrl: '/account/',
  gameUrl: '/play/',
  launcherDownloadUrl: '#launcher-download',
  communityUrl: '',
  serverStatusUrl: '',
  newsUrl: '/home/#news'
};\n`;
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

const gameHtml = await fs.readFile(path.join(dist,'play/index.html'),'utf8');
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
const count = async d => (await Promise.all((await fs.readdir(d,{withFileTypes:true})).map(e=>e.isDirectory()?count(path.join(d,e.name)):1))).reduce((a,b)=>a+b,0);
await fs.writeFile(path.join(dist,'INTEGRATION-ROUTES.txt'),[
  'An Old Longing 2014',
  '/ = Giriş / Kayıt',
  '/account/ = Giriş / Kayıt',
  '/home/ = Ana Sayfa / Oyuncu Merkezi',
  '/play/ = Oyun Ekranı',
  'Başarılı girişten sonra /home/ açılır.',
  'Oyunu Başlat /play/ adresini yeni sekmede açar; ana sayfa açık kalır.',
  'Gerçek zamanlı oyun için uyumlu oyun sunucusu gereklidir.'
].join('\n')+'\n');
console.log('An Old Longing 2014 build tamamlandı.');
console.log(`Kaynak: ${projectRoot}`);
console.log(`Çıktı: ${dist}`);
console.log('Ekranlar: / (Giriş/Kayıt), /home/ (Ana Sayfa), /play/ (Oyun)');
console.log(`Yayınlanan dosya: ${await count(dist)}`);
console.log(`Oyun HTML referansları: ${refs.size}; eksik: ${missing.length}`);
if (missing.length) console.warn('Eksik yerel HTML referansları: '+missing.join(', '));

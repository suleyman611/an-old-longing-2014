import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const root = process.cwd();
const types = {
  '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8','.json':'application/json',
  '.png':'image/png','.ico':'image/x-icon','.svg':'image/svg+xml',
  '.webp':'image/webp','.jpg':'image/jpeg','.woff2':'font/woff2','.ttf':'font/ttf'
};

createServer(async(req,res)=>{
  try{
    let p=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    if(p==='/'||p==='/index.html') p='/account/index.html';
    else if(p==='/home'||p==='/home/') p='/New-Site/index.html';
    else if(p==='/play'||p==='/play/') p='/Vercel-Site/index.html';
    else if(p==='/home/home-auth.js') p='/New-Site/home-auth.js';
    else if(p==='/config.js') p='/New-Site/config.js';
    else if(p==='/brand-mark.svg') p='/New-Site/brand-mark.svg';
    else if(p==='/account'||p==='/account/') p='/account/index.html';
    else if(p.startsWith('/account/')) p=p;
    else if(p.startsWith('/game/')) p='/Vercel-Site'+p;
    else if(p.startsWith('/assets/')||p.startsWith('/map/')||p.startsWith('/atlas/')||p.startsWith('/ui/')||p.startsWith('/ru/')||p.startsWith('/es/')||p.startsWith('/de/')||p.startsWith('/en/')||p.startsWith('/legal/')||['/robots.txt','/sitemap.xml','/manifest.json','/vercel.json','/favicon.ico','/favicon.png','/apple-touch-icon.png','/404.html','/llms.txt','/ship-unverified.json','/dmca-validation.html'].includes(p)) p='/Vercel-Site'+p;
    const f=normalize(join(root,p));
    if(!f.startsWith(root)) throw Error('Invalid path');
    let d=await readFile(f);
    // In local preview, expose the isolated test panel only when ?local=1 is requested.
    if(p==='/Vercel-Site/index.html' && new URL(req.url,'http://localhost').searchParams.get('local')==='1'){
      let html=d.toString('utf8');
      if(!html.includes('/game/local-playground.js')) html=html.replace('</body>','<script type="module" src="/game/local-playground.js"></script></body>');
      d=Buffer.from(html,'utf8');
    }
    res.writeHead(200,{'Content-Type':types[extname(f)]||'application/octet-stream'});
    res.end(d);
  }catch{
    res.writeHead(404);res.end('Not found');
  }
}).listen(4173,()=>console.log('Local preview: http://localhost:4173'));

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { existsSync } from 'node:fs';
const root = process.cwd();
const dist = join(root, 'dist');
if (!existsSync(join(dist, 'index.html'))) throw new Error('Önce npm run build komutunu çalıştırın.');
const types = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.json':'application/json', '.png':'image/png', '.ico':'image/x-icon', '.svg':'image/svg+xml', '.webp':'image/webp', '.jpg':'image/jpeg', '.txt':'text/plain; charset=utf-8', '.woff2':'font/woff2', '.ttf':'font/ttf', '.otf':'font/otf' };
createServer(async (req, res) => {
  try {
    let pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (pathname === '/home' || pathname === '/home/') pathname = '/home/index.html';
    else if (pathname === '/account' || pathname === '/account/') pathname = '/account/index.html';
    else if (pathname === '/play' || pathname === '/play/') pathname = '/play/index.html';
    if (pathname.endsWith('/')) pathname += 'index.html';
    const file = normalize(join(dist, pathname.replace(/^\/+/, '')));
    if (!file.startsWith(dist) || !existsSync(file)) throw new Error('Not found');
    const data = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'X-Content-Type-Options':'nosniff' });
    res.end(data);
  } catch {
    res.writeHead(404, { 'Content-Type':'text/plain; charset=utf-8' });
    res.end('Not found');
  }
}).listen(4173, () => console.log('An Old Longing 2014: http://localhost:4173'));

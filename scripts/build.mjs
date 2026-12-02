import { cp, mkdir, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
const root = process.cwd(), out = resolve(root, 'dist');
await rm(out, {recursive:true, force:true});
await mkdir(out, {recursive:true});
await cp(resolve(root, 'Vercel-Site'), out, {recursive:true});
await cp(resolve(root, 'account'), resolve(out, 'account'), {recursive:true});
console.log('Build complete: dist/ contains the original site and /account portal.');

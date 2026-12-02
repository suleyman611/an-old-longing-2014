import { cp, mkdir, rm } from 'node:fs/promises';
import { resolve, join } from 'node:path';

const root = process.cwd();
const out = resolve(root, 'dist');
const site = resolve(root, 'Vercel-Site');

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

// Keep the complete original game client, language pages and static assets.
await cp(site, out, { recursive: true });

// Keep the original game entry page available without replacing the new homepage.
const gameDir = join(out, 'game');
await mkdir(gameDir, { recursive: true });
await cp(join(site, 'index.html'), join(gameDir, 'index.html'));

// Publish the redesigned An Old Longing 2014 homepage at the domain root.
await cp(resolve(root, 'New-Site/index.html'), join(out, 'index.html'));
await cp(resolve(root, 'New-Site/config.js'), join(out, 'config.js'));

// Preserve the Supabase account portal and password-reset page.
await cp(resolve(root, 'account'), join(out, 'account'), { recursive: true });

console.log('Build complete: homepage=/, original game client=/game/, account portal=/account/.');

import { readFile, readdir, stat } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const publicDir = path.join(root, 'public');
for (const dir of ['public/js', 'scripts', 'tests']) {
  for (const file of await readdir(path.join(root, dir))) {
    if (/\.(m?js)$/.test(file)) execFileSync(process.execPath, ['--check', path.join(root, dir, file)], { stdio: 'pipe' });
  }
}
for (const file of await readdir(path.join(root, 'netlify/functions'))) {
  if (/\.mjs$/.test(file)) execFileSync(process.execPath, ['--check', path.join(root, 'netlify/functions', file)], { stdio: 'pipe' });
}
const html = await readFile(path.join(publicDir, 'index.html'), 'utf8');
for (const match of html.matchAll(/(?:src|href)="([^"#]+)"/g)) {
  if (/^(?:https?:|data:|mailto:)/.test(match[1])) continue;
  await stat(path.join(publicDir, match[1]));
}
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
if (new Set(ids).size !== ids.length) throw new Error('Hay IDs HTML duplicados.');
const manifest = JSON.parse(await readFile(path.join(publicDir, 'manifest.webmanifest'), 'utf8'));
for (const icon of manifest.icons) await stat(path.join(publicDir, icon.src));
JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
console.log('Correcto: sintaxis JavaScript, recursos HTML, IDs y manifiesto.');

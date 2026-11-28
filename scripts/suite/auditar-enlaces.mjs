import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const dist = path.join(root, 'dist');

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (['assets', 'wasm', 'libreoffice-wasm', 'locales', 'images', 'blog'].includes(entry.name)) continue;
      out.push(...walk(full));
    } else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

const clickable = [];
const metaOnly = new Map();
for (const file of walk(dist)) {
  const rel = path.relative(dist, file);
  const html = fs.readFileSync(file, 'utf8');
  for (const match of html.matchAll(/<a\b[^>]*\bhref=["'](https?:[^"']+)["'][^>]*>/gi)) {
    clickable.push({ page: rel, url: match[1] });
  }
  for (const match of html.matchAll(/https?:\/\/[^"'<\s]+/gi)) {
    const url = match[0].replace(/[),.]+$/, '');
    let host = '?';
    try {
      host = new URL(url).host;
    } catch {}
    if (['www.w3.org', 'schema.org'].includes(host)) continue;
    metaOnly.set(host, (metaOnly.get(host) || 0) + 1);
  }
}

console.log('ENLACES_CLICABLES', clickable.length);
for (const item of clickable) console.log(`${item.page}\t${item.url}`);
console.log('HOSTS_EN_HTML');
for (const [host, count] of [...metaOnly.entries()].sort((a, b) => b[1] - a[1])) {
  console.log(`${count}\t${host}`);
}

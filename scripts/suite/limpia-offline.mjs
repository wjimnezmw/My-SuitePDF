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
      if (['assets', 'wasm', 'libreoffice-wasm', 'locales', 'images'].includes(entry.name)) continue;
      out.push(...walk(full));
    } else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

let files = 0;
let links = 0;
let meta = 0;

for (const file of walk(dist)) {
  const before = fs.readFileSync(file, 'utf8');
  let html = before;

  html = html.replace(
    /<a\b[^>]*\bhref=["']https?:\/\/[^"']+["'][^>]*>([\s\S]*?)<\/a>/gi,
    (_full, inner) => {
      links += 1;
      return `<span class="suite-link-offline">${inner}</span>`;
    }
  );

  html = html.replace(
    /<(link|meta)\b([^>]*?)(href|content)=(["'])https:\/\/(?:www\.)?bentopdf\.com[^"']*\4([^>]*)\/?>/gi,
    (full) => {
      meta += 1;
      return `<!-- offline: removed bentopdf.com metadata -->`;
    }
  );

  html = html.replace(/"sameAs"\s*:\s*\[[^\]]*\]/g, '"sameAs": []');

  html = html.replace(
    /https:\/\/cdn\.jsdelivr\.net\/npm\/@bentopdf\/pymupdf-wasm@[^"'<\s]+/g,
    '/wasm/pymupdf/'
  );
  html = html.replace(
    /https:\/\/cdn\.jsdelivr\.net\/npm\/@bentopdf\/gs-wasm@[^"'<\s]+/g,
    '/wasm/gs/'
  );
  html = html.replace(
    /https:\/\/cdn\.jsdelivr\.net\/npm\/coherentpdf@[^"'<\s]+/g,
    '/wasm/cpdf/'
  );

  if (html !== before) {
    fs.writeFileSync(file, html);
    files += 1;
  }
}

console.log(
  `Páginas limpiadas: ${files}. Enlaces externos quitados: ${links}. Metadatos bentopdf.com anulados: ${meta}.`
);

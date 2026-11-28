import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';
import { processPage } from '../content-segments.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const dist = path.join(root, 'dist');
const contentPath = path.join(root, 'translations', 'es', 'content.json');
const content = JSON.parse(fs.readFileSync(contentPath, 'utf8'));

function htmlFiles(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'blog' || entry.name === 'assets' || entry.name === 'docs') continue;
      files.push(...htmlFiles(full));
    } else if (entry.name.endsWith('.html')) {
      files.push(full);
    }
  }
  return files;
}

let pages = 0;
let translated = 0;
for (const file of htmlFiles(dist)) {
  const name = path.basename(file, '.html');
  const dom = new JSDOM(fs.readFileSync(file, 'utf8'));
  const document = dom.window.document;
  document.documentElement.lang = 'es';
  const stats = processPage(document, name, {
    translate: (id) => content[id] || null,
  });
  fs.writeFileSync(file, dom.serialize());
  dom.window.close();
  pages += 1;
  translated += stats.translated;
}

console.log(`Páginas revisadas: ${pages}. Textos pasados al español: ${translated}.`);

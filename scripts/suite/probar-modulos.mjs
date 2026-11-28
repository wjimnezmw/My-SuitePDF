import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const dist = path.join(root, 'dist');
const base = process.env.SUITE_URL || 'http://127.0.0.1:8080';

const pages = fs
  .readdirSync(dist)
  .filter((name) => name.endsWith('.html'))
  .sort();

const failures = [];
const englishFaqs = [];
const assetCache = new Map();

function localUrl(src) {
  if (!src || src.startsWith('data:') || src.startsWith('http://') || src.startsWith('https://')) return null;
  const clean = src.split('?')[0].split('#')[0];
  if (!clean.startsWith('/')) return null;
  return clean;
}

async function statusOf(urlPath) {
  if (assetCache.has(urlPath)) return assetCache.get(urlPath);
  const pending = fetch(base + urlPath, { method: 'GET' }).then((response) => {
    response.body?.cancel();
    return response.status;
  });
  assetCache.set(urlPath, pending);
  return pending;
}

for (const page of pages) {
  const urlPath = page === 'index.html' ? '/' : `/${page}`;
  const response = await fetch(base + urlPath);
  const html = await response.text();
  if (response.status !== 200) {
    failures.push(`${page}: HTTP ${response.status}`);
    continue;
  }
  if (!html.includes('<h1') && page !== '404.html') {
    failures.push(`${page}: abre, pero no tiene título de herramienta`);
  }
  if (page !== '404.html' && !html.includes('logo-mcv.png')) {
    failures.push(`${page}: no muestra el logo de Monómeros`);
  }

  const assets = new Set();
  for (const match of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
    const url = localUrl(match[1]);
    if (url && (url.startsWith('/assets/') || url.startsWith('/images/') || url.startsWith('/suite-tema.css') || url.startsWith('/locales/'))) {
      assets.add(url);
    }
  }
  for (const asset of assets) {
    const status = await statusOf(asset);
    if (status !== 200) failures.push(`${page}: falta ${asset} (HTTP ${status})`);
  }

  for (const match of html.matchAll(/<summary class="faq-d-q">([\s\S]*?)<\/summary>/g)) {
    const question = match[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    if (/^(Does|Can |Why |What |How |Is |Are |Will |Where |When |Advanced|The |If |My )/i.test(question)) {
      englishFaqs.push(`${page}: ${question}`);
    }
  }
}

const engines = [
  '/wasm/pymupdf/dist/index.js',
  '/wasm/gs/gs.js',
  '/wasm/cpdf/coherentpdf.browser.min.js',
  '/wasm/ocr/worker.min.js',
  '/libreoffice-wasm/soffice.js',
  '/libreoffice-wasm/soffice.wasm.gz',
  '/libreoffice-wasm/soffice.data.gz',
];
for (const engine of engines) {
  const status = await statusOf(engine);
  if (status !== 200) failures.push(`motor: falta ${engine} (HTTP ${status})`);
}

console.log(`Páginas probadas: ${pages.length}`);
console.log(`Fallos: ${failures.length}`);
for (const line of failures) console.log(`FALLO ${line}`);
console.log(`Preguntas que no quedaron en español: ${englishFaqs.length}`);
for (const line of englishFaqs) console.log(`IDIOMA ${line}`);
if (failures.length > 0) process.exitCode = 1;

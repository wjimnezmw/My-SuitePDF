import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const wasmDir = path.join(root, 'public', 'wasm');
const cacheDir = path.join(root, 'scripts', 'suite', '.cache');

const packs = [
  { spec: '@bentopdf/pymupdf-wasm@0.11.16', name: 'pymupdf' },
  { spec: '@bentopdf/gs-wasm@0.1.1', name: 'gs' },
  { spec: 'coherentpdf@2.5.5', name: 'cpdf' },
  { spec: 'tesseract.js@7.0.0', name: 'tesseract' },
  { spec: 'tesseract.js-core@7.0.0', name: 'tesseract-core' },
  { spec: '@embedpdf/fonts-latin@1.0.0', name: 'embedpdf-latin' },
];

function ready() {
  const files = [
    'pymupdf/dist/index.js',
    'gs/gs.js',
    'cpdf/coherentpdf.browser.min.js',
    'ocr/worker.min.js',
    'ocr/core/package.json',
    'ocr/lang-data/spa.traineddata.gz',
    'ocr/lang-data/eng.traineddata.gz',
    'ocr/fonts/NotoSans-Regular.ttf',
    'embedpdf/fonts-latin@1.0.0/fonts/NotoSans-Regular.ttf',
  ];
  return files.every((rel) => fs.existsSync(path.join(wasmDir, rel)));
}

const npmCli = path.join(path.dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js');

function run(cmd, args, cwd) {
  execFileSync(cmd, args, { cwd, stdio: 'inherit' });
}

function npmPack(spec) {
  run(process.execPath, [npmCli, 'pack', spec, '--pack-destination', cacheDir], root);
}

function extract(tgz, dest) {
  fs.rmSync(dest, { recursive: true, force: true });
  fs.mkdirSync(dest, { recursive: true });
  run('tar', ['-xzf', tgz, '-C', dest]);
  const pkg = path.join(dest, 'package');
  if (!fs.existsSync(pkg)) {
    throw new Error(`El paquete no trae carpeta package/: ${tgz}`);
  }
  return pkg;
}

async function download(url, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const response = await fetch(url);
  if (!response.ok || !response.body) {
    throw new Error(`No se pudo descargar ${url} (HTTP ${response.status})`);
  }
  await pipeline(Readable.fromWeb(response.body), fs.createWriteStream(dest));
}

function copyTree(from, to) {
  fs.mkdirSync(to, { recursive: true });
  fs.cpSync(from, to, { recursive: true });
}

if (ready()) {
  console.log('Los motores locales ya están en public/wasm.');
  process.exit(0);
}

fs.mkdirSync(cacheDir, { recursive: true });
fs.mkdirSync(wasmDir, { recursive: true });

for (const pack of packs) {
  console.log(`Descargando ${pack.spec}...`);
  npmPack(pack.spec);
}

function findTgz(prefix) {
  const hit = fs
    .readdirSync(cacheDir)
    .find((name) => name.startsWith(prefix) && name.endsWith('.tgz'));
  if (!hit) throw new Error(`No aparece el paquete ${prefix} en la caché`);
  return path.join(cacheDir, hit);
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'suitepdf-'));

console.log('Extrayendo PyMuPDF...');
copyTree(extract(findTgz('bentopdf-pymupdf-wasm-'), path.join(tmp, 'pymupdf')), path.join(wasmDir, 'pymupdf'));

console.log('Extrayendo Ghostscript...');
const gsPkg = extract(findTgz('bentopdf-gs-wasm-'), path.join(tmp, 'gs'));
const gsAssets = fs.existsSync(path.join(gsPkg, 'assets')) ? path.join(gsPkg, 'assets') : gsPkg;
copyTree(gsAssets, path.join(wasmDir, 'gs'));

console.log('Extrayendo CoherentPDF...');
const cpdfPkg = extract(findTgz('coherentpdf-'), path.join(tmp, 'cpdf'));
const cpdfDist = fs.existsSync(path.join(cpdfPkg, 'dist')) ? path.join(cpdfPkg, 'dist') : cpdfPkg;
copyTree(cpdfDist, path.join(wasmDir, 'cpdf'));

console.log('Extrayendo OCR...');
const tessPkg = extract(findTgz('tesseract.js-7.0.0'), path.join(tmp, 'tess'));
fs.mkdirSync(path.join(wasmDir, 'ocr'), { recursive: true });
fs.copyFileSync(path.join(tessPkg, 'dist', 'worker.min.js'), path.join(wasmDir, 'ocr', 'worker.min.js'));
copyTree(extract(findTgz('tesseract.js-core-'), path.join(tmp, 'tess-core')), path.join(wasmDir, 'ocr', 'core'));

const langDir = path.join(wasmDir, 'ocr', 'lang-data');
fs.mkdirSync(langDir, { recursive: true });
for (const lang of ['spa', 'eng']) {
  const url = `https://cdn.jsdelivr.net/npm/@tesseract.js-data/${lang}/4.0.0_best_int/${lang}.traineddata.gz`;
  console.log(`Descargando idioma OCR ${lang}...`);
  await download(url, path.join(langDir, `${lang}.traineddata.gz`));
}

console.log('Descargando fuente OCR Noto Sans...');
await download(
  'https://rawcdn.githack.com/googlefonts/noto-fonts/ffebf8c1ee449e544955a7e813c54f9b73848eac/hinted/ttf/NotoSans/NotoSans-Regular.ttf',
  path.join(wasmDir, 'ocr', 'fonts', 'NotoSans-Regular.ttf')
);

console.log('Extrayendo fuente del editor...');
const latinPkg = extract(findTgz('embedpdf-fonts-latin-'), path.join(tmp, 'latin'));
const latinFont = path.join(latinPkg, 'fonts', 'NotoSans-Regular.ttf');
if (!fs.existsSync(latinFont)) {
  throw new Error('No está NotoSans-Regular.ttf dentro de @embedpdf/fonts-latin');
}
const latinDest = path.join(wasmDir, 'embedpdf', 'fonts-latin@1.0.0', 'fonts');
fs.mkdirSync(latinDest, { recursive: true });
fs.copyFileSync(latinFont, path.join(latinDest, 'NotoSans-Regular.ttf'));

fs.rmSync(tmp, { recursive: true, force: true });

if (!ready()) {
  throw new Error('La extracción terminó, pero falta algún archivo de public/wasm');
}

console.log('Motores locales listos en public/wasm.');

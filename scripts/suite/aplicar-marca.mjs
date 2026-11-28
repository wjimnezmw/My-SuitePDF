import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const marcaDir = path.join(root, 'marca');
const temaPath = path.join(marcaDir, 'tema.json');

function readTema() {
  const tema = JSON.parse(fs.readFileSync(temaPath, 'utf8'));
  const colores = tema.colores || {};
  const required = ['fondo', 'texto', 'textoSecundario', 'acento', 'acentoHover'];
  for (const key of required) {
    if (!/^#[0-9a-fA-F]{6}$/.test(colores[key] || '')) {
      throw new Error(`marca/tema.json: colores.${key} debe ser un color #RRGGBB`);
    }
  }
  if (tema.colorLinea && !/^#[0-9a-fA-F]{6}$/.test(tema.colorLinea)) {
    throw new Error('marca/tema.json: colorLinea debe ser un color #RRGGBB');
  }
  for (const key of ['nombre', 'titulo', 'destacado', 'linea', 'mensaje', 'pie', 'fuente']) {
    if (!String(tema[key] || '').trim()) {
      throw new Error(`marca/tema.json: falta "${key}"`);
    }
  }
  return tema;
}

function cssEscape(value) {
  return String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

function isInside(parent, child) {
  const relative = path.relative(parent, child);
  return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative));
}

function resolveAsset(fileName) {
  const raw = String(fileName || '').replace(/\//g, path.sep);
  const fromProject = path.resolve(root, raw);
  const fromMarca = path.resolve(marcaDir, raw);
  if (isInside(path.join(root, '.mcv'), fromProject)) return fromProject;
  if (isInside(marcaDir, fromMarca)) return fromMarca;
  throw new Error(`Ruta de marca no permitida: ${fileName}`);
}

function copyAsset(fileName, targetName) {
  const source = resolveAsset(fileName);
  if (!fs.existsSync(source) || !fs.statSync(source).isFile()) {
    throw new Error(`No está el archivo de marca: ${fileName}`);
  }
  const ext = path.extname(source).toLowerCase();
  const allowed = new Set(['.svg', '.png', '.jpg', '.jpeg', '.webp', '.woff2']);
  if (!allowed.has(ext)) {
    throw new Error(`Formato no admitido (${ext}). Usa svg, png, jpg, webp o woff2.`);
  }
  const imagesDir = path.join(root, 'public', 'images');
  fs.mkdirSync(imagesDir, { recursive: true });
  const dest = path.join(imagesDir, `${targetName}${ext}`);
  for (const old of fs.readdirSync(imagesDir)) {
    if (old.startsWith(`${targetName}.`)) fs.rmSync(path.join(imagesDir, old));
  }
  fs.copyFileSync(source, dest);
  return `/images/${targetName}${ext}`;
}

function buildCss(tema, logoNote, fondoUrl, fontFace) {
  const c = tema.colores;
  const font = cssEscape(tema.fuente);
  const fondo = cssEscape(fondoUrl);
  return `${fontFace}
:root {
  --font-sans: "${font}", "Segoe UI", sans-serif !important;
  --suite-fondo: ${c.fondo};
  --suite-texto: ${c.texto};
  --suite-texto-2: ${c.textoSecundario};
  --suite-acento: ${c.acento};
  --color-indigo-300: ${c.acentoHover} !important;
  --color-indigo-400: ${c.acento} !important;
  --color-indigo-500: ${c.acento} !important;
  --color-indigo-600: ${c.acento} !important;
  --color-indigo-700: ${c.acentoHover} !important;
  --color-gray-300: ${c.textoSecundario} !important;
  --color-gray-400: ${c.textoSecundario} !important;
}

body,
body.lp {
  --lp-bg: ${c.fondo} !important;
  --lp-bg-2: ${c.fondo} !important;
  --lp-text: ${c.texto} !important;
  --lp-text-2: ${c.textoSecundario} !important;
  --lp-dim: ${c.textoSecundario} !important;
  --lp-accent: ${c.acento} !important;
  --lp-accent-hover: ${c.acentoHover} !important;
  --lp-accent-2: ${c.acentoHover} !important;
  --lp-accent-3: ${c.acentoHover} !important;
  --lp-white: ${c.texto} !important;
  --lp-display: "${font}", "Segoe UI", sans-serif !important;
  font-family: "${font}", "Segoe UI", sans-serif !important;
  color: ${c.texto} !important;
  background-color: ${c.fondo} !important;
  background-image:
    linear-gradient(color-mix(in srgb, ${c.fondo} 28%, transparent), color-mix(in srgb, ${c.fondo} 46%, transparent)),
    url("${fondo}") !important;
  background-size: cover !important;
  background-position: center !important;
  background-attachment: fixed !important;
}

.lp-hero-bg {
  background: none !important;
  background-image: none !important;
}

.lp-hero-bg i {
  display: none;
}

.lp-h1,
.lp-h2,
.lp-nav-logo,
.category-header,
#nav-brand,
#nav-brand a,
#footer-brand {
  font-family: "${font}", "Segoe UI", sans-serif !important;
  color: ${c.texto} !important;
}

.lp-sub,
.lp-check,
.tool-card,
#footer-copyright {
  color: ${c.textoSecundario} !important;
}

.lp-hero .lp-sub {
  width: fit-content;
  max-width: 100%;
  margin-right: auto !important;
  margin-left: auto !important;
  padding-bottom: 12px;
  border-bottom: 2px solid ${c.acento};
  color: ${c.acento} !important;
}

.lp-hero::before {
  background: radial-gradient(
    50% 42% at 50% 0%,
    color-mix(in srgb, ${c.acento} 28%, transparent),
    transparent 70%
  ) !important;
}

.lp-btn--primary {
  color: ${c.fondo};
}

.suite-hero-logo {
  display: block;
  width: min(220px, 41vw);
  height: auto;
  margin: 0 auto 22px;
  border-radius: 16px;
  overflow: hidden;
}

.lp-h1 .dim {
  color: ${cssEscape(tema.colorLinea || '#D6D1CA')} !important;
  font-family: "${font}", "Segoe UI", sans-serif !important;
}

.lp-h1 .dot {
  display: none;
}

.hide-section {
  display: none !important;
}

.lp .category-group {
  margin-top: 12px !important;
}

.lp .category-header {
  justify-content: flex-start !important;
  gap: 14px !important;
  margin: 0 !important;
  padding: 15px 16px !important;
  border: 1px solid color-mix(in srgb, ${c.acento} 32%, transparent) !important;
  border-radius: 16px !important;
  background: color-mix(in srgb, ${c.fondo} 78%, transparent) !important;
  backdrop-filter: blur(10px);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.22);
  color: ${c.texto} !important;
  font-size: 1.05rem !important;
  font-weight: 650 !important;
  letter-spacing: 0.01em;
  transition: border-color 160ms ease, background 160ms ease;
}

.lp .category-header::before {
  content: "";
  width: 4px;
  height: 22px;
  border-radius: 999px;
  background: ${c.acento};
  flex: none;
}

.lp .category-header > span {
  margin-right: auto;
}

.lp .category-header:hover {
  border-color: ${c.acento} !important;
  background: color-mix(in srgb, ${c.fondo} 90%, transparent) !important;
  color: ${c.texto} !important;
}

.lp .category-chevron {
  display: inline-grid !important;
  place-items: center;
  width: 32px !important;
  height: 32px !important;
  border-radius: 999px;
  background: color-mix(in srgb, ${c.acento} 16%, transparent);
  color: ${c.acento} !important;
  flex: none;
}

.lp .category-chevron svg {
  width: 18px;
  height: 18px;
}

.lp .category-group:not(.collapsed) .category-tools {
  margin-top: 12px;
  border-radius: 16px;
  overflow: hidden;
}
`;
}

function fontFaceCss(tema) {
  const fileName = String(tema.fuenteArchivo || '').trim();
  if (!fileName) return '';
  const source = path.resolve(marcaDir, fileName);
  if (!source.startsWith(path.resolve(marcaDir) + path.sep)) {
    throw new Error('fuenteArchivo debe estar dentro de marca/');
  }
  if (path.extname(source).toLowerCase() !== '.woff2') {
    throw new Error('fuenteArchivo debe ser un .woff2');
  }
  if (!fs.existsSync(source)) {
    throw new Error(`No está marca/${fileName}`);
  }
  const fontsDir = path.join(root, 'public', 'fonts');
  fs.mkdirSync(fontsDir, { recursive: true });
  fs.copyFileSync(source, path.join(fontsDir, 'suite-fuente.woff2'));
  const family = cssEscape(tema.fuente);
  return `@font-face {
  font-family: "${family}";
  src: url("/fonts/suite-fuente.woff2") format("woff2");
  font-weight: 100 900;
  font-style: normal;
  font-display: swap;
}`;
}

function patchLocale(relPath, tema, messages) {
  const file = path.join(root, relPath);
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  data.hero = data.hero || {};
  data.hero.title = tema.titulo;
  data.hero.pdfToolkit = tema.destacado;
  data.hero.builtForPrivacy = tema.linea;
  data.compliance = data.compliance || {};
  data.compliance.processingLocal = messages.mensaje;
  data.tools = data.tools || {};
  data.tools.subtitle = messages.subtituloHerramientas || messages.mensaje;
  data.features = data.features || {};
  data.features.bentoPdf = tema.nombre;
  data.donation = data.donation || {};
  data.donation.message = messages.mensaje;
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
}

function patchStyles(css) {
  const file = path.join(root, 'src', 'css', 'styles.css');
  const source = fs.readFileSync(file, 'utf8');
  const start = '/* SUITE-PDF-TEMA:START */';
  const end = '/* SUITE-PDF-TEMA:END */';
  const block = `${start}\n${css}\n${end}`;
  if (!source.includes(start) || !source.includes(end)) {
    throw new Error('No está el bloque SUITE-PDF-TEMA en src/css/styles.css');
  }
  const next = source.replace(
    new RegExp(`${start}[\\s\\S]*?${end}`),
    block
  );
  fs.writeFileSync(file, next);
}

function patchTitle(nombre) {
  const file = path.join(root, 'index.html');
  const source = fs.readFileSync(file, 'utf8');
  const safe = String(nombre).replace(/[<>&]/g, '');
  const next = source.replace(/<title>[\s\S]*?<\/title>/, `<title>${safe}</title>`);
  fs.writeFileSync(file, next);
}

function writeEnv(tema, logoUrl) {
  const logoRel = logoUrl.replace(/^\//, '');
  const lines = [
    'VITE_DEFAULT_LANGUAGE=es',
    `VITE_BRAND_NAME=${tema.nombre}`,
    `VITE_BRAND_LOGO=${logoRel}`,
    `VITE_FOOTER_TEXT=${tema.pie}`,
    'VITE_WASM_PYMUPDF_URL=/wasm/pymupdf/',
    'VITE_WASM_GS_URL=/wasm/gs/',
    'VITE_WASM_CPDF_URL=/wasm/cpdf/',
    'VITE_TESSERACT_WORKER_URL=/wasm/ocr/worker.min.js',
    'VITE_TESSERACT_CORE_URL=/wasm/ocr/core',
    'VITE_TESSERACT_LANG_URL=/wasm/ocr/lang-data',
    'VITE_TESSERACT_AVAILABLE_LANGUAGES=spa,eng',
    'VITE_OCR_FONT_BASE_URL=/wasm/ocr/fonts',
    'VITE_EMBEDPDF_FONTS_URL=/wasm/embedpdf',
    'DISABLE_GITHUB_STARS=true',
    'SUITE_LOCK_LANGUAGE=true',
    '',
  ];
  fs.writeFileSync(path.join(root, '.env.production'), lines.join('\n'));
}

const tema = readTema();
const logoUrl = copyAsset(tema.logo || 'logo.svg', 'suite-logo');
const fondoUrl = copyAsset(tema.fondoImagen || 'fondo.svg', 'suite-fondo');
if (tema.logoSuperior) copyAsset(tema.logoSuperior, 'logo-mcv');
const css = buildCss(tema, logoUrl, fondoUrl, fontFaceCss(tema));
fs.writeFileSync(path.join(root, 'public', 'suite-tema.css'), css);
patchStyles(css);
patchLocale('public/locales/es/common.json', tema, {
  mensaje: tema.mensaje,
  subtituloHerramientas: tema.subtituloHerramientas,
});
patchLocale('public/locales/en/common.json', tema, {
  mensaje: tema.mensajeEn || 'Merge, split, sign, convert and much more in a single tool.',
  subtituloHerramientas:
    tema.subtituloHerramientasEn ||
    'Choose a tool. All the work stays on this computer, with no internet.',
});
patchTitle(tema.nombre);
writeEnv(tema, logoUrl);
console.log('Marca aplicada.');
console.log(`  Nombre: ${tema.nombre}`);
console.log(`  Logo: ${logoUrl}`);
console.log(`  Fondo: ${fondoUrl}`);
console.log(`  Fuente: ${tema.fuente}`);
console.log(`  Texto: ${tema.colores.texto}  Acento: ${tema.colores.acento}`);

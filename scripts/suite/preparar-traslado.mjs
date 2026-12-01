import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const reportPath = path.join(root, 'documentacion', 'INFORME_TRASLADO.txt');

const required = [
  ['dist/index.html', 'Portada construida'],
  ['dist/images/logo-mcv.png', 'Logo de Monómeros'],
  ['dist/images/suite-fondo.jpeg', 'Fondo de la portada'],
  ['dist/suite-tema.css', 'Colores y tipografía'],
  ['dist/locales/es/common.json', 'Textos en español'],
  ['dist/wasm/pymupdf/dist/index.js', 'Motor PyMuPDF'],
  ['dist/wasm/gs/gs.js', 'Motor Ghostscript'],
  ['dist/wasm/cpdf/coherentpdf.browser.min.js', 'Motor CoherentPDF'],
  ['dist/wasm/ocr/worker.min.js', 'Motor OCR'],
  ['dist/libreoffice-wasm/soffice.js', 'Motor LibreOffice (Word/Excel)'],
  ['dist/libreoffice-wasm/soffice.wasm.gz', 'LibreOffice WASM'],
  ['dist/libreoffice-wasm/soffice.data.gz', 'LibreOffice data'],
  ['dist/merge-pdf.html', 'Módulo Fusionar PDF'],
  ['dist/word-to-pdf.html', 'Módulo Word a PDF'],
  ['scripts/suite/servir.mjs', 'Servidor local'],
  ['scripts/suite/crear-certificado.ps1', 'Creación de certificado'],
  ['iniciar.bat', 'Arranque manual'],
  ['servicio/instalar.bat', 'Instalación del servicio'],
  ['servicio/ejecutar.cmd', 'Ejecución del servicio'],
  ['servicio/estado.bat', 'Estado del servicio'],
  ['documentacion/LEEME.md', 'Índice de documentación'],
  ['documentacion/TRASLADO_LABORATORIO.md', 'Guía de traslado'],
  ['documentacion/INSTALACION_SERVIDOR.md', 'Guía de instalación'],
  ['documentacion/PRESENTACION_SUITE_PDF.md', 'Documento de presentación'],
  ['documentacion/PRESENTACION_EJECUTIVA.md', 'Presentación ejecutiva'],
  ['documentacion/INSTALACION_ALMALINUX.md', 'Instalación AlmaLinux'],
  ['despliegue-almalinux/docker-compose.yml', 'Docker Compose AlmaLinux'],
  ['despliegue-almalinux/Dockerfile', 'Dockerfile AlmaLinux'],
  ['despliegue-almalinux/nginx-docker.conf', 'Nginx en contenedor'],
  ['LICENSE', 'Licencia AGPL'],
];

const optional = [
  ['node_modules', 'Dependencias (recomendado llevarlas)'],
  ['public/wasm', 'Motores de respaldo'],
  ['.mcv/Logo_MCV.png', 'Original del logo'],
  ['.mcv/Fondo1.jpeg', 'Original del fondo'],
  ['translations/es/content.json', 'Traducciones de preguntas frecuentes'],
];

function exists(relative) {
  return fs.existsSync(path.join(root, relative));
}

function folderSizeMb(relative) {
  const full = path.join(root, relative);
  if (!fs.existsSync(full)) return 0;
  let total = 0;
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const next = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(next);
      else total += fs.statSync(next).size;
    }
  };
  if (fs.statSync(full).isDirectory()) walk(full);
  else total = fs.statSync(full).size;
  return total / (1024 * 1024);
}

const missing = [];
const lines = [];
lines.push('Informe de traslado — Suite PDF');
lines.push(`Fecha: ${new Date().toLocaleString('es-CO')}`);
lines.push(`Carpeta: ${root}`);
lines.push('');
lines.push('Obligatorios');
for (const [relative, label] of required) {
  const ok = exists(relative);
  lines.push(`${ok ? 'OK' : 'FALTA'}  ${label}  (${relative})`);
  if (!ok) missing.push(relative);
}
lines.push('');
lines.push('Recomendados');
for (const [relative, label] of optional) {
  lines.push(`${exists(relative) ? 'OK' : 'FALTA'}  ${label}  (${relative})`);
}
lines.push('');
lines.push('Tamaños aproximados');
for (const folder of ['dist', 'node_modules', 'public/wasm', 'public/libreoffice-wasm', 'documentacion', 'servicio']) {
  lines.push(`${folderSizeMb(folder).toFixed(1).padStart(8)} MB  ${folder}`);
}
lines.push('');
if (exists('certs')) {
  lines.push('AVISO: existe la carpeta certs. Bórrela en el laboratorio antes del primer arranque.');
} else {
  lines.push('OK: no hay carpeta certs (se creará en el laboratorio).');
}
lines.push('');
if (missing.length) {
  lines.push(`RESULTADO: NO LISTO. Faltan ${missing.length} elemento(s).`);
} else {
  lines.push('RESULTADO: LISTO PARA TRASLADAR.');
  lines.push('Copie la carpeta SuitePDF completa. En el laboratorio use servicio\\instalar.bat o iniciar.bat.');
  lines.push('Siga documentacion\\TRASLADO_LABORATORIO.md');
}

fs.mkdirSync(path.dirname(reportPath), { recursive: true });
fs.writeFileSync(reportPath, `${lines.join('\n')}\n`, 'utf8');
console.log(lines.join('\n'));
if (missing.length) process.exitCode = 1;

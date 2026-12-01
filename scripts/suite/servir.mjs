import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const dist = path.join(root, 'dist');
const certDir = path.join(root, 'certs');
const port = Number(process.env.SUITE_PORT || 8080);
const tlsPort = Number(process.env.SUITE_TLS_PORT || 8443);

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.wasm': 'application/wasm',
  '.gz': 'application/octet-stream',
  '.data': 'application/octet-stream',
  '.pdf': 'application/pdf',
  '.ico': 'image/x-icon',
  '.map': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
};

const LANGUAGE_PREFIX =
  /^(?:zh-TW|ar|be|ca|da|de|en|es|fa|fr|id|it|ja|ko|nl|pl|pt|ru|sk|sv|tr|uk|vi|zh)(?:\/(.*))?$/;

function withoutLanguage(relative) {
  const match = relative.match(LANGUAGE_PREFIX);
  if (!match) return relative;
  return match[1] || '';
}

function decodePath(urlPath) {
  try {
    return decodeURIComponent(String(urlPath || '/').split('?')[0]);
  } catch {
    return null;
  }
}

function resolveFile(urlPath) {
  const decoded = decodePath(urlPath);
  if (decoded == null) return null;
  const clean = path.posix.normalize(decoded).replace(/^(\.\.(\/|\\|$))+/, '');
  const relative = withoutLanguage(clean.replace(/^[/\\]+/, ''));
  const candidates = [
    path.join(dist, relative),
    path.join(dist, `${relative}.html`),
    path.join(dist, relative, 'index.html'),
  ];
  for (const candidate of candidates) {
    const resolved = path.resolve(candidate);
    const distRoot = dist.endsWith(path.sep) ? dist : dist + path.sep;
    if (resolved !== dist && !resolved.startsWith(distRoot)) continue;
    if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) return resolved;
  }
  return null;
}

if (!fs.existsSync(path.join(dist, 'index.html'))) {
  console.error('No está dist/index.html. Ejecuta: node scripts/suite/construir.mjs');
  process.exit(1);
}

const isolationHeaders = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'no-referrer',
  'Cache-Control': 'no-cache',
};

function reject(res, status, body) {
  if (res.headersSent) {
    res.end();
    return;
  }
  const headers = { ...isolationHeaders, 'Content-Type': 'text/plain; charset=utf-8' };
  if (status === 405) headers.Allow = 'GET, HEAD';
  res.writeHead(status, headers);
  res.end(body);
}

function sendFile(req, res) {
  if (decodePath(req.url || '/') == null) {
    reject(res, 400, 'Solicitud no valida.');
    return;
  }
  const file = resolveFile(req.url || '/');
  if (!file) {
    const missing = path.join(dist, '404.html');
    res.writeHead(404, { ...isolationHeaders, 'Content-Type': 'text/html; charset=utf-8' });
    fs.createReadStream(fs.existsSync(missing) ? missing : path.join(dist, 'index.html')).pipe(res);
    return;
  }
  const ext = path.extname(file).toLowerCase();
  res.writeHead(200, { ...isolationHeaders, 'Content-Type': types[ext] || 'application/octet-stream' });
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  fs.createReadStream(file).pipe(res);
}

function handle(req, res, secure) {
  try {
    const method = String(req.method || 'GET').toUpperCase();
    if (method !== 'GET' && method !== 'HEAD') {
      reject(res, 405, 'Metodo no permitido.');
      return;
    }
    if (!secure) {
      const name = hostName(req);
      if (name === 'localhost' || name === '127.0.0.1') {
        sendFile(req, res);
        return;
      }
      if (!allowedRedirectHost(name, names) || /[\u0000-\u001F\u007F]/.test(name)) {
        reject(res, 400, 'Use la direccion del servidor.');
        return;
      }
      const raw = String(req.url || '/');
      if (!raw.startsWith('/') || /[\u0000-\u001F\u007F]/.test(raw)) {
        reject(res, 400, 'Direccion no valida.');
        return;
      }
      res.writeHead(302, {
        ...isolationHeaders,
        Location: `https://${name}:${tlsPort}${raw}`,
        'Cache-Control': 'no-cache',
      });
      res.end();
      return;
    }
    sendFile(req, res);
  } catch {
    reject(res, 400, 'Solicitud no valida.');
  }
}

function lanAddresses() {
  const addresses = [];
  for (const entries of Object.values(os.networkInterfaces())) {
    for (const entry of entries || []) {
      const ipv4 = entry.family === 'IPv4' || entry.family === 4;
      if (!ipv4 || entry.internal || entry.address.startsWith('169.254.')) continue;
      addresses.push(entry.address);
    }
  }
  return addresses;
}

function ensureCertificate(names) {
  fs.mkdirSync(certDir, { recursive: true });
  const passFile = path.join(certDir, 'clave.txt');
  const namesFile = path.join(certDir, 'nombres.txt');
  const pfx = path.join(certDir, 'suitepdf.pfx');
  const expected = names.join(',');
  if (!fs.existsSync(passFile)) fs.writeFileSync(passFile, crypto.randomBytes(24).toString('hex'));
  const current = fs.existsSync(namesFile) ? fs.readFileSync(namesFile, 'utf8').trim() : '';
  if (!fs.existsSync(pfx) || current !== expected) {
    const script = path.join(root, 'scripts', 'suite', 'crear-certificado.ps1');
    execFileSync(
      'powershell.exe',
      ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', script, '-OutDir', certDir, '-PassFile', passFile, '-Names', expected],
      { stdio: 'inherit' }
    );
    fs.writeFileSync(namesFile, expected);
  }
  return {
    pfx: fs.readFileSync(pfx),
    passphrase: fs.readFileSync(passFile, 'utf8').trim(),
  };
}

function hostName(req) {
  return String(req.headers.host || '').split(':')[0].replace(/^\[|\]$/g, '');
}

function allowedRedirectHost(name, names) {
  return names.includes(name);
}

const host = process.env.SUITE_HOST || '0.0.0.0';
const names = ['localhost', '127.0.0.1', ...lanAddresses()];
const tls = ensureCertificate(names);

const httpServer = http.createServer((req, res) => handle(req, res, false));

const httpsServer = https.createServer(
  { pfx: tls.pfx, passphrase: tls.passphrase },
  (req, res) => handle(req, res, true)
);

httpServer.listen(port, host, () => {
  console.log(`En este equipo, Word y Excel: http://127.0.0.1:${port}`);
});
httpsServer.listen(tlsPort, host, () => {
  console.log(`En este equipo, con cifrado: https://127.0.0.1:${tlsPort}`);
  for (const address of lanAddresses()) {
    console.log(`Desde otro computador (Word y Excel): https://${address}:${tlsPort}`);
  }
  console.log(`Certificado para los otros equipos: ${path.join(certDir, 'suitepdf.cer')}`);
  console.log('Instálelo en Equipos de confianza de cada computador. Déjelo abierto. Cierre esta ventana para detenerlo.');
});

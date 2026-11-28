import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

function run(command, args) {
  const result = spawnSync(command, args, {
    cwd: root,
    stdio: 'inherit',
    env: process.env,
    shell: false,
  });
  if (result.status !== 0) {
    process.exit(result.status || 1);
  }
}

function loadEnvFile(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split(/\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const index = trimmed.indexOf('=');
    if (index < 0) continue;
    process.env[trimmed.slice(0, index).trim()] = trimmed.slice(index + 1).trim();
  }
}

run(process.execPath, [path.join(root, 'scripts', 'suite', 'aplicar-marca.mjs')]);
loadEnvFile(path.join(root, '.env.production'));
process.env.NODE_OPTIONS = '--max-old-space-size=8192';
process.env.DISABLE_GITHUB_STARS = 'true';
process.env.SUITE_LOCK_LANGUAGE = 'true';

if (!fs.existsSync(path.join(root, 'node_modules', 'vite'))) {
  console.error('Falta node_modules. Ejecuta primero: npm ci');
  process.exit(1);
}

run(process.execPath, [path.join(root, 'scripts', 'generate-blog.mjs')]);
run(process.execPath, [path.join(root, 'scripts', 'generate-static-tool-links.mjs')]);
run(process.execPath, [path.join(root, 'node_modules', 'vite', 'bin', 'vite.js'), 'build']);
run(process.execPath, [path.join(root, 'scripts', 'suite', 'traducir-paginas.mjs')]);
run(process.execPath, [path.join(root, 'scripts', 'suite', 'limpia-offline.mjs')]);
console.log('Construcción lista en la carpeta dist.');

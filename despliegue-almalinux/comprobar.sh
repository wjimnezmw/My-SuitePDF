#!/usr/bin/env bash
# Comprueba que el paquete final trae la suite y que el contenedor responde.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BASE="${1:-http://127.0.0.1:8080}"

fail() { echo "FALTA: $1"; exit 1; }

[[ -f "$ROOT/dist/index.html" ]] || fail "dist/index.html"
[[ -f "$ROOT/dist/images/logo-mcv.png" ]] || fail "dist/images/logo-mcv.png"
[[ -f "$ROOT/dist/wasm/pymupdf/dist/index.js" ]] || fail "motor PyMuPDF"
[[ -f "$ROOT/dist/wasm/gs/gs.wasm" ]] || fail "motor Ghostscript"
[[ -f "$ROOT/dist/locales/es/common.json" ]] || fail "textos en español"
[[ -f "$ROOT/despliegue-almalinux/Dockerfile" ]] || fail "Dockerfile"

echo "Paquete local: completo."

if command -v curl >/dev/null 2>&1; then
  code="$(curl -s -o /dev/null -w '%{http_code}' "$BASE/" || true)"
  if [[ "$code" == "200" ]]; then
    echo "HTTP $BASE/ → 200"
    curl -sI "$BASE/" | grep -Ei 'HTTP/|cross-origin-|x-content-type' || true
  else
    echo "El paquete está completo. El servicio en $BASE aún no responde (código: ${code:-sin respuesta})."
  fi
fi

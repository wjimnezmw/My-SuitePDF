#!/usr/bin/env bash
# Instala Suite PDF en AlmaLinux 10 con nginx.
# Ejecutar como root desde la carpeta del proyecto o pasando la ruta.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DEST="${SUITEPDF_DEST:-/opt/suitepdf}"
NGINX_AVAILABLE="/etc/nginx/conf.d/suitepdf.conf"

if [[ "$(id -u)" -ne 0 ]]; then
  echo "Ejecute como root: sudo bash despliegue-almalinux/instalar.sh"
  exit 1
fi

if [[ ! -f "$ROOT/dist/index.html" ]]; then
  echo "Falta dist/index.html en $ROOT"
  echo "Copie al servidor la carpeta ya construida (con dist completa)."
  exit 1
fi

echo "Instalando dependencias (nginx)..."
dnf install -y nginx

echo "Copiando aplicación a $DEST ..."
mkdir -p "$DEST"
rsync -a --delete \
  --exclude '.git' \
  --exclude 'certs' \
  --exclude 'node_modules/.cache' \
  "$ROOT/" "$DEST/"

echo "Configurando nginx..."
cp "$DEST/despliegue-almalinux/nginx-suitepdf.conf" "$NGINX_AVAILABLE"
nginx -t
systemctl enable --now nginx
systemctl reload nginx

# Firewalld: solo si el proxy llega por la red (no por localhost)
if systemctl is-active --quiet firewalld; then
  echo "Abriendo puerto 8080 en firewalld (ajuste la zona si hace falta)..."
  firewall-cmd --permanent --add-port=8080/tcp || true
  firewall-cmd --reload || true
fi

echo
echo "Listo."
echo "  Local en el AlmaLinux:  http://127.0.0.1:8080"
echo "  El proxy/WAF debe apuntar a este host:8080 y enviar COOP/COEP al navegador."
echo "  Paso a paso: documentacion/GUIA_MONTAJE_ALMALINUX.md"
echo "  Ejemplo de cabeceras en el WAF: despliegue-almalinux/proxy-headers-ejemplo.conf"

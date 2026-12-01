# Instalación de Suite PDF en AlmaLinux 10

**Versión final.** El paso a paso de copia, arranque y prueba está en `documentacion/GUIA_MONTAJE_ALMALINUX.md`. Este archivo es el detalle de arquitectura, cabeceras y alternativas.

Misma suite que en Windows: marca Monómeros, español por defecto, inglés solo desde la portada, motores ya incluidos (sin internet al usarla) y sin la pantalla de configuración avanzada de motores.

Esta guía deja **la misma Suite PDF** (logo, fondo, MONÓMEROS, español, motores offline) en un servidor **AlmaLinux 10**, detrás de un **proxy reverso / WAF externo** que no está en la misma máquina.

**Recomendado en su entorno:** Docker (contenedor aislado). También se puede instalar nginx en el host (apartado 4B).

No hace falta reconstruir la aplicación en Linux si ya tiene la carpeta construida desde Windows (`dist` completa).

## 1. Arquitectura recomendada (Docker)

```text
Usuario (HTTPS)
    →  Proxy / WAF de la empresa (TLS, reglas)
        →  AlmaLinux 10 + Docker
            →  Contenedor suitepdf (nginx, puerto 8080)
                →  dist (misma suite afinada)
```

| Pieza | Rol |
| --- | --- |
| WAF / proxy externo | Termina HTTPS, filtra tráfico, reenvía a AlmaLinux:8080 |
| Docker en AlmaLinux | Aísla la suite del resto del servidor |
| Imagen `suitepdf-monomeros:final` | nginx + `dist` + cabeceras COOP/COEP |

Word y Excel **exigen HTTPS hacia el navegador** y las cabeceras COOP/COEP. Quien las debe entregar al cliente es el **WAF/proxy**, porque el navegador solo ve esa respuesta.

## 2. Qué copiar al servidor

Desde el equipo donde ya está Suite PDF, copie la carpeta del proyecto (o el zip del laboratorio) al AlmaLinux, por ejemplo a `/tmp/SuitePDF`.

**Obligatorio:**

- `dist/` (completa, con `wasm`, `libreoffice-wasm`, `images`, `locales`)
- `despliegue-almalinux/` (Dockerfile, compose, nginx)
- `documentacion/` (esta guía)

**No hace falta** en Docker:

- `node_modules`
- `certs` de Windows
- `iniciar.bat` / `servicio\` (son para Windows)

Espacio libre recomendado: **3 GB** o más (imagen + dist).

## 3. Requisitos en AlmaLinux 10

| Requisito | Detalle |
| --- | --- |
| Sistema | AlmaLinux 10 |
| Docker | Docker Engine + plugin Compose (`docker compose`) |
| Red | El WAF debe poder abrir TCP al puerto **8080** del AlmaLinux |
| Usuario | Instalación con `root` o un usuario en el grupo `docker` |
| SELinux | Con Docker suele bastar; si falla el bind del puerto, revise firewalld/SELinux |

No hace falta Node.js ni Office en el host. No use la imagen pública `bentopdf` de internet: esa **no** tiene la marca Monómeros ni esta afinación.

## 4. Instalación con Docker (recomendado)

### 4.1 Instalar Docker en AlmaLinux 10 (si no está)

```bash
sudo dnf install -y dnf-plugins-core
sudo dnf config-manager --add-repo https://download.docker.com/linux/centos/docker-ce.repo
sudo dnf install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin
sudo systemctl enable --now docker
sudo docker run --rm hello-world
```

(En algunos entornos corporativos Docker ya está instalado; omita este paso.)

### 4.2 Copiar la carpeta y levantar el contenedor

En el AlmaLinux, dentro de la carpeta Suite PDF (donde están `dist/` y `despliegue-almalinux/`):

```bash
cd /ruta/SuitePDF
sudo docker compose -f despliegue-almalinux/docker-compose.yml up -d --build
```

La primera vez construye la imagen local `suitepdf-monomeros:final` a partir de su `dist` (sin bajar BentoPDF de internet). Solo necesita red para traer la base `nginx:1.27-alpine` si esa imagen aún no está en el servidor.

Comandos útiles:

```bash
# Estado
sudo docker compose -f despliegue-almalinux/docker-compose.yml ps

# Logs
sudo docker compose -f despliegue-almalinux/docker-compose.yml logs -f

# Parar
sudo docker compose -f despliegue-almalinux/docker-compose.yml down

# Actualizar tras copiar un dist nuevo
sudo docker compose -f despliegue-almalinux/docker-compose.yml up -d --build
```

### 4.3 Comprobar en el servidor

```bash
curl -I http://127.0.0.1:8080/
curl -I http://127.0.0.1:8080/merge-pdf.html
```

Debe ver `HTTP/1.1 200` y cabeceras similares a:

```text
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
Cross-Origin-Resource-Policy: same-origin
X-Content-Type-Options: nosniff
```

### 4.4 Firewall

Si firewalld está activo y el WAF llega por red:

```bash
sudo firewall-cmd --permanent --add-port=8080/tcp
sudo firewall-cmd --reload
```

No publique 8080 a internet; solo el WAF debe exponer HTTPS.

## 4B. Instalación sin Docker (nginx en el host)

Solo si no pueden usar contenedores:

```bash
chmod +x despliegue-almalinux/instalar.sh
sudo bash despliegue-almalinux/instalar.sh
```

O manualmente con `nginx-suitepdf.conf` (ver archivos en `despliegue-almalinux/`).

## 6. Cabeceras (crítico)

### En AlmaLinux (nginx)

Con Docker, las cabeceras las pone `nginx-docker.conf` dentro del contenedor. En el host (sin Docker), las pone `nginx-suitepdf.conf`. Ambas incluyen:

| Cabecera | Valor | Para qué |
| --- | --- | --- |
| `Cross-Origin-Opener-Policy` | `same-origin` | Aislamiento del documento |
| `Cross-Origin-Embedder-Policy` | `require-corp` | Activa SharedArrayBuffer (Word/Excel) |
| `Cross-Origin-Resource-Policy` | `same-origin` | Recursos del mismo origen |
| `X-Content-Type-Options` | `nosniff` | Evita adivinar tipos MIME |
| `Cache-Control` | `no-cache` | Evita caché vieja en demos |

### En el proxy / WAF externo

El navegador **no** usa las cabeceras internas si el WAF las elimina. El área de infraestructura debe:

1. **Conservar o volver a poner** COOP, COEP y CORP en la respuesta HTTPS al cliente.
2. Servir la suite solo por **HTTPS** en la URL pública.
3. **No recomprimir** ni transformar `*.wasm.gz` y `*.data.gz` (LibreOffice).
4. Permitir archivos grandes en `/wasm/` y `/libreoffice-wasm/`.
5. No bloquear WebAssembly ni web workers en el WAF / CSP.

Hay un ejemplo comentado en:

`despliegue-almalinux/proxy-headers-ejemplo.conf`

### Comprobar desde un PC de usuario

Abra la URL pública HTTPS y, en las herramientas del navegador → Red → documento principal, verifique COOP y COEP. Luego pruebe **Word a PDF**.

Si unir PDF funciona pero Word falla, casi siempre faltan HTTPS o esas cabeceras en el WAF.

## 7. SELinux (si está enforcing)

```bash
getenforce
```

Si dice `Enforcing` y nginx no arranca o no sirve archivos:

```bash
sudo chcon -R -t httpd_sys_content_t /opt/suitepdf/dist
sudo setsebool -P httpd_can_network_connect 1
```

Si escucha en un puerto no estándar y SELinux lo bloquea, use `semanage port` o consulte al área de sistemas. En muchos laboratorios temporales se prueba primero con `Permissive` y luego se endurece.

## 8. Prefijos `/es/` y rutas

La suite en español puede pedir `/es/merge-pdf.html`. El nginx de esta carpeta **quita el prefijo de idioma** y sirve el archivo real, igual que el servidor de Windows. Fusionar PDF no debe dar 404.

## 9. Ocultar herramientas (opcional)

En Docker, cree o edite `dist/config.json` en la carpeta del proyecto **antes** de `docker compose ... --build`. En nginx del host, use `/opt/suitepdf/dist/config.json`:

```json
{
  "disabledTools": [
    "markdown-to-pdf",
    "pdf-to-markdown"
  ]
}
```

Use los nombres de archivo de la herramienta (sin `.html`). Tras guardar, recargue sin caché.

## 10. Actualizar la suite

Con Docker:

1. Copie el `dist/` nuevo al servidor (misma ruta del proyecto).
2. `sudo docker compose -f despliegue-almalinux/docker-compose.yml up -d --build`

Sin Docker (nginx en el host):

1. `sudo rsync -a ./dist/ /opt/suitepdf/dist/`
2. `sudo systemctl reload nginx`

No hace falta `npm` en el AlmaLinux si `dist` ya viene lista.

## 11. Alternativa: Node en lugar de nginx

Si prefieren el mismo motor que en Windows:

1. Instale Node.js 24 en AlmaLinux.
2. Ajuste `despliegue-almalinux/suitepdf.service` (usuario, rutas).
3. `systemctl enable --now suitepdf`

Sigue haciendo falta que el **WAF** entregue HTTPS + COOP/COEP al navegador. En Linux el certificado Windows (`.pfx`) no es el camino recomendado; deje el TLS en el proxy de la empresa.

## 12. Checklist final

En AlmaLinux:

- [ ] `docker compose -f despliegue-almalinux/docker-compose.yml ps` muestra el contenedor en marcha (o nginx del host activo)
- [ ] `curl -I http://127.0.0.1:8080/` → 200
- [ ] Cabeceras COOP / COEP presentes
- [ ] Puerto 8080 solo accesible desde el WAF / red interna

En el WAF:

- [ ] URL pública HTTPS
- [ ] Upstream al AlmaLinux:8080
- [ ] COOP / COEP / CORP llegan al navegador
- [ ] No se alteran `*.wasm.gz` / `*.data.gz`

En un PC de usuario:

- [ ] Portada con logo Monómeros y MONÓMEROS
- [ ] Fusionar PDF en español
- [ ] Word a PDF o Excel a PDF funciona por la URL HTTPS pública

## 13. Seguridad (lo mismo que en Windows)

- El PDF **no se sube** al servidor para procesarse; el trabajo es en el navegador.
- No hay usuario/contraseña en la suite: el control es red + WAF.
- No publique el puerto 8080 del AlmaLinux a internet; solo el WAF debe exponer HTTPS.
- Conserve `LICENSE` (AGPL-3.0) con el código/servidor.

## 14. Archivos de esta versión Linux

| Archivo | Uso |
| --- | --- |
| `despliegue-almalinux/docker-compose.yml` | Contenedor (recomendado) |
| `despliegue-almalinux/Dockerfile` | Imagen local con `dist` Monómeros |
| `despliegue-almalinux/nginx-docker.conf` | nginx dentro del contenedor |
| `despliegue-almalinux/proxy-headers-ejemplo.conf` | Notas para el WAF |
| `despliegue-almalinux/instalar.sh` | Alternativa: nginx en el host |
| `despliegue-almalinux/nginx-suitepdf.conf` | nginx en el host |
| `despliegue-almalinux/suitepdf.service` | Opcional: systemd + Node |
| `despliegue-almalinux/comprobar.sh` | Revisa que `dist` esté completa y que el puerto 8080 responda |
| `documentacion/GUIA_MONTAJE_ALMALINUX.md` | Paso a paso de montaje y puesta en marcha |
| `documentacion/AUDITORIA_Y_CORRECCIONES.md` | Resultados de la auditoría, correcciones y registro MDS-001 |
| `documentacion/INSTALACION_ALMALINUX.md` | Detalle de arquitectura, cabeceras y alternativas |

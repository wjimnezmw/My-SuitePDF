# Guía de montaje y puesta en marcha — Suite PDF en AlmaLinux 10

**Versión final.** Esta es la guía para copiar el paquete al servidor, levantar el contenedor y dejar la suite usable detrás del WAF de la empresa.

La suite que queda en marcha es la misma de Windows: marca Monómeros, español por defecto, inglés solo desde la portada, motores ya incluidos y sin internet mientras se usa. El PDF se procesa en el navegador; el servidor solo entrega los archivos.

Imagen Docker: `suitepdf-monomeros:final`  
Contenedor: `suitepdf`  
Puerto interno: **8080** (solo red interna y WAF)

No use la imagen pública `bentopdf` de internet. Esa imagen no trae la marca Monómeros ni esta versión.

```text
Usuario (HTTPS)
    →  Proxy / WAF de la empresa
        →  AlmaLinux 10
            →  Docker, contenedor suitepdf, puerto 8080
                →  carpeta dist
```

Word y Excel solo funcionan si el navegador recibe **HTTPS** y estas cabeceras:

- `Cross-Origin-Opener-Policy: same-origin`
- `Cross-Origin-Embedder-Policy: require-corp`
- `Cross-Origin-Resource-Policy: same-origin`

Esas cabeceras ya salen del contenedor. El WAF tiene que conservarlas o volver a añadirlas en la respuesta HTTPS. Si las quita, unir PDF puede funcionar y Word o Excel no.

---

## Paso 1. Llevar el paquete al AlmaLinux

En el equipo de origen está el zip `SuitePDF-Linux-final-….zip`. Cópielo al servidor, por ejemplo a `/tmp`.

Desde Windows (PowerShell), sustituya la IP y el usuario:

```powershell
scp "$env:USERPROFILE\Desktop\SuitePDF-Linux-final-*.zip" usuario@IP-DEL-ALMALINUX:/tmp/
```

En el AlmaLinux:

```bash
sudo mkdir -p /opt/suitepdf
sudo unzip -o /tmp/SuitePDF-Linux-final-*.zip -d /opt/suitepdf
cd /opt/suitepdf
ls dist/index.html despliegue-almalinux/docker-compose.yml
```

Deben existir `dist/` y `despliegue-almalinux/`. No hace falta copiar `node_modules`, certificados de Windows ni `iniciar.bat`.

Espacio libre recomendado en el servidor: **3 GB** o más.

## Paso 2. Comprobar que el paquete está completo

```bash
cd /opt/suitepdf
chmod +x despliegue-almalinux/comprobar.sh
bash despliegue-almalinux/comprobar.sh
```

Tiene que decir `Paquete local: completo.` En este momento el servicio todavía no responde: es normal. El script solo confirma que están la portada, el logo, los motores, el español y el Dockerfile.

## Paso 3. Instalar Docker (si el servidor aún no lo tiene)

Si `docker compose version` ya responde, pase al paso 4.

```bash
sudo dnf install -y dnf-plugins-core
sudo dnf config-manager --add-repo https://download.docker.com/linux/centos/docker-ce.repo
sudo dnf install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin
sudo systemctl enable --now docker
sudo docker run --rm hello-world
```

`hello-world` solo comprueba que Docker arranca. La suite no usa esa imagen.

No hace falta Node.js ni Office en el AlmaLinux.

## Paso 4. Construir la imagen y arrancar el contenedor

```bash
cd /opt/suitepdf
sudo docker compose -f despliegue-almalinux/docker-compose.yml up -d --build
```

La primera vez construye `suitepdf-monomeros:final` a partir de la carpeta `dist` de este paquete. La única descarga posible es la base `nginx:1.27-alpine`, y solo si esa imagen todavía no está en el servidor.

Compruebe que quedó en marcha:

```bash
sudo docker compose -f despliegue-almalinux/docker-compose.yml ps
```

El servicio `suitepdf` debe estar `running` (o `healthy` cuando el healthcheck ya pasó).

## Paso 5. Probar en el propio servidor

```bash
curl -I http://127.0.0.1:8080/
curl -I http://127.0.0.1:8080/merge-pdf.html
bash despliegue-almalinux/comprobar.sh
```

La portada y la herramienta de unir PDF deben responder `HTTP/1.1 200` con cabeceras parecidas a estas:

```text
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
Cross-Origin-Resource-Policy: same-origin
X-Content-Type-Options: nosniff
```

Si el código no es 200:

```bash
sudo docker compose -f despliegue-almalinux/docker-compose.yml logs --tail 80
```

## Paso 6. Dejar el puerto 8080 solo para el WAF

Si firewalld está activo y el WAF llega por la red:

```bash
sudo firewall-cmd --permanent --add-port=8080/tcp
sudo firewall-cmd --reload
```

El puerto 8080 es HTTP interno. No lo publique a internet. La URL que ven los usuarios la publica el WAF, en HTTPS.

Desde otro equipo de la red interna, sustituya la IP:

```bash
curl -I http://IP-DEL-ALMALINUX:8080/
```

## Paso 7. Apuntar el WAF al contenedor

En el proxy o WAF de la empresa:

1. La URL pública debe ser **HTTPS**.
2. El upstream es la IP del AlmaLinux, puerto **8080**.
3. Conserve o vuelva a añadir COOP, COEP y CORP en la respuesta que ve el navegador.
4. No recomprima ni transforme los archivos `*.wasm.gz` y `*.data.gz`.
5. Permita descargas grandes de `/wasm/` y `/libreoffice-wasm/`.
6. No bloquee WebAssembly ni los workers del navegador.

El ejemplo comentado está en `despliegue-almalinux/proxy-headers-ejemplo.conf`. Ese archivo no se instala en el AlmaLinux: es la nota para quien configura el WAF.

## Paso 8. Probar desde un PC de usuario

Abra la URL pública HTTPS.

1. La portada muestra el logo, **Suite PDF** y **MONÓMEROS**.
2. El texto de la portada está en español. El control de idioma (Español / English) solo aparece ahí.
3. Entre a **Unir PDF**, elija dos archivos y genere el resultado.
4. En las herramientas del navegador, pestaña Red, abra el documento principal y confirme COOP y COEP.
5. Pruebe **PDF a Word** o **Word a PDF** por esa misma URL HTTPS.

Si unir PDF funciona y Word o Excel fallan, al navegador no le está llegando HTTPS o le faltan COOP y COEP. Revise el WAF, no el contenedor: el paso 5 ya demostró que el AlmaLinux las envía.

## Paso 9. Operación del día a día

Siempre desde `/opt/suitepdf`:

```bash
# Estado
sudo docker compose -f despliegue-almalinux/docker-compose.yml ps

# Últimas líneas del registro
sudo docker compose -f despliegue-almalinux/docker-compose.yml logs --tail 100

# Parar
sudo docker compose -f despliegue-almalinux/docker-compose.yml down

# Volver a arrancar sin reconstruir
sudo docker compose -f despliegue-almalinux/docker-compose.yml up -d
```

Para sustituir esta versión por un paquete nuevo:

1. Pare el contenedor con `down`.
2. Reemplace `/opt/suitepdf` con el zip nuevo (conserve una copia del anterior por si hay que volver atrás).
3. Ejecute otra vez:

```bash
cd /opt/suitepdf
sudo docker compose -f despliegue-almalinux/docker-compose.yml up -d --build
```

No hace falta `npm` en el AlmaLinux. La carpeta `dist` ya viene construida.

El contenedor reinicia solo si el servidor se reinicia (`restart: unless-stopped`).

---

## Si algo no arranca

| Lo que se ve | Qué revisar |
| --- | --- |
| `Paquete local` dice `FALTA` | El zip no se descomprimió en la carpeta donde están `dist` y `despliegue-almalinux` juntos |
| `docker compose` no existe | Repita el paso 3. Hace falta el paquete `docker-compose-plugin` |
| No puede bajar `nginx:1.27-alpine` | El servidor no tiene esa imagen y no sale a internet. Cárguela antes con `docker load` |
| `curl` a `127.0.0.1:8080` no conecta | `docker compose … ps` y `logs`. El puerto publicado es 8080, no 80 |
| 200 en el servidor y 404 en `/es/…` | Use este nginx del paquete. Quita el prefijo de idioma y sirve el archivo real |
| Unir PDF bien, Word o Excel mal | En el navegador faltan HTTPS, COOP o COEP. Lo corrige el WAF |
| La página se ve sin marca o muy antigua | El navegador guardó una copia. Recargue sin caché |

SELinux en modo `Enforcing` no suele impedir este contenedor, porque los archivos van dentro de la imagen. `chcon` solo aplica a la instalación con nginx en el host (apartado siguiente).

---

## Alternativa: nginx en el host, sin Docker

Úsela solo si en ese servidor no pueden usar contenedores.

```bash
cd /opt/suitepdf
chmod +x despliegue-almalinux/instalar.sh
sudo bash despliegue-almalinux/instalar.sh
curl -I http://127.0.0.1:8080/
```

El script instala nginx, copia el paquete a `/opt/suitepdf` y publica el puerto 8080. El WAF sigue siendo quien entrega HTTPS y las cabeceras al navegador.

Para actualizar sin Docker:

```bash
sudo rsync -a /ruta/del/paquete/dist/ /opt/suitepdf/dist/
sudo systemctl reload nginx
```

---

## Checklist de puesta en marcha

En el AlmaLinux:

- [ ] `bash despliegue-almalinux/comprobar.sh` dice que el paquete está completo
- [ ] `docker compose … ps` muestra `suitepdf` en marcha
- [ ] `curl -I http://127.0.0.1:8080/` responde 200
- [ ] La respuesta incluye COOP, COEP y CORP
- [ ] El puerto 8080 no está publicado a internet

En el WAF:

- [ ] La URL pública es HTTPS
- [ ] El upstream apunta al AlmaLinux, puerto 8080
- [ ] COOP, COEP y CORP llegan al navegador
- [ ] `*.wasm.gz` y `*.data.gz` no se recomprimen

En un PC de usuario:

- [ ] Portada con logo Monómeros y la palabra MONÓMEROS
- [ ] Unir PDF funciona
- [ ] Word o Excel funcionan por la URL HTTPS pública

Más detalle de cabeceras, SELinux y archivos del paquete: `documentacion/INSTALACION_ALMALINUX.md`.

Resultados de la auditoría y correcciones aplicadas (MDS-001): `documentacion/AUDITORIA_Y_CORRECCIONES.md`.

# Suite PDF — resultados de auditoría y correcciones

**Metodología:** MDS-001, versión 1.0  
**Auditoría técnica:** skill Cloudflare `security-audit` (dos pasadas)  
**Producto:** Suite PDF, marca Monómeros  
**Imagen de este paquete:** `suitepdf-monomeros:final`  
**Fecha:** 30 de noviembre de 2026

Este documento va con el paquete de montaje en AlmaLinux 10. Resume qué se revisó, qué quedó confirmado, qué se corrigió y qué sigue pendiente. No es una certificación de seguridad.

## 1. Alcance

Se revisó el código propio de la suite:

- Servidor Windows `scripts/suite/servir.mjs`
- Contenedor AlmaLinux (`despliegue-almalinux`)
- Carga de motores en el navegador (`src/js/utils/wasm-provider.ts`)
- Idioma de la portada y los puntos donde el navegador inserta texto

No se auditó línea a línea el código de terceros: pdf.js, PyMuPDF, Ghostscript, LibreOffice y OCR. El WAF de la empresa no está en este repositorio.

## 2. Arquitectura revisada

```text
Usuario (HTTPS)
    →  WAF de la empresa
        →  AlmaLinux 10
            →  contenedor suitepdf, nginx, puerto 8080
                →  carpeta dist
```

En AlmaLinux el PDF no se procesa en el servidor. El contenedor solo entrega los archivos. El trabajo ocurre en el navegador. No hay usuario ni contraseña en la aplicación. El control de acceso es la red y el WAF.

El servidor Windows (`servir.mjs`) es otro camino, el del laboratorio. El contenedor de AlmaLinux no lo usa.

## 3. Hallazgos confirmados

| Huella | Gravedad MDS-001 | Dónde | Qué pasaba |
| --- | --- | --- | --- |
| `suitepdf.servir.unhandled-decode` | Alta | Solo el servidor Windows | Una ruta con codificación porcentual inválida no se controlaba. El proceso de Node podía cerrarse y la suite dejaba de responder. |
| `suitepdf.wasm.protocol-relative-url` | Media | Navegador, dentro de `dist` | Una URL de motor que empieza por dos barras se aceptaba como ruta local, se guardaba y luego se importaba. El navegador la resuelve en otro origen. |

No hubo hallazgos críticos.

Se revisaron y no se confirmaron: salir de la carpeta `dist` (el servidor Windows lo impide con un prefijo) y el clickjacking por cabeceras de marco (no hay sesión ni una acción de servidor que un marco pueda completar).

## 4. Correcciones aplicadas

### 4.1 Servidor Windows

Archivo: `scripts/suite/servir.mjs`. No entra en la imagen de AlmaLinux. Queda corregido por si ese mismo árbol se usa en Windows.

- La ruta se decodifica en un control. Si la codificación es inválida, la respuesta es 400 y el proceso sigue.
- Cualquier otro error de la petición también responde 400.
- Solo se aceptan GET y HEAD.
- Las respuestas llevan las mismas cabeceras de aislamiento que nginx, incluidas `X-Frame-Options: SAMEORIGIN` y `Referrer-Policy: no-referrer`.

### 4.2 Motores en el navegador

Archivos: `src/js/utils/wasm-provider.ts` y la prueba `src/tests/wasm-provider.test.ts`. El resultado está compilado en `dist`.

- Solo se acepta una ruta del propio sitio: una barra inicial, no dos, y sin barras invertidas.
- Una URL protocol-relativa se borra del almacenamiento y no se puede guardar.
- Las URL de CDN y de un host ajeno siguen siendo rechazadas.
- `http://localhost/...` sigue permitido.

Prueba de regresión: 25 pruebas de motores y de XSS, todas pasaron. `dist` se reconstruyó con idioma español bloqueado (`data-lock-language="1"`). El paquete `dist/assets/wasm-provider-D35fC0Rf.js` contiene el filtro de la doble barra.

### 4.3 Segunda pasada

La skill se ejecutó de nuevo sobre el código ya corregido.

- Los dos hallazgos confirmados quedaron cerrados: el fallo ya no está en el código actual.
- El confinamiento a `dist` sigue igual.
- El `docker-compose.yml` de la raíz del proyecto sigue apuntando a la imagen pública de BentoPDF. Este paquete no la usa. AlmaLinux debe arrancar con `despliegue-almalinux/docker-compose.yml`, imagen `suitepdf-monomeros:final`.

## 5. Pendiente

| Tema | Estado | Qué falta |
| --- | --- | --- |
| Cabeceras COOP, COEP y CORP en el navegador | Pendiente de verificación | El contenedor las envía. Hay que comprobar, en la URL pública HTTPS, que el WAF no las quite. Sin ellas, Word y Excel no arrancan. |
| Motores de terceros | Fuera de este alcance | pdf.js, PyMuPDF, Ghostscript, LibreOffice y OCR no se revisaron línea a línea. |

## 6. Registro MDS-001 de este paquete

| Control | Estado | Evidencia |
| --- | --- | --- |
| Arquitectura documentada | Cumple | `documentacion/INSTALACION_ALMALINUX.md` y `documentacion/GUIA_MONTAJE_ALMALINUX.md` |
| Modelo de amenazas | Cumple para este alcance | Este documento, sección 2 y 3 |
| Autenticación | No aplica | La suite no tiene cuentas. El acceso lo limita la red y el WAF. |
| Autorización | No aplica | No hay roles. Todos los clientes reciben los mismos archivos. |
| Protección de datos | Cumple | El PDF se procesa en el navegador. El contenedor no lo almacena. |
| Gestión de secretos | No aplica en el contenedor | La imagen no copia `certs` ni `.env`. El TLS lo termina el WAF. |
| Dependencias | Pendiente de verificación | Los motores van incluidos y sin red al usarlos. No hubo un informe aparte de dependencias de terceros. |
| Pruebas funcionales | Cumple en el alcance corregido | 25 pruebas de motores y XSS. La guía de montaje indica la prueba de Unir PDF y de Word o Excel. |
| Auditoría de seguridad | Cumple en el alcance de la sección 1 | Dos pasadas de `security-audit`. Este documento. |
| Liberación | Pendiente de verificación | Falta la comprobación de cabeceras en el WAF antes de dar la URL por cerrada. |

No se declara esta suite lista para producción según la sección 12 de MDS-001 hasta que el WAF entregue COOP, COEP y CORP al navegador.

## 7. Montaje

El paso a paso está en `documentacion/GUIA_MONTAJE_ALMALINUX.md`.

```bash
cd /opt/suitepdf
sudo docker compose -f despliegue-almalinux/docker-compose.yml up -d --build
curl -I http://127.0.0.1:8080/
```

La respuesta local debe ser `200` y debe incluir:

```text
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
Cross-Origin-Resource-Policy: same-origin
```

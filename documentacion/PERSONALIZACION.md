# Suite PDF

Suite local de herramientas PDF. El motor es [BentoPDF](https://github.com/alam00000/bentopdf) 2.8.11 (licencia AGPL-3.0). Los PDF se procesan en el navegador. Después de la preparación, la página no necesita internet.

Abre la suite con `iniciar.bat`. En este equipo: http://127.0.0.1:8080. Desde otro computador: https://IP:8443.

Para llevar el proyecto al laboratorio de la empresa: `TRASLADO_LABORATORIO.md` y `LEEME_LABORATORIO.txt` (esta misma carpeta).

## Cambiar la imagen, el mensaje, el fondo, la letra y los colores

1. Edita `marca/tema.json`.
2. Si quieres otro logo, sustituye `marca/logo.svg` (también vale png, jpg o webp) y pon el nombre del archivo en `"logo"`.
3. Si quieres otro fondo, sustituye `marca/fondo.svg` y pon el nombre en `"fondoImagen"`.
4. Ejecuta `personalizar.bat`.
5. Vuelve a construir: `node scripts/suite/construir.mjs`
6. Abre `iniciar.bat`.

Campos de `marca/tema.json`:

| Campo | Qué cambia |
| --- | --- |
| `nombre` | Nombre de la barra, el pie y la pestaña |
| `titulo`, `destacado`, `linea` | Las tres líneas grandes de la portada |
| `mensaje` | El texto debajo del título |
| `subtituloHerramientas` | El texto sobre la lista de herramientas |
| `pie` | La línea del pie de página |
| `fuente` | Nombre de la letra. En Windows, `Segoe UI` ya está instalada |
| `fuenteArchivo` | Un `.woff2` dentro de `marca/` si la letra no está en el equipo |
| `colores.fondo` | Color de fondo, formato `#RRGGBB` |
| `colores.texto` | Color de los títulos |
| `colores.textoSecundario` | Color del texto normal |
| `colores.acento` y `acentoHover` | Color de botones y enlaces |

La primera preparación (con internet) ya está hecha en este equipo si existen `node_modules`, `public/wasm` y `dist`. En otro computador sin internet, copia la carpeta completa, incluida `node_modules`, `public/wasm` y `dist`, y usa solo `iniciar.bat`.

## Preparar de nuevo, con internet

Estos pasos solo hacen falta si falta alguna carpeta:

```bat
npm ci
node scripts/suite/preparar-motores.mjs
node scripts/suite/construir.mjs
iniciar.bat
```

`preparar-motores.mjs` guarda PyMuPDF, Ghostscript, CoherentPDF, el OCR en español e inglés y la fuente del editor dentro de `public/wasm`.

## Qué no usa internet

Unir, dividir, comprimir, firmar, OCR en español e inglés y convertir documentos de oficina usan archivos de esta carpeta. El enlace Docs del menú apunta a la documentación pública de BentoPDF y no abre sin red. Úsalo en este mismo equipo por http://127.0.0.1:8080. En otra IP de la red, el navegador puede bloquear la conversión de Word y Excel.

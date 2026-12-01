# Qué afina este proyecto frente a la instalación anterior del laboratorio

Si en el laboratorio ya hay Docker Desktop y una instalación previa de BentoPDF, esa copia **no** es la misma que esta Suite PDF. La anterior suele ser la imagen o el sitio original. Esta carpeta es la versión afinada para Monómeros.

Use **esta** carpeta (`iniciar.bat`). No mezcle puertos con el contenedor viejo.

## 1. Diferencias importantes

| Tema | Instalación típica (Docker / BentoPDF) | Esta Suite PDF |
| --- | --- | --- |
| Marca | Logo y nombre BentoPDF | Logo Monómeros, fondo, MONÓMEROS, colores propios |
| Idioma | Inglés o mezcla; FAQ en inglés | Español en portada, herramientas y preguntas frecuentes |
| Menú comercial | Donar, Sponsor, Docs, Blog, redes | Quitados de la portada y del pie |
| Pie | Empresa, Legal, Síguenos (GitHub, Discord…) | Solo el logo de Monómeros |
| Motores offline | A menudo salen a CDN en la imagen comercial | WASM locales en `dist\wasm` y `dist\libreoffice-wasm` |
| Word / Excel desde otro PC | Falla por HTTP sin contexto seguro | HTTPS en 8443 + certificado interno |
| Arranque | `docker run` / imagen | `iniciar.bat` (Node.js, sin depender de Docker) |
| Documentación | Genérica de BentoPDF | Presentación, instalación y traslado para la empresa |

## 2. Seguridad: lo que ya está bien aquí

- El PDF **no se sube** al servidor para procesarse; el trabajo ocurre en el navegador.
- Los motores se sirven desde la carpeta local (sin internet en la operación diaria).
- El servidor no entrega rutas fuera de `dist` (bloquea `..`).
- Cabeceras de aislamiento: COOP, COEP, CORP.
- `X-Content-Type-Options: nosniff`.
- Desde otro PC, el acceso útil es por **HTTPS** (8443), necesario para Word y Excel.

## 3. Seguridad y acceso: lo que aún hay que cuidar en el laboratorio

| Punto | Riesgo | Qué hacer mañana |
| --- | --- | --- |
| Sin usuario ni contraseña | Quien llegue a la URL usa la suite | Solo red interna; no abrir a internet |
| Certificado propio | Aviso en el navegador; Word/Excel no arrancan | Instalar `certs\suitepdf.cer` en cada PC de demo, o usar certificado de la empresa |
| Escucha en `0.0.0.0` | Accesible desde la LAN | Firewall solo a la VLAN de usuarios; no publicar 8080/8443 |
| Sin registro de uso | No se audita quién convirtió qué | Aceptarlo en la demo; fase posterior si lo piden |
| Contenedor viejo aún corriendo | Confusión de puertos o dos versiones | Pare el Docker de BentoPDF antes de abrir `iniciar.bat` |

## 4. Interfaz: checklist de que desplegó **esta** versión

Si ve alguna de estas cosas, **no** es la versión afinada:

- Botones Donar / Sponsor
- Menú Inicio, Acerca de, Contacto, Licencias, Products, Docs, Blog en la portada
- Pie con GitHub, Discord, Instagram, LinkedIn o X
- Logo genérico de BentoPDF en lugar de Monómeros
- Preguntas frecuentes en inglés en Fusionar PDF

Si ve esto, **sí** es la versión correcta:

- Logo Monómeros arriba y abajo
- Línea MONÓMEROS
- Fondo fotográfico de la portada
- Mensaje: «Unir, dividir, firmar, convertir y mucho mas en una sola herramienta.»
- FAQ de Fusionar PDF en español
- En herramientas, solo el nombre Suite PDF arriba (vuelve a la portada)
- Multiherramienta y Constructor de flujos con el logo de Monómeros abajo (sin Inicio / Acerca de / Legal)

## 5. Acceso: orden correcto mañana

1. Pare el contenedor anterior de BentoPDF (Docker Desktop → Stop), para no pelear por puertos.
2. Confirme Node.js: `node -v` (ideal v24). Con Docker Desktop suele haber Node, pero confirme.
3. Descomprima **esta** carpeta. Borre `certs` si vino del PC de desarrollo.
4. Abra `iniciar.bat`.
5. Local: `http://127.0.0.1:8080`
6. Otros PC: `https://IP-DEL-LAB:8443` + instalar `suitepdf.cer`
7. Firewall en 8080 y 8443, solo red interna.

## 6. Qué afinar después de la demo (no bloquea presentar)

1. Sustituir el certificado propio por el de la autoridad interna de Monómeros (sin aviso en los clientes del dominio).
2. Si lo pide la empresa: acceso detrás del portal/VPN ya existente, o usuario/contraseña.
3. Pruebas con PDF, Word y Excel reales (unión, división, conversión).

## 7. Conclusión para la presentación

Para presentar, use **solo** esta Suite PDF afinada. La instalación Docker anterior puede quedar apagada. La seguridad del procesamiento (el archivo no sale del navegador) ya está; la seguridad de **quién puede abrir la URL** depende de la red interna y del firewall, no de un login dentro de la suite.

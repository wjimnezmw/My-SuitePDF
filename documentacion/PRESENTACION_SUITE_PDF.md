# Suite PDF — presentación, seguridad e instalación interna

Documento para sustentar la herramienta ante la empresa. Describe la suite tal como está hoy, el 8 de noviembre de 2026, en `D:\Proyectos_UE5\SuitePDF`.

Para llevarla al laboratorio de la empresa: `TRASLADO_LABORATORIO.md` (esta misma carpeta).

Para la reunión con dirección (sin tecnicismos): `PRESENTACION_EJECUTIVA.md`.

No es un certificado de auditoría ni una prueba de penetración. Es la revisión del modelo de datos, del servidor local y de los controles que sí están activos.

## 1. Qué se presenta

Suite PDF es un puesto interno de herramientas PDF con la imagen de Monómeros. El motor es BentoPDF 2.8.11, licencia AGPL-3.0. El procesamiento ocurre en el navegador de quien usa la página. El servidor solo entrega los archivos de la aplicación.

En la portada quedaron:

- Fondo `Fondo1.jpeg` y logo `Logo_MCV.png` de la carpeta `.mcv`
- Título Suite PDF y la línea MONÓMEROS
- Mensaje: «Unir, dividir, firmar, convertir y mucho mas en una sola herramienta.»
- Sin barra de Donar, Sponsor ni menú superior
- Sin opiniones de usuarios ni preguntas frecuentes
- Pie con el mismo logo de Monómeros de la portada. Las herramientas muestran solo el nombre Suite PDF, que vuelve a la portada

Dirección de demostración en este equipo: http://127.0.0.1:8080

Dirección cifrada en este equipo: https://127.0.0.1:8443

Dirección para otro computador de la red (Word y Excel): https://IP-DEL-SERVIDOR:8443

## 2. Argumento de sustentación

El problema que cubre es el uso de sitios públicos para unir, dividir, comprimir o convertir PDF de la empresa. En esos sitios el archivo sale de la organización.

Suite PDF evita ese envío. La persona abre la página interna, elige la herramienta y el archivo se procesa en su navegador. El servidor de la suite no recibe el PDF, no lo guarda y no tiene base de datos de documentos.

Beneficio para la presentación:

- El archivo no se carga a un proveedor externo para ser procesado.
- No hay cuenta ni correo para usar las herramientas.
- Los motores pesados (PyMuPDF, Ghostscript, CoherentPDF, LibreOffice y OCR en español e inglés) ya están dentro de la carpeta. La operación diaria no depende de internet.
- La portada ya está identificada como Monómeros.

Límite que hay que decir en la reunión: la privacidad es del procesamiento, no un control de acceso. Quien pueda abrir la dirección puede usar las herramientas. No hay usuario, contraseña ni registro de quién convirtió qué archivo.

## 3. Cómo viaja un archivo

1. El navegador pide a la suite solo páginas, scripts, estilos e imágenes.
2. La persona selecciona el PDF en su equipo.
3. El trabajo corre en ese navegador, con los motores que ya se descargaron de la propia suite.
4. El resultado se descarga en el mismo equipo.

El servidor ve la petición de la página. No ve el contenido del PDF.

Comprobado en esta instalación: la portada, Fusionar PDF y las rutas en español responden desde los archivos locales. Los motores de `public\wasm` y `dist\wasm` no salen a un CDN.

## 4. Revisión de seguridad

### Lo que sí protege

| Control | Estado |
| --- | --- |
| El PDF no se sube al servidor para procesarse | Activo. El servidor es de archivos estáticos. |
| Motores PDF y OCR servidos desde la misma carpeta | Activo. No dependen de jsDelivr en la operación normal. |
| Salida del servidor fuera de la carpeta `dist` | Bloqueada. Una ruta con `..` no se entrega. |
| Aislamiento del navegador para los motores | Activo. Se envían `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Embedder-Policy: require-corp` y `Cross-Origin-Resource-Policy: same-origin`. |
| Tipo de contenido forzado | Activo. `X-Content-Type-Options: nosniff`. |
| Páginas en español (`/es/...`) | Resuelven a la herramienta real. Ya no muestran 404. |

### Lo que no está y debe decirse

| Hueco | Efecto en la empresa | Qué hacer para producción |
| --- | --- | --- |
| No hay inicio de sesión | Cualquiera que alcance la dirección usa la suite | Publicarla solo en la red interna o detrás del acceso que ya use la empresa |
| El certificado interno es propio de Suite PDF | El navegador avisa y Word o Excel no arrancan hasta confiar en él | Instalar `certs\suitepdf.cer` en cada computador, o sustituirlo por el certificado de la empresa |
| Escucha en todas las interfaces del equipo (`0.0.0.0`, puerto 8080) | No queda limitada a este computador | En el servidor, abrir el puerto solo hacia la VLAN de usuarios |
| El firewall de Windows no quedó con una regla nueva | Hace falta administrador para crearla. Otro equipo puede no entrar hasta permitir los puertos 8080 y 8443 | Crear las reglas del apartado 5 |
| No hay registro de uso | No se puede auditar quién usó una herramienta | Si la empresa lo exige, va en una fase posterior. No existe hoy |

No se revisó cada motor PDF como si fuera una auditoría de código completa. La conclusión de esta fase es sobre el despliegue y el flujo del archivo.

## 5. Instalarla en un servidor de la empresa, tal como está

El procedimiento completo, con requisitos, copia de la carpeta, puertos y certificado, está en `INSTALACION_SERVIDOR.md`. El traslado al laboratorio y el checklist de la demo están en `TRASLADO_LABORATORIO.md`.

Sirve un Windows Server o un PC que quede encendido. No hace falta base de datos ni internet el día de la operación.

### Antes, con internet en el equipo donde ya está construida

La carpeta ya contiene `node_modules`, `dist`, `public\wasm` y `.mcv`. Copie esa carpeta completa. Si el servidor no tiene Node.js, copie también el instalador de Node.js 24 y ejecútelo una vez.

### En el servidor

1. Copie la carpeta, por ejemplo a `D:\SuitePDF`.
2. Instale Node.js si no está.
3. Abra una consola en esa carpeta y ejecute:

```bat
iniciar.bat
```

Ese archivo arranca `node scripts\suite\servir.mjs`. Deje la ventana abierta. Al cerrarla, la suite se apaga.

4. Desde el propio servidor abra http://127.0.0.1:8080
5. Desde un computador de usuario abra `https://IP-DEL-SERVIDOR:8443`

`iniciar.bat` abre dos direcciones. El puerto 8080 sigue sirviendo la suite en este mismo equipo. El puerto 8443 la sirve cifrada. Si alguien abre `http://IP-DEL-SERVIDOR:8080` desde otro computador, el navegador pasa solo a `https://IP-DEL-SERVIDOR:8443`.

La primera vez, el servidor crea `certs\suitepdf.cer` con el nombre del equipo y sus direcciones internas. Ese archivo hay que instalarlo en cada computador de usuario, en el almacén **Entidades de certificación raíz de confianza**. Sin ese paso el navegador avisa y Word o Excel no arrancan. En el computador del usuario:

1. Copie `certs\suitepdf.cer` desde el servidor.
2. Doble clic, elija **Instalar certificado**, **Equipo local** (o Usuario actual), **Colocar todos los certificados en el siguiente almacén**, **Entidades de certificación raíz de confianza**.
3. Cierre el navegador y vuelva a abrir `https://IP-DEL-SERVIDOR:8443`.

Si más adelante la empresa usa su propia autoridad de certificados, se puede sustituir `certs\suitepdf.pfx` por el certificado interno. El servicio ya exige las cabeceras que Word y Excel necesitan.

Si el otro computador no conecta, en el servidor abra PowerShell como administrador:

```powershell
New-NetFirewallRule -DisplayName "Suite PDF 8080" -Direction Inbound -Action Allow -Protocol TCP -LocalPort 8080 -Profile Private
New-NetFirewallRule -DisplayName "Suite PDF 8443" -Direction Inbound -Action Allow -Protocol TCP -LocalPort 8443 -Profile Private
```

Use el perfil que corresponda a la red interna. No publique los puertos 8080 ni 8443 hacia internet.

### Conversión de Word y Excel

Esa conversión se ejecuta dentro del navegador y el navegador solo la habilita en una página cifrada, o en `http://127.0.0.1` del propio equipo. Por eso desde otro computador la dirección correcta es `https://IP-DEL-SERVIDOR:8443`, con el certificado instalado. Unir, dividir, comprimir y firmar siguen disponibles también por la dirección cifrada.

### Qué no hay que hacer para la presentación

- No hace falta volver a ejecutar `npm ci` ni `construir.mjs` si se copia la carpeta ya construida.
- No hace falta salir a internet para abrir una herramienta.
- No sustituya `iniciar.bat` por un sitio público.

## 6. Guion breve para la reunión

1. Mostrar la portada con el fondo y el logo de Monómeros.
2. Abrir Fusionar PDF y decir que el archivo se elige en el equipo y no se envía al servidor.
3. Mostrar el mensaje de la herramienta: el archivo no sale del dispositivo.
4. Decir que el mismo puesto concentra unir, dividir, firmar, convertir y el resto de herramientas.
5. Cerrar con el límite: es una herramienta interna sin usuario. La protección es que el documento no sale, y la dirección debe quedar solo en la red de la empresa.

Frase de cierre sugerida:

> Suite PDF permite trabajar documentos en el navegador, dentro de la red, sin subirlos a un servicio externo. El servidor solo publica la aplicación. El acceso debe limitarse a la red interna porque la herramienta no pide contraseña.

## 7. Licencia

BentoPDF 2.8.11 está publicado con GNU AGPL-3.0. Esta carpeta es una versión modificada para Monómeros. Quien recibe la aplicación por la red debe poder obtener el código fuente correspondiente. Para un uso interno, la forma práctica es conservar esta misma carpeta y el archivo `LICENSE`, y no borrar los avisos de licencia. La decisión de usarla en producción le corresponde al área jurídica de la empresa. Este documento no reemplaza esa revisión.

## 8. Checklist de la demo

- [ ] `iniciar.bat` está abierto y la consola no se cerró
- [ ] http://127.0.0.1:8080 muestra logo, fondo y MONÓMEROS
- [ ] No aparecen Donar, Sponsor ni la barra Inicio / Acerca de / Blog
- [ ] Fusionar PDF abre sin error 404
- [ ] El computador de prueba está en la misma red si se usa la IP del servidor
- [ ] El puerto 8080 no está publicado a internet
- [ ] Desde otro computador se abre https://IP-DEL-SERVIDOR:8443 y `certs\suitepdf.cer` está instalado como raíz de confianza

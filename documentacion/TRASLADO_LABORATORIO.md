# Traslado de Suite PDF al laboratorio

Guía para llevar esta carpeta al laboratorio de la empresa y presentarla con la misma vista: logo, fondo, MONÓMEROS, textos en español y conversión de Word y Excel.

Fecha de esta guía: 8 de noviembre de 2026. Carpeta de origen: `D:\Proyectos_UE5\SuitePDF`.

## 1. Qué llevas

| Documento | Para qué |
| --- | --- |
| Este archivo | Pasos del traslado y de la demo |
| `INSTALACION_SERVIDOR.md` | Instalación detallada en el servidor |
| `PRESENTACION_SUITE_PDF.md` | Sustentación, seguridad y argumento para la reunión |
| `LEEME_LABORATORIO.txt` | Lista corta de traslado |
| `LEEME.md` | Índice de esta carpeta |

La aplicación ya está construida. En el laboratorio **no** hace falta internet, ni `npm ci`, ni `construir.mjs`.

## 2. Qué debe tener el computador del laboratorio

| Requisito | Detalle |
| --- | --- |
| Sistema | Windows 10, Windows 11 o Windows Server |
| Node.js | **24**. En este equipo está la v24.16.0. Lleve el instalador `.msi` de Node.js 24 en el USB |
| Disco libre | Al menos **4 GB** |
| Red | Misma red que los computadores de la presentación, o un switch local |
| IP | Preferible fija, o anotar la IP que asigne DHCP |
| Puertos | **8080** (este equipo) y **8443** (otros computadores). Si están ocupados, se cambian en `servicio\puertos.env` |
| Navegador | Edge o Chrome en el servidor y en los equipos de demo |

No hace falta Office, IIS, Docker ni base de datos. Word y Excel se convierten en el navegador.

## 3. Empaque desde este computador

1. Cierre la ventana de Suite PDF si está abierta (`iniciar.bat`), o deje solo una copia aparte; el empaquetado no necesita apagarla, pero evita bloquear archivos.
2. En la carpeta del proyecto ejecute el empaquetado limpio:

```bat
powershell -ExecutionPolicy Bypass -File scripts\suite\empaquetar-laboratorio.ps1
```

Eso comprueba la suite y crea en el Escritorio un zip `SuitePDF-laboratorio-FECHA.zip` **sin** la carpeta `certs`.

Si solo quiere comprobar sin comprimir:

```bat
node scripts\suite\preparar-traslado.mjs
```

**Qué lleva el zip:** `dist`, `node_modules`, `public`, `scripts`, `marca`, `.mcv`, `documentacion`, `servicio`, `translations`, `iniciar.bat`, `LEEME.txt`, `LICENSE`.

**Qué no lleva:** `certs` (se crea en el laboratorio al primer arranque).

Tamaño aproximado: **1,5 GB** (el zip puede pesar menos).

## 4. En el laboratorio, paso a paso

Si ya hay una instalación anterior de BentoPDF con Docker, deténgala antes (Docker Desktop → Stop). No es la misma versión. La comparación está en `COMPARACION_LABORATORIO.md`.

1. Confirme Node.js. Con Docker Desktop a menudo ya está. Compruebe:

```bat
node -v
```

Si no aparece v24, instale **Node.js 24**, cierre y abra una consola nueva. Compruebe de nuevo:

```bat
node -v
```

2. Copie la carpeta a una ruta corta, por ejemplo:

```text
D:\SuitePDF
```

3. Si existe `D:\SuitePDF\certs`, bórrela.

4. Forma recomendada (sin ventana de CMD): abra la carpeta `servicio` y haga doble clic en `instalar.bat` (administrador). La suite queda como servicio del sistema, arranca al encender el equipo y no deja ventana abierta.

   Compruebe con `servicio\estado.bat`. Para quitarlo: `servicio\desinstalar.bat`.

   Forma alternativa (con ventana): abra `iniciar.bat` y déjela abierta.

5. Si usó `iniciar.bat`, anote las direcciones de la consola. Con el servicio, use:

```text
http://127.0.0.1:8080
https://IP-DEL-LAB:8443
Certificado: D:\SuitePDF\certs\suitepdf.cer
```

El registro del servicio queda en `logs\servicio.log`.

6. En el propio laboratorio abra:

```text
http://127.0.0.1:8080
```

Debe verse el logo de Monómeros, MONÓMEROS, el fondo y el mensaje en español.

7. Abra el firewall (PowerShell como administrador), con los mismos puertos de `iniciar.bat`:

```powershell
New-NetFirewallRule -DisplayName "Suite PDF 8080" -Direction Inbound -Action Allow -Protocol TCP -LocalPort 8080 -Profile Private
New-NetFirewallRule -DisplayName "Suite PDF 8443" -Direction Inbound -Action Allow -Protocol TCP -LocalPort 8443 -Profile Private
```

Si la red del laboratorio aparece como pública:

```powershell
Get-NetConnectionProfile
```

y use `Public` en lugar de `Private` en las reglas.

8. En cada computador de la demo (o en el portátil del presentador, si va a mostrar desde otro equipo):

- Copie `certs\suitepdf.cer`
- Instálelo en **Entidades de certificación raíz de confianza**
- Cierre el navegador
- Abra `https://IP-DEL-LAB:8443`

Sin ese certificado el navegador avisa y Word o Excel no arrancan.

## 5. Otros puertos

Si 8080 o 8443 están ocupados, edite `servicio\puertos.env`:

```env
SUITE_PORT=8080
SUITE_TLS_PORT=8443
```

Si usa el servicio: `servicio\desinstalar.bat` y luego `servicio\instalar.bat`. Si usa `iniciar.bat`, ciérrelo y ábralo de nuevo. El firewall debe permitir los puertos nuevos.

## 6. Checklist de la presentación

En el servidor del laboratorio:

- [ ] `node -v` muestra v24
- [ ] Servicio instalado (`servicio\estado.bat`) o `iniciar.bat` abierto
- [ ] http://127.0.0.1:8080 muestra logo, fondo y MONÓMEROS
- [ ] No aparecen Donar, Sponsor ni el menú Inicio / Acerca de / Blog
- [ ] El pie muestra solo el logo de Monómeros
- [ ] Fusionar PDF abre en español, sin error 404
- [ ] Las preguntas frecuentes de Fusionar PDF están en español
- [ ] Los puertos del firewall están abiertos
- [ ] Los puertos 8080 y 8443 **no** están publicados a internet

Desde otro computador de la red (recomendado para Word y Excel):

- [ ] `certs\suitepdf.cer` está instalado como raíz de confianza
- [ ] Se abre `https://IP-DEL-LAB:8443` sin aviso de certificado, o se aceptó una sola vez tras instalar el `.cer`
- [ ] Word a PDF o Excel a PDF muestran la zona para soltar el archivo

Archivos de prueba sugeridos para la demo:

- [ ] Un PDF de 2 o 3 páginas (Fusionar, Dividir, Comprimir)
- [ ] Un Word `.docx` (Word a PDF)
- [ ] Un Excel `.xlsx` (Excel a PDF)

## 7. Guion breve el día de la reunión

1. Abrir la portada: logo, fondo, MONÓMEROS.
2. Abrir Fusionar PDF: «el archivo se elige aquí y no se envía al servidor».
3. Unir dos PDF y descargar el resultado.
4. Abrir Word a PDF desde `https://IP-DEL-LAB:8443` y convertir un `.docx`.
5. Cerrar: herramienta interna, sin subir documentos a un servicio externo; el acceso queda en la red de la empresa.

Documentos de apoyo en esta misma carpeta: `PRESENTACION_SUITE_PDF.md` y `PRESENTACION_EJECUTIVA.md`.

## 8. Si algo falla

| Síntoma | Qué revisar |
| --- | --- |
| `node` no se reconoce | Instalar Node.js 24 y abrir una consola nueva |
| La ventana se cierra al instante | Falta `dist\index.html`. Vuelva a copiar la carpeta completa |
| El servicio no responde | `servicio\estado.bat` y `logs\servicio.log`. Reinstale con `servicio\instalar.bat` |
| Otro PC no conecta | Firewall del laboratorio; misma red; usar la IP que imprime `iniciar.bat` |
| Aviso de certificado | Instalar `certs\suitepdf.cer` como raíz de confianza y cerrar el navegador |
| Word o Excel no convierten | Entrar por `https://IP:8443`, no por `http://IP:8080` |
| Error 404 en una herramienta | Confirmar que se copió toda la carpeta `dist` |
| La vista no es la de Monómeros | Falta `dist\images\logo-mcv.png` o `suite-fondo.jpeg`. Recopie `dist` |

## 9. Qué no hacer el día de la demo

- No publicar 8080 ni 8443 hacia internet.
- No borrar `LICENSE`.
- No ejecutar `npm ci` ni `construir.mjs` si la carpeta llegó completa.
- No reutilizar la carpeta `certs` de este PC de desarrollo.
- Si usa `iniciar.bat` (sin servicio), no cierre esa ventana durante la presentación.

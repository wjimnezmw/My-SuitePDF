# Instalación de Suite PDF en un servidor

Este documento deja la suite en otro computador, con la misma portada, el mismo logo, el mismo fondo y los mismos textos que tiene en el equipo donde se preparó.

La aplicación ya está construida. En el servidor no hace falta internet, ni volver a descargar motores, ni ejecutar `npm ci` ni `construir.mjs`.

## 1. Qué debe tener el servidor

| Requisito | Detalle |
| --- | --- |
| Sistema | Windows 10, Windows 11 o Windows Server |
| Node.js | Versión 24. Es el único programa que hay que instalar. El instalador puede copiarse desde el equipo donde ya está (`node -v` debe mostrar v24) |
| PowerShell | Ya viene con Windows. La primera ejecución crea el certificado interno |
| Disco libre | Unos 4 GB. La carpeta completa ocupa cerca de 1,5 GB |
| Red | Dirección IPv4 fija, o una reserva DHCP, en la red de la empresa |
| Puertos | 8080 y 8443 libres. Si están ocupados, se cambian en el apartado 4 |
| Sesión | Un usuario de Windows que pueda dejar una ventana abierta, o que inicie sesión al arrancar el equipo |

No hace falta base de datos, IIS, Docker ni Microsoft Office en el servidor. Word y Excel se convierten en el navegador de cada usuario.

En cada computador de usuario hace falta Microsoft Edge o Google Chrome actualizado.

Los puertos quedan solo para la red interna. No se publican hacia internet. La suite no pide usuario ni contraseña.

## 2. Qué se copia para que se vea igual

Copie la carpeta completa del proyecto, por ejemplo desde `D:\Proyectos_UE5\SuitePDF` hacia `D:\SuitePDF` en el servidor.

Esa copia ya trae la vista actual:

| Elemento | Dónde está |
| --- | --- |
| Logo de Monómeros | `dist\images\logo-mcv.png` |
| Fondo de la portada | `dist\images\suite-fondo.jpeg` |
| Colores, letra Segoe UI y logo redondeado | `dist\suite-tema.css` |
| Texto MONÓMEROS y el mensaje de la portada | `dist\locales\es\common.json` |
| Motores de PDF, OCR y conversión de Office | `dist\wasm` y `dist\libreoffice-wasm` |

Los originales de marca siguen en `.mcv\Logo_MCV.png`, `.mcv\Fondo1.jpeg` y `marca\tema.json`. No hace falta tocarlos para la instalación.

Deje fuera la carpeta `certs` del equipo de origen. Si viajó dentro de la copia, bórrela en el servidor antes del primer arranque. El certificado se crea en el servidor, con las direcciones de ese equipo. Un certificado de otro computador hace que el navegador rechace la página cifrada.

## 3. Instalación

1. En el servidor, instale Node.js 24. Cierre y vuelva a abrir la consola. Compruebe:

```bat
node -v
```

2. Deje la carpeta en `D:\SuitePDF`.
3. Si existe `D:\SuitePDF\certs`, bórrela.
4. Forma recomendada: en la carpeta `servicio`, ejecute `instalar.bat` como administrador. No deja ventana abierta y arranca al encender el equipo. Compruebe con `servicio\estado.bat`.
5. Forma alternativa: abra `iniciar.bat` y déjela abierta. Al cerrarla, la suite se apaga.

En el propio servidor abra:

```text
http://127.0.0.1:8080
```

En un computador de la red:

```text
https://IP-DEL-SERVIDOR:8443
```

## 4. Usar otros puertos

Edite `servicio\puertos.env`:

```env
SUITE_PORT=8080
SUITE_TLS_PORT=8443
```

- `SUITE_PORT` es la página de este mismo servidor: `http://127.0.0.1:8080`.
- `SUITE_TLS_PORT` es la página de los demás computadores: `https://IP-DEL-SERVIDOR:8443`.

Si cambió los puertos y usa el servicio: `servicio\desinstalar.bat` e `servicio\instalar.bat`. Si usa `iniciar.bat`, ciérrelo y ábralo de nuevo.

## 5. Permitir la entrada desde la red

En el servidor, PowerShell como administrador. Use los mismos puertos de `servicio\puertos.env`:

```powershell
New-NetFirewallRule -DisplayName "Suite PDF 8080" -Direction Inbound -Action Allow -Protocol TCP -LocalPort 8080 -Profile Private
New-NetFirewallRule -DisplayName "Suite PDF 8443" -Direction Inbound -Action Allow -Protocol TCP -LocalPort 8443 -Profile Private
```

Si la red del servidor aparece como pública, cambie `Private` por `Public`. Para ver el perfil:

```powershell
Get-NetConnectionProfile
```

## 6. Certificado en los computadores de usuario

Sin este paso el navegador muestra un aviso y Word o Excel no arrancan. Unir, dividir y firmar también se usan por la dirección cifrada.

1. Copie `D:\SuitePDF\certs\suitepdf.cer` a cada computador.
2. Doble clic, **Instalar certificado**.
3. Elija **Equipo local** si tiene permiso de administrador, o **Usuario actual**.
4. Elija **Colocar todos los certificados en el siguiente almacén**.
5. Elija **Entidades de certificación raíz de confianza**.
6. Cierre el navegador y abra de nuevo `https://IP-DEL-SERVIDOR:8443`.

Si más adelante cambia la dirección IP del servidor, borre `D:\SuitePDF\certs`, abra `iniciar.bat` para crear otro certificado e instale el `.cer` nuevo en los computadores.

Si la empresa entrega un certificado de su propia autoridad, sustituya `certs\suitepdf.pfx` y escriba la contraseña de ese archivo en `certs\clave.txt`. Conserve `certs\nombres.txt` si ya contiene las direcciones de este servidor. El servicio ya envía las cabeceras que Word y Excel necesitan.

## 7. Comprobar que quedó igual

En `https://IP-DEL-SERVIDOR:8443` debe verse:

- El logo de Monómeros arriba, con las esquinas redondeadas.
- El título Suite PDF y, debajo, MONÓMEROS.
- El fondo fotográfico de la portada.
- El texto: «Unir, dividir, firmar, convertir y mucho mas en una sola herramienta.»
- La portada sin la barra Donar / Sponsor y sin el menú Inicio, Acerca de, Contacto, Licencias, Products, Docs, Blog.
- Al abrir Fusionar PDF, la herramienta carga en español y no aparece error 404.

En el propio servidor, `http://127.0.0.1:8080` muestra la misma portada.

## 8. Servicio sin ventana

Use `servicio\instalar.bat` (administrador). Queda registrado como tarea del sistema `SuitePDF`, sin CMD visible. Para quitarlo: `servicio\desinstalar.bat`.

## 9. Licencia

BentoPDF 2.8.11 está publicado con GNU AGPL-3.0. Esta carpeta es la versión modificada para Monómeros. Conserve la carpeta completa y el archivo `LICENSE` en el servidor. La aceptación del uso interno corresponde al área jurídica de la empresa.

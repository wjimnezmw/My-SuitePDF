# Suite PDF — presentación para la dirección

Documento breve para explicar la herramienta sin detalles técnicos.

## Qué es

Suite PDF es un puesto interno de trabajo con documentos PDF, con la imagen de Monómeros. Permite unir, dividir, comprimir, firmar, convertir Word o Excel y muchas otras operaciones, **sin enviar los archivos a internet**.

## Por qué importa

Hoy, cuando alguien usa un sitio público para convertir un PDF, el documento sale de la empresa. Suite PDF evita ese riesgo: la persona abre la página interna, elige el archivo en su computador y el trabajo se hace ahí mismo. El servidor solo muestra la herramienta; **no recibe ni guarda el contenido del documento**.

## Qué ve el usuario

- Portada con el logo de Monómeros, el fondo institucional y la línea MONÓMEROS
- Mensaje claro: unir, dividir, firmar, convertir y mucho más en una sola herramienta
- Herramientas en español
- Sin botones de donación, redes sociales ni publicidad del producto original

## Cómo se usa en la empresa

1. Se instala en un computador o servidor de la red interna.
2. Se registra como servicio del sistema (sin dejar una ventana abierta) o se inicia con un acceso directo.
3. El usuario abre la dirección interna en el navegador.
4. Elige la herramienta y su archivo.
5. Descarga el resultado en su propio equipo.

Para Word y Excel desde otro computador, se usa la dirección segura de la suite (con certificado interno). Unir, dividir, comprimir y firmar también funcionan por esa misma dirección.

## Qué protege

| Pregunta | Respuesta |
| --- | --- |
| ¿El PDF se sube a un proveedor externo? | No |
| ¿Hace falta internet para trabajar el documento? | No, en el uso diario |
| ¿Quién puede usar la suite? | Quien pueda abrir la dirección interna |
| ¿Hay usuario y contraseña? | No. El control es de red: solo la red de la empresa |
| ¿Se registra quién convirtió cada archivo? | No, en esta versión |

## Límites que hay que decir con claridad

- No es un sistema de acceso con cuentas. La seguridad de quién entra depende de la red interna y del firewall.
- No publica la herramienta a internet.
- El certificado interno debe instalarse una vez en los computadores de demostración (o usarse el certificado de la empresa) para que no aparezca el aviso del navegador y para que Word y Excel funcionen desde otro equipo.

## Mensaje de cierre sugerido

> Suite PDF permite trabajar documentos dentro de la red de Monómeros, sin subirlos a un servicio externo. El archivo no sale del computador de la persona. El acceso debe permanecer solo en la red interna.

## Documentos de apoyo

| Documento | Público |
| --- | --- |
| Este archivo | Dirección / presentación ejecutiva |
| `PRESENTACION_SUITE_PDF.md` | Sustentación con más detalle |
| `TRASLADO_LABORATORIO.md` | Cómo instalarla en el laboratorio |
| `INSTALACION_SERVIDOR.md` | Pasos de instalación en el servidor |
| `COMPARACION_LABORATORIO.md` | Diferencia frente a una instalación anterior con Docker |
| `LEEME.md` | Índice de toda la documentación |
| `INSTALACION_ALMALINUX.md` | Si el servidor definitivo es AlmaLinux 10 con proxy/WAF |

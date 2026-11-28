# Documentación de Suite PDF (Monómeros)

Toda la documentación de esta versión afinada está en esta carpeta.

| Documento | Para qué |
| --- | --- |
| [PRESENTACION_EJECUTIVA.md](PRESENTACION_EJECUTIVA.md) | Presentación a dirección (sin tecnicismos) |
| [PRESENTACION_SUITE_PDF.md](PRESENTACION_SUITE_PDF.md) | Sustentación, seguridad e instalación interna |
| [TRASLADO_LABORATORIO.md](TRASLADO_LABORATORIO.md) | Llevar el proyecto al laboratorio y checklist de demo |
| [INSTALACION_SERVIDOR.md](INSTALACION_SERVIDOR.md) | Instalación detallada en un servidor Windows |
| [INSTALACION_ALMALINUX.md](INSTALACION_ALMALINUX.md) | AlmaLinux 10 con **Docker** (recomendado) o nginx, detrás de proxy/WAF |
| [COMPARACION_LABORATORIO.md](COMPARACION_LABORATORIO.md) | Diferencia frente a una instalación Docker anterior |
| [LEEME_LABORATORIO.txt](LEEME_LABORATORIO.txt) | Lista corta de traslado |
| [PERSONALIZACION.md](PERSONALIZACION.md) | Cambiar logo, fondo, colores y textos |
| [INFORME_TRASLADO.txt](INFORME_TRASLADO.txt) | Informe generado al comprobar el paquete |

## Arranque y servicio

| Ubicación | Uso |
| --- | --- |
| `..\iniciar.bat` | Arranque manual en Windows (deja una ventana abierta) |
| `..\servicio\` | Servicio en Windows (sin ventana) |
| `..\despliegue-almalinux\` | Docker Compose, Dockerfile, nginx y notas del WAF (AlmaLinux 10) |
| `..\personalizar.bat` | Aplicar cambios de marca (luego reconstruir) |

## Nota

La carpeta `docs\` del proyecto sigue siendo la documentación original de BentoPDF (varios idiomas). No hace falta para operar Suite PDF en la empresa. Use solo esta carpeta `documentacion\`.

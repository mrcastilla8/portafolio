# Comprobaciones de presentación y rendimiento

## Vista móvil de laboratorio

Chrome con perfil Pixel 7 emulado en Windows, CPU limitada a 4×, caché vacía, 150 ms de latencia y descarga limitada a 1,6 Mbit/s. Se sirvió la compilación local que combina el índice del PR de portada con los metadatos de esta fase. Se tomó una muestra por modo, 6,5 segundos después de DOMContentLoaded.

| Modo | LCP observado | Recursos transferidos en la portada | Canvas |
| --- | ---: | ---: | ---: |
| Movimiento normal, WebGL por software | 1.956 ms | 612.705 bytes | 1 |
| Movimiento reducido | 1.652 ms | 334.160 bytes | 0 |

En ambos modos se abrió BI-OLIST desde el índice y se alcanzó el enlace de evidencia. Son cifras de laboratorio de una sola sesión. La medición en Android físico sigue pendiente. El equipo no tenía un dispositivo conectado por ADB.

## Live Whisper

La captura por proceso y el historial PyQt6 se verificaron con voz sintética en Windows 11. Consulta [el procedimiento y el resultado](../public/proyectos/live-whisper-validacion.txt).

## Elementos pendientes

- CV. Incorporar el PDF cuando Marco facilite o valide el archivo vigente.
- Capturas. Confirmar cualquier permiso adicional aplicable a interfaces autenticadas e identidad institucional. Registrar las confirmaciones en [la revisión de publicación](FASE_2.md#revisión-de-publicación).

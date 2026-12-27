# Recorrido del portafolio

Base 9b59ed0. Ejecutar npm run build y npm run preview. En otra terminal, node scripts/medir-recorrido.mjs mide una pasada en Chrome sin WebGL con 120 avances, más un segundo de reposo. La suma de cambios de diseño sin entrada reciente es diagnóstica, no una medición de campo. Los intervalos superiores a 33,4 ms dependen de la carga del equipo.

| Base | Último LCP observado | Cambios de diseño | Intervalos largos | Tareas largas en reposo |
| --- | --- | --- | --- | --- |
| 1440 × 900 | 1460 ms | 0 | 1 | 0 |
| 390 × 844 | 1128 ms | 0 | 0 | 0 |

La prueba inicial de sensores falló en profile.spec.ts al leer el impulso del eje de profundidad. Las otras 31 pasaron.

## Referencias

[transitions.dev](https://github.com/Jakubantalik/transitions.dev) de Jakub Antalík inspira la dirección de Page side-by-side, la confirmación Success check y los cambios de icono y menú. Implementación propia con los tiempos semánticos de style.css para el portafolio. [Licencia de la referencia](https://github.com/Jakubantalik/transitions.dev/blob/main/LICENSE).

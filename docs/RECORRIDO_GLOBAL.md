# Lectura global y casos guiados

La entrega acumula el trabajo de las seis fases sobre 9b59ed0. Incorpora el estado c536b37 del PR #13. Las revisiones preliminares #14 a #18 comparten esa base. Revisar el conjunto antes de integrar para evitar aplicar cambios equivalentes más de una vez.

## Cómo se mide

La barra sigue la posición de la página al avanzar y retroceder, sin guardar lecturas. En la portada se llena cuando Contacto alcanza la cabecera o cuando se llega al final del documento, lo que ocurra primero. En cada caso de estudio se llena al llegar al pie. La selección y la pausa del carrusel son independientes.

## Contenido

Cada guía es una explicación ilustrativa. No captura audio, procesa documentos, efectúa llamadas ni modifica datos reales. Las atribuciones y fuentes ampliadas están en [APORTES.md](APORTES.md). Se contrastaron los cambios de [captura por proceso](https://github.com/mrcastilla8/Live-Whisper-Assistant/commit/f3e88474362a042268488e07fbb05d311fb09b1c), [cola de llamadas](https://github.com/mrcastilla8/Marketing-CRM/commit/b95c6e59f5b2ce5cce8d3c7345e40b055c027fde), [OCR](https://github.com/mrcastilla8/JP-SAC/commit/5ec5c225a66179cdd493d333dd7ed0731135562b) y [reanudación selectiva](https://github.com/Taller-SW-Web/G6-Productos-Ofertas-backend/pull/252).

## Verificación

- Ejecutar npm ci, npm run lint, npm run typecheck, npm run test, npm run build y npm run e2e.
- Abrir /#enfoque y recorrer sus tres apartados. Probar una ruta directa de caso con #demostracion, avanzar y retroceder, y volver a Proyectos. El desplazamiento inverso no resta avance.
- Repetir en ambos temas, con teclado, en móvil y con movimiento reducido. Las [capturas de revisión](../evidencias/global/) muestran el modo sin WebGL. Los efectos animados se verifican en Playwright.
- Con npm run preview en el puerto 4173, ejecutar node scripts/medir-recorrido.mjs. Una pasada en Chrome sin WebGL a 1440 × 900 registró 1496 ms para el candidato inicial a LCP, 2676 ms tras el recorrido programado y tres intervalos superiores a 33,4 ms de 120. A 390 × 844 registró 1136 ms antes y después, sin intervalos largos. Ninguna pasada registró tareas largas durante el segundo de reposo.
- Frente a c536b37, el JS inicial comprimido pasó de 97,28 a 102,38 kB y los estilos de 9,25 a 10,80 kB. Continúa el aviso previo del módulo diferido de Three.js. Las mediciones son locales y no representan el percentil 75 de visitantes reales.

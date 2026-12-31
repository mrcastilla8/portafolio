# Marco Castilla · Portafolio

[Ver portafolio publicado](https://marco-castilla.vercel.app/)

Portafolio para prácticas en desarrollo web, IA aplicada, ingeniería de datos, BI y análisis de datos. Cada caso reúne el problema, el rol de Marco, su aporte personal y evidencias de la implementación. La portada incluye una galería 3D y un índice con acceso directo a cada caso.

## Casos de estudio

- [Productos y Ofertas — G6](https://marco-castilla.vercel.app/proyectos/productos-ofertas/)
- [Marketing CRM](https://marco-castilla.vercel.app/proyectos/marketing-crm/)
- [SGPI · Investigación FISI-UNMSM](https://marco-castilla.vercel.app/proyectos/sgpi/)
- [BI-OLIST](https://marco-castilla.vercel.app/proyectos/bi-olist/)
- [H&M Fashion Intelligence](https://marco-castilla.vercel.app/proyectos/hm-fashion/)
- [Live Whisper Assistant](https://marco-castilla.vercel.app/proyectos/live-whisper/)

## Desarrollo y revisión

Requisitos: Node 24 y npm. Ejecuta `npm ci` para instalar las dependencias y `npm run dev` para desarrollar.

Para verificar cambios, ejecuta `npm run lint`, `npm run typecheck`, `npm run test` y `npm run build`. Usa `npm run preview` para revisar las siete páginas prerenderizadas. Cierra la vista previa antes de ejecutar `npm run e2e`, que usa Chrome local. Para replicar CI, instala Chromium con `npx playwright install chromium` y define `CI=true`.

La experiencia 3D usa Three.js. El HTML prerenderizado mantiene accesibles las rutas y las contribuciones al desactivar JavaScript. Las pruebas cubren movimiento reducido y la alternativa sin WebGL.

Consulta [AGENTS.md](AGENTS.md) para el flujo de contribuciones y [la procedencia de las evidencias](docs/FASE_2.md) para las capturas y atribuciones.

El [kit inicial](docs/KIT_INICIAL.md) documenta el estado histórico del repositorio.

# Marco Castilla · Portafolio

Base visual en React, TypeScript y Vite. Usa Node 24 y npm con el archivo de bloqueo incluido.

## Desarrollo y revisión

1. Ejecuta `npm ci` y `npm run dev` para desarrollar.
2. Ejecuta `npm run lint`, `npm run typecheck` y `npm run test`. Las pruebas de HTML usan el ejecutor de Node con tsx.
3. Ejecuta `npm run build` y luego `npm run preview` para revisar el HTML prerenderizado en dist. Solo la compilación incluye el contenido sin JavaScript.
4. Detén la vista previa antes de ejecutar `npm run e2e`. Playwright inicia su propio servidor en 4173 y usa Chrome local. Para reproducir CI, instala Chromium con `npx playwright install chromium` y define CI=true. Las ocho vistas de portada, las ocho vistas de casos y el detalle del esquema se regeneran en [evidencias](evidencias).

Las pruebas de navegador cubren navegación, menú táctil, Tab, Shift+Tab, Escape, salto al contenido, foco, persistencia del tema, consola y axe con WebGL desactivado. Se prueba el movimiento normal a 320 × 640 y 768 × 1024 y el reducido a 390 × 844 y 1440 × 960. Para repetir la captura adicional de zoom, abre la vista previa en Chromium, aplica el zoom del navegador al 200 % y comprueba que el ancho del documento coincide con el ancho útil (391 px en la captura). La emulación no sustituye las pruebas en equipos físicos.

## Casos de estudio

Consulta la [procedencia de las capturas y la evidencia de contribuciones](docs/FASE_2.md). Las rutas /proyectos/live-whisper/, /proyectos/marketing-crm/, /proyectos/sgpi/ y /proyectos/productos-ofertas/ comparten plantilla y esquema de datos. El proceso de compilación genera un index.html para cada ruta y para la portada.

## Contenido y decisiones

El texto publicado vive en src/content.ts y los componentes. Se contrastaron el [perfil](https://github.com/mrcastilla8/mrcastilla8), los README de [Live Whisper](https://github.com/mrcastilla8/Live-Whisper-Assistant) y [Marketing CRM](https://github.com/mrcastilla8/Marketing-CRM) y los conectores ETL de [SGPI](https://github.com/mrcastilla8/JP-SAC/tree/master/Desarrollo/SGPI/Despliegue/backend/app/etl). Consulta las [atribuciones y la propuesta de protección de master](docs/AUDITORIA_FASE_1.md). La onda SVG es ilustrativa. Las cuatro etapas se muestran juntas en una lista estática para facilitar la lectura sin controles ni JavaScript. Wankas queda pendiente de validar aportes. Las capturas de producto de public/proyectos se incluyen en dist. El kit, los borradores y las capturas de pruebas quedan fuera del paquete.

## Archivo del kit original
# Kit de arranque para Codex — Portafolio de Marco Castilla

**Repositorio destino:** https://github.com/mrcastilla8/portafolio  
**Rama requerida:** `master`  
**Estado verificado el 17/11/2026:** repositorio GitHub vacío; `default_branch=main` en metadata, sin archivos y sin rama `master` encontrada. Este kit no cambia nada remotamente.

## Cómo usar este paquete
1. Extrae el ZIP en una carpeta de trabajo local, por ejemplo `C:\Users\...\Desktop\portafolio`.
2. Abre esa carpeta con **Codex**. La carpeta debe contener este `AGENTS.md`, `docs/`, `datos/` y `referencias/`.
3. Copia y envía a Codex el contenido de `PROMPT_INICIAL_CODEX.md` (está diseñado para ser autocontenido). No hace falta volver a explicarle las decisiones del proyecto.
4. Codex conectará esa carpeta con `mrcastilla8/portafolio`, creará el primer commit en `master`, verificará el default remoto y continuará por PRs Draft hacia `master`.
5. Revisa y aprueba cada fase manualmente. El plan evita desplegar o fusionar sin permiso.

**Importante si tienes un clon Git existente:** no extraigas archivos encima sin inspeccionar `git status`. Usa una carpeta limpia y deja que Codex integre el kit.

## Mapa de archivos
| Archivo | Función |
|---|---|
| `AGENTS.md` | Reglas obligatorias para agentes, Git, idioma y criterios de calidad |
| `PROMPT_INICIAL_CODEX.md` | Primer prompt autocontenido, listo para copiar |
| `PROMPT_SEGUIMIENTO_CODEX.md` | Plantilla incremental para siguientes fases |
| `docs/01_BRIEF.md` | Objetivo, audiencia, IA de navegación, alcance |
| `docs/02_DISENO.md` | Paleta, tipografía, temas, componentes y jerarquía |
| `docs/03_UX_Y_MOVIMIENTO.md` | Estados, feedback, accesibilidad y animaciones |
| `docs/04_CONTENIDO.md` | Fuentes verificadas, proyectos y límites editoriales |
| `docs/05_DECISION_3D.md` | Experimento 3D provisional y criterios de aprobación |
| `docs/06_ARQUITECTURA_Y_PRUEBAS.md` | Stack, arquitectura, test suite y rendimiento |
| `docs/07_PLAN_DE_TRABAJO.md` | Fases, PRs y criterios de aceptación |
| `docs/08_ENTREGA_Y_GIT.md` | Inicialización master, CI, despliegue y revisión |
| `docs/09_SKILLS.md` | Skills seleccionadas, comandos revisados y precedencia |
| `datos/proyectos.json` | Datos editoriales iniciales con fuentes y campos pendientes |
| `referencias/CONCEPTO_INTERACTIVO_V2.html` | **Solo referencia** de maqueta HTML, no subir a producción directamente |
| `referencias/*.png` | Referencia visual desktop/hero/light/mobile |

## Criterios importantes
- No copiar literalmente la maqueta V2 a producción: reconstruir su mejor intención en código mantenible.
- El 3D es una **hipótesis de diseño**, no una tarea obligatoria de implementación inicial.
- No hay KPI en el hero y el terracota predomina sobre el amarillo.
- La calidad del contenido (aportación real y demo verificable) es tan importante como la UI.
- Para Cloudflare, priorizar Workers + Static Assets para una web nueva; diseñar y probar primero, publicar solo con autorización.

## Referencias comprobadas
- Perfil fuente: https://github.com/mrcastilla8/mrcastilla8
- Competencia visual: https://kevinbohorquez.antiglitch.dev/
- UX complementaria: https://github.com/alper-dev/build-for-good-ux-skill
- Documentación: https://developers.cloudflare.com/workers/static-assets/

**Nota:** los proyectos/demos externos pueden cambiar o requerir autenticación. Validar enlaces durante cada PR.

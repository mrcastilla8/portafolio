# 07 — Plan de fases y PRs

## Fase 0 — Inicialización y gobernanza
**Rama:** `docs/inicializar-portafolio` si ya hay `master`; al ser repo vacío, primer commit fundacional directo a `master` con documentación inicial, dado que aún no existe base para PR.
- Inicializar repo preservando contenido local del kit; no crear una rama `main` por accidente.
- `master` en remoto y rama predeterminada en GitHub. Confirmar por comando/metadata; si falta permiso, documentar el bloqueo y detener creación de PRs hacia rama equivocada.
- Incorporar `AGENTS.md`, `docs/`, datos y referencias, gitignore, licencia/README si corresponde. Elegir Node LTS.
- Commit ejemplo: `docs: establecer especificación y normas del portafolio`.
- **Salida:** SHA real, URL, estado del default branch y working tree limpio.

## Fase 1 — Base visual funcional
**Rama:** `feat/base-visual-portafolio`.
- Vite React TS, navegación accesible, hero editorial sin KPIs ni 3D obligado, temas dark/light por tokens, tipografías optimizadas, CTA funcional, footer/contacto.
- Responsive y estructura de navegación que no depende de la consola.
- Pruebas de render, selector tema, navegación básica. Capturas 4 variantes.
- PR Draft a master: `feat: implementar estructura y diseño base del portafolio`.
- **Salida:** base visual completa y revisable, no despliegue productivo.

## Fase 2 — Datos y casos de estudio
**Rama:** `feat/proyectos-y-casos-estudio`.
- Auditar repos y contribución individual, construir fichas Live Whisper, Marketing CRM y SGPI basadas en fuentes; enlaces correctos; secuencias de capturas reales o diagramas propios.
- Tarjetas filtrables, estados vacíos; experiencia de caso (ruta o diálogo, con accesibilidad) consistente.
- No marcar demos inaccesibles como públicas y no inventar CV.
- PR Draft con evidencia de fuentes y pruebas.

## Fase 3 — Microinteracciones expresivas
**Rama:** `feat/microinteracciones-accesibles`.
- Animación coherente de entrance, press, hover, focus, filtro, diálogo, tema; command palette solo si mejora el uso.
- Aplicar skill Build For Good UX en cada control, matriz de estados y E2E, teclado, touch, reducción movimiento.
- PR Draft con vídeo/capturas, lista de interacciones y sus fallbacks.

## Fase 4 — Decisión opcional 3D
**Rama:** `feat/prototipo-visualizacion-tecnica`.
- Solo después de evaluar V1 sin 3D; A/B visual con 2D equivalente, propuesta funcional asociada a Live Whisper.
- Performance/a11y medido. Separar en PR Draft **no obligatorio para lanzamiento**; esperar validación explícita.

## Fase 5 — Endurecimiento y publicación preparada
**Rama:** `perf/optimizar-portafolio` y/o `test/validacion-final` según alcance.
- SEO, accesibilidad, Core Web Vitals, capturas finales, metadatos por ruta, test visual/mobile, enlaces, assets, fiabilidad de build.
- Configuración de Cloudflare Workers + Static Assets y CI de preview con control; **NO desplegar producción** sin permiso.
- PR Draft con checklist de release, riesgos y manual de reversión.

## Criterio para cambiar fases
No fusionar un PR por estar «bonito»: deben existir pruebas y revisión del propietario. Si un PR tiene faltantes, permanece Draft; nunca saltarse CI ni protección de `master`. Priorizar claridad del contenido por encima de la cantidad de efectos.

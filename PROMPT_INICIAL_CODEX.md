# Prompt inicial para Codex — autocontenido

Trabajarás en mi portafolio profesional con una implementación de calidad de producción. **Este es el primer prompt: contiene el contexto esencial y las reglas operativas completas**. Antes de actuar, lee todos los archivos `AGENTS.md`, `README.md`, `docs/01_BRIEF.md` a `docs/09_SKILLS.md`, `datos/proyectos.json`, y usa `referencias/CONCEPTO_INTERACTIVO_V2.html` / capturas como **referencia visual**. Si no encuentras alguno, usa los requisitos de este prompt y reporta los archivos faltantes; evita inventar contenido.

## Repositorio, control y alcance inmediato
- Único repo: `https://github.com/mrcastilla8/portafolio`.
- Rama principal requerida: **`master`**. En una inspección el 17/11/2026 se encontraba **vacío** y GitHub reportaba `default_branch=main`; comprueba el estado actual en remoto antes de actuar. Si sigue vacío, inicializa el primer commit de documentación en `master`, haz push con `git` y configura/verifica `master` como default con `gh` o informa el impedimento. Si ya tiene commits, NO sobreescribas historial: inspecciona y reconcilia.
- Escrituras GitHub **solo mediante `git`/`gh`**; conector GitHub solo para leer/auditar. No force push, no merges, no deploy a producción sin mi autorización.
- Commits y títulos/descripciones de PR **en español** con prefijos Conventional Commit en inglés: `feat: ...`, `fix: ...`, `docs: ...`, `perf: ...`, `refactor: ...`, `test: ...`, `chore: ...`. Ramas como `feat/base-visual-portafolio`. Todos los PR deben ir a `master`, ser **Draft** y tener pruebas y capturas documentadas.

## Objetivo del sitio
Soy Marco Castilla, estudiante de Ingeniería de Software en la UNMSM. Quiero un portafolio profesional superior a una plantilla genérica, destinado a reclutadores y evaluadores técnicos; mostrar diseño, criterio, proyectos reales y aportes personales. Usar como fuente primaria `https://github.com/mrcastilla8/mrcastilla8`; explorar/repositorios reales antes de publicar afirmaciones.

Dirección visual **Modern Editorial × Engineering**: tipografía editorial tecnológica (Sora títulos, DM Sans lectura, JetBrains Mono solo metadatos/consola como propuestas), diseño limpio, premium y llamativo, buen responsive, modo claro/oscuro, UI cuidadosamente estructurada. Referencia competitiva `https://kevinbohorquez.antiglitch.dev/` solo para entender claridad de presentación; prohibido copiar diseño/código/assets.

Paleta de marca: `--text:#ffffff`, `--background:#0d274f`, `--primary:#a2422f` (**terracota protagonista**), `--secondary:#e8d1b5`, `--accent:#f8d446` (**amarillo muy dosificado**). Definir tokens semánticos para light/dark. **Nada de KPIs en el hero.** El hero comunica rol, propuesta, proyectos y contacto, sin números decorativos.

Microinteracciones **expresivas pero funcionales**, con feedback inmediato y estados de carga/éxito/error/vacío pertinentes. Accesibilidad teclado/táctil, `prefers-reduced-motion`, aria y foco; no scroll hijacking. Aplicar la skill `https://github.com/alper-dev/build-for-good-ux-skill` (basada en Katherine Gilligan) y principios `ui-ux-pro-max`, `impeccable`, `animate`, web design guidelines y React/performance según estén disponibles. Inspeccionar contenido/licencia de skills de terceros antes de instalar; el proyecto debe poder construirse sin que esas skills estén instaladas.

**Tecnología 3D fijada: Three.js (`three`).** Si se aprueba posteriormente una visualización 3D, usa Three.js como motor (preferiblemente a través de React Three Fiber, con Drei si es necesario); no sustituyas el motor. **3D: provisional NO aprobado.** Ya rechazamos un modelo abstracto por ser un gimmick. La V2 intenta explicar el pipeline Live Whisper; sigue siendo borrador. NO instales React Three Fiber ni construyas el objeto 3D en el primer PR. Primero construye una web editorial excelente sin depender de WebGL; posteriormente propondrás un PR/experimento aislado para comparar diagrama 2D con 3D contextual, con fallback accesible y mediciones de rendimiento. Puede acabar fuera del hero o descartarse.

Proyectos destacados iniciales: `Live-Whisper-Assistant`, `Marketing-CRM`, `JP-SAC` (SGPI). Verifica repos y atribuciones. No inventes métricas, experiencia, demos sin login, certificados ni CV PDF. Fuente secundaria `deploy-wankas` a evaluar; no se debe publicar `Proyecto-BI` como terminado si su README indica que está en bootstrap.

## Tarea de este turno — ejecutar fase 0 y fase 1, sin avanzar por inercia
1. Inspecciona la carpeta de trabajo y `git status`, remotos, ramas y metadata de repo.
2. Si el repositorio está vacío, crea **primer commit documental** desde el kit en `master`, push y verifica el cambio de default; conserva archivos de referencia fuera del bundle de producción y pon `.gitignore` adecuado. Si necesitas ajustar docs por hallazgos reales, hazlo antes de commit.
3. Crea desde `master` `feat/base-visual-portafolio` y desarrolla la **base visual** con React + TS + Vite, estructura modular, tema light/dark semántico, hero sin KPI, cabecera/navegación, sección de proyectos con contenido básico verificable, contacto y footer. Usa la maqueta V2 solo como dirección de arte: reimplementar, no copiar HTML inline, scripts WebGL ni lógica no testeable. No 3D todavía.
4. Implementa feedback accesible de los controles ya incluidos. No crear control de CV ni demo si no hay link real. Añade lint, typecheck, tests y build reproducibles, pruebas básicas con Playwright si el entorno lo permite, y documentación de cómo ejecutarlo.
5. Ejecuta pruebas, corrige fallos dentro del alcance, obtiene capturas desktop/mobile y dark/light; deja evidencias verificables. Si falta una herramienta, documenta con precisión qué no se probó.
6. Haz commits granulares en español (prefijo estándar), publica rama con `git`, crea **PR Draft** con `gh pr create --draft --base master`. **Detente antes del merge o despliegue**. Al final informa URL del PR, SHAs completos, scripts ejecutados y resultados, cambios, limitaciones y las decisiones abiertas para revisión.

No pidas aprobación de detalles menores ya definidos; toma decisiones técnicas conservadoras y documentadas. No fuerces branches/CI, no finjas éxito y no añadas logros o datos no demostrados. Si la cuenta no permite cambiar default branch, informa el bloqueo y no abras PR contra `main`.

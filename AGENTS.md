# AGENTS.md — Portafolio profesional de Marco Castilla

> Fuente normativa para Codex y cualquier agente que trabaje en este repositorio. Leer este archivo y `docs/` **antes de modificar código**.

## Identidad y objetivo
- Propietario: Marco Castilla — Ingeniería de Software, UNMSM.
- Repositorio **único**: `https://github.com/mrcastilla8/portafolio`.
- Rama principal y base de **todos** los PR: `master` (no `main`).
- Producto: portafolio para reclutadores y perfiles técnicos; destacar contribuciones personales, demostraciones y evidencia real.
- Idioma base de UI: español. Inglés completo es mejora posterior, no incluir traducciones parciales o mezclas.
- La maqueta `referencias/CONCEPTO_INTERACTIVO_V2.html` es **referencia visual, no código de producción ni requisito de copiar su arquitectura**.

## Restricciones de diseño que prevalecen
1. Dirección: **Modern Editorial × Engineering**; editorial tecnológica con lenguaje de consola *puntual*.
2. Colores de marca: texto `#FFFFFF`, fondo `#0D274F`, primario terracota `#A2422F`, secundario crema `#E8D1B5`, acento amarillo `#F8D446`. El terracota debe dominar las acciones; amarillo solo en detalles y estados destacados. Ambos temas requieren tokens semánticos.
3. **Prohibido KPI/estadísticas numéricas en el hero.** Métricas solo en casos de estudio y respaldadas por fuentes verificables.
4. **Motor 3D seleccionado: Three.js (`three`).** Si en el futuro se aprueba una escena 3D, construirla con Three.js; dentro de React, priorizar `@react-three/fiber` como integración y `@react-three/drei` como librería opcional de utilidades. No emplear motores 3D alternativos. La elección de tecnología NO supone aprobación del concepto visual. 3D **no aprobado como elemento definitivo**. La visualización del pipeline de Live Whisper en V2 es un borrador. Implementar una experiencia 3D solo mediante experimento separado si demuestra valor explicativo, tiene alternativa estática y obtiene aprobación humana. Si no aporta, mover al caso de estudio o prescindir de 3D. Nunca agregar un objeto aleatorio.
5. Motion expresivo **con propósito**: interacción, continuidad, orientación y confirmación. Respetar `prefers-reduced-motion`, teclado, tacto y rendimiento.
6. Evitar inventar logros, métricas, cargos, avales, imágenes, demos disponibles o porcentajes. Distinguir “hice personalmente” de “el equipo hizo”; comprobar repositorios antes de publicar.
7. No incorporar imágenes o modelos de terceros sin confirmar licencias. No publicar secretos, correos privados de terceros, datos sensibles ni material académico restringido.
8. Nunca ocultar funcionalidad básica tras un canvas WebGL o una animación. La web debe servir sin 3D ni JS para el contenido esencial, en la medida permitida por la arquitectura.

## Flujo Git, obligatorio
- **Solo `git`/`gh` para escrituras** sobre GitHub. El conector de GitHub se emplea únicamente para auditoría/lectura, sin escribir archivos, comentarios, reviews o hacer merges.
- Antes de escribir: `git status`, `git branch -a`, `git remote -v`, revisar árbol y convenciones vigentes.
- Este repositorio se verificó inicialmente vacío y GitHub reportó `main` como default: inicializar el **primer commit en `master`** y ajustar el default de GitHub a `master` cuando exista. Si cambia su estado, no sobreescribir trabajo; inspeccionar y adaptar. No forzar pushes ni borrar ramas por automatismo.
- Para cada fase: crear rama desde `master` limpio; cambios acotados; pruebas; commits; `git push -u origin ...`; PR **Draft** con `gh pr create --draft --base master`; reportar URL, SHA, pruebas, pendientes.
- **No hacer merge, rebase destructivo, force push ni despliegue de producción sin autorización explícita del usuario**. No activar CD automático de producción sin aprobación.
- CI y pruebas deben pasar; errores preexistentes o límites ambientales se registran, no se presentan como PASS.

## Idioma de Git
- Conventional Commits: **prefijos ingleses estándar**, alcance opcional, **descripción en español**.
- Ejemplos:
  - `docs: definir especificación y normas de colaboración`
  - `feat: implementar navegación y hero editorial`
  - `feat(proyectos): crear casos de estudio verificables`
  - `fix(accesibilidad): corregir foco del diálogo`
  - `perf(3d): diferir carga del visor técnico`
  - `test: cubrir filtros y cambio de tema`
  - `refactor: unificar tokens semánticos`
- Ramas con prefijo y slug en español (`feat/estructura-inicial`, `fix/foco-dialogos`, `docs/criterios-publicacion`).
- Títulos de PR: `feat: implementar base visual del portafolio`. **Cuerpo del PR completamente en español** con: objetivo, alcance, evidencias, pruebas realizadas, screenshots light/dark/desktop/mobile, limitaciones, riesgos, y checklist.
- No utilizar títulos genéricos como `updates`, `fix stuff`, `new design`.

## Orden de implementación
1. Leer `README.md`, `docs/01_BRIEF.md` a `docs/09_SKILLS.md`, `datos/proyectos.json`, y el prototipo visual.
2. Crear el proyecto estructural con React + TypeScript + Vite; CSS con tokens semánticos, componentes accesibles, tema oscuro/claro. No construir 3D en el primer PR.
3. Implementar contenido verificable y casos de estudio; revisar permisos de capturas, links y atribución.
4. Añadir microinteracciones y pruebas end-to-end; medir rendimiento y corregir responsive.
5. Evaluar experimento 3D en PR separado, sin bloquear lanzamiento.
6. Preparar publicación de Cloudflare como tarea aparte y **sin desplegar** hasta autorización.

## Calidad mínima por PR
- `npm ci`, `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` (crear scripts cuando corresponda).
- Playwright en Chrome y viewport móvil para acciones de interacción; comprobar navegación por teclado y movimiento reducido.
- Ningún control inerte: cada acción da respuesta, ejecuta navegación real o está deliberadamente omitida.
- Nada de tarjetas enlazadas a `#`, demos inexistentes, botones falsos de CV, formularios que simulen envíos, ni notificaciones de éxito antes de completar la acción.
- Controlar estados loading / success / error / empty cuando apliquen; el fallo del módulo 3D no derriba la página.

## Resolución de conflictos
- Prioridad: aclaraciones recientes del usuario > `AGENTS.md` > documentos actuales > prototipo V2 > preferencias no confirmadas.
- Si una decisión sigue abierta, implementar una alternativa conservadora, explicar la elección en el PR y mantenerla reversible; no presentarla como definitiva.

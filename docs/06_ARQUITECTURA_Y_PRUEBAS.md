# 06 — Arquitectura, rendimiento y pruebas

## Stack propuesto (confirmar dependencias al iniciar)
- React + TypeScript estricto, Vite para build.
- CSS variables / CSS Modules o una solución equivalente de bajo peso; semántica y accesibilidad primero.
- Motion (biblioteca Framer Motion/`motion` según versiones actuales) **solo** donde aporte continuidad; CSS transforms para efectos simples.
- React Router si hay páginas de caso independientes; enlaces directos `/proyectos/:slug` deben funcionar al refrescar y dar metadatos legibles. Valorar prerender/SSG estático si SEO y previews por proyecto lo requieren, evitando framework complejo sin necesidad.
- **3D si se aprueba:** Three.js (`three`) es el motor exigido; React Three Fiber (`@react-three/fiber`) es la integración preferida con React y Drei (`@react-three/drei`) aporta utilidades opcionales. **No instalar ninguna de estas dependencias en la fase inicial**; su uso queda condicionado al experimento y aprobación descritos en `docs/05_DECISION_3D.md`.
- Sin backend ni autenticación; datos de proyecto locales tipados. Nada de runtime para consumir GitHub en cada carga.

## Estructura sugerida
```
src/
  app/                 # entry, rutas, providers mínimos
  components/          # header, botones, secciones, temas, diálogos
  features/projects/   # tarjetas, filtros, caso de estudio, datos tipados
  features/contact/    # enlaces y confirmación de copia
  styles/              # tokens, reset, global, motion
  content/             # datos editoriales validados, sin secretos
  assets/              # imágenes autorizadas, diagramas originales
  lib/                 # utilidades pequeñas
public/                # favicon, OG, robots, sitemap si corresponde
scripts/               # solo validaciones necesarias
```
Ajustar a decisiones reales y evitar abstraer por anticipado.

## Pruebas y herramientas
- ESLint, TypeScript `tsc --noEmit`, tests unitarios Vitest + React Testing Library.
- Playwright para flujos desktop/mobile y dos temas. Incluir: hover/click/focus de hero/CTA, filtros y empty state, apertura de caso, cierre con Escape, teclado, botón copiar (éxito/fallo controlado), tema persistido y movimiento reducido.
- `axe-core`/axe-playwright para reglas automatizadas de accesibilidad, con inspección manual para foco, targets y semántica. Aspirar WCAG 2.2 AA; no fingir certificación.
- CI: install reproducible `npm ci`, lint, typecheck, unit, build, e2e; si el navegador no está disponible localmente, ejecutar en GitHub Actions y reportar evidencia.
- Verificar enlaces 404 en build o script; demos verificadas en revisión humana. Errores de servicios externos no deben bloquear el contenido principal.

## Presupuesto inicial (objetivo, no resultado medido)
- Objetivos de calidad: LCP <=2.5 s, CLS <=0.1, INP <=200 ms en percentil 75 cuando haya medición RUM válida. En laboratorio móvil, apuntar a Lighthouse >=90 en performance, accessibility, best practices y SEO, con metodología documentada; Lighthouse no reemplaza medición real.
- Sin 3D, JS crítico compacto; lazy-loading de componentes opcionales; ninguna fuente o imagen gigantesca en el hero.
- Imágenes dimensionadas, WebP/AVIF si conviene, fuentes autocontenidas WOFF2 según licencia. Evitar dependencias de CDN para funcionalidad esencial.
- UI debe ser usable con `prefers-reduced-motion`, `prefers-color-scheme` y sin WebGL.

## Seguridad y privacidad
- Enlaces externos seguros, cabeceras razonables para estáticos, sin `dangerouslySetInnerHTML` con contenido externo, sin tokens secretos en el bundle.
- No exponer credenciales en el repositorio ni datos personales de equipos/usuarios de las apps de muestra.
- Analítica opcional de bajo impacto y con aviso adecuado; no instalar trackers por defecto.

## Documentación de evidencias
En cada PR: comandos exactos, estado pass/fail/no ejecutado, captura de ambas variantes de tema, viewport móvil y control de teclado/motion, limitaciones conocidas. No copiar métricas de otro proyecto como métricas del portfolio.

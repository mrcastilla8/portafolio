# 03 — UX, microinteracciones y movimiento

## Principio
Interacción «recompensante» = acción predecible → respuesta instantánea → resultado inequívoco → recuperación cuando falla. No significa confeti, ruido visual ni retrasar la navegación. Aplicar lista de la skill [Build For Good UX](https://github.com/alper-dev/build-for-good-ux-skill), respetando que sus reglas son ayuda, no sustituto de pruebas con usuarios.

## Matriz mínima de estados
| Control/acción | Respuesta y éxito | Error, vacío o recuperación | Accesibilidad |
|---|---|---|---|
| Cambiar tema | Cambiar icono, superficie y etiqueta; guardar preferencia | Si almacenamiento falla, tema sigue funcionando en sesión; no bloquear | `aria-label` explícito; foco visible; evita flash inicial |
| CTA hero | Hover/press; desplazamiento o ruta correcta | Si el destino no existe, no renderizar CTA | Ancla y scroll nativos, teclado |
| Filtros proyectos | Transición de tarjetas + chip seleccionado + contador | Sin resultados: mensaje + «Restablecer filtros» | Estado expuesto en `aria-pressed`, anunciar cambios |
| Abrir caso | Vista dedicada y transición contextual | Si contenido faltante, enlazar al repositorio y mostrar aviso explícito | Rutas reales; si diálogo, foco atrapado/restaurado y Escape |
| Menú móvil | Apertura/cierre visual, indicador claro | No bloquear scroll de forma irreversible | `aria-expanded`, Escape y foco lógico |
| Buscador de comandos (opcional) | Ctrl/Cmd+K; resultados y accesos reales | Mensaje sin coincidencias; cerrar/restaurar foco | Navegación flechas, Enter, Escape, etiquetas claras |
| Copiar correo | Feedback «Correo copiado» al éxito real | Mostrar correo seleccionable y enlace `mailto:` si permiso denegado | Mensaje `aria-live=polite` |
| Navegar a demo/código | Enlace real, distintivo, icono adecuado | Si no hay demo pública, ocultarla e indicar repositorio | Texto descriptivo; `rel=noopener noreferrer` |
| Descargar CV | Descarga real con estado claro | Sin PDF validado: no mostrar botón | Indicar PDF y tamaño si disponible |
| Escena 3D opcional | Instrucción clara, selección de etapa y contenido explicativo | Fallback HTML/SVG clicable; falla aislada del resto | Teclado y alternativa sin WebGL |

## Motion expresivo
- Entrada editorial escalonada y corta: revela valor sin esconder contenido durante un segundo entero.
- Botones responden inmediatamente en `pointerdown`/`:active`; foco persistente en teclado.
- Reordenamiento de tarjetas coherente con posiciones; no saltos que rompan orientación.
- Cambio dark/light suave sin flasheo del fondo ni destruir el contexto.
- Paneles y diálogos con entrada/salida y conservación de foco.
- Evitar scroll-jacking, cursor perseguidor, animaciones permanentes distractoras, texto que salta y hover pegajoso en táctiles.
- Preservar legibilidad sin JS y `prefers-reduced-motion: reduce` (desactivar transformaciones ornamentales y continuidades infinitas).
- Propuesta inicial: feedback ~100–180 ms, transición control 180–280 ms, panel 260–400 ms, entrada hero total <= ~750 ms. Ajustar tras probar; son guías, no bloqueos.

## Estados asíncronos
Mostrar carga solo cuando existe realmente; skeleton para bloques, spinner local en acción, error con explicación y recuperación; nada de simulación de cargas por estética. No simular envío de correo.

## Pruebas manuales obligatorias
Tab/Shift+Tab desde inicio hasta footer; Enter/Espacio en controles; Escape en overlays; zoom 200%; toque y scroll real en móvil; tema claro/oscuro; preferencias de reducción de movimiento; falla del clipboard; navegador sin WebGL; rutas directas y refresh.

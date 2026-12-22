# Fase 4 · Carrusel de pantallas

El [ADR](05_DECISION_3D.md) limita la aprobación a Proyectos. La base es a037a71 del PR #3. Este cambio depende de #1, #2 y #3. El hero conserva su onda SVG.

## Recorridos de producción

[Grilla anterior](../evidencias/fase-4/antes.png) · [Escena clara](../evidencias/fase-4/3d.png) · [Ficha móvil oscura](../evidencias/fase-4/ficha-movil.png) · [Alternativa 2D](../evidencias/fase-4/2d.png)

| Vídeo | Qué revisar |
|---|---|
| [Escritorio 1440 × 960](../evidencias/fase-4/3d.mp4) | [Inclinación](../evidencias/fase-4/hover.png), [retorno](../evidencias/fase-4/retorno.png), [arrastre completo](../evidencias/fase-4/arrastre.png), [cambio de número y acento](../evidencias/fase-4/3d-cambio.png), vuelta al primero |
| [Móvil 390 × 844](../evidencias/fase-4/movil.mp4) | Gesto horizontal emulado, selección directa por botones y celebración |
| [Sin WebGL](../evidencias/fase-4/2d.mp4) | Imagen HTML, galería disponible y mismos destinos |
| [Movimiento reducido](../evidencias/fase-4/reducido.mp4) | Actualización inmediata, sin rotaciones ni partículas |

## Arquitectura y estados

- Projects conserva Capture, el diálogo y los datos de content.ts. Antes de hidratar, cuatro radios y CSS :has muestran una ficha cada vez. React deja un único artículo, actualiza los enlaces en el mismo sitio y evita focos en proyectos ocultos. El diálogo tiene navegación propia y al cerrarse vuelve al disparador sin cambiar la ficha.
- Carousel gestiona teclado, paginación, posición y sesiones. La portada por sí sola no gana una visita. Seleccionar una ficha o activar la captura, el caso o el código registra el índice en sessionStorage. Los cuatro índices activan una confirmación de tres segundos una vez por sesión. Si se bloquea el almacenamiento, la memoria dura hasta recargar. Sin telemetría.
- El puntero se captura en el marco. Se ignoran movimientos menores de 7 px. Un desplazamiento horizontal mayor que el máximo de 38 px y el 16 % del ancho confirma el cambio. pan-y conserva el desplazamiento vertical. Las flechas y las teclas Inicio y Fin actúan solo en la sección, fuera del diálogo. La región de estado anuncia valores discretos.
- La posición continua converge al índice objetivo mediante resorte amortiguado de masa unitaria, rigidez 235 y amortiguación 22. Se integra en pasos de hasta 1/120 s con avance máximo de 45 ms por fotograma. Las interrupciones cambian el destino sin encolar animaciones. La distancia circular más corta fija profundidad e inclinación. El puntero mueve el plano con amortiguación exponencial. El texto permanece en HTML.
- ProjectCarousel3D se importa al entrar en vista con WebGL2 y movimiento normal. Un único canvas con createRoot, renderizado bajo demanda, cámara fija, DPR máximo 1,5 y 1,25 para marcos menores de 500 px. Usa cuatro WebP de 800 px, cajas redondeadas, planos y dos luces. Sin modelos externos, Drei, física adicional ni posprocesado. El marco tiene proporción reservada. IntersectionObserver y visibilitychange ocultan el lienzo y suspenden la invalidación. Al desmontar se retiran observadores, se liberan texturas y se desmonta la raíz.
- El enlace y su imagen quedan disponibles hasta el primer fotograma y ante pérdida de contexto, fallo de módulo o de textura. La pérdida mantiene 2D hasta recargar. Sin JavaScript el WebP se abre por enlace. El tema y los casos siguen funcionando sin el motor.
- View Transitions captura el contenedor DOM .capture con nombre por slug. El lienzo es un descendiente, sin transición individual de textura. history.state y el radio prerenderizado recuperan la selección antes de pagereveal. En Chrome se comprobaron ambas capas de foto-marketing-crm al entrar y volver. Sin soporte se sigue el enlace.

## Medición local

Producción Vite, Chrome sin interfaz en Windows, servidor local, un contexto nuevo por escenario, sin grabación durante la medición. La carga inicial solicitó un único JS en los cinco escenarios. El segundo apareció al acercarse a Proyectos con WebGL. El umbral depende de la altura de ventana.

| gzip decimal | Antes | Ahora |
|---|---:|---:|
| JS inicial | 86,45 kB | 89,24 kB |
| CSS | 5,46 kB | 6,45 kB |
| JS 3D diferido | 0 | 187,62 kB |

El módulo de 705,34 kB minificado supera el aviso de 500 kB de Vite. Fiber 9.8.2 utiliza internamente THREE.Clock, obsoleto en Three.js 0.188.0. Se conserva la advertencia. [Compatibilidad de Fiber](https://r3f.docs.pmnd.rs/getting-started/introduction) · [Renderizado bajo demanda](https://r3f.docs.pmnd.rs/advanced/scaling-performance) · [WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html).

| Escenario | LCP inicial ms | CLS inicial | Clic a segundo cuadro ms | rAF/s aprox. | Heap JS MiB |
|---|---:|---:|---:|---:|---:|
| Grilla anterior | 1580 | 0 | 37 | 81 | 4,45 |
| 2D sin WebGL | 1312 | 0 | 72 | 37 | 4,77 |
| Reducido | 1056 | 0 | 35 | 69 | 4,61 |
| 3D escritorio | 1644 | 0 | 55 | 53 | 8,10 |
| 3D móvil emulado | 1312 | 0 | 73 | 39 | 7,74 |

Una pasada por modo. LCP y entradas de desplazamiento sin interacción con PerformanceObserver antes de desplazarse. Memoria aproximada con performance.memory tras mostrar la sección. El clic sintético abre el visor anterior o avanza en el carrusel, acciones distintas. La suma de desplazamientos tras ese clic llegó a 0,287 en el visor anterior y 0,0022 en móvil nuevo. El clic programático no excluye desplazamientos como una entrada real. Los rAF durante 700 ms estiman la cadencia del navegador, no los FPS presentados por la GPU. No son métricas de campo ni demuestran mejoras de Core Web Vitals.

La primera pasada forzando SwiftShader registró apenas 7 rAF/s en ambos tamaños 3D, con 84 y 94 ms hasta el segundo cuadro. Es una degradación importante bajo renderizado por software. En la segunda se permitió al navegador elegir el backend. En ambas se observaron cero llamadas drawElements durante 600 ms fuera de vista tras estabilizar. No se midieron memoria GPU ni consumo energético. Falta validar fluidez sostenida en hardware medio y pestañas en segundo plano reales.

## Verificación y límites

Instalación limpia, lint, tipos, pruebas de contenido y fixtures, build y Playwright. Chrome a 320, 390, 768 y 1440 px, zoom CSS 200 %, ambos temas, teclado, gestos CDP, selección circular, interrupciones, historial, sin JavaScript, casos, galería y pérdida mediante WEBGL_lose_context. En una prueba adicional se abortó la descarga del módulo y se pudo seleccionar G6 con imagen visible. Ese ensayo genera el error de red provocado. Los repositorios se verifican por destino de enlace, sin garantizar disponibilidad externa.

Quedan por revisar lectores de pantalla, teléfonos físicos, zoom nativo, otros motores, preferencias visuales y permisos de publicación. Se descartaron animación permanente, confeti, audio, cambios globales de color y objetos ajenos a las capturas. La aprobación de la experiencia no incluye producción.

# Fase 4 · Carrusel de pantallas

El [ADR](05_DECISION_3D.md) incluye ahora la portada y los cuatro casos. La primera parte conserva el histórico de a5f7447. [Ver la evolución](#fase-41--inspección-y-exploración-técnica). La base es a037a71 del PR #3. Este cambio depende de #1, #2 y #3. El hero conserva su onda SVG.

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

## Fase 4.1 · Inspección y exploración técnica

[Antes](../evidencias/fase-41/antes.png) · [Después](../evidencias/fase-41/escenario.png) · [Ficha completa](../evidencias/fase-41/ficha.png) · [Inspección](../evidencias/fase-41/escenario-inspeccion.png) · [Original](../evidencias/fase-41/escenario-original.png)

Vídeos de producción con Chrome local. [Escritorio](../evidencias/fase-41/escenario.mp4) y [móvil emulado](../evidencias/fase-41/movil.mp4) muestran el arrastre, acercamiento, giro, zoom, restablecimiento, original y regreso. [WebGL desactivado](../evidencias/fase-41/alternativa.mp4) y [movimiento reducido](../evidencias/fase-41/reducido.mp4) conservan navegación y ampliación HTML.

| Caso y recorrido | Zonas verificadas en el WebP | Ejemplo de selección |
|---|---|---|
| [Live Whisper](../evidencias/fase-41/live-whisper.mp4) | Proceso, idiomas e historial | [Señal](../evidencias/fase-41/live-whisper-arquitectura.png) |
| [Marketing CRM](../evidencias/fase-41/marketing-crm.mp4) | Filtros, resultados y estado | [Resultados](../evidencias/fase-41/marketing-crm-zona.png) |
| [SGPI](../evidencias/fase-41/sgpi.mp4) | Búsqueda, periodo y coincidencias | [Portal](../evidencias/fase-41/sgpi-aporte.png) |
| [G6](../evidencias/fase-41/productos-ofertas.mp4) | Catálogo, SKU base y estado | [API Gateway](../evidencias/fase-41/productos-ofertas-arquitectura.png) |

### Decisiones de interacción

- El escenario ocupa el ancho útil. A 1440 × 960 su superficie de dibujo pasa de 698 × 415 a 1198 × 612. El texto y las acciones quedan debajo. Cámara de 27°, separación según relación de aspecto y retirada de vecinos al inspeccionar. Un gesto veloz superior a 0,65 px/ms necesita 10,5 % del ancho frente al 16 % habitual, con mínimo de 38 px.
- useStage conserva el lienzo y la raíz Fiber al entrar, salir y cambiar de perspectiva. La inspección en línea conserva el contexto de lectura. Escape cierra primero el diálogo original si está abierto y después devuelve el foco al disparador. El giro limitado y los botones de zoom de 100 a 220 % evitan mostrar el reverso. Se descartaron otra escena modal, vueltas completas y controles ficticios sobre la captura.
- El marcador se proyecta sobre coordenadas normalizadas de la imagen. El encuadre sigue la zona seleccionada. Solo se solicita una textura grande para la pantalla central cuando se estabiliza y aporta resolución o se inspecciona. La anterior se libera al reemplazarla. Cada caso carga únicamente su propia textura en Three.js.
- Las placas se proyectan tras los mismos radios del diagrama. La selección eleva la placa activa y resalta los niveles adyacentes de los cuatro diagramas actuales. Las ramas y flechas siguen en SVG. Mi contribución adelanta el aporte personal y mantiene tecnología, función y fuente. Sin JavaScript se ven la captura, el diagrama y los enlaces. Con movimiento reducido se omite la escena. El selector 2D mantiene el lienzo pausado para volver sin descargar recursos otra vez.
- El cambio de perspectiva vuelve a encuadrar el selector para evitar que el desplazamiento anterior deje el diagrama fuera de vista. Se conservan pulsos y recompensas por navegación. Se descartaron partículas adicionales sobre nodos por el riesgo de tapar etiquetas.

### Coste frente a a5f7447

| Recurso gzip | Antes | Ahora |
|---|---:|---:|
| JS inicial | 89,24 kB | 91,52 kB |
| JS diferido de escena | 187,62 kB | 189,04 kB |
| CSS | 6,45 kB | 7,34 kB |

Cuatro activaciones consecutivas del botón siguiente por escenario desde reposo, sin grabación. Chrome local, servidor Vite de producción, ventanas de 1440 × 960 y 390 × 844. Medianas de milisegundos entre el clic programático y los cambios de data-moving del bucle Fiber. Se midió el código de escena definitivo antes del último ajuste de desplazamiento y orden de controles en los casos. Estos tiempos miden inicio de cálculo y reposo, sin medir presentación en GPU ni FPS.

| Escenario | Inicio antes → ahora | Reposo antes → ahora | Suma de desplazamientos antes → ahora |
|---|---:|---:|---:|
| Escritorio | 8 → 8 | 819 → 819 | 0,0061 → 0,0122 |
| Móvil emulado | 8,5 → 8 | 819 → 820 | 0,0086 → 0,0147 |
| SwiftShader forzado | 39 → 69 | 1033 → 1155 | 0,0061 → 0,0122 |

Tras cinco cuadros lentos acumulados durante movimiento se reduce la resolución de dibujo. Con SwiftShader el búfer bajó a 742 × 379. Persiste una penalización de 122 ms hasta reposo. Se ofrece Usar 2D y reactivación explícita. La suma de layout-shift sin entrada reciente incluye cambios derivados del clic sintético. No representa CLS de campo. LCP inicial observado en una sola carga por modo de 756 a 84 ms en escritorio y de 96 a 80 ms en móvil, sin control del calentamiento de caché. No se infiere mejora. El heap JS pasó de 10,2 a 9,1 MiB y de 9,4 a 11,6 MiB respectivamente. No se midió memoria de GPU.

### Alcance de la verificación

Playwright comprueba geometría a 320, 390, 768, 1024 y 1440 px. Comprueba identidad del contexto WebGL2 antes y después de la inspección, la galería y las perspectivas de cada caso, visibilidad simulada del documento, teclado, pérdida real del contexto con WEBGL_lose_context, alternativa sin JS y navegación rápida. Se probaron los enlaces por destino. Pendientes hardware móvil, GPU de gama media, pestaña oculta real, otros motores, lector de pantalla, zoom nativo y permisos de difusión. El aviso de tamaño de Vite y el de THREE.Clock continúan.

## Ajuste de claridad y nitidez

En reposo solo aparece «Ampliar». Con WebGL, la inspección reúne la apertura del original y el cambio a 2D. Sin WebGL o con movimiento reducido se abre el original directamente. En los casos, Arquitectura explica el recorrido y Mi contribución muestra el trabajo y la evidencia del nodo. El detalle por área queda plegado en esa pestaña y disponible en el HTML sin JavaScript.

[Comparativa del texto, antes arriba](../evidencias/claridad/detalle.png) · [Escritorio](../evidencias/claridad/ahora1440.png) · [Móvil](../evidencias/claridad/ahora390.png)

Chrome, compilación de producción y densidad emulada 2×. A 1440 × 1000 el búfer en reposo pasó de 1317 × 679 a 1969 × 1015. A 390 × 1000 pasó de 436 × 353 a 698 × 566. Se recupera la resolución al detener la escena y se limita la densidad a 2× con un objetivo de dos millones de píxeles. La textura central de alta resolución usa filtrado lineal. El mayor búfer supone más memoria y puede aumentar el coste de dibujo en equipos modestos. No se añadieron dependencias.

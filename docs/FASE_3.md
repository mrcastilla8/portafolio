# Microinteracciones

## Auditoría previa sobre acef1fef

Cada fila agrupa controles con idéntico comportamiento. El anillo de foco visible mide 3 px. La presión común aplica escala 0,97 y contorno de 2 px. Con movimiento reducido permanecen el contorno y los cambios de color, sin transformaciones ni transiciones.

| Control en reposo | Puntero | Foco visible | Presión | Activación y resultado | Recuperación | Movimiento reducido | Evaluación |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Saltar al contenido, fuera de vista | Color | Aparece con anillo | Común | Enter enfoca main | Tab continúa | Inmediato | Conservar |
| Marca, enlaces de sección y volver arriba | Color y elevación | Anillo | Común | Ancla nativa | Historial | Salto inmediato | Conservar |
| Menú, icono y aria-expanded | Superficie | Anillo | Común | Botón alterna lista instantánea | Escape devuelve foco, enlace cierra | Inmediato | Falta continuidad |
| Tema, icono y nombre del destino | Superficie | Anillo | Común | Alterna y guarda tema | Si falla, solo documento actual | Inmediato | Superficies abruptas |
| Explorar y Contactar, botones | Fondo y elevación | Anillo | Común | Ancla a proyectos o contacto | Historial | Contorno y fondo | Conservar |
| Hablemos y correo | Fondo | Anillo | Común | Abre cliente de correo | Dirección visible | Contorno | Conservar |
| GitHub, LinkedIn y enlace del esquema | Color | Anillo | Común | URL externa | Atrás | Color | Conservar |
| Foto y leyenda Ampliar | Elevación y subrayado | Anillo | Escala toda la foto | WebP completo | Atrás | Subrayado | Respuesta desproporcionada |
| Ver caso, botón terracota | Fondo y elevación | Anillo | Común | HTML del caso | Atrás o Todos | Contorno | Afinar dirección |
| Código y fuentes | Subrayado | Anillo | Común | Repositorio o documento | Atrás | Subrayado | Diferenciar destino externo |
| Todos y Siguiente caso | Subrayado | Anillo | Común | Portada o siguiente HTML | Historial | Subrayado | Conservar enlaces |

El hero entraba como un bloque de 400 ms. Las cuatro fichas ya separaban sus tres destinos. No hay acciones asíncronas propias que requieran simular espera o éxito.

## Resultado y alternativas

| Interacción | Cambio respecto a la auditoría | Propósito | Sin movimiento |
| --- | --- | --- | --- |
| Hero | Saludo, título, descripción, acciones y esquema, cada 60 ms. Desde 88 % de opacidad y 6 px durante 420 ms. Termina en 660 ms. | Expresivo, presenta la jerarquía una sola vez por carga | Todo visible de inmediato |
| Ampliar | Marco activo, subrayado y énfasis del icono. Sin escalado de la imagen al presionar | Funcional, abre la captura en el visor | Marco, subrayado y contorno |
| Ver caso y Código | Flecha horizontal para el caso, diagonal para el repositorio. Al pulsar vuelve al origen | Funcional, diferencia acciones independientes | Fondo, subrayado y contorno |
| Menú | Abre en 300 ms y sale en 140 ms. Al cerrar se vuelve inerte inmediatamente. Escape restaura el foco. Se reinicia al cruzar 900 px | Funcional, muestra el estado y mantiene el orden de tabulación | Icono, borde y aria-expanded inmediatos |
| Tema | Revelado lateral de 210 ms desde el lado del selector. Cada superficie conserva el contraste con su texto. Si falla localStorage se intenta sessionStorage y luego queda el estado del documento | Funcional, confirma el nuevo estado con icono y nombre accesible. El barrido es expresivo | Cambio directo |
| Casos | Transición nativa breve de 140 ms entre documentos compatibles | Continuidad expresiva | Enlaces HTML directos |

Las acciones restantes conservan el comportamiento de la matriz inicial. CSS controla los tiempos y la curva de salida. La API nativa View Transitions permite enseñar el nuevo tema sin interpolar texto oscuro y fondo claro hasta tonos indistinguibles. El recorte se aplica solo a la instantánea de la ventana. Sin soporte para transiciones tipadas el cambio es directo. Los enlaces entre documentos funcionan sin interceptar clics, sin router adicional y sin depender de Motion. Si el navegador ignora las transiciones discretas, el menú sigue abriendo y cerrando. Sin JavaScript, las secciones y los cinco HTML siguen disponibles.

## Criterios utilizados

| Guía | Aplicación |
| --- | --- |
| Build For Good UX | Resultado y recuperación por acción, cierre interrumpible y almacenamiento bloqueado |
| UI/UX Pro Max | Separación entre enlaces, respuesta táctil independiente del puntero y conservación de la composición |
| Impeccable · animate | Una sola secuencia editorial y respuesta breve en controles repetidos |
| Web Design Guidelines | Foco visible, propiedades explícitas, dimensiones reservadas y alternativa sin movimiento |

## Evidencia y medición local

[Escritorio claro](../evidencias/fase-3/escritorio-claro.png) · [Oscuro](../evidencias/fase-3/escritorio-oscuro.png) · [Móvil claro](../evidencias/fase-3/movil-claro.png) · [Oscuro](../evidencias/fase-3/movil-oscuro.png)

[Recorrido de escritorio](../evidencias/fase-3/escritorio.mp4) · [Menú táctil y tema](../evidencias/fase-3/movil.mp4) · [Recorrido reducido](../evidencias/fase-3/reducido.mp4)

Chrome 159 en Windows, compilación de producción servida localmente, sin limitación artificial de CPU o red. Playwright grabó los recorridos a 1440 × 960 y 390 × 844. FFmpeg convirtió los vídeos a MP4 sin audio. Las evidencias quedan fuera de dist. El desplazamiento instantáneo entre controles de escritorio es parte del guion de grabación.

En una ejecución sin grabación se observaron entradas de layout-shift y longtask mediante PerformanceObserver desde la carga, durante la alternancia de tema, apertura y cierre del menú, interacción con capturas y navegación al primer caso. Antes de precargar las tres fuentes latinas ya utilizadas se registraron desplazamientos iniciales de 0,0265 en móvil y hasta 0,0553 en el caso. Tras la precarga no se registraron desplazamientos ni tareas de 50 ms o más en esa pasada. Con grabación sí se observaron tres tareas iniciales de 86 a 116 ms. No se aisló su causa. Son muestras de laboratorio, sin estimación de métricas de campo.

CSS comprimido de 3,28 a 3,90 kB y JavaScript de 78,27 a 78,48 kB según Vite. Sin cambios en dependencias, archivos de fuentes ni WebP. Los permisos de difusión siguen [pendientes](FASE_2.md#revisión-de-publicación). Quedan por probar dispositivos físicos, lector de pantalla y otros motores.

## Ampliación de capturas en portada y casos

La activación del enlace abre un diálogo nativo sin cambiar la URL. La imagen completa se carga al abrir. «Ver al 100 %» permite recorrer los detalles con desplazamiento táctil o teclado y «Ajustar» recupera la vista completa. Escape, el botón de cierre y la pulsación en el fondo devuelven el foco al enlace. Sin JavaScript o sin soporte para el diálogo, el enlace abre el WebP en otra pestaña y conserva la página de lectura.

[Visor en móvil](../evidencias/aportes/visor-390.png) · [Visor en escritorio](../evidencias/aportes/visor-1440.png)

## Diagramas de arquitectura

Cada caso tiene un enlace permanente a `#arquitectura`. Los diagramas originales resumen un recorrido concreto del sistema. Las flechas representan la dirección del flujo descrito. El color destaca las conexiones inmediatas del componente activo. La selección muestra su función, el aporte personal y una referencia de la [matriz de atribuciones](APORTES.md).

- [Live Whisper](../evidencias/arquitectura/live-whisper.png) sigue el audio desde la captura hasta el historial.
- [Marketing CRM](../evidencias/arquitectura/marketing-crm.png) separa grabaciones e informes en la API de telemarketing.
- [SGPI](../evidencias/arquitectura/sgpi.png) reúne perfiles y proyectos en la importación y sigue la consulta hasta el portal.
- [G6](../evidencias/arquitectura/productos-ofertas.png) detalla dos rutas del Gateway vinculadas a Bulk y Combos. El resto de servicios queda fuera del esquema.

Los controles de opción nativos permiten entrar con Tab, cambiar con las flechas y continuar al enlace de evidencia. La selección funciona sin JavaScript mediante CSS y SVG. Todos los paneles comparten una celda para reservar el espacio del más alto. El movimiento reducido conserva los estados de foco y selección y desactiva el desplazamiento y las transiciones.

## Fase 3.1 · Explorar el sistema

| Vista | Antes · 0656442 | Después |
|---|---|---|
| Escritorio claro | [Onda fija](../evidencias/fase-31/antes1440.png) | [Etapa activa y foco](../evidencias/fase-31/ahora1440.png) |
| Móvil oscuro | [Solo etapas](../evidencias/fase-31/antes390.png) | [Onda y toque](../evidencias/fase-31/ahora390.png) |

[Recorrido con teclado y ratón](../evidencias/fase-31/1440.mp4) · [Recorrido táctil emulado](../evidencias/fase-31/390.mp4)

- [Onda](../evidencias/fase-31/onda.mp4). Cada cuarto representa una etapa conceptual. La forma es ilustrativa. El marcador se actualiza bajo demanda en el siguiente fotograma. Se conserva la lista estática. En móvil se amplió el espacio del esquema para admitir la onda y objetivos de 44 px.
- [Galería](../evidencias/fase-31/galeria.mp4). Flechas, botones o gesto horizontal de más de 55 px con predominio horizontal de 2 a 1. Al ampliar se reserva el gesto para desplazamiento. Escape devuelve el foco al enlace de apertura.
- [Contacto](../evidencias/fase-31/correo.mp4). La grabación simula una promesa de escritura resuelta para preservar el portapapeles del equipo. Playwright comprueba la dirección entregada y la recuperación manual sin API. El sitio espera la escritura real.
- [Caso](../evidencias/fase-31/caso.mp4). Chrome canceló la ida en una prueba con la regla de navegación en la hoja externa. Tras moverla al encabezado, dos recorridos con pagereveal confirmaron las capas antigua y nueva de foto-live-whisper en ambos sentidos. La navegación HTML sigue disponible si el navegador omite el efecto.
- [Arquitectura](../evidencias/fase-31/diagrama.mp4). La selección nativa mantiene las ramas documentadas. Al cambiar de nodo se reemplazan los trazos para cancelar el pulso anterior. Sin movimiento permanece el color de selección.

### Coste y límites

Vite en producción frente a 0656442, gzip en kB. JavaScript de 85,21 a 86,45 y CSS de 4,86 a 5,46. Sin dependencias nuevas. Chrome local con grabación, tres selecciones desde clic hasta el segundo requestAnimationFrame, 10/17/13 ms a 1440 y 11/8/9 ms a 390. La suma de entradas layout-shift sin entrada reciente durante carga y exploración del hero pasó de 0 a 0,00028 en escritorio y permaneció en 0 en móvil. La referencia estática solo permitía medir carga. Muestras de laboratorio sin inferencia de Core Web Vitals. Pendientes lector de pantalla, dispositivos físicos, otros motores y permisos de difusión.

### Siguientes iteraciones

Priorizar una prueba de indicador de lectura en los casos largos si los lectores pierden su posición. Evaluar Ctrl/Cmd + K cuando haya más destinos y comprobar conflictos con el navegador. Descartar por ahora el halo de puntero porque altera el contraste de capturas reales y la aparición al entrar en pantalla porque retrasa la comparación de fichas.

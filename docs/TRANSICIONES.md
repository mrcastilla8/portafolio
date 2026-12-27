# Recorrido del portafolio

Base 9b59ed0. Ejecutar npm run build y npm run preview. En otra terminal, node scripts/medir-recorrido.mjs mide una pasada en Chrome sin WebGL con 120 avances, más un segundo de reposo. La suma de cambios de diseño sin entrada reciente es diagnóstica, no una medición de campo. Los intervalos superiores a 33,4 ms dependen de la carga del equipo.

| Base | Último LCP observado | Cambios de diseño | Intervalos largos | Tareas largas en reposo |
| --- | --- | --- | --- | --- |
| 1440 × 900 | 1460 ms | 0 | 1 | 0 |
| 390 × 844 | 1128 ms | 0 | 0 | 0 |

La prueba inicial de sensores falló en profile.spec.ts al leer el impulso del eje de profundidad. Las otras 31 pasaron.

## Referencias

[transitions.dev](https://github.com/Jakubantalik/transitions.dev) de Jakub Antalík inspira la dirección de Page side-by-side, la confirmación Success check y los cambios de icono y menú. Implementación propia con los tiempos semánticos de style.css para el portafolio. [Licencia de la referencia](https://github.com/Jakubantalik/transitions.dev/blob/main/LICENSE).

## Entrega y comprobación

Las cinco escenas usan desplazamiento nativo, observación de tamaño y un tramo adicional solo cuando el contenido cabe bajo la cabecera. Hasta 900 px, con movimiento reducido o sin observadores, el documento mantiene el flujo normal. El carrusel conserva su diseño apilado hasta 960 px y con movimiento reducido.

1. Abrir /#proyectos a 1440 × 900 y avanzar al segundo proyecto. Retroceder al primero. El contador de exploración permanece intacto.
2. Seleccionar el tercero, salir de la sección y volver. Abrir el caso y regresar. La [selección permanece pausada](../evidencias/recorrido/pausa.png).
3. Pulsar Reanudar recorrido. Se alinea la posición inmediatamente con el centro del tramo elegido y el foco regresa al selector. Al seguir bajando se muestra el [cuarto proyecto](../evidencias/recorrido/continuacion.png).
4. Repetir con movimiento reducido. No hay fijación ni botón de reanudación. Verificar el acceso por teclado, los enlaces y la vista original de la captura.

### Medición local de la entrega

Una pasada en Chrome con la misma configuración de la base. Se registran por separado el último candidato a LCP tras 1,5 s de espera inicial y el último observado tras desplazar la página por programa. Este segundo valor incluye contenido que aparece durante el recorrido. Ninguno representa el percentil 75 de usuarios reales.

| Vista | LCP inicial | Último candidato | Suma de cambios | Intervalos > 33,4 ms | Tareas largas en reposo |
| --- | --- | --- | --- | --- | --- |
| 1440 × 900 | 1440 ms | 2836 ms | 0,038 | 6 de 120 | 0 |
| 390 × 844 | 1128 ms | 1128 ms | 0 | 1 de 120 | 0 |

El recorrido de escritorio añade trabajo frente a la base. El JS inicial comprimido pasó de 96,17 a 97,28 kB y el CSS de 8,29 a 9,25 kB. Se mantiene la advertencia del módulo diferido de Three.js (712,83 kB antes de gzip). Las capturas de recorrido usan la alternativa sin WebGL. Las pruebas del carrusel verifican por separado WebGL y pérdida de contexto.

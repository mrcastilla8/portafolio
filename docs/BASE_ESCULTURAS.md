# Base del experimento de esculturas

La referencia es el contenido de master en `3e7de6d`, incluida la arquitectura del PR #24. La comparación se hace en el visor de proyectos, en portada y en el caso de Live Whisper. Las capturas se centran en el visor, por lo que pueden cortar el texto contiguo.

## Activación

Abrir `/?esculturas=1` para marcar la sesión de la pestaña. El documento tendrá el atributo `data-esculturas="true"` también al abrir un caso. Usar `/?esculturas=0` para desactivarlo. Si el navegador bloquea el almacenamiento, la elección dura una página. En esta fase el indicador no modifica la presentación.

## Repetir la medición

Con Node 24, Chrome y la compilación de producción, ejecutar en dos terminales:

```sh
npm ci
npm run build
npm run preview -- --port 4188
```

```sh
node scripts/medir-esculturas.mjs http://localhost:4188
npm run e2e -- --workers=1
```

El script usa una página aislada por combinación y mide secuencialmente. Guardar la salida antes de lanzar Playwright si se usa el directorio predeterminado test-results. Un segundo argumento permite elegir otra carpeta vacía.

## Lectura de resultados

[Mediciones originales](../evidencias/base-esculturas/medidas.json) y [capturas](../evidencias/base-esculturas/) en Chrome local sobre Windows, con WebGL2 por software (SwiftShader) o desactivado, temas claro y oscuro, 390 × 844 táctil y 1440 × 900.

- `loadMs` mide el final del evento de carga. `bytes` suma transferSize de los recursos secundarios observados, sin el documento.
- `frameP95ms` es el percentil 95 de 30 intervalos de requestAnimationFrame tras esperar 1,8 s en el visor. Describe la cadencia del navegador en reposo, no el rendimiento de animación bajo carga.
- `draws1s` cuenta llamadas de dibujo WebGL2 durante el segundo siguiente. Las ocho vistas con WebGL mostraron un lienzo y cero llamadas en ese intervalo. Las ocho alternativas HTML mostraron cero lienzos.
- `heapMiB` mide memoria usada del montón de JavaScript mediante CDP, sin incluir memoria gráfica.

Cada escenario se ejecutó una vez. No son métricas de campo ni resultados de Lighthouse. Para comparar la nueva versión separar reposo con pausa, ambiente activo y manipulación. Registrar también pérdida de contexto, movimiento reducido, navegación entre proyectos y restauración del foco. Mantener intactas las pruebas de reposo de la versión estable.

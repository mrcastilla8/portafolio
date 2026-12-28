# Esculturas interactivas

Experimento sobre master 3e7de6d. Incluye los seis destacados en una sola entrega de revisión. No modifica la activación predeterminada ni despliega la web.

## Probar la experiencia

1. Con Node 24 ejecutar `npm ci`, `npm run build` y `npm run preview -- --host 127.0.0.1 --port 4194 --strictPort`.
2. Abrir [la portada experimental](http://127.0.0.1:4194/?esculturas=1#proyectos). Cambiar de proyecto por flechas o arrastre horizontal. Pulsar una escultura abre su caso.
3. En el caso, desplazarse hasta ver la explicación lateral. En móvil aparece debajo. Tocar una pieza o usar los botones para leer el aporte y consultar el código. Arrastrar para girar, usar las flechas, pausar o restablecer. Escape restablece si el foco está en los controles.
4. Cambiar de tema, volver y repetir con movimiento reducido. Abrir [la versión estable](http://127.0.0.1:4194/?esculturas=0) para desactivar el experimento.

## Decisiones

- El atributo data-esculturas habilita la composición experimental. La entrada se recuerda por proyecto en la sesión y se registra al comenzar, aunque se interrumpa. Si se bloquea sessionStorage, el interruptor se limita a la URL y la memoria de entradas al documento.
- useStage entrega un único lienzo al colgante, retrato, escultura o visor técnico. ProjectCarousel3D solicita GalleryScene de forma diferida. El módulo de geometrías contiene las seis recetas paramétricas y construye solo la seleccionada. Al cambiar de escena libera las geometrías, texturas y materiales.
- El encuadre y la luz siguen al desplazamiento. Cada pieza utiliza una selección común para la intersección del puntero y los botones HTML. El panel reutiliza las contribuciones y sus evidencias de src/content.ts. El diagrama y la captura originales siguen disponibles en el caso.
- La transición comparte el nombre de la obra entre las dos páginas. Los navegadores compatibles animan las vistas de cada documento. El enlace normal sigue funcionando sin esa API. No se conserva un contexto WebGL entre documentos.
- Los materiales y las sombras son aproximaciones en tiempo real. Las animaciones son ilustrativas. La onda no escucha el micrófono, las fichas no indican precios reales y las barras no representan mediciones.
- Se conserva el HTML prerenderizado sin JavaScript. Con JavaScript y sin WebGL o con movimiento reducido se muestran renders estáticos. En Productos y Ofertas las dos primeras piezas muestran el estado separado y Combo el conjunto.

## Regeneración y pruebas

Con el servidor anterior activo, ejecutar de forma secuencial:

```sh
node scripts/render-esculturas.mjs http://127.0.0.1:4194
node scripts/medir-esculturas.mjs http://127.0.0.1:4194 evidencias/esculturas --esculturas
```

La primera orden genera catorce WebP transparentes de 960 × 600 con Chrome y SwiftShader. Recompilar para incluirlos en dist. La segunda aplica la metodología de [la referencia](BASE_ESCULTURAS.md) tras la entrada y registra también las llamadas de dibujo durante un segundo de pausa. No equivale a una medición en hardware móvil.

Ejecutar `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` y `npm run e2e -- --workers=1`. El servidor de pruebas reserva el puerto 4173. El bloque con WebGL usa un navegador independiente del proyecto base sin aceleración.

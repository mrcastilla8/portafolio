# Esculturas interactivas

Experimento sobre master 3e7de6d. Incluye los seis destacados en una sola entrega de revisión. No modifica la activación predeterminada ni despliega la web.

## Probar la experiencia

1. Con Node 24 ejecutar `npm ci`, `npm run build` y `npm run preview -- --host 127.0.0.1 --port 4194 --strictPort`.
2. Abrir [la portada experimental](http://127.0.0.1:4194/?esculturas=1#proyectos). Cambiar de proyecto por flechas o arrastre horizontal. Pulsar una escultura abre su caso.
3. En el caso, desplazarse hasta ver la explicación lateral. En móvil aparece debajo. Tocar una pieza o usar los botones para leer el aporte y consultar el código. Arrastrar para girar, usar las flechas, pausar o restablecer. Escape restablece si el foco está en los controles.
4. Cambiar de tema, volver y repetir con movimiento reducido. Abrir [la versión estable](http://127.0.0.1:4194/?esculturas=0) para desactivar el experimento.

## Decisiones

- El atributo data-esculturas habilita la composición experimental. La entrada se recuerda por proyecto en la sesión y se registra al comenzar, aunque se interrumpa. Si se bloquea sessionStorage, el interruptor se limita a la URL y la memoria de entradas al documento.
- useStage entrega un único lienzo al colgante, retrato, escultura o visor técnico. ProjectCarousel3D solicita GalleryScene de forma diferida. Solo se solicita el GLB del proyecto visible. Al cambiar de escena se cancela la descarga pendiente y se descarta cualquier resultado tardío. Si falla la carga, se conserva el render estático y el panel técnico. Al cambiar de escena libera las geometrías, texturas y materiales.
- El encuadre y la luz siguen al desplazamiento. Cada pieza utiliza una selección común para la intersección del puntero y los botones HTML. El panel reutiliza las contribuciones y sus evidencias de src/content.ts. El diagrama y la captura originales siguen disponibles en el caso.
- La transición comparte el nombre de la obra entre las dos páginas. Los navegadores compatibles animan las vistas de cada documento. El enlace normal sigue funcionando sin esa API. No se conserva un contexto WebGL entre documentos.
- Los materiales y las sombras son aproximaciones en tiempo real. Las animaciones son ilustrativas. La onda no escucha el micrófono, las fichas no indican precios reales y las barras no representan mediciones.
- Se conserva el HTML prerenderizado sin JavaScript. Con JavaScript y sin WebGL o con movimiento reducido se muestran renders estáticos. En Productos y Ofertas las dos primeras piezas muestran el estado separado y Combo el conjunto.

## Regeneración y pruebas

### Modelado con Blender 4.5 LTS

Los seis GLB de `public/esculturas/` están versionados. No hace falta instalar Blender para compilar ni para navegar por el sitio. Para rehacer las mallas desde la raíz del repositorio, ejecutar en una copia de trabajo limpia el siguiente comando. Sobrescribe las exportaciones y guarda los archivos editables en `private/alta/`.

```sh
blender --background --factory-startup --threads 4 --python-exit-code 1 --python scripts/esculturas.py
```

Añadir `-- --render-all` al final para obtener también las seis imágenes de estudio con Cycles y OptiX en una GPU compatible. Los renders se procesan en serie. Para generar una sola obra, usar por ejemplo `-- --only hm-fashion --render-all`. El suelo de estudio se crea después de exportar y queda fuera de la web.

Cada grupo de Blender conserva su nombre y pivote en glTF. El visor usa esos nombres para asociar el movimiento y las áreas del panel. En SGPI, el crecimiento de los documentos sigue la altura de la rama desde el lomo. En la camiseta deportiva, el ribete forma parte de las caras de la prenda. Three.js asigna materiales difusos con grano y relieve a partir del nombre de material. Los nodos de Cycles solo se emplean en el estudio.

### Respaldos para la web

Recompilar después de exportar los GLB. Con el servidor de vista previa activo, ejecutar de forma secuencial.

```sh
node scripts/render-esculturas.mjs http://127.0.0.1:4194
node scripts/medir-esculturas.mjs http://127.0.0.1:4194 evidencias/esculturas --esculturas
```

La primera orden admite un identificador opcional tras la URL para regenerar un solo caso. Sin ese argumento genera catorce WebP transparentes de 960 × 600 con Chrome y SwiftShader. Recompilar para incluirlos en dist. La segunda aplica la metodología de [la referencia](BASE_ESCULTURAS.md) tras la entrada y registra también las llamadas de dibujo durante un segundo de pausa. No equivale a una medición en hardware móvil.

Ejecutar `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` y `npm run e2e -- --workers=1`. El servidor de pruebas reserva el puerto 4173. El bloque con WebGL usa un navegador independiente del proyecto base sin aceleración.

## Observaciones de laboratorio

Las [mediciones y capturas del experimento](../evidencias/esculturas/) corresponden a la revisión b532306, antes de agrupar las barras. En las ocho vistas con WebGL y movimiento ambiental, la pausa detuvo las llamadas de dibujo en el segundo observado. Las barras se agruparon después con InstancedMesh para reducir el número de llamadas.

Lighthouse móvil en la portada experimental local con Chrome sin GPU, una muestra por versión. Se adelantó la selección del experimento y se retiró la espera de la animación del texto inicial. La primera muestra dio rendimiento 85 y LCP 4,2 s. La segunda dio rendimiento 94, accesibilidad 100, buenas prácticas 100, SEO 92, CLS 0 y LCP 2,9 s. El LCP aún supera la referencia de 2,5 s. No se midió el percentil 75 de visitantes reales ni se verificó el consumo en un móvil físico.

## Revisión del acabado mate

[Vista conjunta de los seis modelos](../evidencias/ceramica.png) obtenida de los renders de Three.js con el tema oscuro. El material Lambert elimina el brillo especular. El grano procedural varía el color a tres escalas y modifica las normales de la superficie. Además, el tejido de la camiseta incorpora un patrón que se atenúa a distancia. Una luz direccional proyecta sombras entre las piezas con un mapa de 1024 × 1024 mientras el visor está montado.

Las cifras de laboratorio anteriores corresponden al prototipo previo a los GLB y a las sombras. La onda usa ahora piezas independientes de Blender. Sigue pendiente medir el rendimiento en un móvil físico.

# Esculturas interactivas

La portada y los seis casos muestran las esculturas de forma predeterminada. Con movimiento reducido o sin WebGL se conservan las imágenes de respaldo y el contenido técnico.

## Probar la experiencia

1. Con Node 24 ejecutar `npm ci`, `npm run build` y `npm run preview -- --host 127.0.0.1 --port 4194 --strictPort`.
2. Abrir [la portada](http://127.0.0.1:4194/#proyectos). Cambiar de proyecto por flechas o arrastre horizontal. Pulsar una escultura abre su caso.
3. En el caso, desplazarse hasta ver la explicación lateral. En móvil aparece debajo. Tocar una pieza o usar los botones para leer el aporte y consultar el código. Arrastrar para girar. Con el foco en pausa o restablecimiento, las flechas izquierda y derecha del teclado giran la escultura. Escape restablece la vista. En la inspección de capturas, las flechas verticales también permiten inclinar la vista.
4. Cambiar de tema, volver y repetir con movimiento reducido. Abrir [la vista clásica](http://127.0.0.1:4194/?esculturas=0) para usar capturas durante la sesión de la pestaña. Con `?esculturas=1` se vuelve a las esculturas.

## Decisiones

- El atributo data-esculturas habilita la composición predeterminada. La entrada se recuerda por proyecto en la sesión y se registra al comenzar, aunque se interrumpa. Si se bloquea sessionStorage, el interruptor se limita a la URL y la memoria de entradas al documento.
- useStage entrega un único lienzo al colgante, retrato, escultura o visor técnico. ProjectCarousel3D solicita GalleryScene de forma diferida. En el carrusel se prepara también la siguiente obra en orden circular después de 650 ms de visibilidad. Se guarda una sola geometría adicional con sus animaciones, luz y mapas, sin crear otro lienzo ni consumir la entrada de sesión. Se reutiliza la solicitud incluso si el usuario avanza durante la descarga. Se omite en los casos individuales y con ahorro de datos. Al cambiar de escena se cancela la descarga pendiente y se descarta cualquier resultado tardío. Si falla la carga, se conserva el render estático y el panel técnico. Al cambiar de escena libera las geometrías, texturas y materiales.
- El encuadre y la luz siguen al desplazamiento. Cada pieza utiliza una selección común para la intersección del puntero y los botones HTML. El panel reutiliza las contribuciones y sus evidencias de src/content.ts. El diagrama y la captura originales siguen disponibles en el caso.
- La transición comparte el nombre de la obra entre las dos páginas. Los navegadores compatibles animan las vistas de cada documento. El enlace normal sigue funcionando sin esa API. No se conserva un contexto WebGL entre documentos.
- Los materiales y las sombras son aproximaciones en tiempo real. Las animaciones son ilustrativas. La onda no escucha el micrófono, las fichas no indican precios reales y las barras no representan mediciones.
- Se conserva el HTML prerenderizado sin JavaScript. Con JavaScript y sin WebGL o con movimiento reducido se muestran renders estáticos. En Productos y Ofertas las dos primeras piezas muestran el estado separado y Combo el conjunto.

## Regeneración y pruebas

### Modelado con Blender 4.5 LTS

Los seis GLB de `public/esculturas/` están versionados. No hace falta instalar Blender para compilar ni para navegar por el sitio. Para rehacer las mallas y las superficies, ejecutar desde la raíz del repositorio con Node y Blender en la ruta del sistema. El compresor de texturas usa el binario de Windows x64 del paquete local o el ejecutable basisu disponible en la ruta del sistema. El proceso sobrescribe las exportaciones y guarda los archivos editables en `private/alta/`.

```sh
npm install --prefix private/tools --ignore-scripts gltfpack@1.3.0 basisu@1.16.3
blender --background --factory-startup --python-exit-code 1 --python scripts/superficies.py
blender --background --factory-startup --threads 4 --python-exit-code 1 --python scripts/esculturas.py -- --hybrid
```

Cambiar `--hybrid` por `--render-all` para obtener también las seis imágenes de estudio con Cycles y OptiX en una GPU compatible. Los renders se procesan en serie. Para generar una sola obra, usar por ejemplo `-- --only hm-fashion --render-all`. El suelo de estudio se crea después de exportar y queda fuera de la web.

Cada grupo de Blender conserva su nombre y pivote en glTF. El visor usa esos nombres para asociar el movimiento y las áreas del panel. En SGPI, el crecimiento de los documentos sigue la altura de la rama desde el lomo. En la camiseta deportiva, el ribete forma parte de las caras de la prenda. En H&M las mangas y el torso forman una sola superficie. El generador comprueba la conectividad, relaja el paño con gravedad y conserva los vértices de unión antes de subdividir y añadir espesor.

El GLB conserva los materiales PBR, las coordenadas UV y la luz precalculada en los vértices. Cycles separa las articulaciones en una malla temporal y calcula oclusión y luz difusa indirecta con 32 muestras y hasta cuatro rebotes difusos. Los dos pases se combinan en el atributo de color de los vértices. Para equipos sin OptiX, añadir `--cpu` después de `--hybrid`. La iluminación entre piezas móviles depende de las sombras en tiempo real. Meshopt comprime las geometrías sin eliminar los pivotes.

El entorno HDR y los mapas repetibles de algodón, arcilla, marfil, papel, cordón y cuero son originales. Los mapas de tono también modulan la rugosidad y los mapas normales aportan relieve. Se comprimen en KTX2 con mipmaps. Cada escena descarga solo los pares de mapas correspondientes a sus materiales. La entrada comienza con el material base y la luz horneada en cuanto llega el GLB. El HDR y las texturas se incorporan sin reiniciar el movimiento. En la portada, el respaldo entra en movimiento mientras se descarga la geometría y cede el lugar al primer fotograma dibujado. Un error al cargar el GLB conserva la imagen de respaldo.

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

[Vista conjunta de los seis modelos](../evidencias/ceramica.png) obtenida de los renders de Three.js con el tema oscuro. El visor utiliza los materiales del GLB con iluminación HDR. El acabado de estudio en Cycles y la aproximación interactiva difieren por el transporte de luz, las sombras y el microdetalle.

Las cifras de laboratorio anteriores corresponden al prototipo previo a los GLB y a las sombras. La onda usa ahora piezas independientes de Blender. Sigue pendiente medir el rendimiento en un móvil físico.

## Luz de estudio y diagramas

La vista de esculturas ajusta la exposición y el mapeo de tonos AgX mientras está montada. Una luz principal alta, una de contorno, el ambiente y el panorama HDR iluminan las piezas. Un plano transparente recibe las sombras y suaviza sus bordes al llegar al límite del visor. Al liberar el lienzo se restauran la exposición, las sombras y el mapeo de tonos para los demás visores.

El enlace «Ver diagrama de arquitectura» abre la pestaña Arquitectura de cada caso. El diagrama conserva los modelos originales de Three.js en Arquitectura y Mi contribución. Cuando el lienzo no está disponible o no ha terminado de dibujarse, se muestran imágenes con fondo transparente de esos mismos modelos. Los textos y las evidencias siguen siendo HTML.

Para rehacer los siete iconos, iniciar la vista previa y ejecutar `node scripts/render-diagramas.mjs http://127.0.0.1:4194`. El script recorre los seis casos en serie y comprueba que cada recorte tenga contenido y transparencia. Recompilar después de regenerar los recursos.

## Modo híbrido

La opción de Blender `--hybrid` genera seis WebP transparentes de 1280 × 800 con 40 muestras en Cycles. La cámara replica la pose frontal de Three.js, con 27 grados de campo vertical. Al terminar el movimiento ambiental, el visor atenúa el giro y la distancia vinculada al desplazamiento. Solo sustituye la escena en la pose inicial, sin selección, con encuadre 16:10 y tras decodificar la imagen. La pausa conserva la pose. El giro y la selección reactivan el visor. Si la imagen falla o se solicita ahorro de datos, sigue funcionando Three.js. El parámetro `render=1` captura únicamente la versión interactiva en pose fija.

En equipos compatibles, la luz principal usa PCSS con búsqueda de bloqueadores y penumbra variable. Se procesa la imagen en un destino HDR con hasta cuatro muestras por píxel. El pase de pantalla aproxima la oclusión mediante horizontes en cuatro direcciones y estima sombras de contacto hacia la luz. Aplica desenfoque de entrada, halo de altas luces, curva de color por canal, viñeta y grano. El marfil incorpora una aproximación cálida en los bordes. El mapa de profundidad solo contiene las superficies visibles y el cálculo de dispersión es aproximado.

El visor omite el pase HDR en pantallas de hasta 640 px, con ahorro de datos o sin soporte de color flotante. Si se acumulan fotogramas lentos, libera el destino, reduce la densidad y usa sombras filtradas. Para verificar el cambio de pose, ejecutar la compilación y después `npm run e2e -- --workers=1`. La prueba táctil espera el render de reposo y comprueba el regreso al giro y la recuperación de la imagen al perder el contexto.

## Calibración cromática frente a Cycles

[Comparación visual de BI Olist y SGPI](../evidencias/calibracion.png). Las columnas corresponden a la versión anterior, la versión calibrada y el render de referencia. La exposición AgX es 1,56 y el relleno hemisférico es 0,41 en ambos temas. La opacidad de la sombra del suelo conserva el ajuste de cada tema.

El visor aplica una tabla de color sRGB después del mapeo de tonos. La tabla tiene una fila para la terracota y otra para el marfil. Interpola entre ambas según el color del píxel. Cada ruta de renderizado tiene sus propios valores de entrada. Los anclajes son percentiles por canal de las capturas sin corrección y de los renders de Cycles, con el mismo peso para cada proyecto. Los extremos se mantienen en negro y blanco. La salida directa usa la tabla del material y la ruta HDR aplica la suya en el pase final, una sola vez.

Para comprobar los respaldos, ejecutar `node scripts/medir-color.mjs public/esculturas oscuro` y repetir con `claro`. El tercer argumento opcional indica una carpeta con las imágenes de la otra versión de Three.js para intersectar las máscaras. La medición descarta transparencias y separa familias por color. El marfil incluye papel y algodón. La ruta ligera se comprobó en Chrome con un viewport de 600 px y el mismo lienzo de comparación de 960 × 600.

| Media de las seis esculturas en oscuro | Antes | Calibrado | Cycles |
| --- | ---: | ---: | ---: |
| Saturación HSL de terracota | 47,92 % | 58,47 % | 59,02 % |
| Luminosidad HSL de terracota | 50,09 % | 44,31 % | 44,16 % |
| Saturación HSL de marfil | 22,94 % | 16,27 % | 15,64 % |
| Luminosidad HSL de marfil | 68,05 % | 67,88 % | 67,99 % |

Se compararon los mismos píxeles en ambas versiones y Cycles, en pose frontal. La media del error absoluto por canal RGB en escala de 0 a 255 pasó de 21,13 a 12,26 en terracota y de 14,73 a 12,35 en marfil. Siguen existiendo diferencias locales de sombreado y textura. Las cifras describen estas seis vistas, sin extrapolación a otros ángulos ni pantallas.

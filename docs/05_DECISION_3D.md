# 05 — ADR 3D · Carrusel e inspección técnica

## Decisión de fase 4.1

El propietario aprueba expresamente Three.js para explorar los cuatro proyectos destacados de la portada y sus cuatro casos individuales. La ampliación autoriza inspeccionar la interfaz auténtica, situar puntos explicativos y representar en profundidad los componentes del diagrama existente y sus aportes. La escena representa las capturas verificadas como pantallas, con un solo lienzo y controles HTML. React Three Fiber 9 integra Three.js con React 19. No se requiere Drei. El mismo lienzo se conserva al inspeccionar y al cambiar de perspectiva. Cada documento tiene como máximo un contexto. La vista original ampliable, la selección de componentes y los enlaces permanecen en HTML. La versión 2D es la base funcional. La decisión no autoriza desplegar ni añadir 3D a otras secciones.

Véanse [implementación, medición y límites](FASE_4.md).

## Portada · experimento aprobado para revisión

Marco eligió el colgante personal a la derecha del texto, con balanceo desde la cadena y luz que responde al puntero o al toque. El esquema de cuatro etapas pasa al caso de Live Whisper. Se mantienen los criterios de accesibilidad, rendimiento y revisión humana antes de integrar.

La fotografía con transparencia y el mapa de profundidad provienen de los adjuntos del propietario. Ambos usan el mismo recorte proporcional. El material calcula las normales por diferencias de altura y simula un relieve frontal. La imagen HTML permanece disponible sin WebGL, sin JavaScript y con movimiento reducido. El carrusel tiene prioridad cuando ambos elementos son visibles y reutiliza el mismo lienzo y contexto. La escena deja de solicitar cuadros al estabilizarse.

## Antecedentes del hero · propuestas anteriores

La primera maqueta usaba una escultura genérica, rechazada por carecer de vínculo personal y función. La segunda presenta una arquitectura isométrica/WebGL del pipeline de Live Whisper con etapas seleccionables. Al propietario le gusta el concepto general V2, pero **el 3D aún no convence al 100%**. Está prohibido presentar el 3D del hero como requisito cerrado.

## Tecnología ya decidida (independiente de la aprobación visual)
- **Motor 3D obligatorio:** Three.js (`three`) para cualquier visualización 3D futura de este portafolio.
- **Integración recomendada con React:** `@react-three/fiber` (React Three Fiber), que renderiza escenas utilizando Three.js; `@react-three/drei` es un conjunto de helpers opcionales.
- No sustituir Three.js por Babylon.js, Spline u otro motor sin nueva decisión explícita del propietario. Si una escena requiere APIs directas de Three.js, pueden usarse a través del mismo motor o mediante integración nativa encapsulada y justificada.
- La librería está elegida, **no la escena 3D**. No instalar estas dependencias ni implementar el 3D en el PR inicial.

## Hipótesis
Una visualización interactiva que enseñe cómo funciona un sistema real podría demostrar criterio de ingeniería y diferenciar el portfolio. La alternativa 2D/SVG quizá explique mejor la arquitectura, cargue más rápido y sea más accesible.

## Alternativas a evaluar
A. **Sin 3D en hero**: composición editorial + ilustración o diagrama técnico original estático/dinámico 2D. Puede ser V1 preferida si el 3D no justifica el coste.
B. **3D explicativo en caso Live Whisper**: visitante entra voluntariamente; nodos de arquitectura muestran decisiones y datos, con versión DOM/SVG equivalente.
C. **3D lateral en hero**: solo si al menos una interacción ayuda a entender un sistema/experiencia del propietario, y se justifica no diferirla al caso de estudio.

## Protocolo de experimento (PR aparte)
1. Construir una propuesta mínima A y una B o C, con la misma información y función.
2. Demostrar el beneficio: aprendizaje concreto al explorar etapas, navegación comprensible, texto explicativo actualizado y vínculos a evidencia; evitar «rotar por rotar».
3. Medir impacto: paquete JS adicional, tiempo de carga, FPS/CPU móvil, LCP y CLS, accesibilidad y pausado fuera del viewport. No inventar números.
4. Fallback DOM/SVG completo y usable incluso sin WebGL, motion reducido y desconexión temporal.
5. Presentar capturas/video + resultados comparables en PR Draft; solicitar **decisión humana**. Si es ambiguo, mantener A sin 3D.

## Umbral cualitativo de aceptación
- En 15 segundos un usuario debe poder explicar qué representa el visual y qué aprende al interactuar.
- Debe existir un motivo asociado a un proyecto o experiencia del propietario, no una metáfora decorativa genérica.
- El 3D no dificulta leer nombre, rol y CTA ni desplaza hacia abajo la información prioritaria en móvil.
- La alternativa sin WebGL tiene funcionalidad equivalente para explorar etapas.

## Implementación si se aprueba
- **Three.js (`three`) como motor obligatorio**, preferentemente con `@react-three/fiber` y, si aporta valor, `@react-three/drei`; cargar el visor de forma diferida, limitar DPR, usar geometría simple y materiales contenidos, evitar postprocesado costoso y liberar el contexto cuando no se usa. Evaluar `frameloop="demand"`.
- Pausa en background, offscreen y reducción de movimiento. Separar componente del hero y permitir eliminarlo sin afectar diseño general.
- No añadir segundo canvas por defecto.

## Evidencia actual
`referencias/CONCEPTO_INTERACTIVO_V2.html` y `referencias/V2_HERO_FINAL.png` son prototipos, no pruebas de rendimiento ni justificación aprobada del medio 3D.

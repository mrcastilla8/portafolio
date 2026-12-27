# Rebotes y partículas del colgante

El colgante de la portada debe devolver el golpe con una velocidad equivalente a la de llegada. Las partículas harán visible el impacto.

## Alcance

- Rebotar a izquierda, derecha, delante y atrás.
- Responder a los sensores del móvil y al arrastre con el mouse en escritorio.
- **Arrastre libre en dos ejes.** Mover el mouse hacia arriba aleja la figura y hacia abajo la acerca. El movimiento horizontal controla el balanceo lateral. Las diagonales combinan ambos ejes y permiten chocar con dos límites a la vez.
- **Agarre elástico.** Mientras se mantiene pulsado el mouse, el colgante puede separarse del cursor al rebotar. El agarre lo atrae de vuelta sin soltarlo.
- **Rebotes progresivamente más débiles.** Cada choque invierte el 100 % de la velocidad perpendicular al límite. La amortiguación actúa durante el recorrido. Si el gesto se mantiene fijo, el colgante termina en reposo.
- **Partículas por impacto.** Cada golpe suficientemente fuerte genera una ráfaga. Los contactos suaves y la presión sostenida sin un nuevo impacto no emiten partículas.
- **Estética de píxeles.** Usar cuadrados de distintos tamaños en terracota, amarillo y crema.
- **Explosión dinámica.** Un impacto fuerte genera entre 25 y 40 píxeles con velocidades y trayectorias variadas. La ráfaga dura alrededor de medio segundo.
- **Explosión combinada.** Un choque simultáneo invierte la velocidad en ambos ejes y genera una única ráfaga de hasta 40 píxeles. Se reparte entre los dos puntos de contacto en proporción a la velocidad de impacto de cada eje.

## Propuesta visual

Los impactos laterales lanzan píxeles desde el costado que toca el límite. Los frontales aparecen delante de la silueta y crecen al acercarse. Los posteriores se ven detrás de los hombros y se hacen más pequeños.

## Diseño técnico y verificación

Hoy [PendantScene](../src/PendantScene.tsx) calcula el ángulo del mouse y [pendantMotion](../src/pendantMotion.ts) integra los sensores por separado. Unificar ambos movimientos evitará que la misma colisión se procese dos veces.

1. **Probar la física aislada.** Modelar posición y velocidad lateral y de profundidad en un módulo TypeScript puro. Normalizar cada eje entre −1 y 1 e integrar en pasos de 1/120 s. Calcular el instante de cruce, reflejar la velocidad perpendicular y avanzar el tiempo restante. Agrupar contactos separados por hasta un paso en ejes distintos. Verificar que un golpe lateral con velocidades (3, 1) salga con (−3, 1) y uno doble con (−3, −1) justo al chocar.
2. **Conectar los gestos.** El mouse desplaza el objetivo de un resorte relativo al punto de agarre. Al soltar, conservar la velocidad de la figura y devolver el objetivo al centro. Los sensores ajustan el equilibrio y las sacudidas suman impulsos. Priorizar el agarre activo en equipos híbridos. Limitar el objetivo al recorrido disponible. Conservar permisos, calibración y activación automática. Comprobar que sujetar el borde termina en reposo.
3. **Aplicar la pose.** Usar un único reloj bajo demanda en la portada. La misma pose guía el giro, la perspectiva, los reflejos de Three.js y la imagen alternativa. Ajustar el recorrido al espacio disponible sin generar impactos al redimensionar. Mantener el anclaje superior y el lienzo compartido con el carrusel.
4. **Emitir píxeles.** Cada impacto informa de los límites, velocidades de llegada y posición. Emitir solo al entrar en contacto por encima del umbral, que se calibrará con gestos suaves y fuertes. Exigir separación antes de repetir. Usar dos capas HTML independientes de la rotación, con elementos reutilizables delante y detrás, sin capturar eventos. Reservar hasta 120 partículas activas, reciclando primero las más antiguas. Repartir por magnitudes absolutas, con redondeo que conserve el total. Verificar que 40 píxeles a 3:1 produzcan 30 y 10.
5. **Validar la integración.** Probar en Chrome con Playwright el arrastre, la liberación, sensores simulados, permisos denegados, ambos temas, zoom y pérdida de WebGL. En condiciones normales, detener los cuadros al estabilizarse y expirar la última partícula. Con movimiento reducido, mostrar la figura estática. Pausar fuera de pantalla y limpiar al desmontar. Comparar fluidez y trabajo en reposo antes y después, y registrar por separado la validación en móvil físico.

## Entrega

La rama parte de master con el PR #7 integrado. Ejecutar instalación limpia, lint, tipos, pruebas, compilación y Playwright. Adjuntar capturas y resultados al PR en borrador contra master. La integración y publicación requieren autorización aparte.

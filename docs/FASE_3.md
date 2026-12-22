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

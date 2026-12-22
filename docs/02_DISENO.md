# 02 — Sistema de diseño visual

## Dirección
**Modern Editorial × Engineering**: jerarquía editorial, superficies sólidas, líneas técnicas y mono como lenguaje complementario, no terminal de pantalla completa. Inspiración en el perfil GitHub `mrcastilla8`. Referencia de composición: `referencias/CONCEPTO_INTERACTIVO_V2.html`; **no reutilizar** su implementación cruda como producción.

## Paleta de marca, inmutable sin nueva decisión
```css
--brand-text: #ffffff;
--brand-background: #0d274f;
--brand-primary: #a2422f; /* terracota predominante en CTA y actividad */
--brand-secondary: #e8d1b5;
--brand-accent: #f8d446; /* amarillo escaso y localizado */
```
Usar tokens semánticos (`--color-page`, `--color-surface`, `--color-heading`, `--color-body`, `--color-muted`, `--color-border`, `--color-action`, `--color-on-action`, `--color-focus`, `--color-highlight`, etc.), con equivalencias por tema y estados hover/press/focus. No dispersar hex por componentes.

### Tema oscuro
- Fondo principal azul marino `#0D274F`, secciones/navy tonal, texto blanco + crema.
- **Terracota**: CTA primario, barras activas, chips activos, enlaces de acción, contornos destacados.
- **Amarillo**: solo señalización focal, una palabra/ícono particular o brillo de bajo volumen; **evitar hero saturado de amarillo**, botones amarillos repetidos o títulos completamente amarillos.
- Contraste: comprobar pares reales; terracota sobre azul puede fallar para texto normal. Usar crema/blanco para la mayoría de textos.

### Tema claro
- Superficie neutra propuesta: `#F8F4ED` u otro crema claro; texto azul marino; tarjetas claras y contornos de contraste suficiente.
- Terracota continúa como elemento de acción dominante con texto blanco; amarillo no se usa como texto pequeño sobre crema/blanco.
- Switch sin destello del tema incorrecto y preferencia persistida, respetando configuración inicial del SO si no hay elección previa.

## Tipografía
- Títulos: **Sora** (propuesta). Validar tracking, cortes de palabra y tamaño real antes de fijar familia; alternativa Plus Jakarta Sans.
- Cuerpo/UI: **DM Sans**, legible en móvil.
- Consola/metadatos: **JetBrains Mono**, solo etiquetas técnicas, rutas, comandos, pequeños chips.
- Self-host fuentes WOFF2/subconjuntos legales en pesos mínimos con fallback `system-ui`/`monospace`, `font-display: swap`; no exponer ni subir archivos de fuentes desde el entorno del asistente.

## Espaciado y composición
- Container desktop razonable (aprox. 1120–1240 px), espacios amplios y grilla flexible; evitar cajas dentro de cajas sin motivo.
- Hero editorial en dos columnas desktop: **texto domina**. Columna auxiliar puede mostrar ilustración/visual 2D funcional; **no forzar 3D**.
- En móvil: texto, CTA y contenido preceden visual; hero no consume toda la primera pantalla; objetivos táctiles fáciles de activar.
- Componentes: header sticky, botones primario/secundario/texto, tarjetas, filtros, chips, command palette opcional, cuadros de diálogo accesibles, diagramas técnicos, callout técnico, footer.
- Consistencia de radio, bordes, sombras; no excesivo glassmorphism/neón ni gradientes saturados.

## Proyectos
No repetir tres tarjetas idénticas si la narrativa demanda formatos diferentes. Hero sin KPIs; números solo en fichas de proyectos, con evidencia y contexto. Imágenes originales con relación y dimensiones conocidas para evitar CLS; preferir capturas reales de software (depurar datos privados) y diagramas originales.

## Paleta aplicado a componentes
- Acción principal: fondo terracota + texto blanco; acción secundaria: contorno crema/navy según tema.
- Estado seleccionado: terracota + indicador textual/iconográfico, no únicamente cambio cromático.
- Focus: anillo visible que contraste contra ambos temas; amarillo se puede usar como anillo en dark, no confiar solo en él en light.
- Mensajes error/éxito: tokens propios con contraste y etiqueta, no reutilizar el amarillo como universal.

## Revisión visual obligatoria
Capturas desktop y móvil, tema claro y oscuro, estado vacío, diálogo abierto, focus visible y animación reducida. Comprobar jerarquía con y sin ilustración; si quitando el visual se entiende mejor, simplificar.

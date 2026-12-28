# 04 — Contenido verificable, portfolio y atribución

## Fuente principal
Perfil publicado: https://github.com/mrcastilla8/mrcastilla8 (README y `assets/header.svg`). Permite elaborar una descripción preliminar; verificar vigencia antes de publicar. Enlaces profesionales suministrados por el perfil: GitHub https://github.com/mrcastilla8 ; LinkedIn https://www.linkedin.com/in/marco-castillla/ ; correo `marecahu02@gmail.com`.

## Mensaje de portada (editable, no exagerar)
**Marco Castilla** / Ingeniería de Software / «Convierto problemas reales en sistemas útiles». Frase de apoyo: «Construyo productos full-stack, sistemas de datos e inteligencia artificial aplicada; me interesan los problemas donde arquitectura, producto y personas se encuentran». No añadir KPIs ni promesas de impacto económico.

## Proyectos destacados (3)

### Live Whisper Assistant
- Repo: https://github.com/mrcastilla8/Live-Whisper-Assistant
- Contexto verificable desde README: asistente local Windows para transcripción y apoyo a interpretación ES↔EN; captura selectiva de audio por proceso (WASAPI C++), procesamiento DSP y transcripción con faster-whisper/CTranslate2 GPU, UI PyQt6.
- Flujo real documentado: aplicación objetivo → DLL C++ WASAPI → captura Python y remuestreo → DSP/VAD → inferencia GPU → subtítulos.
- La afirmación «latencia inferior a 1s» aparece documentada en README para una configuración GPU; NO mostrarla como benchmark universal o métrica principal. Si se incorpora, indicar entorno y enlazar evidencia.
- Referencia de posible interacción 3D: explicar estas etapas, **no** escultura abstracta. Pendiente de aprobar ubicación/medio (2D/3D).
- Sin demo web pública confirmada. Proporcionar repo y screenshots/video de uso real únicamente si existen permisos y verificación.

### Marketing CRM
- Repo: https://github.com/mrcastilla8/Marketing-CRM
- Contexto documentado: CRM marketing para campañas, leads, telemarketing, grabaciones, WebSockets, JWT/RBAC, Gemini, Spring Boot, React/TypeScript y MySQL.
- Demo mencionada en perfil: https://marketing-crm-pearl.vercel.app ; verificar disponibilidad, login y datos antes de etiquetar como «demo abierta».
- Aporte individual: en el perfil se describe participación full-stack. No atribuir cada módulo como autor único sin evidencia de commits/PRs o confirmación del propietario.

### SGPI · FISI-UNMSM
- Repo: https://github.com/mrcastilla8/JP-SAC
- Descripción del perfil: sistema de información de investigación académica, conciliación de fuentes, scraping, Excel, PDF/OCR, FastAPI, PostgreSQL/Supabase, frontend Next.js.
- El perfil dice ETL de cuatro fuentes; verificar arquitectura y evidencia antes de presentar el número como resultado medido.
- README de raíz no estuvo disponible en la inspección inicial: Codex debe recorrer archivos del repositorio y no inferir estados finales.

## Casos de datos
- [BI-OLIST](https://github.com/mrcastilla8/Proyecto-BI/commit/e26fcb57757fbc86997a0370a63b6868d2b768ce). Entrega académica de P01, P08, R01 y R10. La captura procede de `docs/nivel-2/evidencias/castilla/capturas/P01_ResumenEjecutivo.jpg`. El panel usa SSAS y DAX del equipo. Marco implementó el Data Mart y contrastó SQL y DAX en docs/nivel-2/evidencias/castilla/RESULTADOS_C03_C06.md. R01 y R10 se exportaron desde SSRS local.
- [H&M Fashion Intelligence](https://github.com/mrcastilla8/Proyecto-Mineria/commit/03a98b46b9427c23eb14d09f278c1800fd6989ca). Contratos, plataforma y cliente compartido. Captura de la sección de asociaciones en Chrome sobre el código 74eda64c y las respuestas sintéticas de frontend/e2e/md2_interactions.spec.ts. No usar sus métricas como resultados científicos.

## Proyectos secundarios (sujetos a curaduría)
- Wankas: https://github.com/mrcastilla8/deploy-wankas — ecommerce y administración, Next.js, Supabase, IA aplicada; revisar propiedad, participantes, alcance y estado desplegado.
- IA Othello: https://github.com/mrcastilla8/grupo02-proyecto-ia — investigar contribuciones y estado antes de publicar.

## Reglas editoriales de la ficha
En cada caso: problema de negocio/técnico, responsabilidad individual, stack contextualizado, 2-4 decisiones explicadas, 1-3 evidencias reproducibles (captura/diagrama/video/PR/demo), restricciones y resultado real. Si faltan datos, omitir secciones o marcar internamente `pendiente`, NUNCA publicar placeholders de resultados.

## Pendientes antes del lanzamiento
- Capturas reales y depuradas de cada proyecto, o diagramas propios elaborados desde su código.
- Disponibilidad de CV PDF vigente; no inventar ni enlazar un archivo vacío.
- Verificar estado público de demo CRM y permisos de exposición de proyectos grupales.
- Confirmar que bio, correo, disponibilidad e inglés avanzado reflejan lo que se desea publicar.

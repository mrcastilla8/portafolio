# Revisión de la base visual · PR #1

## Atribución y alcance

El [perfil de Marco](https://github.com/mrcastilla8/mrcastilla8/blob/427215673b1197ac7416cb6099dbc30e584e0b9a/README.md) respalda la presentación como estudiante de Ingeniería de Software en la UNMSM, los contactos y el ámbito de trabajo. Es una declaración personal. Confirmar vigencia antes de publicar. El enfoque describe una preferencia de diseño.

| Proyecto | Evidencia | Límite de la afirmación |
| --- | --- | --- |
| Live Whisper Assistant | [README](https://github.com/mrcastilla8/Live-Whisper-Assistant/tree/cc24d5244770d4e1f02a9377eb9568480b0662fd) y [aporte inicial](https://github.com/mrcastilla8/Live-Whisper-Assistant/commit/f3e88474362a042268488e07fbb05d311fb09b1c) con captura, inferencia e interfaz | Captura selectiva por proceso en Windows, filtrado DSP, transcripción local y subtítulos. El perfil atribuye el diseño a Marco. La portada expresa participación sin reclamar autoría exclusiva ni rendimiento. |
| Marketing CRM | [Descripción técnica](https://github.com/mrcastilla8/Marketing-CRM/tree/67ce868cb1c0eb119d4e6141bd775f80ba68e9ea) y [cambios en AudioPlayer, CallScreenPage y RecordingsPage](https://github.com/mrcastilla8/Marketing-CRM/commit/750c2e490fc1c8522491aea95116159cf4c3d6a1) | Se identifica el trabajo de interfaz. Para ampliar el alcance del servidor indicado en el perfil, documentar cambios individuales concretos. |
| SGPI | [Conectores ETL](https://github.com/mrcastilla8/JP-SAC/tree/08bba01c2204b847320cd274e6992b98f6b87252/Desarrollo/SGPI/Despliegue/backend/app/etl) y [cambios en búsqueda y procesamiento](https://github.com/mrcastilla8/JP-SAC/commit/b2ffa361db773c42ce99b3795c40a272b34335df) | Participación en la integración de proyectos y verificación mediante Cybertesis. Revisar el reparto de responsabilidades y los permisos de exposición antes de detallar datos académicos. |

Con curl sin sesión, el perfil de GitHub y los tres repositorios enlazados devolvieron HTTP 200. LinkedIn devolvió 999. Se conserva la URL del perfil pendiente de comprobación humana. El correo coincide con el publicado. No se enviaron mensajes ni se verificó la entrega.

## Propuesta de protección de master, pendiente de aprobación

Crear un conjunto de reglas activo para refs/heads/master. Impedir eliminación, actualizaciones forzadas y escrituras directas. Aplicarlo también a administradores sin excepciones permanentes. Exigir PR listo para revisión, conversaciones resueltas y rama actualizada antes de integrar.

Exigir el estado **verificar** de GitHub Actions del flujo [Pruebas](../.github/workflows/pruebas.yml), que agrupa instalación limpia, lint, tipos, pruebas de HTML, compilación y Playwright con axe. Seleccionar el nombre emitido por GitHub y su aplicación de origen. Exigir también **GitGuardian Security Checks** si se confirma que la integración se ejecuta en cada PR. Un control ausente bloquearía la integración.

Solicitar una aprobación independiente y descartar aprobaciones obsoletas al publicar cambios solo si existe un segundo mantenedor habilitado. Si Marco es el único mantenedor, mantener cero aprobaciones obligatorias y revisión explícita del propietario antes de integrar. Sin integración automática. Probar con un PR de ensayo tras autorizar la configuración. La consulta de esta iteración devolvió protected=false y cero conjuntos de reglas. No se modificaron ajustes.

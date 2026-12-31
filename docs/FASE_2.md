# Casos de estudio y evidencia de interfaz

Revisión del 22 de diciembre de 2026. La rama parte del PR #1 (1adce55bf77a0bcf9f4fc3f3cde7a3f712298b16). Revisar el incremento respecto a ese SHA. Integrar primero el PR #1.

## Obtención de capturas

Las imágenes muestran interfaces de los repositorios originales ejecutadas en copias temporales en Windows. Los datos de prueba se identifican en la propia portada. Las capturas no prueban disponibilidad en producción. No se utilizaron generadores de imágenes, sesiones personales, registros académicos, clientes ni audio privado.

| Archivo y tamaño completo | Fuente fijada | Procedimiento |
| --- | --- | --- |
| [live-whisper.webp](../public/proyectos/live-whisper.webp) · 1400 × 956 | [main.py](https://github.com/mrcastilla8/Live-Whisper-Assistant/blob/47d5f1856cfc60bc96ad3e9c0b92c058807b2987/main.py) · `47d5f1856cfc60bc96ad3e9c0b92c058807b2987` | [PR independiente hacia main](https://github.com/mrcastilla8/Live-Whisper-Assistant/pull/1), aún en revisión. Ventana PyQt6 real en tema claro, seis intervenciones ficticias, sin audio ni inferencia durante la captura. |
| [marketing-crm.webp](../public/proyectos/marketing-crm.webp) · 1440 × 1045 | [RecordingsPage.tsx](https://github.com/mrcastilla8/Marketing-CRM/blob/67ce868cb1c0eb119d4e6141bd775f80ba68e9ea/frontend/src/modules/marketing/campa%C3%B1as/telefonicas/pages/RecordingsPage.tsx) · `67ce868cb1c0eb119d4e6141bd775f80ba68e9ea` | Ruta React /marketing/campanas/telefonicas/grabaciones. Campaña Órbita, agente Demo Aurora y siete llamadas ficticias. Sin teléfonos, archivos de audio ni credenciales reales. |
| [sgpi.webp](../public/proyectos/sgpi.webp) · 1440 × 1025 | [SGPI-CFB/page.tsx](https://github.com/mrcastilla8/JP-SAC/blob/08bba01c2204b847320cd274e6992b98f6b87252/Desarrollo/SGPI/Despliegue/frontend/src/app/%28authenticated%29/SGPI-CFB/page.tsx) · `08bba01c2204b847320cd274e6992b98f6b87252` | Búsqueda Global Unificada de Next.js. La consulta «agua» devuelve cuatro coincidencias entre seis entradas ficticias. Los nombres Demo Nébula y Demo Prisma, códigos, procedencia, categoría y estados son de prueba. Ninguna consulta a fuentes institucionales. |
| [productos-ofertas.webp](../public/proyectos/productos-ofertas.webp) · 1440 × 1066 | [frontend, ruta /productos](https://github.com/Taller-SW-Web/G6-Productos-Ofertas-frontend/tree/7cf09e82d77f6923e86fa57fd4c0d4a6e06bd191/src/features/catalog) · `7cf09e82d77f6923e86fa57fd4c0d4a6e06bd191` | Servidor de desarrollo Vite con VITE_DATA_MODE=mock según el README. Captura de página completa en Playwright con los productos de prueba del repositorio y sin red externa. Node 24 emitió un aviso por la preferencia de Node 22 de G6. No se usaron credenciales de G7 ni servicios productivos. |

Para G6 se compararon [la vista del 12 de octubre](https://github.com/Taller-SW-Web/G6-Productos-Ofertas-frontend/blob/70444077b6577c0f0474e50265192743cac357a5/docs/evidencias/mk003-s01-productos-1440.png) y [la comparativa de temas del 11 de diciembre](https://github.com/Taller-SW-Web/G6-Productos-Ofertas-frontend/blob/5c22abb4ca6c523b2df5850d4f4dbeb11873cc50/docs/h6/evidencias-ui-ux/extension/E05-claro-oscuro/007-productos-lista.png). Se prefirió una vista individual actual que incluye el menú actualizado y las acciones de exportación.

## Reproducir la renovación de las tres capturas

Usar copias temporales de los SHA de la tabla, sin archivos de entorno personales ni conexión a servicios de producción. Los datos se definen en [capturas-demo.mjs](../scripts/capturas-demo.mjs). Playwright inicia perfiles efímeros de Chrome, permite la interfaz local y sus fuentes de Google, intercepta la API de prueba en 127.0.0.1:5999 y aborta el resto. No hace falta iniciar ningún servidor en 5999. El valor demo-local de CRM solo identifica la sesión ficticia en ese contexto. No se escriben datos en bases de datos ni se publican cambios en CRM o SGPI.

1. En Live Whisper ejecutar `py -3.13 demo_ui.py` con PyQt6 6.10.2 y Windows al 125 %. El [programa de captura](https://github.com/mrcastilla8/Live-Whisper-Assistant/blob/47d5f1856cfc60bc96ad3e9c0b92c058807b2987/demo_ui.py) usa InterpreterApp, QSettings temporal, _on_transcribed y QWidget.grab a 1120 × 765 píxeles lógicos. También se puede tomar [claro.png](https://github.com/mrcastilla8/Live-Whisper-Assistant/blob/47d5f1856cfc60bc96ad3e9c0b92c058807b2987/evidencias/claro.png) de ese mismo commit.
2. En la copia de CRM abrir PowerShell en `frontend` y mantener activo el servidor.

```powershell
npm ci --ignore-scripts
$env:VITE_API_URL='http://127.0.0.1:5999/api/v1'
npm run dev -- --host 127.0.0.1 --port 5191 --strictPort
```

3. En otra terminal, en una copia desechable de `Desarrollo/SGPI/Despliegue/frontend`, montar el componente de búsqueda original en la raíz de pruebas. En `src/SGPI-CFU/lib/hooks/useAuth.ts` sustituir únicamente la función AuthProvider de esa copia por el proveedor local siguiente. Conservar los tipos, el contexto, las importaciones y useAuth. No se altera el componente de búsqueda ni el middleware.

```tsx
export function AuthProvider({children}: {children: React.ReactNode}) {
  const value = {
    ...initialState, isLoading: false, isAuthenticated: true,
    user: {name: 'Datos de demostración', role: 'readonly', isActive: true,
           email: '', id: '', lastLogin: ''},
    canDo: (action: PermissionAction) => canDo('readonly', action)
  } as AuthContextType
  return React.createElement(AuthContext.Provider, {value}, children)
}
```

```powershell
"export {default} from './(authenticated)/SGPI-CFB/page'" | Set-Content src/app/page.tsx
npm install --ignore-scripts
$env:NEXT_TELEMETRY_DISABLED='1'
$env:NEXT_PUBLIC_API_URL='http://127.0.0.1:5999'
npm run dev -- --hostname 127.0.0.1 --port 5192
```

Se usó npm install en la copia de SGPI porque su archivo de bloqueo no admite npm ci con el entorno local. No subir esa copia.

4. Desde el portafolio, con Chrome y las dependencias del proyecto instaladas, ejecutar los comandos siguientes. El directorio private queda fuera de Git y del paquete web. Ajustar la ruta local de Live Whisper si está en otra carpeta.

```powershell
node scripts/capturas-demo.mjs
Copy-Item ../Live-Whisper-Assistant/evidencias/claro.png private/demo/live-whisper.png
npm install --prefix private/demo --no-audit --no-fund sharp@0.35.6
node scripts/optimizar-demo.mjs
```

5. Detener los dos servidores de prueba. Revisar las imágenes a tamaño completo antes de confirmar cambios. El [conversor](../scripts/optimizar-demo.mjs) comprueba igualdad de píxeles RGB entre PNG y WebP completo, y que cada versión de 800 px se reproduce a partir del original. Se usa WebP sin pérdida en las tres imágenes completas y calidad 85 con smartSubsample en las pequeñas. G6 mantiene sus archivos anteriores. Ninguna imagen se recorta.

## Comparación con la fase 2 anterior

| Vista | Antes | Actual |
| --- | --- | --- |
| movil-claro | [7dc704d](https://github.com/mrcastilla8/portafolio/blob/7dc704dff5614404f34308bc45c1a7a456a141a6/evidencias/movil-claro.png) | [Captura](../evidencias/movil-claro.png) |
| movil-oscuro | [7dc704d](https://github.com/mrcastilla8/portafolio/blob/7dc704dff5614404f34308bc45c1a7a456a141a6/evidencias/movil-oscuro.png) | [Captura](../evidencias/movil-oscuro.png) |
| escritorio-claro | [7dc704d](https://github.com/mrcastilla8/portafolio/blob/7dc704dff5614404f34308bc45c1a7a456a141a6/evidencias/escritorio-claro.png) | [Captura](../evidencias/escritorio-claro.png) |
| escritorio-oscuro | [7dc704d](https://github.com/mrcastilla8/portafolio/blob/7dc704dff5614404f34308bc45c1a7a456a141a6/evidencias/escritorio-oscuro.png) | [Captura](../evidencias/escritorio-oscuro.png) |

Las seis imágenes pasaron de 276 484 a 202 984 bytes. Las tres versiones de 800 px suman 77 796 bytes frente a 80 142. Se mantienen srcset, sizes, dimensiones reservadas, carga diferida en portada y ampliación por enlace local. Estas medidas corresponden a archivos, no a métricas de usuarios reales.

## Verificación local de SGPI

`npm run test` incluye `node scripts/capturas-demo.mjs --verificar-fixtures`. Este modo termina antes de abrir Chrome, escribir imágenes o iniciar solicitudes. Sin `q`, con `q=` o solo espacios devuelve las seis entradas, respetando los filtros activos. «agua» devuelve dos proyectos, una investigadora y una publicación. Una consulta sin coincidencias devuelve cero resultados.

## Revisión de publicación

Marco confirmó en la revisión del portafolio que lidera los seis proyectos y autoriza la difusión de las evidencias que están bajo su responsabilidad. Esa confirmación actualiza la aprobación del titular registrada en la tabla histórica. La eventual autorización de otra parte para difundir una interfaz autenticada o identidad institucional se verifica por separado. Las capturas mantienen explícito el uso de datos de prueba cuando corresponda.

Aplica también a las variantes de 800 px y a las vistas del portafolio que reproducen estas imágenes. Los datos ficticios y la visibilidad de un repositorio no acreditan autorización para divulgar la interfaz.

| Imagen | Origen y datos | Restricciones documentadas | Decisión pendiente antes de publicar |
| --- | --- | --- | --- |
| live-whisper.webp | mrcastilla8/Live-Whisper-Assistant · texto ficticio | [Licencia MIT](https://github.com/mrcastilla8/Live-Whisper-Assistant/blob/47d5f1856cfc60bc96ad3e9c0b92c058807b2987/LICENSE) del proyecto. La interfaz corresponde a un PR abierto. | Confirmar la presentación de la versión en revisión. |
| marketing-crm.webp | mrcastilla8/Marketing-CRM · campaña y llamadas ficticias | El [README](https://github.com/mrcastilla8/Marketing-CRM/blob/67ce868cb1c0eb119d4e6141bd775f80ba68e9ea/README.md#L102-L103) atribuye la propiedad a Wankas y señala uso interno y desarrollo académico/profesional. | Obtener confirmación de Wankas para exhibir la pantalla públicamente o acordar una alternativa. |
| sgpi.webp | mrcastilla8/JP-SAC · registros y validaciones ficticios | La pantalla pertenece al área autenticada. El [directorio de políticas](https://github.com/mrcastilla8/JP-SAC/tree/08bba01c2204b847320cd274e6992b98f6b87252/Documentos/Politicas) solo contiene .gitkeep. No se encontró permiso expreso de difusión en la documentación revisada. | Confirmar con el equipo y la institución el uso externo de la vista y de la identidad institucional. |
| productos-ofertas.webp | Taller-SW-Web/G6-Productos-Ofertas-frontend · catálogo de prueba | El [README](https://github.com/Taller-SW-Web/G6-Productos-Ofertas-frontend/blob/7cf09e82d77f6923e86fa57fd4c0d4a6e06bd191/README.md#L261-L264) delimita el modo de prueba. El [plan H6](https://github.com/Taller-SW-Web/G6-Productos-Ofertas-docs/blob/97999060072f5fe357c54f48d85ef85cac4736ce/hitos/h6/PLAN_EVIDENCIAS_Y_DEMOS_H6.md) exige trazabilidad y excluir secretos y datos reales. | Confirmar con G6 y los responsables del taller la difusión externa de la captura y mantener la identificación de datos de prueba. |

## Alcance de las atribuciones

- **Live Whisper**. [Entrega inicial](https://github.com/mrcastilla8/Live-Whisper-Assistant/commit/f3e88474362a042268488e07fbb05d311fb09b1c) con main.py, process_capture.py y native/process_loopback.cpp. worker.py filtra la señal para calcular energía. ai_engine.py activa VAD.
- **Marketing CRM**. [Pantalla de llamadas y grabaciones](https://github.com/mrcastilla8/Marketing-CRM/commit/750c2e490fc1c8522491aea95116159cf4c3d6a1) y [reproductor](https://github.com/mrcastilla8/Marketing-CRM/commit/45e69df040ee724951a404bc438202d35a94f9c1). La arquitectura del CRM se describe a nivel de equipo.
- **SGPI**. [Importación VRIP y verificación de hitos](https://github.com/mrcastilla8/JP-SAC/commit/b2ffa361db773c42ce99b3795c40a272b34335df) e [integración de vistas](https://github.com/mrcastilla8/JP-SAC/commit/252c00f9672a843228b5155eabd782654bf03746). La consulta de una tesis aporta evidencia para revisar un hito. No supone aprobación académica.
- **G6**. Autor de los PR integrados [frontend #129](https://github.com/Taller-SW-Web/G6-Productos-Ofertas-frontend/pull/129), [backend #368](https://github.com/Taller-SW-Web/G6-Productos-Ofertas-backend/pull/368), [#365](https://github.com/Taller-SW-Web/G6-Productos-Ofertas-backend/pull/365) y [#366](https://github.com/Taller-SW-Web/G6-Productos-Ofertas-backend/pull/366). La aprobación de [frontend #84](https://github.com/Taller-SW-Web/G6-Productos-Ofertas-frontend/pull/84) acredita revisión. La [arquitectura](https://github.com/Taller-SW-Web/G6-Productos-Ofertas-docs/blob/97999060072f5fe357c54f48d85ef85cac4736ce/arquitectura/Arquitectura.md) y el [flujo de entrega](https://github.com/Taller-SW-Web/G6-Productos-Ofertas-backend/blob/a884bbb61965bf973b89c0b4433ee12d7a3418a7/.github/workflows/cd-services-azure.yml) documentan trabajo del equipo. Sin afirmaciones de operación continua o autoría exclusiva.

## Revisión

El contenido tipado está en src/content.ts. La plantilla compartida genera cinco documentos HTML. Las rutas /proyectos/{slug}/ necesitan un servidor de estáticos que resuelva index.html por directorio. Abrir cada caso desde la portada, recargar y usar el enlace de ampliación. Probar también sin JavaScript sobre el resultado de npm run build.

Se conservan los cuatro proyectos visibles y comparables. No se necesitan filtros para esta selección fija. La revisión del propietario debe cubrir el uso público de las capturas, las atribuciones y cualquier futura demo. Verificar en dispositivo físico y con lector de pantalla antes del lanzamiento.

export const profile = {
  github: "https://github.com/mrcastilla8",
  linkedin: "https://www.linkedin.com/in/marco-castillla/",
  email: "marecahu02@gmail.com",
};

type Link = [label: string, url: string];
export type ComponentNode = {
  model: "files" | "storage" | "bars" | "screen" | "server" | "wave" | "stack";
  name: string;
  tech: string;
  connection: string;
  work: string;
  proof: string;
};
type DiagramTier = ComponentNode | [ComponentNode, ComponentNode];
export interface Project {
  slug: string;
  name: string;
  category: string;
  area: string;
  selectorName?: string;
  selectorArea?: string;
  repo: string;
  stack: string;
  problem: string;
  solution: string;
  summary: string;
  highlight: string;
  technologies: [string, string, string];
  role: string;
  team?: string;
  contributions: {
    title: string;
    detail: string;
    evidence: [Link, ...Link[]];
  }[];
  result?: string;
  context: string;
  diagram: [DiagramTier, ...DiagramTier[]];
  architecture: string;
  decision: string;
  challenge: string;
  image: {
    width: number;
    height: number;
    alt: string;
    caption: string;
  };
  sources: Link[];
}

const live = profile.github + "/Live-Whisper-Assistant";
const crm = profile.github + "/Marketing-CRM";
const sgpi = profile.github + "/JP-SAC";
const g6 = "https://github.com/Taller-SW-Web/G6-Productos-Ofertas-";
const backend = g6 + "backend";
const bi = profile.github + "/Proyecto-BI";
const hm = profile.github + "/Proyecto-Mineria";
const delivery =
  bi +
  "/blob/e26fcb57757fbc86997a0370a63b6868d2b768ce/docs/nivel-2/evidencias/castilla/ENTREGA_INTEGRACION.md";
const report = bi + "/commit/e26fcb57757fbc86997a0370a63b6868d2b768ce";
const audit = bi + "/commit/659378586ef3b8821330d03a074569e1dd04aba7";
const views = hm + "/commit/03a98b46b9427c23eb14d09f278c1800fd6989ca";
const review = hm + "/commit/ad291f7bfb8275203d1382d52b1d20fdfba82cab";
const cards = hm + "/commit/74eda64c219252b19309d5617d56c477ae0443e3";

const biFiles = bi + "/blob/03c64af14ebe0a0b94d3beaa6bfa8ae1ece6cf6c/";
const hmFiles = hm + "/blob/74eda64c219252b19309d5617d56c477ae0443e3/";
const mart = bi + "/commit/eab5601669682fa11dbb1037deda287469de1652";
const retries = bi + "/commit/3efa7b170544439c4b1308b8b4188d8b9ba65aa3";
const checks =
  biFiles + "docs/nivel-2/evidencias/castilla/RESULTADOS_C03_C06.md";
const contract = hm + "/commit/443e9bbc7e879194076933c3369046eccd8bfaa5";
const platform = hm + "/commit/c3e43d6f967f945c16eff7e91cd8556eeaa8e494";
const client = hm + "/commit/f9a58fedfc2a2f4361f0c8507dc6a58b63540966";
const dataProjects: Project[] = [
  {
    slug: "bi-olist",
    name: "BI-OLIST",
    category: "Inteligencia de negocios",
    area: "Inteligencia de negocios",
    repo: bi,
    stack: "SQL Server · SSIS · SSAS Tabular · DAX · Power BI Live · SSRS",
    technologies: ["SQL Server", "DAX", "Power BI"],
    summary:
      "Convierte nueve archivos de comercio electrónico en un panel de ventas y entregas con informes de gerencia y auditoría.",
    highlight:
      "Diseñé el Data Mart y concilié las medidas DAX con consultas SQL independientes.",
    problem:
      "Si un pedido contiene tres artículos, ¿cómo sumar sus precios sin contar tres entregas?",
    solution:
      "En Olist separamos las líneas de venta de las cabeceras de pedido y contrastamos los resultados de Power BI con consultas SQL independientes.",
    context:
      "Los archivos de Olist describen compras, productos, pagos, reseñas y entregas con distinta granularidad. Cruzar artículos y pagos directamente puede multiplicar filas. Además, una compra sin artículos asociados sigue contando como pedido.",
    role: "Lideré el proyecto BI-OLIST. Definí los contratos de datos, implementé el esquema SQL y los controles de carga. Después construí el resumen ejecutivo y el centro de informes en Power BI, y los informes R01 y R10 en SSRS.",
    team: "El equipo desarrolló los paquetes SSIS, el modelo tabular con sus ocho medidas DAX y el panel maestro. Verifiqué las medidas contra SQL antes de integrar mis páginas.",
    contributions: [
      {
        title: "Contratos y Data Mart",
        detail:
          "Perfilé los CSV y definí las claves y reglas de carga. Separé los esquemas stg, dw y audit. En el almacén, seis dimensiones describen fechas, clientes, productos, vendedores y las dos geografías.",
        evidence: [
          ["DDL del Data Mart", mart],
          [
            "Perfilado de CSV",
            bi + "/commit/7f56ac0a6851eb4a7a1e6b8998dc881d479388dc",
          ],
        ],
      },
      {
        title: "Reintentos trazables",
        detail:
          "Registré el archivo, su huella y la versión del contrato por lote. Definí cómo recuperar una carga interrumpida y conservar el motivo de rechazo de cada fila sin duplicar la carga.",
        evidence: [["Control de lotes", retries]],
      },
      {
        title: "Medidas compartidas y resumen ejecutivo",
        detail:
          "Conecté P01 en vivo a SSAS sin crear medidas locales. Contrasté los ocho indicadores con SQL para el histórico, 2017, São Paulo, la intersección de ambos filtros y un año sin ventas.",
        evidence: [
          ["Conciliación SQL y DAX", checks],
          ["Página P01", report],
        ],
      },
      {
        title: "Centro de informes y gerencia",
        detail:
          "Organicé en P08 los accesos a diez informes por área. En R01 pasé las fechas y el estado del cliente a dos consultas separadas, una para cabeceras y otra para detalle. Validé las exportaciones en el servidor local.",
        evidence: [
          ["Navegación P08", delivery],
          [
            "Consultas de R01",
            biFiles + "reporting-services/datasets/R01_ResumenDetalle.sql",
          ],
        ],
      },
      {
        title: "Auditoría de la ETL",
        detail:
          "En R10 ordené los lotes por fuente, inicio e identificador con ROW_NUMBER. Así se distingue la ejecución más reciente del intervalo de los registros anteriores, sin interpretar cada carga histórica como un reintento.",
        evidence: [["Auditoría R10", audit]],
      },
    ],
    architecture:
      "El paquete maestro de SSIS coordina nueve cargas a staging. Otro paquete ejecuta dw.usp_CargarOlist en una transacción. Desde el Data Mart salen dos rutas independientes. Power BI consulta SSAS en vivo y SSRS ejecuta SQL sobre el almacén y la auditoría.",
    diagram: [
      {
        name: "CSV → staging",
        model: "files",
        tech: "SSIS · stg",
        connection: "Los paquetes leen los CSV y registran lotes y rechazos.",
        work: "Definí el contrato de reintento y la trazabilidad por archivo.",
        proof: "Control de lotes",
      },
      {
        name: "Data Mart",
        model: "storage",
        tech: "SQL Server",
        connection: "La transformación carga dimensiones, pedidos y artículos.",
        work: "Separé los hechos por granularidad y definí sus claves.",
        proof: "DDL del Data Mart",
      },
      [
        {
          name: "Power BI",
          model: "bars",
          tech: "SSAS · DAX",
          connection: "Las medidas responden a los filtros del panel.",
          work: "Concilié las ocho medidas y construí P01 y P08.",
          proof: "Conciliación SQL y DAX",
        },
        {
          name: "SSRS",
          model: "files",
          tech: "SQL · RDL",
          connection: "R01 lee los hechos y R10 consulta la auditoría.",
          work: "Implementé R01 y R10 y corregí el orden de los lotes.",
          proof: "Auditoría R10",
        },
      ],
    ],
    decision:
      "Separé los pedidos de sus líneas de venta para que un pedido con varios artículos cuente una sola vez. El ticket medio divide las ventas de artículos entregados entre los pedidos distintos que contienen esos artículos. Los pedidos cancelados o sin líneas están en el total general, pero usarlos como denominador reduciría artificialmente el ticket.",
    challenge:
      "Para medir puntualidad hay que excluir las entregas sin fechas válidas. La medida compara la fecha real y la estimada solo en los pedidos elegibles. Cuando el filtro deja el conjunto vacío, el panel debe distinguir la ausencia de datos de una tasa del cero por ciento.",
    result:
      "El histórico conciliado contiene 99.441 pedidos y 112.650 líneas de detalle. De los pedidos, 96.478 entregados con artículos aportan R$ 13.221.498,11 en ventas sin flete. R01 y R10 se ejecutaron y exportaron en SSRS 2022 local.",
    image: {
      width: 1024,
      height: 552,
      alt: "Resumen ejecutivo de Olist con filtros, evolución mensual de ventas y pedidos entregados con demora.",
      caption:
        "Captura de Power BI · P01, resumen ejecutivo con datos históricos de Olist.",
    },
    sources: [
      ["Ingesta SSIS", biFiles + "ssis/ingesta/README.md"],
      ["Transformación SQL", biFiles + "ssis/transformaciones/sql/cargar.sql"],
      ["Modelo y DAX", biFiles + "ssas/BI_OLIST_Tabular/Model.bim"],
      ["Resultados de SSAS", biFiles + "ssas/README.md"],
      ["Validación y exportaciones", checks],
      [
        "R01 · Gerencia (PDF)",
        biFiles +
          "docs/nivel-2/evidencias/castilla/exportaciones/R01_Historico.pdf",
      ],
      [
        "R10 · Auditoría (PDF)",
        biFiles +
          "docs/nivel-2/evidencias/castilla/exportaciones/R10_AuditoriaETL.pdf",
      ],
      ["Informe R10", audit],
    ],
  },
  {
    slug: "hm-fashion",
    name: "H&M Fashion Intelligence",
    selectorName: "H&M Fashion",
    category: "Minería de datos",
    area: "Análisis de datos",
    repo: hm,
    stack: "Next.js · TypeScript · FastAPI · OpenAPI · ECharts · Python",
    technologies: ["Next.js", "FastAPI", "ECharts"],
    summary:
      "Explora las compras históricas de H&M mediante segmentación de clientes, reglas de asociación, pronósticos y búsqueda de prendas similares.",
    highlight:
      "Definí los contratos de la API e integré los cuatro análisis en una interfaz con gráficos y resultados verificables.",
    problem:
      "¿Qué prendas aparecen juntas en una compra y cuáles se parecen por su descripción?",
    solution:
      "La aplicación separa esas preguntas y permite revisar los datos, el método y los límites de cada respuesta.",
    context:
      "Trabajamos con el catálogo y las compras históricas de H&M entre 2018 y 2020. El reto de integración era presentar cuatro análisis con unidades distintas, desde una cesta diaria hasta una serie temporal, sin perder el origen de cada resultado.",
    role: "Lideré el proyecto H&M Fashion Intelligence. Definí los contratos de la plataforma, construí el cliente de la API y los gráficos compartidos. Integré las vistas de los cuatro módulos y ajusté la lectura de las reglas y la comparación de prendas.",
    team: "El equipo preparó los datos, entrenó y evaluó los modelos y exportó los artefactos que consumen los servicios. El proyecto es académico e independiente de H&M.",
    contributions: [
      {
        title: "Contratos antes de integrar",
        detail:
          "Fijé las quince operaciones de la API y los formatos de error. Cada módulo pudo desarrollar su servicio y su vista contra el mismo contrato, con metadatos para la fuente, el periodo y las limitaciones.",
        evidence: [["Contrato OpenAPI", contract]],
      },
      {
        title: "Servicios independientes",
        detail:
          "Monté la aplicación FastAPI para descubrir los módulos por separado. Si falta una dependencia científica, el servicio puede informar qué módulo está indisponible y conservar las demás consultas.",
        evidence: [
          ["Montaje de módulos", platform],
          [
            "Disponibilidad parcial",
            hm + "/commit/08b07e385de01df017d22de077c33e1b663fc6fd",
          ],
        ],
      },
      {
        title: "Validación y gráficos",
        detail:
          "Implementé un cliente que valida las respuestas con Ajv antes de dibujarlas. Los gráficos compartidos conservan los valores ausentes como huecos en la serie. La vista distingue una consulta vacía de un error de servicio.",
        evidence: [["Cliente y gráficos", client]],
      },
      {
        title: "Reglas de asociación",
        detail:
          "Ajusté la vista para que se pueda seleccionar una cesta, cambiar de regla y contrastar confianza, soporte y lift. Cubrí la interacción con pruebas de navegador que usan respuestas sintéticas.",
        evidence: [
          ["Métricas y pruebas", cards],
          ["Revisión de interfaz", review],
        ],
      },
      {
        title: "Similitud de artículos",
        detail:
          "Integré las fotos de la prenda de referencia y sus cinco vecinas. La imagen ayuda a revisar el resultado. El modelo calcula la distancia entre descripciones de texto.",
        evidence: [
          ["Portada y módulos", views],
          ["Fichas de prendas", cards],
        ],
      },
    ],
    architecture:
      "Next.js envía las consultas a FastAPI. Cada módulo lee los artefactos que necesita y devuelve datos y metadatos bajo un contrato común. El cliente valida la respuesta antes de actualizar la tabla, la gráfica o las fichas.",
    diagram: [
      {
        name: "Consulta",
        model: "screen",
        tech: "Next.js",
        connection: "La vista define una cesta, perfil, periodo o artículo.",
        work: "Organicé las cuatro consultas por pregunta de análisis.",
        proof: "Portada y módulos",
      },
      {
        name: "API",
        model: "server",
        tech: "FastAPI · OpenAPI",
        connection: "Cada servicio consulta sus artefactos locales.",
        work: "Definí los contratos y el montaje independiente de los módulos.",
        proof: "Contrato OpenAPI",
      },
      [
        {
          name: "Validación",
          model: "server",
          tech: "Ajv",
          connection: "El cliente comprueba el esquema y los metadatos.",
          work: "Separé errores de contrato y resultados vacíos.",
          proof: "Cliente y gráficos",
        },
        {
          name: "Resultados",
          model: "bars",
          tech: "ECharts · React",
          connection: "Las vistas muestran reglas, series y fichas de prendas.",
          work: "Integré métricas comparables y fichas con fotos.",
          proof: "Métricas y pruebas",
        },
      ],
    ],
    decision:
      "Definí contratos de API comunes para que cada módulo pudiera desarrollar su servicio y su vista con la misma estructura de respuesta. Separé la preparación de modelos de la consulta. Al elegir dos categorías, la API filtra reglas ya calculadas con Apriori y FP-Growth. No necesita volver a recorrer el historial de compras en cada interacción.",
    challenge:
      "Una regla con mucha confianza puede describir una categoría que ya era frecuente. Por eso la interfaz presenta también el soporte y el lift. Una asociación describe compras observadas y no demuestra causalidad.",
    result:
      "Integré el recorrido desde la selección de categorías hasta el cambio de regla y la comparación de métricas. La captura corresponde a la interfaz real ejecutada con respuestas sintéticas de la prueba de navegador. Reproducir los resultados científicos requiere los artefactos privados del equipo.",
    image: {
      width: 1472,
      height: 1091,
      alt: "Interfaz real de asociaciones con selector de cesta, métricas y dos reglas de prueba.",
      caption:
        "Captura con datos de prueba · Módulo de asociaciones en ejecución local con datos sintéticos de prueba.",
    },
    sources: [
      [
        "Prueba de la captura",
        hmFiles + "frontend/e2e/md2_interactions.spec.ts",
      ],
      ["Segmentación", hmFiles + "backend/app/modules/md1/model.py"],
      ["Reglas", hmFiles + "backend/app/modules/md2/provider.py"],
      ["Pronóstico", hmFiles + "backend/app/modules/md3/service.py"],
      ["Similitud", hmFiles + "backend/app/modules/md4/engine.py"],
      ["Integración", client],
    ],
  },
];
export const projects: Project[] = [
  {
    slug: "live-whisper",
    name: "Live Whisper Assistant",
    selectorName: "Live Whisper",
    category: "Audio e IA local",
    area: "IA aplicada",
    repo: live,
    stack: "C++ · Python · faster-whisper · PyQt6",
    problem:
      "Al interpretar una llamada, el sonido de otras aplicaciones puede mezclarse con las voces.",
    solution:
      "Live Whisper aísla una aplicación de Windows y transcribe la conversación en el equipo.",
    summary:
      "Transcribe en español e inglés el audio de una aplicación de Windows y conserva los subtítulos en el equipo.",
    highlight:
      "Diseñé y desarrollé esta aplicación personal de principio a fin, desde la captura por proceso en C++ hasta el historial de subtítulos en PyQt6.",
    technologies: ["C++", "Python", "PyQt6"],
    role: "Live Whisper Assistant es un proyecto personal que diseñé y desarrollé de principio a fin. Implementé la captura de audio por proceso en C++, el procesamiento de la señal, la inferencia local con faster-whisper y la interfaz bilingüe en PyQt6.",
    contributions: [
      {
        title: "Captura selectiva",
        detail:
          "Implementé una biblioteca nativa que recibe el identificador del proceso y configura WASAPI. La conecté con Python mediante ctypes para leer el audio de esa aplicación.",
        evidence: [
          [
            "Captura en C++",
            live +
              "/blob/f3e88474362a042268488e07fbb05d311fb09b1c/native/process_loopback.cpp",
          ],
          [
            "Enlace con Python",
            live +
              "/blob/f3e88474362a042268488e07fbb05d311fb09b1c/process_capture.py",
          ],
        ],
      },
      {
        title: "Procesamiento e inferencia",
        detail:
          "Separé el procesamiento del audio en un hilo de trabajo. Integré faster-whisper para reconocer voz localmente y distinguir segmentos parciales de los definitivos.",
        evidence: [
          [
            "Hilo de audio",
            live + "/blob/f3e88474362a042268488e07fbb05d311fb09b1c/worker.py",
          ],
          [
            "Motor de inferencia",
            live +
              "/blob/f3e88474362a042268488e07fbb05d311fb09b1c/ai_engine.py",
          ],
        ],
      },
      {
        title: "Interfaz de transcripción",
        detail:
          "Construí el historial de subtítulos en PyQt6 y añadí temas claro y oscuro con QSettings para conservar la preferencia sin reiniciar la sesión.",
        evidence: [
          [
            "Ventana original",
            live + "/blob/f3e88474362a042268488e07fbb05d311fb09b1c/main.py",
          ],
          ["Temas y pruebas", live + "/pull/1"],
        ],
      },
    ],
    result:
      "En una prueba controlada en Windows 11, WASAPI capturó voz sintética por PID. Faster-whisper small transcribió el audio en inglés en la CPU y el texto apareció en el historial de PyQt6. Las pruebas automatizadas de copia y tema usan un motor simulado.",
    diagram: [
      {
        name: "Captura",
        model: "wave",
        tech: "WASAPI · C++",
        connection:
          "La biblioteca nativa aísla el audio del proceso elegido y entrega muestras a Python.",
        work: "Implementé la captura por proceso y conecté la DLL con Python mediante ctypes.",
        proof: "Captura en C++",
      },
      {
        name: "Señal",
        model: "wave",
        tech: "Python · DSP",
        connection:
          "Convierte las muestras a mono a 16 kHz y agrupa la voz para enviarla al motor.",
        work: "Separé el procesamiento de audio en un hilo de trabajo para mantener la ventana disponible.",
        proof: "Hilo de audio",
      },
      {
        name: "Inferencia",
        model: "server",
        tech: "faster-whisper",
        connection:
          "El motor local convierte los fragmentos de voz en texto. El hilo envía cada resultado a la interfaz.",
        work: "Integré el motor y distinguí las transcripciones parciales de las definitivas.",
        proof: "Motor de inferencia",
      },
      {
        name: "Subtítulos",
        model: "screen",
        tech: "PyQt6",
        connection:
          "El historial recibe las señales del hilo y actualiza el segmento en curso hasta que llega el texto final.",
        work: "Construí la vista de transcripción y añadí temas persistentes sin reiniciar la sesión.",
        proof: "Temas y pruebas",
      },
    ],
    image: {
      width: 1400,
      height: 956,
      alt: "Live Whisper en tema claro con seis segmentos de prueba en español e inglés, sus tiempos y botones de copia.",
      caption: "Captura con datos de prueba · Tema claro en revisión, sin audio.",
    },
    context:
      "Durante una interpretación entre español e inglés, quien interpreta necesita volver a leer una frase sin perder el hilo de la siguiente. La ventana conserva ambos idiomas y permite copiar segmentos.",
    architecture:
      "Una DLL en C++ usa el modo de captura por proceso de WASAPI. Python convierte la señal a mono a 16 kHz. Un hilo de trabajo agrupa los fragmentos y entrega la voz a faster-whisper, que ejecuta la inferencia local con CTranslate2.",
    decision:
      "Capturar la aplicación elegida permite excluir el micrófono y otros sonidos del sistema. Separar el trabajo de audio de la interfaz de PyQt6 permite seguir consultando el historial durante la inferencia.",
    challenge:
      "El ruido de fondo puede activar la transcripción. El procesamiento digital de señal (DSP) filtra la banda de voz antes de calcular su energía. El detector de actividad de voz (VAD) de Whisper también descarta silencios dentro del segmento.",
    sources: [
      [
        "Entrega inicial",
        live + "/commit/f3e88474362a042268488e07fbb05d311fb09b1c",
      ],
      ["Prueba de captura por proceso y transcripción", "/proyectos/live-whisper-validacion.txt"],
      ["Guía de instalación", live + "#readme"],
      ["Pruebas de interfaz", live + "/actions/runs/51069929465"],
    ],
  },
  {
    slug: "marketing-crm",
    name: "Marketing CRM",
    category: "Gestión comercial",
    area: "Frontend e integración de API",
    selectorArea: "Frontend",
    repo: crm,
    stack: "React · TypeScript · Spring Boot · MySQL",
    problem:
      "Para dar seguimiento a un contacto, el agente necesita saber qué ocurrió en llamadas anteriores.",
    solution:
      "El CRM organiza campañas, asigna contactos y reúne el historial de llamadas y sus grabaciones.",
    summary:
      "Reúne campañas telefónicas, guiones e historial de llamadas para que los agentes puedan retomar cada conversación con contexto.",
    highlight:
      "Desarrollé el flujo de llamadas, desde la cola de contactos hasta la grabación, la transcripción y el seguimiento con Ventas.",
    technologies: ["React", "Spring Boot", "MySQL"],
    role: "Lideré el proyecto Marketing CRM. Trabajé en las pantallas y los servicios de campañas telefónicas. También implementé funciones compartidas de acceso, manejo de errores y navegación entre módulos.",
    team: "Otros integrantes desarrollaron el gestor general de campañas, la captación y segmentación de contactos, el correo y las encuestas. Mi integración se centró en campañas y encuestas vinculadas a llamadas.",
    contributions: [
      {
        title: "Acceso y servicios compartidos",
        detail:
          "Implementé el manejo centralizado de errores de la API y trabajé en la autenticación y el registro de agentes. Construí el menú de acceso a los módulos del CRM.",
        evidence: [
          [
            "Errores de API",
            crm + "/commit/03cdb769dcc021986bb2c631d2278b3fc2fb69a7",
          ],
          [
            "Autenticación",
            crm + "/commit/c63ba1a903dabc2504a8f7d71b865fb5f916971c",
          ],
          [
            "Registro de agentes",
            crm + "/commit/c9d379f39cea715e7a25b37b6c1ed2ce203c1fad",
          ],
          [
            "Menú de módulos",
            crm + "/commit/f73fdf162231ce805bb594bc707b79b501e74c20",
          ],
        ],
      },
      {
        title: "Campañas, guiones y cola de llamadas",
        detail:
          "Conecté los estados de las campañas con telemarketing. Desarrollé la gestión de guiones, el conteo de contactos en espera, la selección de la siguiente llamada y la consulta del historial.",
        evidence: [
          [
            "Estados de campaña",
            crm + "/commit/3dcabde1ee7f4d3a9ed88dc762bb5e21fb47276c",
          ],
          ["Guiones", crm + "/commit/7235a196a4e7903563c110b7d96747df25434d3a"],
          [
            "Cola de llamadas",
            crm + "/commit/b95c6e59f5b2ce5cce8d3c7345e40b055c027fde",
          ],
          [
            "Historial",
            crm + "/commit/4df0b7c0e0359e594e32ce075465ce902ec4ca5d",
          ],
        ],
      },
      {
        title: "Grabación y transcripción",
        detail:
          "Implementé servicios para almacenar grabaciones en Firebase y solicitar transcripciones a Gemini. Integré el reproductor y el texto en la pantalla de llamadas y ajusté el acceso según el rol del usuario.",
        evidence: [
          [
            "Servicio de grabaciones",
            crm +
              "/blob/510d57bffd2a0588f698758475fbbad2df2b1a42/backend/src/main/java/pe/unmsm/crm/marketing/campanas/telefonicas/application/service/GrabacionService.java",
          ],
          [
            "Transcripción",
            crm +
              "/blob/510d57bffd2a0588f698758475fbbad2df2b1a42/backend/src/main/java/pe/unmsm/crm/marketing/campanas/telefonicas/application/service/GeminiTranscriptionService.java",
          ],
          [
            "Interfaz de llamadas",
            crm + "/commit/750c2e490fc1c8522491aea95116159cf4c3d6a1",
          ],
          [
            "Permisos",
            crm + "/commit/25498f68bdc1f9440d69aa0bba5ef06299b49438",
          ],
        ],
      },
      {
        title: "Seguimiento con Encuestas y Ventas",
        detail:
          "Añadí una vía para incorporar contactos urgentes a la cola. Vinculé encuestas al resultado de la llamada con envío simulado por SMS y preparé la notificación a Ventas cuando un contacto muestra interés.",
        evidence: [
          [
            "Contactos urgentes",
            crm + "/commit/03d0b84d51777e8aab36200196c9f34810cbabee",
          ],
          [
            "Encuesta de llamada",
            crm + "/commit/e29ebc121461f4e01b5bec3afb269baa763c788e",
          ],
          [
            "Notificación a Ventas",
            crm + "/commit/f96cf941c0fec14c4115aff7e59d955edaf73d4c",
          ],
        ],
      },
      {
        title: "Métricas y reportes de campaña",
        detail:
          "Conecté las consultas del servidor con gráficos de resultados. Corregí diferencias de fechas en las métricas y desarrollé la generación de informes PDF por campaña con filtros.",
        evidence: [
          [
            "Métricas",
            crm + "/commit/cb82be42e00f3106607f7509ff7c48c6be506852",
          ],
          [
            "Zona horaria",
            crm + "/commit/87afc92476dfebc9317737e30dc67266605dc85f",
          ],
          [
            "Plantillas PDF",
            crm + "/commit/60eef52c82bb1c856365d8810125178239eaf408",
          ],
          [
            "Informes filtrados",
            crm + "/commit/f96cf941c0fec14c4115aff7e59d955edaf73d4c",
          ],
        ],
      },
    ],
    result:
      "La pantalla de grabaciones muestra siete llamadas de prueba con duración, resultado y estado. La demostración usa respuestas locales y no reproduce conversaciones reales.",
    diagram: [
      {
        name: "Telemarketing",
        model: "screen",
        tech: "React",
        connection:
          "El agente elige una campaña y consulta la cola y el guion a través de la API.",
        work: "Conecté los estados de campaña con la pantalla de llamadas e implementé la gestión de guiones.",
        proof: "Guiones",
      },
      {
        name: "API telefónica",
        model: "server",
        tech: "Spring Boot",
        connection:
          "Gestiona contactos y llamadas en MySQL. Los servicios de grabaciones e informes cubren dos consultas distintas del agente.",
        work: "Implementé la selección de la siguiente llamada y la consulta del historial sobre las campañas del equipo.",
        proof: "Cola de llamadas",
      },
      [
        {
          name: "Grabaciones",
          model: "storage",
          tech: "Firebase",
          connection:
            "La API guarda el audio en Firebase y solicita a Gemini el texto que se muestra junto al reproductor.",
          work: "Integré almacenamiento, transcripción y reproducción con acceso según el rol del agente.",
          proof: "Servicio de grabaciones",
        },
        {
          name: "Informes",
          model: "files",
          tech: "PDF",
          connection:
            "El servidor reúne resultados de llamadas por campaña y devuelve un informe con los filtros solicitados.",
          work: "Implementé los informes filtrados y corregí diferencias de fecha en las métricas.",
          proof: "Informes filtrados",
        },
      ],
    ],
    image: {
      width: 1440,
      height: 1045,
      alt: "Grabaciones de la campaña ficticia Órbita con filtros, duración, resultado de cada llamada y estado de procesamiento.",
      caption: "Captura con datos de prueba · Llamadas ficticias, sin audio.",
    },
    context:
      "Los equipos de marketing gestionan campañas y contactos potenciales. En telemarketing, el agente toma un contacto de la cola, consulta el guion y registra el resultado. Después puede revisar la conversación desde el historial.",
    architecture:
      "La interfaz React organiza las rutas por campaña y contacto. El cliente de telemarketing consulta la API de Spring Boot, que gestiona datos comerciales en MySQL. La vista de grabaciones combina los filtros de campaña con la selección de una llamada.",
    decision:
      "La lista paginada separa los datos de cada llamada de su contenido multimedia. Al abrir una grabación, la interfaz permite alternar entre el reproductor y la transcripción sin abandonar los filtros.",
    challenge:
      "Al tomar un contacto, los datos guardados en otras vistas podían quedar desactualizados. Implementé una caché compartida con registros de diagnóstico y añadí eventos para invalidar los datos afectados por cambios en la cola, los guiones y las grabaciones.",
    sources: [
      [
        "Corrección del reproductor",
        crm + "/commit/45e69df040ee724951a404bc438202d35a94f9c1",
      ],
      [
        "Caché y diagnóstico",
        crm + "/commit/106c408be0faac9e1010ddae7f53935c5bc57a48",
      ],
      [
        "Invalidación por eventos",
        crm + "/commit/7360ab2498f908985b76d2ff1678a5bbfe215594",
      ],
      [
        "Configuración telefónica",
        crm + "/commit/99d9c693a479ff2e0cb855e6e170f8ec41cebf12",
      ],
      ["Documentación del sistema", crm + "#readme"],
    ],
  },
  {
    slug: "sgpi",
    name: "SGPI · Investigación FISI-UNMSM",
    selectorName: "SGPI",
    category: "Integración de datos",
    area: "Ingeniería de datos e integración",
    selectorArea: "Ingeniería de datos",
    repo: sgpi,
    stack: "Next.js · FastAPI · Python · PostgreSQL · Redis",
    problem:
      "Los datos de investigación de la facultad están repartidos entre hojas de cálculo y registros externos.",
    solution:
      "SGPI reúne proyectos, investigadores y publicaciones en un buscador con filtros por tipo, fuente y estado.",
    summary:
      "Permite consultar proyectos, investigadores y publicaciones de la FISI en una búsqueda que combina fuentes académicas y documentos.",
    highlight:
      "Desarrollé el buscador y conectores para extraer datos de convocatorias, perfiles y tesis e integrarlos en el proceso ETL.",
    technologies: ["Python", "FastAPI", "Next.js"],
    role: "Lideré el proyecto SGPI. Como analista de requisitos evalué el acceso a fuentes académicas. Después desarrollé componentes de extracción, búsqueda y generación de informes, e integré la API con el portal.",
    team: "Otros integrantes diseñaron el modelo de datos, el importador inicial de Excel y vistas de investigadores, grupos y proyectos. Trabajé sobre esas bases para conectar las consultas y ampliar la importación.",
    contributions: [
      {
        title: "Requisitos y viabilidad",
        detail:
          "Participé en la planificación y redacté los casos de uso para gestionar investigadores, usuarios y configuración global. Documenté la viabilidad de conectarse a las fuentes de datos del sistema.",
        evidence: [
          [
            "Cronograma",
            sgpi + "/commit/9fa949d0441c41eb84b8ef14929c3be7cc048f3e",
          ],
          [
            "Casos de uso 04 y 13",
            sgpi + "/commit/09cbc864e891913a78475e4bdf0ec349cdd7ed7a",
          ],
          [
            "Estudio de viabilidad",
            sgpi + "/commit/ef506836cb5d85172ea7eb757452012d65e74a98",
          ],
        ],
      },
      {
        title: "Extracción y generación de PDF",
        detail:
          "Desarrollé reglas para leer resoluciones, cronogramas y resultados. Incorporé Tesseract para páginas escaneadas y construí un generador de informes con tablas, estilos institucionales y numeración.",
        evidence: [
          [
            "Lectura de PDF",
            sgpi + "/commit/6b8dac0e7f36751306dd185341a7e47e491e4ca8",
          ],
          ["OCR", sgpi + "/commit/5ec5c225a66179cdd493d333dd7ed0731135562b"],
          [
            "Generación de informes",
            sgpi + "/commit/7801ddba58daaaacd29dd817738e0fee06bdc3f6",
          ],
        ],
      },
      {
        title: "Consultas académicas y caché",
        detail:
          "Creé un módulo Python y una herramienta de consola para consultar RENACYT antes de integrarlos en SGPI. Añadí cancelación y manejo de desconexiones a las consultas asíncronas e integré Redis para reutilizar respuestas durante la importación.",
        evidence: [
          [
            "Módulo independiente",
            profile.github +
              "/renacyt/commit/741a7b7a4a559ea866d49a0d3e83e38092bbaf8f",
          ],
          [
            "RENACYT en SGPI",
            sgpi + "/commit/d6e64e05f69519798e237a7aaa1c6f4017fc2caa",
          ],

          [
            "Cancelación y desconexiones",
            sgpi + "/commit/1408bf804a257395903ceab6998f195b96c02fb9",
          ],
        ],
      },
      {
        title: "Extracción web y seguimiento de proyectos",
        detail:
          "Extraje convocatorias del sitio del VRIP con BeautifulSoup y clasifiqué alertas por fecha. Amplié la importación de proyectos y desarrollé un conector para consultar la API de Cybertesis y contrastar tesis con hitos de investigación.",
        evidence: [
          [
            "VRIP y alertas",
            sgpi + "/commit/4fb300224e1ff8a34c1970e942abaf02581e19ed",
          ],
          [
            "Cybertesis",
            sgpi + "/commit/bb5af0b857cb215d3b30a538a33def4e45056d0d",
          ],
          [
            "Importación y Redis",
            sgpi + "/commit/b2ffa361db773c42ce99b3795c40a272b34335df",
          ],
        ],
      },
      {
        title: "Buscador e integración del portal",
        detail:
          "Desarrollé el buscador con filtros por tipo y fuente y conecté las vistas de investigadores, grupos y proyectos con la API. En una versión posterior del equipo amplié el panel para consultar y detener sincronizaciones.",
        evidence: [
          [
            "Motor de búsqueda",
            sgpi + "/commit/246a7a7b25aafc9bc3c688ef44098556d0ffed60",
          ],
          [
            "Integración del portal",
            sgpi + "/commit/252c00f9672a843228b5155eabd782654bf03746",
          ],
          [
            "Sincronización en la versión posterior",
            "https://github.com/luisdem01/JPS-SAC-backup/pull/1",
          ],
          [
            "Reporte de despliegue",
            sgpi + "/commit/f5eaad7c6f33fce4dad7b6c2a52d181eae99e2df",
          ],
        ],
      },
    ],
    result:
      "En la interfaz de demostración, la consulta «agua» devuelve dos proyectos, una investigadora y una publicación de prueba. El código documenta los demás componentes por separado. Su operación conjunta en producción no está verificada.",
    diagram: [
      [
        {
          name: "Perfiles",
          model: "files",
          tech: "RENACYT",
          connection:
            "El conector consulta perfiles académicos para contrastar los nombres que procesa la importación.",
          work: "Desarrollé el cliente de consulta en Python y lo integré en SGPI.",
          proof: "Módulo independiente",
        },
        {
          name: "Proyectos",
          model: "files",
          tech: "VRIP",
          connection:
            "El conector extrae convocatorias del sitio del VRIP y prepara datos de proyectos para la importación.",
          work: "Escribí el extractor con BeautifulSoup y clasifiqué las alertas según sus fechas.",
          proof: "VRIP y alertas",
        },
      ],
      {
        name: "Integración",
        model: "server",
        tech: "ETL · Redis",
        connection:
          "La importación normaliza los datos, reutiliza consultas en Redis y valida registros antes de guardarlos en PostgreSQL.",
        work: "Amplié el importador del equipo con datos de proyectos y caché de consultas. También conecté Cybertesis para contrastar hitos.",
        proof: "Importación y Redis",
      },
      {
        name: "Búsqueda",
        model: "server",
        tech: "FastAPI",
        connection:
          "La API consulta los registros almacenados y entrega resultados filtrados al portal.",
        work: "Desarrollé la búsqueda por tipo y fuente sobre el modelo de datos del equipo.",
        proof: "Motor de búsqueda",
      },
      {
        name: "Portal",
        model: "screen",
        tech: "Next.js",
        connection:
          "Las vistas de investigadores, grupos y proyectos presentan los resultados de la API.",
        work: "Conecté las consultas del buscador con las vistas que habían preparado mis compañeros.",
        proof: "Integración del portal",
      },
    ],
    image: {
      width: 1440,
      height: 1025,
      alt: "Búsqueda de agua en SGPI con dos proyectos, una investigadora ficticia y un artículo, con filtros de fuente y estado.",
      caption: "Captura con datos de prueba · Registros y fuentes simulados.",
    },
    context:
      "El personal de investigación de la FISI necesita relacionar proyectos con personas, grupos y publicaciones. La búsqueda unificada permite consultar distintos tipos de registro desde la misma pantalla.",
    architecture:
      "El proceso de extracción, transformación y carga (ETL) lee archivos Excel, normaliza nombres y contrasta perfiles con RENACYT. Pydantic valida los datos antes de cargarlos en PostgreSQL mediante Supabase. Next.js presenta los resultados de la API de FastAPI.",
    decision:
      "Los conectores separan la lectura de cada fuente de las consultas del portal. Así se puede incorporar una planilla del Vicerrectorado de Investigación y Posgrado (VRIP) sin trasladar sus reglas de formato al buscador.",
    challenge:
      "Las fechas de una convocatoria no siempre aparecen en la página web. En la versión de julio adapté el extractor para localizar el cronograma enlazado y buscar las fechas de inscripción dentro del PDF.",
    sources: [
      [
        "Extracción de fechas en la versión de julio",
        "https://github.com/luisdem01/JPS-SAC-backup/commit/4ec45628d519c4e559022a0ffe762bc9c4b285b1",
      ],
      [
        "Documentación del importador",
        sgpi +
          "/tree/08bba01c2204b847320cd274e6992b98f6b87252/Desarrollo/SGPI/Despliegue/backend/app/etl/connectors/SGPI-CI",
      ],
    ],
  },
  {
    slug: "productos-ofertas",
    name: "Productos y Ofertas — G6",
    selectorName: "Productos y Ofertas",
    category: "Sistemas distribuidos",
    area: "Backend e integración",
    selectorArea: "Backend",
    repo: g6 + "frontend",
    stack: "React · NestJS · Azure Service Bus · KQL",
    problem:
      "Publicar un producto exige coordinar variantes, precios, ofertas y existencias entre servicios.",
    solution:
      "El módulo reúne la gestión comercial del catálogo y distribuye las cargas masivas entre servicios especializados.",
    summary:
      "Centraliza la gestión del catálogo, precios, promociones e inventario y coordina importaciones masivas entre los servicios de comercio electrónico.",
    highlight:
      "Lideré G6 y desarrollé la carga masiva y la gestión de combos, desde el modelo de datos hasta la integración entre servicios.",
    technologies: ["React", "NestJS", "Azure"],
    role: "Como líder de G6 coordiné entregas, trazabilidad y revisión técnica. También trabajé en el diseño y la implementación de dos funcionalidades del módulo, las importaciones y exportaciones masivas (Bulk) y los combos.",
    team: "El equipo construyó el panel y los microservicios. En el sexto hito (H6), mi responsabilidad principal pasó a ser auditar el código y revisar correcciones. También asumí la observabilidad y las alertas en Azure.",
    contributions: [
      {
        title: "De los requisitos al modelo de datos",
        detail:
          "Especifiqué los flujos de Bulk y Combos, preparé prototipos y diseñé sus modelos lógicos y físicos con scripts SQL de validación. Inicié el repositorio compartido de NestJS y su integración continua.",
        evidence: [
          ["Requisitos", g6 + "docs/pull/1"],
          ["Prototipo de carga", g6 + "docs/pull/22"],
          ["Modelos y SQL", g6 + "docs/pull/80"],
          ["Base de NestJS", backend + "/pull/2"],
        ],
      },
      {
        title: "Carga y exportación masiva",
        detail:
          "Desarrollé las pantallas de carga y seguimiento y las conecté a la API. En el servidor implementé la persistencia de lotes, la exportación de archivos y la reanudación selectiva para recuperar filas fallidas sin repetir las ya procesadas.",
        evidence: [
          ["Panel de carga", g6 + "frontend/pull/27"],
          ["Conexión HTTP", g6 + "frontend/pull/64"],
          ["Importación y exportación", backend + "/pull/199"],
          ["Reintentos", backend + "/pull/252"],
        ],
      },
      {
        title: "Gestión de combos",
        detail:
          "Trabajé en las reglas de selección de componentes del panel e implementé operaciones transaccionales con validaciones de catálogo y precios. Integré eventos de Azure Service Bus para reflejar bajas de productos y cambios de stock.",
        evidence: [
          ["Reglas del panel", g6 + "frontend/pull/43"],
          ["Servicio de combos", backend + "/pull/197"],
          ["Eventos de catálogo e inventario", backend + "/pull/288"],
        ],
      },
      {
        title: "Contratos y pruebas entre servicios",
        detail:
          "Trabajé en los contratos HTTP y de mensajería, ajusté las rutas del Gateway y las políticas de API Management. Preparé pruebas de importación desde el navegador y simulé una interrupción de PostgreSQL para verificar la recuperación.",
        evidence: [
          ["OpenAPI y AsyncAPI", g6 + "docs/pull/126"],
          ["Gateway", backend + "/pull/291"],
          ["API Management", backend + "/pull/292"],
          ["Pruebas de extremo a extremo", backend + "/pull/283"],
          ["Fallo de conexión", backend + "/pull/287"],
        ],
      },
      {
        title: "Auditoría y operación en Azure",
        detail:
          "Revisé cambios de otros integrantes, preparé un entorno local de pruebas e integré trazas, métricas y alertas. Ajusté el despliegue con OpenTelemetry y corregí la confirmación de altas con stock cero entre Bulk e Inventario.",
        evidence: [
          ["Revisión de catálogo", g6 + "frontend/pull/84"],
          ["Entorno local", g6 + "docs/pull/164"],
          ["Observabilidad", backend + "/pull/345"],
          ["Despliegue", backend + "/pull/354"],
          ["Stock cero", backend + "/pull/368"],
        ],
      },
    ],
    result:
      "Las pruebas de H5 recorrieron la importación desde el navegador hasta Catálogo y verificaron la exportación de archivos CSV y XLSX en un entorno aislado. En H6, el equipo registró telemetría de los nueve componentes desplegados en Azure Chile. En ese corte quedó pendiente confirmar la recepción de una alerta real.",
    diagram: [
      {
        name: "Panel de gestión",
        model: "screen",
        tech: "React",
        connection:
          "El panel envía solicitudes HTTP al Gateway para operar con lotes y combos.",
        work: "Desarrollé las pantallas de carga y seguimiento e integré sus consultas con la API del equipo.",
        proof: "Panel de carga",
      },
      {
        name: "API Gateway",
        model: "server",
        tech: "NestJS",
        connection:
          "Dirige las solicitudes del panel al servicio correspondiente. Aquí se muestran dos de las rutas del módulo.",
        work: "Ajusté las rutas del Gateway y las políticas de API Management junto con los contratos de integración.",
        proof: "Gateway",
      },
      [
        {
          name: "Bulk",
          model: "stack",
          tech: "Lotes",
          connection:
            "Procesa archivos por lotes y coordina las importaciones con otros servicios mediante Azure Service Bus.",
          work: "Implementé persistencia, exportación y reintentos selectivos para recuperar filas fallidas.",
          proof: "Reintentos",
        },
        {
          name: "Combos",
          model: "stack",
          tech: "Eventos",
          connection:
            "Valida productos y precios. Recibe eventos de catálogo e inventario cuando cambia la disponibilidad.",
          work: "Implementé operaciones transaccionales e integré los eventos de bajas y cambios de stock.",
          proof: "Eventos de catálogo e inventario",
        },
      ],
    ],
    image: {
      width: 1440,
      height: 1066,
      alt: "Gestión de productos con filtros, exportación y tabla de SKU, preparación y estado de venta.",
      caption: "Captura con datos de prueba · Catálogo de G6.",
    },
    context:
      "Quienes administran el catálogo necesitan actualizar muchos productos en una sola operación y comprobar qué artículos pueden venderse juntos. El panel reúne variantes, precios, promociones, cupones y existencias.",
    architecture:
      "El API Gateway recibe peticiones HTTP del panel y reúne lecturas de los microservicios. Los contratos OpenAPI describen las operaciones y AsyncAPI documenta los mensajes internos. Azure Service Bus comunica servicios de G6 durante las importaciones. La integración con otros módulos, como Ventas (G5), usa HTTP y la identidad corresponde a G7.",
    decision:
      "Separé el resultado por fila para conservar los registros procesados y reintentar los fallidos. Cada fila de una carga masiva se vincula a su código de producto (SKU) y a un identificador de correlación. Así, cuando Inventario confirma el alta, el servicio de carga puede identificar la fila pendiente incluso si los mensajes llegan en otro orden. Un alta con stock positivo requiere además la confirmación del ajuste.",
    challenge:
      "Un error en el panel podía originarse en otro servicio. Propagué el contexto de trazas W3C y ajusté consultas KQL para seguir las operaciones. En Precios corregí transacciones que retenían conexiones a PostgreSQL y en Promociones agrupé consultas de precios para las recomendaciones.",
    sources: [
      ["Código del servidor", backend],
      ["Arquitectura y contratos", g6 + "docs"],
      [
        "Responsabilidades",
        g6 +
          "docs/blob/97999060072f5fe357c54f48d85ef85cac4736ce/EQUIPO_Y_RESPONSABILIDADES.md",
      ],
      [
        "Reparto H6",
        g6 +
          "docs/blob/97999060072f5fe357c54f48d85ef85cac4736ce/hitos/h6/REPARTO_TRABAJO_H6.md",
      ],
      ["Pruebas de Bulk", g6 + "docs/pull/147"],
      ["Cierre de Gateway y APIM", g6 + "docs/pull/148"],
      ["Trazas W3C", backend + "/pull/365"],
      ["Consultas KQL", backend + "/pull/373"],
      ["Conexiones PostgreSQL", backend + "/pull/360"],
      ["Precios por lotes", backend + "/pull/361"],
      ["Evidencias de Azure Chile", g6 + "docs/pull/168"],
    ],
  },
  ...dataProjects,
];
export const casePath = (project: Project) =>
  "/proyectos/" + project.slug + "/";

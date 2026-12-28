export const profile = {
  github: "https://github.com/mrcastilla8",
  linkedin: "https://www.linkedin.com/in/marco-castillla/",
  email: "marecahu02@gmail.com",
};

type Link = [label: string, url: string];
type ComponentNode = {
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
    schematic?: boolean;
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

const dataProjects: Project[] = [
  {
    slug: "bi-olist",
    name: "BI-OLIST",
    category: "Inteligencia de negocios",
    repo: bi,
    stack: "SQL Server · SSIS · SSAS Tabular · Power BI · SSRS",
    technologies: ["Power BI", "SQL Server", "SSRS"],
    summary:
      "Reúne ventas, entregas y valoraciones de Olist en un panel que conecta el resumen comercial con informes de gestión y auditoría.",
    highlight:
      "Construí el resumen ejecutivo y el centro de informes en Power BI, además de dos informes en SSRS.",
    problem:
      "¿Cómo saber si el aumento de las ventas vino acompañado de más demoras en las entregas?",
    solution:
      "El panel permite comparar ambos indicadores en el mismo periodo y consultar el detalle de los pedidos.",
    context:
      "Trabajamos con datos históricos de comercio electrónico de Olist en Brasil. Una compra puede incluir varios artículos. Por eso el panel distingue las ventas de productos entregados del número de pedidos.",
    role: "Me encargué de las páginas P01 y P08 de Power BI y de los informes de gerencia y auditoría de carga en Reporting Services.",
    team: "El equipo preparó la ingesta, el almacén de datos y el modelo tabular compartido para el análisis comercial y logístico.",
    contributions: [
      {
        title: "Resumen ejecutivo",
        detail:
          "Reuní las ventas en reales brasileños, los pedidos y el porcentaje de entregas a tiempo. Añadí filtros por fecha de compra y estado del cliente para comparar periodos o regiones.",
        evidence: [["Resumen P01", report]],
      },
      {
        title: "Centro de informes",
        detail:
          "Organicé los accesos a las páginas del panel y a los informes de Reporting Services. Dejé documentados los destinos que requieren la dirección del servidor de demostración.",
        evidence: [["Navegación P08", delivery]],
      },
      {
        title: "Gerencia y auditoría",
        detail:
          "Implementé el resumen gerencial R01 y la auditoría de cargas R10. En R10 corregí la forma de interpretar la antigüedad de los datos para distinguirla de la ejecución del proceso.",
        evidence: [
          ["Informes RDL", report],
          ["Corrección de R10", audit],
        ],
      },
    ],
    architecture:
      "SSIS lleva los archivos de Olist a SQL Server. Power BI consulta el modelo tabular de SSAS en vivo. Los informes paginados de SSRS se abren desde el centro de informes.",
    diagram: [
      {
        name: "Resumen ejecutivo",
        tech: "Power BI",
        connection: "Consulta del modelo tabular",
        work: "Configuré indicadores y filtros de fecha y región.",
        proof: "Resumen P01",
      },
      {
        name: "Centro de informes",
        tech: "Power BI",
        connection: "Enlaces al portal de informes",
        work: "Organicé la navegación entre páginas y destinos externos.",
        proof: "Navegación P08",
      },
      {
        name: "Gerencia y auditoría",
        tech: "SSRS",
        connection: "Informes paginados",
        work: "Implementé R01 y R10 y revisé el cálculo de antigüedad.",
        proof: "Corrección de R10",
      },
    ],
    decision:
      "Elegí mostrar la evolución mensual junto a los pedidos con demora. Así se puede contrastar el volumen de ventas con el cumplimiento de entregas antes de abrir un informe.",
    challenge:
      "El valor de los artículos entregados excluye el flete y no permite calcular rentabilidad. Especificar la unidad y el alcance de cada importe evita confundir ventas con beneficios.",
    result:
      "Entregué las dos páginas y los dos informes para su integración académica. Los enlaces al servidor dependen del entorno local del equipo.",
    image: {
      width: 1024,
      height: 552,
      alt: "Resumen ejecutivo de Olist con filtros, evolución mensual de ventas y pedidos entregados con demora.",
      caption:
        "Power BI · P01, resumen ejecutivo con datos históricos de Olist.",
    },
    sources: [
      ["Entrega de integración", delivery],
      ["Auditoría de cargas", audit],
    ],
  },
  {
    slug: "hm-fashion",
    name: "H&M Fashion Intelligence",
    category: "Minería de datos",
    repo: hm,
    stack: "Next.js · TypeScript · FastAPI · SBERT",
    technologies: ["Next.js", "TypeScript", "FastAPI"],
    summary:
      "Explora el historial de compras de H&M para identificar perfiles de clientes, categorías compradas juntas y prendas con descripciones similares.",
    highlight:
      "Rediseñé la navegación de los cuatro análisis e integré las fotografías de las prendas en los resultados de similitud.",
    problem:
      "Una prenda parecida y una que suele comprarse junto a otra responden a preguntas distintas.",
    solution:
      "La portada separa esas consultas y explica qué datos usa cada análisis.",
    context:
      "El equipo trabajó con el conjunto histórico de H&M Personalized Fashion Recommendations. El prototipo académico independiente también permite explorar segmentos de clientes y pronósticos de actividad sobre datos de 2020.",
    role: "Me ocupé de la interfaz de inicio, las vistas de análisis y la presentación de los artículos similares.",
    team: "El equipo integró los resultados de minería de datos y los servicios que los exponen a la interfaz web.",
    contributions: [
      {
        title: "Una pregunta por análisis",
        detail:
          "Reorganicé la portada para que cada acceso explique qué se puede averiguar. Separé la segmentación por hábitos de compra de las reglas de asociación, el pronóstico y la búsqueda por similitud.",
        evidence: [["Portada y módulos", views]],
      },
      {
        title: "Lectura de las asociaciones",
        detail:
          "Ajusté la presentación de las métricas de las reglas de asociación y actualicé las pruebas de interacción de esa vista. Las reglas describen categorías que aparecen en una misma cesta diaria.",
        evidence: [
          ["Métricas y pruebas", cards],
          ["Revisión de interfaz", review],
        ],
      },
      {
        title: "Comparación de prendas",
        detail:
          "Integré las fotos en las fichas del artículo de referencia y sus cinco vecinos. Revisé la presentación de las seis fichas para facilitar la comparación con la prenda elegida.",
        evidence: [
          ["Fichas de artículos", cards],
          ["Integración de fotos", views],
        ],
      },
    ],
    architecture:
      "La aplicación en Next.js consulta una API de FastAPI. El módulo de similitud presenta los artículos ordenados por cercanía entre las representaciones de sus descripciones, calculadas con SBERT.",
    diagram: [
      {
        name: "Inicio",
        tech: "Next.js",
        connection: "Selección de una pregunta",
        work: "Vinculé cada pregunta con su módulo de análisis.",
        proof: "Portada y módulos",
      },
      [
        {
          name: "Asociaciones",
          tech: "TypeScript",
          connection: "Reglas de compra conjunta",
          work: "Ajusté las métricas y las pruebas de interacción.",
          proof: "Métricas y pruebas",
        },
        {
          name: "Similitud",
          tech: "React",
          connection: "Artículos ordenados por similitud textual",
          work: "Integré las fotos del artículo original y sus vecinos.",
          proof: "Fichas de artículos",
        },
      ],
    ],
    decision:
      "Usé la pregunta del usuario como punto de entrada. Quien busca combinaciones de compra puede ir a las asociaciones y quien busca alternativas a una prenda puede abrir similitud.",
    challenge:
      "Las fotos pueden sugerir que el modelo compara imágenes. El cálculo usa las descripciones de texto. La foto sirve para reconocer la prenda y contrastar el resultado con su descripción.",
    result:
      "La interfaz reúne las cuatro consultas del proyecto. Para reproducir el análisis completo se necesitan los datos y artefactos del entorno académico local.",
    image: {
      schematic: true,
      width: 1440,
      height: 840,
      alt: "Esquema de segmentación, asociación, pronóstico y similitud de prendas.",
      caption:
        "Esquema ilustrativo de las cuatro consultas del prototipo académico.",
    },
    sources: [
      ["Vistas de análisis", views],
      ["Resultados de similitud", cards],
    ],
  },
];

export const projects: Project[] = [
  {
    slug: "live-whisper",
    name: "Live Whisper Assistant",
    category: "Audio e IA local",
    repo: live,
    stack: "C++ · Python · faster-whisper · PyQt6",
    problem:
      "Al interpretar una llamada, el sonido de otras aplicaciones puede mezclarse con las voces.",
    solution:
      "Live Whisper aísla una aplicación de Windows y transcribe la conversación en el equipo.",
    summary:
      "Transcribe en español e inglés el audio de una aplicación de Windows y conserva los subtítulos en el equipo.",
    highlight:
      "Implementé la captura por proceso en C++ y conecté el audio con la inferencia local y la interfaz PyQt6.",
    technologies: ["C++", "Python", "PyQt6"],
    role: "Desarrollé el recorrido completo del audio, desde la selección de una aplicación hasta el historial bilingüe. El rediseño de temas sigue en revisión.",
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
      "Las pruebas de interfaz verifican el historial, la copia y el cambio de tema con un motor simulado. En otra prueba local, CUDA transcribió voz sintética. La captura de esta página usa texto ficticio y la captura completa por proceso sigue pendiente de verificación.",
    diagram: [
      {
        name: "Captura",
        tech: "WASAPI · C++",
        connection:
          "La biblioteca nativa aísla el audio del proceso elegido y entrega muestras a Python.",
        work: "Implementé la captura por proceso y conecté la DLL con Python mediante ctypes.",
        proof: "Captura en C++",
      },
      {
        name: "Señal",
        tech: "Python · DSP",
        connection:
          "Convierte las muestras a mono a 16 kHz y agrupa la voz para enviarla al motor.",
        work: "Separé el procesamiento de audio en un hilo de trabajo para mantener la ventana disponible.",
        proof: "Hilo de audio",
      },
      {
        name: "Inferencia",
        tech: "faster-whisper",
        connection:
          "El motor local convierte los fragmentos de voz en texto. El hilo envía cada resultado a la interfaz.",
        work: "Integré el motor y distinguí las transcripciones parciales de las definitivas.",
        proof: "Motor de inferencia",
      },
      {
        name: "Subtítulos",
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
      caption: "Datos de demostración · Tema claro en revisión, sin audio.",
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
      ["Guía de instalación", live + "#readme"],
      ["Pruebas de interfaz", live + "/actions/runs/51069929465"],
    ],
  },
  {
    slug: "marketing-crm",
    name: "Marketing CRM",
    category: "Gestión comercial",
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
    role: "Trabajé en las pantallas y los servicios de campañas telefónicas. También implementé funciones compartidas de acceso, manejo de errores y navegación entre módulos.",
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
        tech: "React",
        connection:
          "El agente elige una campaña y consulta la cola y el guion a través de la API.",
        work: "Conecté los estados de campaña con la pantalla de llamadas e implementé la gestión de guiones.",
        proof: "Guiones",
      },
      {
        name: "API telefónica",
        tech: "Spring Boot",
        connection:
          "Gestiona contactos y llamadas en MySQL. Los servicios de grabaciones e informes cubren dos consultas distintas del agente.",
        work: "Implementé la selección de la siguiente llamada y la consulta del historial sobre las campañas del equipo.",
        proof: "Cola de llamadas",
      },
      [
        {
          name: "Grabaciones",
          tech: "Firebase",
          connection:
            "La API guarda el audio en Firebase y solicita a Gemini el texto que se muestra junto al reproductor.",
          work: "Integré almacenamiento, transcripción y reproducción con acceso según el rol del agente.",
          proof: "Servicio de grabaciones",
        },
        {
          name: "Informes",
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
      caption: "Datos de demostración · Llamadas ficticias, sin audio.",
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
    category: "Integración de datos",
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
    role: "Como analista de requisitos evalué el acceso a fuentes académicas. Después desarrollé componentes de extracción, búsqueda y generación de informes, e integré la API con el portal.",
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
          tech: "RENACYT",
          connection:
            "El conector consulta perfiles académicos para contrastar los nombres que procesa la importación.",
          work: "Desarrollé el cliente de consulta en Python y lo integré en SGPI.",
          proof: "Módulo independiente",
        },
        {
          name: "Proyectos",
          tech: "VRIP",
          connection:
            "El conector extrae convocatorias del sitio del VRIP y prepara datos de proyectos para la importación.",
          work: "Escribí el extractor con BeautifulSoup y clasifiqué las alertas según sus fechas.",
          proof: "VRIP y alertas",
        },
      ],
      {
        name: "Integración",
        tech: "ETL · Redis",
        connection:
          "La importación normaliza los datos, reutiliza consultas en Redis y valida registros antes de guardarlos en PostgreSQL.",
        work: "Amplié el importador del equipo con datos de proyectos y caché de consultas. También conecté Cybertesis para contrastar hitos.",
        proof: "Importación y Redis",
      },
      {
        name: "Búsqueda",
        tech: "FastAPI",
        connection:
          "La API consulta los registros almacenados y entrega resultados filtrados al portal.",
        work: "Desarrollé la búsqueda por tipo y fuente sobre el modelo de datos del equipo.",
        proof: "Motor de búsqueda",
      },
      {
        name: "Portal",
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
      caption: "Datos de demostración · Registros y fuentes simulados.",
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
    category: "Sistemas distribuidos",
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
        tech: "React",
        connection:
          "El panel envía solicitudes HTTP al Gateway para operar con lotes y combos.",
        work: "Desarrollé las pantallas de carga y seguimiento e integré sus consultas con la API del equipo.",
        proof: "Panel de carga",
      },
      {
        name: "API Gateway",
        tech: "NestJS",
        connection:
          "Dirige las solicitudes del panel al servicio correspondiente. Aquí se muestran dos de las rutas del módulo.",
        work: "Ajusté las rutas del Gateway y las políticas de API Management junto con los contratos de integración.",
        proof: "Gateway",
      },
      [
        {
          name: "Bulk",
          tech: "Lotes",
          connection:
            "Procesa archivos por lotes y coordina las importaciones con otros servicios mediante Azure Service Bus.",
          work: "Implementé persistencia, exportación y reintentos selectivos para recuperar filas fallidas.",
          proof: "Reintentos",
        },
        {
          name: "Combos",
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
      caption: "Catálogo de G6 con datos de demostración oficiales.",
    },
    context:
      "Quienes administran el catálogo necesitan actualizar muchos productos en una sola operación y comprobar qué artículos pueden venderse juntos. El panel reúne variantes, precios, promociones, cupones y existencias.",
    architecture:
      "El API Gateway recibe peticiones HTTP del panel y reúne lecturas de los microservicios. Los contratos OpenAPI describen las operaciones y AsyncAPI documenta los mensajes internos. Azure Service Bus comunica servicios de G6 durante las importaciones. La integración con otros módulos, como Ventas (G5), usa HTTP y la identidad corresponde a G7.",
    decision:
      "Cada fila de una carga masiva se vincula a su código de producto (SKU) y a un identificador de correlación. Así, cuando Inventario confirma el alta, el servicio de carga puede identificar la fila pendiente incluso si los mensajes llegan en otro orden. Un alta con stock positivo requiere además la confirmación del ajuste.",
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

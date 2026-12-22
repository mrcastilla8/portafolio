export const profile = {
  github: "https://github.com/mrcastilla8",
  linkedin: "https://www.linkedin.com/in/marco-castillla/",
  email: "marecahu02@gmail.com",
};

type Link = [label: string, url: string];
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
  flow: [string, string, string];
  architecture: string;
  decision: string;
  challenge: string;
  image: { width: number; height: number; alt: string; caption: string };
  sources: Link[];
}

const live = profile.github + "/Live-Whisper-Assistant";
const crm = profile.github + "/Marketing-CRM";
const sgpi = profile.github + "/JP-SAC";
const g6 = "https://github.com/Taller-SW-Web/G6-Productos-Ofertas-";
const backend = g6 + "backend";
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
    flow: ["WASAPI", "Detección de voz", "Subtítulos"],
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
      "Desarrollé pantallas y servicios de telemarketing, desde la gestión de guiones hasta las métricas de campaña y la consulta de grabaciones.",
    technologies: ["React", "Spring Boot", "MySQL"],
    role: "Trabajé en el frontend y el backend de telemarketing y en su integración con la gestión de campañas.",
    team: "El equipo desarrolló el CRM y sus demás módulos comerciales.",
    contributions: [
      {
        title: "Campañas y guiones",
        detail:
          "Contribuí al flujo de campañas telefónicas y desarrollé la gestión de guiones en React y Java para crear, editar y eliminar el material de llamada.",
        evidence: [
          [
            "Campañas",
            crm + "/commit/cdf5a394fc14f423927f2d7440d474abf775c5f7",
          ],
          [
            "Gestión de guiones",
            crm + "/commit/7235a196a4e7903563c110b7d96747df25434d3a",
          ],
        ],
      },
      {
        title: "Autenticación e integración",
        detail:
          "Trabajé en la API de autenticación y en el acceso de los agentes. Integré cambios de estado del gestor de campañas con el módulo telefónico.",
        evidence: [
          [
            "API de acceso",
            crm + "/commit/c63ba1a903dabc2504a8f7d71b865fb5f916971c",
          ],
          [
            "Sesión del agente",
            crm + "/commit/2f9a96cc4c4b067588c60d48d534024b7fc581e8",
          ],
          [
            "Estados de campaña",
            crm + "/commit/3dcabde1ee7f4d3a9ed88dc762bb5e21fb47276c",
          ],
        ],
      },
      {
        title: "Métricas y reportes",
        detail:
          "Conecté las consultas de métricas con gráficos de resultados por campaña y añadí un servicio para generar reportes PDF a partir de plantillas HTML.",
        evidence: [
          [
            "Gráficos y consultas",
            crm + "/commit/cb82be42e00f3106607f7509ff7c48c6be506852",
          ],
          [
            "Servicio PDF",
            crm + "/commit/60eef52c82bb1c856365d8810125178239eaf408",
          ],
        ],
      },
      {
        title: "Datos de campaña",
        detail:
          "Implementé una caché compartida entre vistas de telemarketing y añadí registros para diagnosticar cuándo se reutilizan los datos.",
        evidence: [
          [
            "Caché y registros",
            crm + "/commit/106c408be0faac9e1010ddae7f53935c5bc57a48",
          ],
        ],
      },
      {
        title: "Llamadas y grabaciones",
        detail:
          "Trabajé en la pantalla de llamada, el reproductor y la vista de transcripción. Ajusté las consultas del servidor para distinguir el acceso de agentes y administradores.",
        evidence: [
          [
            "Llamadas y audio",
            crm + "/commit/750c2e490fc1c8522491aea95116159cf4c3d6a1",
          ],
          [
            "Acceso a grabaciones",
            crm + "/commit/25498f68bdc1f9440d69aa0bba5ef06299b49438",
          ],
        ],
      },
    ],
    result:
      "La pantalla de grabaciones muestra siete llamadas de prueba con duración, resultado y estado. La demostración usa respuestas locales y no reproduce conversaciones reales.",
    flow: ["Campaña", "Cola de llamadas", "Historial"],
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
      "Una grabación y su transcripción pueden estar disponibles en momentos distintos. La vista mantiene estados separados para la dirección del audio y el texto, con indicación de carga al abrir el detalle.",
    sources: [
      [
        "Corrección del reproductor",
        crm + "/commit/45e69df040ee724951a404bc438202d35a94f9c1",
      ],
      ["Documentación del sistema", crm + "#readme"],
    ],
  },
  {
    slug: "sgpi",
    name: "SGPI · Investigación FISI-UNMSM",
    category: "Integración de datos",
    repo: sgpi,
    stack: "Next.js · FastAPI · Python · PostgreSQL",
    problem:
      "Los datos de investigación de la facultad están repartidos entre hojas de cálculo y registros externos.",
    solution:
      "SGPI reúne proyectos, investigadores y publicaciones en un buscador con filtros por tipo, fuente y estado.",
    summary:
      "Permite consultar proyectos, investigadores y publicaciones de la FISI en una búsqueda que combina fuentes académicas y documentos.",
    highlight:
      "Desarrollé componentes de lectura de PDF, conectores académicos y búsqueda unificada, e integré la verificación de hitos con Cybertesis.",
    technologies: ["Python", "FastAPI", "Next.js"],
    role: "Trabajé en la extracción de datos, la búsqueda y los reportes. Integré componentes del servidor con las vistas del portal.",
    team: "El equipo construyó el sistema académico. Los componentes documentados tienen distintos niveles de integración.",
    contributions: [
      {
        title: "Lectura de documentos",
        detail:
          "Desarrollé reglas para extraer datos de resoluciones, cronogramas y resultados en PDF. Incorporé Tesseract para reconocer texto en páginas escaneadas.",
        evidence: [
          [
            "Parser PDF",
            sgpi + "/commit/6b8dac0e7f36751306dd185341a7e47e491e4ca8",
          ],
          ["OCR", sgpi + "/commit/5ec5c225a66179cdd493d333dd7ed0731135562b"],
        ],
      },
      {
        title: "Fuentes académicas",
        detail:
          "Implementé consultas de perfiles en RENACYT y un conector para buscar tesis y normalizar los nombres de autores en Cybertesis.",
        evidence: [
          [
            "RENACYT",
            sgpi + "/commit/d6e64e05f69519798e237a7aaa1c6f4017fc2caa",
          ],
          [
            "Cybertesis",
            sgpi + "/commit/bb5af0b857cb215d3b30a538a33def4e45056d0d",
          ],
        ],
      },
      {
        title: "Proyectos y alertas",
        detail:
          "Desarrollé un conector para convocatorias y proyectos del VRIP y una tarea de clasificación de alertas. Integré la importación de proyectos y la consulta de tesis para revisar hitos.",
        evidence: [
          [
            "Conector y alertas",
            sgpi + "/commit/4fb300224e1ff8a34c1970e942abaf02581e19ed",
          ],
          [
            "Verificación de hitos",
            sgpi + "/commit/b2ffa361db773c42ce99b3795c40a272b34335df",
          ],
        ],
      },
      {
        title: "Búsqueda y portal",
        detail:
          "Desarrollé el motor de búsqueda global con filtros por fuente y tipo de registro. Integré las vistas de acceso, investigadores y grupos con el backend.",
        evidence: [
          [
            "Motor de búsqueda",
            sgpi + "/commit/246a7a7b25aafc9bc3c688ef44098556d0ffed60",
          ],
          [
            "Integración de vistas",
            sgpi + "/commit/252c00f9672a843228b5155eabd782654bf03746",
          ],
        ],
      },
      {
        title: "Reportes PDF",
        detail:
          "Implementé un generador de informes con estilos institucionales, tablas y numeración de páginas. El componente incluye pruebas de generación.",
        evidence: [
          [
            "Motor de informes",
            sgpi + "/commit/7801ddba58daaaacd29dd817738e0fee06bdc3f6",
          ],
        ],
      },
    ],
    result:
      "En la interfaz de demostración, la consulta «agua» devuelve dos proyectos, una investigadora y una publicación de prueba. El código documenta los demás componentes por separado. Su operación conjunta en producción no está verificada.",
    flow: ["Documentos y registros", "Extracción y validación", "Buscador"],
    image: {
      width: 1440,
      height: 1025,
      alt: "Búsqueda de agua en SGPI con dos proyectos, una investigadora ficticia y un artículo, con filtros de fuente y estado.",
      caption: "Datos de demostración · Registros y fuentes simulados.",
    },
    context:
      "El personal de investigación de la FISI necesita relacionar proyectos con personas, grupos y publicaciones. La búsqueda unificada permite consultar distintos tipos de registro desde la misma pantalla.",
    architecture:
      "El conector de importación extrae entidades de archivos Excel, limpia nombres y contrasta perfiles con RENACYT. Pydantic valida los datos antes de cargarlos en PostgreSQL mediante Supabase. Next.js presenta los resultados de la API de FastAPI.",
    decision:
      "Los conectores separan la lectura de cada fuente de las consultas del portal. Así se puede incorporar una planilla del Vicerrectorado de Investigación y Posgrado (VRIP) sin trasladar sus reglas de formato al buscador.",
    challenge:
      "Las celdas combinadas, los títulos académicos y los saltos de línea dificultan las coincidencias. El importador normaliza esos campos. Para revisar hitos asociados a tesis, el sistema también puede consultar Cybertesis y contrastar la evidencia disponible.",
    sources: [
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
      "Lideré el módulo G6 y trabajé en la trazabilidad de operaciones entre microservicios y en la observabilidad en Azure.",
    technologies: ["React", "NestJS", "Azure"],
    role: "Lideré G6 y coordiné la revisión técnica y documental. Tuve a cargo la carga y exportación masiva (Bulk) y los combos.",
    team: "El equipo desarrolló el panel y los microservicios. La asignación inicial de componentes se amplió con tareas transversales en el hito H6.",
    contributions: [
      {
        title: "Coordinación y revisión",
        detail:
          "Coordiné la trazabilidad de entregas y la revisión transversal de correcciones. Revisé y aprobé la propuesta de un compañero sobre edición de productos y taxonomía.",
        evidence: [
          [
            "Roles y componentes",
            g6 +
              "docs/blob/97999060072f5fe357c54f48d85ef85cac4736ce/EQUIPO_Y_RESPONSABILIDADES.md",
          ],
          [
            "Reparto H6",
            g6 +
              "docs/blob/97999060072f5fe357c54f48d85ef85cac4736ce/hitos/h6/REPARTO_TRABAJO_H6.md",
          ],
          ["Revisión de catálogo", g6 + "frontend/pull/84"],
        ],
      },
      {
        title: "Importaciones e inventario",
        detail:
          "Corregí la confirmación de altas con stock cero entre Bulk e Inventario y adapté las pruebas de integración. En el panel ajusté el tipo de plantilla y la presentación de errores de la API.",
        evidence: [
          ["Bulk e Inventario", backend + "/pull/368"],
          ["Panel de importación", g6 + "frontend/pull/129"],
        ],
      },
      {
        title: "Observabilidad y operación",
        detail:
          "Integré trazas distribuidas, métricas HTTP y alertas. Ajusté el despliegue de imágenes con OpenTelemetry y las comprobaciones de diagnóstico en Azure.",
        evidence: [
          ["Observabilidad", backend + "/pull/345"],
          ["Trazas W3C", backend + "/pull/365"],
          ["Despliegue", backend + "/pull/354"],
          ["Diagnóstico", backend + "/pull/366"],
        ],
      },
      {
        title: "Estabilidad y rendimiento",
        detail:
          "Corregí la retención de transacciones en el servicio de precios y agrupé consultas de precios para calcular recomendaciones de promociones.",
        evidence: [
          ["Conexiones PostgreSQL", backend + "/pull/360"],
          ["Precios por lotes", backend + "/pull/361"],
        ],
      },
      {
        title: "Entrada a los servicios",
        detail:
          "Integré cambios de contratos y resiliencia en el API Gateway y trabajé en el manifiesto y las políticas de Azure API Management.",
        evidence: [
          ["API Gateway", backend + "/pull/291"],
          ["Políticas APIM", backend + "/pull/292"],
        ],
      },
    ],
    result:
      "Los PR de importación del panel y del servidor se integraron. El PR de Bulk e Inventario documenta pruebas con PostgreSQL para la confirmación de altas. La incorporación de políticas de API Management al repositorio no demuestra su despliegue.",
    flow: ["Panel", "API Gateway", "Catálogo e inventario"],
    image: {
      width: 1440,
      height: 1066,
      alt: "Gestión de productos con filtros, exportación y tabla de SKU, preparación y estado de venta.",
      caption: "Catálogo de G6 con datos de demostración oficiales.",
    },
    context:
      "El equipo construyó un panel para quienes administran el catálogo. Taxonomía clasifica los productos y Catálogo gestiona variantes. Precios conserva su historial de cambios, Promociones aplica ofertas y cupones, e Inventario controla las existencias. Combos agrupa productos para su venta.",
    architecture:
      "El API Gateway recibe peticiones HTTP del panel y reúne lecturas de los microservicios. Los contratos OpenAPI describen las operaciones y AsyncAPI documenta los mensajes internos. Azure Service Bus comunica servicios de G6 durante las importaciones. La integración con otros módulos, como Ventas (G5), usa HTTP y la identidad corresponde a G7.",
    decision:
      "Cada fila de una carga masiva se vincula a su código de producto (SKU) y a un identificador de correlación. Así, cuando Inventario confirma el alta, el servicio de carga puede identificar la fila pendiente incluso si los mensajes llegan en otro orden. Un alta con stock positivo requiere además la confirmación del ajuste.",
    challenge:
      "Si una importación falla en otro servicio, el mensaje de error del panel no basta para ubicar la causa. Propagué el contexto de trazas W3C y trabajé en consultas KQL para seguir la misma operación entre servicios.",
    sources: [
      ["Código del servidor", backend],
      ["Arquitectura y contratos", g6 + "docs"],
    ],
  },
];
export const casePath = (project: Project) =>
  "/proyectos/" + project.slug + "/";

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
  role: string;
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
    role: "Implementé la captura por proceso y la presentación de subtítulos en español e inglés.",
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
        "Implementación inicial",
        live + "/commit/f3e88474362a042268488e07fbb05d311fb09b1c",
      ],
      [
        "Procesamiento de voz",
        live + "/blob/cc24d5244770d4e1f02a9377eb9568480b0662fd/worker.py",
      ],
      ["Guía de instalación", live + "#readme"],
      ["Tema claro en revisión", live + "/pull/1"],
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
    role: "Trabajé en la pantalla de llamadas y en la consulta y reproducción de grabaciones.",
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
        "Cambios en llamadas y grabaciones",
        crm + "/commit/750c2e490fc1c8522491aea95116159cf4c3d6a1",
      ],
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
    role: "Contribuí a importar proyectos del VRIP y a verificar hitos de investigación mediante Cybertesis.",
    flow: ["Excel y RENACYT", "Validación", "Buscador"],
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
        "Integración de VRIP y Cybertesis",
        sgpi + "/commit/b2ffa361db773c42ce99b3795c40a272b34335df",
      ],
      [
        "Integración de las vistas",
        sgpi + "/commit/252c00f9672a843228b5155eabd782654bf03746",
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
    role: "Corregí el envío de plantillas y las altas con stock cero. También trabajé en trazas y revisé cambios del catálogo.",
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
      "Para rastrear una operación entre servicios trabajé en la propagación del contexto W3C, métricas HTTP y consultas KQL. La integración continua ejecuta pruebas y los flujos de entrega preparan despliegues en Azure Container Apps. También corregí scripts de verificación operativa y revisé el cambio de edición de productos y taxonomía.",
    sources: [
      ["Código del servidor", backend],
      ["Arquitectura y contratos", g6 + "docs"],
      ["Importación en el panel", g6 + "frontend/pull/129"],
      ["Carga masiva e inventario", backend + "/pull/368"],
      ["Trazas y métricas", backend + "/pull/365"],
      ["Operación en Azure", backend + "/pull/366"],
      ["Revisión del catálogo", g6 + "frontend/pull/84"],
    ],
  },
];
export const casePath = (project: Project) =>
  "/proyectos/" + project.slug + "/";

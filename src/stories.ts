import { projects } from "./content";

export const approach = [
  {
    title: "Cómo pienso",
    question: "¿Qué necesita escuchar la persona?",
    body: "Cuando interpreto una llamada, me interesa recuperar una frase sin perder la siguiente. Si el sistema también transcribe las notificaciones o mi propia voz, me obliga a separar conversaciones mientras traduzco.",
    example:
      "En Live Whisper limité la captura al proceso de la aplicación elegida. Esa decisión empieza por la tarea de quien interpreta y determina qué audio llega al modelo.",
    slug: "live-whisper",
    link: "Ver la captura de audio",
  },
  {
    title: "Cómo trabajo",
    question: "¿Qué pasa si una fila falla?",
    body: "Al diseñar una carga masiva, separo lo que ocurre con el lote de lo que ocurre con cada producto. Si una fila falla, quien administra el catálogo necesita saber qué se guardó y qué queda por corregir.",
    example:
      "En G6 diseñé el modelo de datos, conecté el panel con la API e implementé el reintento selectivo. El sistema conserva las filas correctas y permite recuperar las fallidas.",
    slug: "productos-ofertas",
    link: "Seguir una carga de catálogo",
  },
  {
    title: "Qué construyo",
    question: "¿Cómo convierto datos en una acción?",
    body: "En SGPI encontré documentos en los que el texto era parte de una imagen. Integré Tesseract en el lector de PDF para que las reglas de extracción pudieran trabajar también con páginas escaneadas.",
    example:
      "En Marketing CRM el problema era otro. El agente necesitaba saber a quién llamar y qué había pasado antes. Conecté la selección de la próxima llamada con el flujo de atención y la consulta del historial.",
    slug: "sgpi",
    link: "Explorar el lector de PDF",
  },
];

type Step = [title: string, explanation: string];
export const stories: Record<string, { title: string; steps: Step[] }> = {
  "bi-olist": {
    title: "De las ventas a las entregas",
    steps: [
      [
        "Acotar la consulta",
        "Elige un periodo de compra y un estado de Brasil. Mantén ambos filtros para comparar los indicadores del mismo grupo de pedidos.",
      ],
      [
        "Leer la tendencia",
        "Sigue la línea de ventas mensuales. El importe corresponde a los productos entregados y excluye el flete.",
      ],
      [
        "Contrastar las demoras",
        "Compara los pedidos con demora y el total del mes. Si aumentan ambos, revisa también el porcentaje de entregas a tiempo.",
      ],
      [
        "Consultar el informe",
        "Desde el centro de informes, abre el resumen gerencial R01 en un entorno con Reporting Services configurado.",
      ],
    ],
  },
  "hm-fashion": {
    title: "Buscar prendas similares",
    steps: [
      [
        "Elegir una referencia",
        "Imagina que buscas alternativas a una camisa de lino. Selecciona la prenda de partida en el módulo de similitud.",
      ],
      [
        "Representar el texto",
        "SBERT transforma la descripción de la camisa en un vector que recoge el significado del texto.",
      ],
      [
        "Ordenar las alternativas",
        "El módulo compara la representación con las del catálogo y recupera los cinco artículos más cercanos.",
      ],
      [
        "Revisar las fichas",
        "Compara las fotos y las descripciones con la camisa original. Dos textos similares pueden corresponder a prendas de cortes distintos.",
      ],
    ],
  },
  "live-whisper": {
    title: "Del audio a los subtítulos",
    steps: [
      [
        "Aislar la llamada",
        "La biblioteca nativa aísla el audio del proceso elegido. El micrófono y los sonidos de otras aplicaciones quedan fuera.",
      ],
      [
        "Preparar la señal",
        "Python convierte la señal a mono a 16 kHz y agrupa la voz. Los filtros reducen el ruido antes de detectar cada fragmento.",
      ],
      [
        "Reconocer la voz",
        "Whisper transcribe cada fragmento de voz en el equipo local. El procesamiento se ejecuta por separado de la interfaz.",
      ],
      [
        "Actualizar el subtítulo",
        "La interfaz actualiza el segmento hasta recibir el texto final. El historial permite recuperar la frase anterior.",
      ],
    ],
  },
  "marketing-crm": {
    title: "La siguiente llamada",
    steps: [
      [
        "Revisar la cola",
        "La campaña reúne los contactos pendientes. El agente puede consultar cuántos esperan atención.",
      ],
      [
        "Tomar un contacto",
        "Al elegir la siguiente llamada, el agente obtiene el contacto y el guion de la campaña.",
      ],
      [
        "Recuperar el contexto",
        "El historial permite revisar conversaciones anteriores. En este ejemplo, el contacto pidió retomar la llamada por la tarde.",
      ],
      [
        "Registrar el resultado",
        "El agente registra cómo terminó la llamada. La siguiente consulta del historial puede recuperar ese resultado.",
      ],
    ],
  },
  sgpi: {
    title: "Cuando el PDF es una imagen",
    steps: [
      [
        "Abrir el documento",
        "Una convocatoria de ejemplo contiene una fecha de inscripción dentro de una página escaneada.",
      ],
      [
        "Identificar el escaneo",
        "La página muestra letras, pero el lector de PDF no encuentra una capa de texto que pueda seleccionar.",
      ],
      [
        "Reconocer caracteres",
        "Tesseract convierte la imagen en texto. La palabra «Inscripción» y la fecha vuelven a estar disponibles para el lector.",
      ],
      [
        "Extraer el dato",
        "Las reglas del lector relacionan la fecha con su etiqueta. El cronograma ya tiene un dato que se puede consultar.",
      ],
    ],
  },
  "productos-ofertas": {
    title: "Recuperar una carga parcial",
    steps: [
      [
        "Identificar cada fila",
        "El panel envía un lote de productos. Cada fila se asocia con su código y un identificador para seguir la operación.",
      ],
      [
        "Localizar el error",
        "En este ejemplo, una fila falla durante el procesamiento. Las demás reciben sus propias confirmaciones.",
      ],
      [
        "Conservar lo procesado",
        "El estado del lote permite separar las filas completadas de la que sigue pendiente de recuperación.",
      ],
      [
        "Reintentar solo lo necesario",
        "La reanudación selectiva vuelve a procesar la fila fallida. Las otras dos conservan sus resultados.",
      ],
    ],
  },
};
export const bySlug = (slug: string) => {
  const item = projects.find((p) => p.slug === slug);
  if (!item) throw new Error("Proyecto desconocido " + slug);
  return item;
};

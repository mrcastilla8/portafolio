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
    title: "Del archivo de pedidos al informe",
    steps: [
      [
        "Extraer y registrar el lote",
        "El paquete maestro de SSIS coordina los nueve CSV. En el ejemplo llegan dos pedidos y tres líneas de producto. Las filas entran primero en staging. El identificador de lote permite rastrear la fuente y los rechazos.",
      ],
      [
        "Separar pedidos y artículos",
        "La transformación valida las claves y carga el Data Mart. El pedido A tiene dos artículos de R$ 80 y R$ 40. Su entrega se registra una vez en FactPedidos y sus dos precios se conservan en FactDetallePedido.",
      ],
      [
        "Calcular el ticket en DAX",
        "El pedido B está cancelado. El modelo tabular conserva solo los artículos entregados y suma R$ 120. DISTINCTCOUNT cuenta una vez el pedido A. DIVIDE calcula R$ 120 por pedido. Dividir por líneas daría R$ 60 por artículo.",
      ],
      [
        "Contrastar las dos salidas",
        "Power BI muestra la medida calculada en SSAS. El informe R01 reproduce el agregado con SQL sobre el mismo periodo y región. Ambos deben devolver R$ 120. Si falla la carga, R10 permite revisar lotes y rechazos.",
      ],
    ],
  },
  "hm-fashion": {
    title: "De la cesta a una regla de compra",
    steps: [
      [
        "Agrupar por cliente y día",
        "Cada cesta reúne categorías únicas de una persona en un día. Dos camisetas en la misma compra cuentan una vez. En este ejemplo hay diez cestas, cuatro con camiseta y cinco con pantalón.",
      ],
      [
        "Encontrar coincidencias",
        "Buscamos la regla camiseta → pantalón. Tres de las diez cestas contienen ambas categorías. Ese 30 % es el soporte. Apriori y FP-Growth identifican conjuntos frecuentes antes de que el usuario abra la aplicación.",
      ],
      [
        "Cambiar el denominador",
        "Ahora miramos solo las cuatro cestas con camiseta. Tres incluyen pantalón, así que la confianza es del 75 %. En el conjunto completo, el pantalón aparece en el 50 %. Al dividir 75 % entre 50 % obtenemos un lift de 1,5.",
      ],
      [
        "Comparar reglas en la interfaz",
        "La API filtra reglas precalculadas según las categorías elegidas. Invertir la dirección conserva el soporte, pero cambia la confianza. De las cinco cestas con pantalón, tres tienen camiseta. La confianza baja al 60 %.",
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

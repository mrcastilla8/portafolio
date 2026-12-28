import {
  Filter,
  ChartLine,
  ChartColumn,
  FileChartColumn,
  Shirt,
  TextSearch,
  ListOrdered,
  LayoutGrid,
  PhoneCall,
  History,
  ListChecks,
  CircleCheck,
  ScanText,
  FileText,
  AlertCircle,
  RotateCw,
  Rows3,
} from "lucide-react";

function Calls({ step }: { step: number }) {
  const Icon = [ListChecks, PhoneCall, History, CircleCheck][step];
  return (
    <>
      <div className="art-caption">
        <Icon />{" "}
        {
          [
            "Cola de llamadas",
            "Contacto asignado",
            "Historial",
            "Resultado de llamada",
          ][step]
        }
      </div>
      <div className="call-sheet">
        {["Contacto A", "Contacto B", "Contacto C"].map((name, i) => (
          <div
            className="call-line"
            key={name}
            data-selected={i === 0 && step > 0}
          >
            <b>{name.at(-1)}</b>
            <span>{name}</span>
            <em>
              {i === 0
                ? ["En espera", "En atención", "En atención", "Registrado"][
                    step
                  ]
                : "En espera"}
            </em>
          </div>
        ))}
      </div>
      <div key={step} className="art-note">
        {
          [
            "Tres contactos en espera",
            "Guion de seguimiento disponible",
            "Nota anterior · Volver a llamar por la tarde",
            "Historial · Seguimiento registrado",
          ][step]
        }
      </div>
    </>
  );
}
function Scan({ step }: { step: number }) {
  return (
    <>
      <div className="art-caption">
        <ScanText />{" "}
        {
          [
            "PDF escaneado",
            "Imagen sin texto",
            "Reconocimiento óptico",
            "Campo extraído",
          ][step]
        }
      </div>
      <div className="paper" data-scan={step}>
        <FileText />
        <b>Convocatoria</b>
        <i />
        <i />
        <span>
          Inscripción · <strong>12 de mayo</strong>
        </span>
        <i />
        <i />
      </div>
      <div key={step} className="art-note">
        {
          [
            "Página de ejemplo",
            "Texto seleccionable no disponible",
            "Tesseract · Inscripción · 12 de mayo",
            "Fecha de inscripción → 12 de mayo",
          ][step]
        }
      </div>
    </>
  );
}
function ImportRows({ step }: { step: number }) {
  return (
    <>
      <div className="art-caption">
        <Rows3 /> Lote de catálogo
      </div>
      <div className="batch">
        {["A-101", "A-102", "A-103"].map((sku, i) => {
          const failed = i === 1 && step > 0;
          const Icon = !step
            ? Rows3
            : !failed
              ? CircleCheck
              : step === 3
                ? RotateCw
                : AlertCircle;
          return (
            <div
              key={sku}
              className="batch-line"
              data-failed={failed}
              data-dim={step > 1 && !failed}
            >
              <span>{sku}</span>
              <span>
                <Icon />
                {!step
                  ? "Pendiente"
                  : !failed
                    ? "Procesada"
                    : step === 3
                      ? "Reintento"
                      : "Error"}
              </span>
            </div>
          );
        })}
      </div>
      <div key={step} className="art-note">
        {
          [
            "Una referencia por producto",
            "Error localizado en A-102",
            "Dos filas conservadas",
            "Solo A-102 vuelve al proceso",
          ][step]
        }
      </div>
    </>
  );
}
const visualSteps = {
  "bi-olist": [Filter, ChartLine, ChartColumn, FileChartColumn],
  "hm-fashion": [Shirt, TextSearch, ListOrdered, LayoutGrid],
};
export function StoryArt({ slug, step }: { slug: string; step: number }) {
  const icons =
    slug === "bi-olist" || slug === "hm-fashion" ? visualSteps[slug] : null;
  const Icon = icons?.[step];
  return (
    <div className="story-art" aria-hidden="true" data-step={step}>
      {Icon && icons ? (
        <>
          <div className="data-flow">
            {icons.map((Symbol, i) => (
              <Symbol
                key={i}
                size={32}
                color={i === step ? "var(--yellow)" : "currentColor"}
              />
            ))}
          </div>
          <Icon size="48%" strokeWidth={1} style={{ alignSelf: "center" }} />
        </>
      ) : slug === "marketing-crm" ? (
        <Calls step={step} />
      ) : slug === "sgpi" ? (
        <Scan step={step} />
      ) : (
        <ImportRows step={step} />
      )}
      <div className="art-ticks">
        {[0, 1, 2, 3].map((i) => (
          <i key={i} data-lit={i <= step} />
        ))}
      </div>
    </div>
  );
}

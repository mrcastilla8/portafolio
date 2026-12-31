import Approach from "./Approach";
import Progress from "./Progress";
import { Scene } from "./Scene";
import { useEditorialEntrances } from "./useEditorialEntrances";
import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  ArrowUp,
  Sun,
  Moon,
  Menu,
  X,
  Mail,
  Download,
  Copy,
  Check,
} from "lucide-react";
import { About, WhatsApp } from "./About";
import HeroPendant from "./HeroPendant";
import { Projects, Study } from "./Projects";
import { type Project, profile, projects } from "./content";

function DownloadCV() {
  return (
    <a className="cv-download" href="/CV_Marco_Castilla_2027.pdf" download>
      <Download aria-hidden="true" />
      Descargar CV (PDF)
    </a>
  );
}

function CopyEmail() {
  const [state, setState] = useState("idle");
  const timer = useRef<number>(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    clearTimeout(timer.current);
    setState("pending");
    try {
      await navigator.clipboard.writeText(profile.email);
      setState("done");
      timer.current = window.setTimeout(() => setState("idle"), 2400);
    } catch {
      setState("failed");
    }
  }
  return (
    <div className="copy">
      <button disabled={state === "pending"} onClick={copy}>
        {state === "done" ? (
          <>
            <Check className="confirmed" aria-hidden />
            ¡Copiado!
            <i aria-hidden />
          </>
        ) : (
          <>
            <Copy aria-hidden />
            {state === "pending" ? "Copiando…" : "Copiar correo"}
          </>
        )}
      </button>
      <div role="status">
        {state === "done" ? (
          "¡Copiado!"
        ) : state === "failed" ? (
          <>
            Copia manualmente{" "}
            <input
              aria-label="Correo"
              readOnly
              value={profile.email}
              onFocus={(e) => e.target.select()}
            />
          </>
        ) : null}
      </div>
    </div>
  );
}
function Header({ home }: { home: string }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const query = matchMedia("(max-width: 900px)");
    function sync() {
      setCompact(query.matches);
      setOpen(false);
    }
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  function change(event: React.MouseEvent<HTMLButtonElement>) {
    const el = document.documentElement;
    const next = el.dataset.tema === "oscuro" ? "claro" : "oscuro";
    function update() {
      el.dataset.tema = next;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    el.style.setProperty(
      "--origin-theme",
      rect.left + rect.width / 2 + "px " + (rect.top + rect.height / 2) + "px",
    );
    if (
      document.startViewTransition &&
      CSS.supports("selector(:active-view-transition-type(tema))") &&
      matchMedia("(prefers-reduced-motion: no-preference)").matches
    ) {
      document.startViewTransition({ update, types: ["tema"] });
    } else {
      update();
    }
    try {
      localStorage.setItem("tema", next);
    } catch {
      try {
        sessionStorage.setItem("tema", next);
      } catch {
        /* Con ambos almacenes bloqueados se conserva el tema del documento. */
      }
      return;
    }
    try {
      sessionStorage.removeItem("tema");
    } catch {
      /* La preferencia ya está guardada en el almacenamiento local. */
    }
  }
  return (
    <header
      onKeyDown={(e) => {
        if (open && e.key === "Escape") {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <div
        className="wrap bar"
        onClick={(e) => {
          if ((e.target as Element).closest("a")) setOpen(false);
        }}
      >
        <a className="brand" href={home + "#inicio"}>
          <b>MC.</b> Marco Castilla
        </a>
        <button className="theme" onClick={change}>
          <span className="day">
            <Moon />
            Usar tema oscuro
          </span>
          <span className="night">
            <Sun />
            Usar tema claro
          </span>
        </button>
        <button
          className="menu"
          ref={toggle}
          aria-label="Menú"
          aria-expanded={open}
          aria-controls="nav"
          onClick={() => setOpen((visible) => !visible)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav id="nav" inert={compact && !open} className={open ? "open" : ""}>
          <a href={home + "#proyectos"}>Proyectos</a>
          <a href={home + "#enfoque"}>Enfoque</a>
          <a href={home + "#sobre-mi"}>Sobre mí</a>
          <a href={home + "#contacto"}>Contacto</a>
        </nav>
        <a className="btn talk" href={"mailto:" + profile.email}>
          Hablemos <ArrowUpRight />
        </a>
      </div>
      <Progress />
    </header>
  );
}
export default function App({ project }: { project?: Project }) {
  useEditorialEntrances(project?.slug);
  useEffect(() => {
    // Las escenas anteriores pueden cambiar de altura al hidratar el documento.
    const hash = location.hash;
    const nav = performance.getEntriesByType("navigation")[0] as
      PerformanceNavigationTiming | undefined;
    if (!hash || nav?.type === "back_forward") return;
    let cancelled = false,
      frame = 0;
    const stop = () => {
      cancelled = true;
    };
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", stop, { passive: true });
    window.addEventListener("keydown", stop);
    document.fonts.ready.then(() => {
      if (cancelled) return;
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          if (!cancelled && hash === location.hash)
            document
              .getElementById(hash.slice(1))
              ?.scrollIntoView({ behavior: "instant", block: "start" });
        });
      });
    });
    return () => {
      stop();
      cancelAnimationFrame(frame);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("keydown", stop);
    };
  }, []);
  return (
    <>
      <a className="skip" href="#contenido">
        Saltar al contenido
      </a>
      <Header home={project ? "/" : ""} />
      <main tabIndex={-1} id="contenido" className="wrap">
        {project ? (
          <Study project={project} />
        ) : (
          <>
            <Scene>
              <section className="hero">
                <div>
                  <small>Hola, soy Marco Castilla</small>
                  <h1>
                    <span>Desarrollo</span>
                    <span><u>software</u> y</span>
                    <span><em>soluciones de datos</em></span>
                  </h1>
                  <p>
                    Estudio <strong>Ingeniería de Software en la UNMSM</strong> y
                    busco prácticas preprofesionales en desarrollo web, IA aplicada,
                    inteligencia de negocios o análisis de datos.
                  </p>
                  <p>
                    He liderado proyectos en estas áreas, con aportes en interfaces,
                    integraciones y modelos de datos.
                  </p>
                  <div className="actions">
                    <a className="btn" href="#proyectos">
                      Explorar proyectos <ArrowDown />
                    </a>
                    <DownloadCV />
                  </div>
                </div>
                <HeroPendant />
              </section>
            </Scene>
            <Scene steps={projects.length}>
              <Projects />
            </Scene>
            <Approach />
            <Scene>
              <About />
            </Scene>
            <Scene>
              <section tabIndex={-1} id="contacto">
                <small>Contacto</small>
                <h2 data-entrance="title">Hablemos</h2>
                <div className="actions" data-entrance="actions">
                  <a className="btn" href={"mailto:" + profile.email}>
                    {profile.email}
                    <Mail />
                  </a>
                  <CopyEmail />
                  <WhatsApp />
                  <DownloadCV />
                  <a href={profile.github}>
                    GitHub <ArrowUpRight />
                  </a>
                  <a href={profile.linkedin}>
                    LinkedIn <ArrowUpRight />
                  </a>
                </div>
              </section>
            </Scene>
          </>
        )}
      </main>
      <footer className="wrap">
        © 2026 Marco Castilla
        <a href="#inicio">
          Volver arriba <ArrowUp />
        </a>
      </footer>
    </>
  );
}

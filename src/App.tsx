import { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  ArrowUp,
  Sun,
  Moon,
  Menu,
  X,
  Mail,
} from "lucide-react";
import Signal from "./Signal";
import { projects, profile } from "./content";

function Header() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  function change() {
    const el = document.documentElement;
    el.dataset.tema = el.dataset.tema === "oscuro" ? "claro" : "oscuro";
    try {
      localStorage.setItem("tema", el.dataset.tema);
    } catch {
      /* El tema sigue activo en la página */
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
        <a className="brand" href="#inicio">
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
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav id="nav" className={open ? "open" : ""}>
          <a href="#proyectos">Proyectos</a>
          <a href="#enfoque">Enfoque</a>
          <a href="#contacto">Contacto</a>
        </nav>
        <a className="btn talk" href={"mailto:" + profile.email}>
          Hablemos <ArrowUpRight />
        </a>
      </div>
    </header>
  );
}
export default function App() {
  return (
    <>
      <a className="skip" href="#contenido">
        Saltar al contenido
      </a>
      <Header />
      <main tabIndex={-1} id="contenido" className="wrap">
        <section className="hero">
          <div>
            <small>Hola, soy Marco Castilla</small>
            <h1>
              Construyo
              <br />
              software que
              <br />
              <u>resuelve</u>
              <br />
              <em>problemas reales.</em>
            </h1>
            <p>
              Soy estudiante de{" "}
              <strong>Ingeniería de Software en la UNMSM</strong>. Desarrollo
              aplicaciones web y sistemas que combinan datos e inteligencia
              artificial.
            </p>
            <div className="actions">
              <a className="btn" href="#proyectos">
                Explorar proyectos <ArrowDown />
              </a>
              <a className="btn outline" href="#contacto">
                Contactar <Mail />
              </a>
            </div>
          </div>
          <Signal />
        </section>
        <section tabIndex={-1} id="proyectos">
          <small>Trabajo seleccionado</small>
          <h2>Proyectos destacados</h2>
          {projects.map(({ name, repo, summary, stack }) => (
            <a className="row" key={repo} href={profile.github + "/" + repo}>
              <div>
                <h3>{name}</h3>
                <code>{stack}</code>
              </div>
              <p>{summary}</p>
              <span>
                Código <ArrowUpRight />
              </span>
            </a>
          ))}
        </section>
        <section tabIndex={-1} id="enfoque">
          <small>Mi enfoque</small>
          <h2>Cómo trabajo</h2>
          <p>
            Empiezo por lo que necesita hacer una persona. Para interpretar una
            llamada, por ejemplo, necesito escuchar solo esa conversación. En
            Live Whisper trabajé en un flujo que aísla el audio de una
            aplicación y lo transcribe en el propio equipo.
          </p>
        </section>
        <section tabIndex={-1} id="contacto">
          <small>Contacto</small>
          <h2>Hablemos</h2>
          <div className="actions">
            <a className="btn" href={"mailto:" + profile.email}>
              {profile.email}
              <Mail />
            </a>
            <a href={profile.github}>
              GitHub <ArrowUpRight />
            </a>
            <a href={profile.linkedin}>
              LinkedIn <ArrowUpRight />
            </a>
          </div>
        </section>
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

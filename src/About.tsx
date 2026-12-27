import { useEffect, useRef } from "react";

export function About() {
  const portrait = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const image = portrait.current;
    if (!image || !window.IntersectionObserver ||
        matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const depth = new Image();
    depth.src = "/marco-profundidad.webp";
    let active = true;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.35) return;
      observer.disconnect();
      image.parentElement?.classList.add("illuminated");
    }, { threshold: 0.35 });

    Promise.all([image.decode(), depth.decode()])
      .then(() => { if (active) observer.observe(image); })
      .catch(() => {}); // Sin mapa se conserva el retrato estático.

    return () => {
      active = false;
      observer.disconnect();
    };
  }, []);

  return (
    <section id="sobre-mi" tabIndex={-1} aria-labelledby="nombre">
      <picture>
        <img
          ref={portrait}
          loading="lazy"
          decoding="async"
          width="640"
          height="1138"
          src="/marco-castilla.webp"
          alt="Retrato de Marco Castilla"
        />
      </picture>
      <div>
        <small>Sobre mí · Lima, Perú</small>
        <h2 id="nombre">
          Marco Renato <em>Castilla Huanca</em>
        </h2>
        <p>
          Busco prácticas preprofesionales en desarrollo de software. Trabajo
          con <strong>Python y TypeScript</strong> y me interesa aplicar la
          inteligencia artificial a tareas cotidianas, como transcribir una
          llamada o extraer datos de documentos escaneados.
        </p>
        <p>
          Soy de la base 23 de Ingeniería de Software de la Universidad Nacional
          Mayor de San Marcos (UNMSM). Curso el octavo ciclo, pertenezco al{" "}
          <strong>quinto superior</strong> y mi rendimiento académico me
          permitió obtener la <strong>Beca Permanencia del Pronabec</strong>.
        </p>
        <p>
          Trabajé como intérprete de español e inglés en atención médica y
          servicio al cliente. Aprendí a escuchar con precisión, aclarar
          términos técnicos y cuidar la confidencialidad de cada conversación.
          Tengo inglés C1 certificado por el ICPNA.
        </p>
        <p className="interests">
          En mi tiempo libre veo películas, escucho música y sigo a
          ThePrimeagen, Theo (t3.gg) y Dot CSV en YouTube.
        </p>
      </div>
    </section>
  );
}

export function WhatsApp() {
  return (
    <a
      className="btn outline whatsapp"
      href="https://wa.me/51931497525"
      rel="noreferrer"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        width="22"
        height="22"
        fill="currentColor"
      >
        <path
          fillRule="evenodd"
          d="M12 1.4a10.45 10.45 0 0 0-9.08 15.64L1.4 22.6l5.69-1.49A10.45 10.45 0 1 0 12 1.4Zm0 1.8a8.65 8.65 0 1 1-4.1 16.27l-.56-.31-3.41.9.91-3.32-.35-.6A8.65 8.65 0 0 1 12 3.2Z"
        />
        <path d="M8.2 6.85c-.4 0-.68.12-.99.45-.48.52-1.04 1.27-1.04 2.5 0 1.33.95 2.88 2.36 4.45 1.62 1.8 3.75 2.99 5.77 3.43 1.18.26 2.59-.29 3.13-1.16.26-.44.4-1.49.23-1.63l-2.86-1.45c-.3-.13-.47-.09-.64.15l-1.11 1.32c-.17.18-.35.2-.65.05a8.4 8.4 0 0 1-3.54-3.12c-.17-.28-.11-.43.09-.65l.82-1c.15-.22.13-.42.04-.65l-1-2.4c-.16-.34-.36-.29-.61-.29Z" />
      </svg>{" "}
      WhatsApp
    </a>
  );
}

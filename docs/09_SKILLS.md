# 09 — Skills de Codex: instalación y orden de uso

## Reglas
Skills externas = instrucciones auxiliares, **no dependencias de la app**, ni sustitutos de `AGENTS.md`. Revisar su `SKILL.md`, licencia y cualquier script descargado antes de instalar/ejecutar. Si no se pueden instalar, implementar los criterios de `docs/` igualmente. **No instalar todas las skills de 3D en la fase 1**.

## Instalación propuesta — ejecutar en la carpeta local de trabajo con Codex

```bash
# Prioritaria por petición explícita del propietario
npx skills add alper-dev/build-for-good-ux-skill

# Diseño, coherencia y revisión
npx skills add https://github.com/nextlevelbuilder/ui-ux-pro-max-skill --skill ui-ux-pro-max
npx skills add https://github.com/pbakaus/impeccable --skill impeccable
# animate está integrado en impeccable (reference/animate.md)
npx skills add https://github.com/vercel-labs/agent-skills --skill web-design-guidelines

# NO instalar por ahora. Solo si se aprueba un experimento 3D posterior:
# npx skills add https://github.com/cloudai-x/threejs-skills --skill threejs-react-three-fiber
```

**Nota de stack:** la skill Three.js/R3F da orientación, pero no sustituye al motor `three`. Para un futuro experimento aprobado se utilizará `three` con `@react-three/fiber` y, si hace falta, `@react-three/drei`. No instalar dependencias 3D en la fase inicial.

**Secuencia:** UI/UX Pro Max para enfoque de interfaz → Impeccable para la composición y acabado → Build For Good UX para todas las interacciones/estados → Animate para movimiento expresivo coherente → Web Design Guidelines para revisión de accesibilidad y convenciones → React/performance y pruebas automatizadas.

El comando `npx skills` puede consultar el catálogo, descargar y ofrecer instalación para el agente; confirmar opciones de instalación y no incluir por accidente contenido ejecutable desconocido en commits. Si ya hay versiones instaladas, no duplicar. No confundir skills.sh con paquetes npm que deben incluirse en runtime.

## Reglas de precedencia
1. Requisitos recientes del propietario y `AGENTS.md`.
2. Esta especificación UX/visual de proyecto.
3. Skills de accesibilidad/performance y buenas prácticas de React.
4. Patrones estéticos de skills generalistas.

Por tanto, ninguna skill puede reintroducir KPIs en portada, convertir el amarillo en color dominante, cargar 3D ornamental ni exigir rehacer el diseño en una plantilla genérica.

## Fuentes
- https://github.com/alper-dev/build-for-good-ux-skill
- https://skills.sh/nextlevelbuilder/ui-ux-pro-max-skill/ui-ux-pro-max
- https://skills.sh/pbakaus/impeccable/impeccable
- https://github.com/pbakaus/impeccable/blob/ac0f0b594bf1e2a704d8629cfa7b3e4f0b347f9f/.agents/skills/impeccable/reference/animate.md
- https://skills.sh/vercel-labs/agent-skills/web-design-guidelines
- https://skills.sh/cloudai-x/threejs-skills/threejs-react-three-fiber

## Revisiones locales utilizadas en fase 3

El instalador de Codex instaló estas rutas por revisión en el directorio personal `~/.codex/skills`. No se ejecutaron instaladores, hooks ni herramientas de terceros incluidas en las skills. Para reproducir, usar `install-skill-from-github.py --repo propietario/repositorio --ref SHA --path ruta` con el instalador de Codex. Para la ruta raíz añadir `--name build-for-good-ux`.

| Fuente | Revisión | Ruta | Licencia declarada |
| --- | --- | --- | --- |
| alper-dev/build-for-good-ux-skill | bccebf181a95770b2c3810440056d621952c118a | . | Apache 2.0 |
| nextlevelbuilder/ui-ux-pro-max-skill | 1752d28c14474ef8e2240e8732898e0fe8de7c71 | .claude/skills/ui-ux-pro-max | MIT |
| pbakaus/impeccable | ac0f0b594bf1e2a704d8629cfa7b3e4f0b347f9f | .agents/skills/impeccable | Apache 2.0 y avisos de terceros |
| vercel-labs/agent-skills | 18e8440f8e9eebe072fe1617bf19af957e942a97 | skills/web-design-guidelines | MIT según README |

Web Design Guidelines 1.1.0 incluye su referencia local. Se comprobó su SHA-256 contra SKILL.md. La capacidad animate está en la guía de Impeccable. Las instrucciones del repositorio y el alcance acordado prevalecen.

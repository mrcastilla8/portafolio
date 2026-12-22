# 08 — Git, Cloudflare y entrega controlada

## Estado inicial remoto
Consulta real del repositorio `mrcastilla8/portafolio`: **vacío**, metadata informó `default_branch: main`, la ruta `/contents` respondió «repository is empty» y la búsqueda de `master` no encontró ramas. El deseo del propietario es inequívoco: principal `master`.

## Bootstrap recomendado si el directorio NO es aún un repositorio Git
```bash
git init -b master
git remote add origin https://github.com/mrcastilla8/portafolio.git
git status
# Revisar que los archivos del kit no contengan secretos ni temporales.
git add AGENTS.md README.md PROMPT_INICIAL_CODEX.md PROMPT_SEGUIMIENTO_CODEX.md docs datos referencias .gitignore
git commit -m "docs: establecer especificación y normas del portafolio"
git push -u origin master
# Después del push y con permisos:
gh repo edit mrcastilla8/portafolio --default-branch master
# Verificar el cambio:
gh api repos/mrcastilla8/portafolio --jq .default_branch
```
Si ya existe `.git`, **no ejecutar `git init` a ciegas**: inspeccionar remotos, referencias e historial. Nunca usar `-f`, no borrar `main` sin revisión. Si falla `gh repo edit`, dejar `master` publicado y guiar al propietario a Settings → General → Default branch según interfaz actual; no asumir que GitHub cambió.

## Primer PR tras bootstrap
```bash
git switch master
git pull --ff-only origin master
git switch -c feat/base-visual-portafolio
# implementar, validar, commit y push...
gh pr create --draft --base master --head feat/base-visual-portafolio --title "feat: implementar estructura y diseño base del portafolio" --body-file docs/PLANTILLA_PR.md
```
La plantilla deberá rellenarse con resultados reales, no enviar placeholders. Crear PR Draft únicamente tras subir cambios y confirmar que `master` existe en remoto.

## Reglas de ramas, commits y PR
- Prefijos de commit estándares en inglés (`feat`, `fix`, `docs`, `test`, `refactor`, `perf`, `chore`); **texto del mensaje, descripción del PR, issues y comentarios de ingeniería en español**.
- PRs hacia `master`; cuerpo: Resumen, Motivación, Cambios, Pruebas verificadas (con salidas), Evidencias visuales, Riesgos/limitaciones, Revisión requerida.
- Sin merge, auto-merge, despliegue público, cambio de DNS, configuración de secretos ni activación de CI/CD de producción sin autorización humana explícita.
- Escrituras GitHub mediante CLI `git`/`gh`, nunca a través del conector GitHub.

## Cloudflare (preparación, no ejecución)
- Para sitio nuevo, producto recomendado por Cloudflare: **Workers + Workers Static Assets**; la app React/Vite puede compilarse a estáticos.
- Revisar documentación actual y elegir CLI `cf` para proyecto nuevo si está disponible; si el repositorio ya incorpora Wrangler, usar Wrangler coherentemente en lugar de mezclar.
- Preparar: build `dist`, fallback de rutas según arquitectura, redirects, headers, cache, HTML 404, canonical, `robots.txt`, `sitemap.xml`, previews de PR si es posible y entorno producción con autorización.
- Dominio personalizado **sin definir**; no asignar `portafolio.antiglitch.dev` ni comprar dominios sin confirmar propiedad, DNS y permiso del titular.
- Publicación y DNS son una fase distinta de integración. Confirmar destino y seguridad antes de desplegar.

## Checklist de entrega final
- [ ] Default branch remoto `master` verificado
- [ ] PR Draft contra `master` y CI PASS
- [ ] Tema claro/oscuro sin flash y con contraste AA
- [ ] Hero sin KPIs, terracota visible, amarillo discreto
- [ ] Secciones y rutas responden con teclado y tacto
- [ ] Enlaces verificables, atribuciones honestas, CV solo si real
- [ ] Sin WebGL la web sigue completa
- [ ] Capturas desktop y móvil de ambos temas
- [ ] Auditoría SEO, accesibilidad, responsive y desempeño (sin métricas inventadas)
- [ ] Sin secretos ni datos personales de terceros en assets
- [ ] Publicación de producción solo tras autorización

Documentación Cloudflare: https://developers.cloudflare.com/workers/static-assets/ y https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/

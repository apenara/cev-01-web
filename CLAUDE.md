# La web de codigoenvivo.app

Esta es la web de la propia marca Código en Vivo, así que **tiene que verse exactamente como dice el brand book**.

## Marca (léelo antes de diseñar o escribir cualquier pantalla)
- `docs/marca/MARCA.md` — brand book: voz y tono, uso de cada color, tipografías, logo, personajes y pantallas.
- `docs/marca/tokens.css` — variables CSS listas para usar (`var(--coral)`, `var(--surface)`, `var(--radius-lg)`, clases `.t-display-xl`, `.t-body`…). Tema oscuro por defecto; `class="claro"` para el claro.
- `docs/marca/tokens.json` — la fuente de los tokens. Si cambia, regenera `tokens.css`; no inventes colores ni tamaños fuera de aquí.
- `docs/marca/logo.svg` — logo (burbuja coral con `</>` y punto rojo). No cambiarle color, no girarlo, mínimo 24 px.

Reglas rápidas: sol (amarillo) solo para votaciones y cuentas regresivas; rojo en-vivo solo para el indicador EN VIVO; texto sobre coral/turquesa/sol en `on-color`, nunca blanco; sin degradados ni sombras duras; títulos en oración.

## Directo
Se construye en vivo: textos en español neutro, tuteo, sin jerga. Nunca muestres claves ni `.env` en pantalla.
Decisiones previas del PRD: `~/codigoenvivo/semilla-prd-web.md`.

## Estado del proyecto
Ya hay PRD y metodología: lee `docs/PRD.md`, `docs/METODOLOGIA.md`, `DIARIO.md` y los issues de `apenara/cev-01-web` (5 funciones, 0 de 5 al 10 dic 2026). Al abrir esta carpeta corre `/directo`: toca el **flujo de construcción**. Votos en Upstash Redis (pendiente de configurar fuera de cámara); proyecto de Vercel aún sin conectar (nombre previsto `cev-01-web`).

## Historia: cómo arrancó (ya hecho)
Este es el **primer proyecto del canal**: la web de Código en Vivo + el sistema de votación multicanal (web y YouTube).

Estado (9 dic 2026): todavía no hay `docs/PRD.md`, ni commits, ni repo en GitHub. Solo existen la marca (`docs/marca/`) y la portada "Próximamente" (`index.html`).

Conexiones comprobadas (9 dic 2026): GitHub (`gh`, cuenta `apenara`, puede crear repos e issues) y Vercel (CLI y conexión directa, plan Hobby). En vivo, no consultes los datos de la cuenta de Vercel: la respuesta muestra el email.

Vista previa prevista: local en `http://localhost:3000` (ventana de Chrome capturada por OBS) mientras se construye; enlaces de Vercel por cada push; el viernes, publicar en codigoenvivo.app. Dónde se guardan los votos se decide en la arquitectura del lunes. Probado: `python3 -m http.server 3000 --bind 127.0.0.1` en segundo plano funciona (sin recarga automática, hay que pulsar Cmd+R); `npx live-server` quedó bloqueado por permisos.

El primer directo siguió el **flujo del lunes**:
1. Escena "primera persona": Alfo presenta la app y el problema en una frase.
2. Escena "Panel de desarrollo": lluvia de ideas con `app-blueprint`, partiendo de la semilla → `docs/PRD.md` (máx. 5 funciones).
3. Metodología y esqueleto con `project-skeleton` (fases 3–7) → `docs/METODOLOGIA.md`, repo público en GitHub, un issue por función, esqueleto visible en la vista previa.
4. Cierre: PRD + issues "0 de N", "La apuesta del chat" y la primera entrada de `DIARIO.md`.
5. El repo se llama **`cev-01-web`** (regla en `~/codigoenvivo/regla-nombres-repos.md`; la carpeta sigue siendo esta, `~/codigoenvivo/web`). Al crearlo, pon en `~/codigoenvivo/overlay/config.json` `repo: "apenara/cev-01-web"` y `repoDir: "/Users/apenara/codigoenvivo/web"` (`appSemana` ya está puesto).


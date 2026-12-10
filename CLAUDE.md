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
Lee `docs/PRD.md`, `docs/METODOLOGIA.md`, `DIARIO.md` y los issues de `apenara/cev-01-web`. Al 10 dic 2026: **3 de 5** (#2, #3 y #4 cerradas; #1 solo espera el logo definitivo; #5, votos de YouTube, pendiente). Al abrir esta carpeta corre `/directo`: toca el **flujo de construcción**.

- **Publicada** en https://codigoenvivo.app (redirige a `www`) y en `cev-01-web.vercel.app`. Proyecto de Vercel `cev-01-web`, enlazado a GitHub: cada push a `main` publica en producción.
- **Votos:** Upstash Redis (`cev01-votos`), conectado al proyecto. Variables `KV_REST_API_URL`, `KV_REST_API_TOKEN` y `HUELLA_SECRETO` (secreto del HMAC de la huella de red) en los tres ambientes. En local están en `.env.local` (ignorado); se baja con `vercel env pull .env.local --yes` redirigiendo la salida a un archivo. Nunca imprimas valores.
- **Datos que se cambian sin tocar código:** `datos/semana.json` (app, fechas de directo, zona), `datos/canal.json` (YouTube, horario y formulario de propuestas) y `datos/votacion.json` (candidatas y fechas de apertura y cierre).
- **Vista previa local:** `VOTACION_FORZAR_ABIERTA=1 vercel dev --listen 127.0.0.1:3000` en segundo plano, con la salida a un archivo. En modo prueba los votos van a la votación `<id>-prueba`, aparte de la real. Se limpian con `node scripts/borrar-votos-prueba.mjs`. El modo prueba se ignora en producción.
- **OBS** muestra la vista previa con `vistaUrl: "http://127.0.0.1:3000/?v=2"` en `~/codigoenvivo/overlay/config.json`; el `?v=2` evitó una copia vieja guardada. Para una página solo estática existe `~/codigoenvivo/overlay/vista-sin-cache.py`.
- **En vivo, comandos de Vercel:** siempre con la salida a un archivo del scratchpad, y solo se muestran líneas filtradas, porque pueden incluir el email de la cuenta.

## Historia: cómo arrancó (ya hecho)
Este es el **primer proyecto del canal**: la web de Código en Vivo + el sistema de votación multicanal (web y YouTube).

Conexiones comprobadas: GitHub (`gh`, cuenta `apenara`) y Vercel (CLI, plan Hobby). En vivo, no consultes los datos de la cuenta de Vercel: la respuesta muestra el email. `npx live-server` quedó bloqueado por permisos; `python3 -m http.server` sirve copias que el navegador guarda (por eso existe `vista-sin-cache.py`).

El primer directo siguió el **flujo del lunes**:
1. Escena "primera persona": Alfo presenta la app y el problema en una frase.
2. Escena "Panel de desarrollo": lluvia de ideas con `app-blueprint`, partiendo de la semilla → `docs/PRD.md` (máx. 5 funciones).
3. Metodología y esqueleto con `project-skeleton` (fases 3–7) → `docs/METODOLOGIA.md`, repo público en GitHub, un issue por función, esqueleto visible en la vista previa.
4. Cierre: PRD + issues "0 de N", "La apuesta del chat" y la primera entrada de `DIARIO.md`.
5. El repo se llama **`cev-01-web`** (regla en `~/codigoenvivo/regla-nombres-repos.md`; la carpeta sigue siendo esta, `~/codigoenvivo/web`). Al crearlo, pon en `~/codigoenvivo/overlay/config.json` `repo: "apenara/cev-01-web"` y `repoDir: "/Users/apenara/codigoenvivo/web"` (`appSemana` ya está puesto).


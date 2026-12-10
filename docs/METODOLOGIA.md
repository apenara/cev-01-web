# Metodología · cev-01-web

Cómo construimos la web de Código en Vivo en vivo. Si algo aquí choca con el PRD, manda el PRD.

## Arquitectura en palabras simples

| Pieza | Qué es | Con qué |
|---|---|---|
| La web | Páginas sencillas con la marca | HTML, CSS (`docs/marca/tokens.css`) y un poco de JavaScript, sin herramientas de compilación |
| La urna | Pequeño programa que recibe y suma votos | Funciones de Vercel en `api/` (Node) |
| La libreta de votos | Donde se guardan los votos y quién ya votó | Upstash Redis, conectado desde Vercel |
| El lector del chat | Lee `!voto N` del chat de YouTube durante el directo y lo manda a la urna | El servidor de widgets de la Mac (`~/codigoenvivo/overlay`) |
| Publicación | La web en internet | Vercel: un enlace por cada avance; el viernes, codigoenvivo.app |

Formato del resultado (igual que `overlay/votos.json`, más el desglose):

```json
{ "titulo": "", "semana": "", "candidatos": [ { "nombre": "", "votos": 0, "claves": [], "porCanal": { "web": 0, "youtube": 0 } } ] }
```

Un voto por persona y por canal:
- **Web:** se marca quién votó con una cookie y una huella del navegador. No guardamos datos personales.
- **YouTube:** se usa el identificador del canal de quien escribe en el chat.

## Carpetas

```
index.html          portada
estilos.css         estilos propios (solo usa variables de tokens.css)
js/                 JavaScript de la web
api/                la urna (funciones de Vercel)
docs/               PRD, metodología y marca
DIARIO.md           una entrada por directo
```

## El ciclo de cada pedido

1. **Pedido:** Alfo pide algo en una frase.
2. **Plan visible:** la constructora explica qué va a pasar, sin código, y espera el "dale".
3. **Construcción:** la constructora trabaja en pasos pequeños.
4. **Revisión:** el revisor revisa el cambio y da como máximo tres observaciones.
5. **Prueba:** el probador prueba como un usuario y reporta una línea por cosa: "✓ funciona: …" o "✗ falla: …".
6. **Vista previa:** se muestra el resultado en `http://127.0.0.1:3000`.
7. **Guardar:** commit pequeño en español y, si la función está lista, se cierra su issue.

Si algo falla dos veces seguidas, se anota como issue y se sigue con lo siguiente.

## Reglas de código

- Marca primero: ningún color, tamaño ni letra fuera de `tokens.css`. El amarillo sol solo se usa en la votación y el rojo solo en EN VIVO.
- Textos en español neutro, con tuteo y títulos en oración.
- Sin librerías si no hacen falta. La única prevista es `@upstash/redis`, para la urna.
- Las claves van solo en variables de entorno de Vercel y en `.env` local. Nunca se muestran en pantalla y se configuran en la escena "Pausa".
- La web tiene que funcionar bien primero en el celular.

## Git

- Rama `main`. Commits pequeños, en español, que digan qué cambia para el usuario.
- Un issue por función del PRD. Se cierra cuando el probador da ✓ al criterio de "listo".
- Push al cierre de cada directo.

# Código en Vivo — brand book

Código en Vivo es un canal de streaming donde cada semana la comunidad elige una app de código abierto y se construye en vivo con inteligencia artificial, de lunes a jueves, para publicarla funcionando el viernes.

**Eslogan:** Una semana. Una app. Código libre.

**Promesa:** cada semana, una app nueva, libre y construida contigo.

## Esencia

- **Audiencia:** emprendedores, dueños de negocio y curiosos hispanohablantes que tienen una idea de app, y desarrolladores que quieren ver cómo se construye con IA.
- **Personalidad:** cercana, alegre, transparente y práctica. Se muestran también los errores de la IA y cómo se corrigen: es parte del valor.
- **Lo que nos diferencia:** la comunidad decide qué se construye y ve el proceso completo, de la idea a la app publicada.

## Voz y tono

Tuteo, español neutro latino, frases cortas y humor ligero. Hablamos para alguien que no programa.

| Sí | No |
| --- | --- |
| "Hoy la app ya guarda tus ventas." | "Hoy implementamos la persistencia en la base de datos." |
| "La revisora encontró un error y lo arreglamos en vivo." | "Hubo un bug en el endpoint." |
| "¿Qué app quieres que construyamos la próxima semana?" | "Envía tu feature request." |
| "Publicamos la app: cualquiera la puede usar y copiar." | "Hicimos deploy y el repo es público." |

- Cada término técnico que aparezca se explica en una frase.
- Se dice "app" y "herramienta", no "repositorio" ni "deploy".
- Nada de urgencia falsa ni promesas de resultados.

## Color

La paleta es cálida y caribe. Cada color tiene un trabajo fijo:

- **coral** — identidad de la marca y acción principal. Es el color de la constructora.
- **turquesa** — lo que ya funciona: funciones listas, demo publicada. Es el color del probador.
- **sol** — votaciones y cuentas regresivas; nada más usa amarillo.
- **agente-revisor** — azul fijo del revisor.
- **en-vivo** — rojo reservado al indicador EN VIVO; si aparece en otro lugar pierde fuerza.
- **ink**, **surface**, **surface-raised**, **line** — la base neutra.

Reglas de legibilidad:

- Sobre rellenos coral, turquesa, sol y agente-revisor el texto va en `on-color` (azul tinta), nunca en blanco.
- Coral o turquesa como texto usan sus versiones `-strong`.
- El tema oscuro es el predeterminado del directo; el claro, para redes y miniaturas.

## Tipografía

- **Nunito** (redondeada y cercana) para títulos: `display-xl`, `display-l`, `title`.
- **Inter** para textos: `body`, `body-s`, `label`.
- **JetBrains Mono** solo para mostrar código en pantalla: `code`.

Títulos en oración ("La app de la semana"), nunca en mayúsculas sostenidas, salvo la etiqueta EN VIVO.

## Logo

Una burbuja de chat coral con unas etiquetas `< />` redondeadas en azul tinta y el punto rojo de "en vivo" en la esquina. La burbuja dice lo que hace único al canal: la comunidad conversa y la app se construye.

- Espacio libre alrededor: al menos la altura del punto rojo.
- Tamaño mínimo: 24 px.
- No se cambia de color, no se gira y no se le añaden sombras.
- Versión de un color: pendiente para estampados y marcas de agua.

## Personajes de IA

Los agentes aparecen en pantalla como tres personajes, cada uno con su color fijo, para que el público no técnico siga la historia sin leer código:

| Personaje | Rol | Color |
| --- | --- | --- |
| La constructora | Escribe la app (Claude Code) | coral |
| El revisor | Critica decisiones y revisa el código | agente-revisor |
| El probador | Prueba la app y reporta errores | turquesa |

## Pantallas del directo

Todas usan `surface` del tema oscuro de fondo, paneles `surface-raised` con `radius-lg` y márgenes `space-8`.

- **Votación (domingo):** opciones como barras `radius-pill` en `sol`, total de votos y cuenta regresiva en `display-xl`.
- **Desarrollo (lunes a jueves):** app de la semana, día X de 4, lista de funciones (terminadas en `turquesa`) y personaje activo con su color.
- **Demo (viernes):** app publicada, link y contador de apps del canal.
- **Inicio y pausa:** logo, nombre de la app y "empezamos en 5 minutos".

## Forma y espacio

Esquinas generosas (`radius-md` en botones y tarjetas, `radius-lg` en paneles), píldoras para barras y etiquetas, y espaciado en pasos de 4 px. Sin sombras duras, sin degradados.

## Iconografía

Íconos de línea con trazo de 2 px y puntas redondeadas, en `ink` o en el color del rol. Set definitivo pendiente.

## Pendiente

- Componentes de las pantallas del directo.
- Versión del logo en un color y wordmark.
- Avatares de los tres personajes.

# PRD · La web de Código en Vivo

App #01 del canal · 10 de diciembre de 2026

## Objetivo
Darle a la comunidad un lugar propio donde ver qué app se está construyendo esta semana y votar cuál se construye la siguiente.

## El problema, en una frase
La comunidad no tiene un lugar propio para seguir la app de la semana y votar la siguiente: hoy todo pasa disperso en el chat.

## Para quién es
- **Quien ve el directo:** quiere saber qué se construye, en qué día vamos y votar sin complicarse.
- **Quien llega por primera vez:** quiere entender en un minuto qué es el canal y cómo participar.
- **Alfo, en el directo:** necesita que los votos de la web y del chat de YouTube aparezcan sumados en pantalla.

## Funciones para el viernes (5)

### 1. Portada con la marca
Qué es Código en Vivo, el eslogan *"Una semana. Una app. Código libre."* y el logo.
**Listo cuando:** la portada usa `docs/marca/tokens.css` (colores, Nunito e Inter, logo oficial), se ve bien en el celular y en la computadora, y no le queda ningún color ni tamaño inventado.

### 2. La app de la semana
Nombre de la app que se está construyendo, el día ("Día 2 de 4") y la lista de funciones, con las terminadas en turquesa.
**Listo cuando:** la sección muestra la app actual y su avance sale de los datos del proyecto, sin escribirlo a mano en la página.

### 3. Cómo participar
Cuándo es el directo, el enlace al canal de YouTube y cómo funciona la semana (lunes se define, de martes a jueves se construye, el viernes se publica y el domingo se vota).
**Listo cuando:** alguien nuevo entiende en menos de un minuto cuándo conectarse y cómo votar.

### 4. Votar en la web
Durante la votación se ven las apps candidatas como barras amarillas (sol) y cada persona puede dar un voto.
**Listo cuando:** puedes votar desde el celular, un segundo intento de la misma persona no suma, y el resultado sale en el mismo formato de `overlay/votos.json` (titulo, semana, candidatos con nombre, votos y claves).

### 5. Votos del chat de YouTube
Quien escribe `!voto 2` o el nombre de la app en el chat del directo suma un voto a la misma urna, una vez por persona.
**Listo cuando:** un voto hecho en la web y otro en el chat de YouTube aparecen sumados en la escena "La votación" de OBS en menos de 1 minuto, con el desglose por canal.

## Reglas de la votación
- Una persona, un voto por canal.
- En pantalla: total por app y desglose por canal (web, YouTube).
- Abre el viernes después de la demo, cierra el domingo en directo y el lunes arranca la ganadora.
- En la web, una persona se reconoce por una marca en su navegador, y cada red (wifi o datos) puede sumar como máximo 5 votos. Así las familias pueden votar y nadie llena la urna con un programa. No se guardan datos personales.

## De dónde salen las candidatas
1. **La gente propone** con un formulario externo (Google Forms o Tally) enlazado desde "Cómo participar": qué problema quiere resolver, para quién es y un nombre o alias opcional.
2. **Alfo elige 3 o 4** el viernes después de la demo, entre las más pedidas o las más claras, y las pone en `datos/votacion.json` en vivo.
3. **La comunidad vota** el fin de semana y el lunes arranca la ganadora.

## Más adelante (no entra esta semana)
- Formulario "Propón una app" dentro de la web, con las propuestas visibles para todos.
- Votos desde Twitch (`!voto`) y Discord (`/votar` o reacciones).
- Galería con las apps ya publicadas.
- Diario público de cada directo.
- Indicador EN VIVO automático cuando hay directo.
- Versión en tema claro.

## Cómo sabremos que funciona
- El viernes la web está publicada en codigoenvivo.app.
- El domingo la votación se hace con la web y el chat de YouTube, y el resultado en OBS coincide con la suma de los dos.
- Ninguna persona logra votar dos veces en el mismo canal.

## Decisiones de arquitectura
- Los votos se guardan en Upstash Redis, conectado desde Vercel.
- **Por decidir:** cómo se leen los mensajes del chat de YouTube. Necesita una clave que se configura fuera de cámara.

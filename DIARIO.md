# Diario · cev-01-web

## Día 0 · Definir la app · jueves 10 de diciembre de 2026

**Qué logramos**
- Definimos la app: la web de Código en Vivo, con votación desde la web y desde el chat de YouTube.
- Escribimos el PRD con 5 funciones para el viernes (`docs/PRD.md`).
- Elegimos cómo se construye: una web sencilla en Vercel y los votos guardados en Upstash Redis (`docs/METODOLOGIA.md`).
- Creamos la app en GitHub (`apenara/cev-01-web`), pública y libre, con 5 tareas abiertas: **0 de 5**.
- Conectamos los widgets de OBS y encendimos la vista previa.

**Qué falló**
- Nada por ahora. Hicimos la lluvia de ideas corta y partimos de lo que ya estaba decidido.

**Qué sigue mañana**
- Función 1: pasar la portada a la marca (colores, letras y logo oficiales).
- Conectar la app a Vercel para tener un enlace en cada avance.
- Configurar Upstash Redis fuera de cámara, en la escena "Pausa".

**Costo de la IA hoy:** USD 1,45 (unos COP 4.600).

**La apuesta del chat:** abierta. ¿Cuánto costará la IA de toda la semana?

## Día 0, segunda parte · Primeras funciones y web publicada · jueves 10 de diciembre de 2026

**Qué logramos**
- **La app de la semana (#2):** la web muestra qué se construye, en qué día vamos (hora de Bogotá) y qué funciones están listas, leyéndolas directo de GitHub.
- **Cómo participar (#3):** horario tentativo, cómo funciona la semana, cómo votar y el botón al canal de YouTube.
- **Votar en la web (#4):** barras amarillas, un voto por persona (marca en el navegador) y máximo 5 votos por red, sin guardar datos personales. Los votos viven en Upstash Redis.
- **Propón una app:** formulario de Google enlazado desde la web. El PRD ya explica de dónde salen las candidatas: la gente propone, Alfo elige 3 o 4 el viernes y la comunidad vota.
- **Rediseño:** la página aprovecha el ancho de la pantalla. En computadora pasó de 2.734 a 1.558 px de alto.
- **La portada (#1)** ya usa la marca y el enlace real de YouTube. Solo le falta el logo definitivo.
- **¡La web está en el aire!** codigoenvivo.app, publicada con Vercel.
- Avance: **3 de 5**.

**Qué falló**
- La vista previa mostraba una copia vieja de la página porque el navegador la tenía guardada. Lo arreglamos con un servidor que pide no guardar copias.
- El conteo de días contaba fines de semana y terminaba antes de la publicación. Ahora usa las fechas reales de directo.
- La página prometía "vota aquí" antes de que existiera la votación. El probador lo vio y lo cambiamos a "muy pronto".
- Los textos de dos botones quedaron intercambiados. El probador lo vio y se corrigió.

**Qué sigue mañana (viernes 11, Día 1 de 4)**
- **Votos del chat de YouTube (#5):** crear la clave de YouTube fuera de cámara y hacer que `!voto N` sume a la misma urna.
- Que la escena "La votación" de OBS lea el resultado de la web.
- Logo definitivo para cerrar la #1.
- Definir con el chat la hora del directo.

**Costo de la IA hoy:** USD 24,06 (unos COP 77.000). **En la semana:** USD 44,96 (unos COP 143.900).

**Pregunta para el chat:** ¿a qué hora te queda mejor el directo?

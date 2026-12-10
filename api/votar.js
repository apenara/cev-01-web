/* POST /api/votar  { "candidato": 0 }  — un voto por persona en el canal web.
   La persona se reconoce por una cookie aleatoria: si esa cookie ya votó → 409 y no suma.
   Además, cada conexión (huella = HMAC de IP + votación) suma como máximo 5 votos: si llegó al tope → 429. */
import {
  CuerpoDemasiadoGrande,
  MENSAJES,
  VOTO,
  cabeceraCookie,
  crearRedis,
  estadoVotacion,
  huella,
  idUrna,
  leerCookie,
  leerCuerpo,
  leerResultado,
  leerVotacion,
  nuevaCookie,
  registrarVotoWeb,
  responder
} from "./_urna.js";

// Las pruebas pueden pasar su propia votación y su propia urna.
export function crearManejador({ votacion: cargarVotacion = leerVotacion, redis: crearUrna = crearRedis } = {}) {
  return async function manejador(req, res) {
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST");
      return responder(res, 405, { mensaje: MENSAJES.soloPost });
    }
    // Solo JSON: así otra página no puede mandar votos con un formulario escondido.
    if (!String(req.headers["content-type"] || "").toLowerCase().startsWith("application/json")) {
      return responder(res, 415, { mensaje: MENSAJES.soloPost });
    }

    let votacion;
    try {
      votacion = cargarVotacion();
    } catch (error) {
      console.error("api/votar: no se pudo leer la votación.", error && error.name);
      return responder(res, 503, { mensaje: MENSAJES.sinUrna });
    }

    let cuerpo;
    try {
      cuerpo = await leerCuerpo(req);
    } catch (error) {
      if (error instanceof CuerpoDemasiadoGrande) return responder(res, 413, { mensaje: MENSAJES.demasiadoGrande });
      return responder(res, 400, { mensaje: MENSAJES.candidatoInvalido });
    }
    const indice = cuerpo ? cuerpo.candidato : undefined;
    if (!Number.isInteger(indice) || indice < 0 || indice >= votacion.candidatos.length) {
      return responder(res, 400, { mensaje: MENSAJES.candidatoInvalido });
    }

    const estado = estadoVotacion(votacion);
    if (estado !== "abierta") {
      return responder(res, 403, { mensaje: estado === "pronto" ? MENSAJES.pronto : MENSAJES.cerrada });
    }

    // Sin secreto no hay huella de conexión, y sin huella no se vota.
    const huellaRed = huella(req, idUrna(votacion));
    if (!huellaRed) {
      console.error("api/votar: falta la variable de entorno HUELLA_SECRETO; no se aceptan votos.");
      return responder(res, 500, { mensaje: MENSAJES.algoFallo });
    }

    let cookie = leerCookie(req);
    if (!cookie) {
      cookie = nuevaCookie();
      res.setHeader("Set-Cookie", cabeceraCookie(req, cookie));
    }

    let redis;
    let voto;
    try {
      redis = crearUrna();
      voto = await registrarVotoWeb(redis, votacion, { indice, cookie, huella: huellaRed });
    } catch (error) {
      // Sin error.message: el de la urna puede llevar la dirección de la base.
      console.error("api/votar: no se pudo usar la urna.", error && error.name);
      return responder(res, 503, { mensaje: MENSAJES.sinUrna });
    }

    // El voto ya está contado: si leer el resultado falla, igual se responde que salió bien (sin resultado).
    let resultado;
    try {
      resultado = await leerResultado(redis, votacion);
    } catch (error) {
      console.error("api/votar: el voto se registró, pero no se pudo leer el resultado.", error && error.name);
    }
    if (voto === VOTO.yaVoto) return responder(res, 409, { mensaje: MENSAJES.yaVotaste, resultado });
    if (voto === VOTO.topeRed) return responder(res, 429, { mensaje: MENSAJES.topeRed, resultado });
    if (!resultado) return responder(res, 200, { ok: true, mensaje: MENSAJES.gracias });
    return responder(res, 200, { mensaje: MENSAJES.gracias, resultado });
  };
}

export default crearManejador();

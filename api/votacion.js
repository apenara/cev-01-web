/* GET /api/votacion — el resultado de la votación, en el formato de overlay/votos.json
   más abre, cierra, si está abierta, el total y el desglose por canal. */
import { crearRedis, leerResultado, leerVotacion, responder, MENSAJES } from "./_urna.js";

// Caché corta: la web y OBS ven votos nuevos en segundos sin castigar a la urna.
const CACHE = "public, s-maxage=5, stale-while-revalidate=10";

// Las pruebas pueden pasar su propia votación y su propia urna.
export function crearManejador({ votacion = leerVotacion, redis = crearRedis } = {}) {
  return async function manejador(req, res) {
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.setHeader("Allow", "GET, HEAD");
      return responder(res, 405, { mensaje: "Aquí solo se consulta el resultado." });
    }
    try {
      const resultado = await leerResultado(redis(), votacion());
      return responder(res, 200, resultado, CACHE);
    } catch (error) {
      // Sin error.message: el de la urna puede llevar la dirección de la base.
      console.error("api/votacion: no se pudo leer la urna.", error && error.name);
      return responder(res, 503, { mensaje: MENSAJES.sinUrna });
    }
  };
}

export default crearManejador();

/* Borra los votos y votantes de prueba (las claves cev01:*-prueba*) y nada más.
   Uso: node scripts/borrar-votos-prueba.mjs
   Lee las variables de .env.local sin imprimirlas. Solo muestra cuántas claves borró. */
import { Redis } from "@upstash/redis";

try {
  process.loadEnvFile(new URL("../.env.local", import.meta.url));
} catch {
  // Sin .env.local: se usan las variables que ya haya en el entorno.
}

const url = process.env.KV_REST_API_URL;
const token = process.env.KV_REST_API_TOKEN;
if (!url || !token) {
  console.error("Faltan las variables de entorno de la urna (KV_REST_API_*).");
  process.exit(1);
}

const redis = new Redis({ url, token });
const PATRON = "cev01:*-prueba*";

let cursor = "0";
let borradas = 0;
do {
  const [siguiente, claves] = await redis.scan(cursor, { match: PATRON, count: 100 });
  // Doble seguro: solo se borra lo que de verdad es de prueba.
  const deprueba = claves.filter((clave) => clave.startsWith("cev01:") && clave.includes("-prueba"));
  if (deprueba.length > 0) borradas += Number(await redis.del(...deprueba));
  cursor = String(siguiente);
} while (cursor !== "0");

console.log("Claves de prueba borradas: " + borradas);

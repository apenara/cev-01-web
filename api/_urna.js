/* La urna: lo que comparten api/votacion.js y api/votar.js.
   El "_" del nombre hace que Vercel no lo publique como una función aparte.

   La libreta de votos (Upstash Redis) guarda, con prefijo cev01:
   - cev01:votos:{id}:web      cuántos votos tiene cada app en la web (hash índice → votos)
   - cev01:votos:{id}:youtube  lo mismo para el chat de YouTube (lo llena la tarea 5)
   - cev01:votantes:{id}:cookie  quién ya votó, por su cookie aleatoria
   - cev01:votantes:{id}:red     cuántos votos salieron de cada conexión (hash huella → votos, máximo 5)
     La huella es HMAC-SHA256(IP + votación) con el secreto HUELLA_SECRETO: nunca se guarda la IP en claro.
   En modo prueba (VOTACION_FORZAR_ABIERTA=1, nunca en producción) el {id} lleva "-prueba" al final:
   las pruebas nunca tocan la votación real.
   scripts/borrar-votos-prueba.mjs las borra. */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createHmac, randomBytes } from "node:crypto";
import { Redis } from "@upstash/redis";

export const CANALES = ["web", "youtube"];
const PREFIJO = "cev01:";
const COOKIE = "cev_votante";
const COOKIE_VALIDA = /^[a-f0-9]{32}$/;
const TREINTA_DIAS = 30 * 24 * 60 * 60;
export const TOPE_POR_RED = 5;
export const MAXIMO_CUERPO = 1024;

export const MENSAJES = {
  gracias: "¡Gracias por votar!",
  yaVotaste: "Ya votaste. ¡Gracias!",
  pronto: "La votación abre el viernes después de la demo.",
  cerrada: "La votación ya cerró. ¡Gracias por participar!",
  candidatoInvalido: "Esa app no está en la votación. Elige una de la lista.",
  sinUrna: "No pudimos llegar a la urna ahora. Prueba en un rato.",
  soloPost: "Para votar usa el botón de la página.",
  topeRed: "Desde esta conexión ya se votó el máximo de veces. Prueba desde otra red o con datos móviles.",
  demasiadoGrande: "Ese voto trae demasiados datos. Usa el botón de la página.",
  algoFallo: "Algo falló de nuestro lado. Prueba en un rato."
};

// datos/votacion.json se lee del disco. vercel.json lo incluye en las funciones publicadas.
export function leerVotacion() {
  const ruta = join(process.cwd(), "datos", "votacion.json");
  return JSON.parse(readFileSync(ruta, "utf8"));
}

// Modo prueba: solo para probar en local o en vistas previas. La votación queda abierta y usa su propia urna.
// Candado: en producción se ignora aunque la variable esté puesta (y se avisa una vez en el registro).
let avisoProduccion = false;
export function modoPrueba() {
  if (process.env.VOTACION_FORZAR_ABIERTA !== "1") return false;
  if (process.env.VERCEL_ENV === "production") {
    if (!avisoProduccion) {
      avisoProduccion = true;
      console.warn("urna: VOTACION_FORZAR_ABIERTA está puesta en producción y se ignora.");
    }
    return false;
  }
  return true;
}

// El id con el que se guardan votos y votantes: el de datos/votacion.json, o ese + "-prueba".
export function idUrna(votacion) {
  return modoPrueba() ? votacion.id + "-prueba" : votacion.id;
}

// "pronto" antes de abrir, "abierta" durante, "cerrada" después.
// VOTACION_FORZAR_ABIERTA=1 (solo para probar en local) la deja abierta.
export function estadoVotacion(votacion, ahora = Date.now()) {
  if (modoPrueba()) return "abierta";
  const abre = Date.parse(votacion.abre);
  const cierra = Date.parse(votacion.cierra);
  if (!Number.isFinite(abre) || !Number.isFinite(cierra)) return "pronto";
  if (ahora < abre) return "pronto";
  if (ahora >= cierra) return "cerrada";
  return "abierta";
}

export function crearRedis() {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) throw new Error("Faltan las variables de entorno de la urna (KV_REST_API_*)");
  return new Redis({ url, token });
}

function claveVotos(id, canal) {
  return PREFIJO + "votos:" + id + ":" + canal;
}

function claveVotantes(id, tipo) {
  return PREFIJO + "votantes:" + id + ":" + tipo;
}

function aNumero(valor) {
  const n = Number(valor);
  return Number.isInteger(n) && n > 0 ? n : 0;
}

// El resultado sale en el formato de overlay/votos.json, más el desglose por canal.
export async function leerResultado(redis, votacion, ahora = Date.now()) {
  const tablas = await Promise.all(CANALES.map((canal) => redis.hgetall(claveVotos(idUrna(votacion), canal))));
  const porCanalDeLaUrna = Object.fromEntries(CANALES.map((canal, i) => [canal, tablas[i] || {}]));

  const candidatos = votacion.candidatos.map((candidato, indice) => {
    const porCanal = {};
    for (const canal of CANALES) porCanal[canal] = aNumero(porCanalDeLaUrna[canal][indice]);
    const votos = CANALES.reduce((suma, canal) => suma + porCanal[canal], 0);
    return { nombre: candidato.nombre, votos, claves: candidato.claves || [], porCanal };
  });

  const estado = estadoVotacion(votacion, ahora);
  const resultado = {
    titulo: votacion.titulo,
    semana: votacion.semana,
    abre: votacion.abre,
    cierra: votacion.cierra,
    abierta: estado === "abierta",
    estado,
    total: candidatos.reduce((suma, c) => suma + c.votos, 0),
    candidatos
  };
  if (modoPrueba()) resultado.prueba = true;
  return resultado;
}

// Todo en un solo paso dentro de Redis, para que dos clics al mismo tiempo no sumen dos votos:
// - si la cookie ya votó → 0 (no suma);
// - si desde esa conexión ya salieron TOPE_POR_RED votos → -1 (no suma);
// - si no, anota la cookie, suma 1 a la conexión y 1 a la app → 1.
const SCRIPT_VOTAR = `
if redis.call("SISMEMBER", KEYS[1], ARGV[1]) == 1 then
  return 0
end
local usados = tonumber(redis.call("HGET", KEYS[2], ARGV[2]) or "0")
if usados >= tonumber(ARGV[4]) then
  return -1
end
redis.call("SADD", KEYS[1], ARGV[1])
redis.call("HINCRBY", KEYS[2], ARGV[2], 1)
redis.call("HINCRBY", KEYS[3], ARGV[3], 1)
return 1
`;

export const VOTO = { sumado: "sumado", yaVoto: "yaVoto", topeRed: "topeRed" };

// Devuelve VOTO.sumado, VOTO.yaVoto (esa cookie ya votó) o VOTO.topeRed (la conexión llegó al tope).
export async function registrarVotoWeb(redis, votacion, { indice, cookie, huella }) {
  const id = idUrna(votacion);
  const r = Number(await redis.eval(
    SCRIPT_VOTAR,
    [claveVotantes(id, "cookie"), claveVotantes(id, "red"), claveVotos(id, "web")],
    [cookie, huella, String(indice), String(TOPE_POR_RED)]
  ));
  if (r === 1) return VOTO.sumado;
  if (r === -1) return VOTO.topeRed;
  return VOTO.yaVoto;
}

// Solo para las pruebas: borra todo lo de una votación de prueba.
export async function borrarVotacion(redis, id) {
  const claves = CANALES.map((canal) => claveVotos(id, canal))
    .concat(["cookie", "red"].map((tipo) => claveVotantes(id, tipo)));
  return redis.del(...claves);
}

// --- Quién es quién, sin guardar datos personales ---

export function leerCookie(req) {
  const cabecera = req.headers.cookie || "";
  for (const parte of cabecera.split(";")) {
    const [nombre, ...resto] = parte.trim().split("=");
    if (nombre === COOKIE) {
      const valor = resto.join("=");
      return COOKIE_VALIDA.test(valor) ? valor : "";
    }
  }
  return "";
}

export function nuevaCookie() {
  return randomBytes(16).toString("hex");
}

function esLocal(req) {
  const host = String(req.headers.host || "").toLowerCase();
  return /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host);
}

// Secure siempre en internet (Vercel es https). Sin Secure en localhost o en http de la red de casa
// (p. ej. el celular entrando a la Mac por wifi): ahí el navegador no guardaría una cookie Secure.
function conexionSegura(req) {
  const protocolo = String(req.headers["x-forwarded-proto"] || "").split(",")[0].trim().toLowerCase();
  if (protocolo === "http") return false;
  return !esLocal(req);
}

export function cabeceraCookie(req, valor) {
  const partes = [COOKIE + "=" + valor, "Path=/", "Max-Age=" + TREINTA_DIAS, "HttpOnly", "SameSite=Lax"];
  if (conexionSegura(req)) partes.push("Secure");
  return partes.join("; ");
}

// La IP del cliente. Orden: x-real-ip, x-vercel-forwarded-for y el primer valor de x-forwarded-for.
function primerValor(valor) {
  return String(valor || "").split(",")[0].trim();
}
export function ipCliente(req) {
  return primerValor(req.headers["x-real-ip"])
    || primerValor(req.headers["x-vercel-forwarded-for"])
    || primerValor(req.headers["x-forwarded-for"])
    || (req.socket && req.socket.remoteAddress) || "";
}

// La "red" de una IP. IPv4 se queda completa (y la IPv4 escrita como IPv6, ::ffff:a.b.c.d, vuelve a a.b.c.d).
// IPv6: solo los primeros 64 bits (las 4 primeras partes), porque una misma casa suele tener
// todo un bloque /64 y cada aparato puede estrenar dirección cuando quiera.
const IPV4 = /^\d{1,3}(\.\d{1,3}){3}$/;
const PARTE_IPV6 = /^[0-9a-f]{1,4}$/;
export function redDeIp(ip) {
  let texto = String(ip || "").trim().toLowerCase();
  if (texto.startsWith("[") && texto.includes("]")) texto = texto.slice(1, texto.indexOf("]"));
  if (!texto.includes(":")) return texto;               // IPv4 (o vacía)
  texto = texto.split("%")[0];                         // sin la zona (fe80::1%en0)

  // Una IPv4 al final (::ffff:1.2.3.4) cuenta como dos partes: se cambia por "0:0" para expandir.
  const ultima = texto.slice(texto.lastIndexOf(":") + 1);
  const ipv4Final = IPV4.test(ultima) ? ultima : "";
  const sinIpv4 = ipv4Final ? texto.slice(0, texto.length - ultima.length) + "0:0" : texto;

  // Expande "::" a los ceros que falten hasta tener 8 partes.
  const mitades = sinIpv4.split("::");
  if (mitades.length > 2) return texto;                // no es una IPv6 válida: se usa tal cual
  const izquierda = mitades[0] ? mitades[0].split(":") : [];
  const derecha = mitades.length === 2 && mitades[1] ? mitades[1].split(":") : [];
  const faltan = 8 - izquierda.length - derecha.length;
  if (mitades.length === 1 ? faltan !== 0 : faltan < 1) return texto;
  const partes = izquierda.concat(new Array(mitades.length === 2 ? faltan : 0).fill("0"), derecha);
  if (!partes.every((p) => PARTE_IPV6.test(p))) return texto;
  const numeros = partes.map((p) => parseInt(p, 16));

  // IPv4 mapeada (::ffff:a.b.c.d): es una IPv4 de verdad y se queda completa.
  if (ipv4Final && numeros.slice(0, 5).every((n) => n === 0) && numeros[5] === 0xffff) return ipv4Final;
  return numeros.slice(0, 4).map((n) => n.toString(16)).join(":") + "::/64";
}

// Huella de la conexión = HMAC-SHA256(red de la IP + votación) con el secreto HUELLA_SECRETO.
// Sin secreto no hay huella (devuelve ""), y sin huella no se vota. La IP nunca sale de aquí en claro.
export function huella(req, idVotacion) {
  const secreto = process.env.HUELLA_SECRETO;
  if (!secreto) return "";
  return createHmac("sha256", secreto).update(redDeIp(ipCliente(req)) + "\n" + idVotacion).digest("hex");
}

// --- Respuestas ---

export function responder(res, estado, cuerpo, cache = "no-store") {
  res.statusCode = estado;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", cache);
  res.end(JSON.stringify(cuerpo));
}

export class CuerpoDemasiadoGrande extends Error {
  constructor() {
    super("Cuerpo demasiado grande");
    this.name = "CuerpoDemasiadoGrande";
  }
}

function medir(valor) {
  if (typeof valor === "string") return Buffer.byteLength(valor, "utf8");
  if (Buffer.isBuffer(valor)) return valor.length;
  try {
    return Buffer.byteLength(JSON.stringify(valor) || "", "utf8");
  } catch {
    return Infinity;
  }
}

// El cuerpo JSON de la petición: Vercel suele darlo ya leído en req.body; si no, se lee aquí.
// Más de MAXIMO_CUERPO bytes → CuerpoDemasiadoGrande (413), lo haya leído Vercel o no.
export async function leerCuerpo(req) {
  const declarado = Number(req.headers["content-length"]);
  if (Number.isFinite(declarado) && declarado > MAXIMO_CUERPO) throw new CuerpoDemasiadoGrande();
  if (req.body !== undefined && req.body !== null && req.body !== "") {
    if (medir(req.body) > MAXIMO_CUERPO) throw new CuerpoDemasiadoGrande();
    if (typeof req.body === "string") return JSON.parse(req.body);
    if (Buffer.isBuffer(req.body)) return JSON.parse(req.body.toString("utf8"));
    return req.body;
  }
  const trozos = [];
  let bytes = 0;
  for await (const trozo of req) {
    const b = Buffer.isBuffer(trozo) ? trozo : Buffer.from(trozo);
    bytes += b.length;
    if (bytes > MAXIMO_CUERPO) throw new CuerpoDemasiadoGrande();
    trozos.push(b);
  }
  const texto = Buffer.concat(trozos).toString("utf8");
  return texto ? JSON.parse(texto) : {};
}

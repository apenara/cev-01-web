/* Cómo participar.
   Lee datos/canal.json y pinta el horario del directo, el enlace al canal de YouTube
   y el enlace al formulario para proponer apps.
   Si un enlace no es del sitio esperado (o está vacío), su botón se queda oculto. */
(function () {
  "use strict";

  var HORARIO_PENDIENTE = "Pronto anunciamos el horario.";
  var PROPUESTAS_PENDIENTES = "Pronto abriremos las propuestas. Mientras tanto, cuéntanos tu idea en el chat del directo.";
  var DOMINIOS = ["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"];

  // Solo enlaces https de YouTube: así nadie pulsa un enlace roto o ajeno.
  function enlaceYoutube(texto) {
    if (typeof texto !== "string" || texto.trim() === "") return "";
    try {
      var url = new URL(texto.trim());
      if (url.protocol !== "https:") return "";
      if (url.username || url.password) return ""; // nada de usuario:clave@ en el enlace
      if (DOMINIOS.indexOf(url.hostname.toLowerCase()) === -1) return "";
      return url.href;
    } catch (e) {
      return "";
    }
  }

  // Solo formularios https conocidos: Google Forms (docs.google.com/forms/… o forms.gle) o Tally.
  function enlacePropuestas(texto) {
    if (typeof texto !== "string" || texto.trim() === "") return "";
    try {
      var url = new URL(texto.trim());
      if (url.protocol !== "https:") return "";
      if (url.username || url.password) return ""; // nada de usuario:clave@ en el enlace
      var host = url.hostname.toLowerCase();
      if (host === "docs.google.com") return url.pathname.indexOf("/forms/") === 0 ? url.href : "";
      if (host === "forms.gle" || host === "tally.so") return url.href;
      return "";
    } catch (e) {
      return "";
    }
  }

  // Para probar la validación con node, sin navegador.
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { enlaceYoutube: enlaceYoutube, enlacePropuestas: enlacePropuestas };
  }
  if (typeof document === "undefined") return;

  var horario = document.getElementById("participa-horario");
  var botones = document.querySelectorAll("[data-enlace-youtube]");
  var botonesPropuestas = document.querySelectorAll("[data-enlace-propuestas]");
  var textoPropuestas = document.querySelector("[data-texto-propuestas]");

  function ponerEnlace(lista, enlace) {
    Array.prototype.forEach.call(lista, function (boton) {
      boton.href = enlace || "#";
      boton.hidden = !enlace;
    });
  }

  function pintar(canal) {
    var textoHorario = canal && typeof canal.horario === "string" ? canal.horario.trim() : "";
    // Mientras carga, el párrafo queda vacío; solo si falla o viene vacío sale el mensaje amable.
    if (horario) horario.textContent = textoHorario || HORARIO_PENDIENTE; // textContent: nunca se interpreta como HTML

    ponerEnlace(botones, enlaceYoutube(canal && canal.youtube));
    var formulario = enlacePropuestas(canal && canal.propuestas);
    ponerEnlace(botonesPropuestas, formulario);
    // Sin formulario, la tarjeta destacada no se queda sin acción: invita a usar el chat.
    if (!formulario && textoPropuestas) textoPropuestas.textContent = PROPUESTAS_PENDIENTES;
  }

  fetch("datos/canal.json", { headers: { Accept: "application/json" } })
    .then(function (respuesta) {
      if (!respuesta.ok) throw new Error("Respuesta " + respuesta.status + " de datos/canal.json");
      return respuesta.json();
    })
    .then(pintar)
    .catch(function (error) {
      console.warn("Cómo participar:", error);
      pintar(null); // mensaje amable y botones ocultos
    });
})();

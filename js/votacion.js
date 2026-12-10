/* Vota la próxima app.
   Lee /api/votacion (titulo, semana, abre, cierra, estado, total y candidatos con su desglose por canal),
   pinta una barra amarilla por app y manda el voto a /api/votar. Refresca cada 15 s si la pestaña se ve. */
(function () {
  "use strict";

  var QUINCE_SEGUNDOS = 15 * 1000;
  var TEXTOS = {
    pronto: "La votación abre el viernes después de la demo.",
    abierta: "Elige la app que quieres ver construida. Una persona, un voto.",
    gracias: "¡Gracias por votar!",
    cerrada: "Votación cerrada",
    enviando: "Enviando tu voto…",
    errorCarga: "No pudimos cargar la votación ahora. Prueba en un rato.",
    errorRed: "No pudimos enviar tu voto. Revisa tu conexión y prueba otra vez.",
    errorUrna: "No pudimos registrar tu voto ahora. Prueba otra vez en un momento.",
    limiteRed: "Desde esta conexión ya se votó el máximo de veces. Prueba desde otra red o con datos móviles."
  };

  function textoVotos(n) {
    return n === 1 ? "1 voto" : n + " votos";
  }

  // Porcentaje del total, entre 0 y 100. Con 0 votos, todas las barras vacías.
  function porcentaje(votos, total) {
    if (!(total > 0) || !(votos > 0)) return 0;
    return Math.min(100, Math.round((votos / total) * 1000) / 10);
  }

  // Índices de las ganadoras (más de una si hay empate). Sin votos, no hay ganadora.
  function ganadoras(candidatos) {
    var maximo = 0;
    candidatos.forEach(function (c) { if (c.votos > maximo) maximo = c.votos; });
    if (maximo === 0) return [];
    return candidatos.reduce(function (lista, c, i) {
      if (c.votos === maximo) lista.push(i);
      return lista;
    }, []);
  }

  // Para probar la lógica con node, sin navegador.
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { textoVotos: textoVotos, porcentaje: porcentaje, ganadoras: ganadoras };
  }
  if (typeof document === "undefined") return;

  var estado = document.getElementById("votacion-estado");
  var contenido = document.getElementById("votacion-contenido");
  var aviso = document.getElementById("votacion-aviso");
  var lista = document.getElementById("votacion-lista");
  if (!estado || !contenido || !aviso || !lista) return;

  var ultimo = null;      // último resultado pintado
  var votando = false;    // hay un voto en camino
  var mensajeVoto = "";   // "¡Gracias por votar!" o un error al votar
  var filas = [];         // elementos de cada candidata, para actualizarlos sin perder el foco

  // "Ya voté" se recuerda en el navegador, por votación (la fecha de cierre la identifica).
  // En modo prueba se recuerda aparte, para no marcar la votación real.
  // try/catch: en modo privado localStorage puede fallar.
  function claveVoto(resultado) {
    return "cev-voto:" + resultado.cierra + (resultado.prueba ? ":prueba" : "");
  }

  function yaVoto(resultado) {
    try { return localStorage.getItem(claveVoto(resultado)) === "1"; } catch (e) { return false; }
  }

  function recordarVoto(resultado) {
    try { localStorage.setItem(claveVoto(resultado), "1"); } catch (e) { /* no pasa nada */ }
  }

  function numero(valor) {
    var n = Number(valor);
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  }

  // Solo lo que la página necesita, con tipos seguros.
  function limpiar(datos) {
    if (!datos || !Array.isArray(datos.candidatos)) throw new Error("La votación no trae candidatas");
    var candidatos = datos.candidatos.map(function (c) {
      var porCanal = (c && c.porCanal) || {};
      return {
        nombre: String((c && c.nombre) || ""),
        votos: numero(c && c.votos),
        web: numero(porCanal.web),
        youtube: numero(porCanal.youtube)
      };
    });
    var estados = ["pronto", "abierta", "cerrada"];
    return {
      titulo: String(datos.titulo || ""),
      semana: String(datos.semana || ""),
      cierra: String(datos.cierra || ""),
      prueba: datos.prueba === true,
      estado: estados.indexOf(datos.estado) !== -1 ? datos.estado : (datos.abierta ? "abierta" : "pronto"),
      total: numero(datos.total),
      candidatos: candidatos
    };
  }

  function crearFila(indice) {
    var item = document.createElement("li");
    item.className = "votacion__candidata";

    var cabecera = document.createElement("div");
    cabecera.className = "votacion__cabecera";

    var num = document.createElement("span");
    num.className = "votacion__numero t-label";
    num.textContent = String(indice + 1);
    num.setAttribute("aria-hidden", "true");

    var nombre = document.createElement("span");
    nombre.className = "votacion__nombre t-body";

    var votos = document.createElement("span");
    votos.className = "votacion__votos t-body";

    cabecera.appendChild(num);
    cabecera.appendChild(nombre);
    cabecera.appendChild(votos);

    var etiqueta = document.createElement("span");
    etiqueta.className = "votacion__ganadora t-label";
    etiqueta.hidden = true;

    // La barra es solo visual: los números ya están en texto.
    var barra = document.createElement("div");
    barra.className = "votacion__barra";
    barra.setAttribute("aria-hidden", "true");
    var relleno = document.createElement("div");
    relleno.className = "votacion__relleno";
    barra.appendChild(relleno);

    var desglose = document.createElement("p");
    desglose.className = "votacion__desglose t-body-s";

    var boton = document.createElement("button");
    boton.type = "button";
    boton.className = "boton-principal votacion__boton t-body";
    var botonTexto = document.createElement("span");
    botonTexto.textContent = "Votar";
    var botonLector = document.createElement("span");
    botonLector.className = "solo-lector";
    boton.appendChild(botonTexto);
    boton.appendChild(botonLector);
    boton.addEventListener("click", function () { votar(indice); });

    item.appendChild(cabecera);
    item.appendChild(etiqueta);
    item.appendChild(barra);
    item.appendChild(desglose);
    item.appendChild(boton);
    lista.appendChild(item);

    return { item: item, nombre: nombre, votos: votos, etiqueta: etiqueta, relleno: relleno, desglose: desglose, boton: boton, botonLector: botonLector };
  }

  function pintar(resultado) {
    ultimo = resultado;
    var votado = yaVoto(resultado);
    var abierta = resultado.estado === "abierta";
    var cerrada = resultado.estado === "cerrada";
    var ganan = cerrada ? ganadoras(resultado.candidatos) : [];

    document.getElementById("votacion-titulo").textContent = resultado.titulo; // textContent: nunca se interpreta como HTML
    document.getElementById("votacion-semana").textContent = resultado.semana;
    var etiquetaPrueba = document.getElementById("votacion-prueba");
    if (etiquetaPrueba) etiquetaPrueba.hidden = !resultado.prueba;
    document.getElementById("votacion-total").textContent = "Total: " + textoVotos(resultado.total);

    var textoAviso;
    if (cerrada) textoAviso = TEXTOS.cerrada;
    else if (!abierta) textoAviso = TEXTOS.pronto;
    else if (mensajeVoto) textoAviso = mensajeVoto;
    else textoAviso = votado ? TEXTOS.gracias : TEXTOS.abierta;
    if (aviso.textContent !== textoAviso) aviso.textContent = textoAviso; // solo si cambia, para no repetirlo en el lector
    aviso.classList.toggle("votacion__aviso--fuerte", cerrada || (abierta && votado));

    // Las filas se crean una vez y luego solo se actualizan (el foco del teclado no se pierde).
    if (filas.length !== resultado.candidatos.length) {
      lista.textContent = "";
      filas = resultado.candidatos.map(function (c, i) { return crearFila(i); });
    }

    resultado.candidatos.forEach(function (c, i) {
      var fila = filas[i];
      var gana = ganan.indexOf(i) !== -1;
      fila.nombre.textContent = c.nombre;
      fila.votos.textContent = textoVotos(c.votos);
      fila.relleno.style.width = porcentaje(c.votos, resultado.total) + "%";
      fila.desglose.textContent = "web " + c.web + " · YouTube " + c.youtube;
      fila.item.classList.toggle("votacion__candidata--ganadora", gana);
      fila.etiqueta.hidden = !gana;
      fila.etiqueta.textContent = ganan.length > 1 ? "Empate" : "Ganadora";
      fila.botonLector.textContent = " por " + c.nombre;
      fila.boton.hidden = !abierta;
      fila.boton.disabled = votado || votando;
    });

    estado.hidden = true;
    contenido.hidden = false;
  }

  function pedirResultado() {
    return fetch("api/votacion", { headers: { Accept: "application/json" }, cache: "no-cache" })
      .then(function (respuesta) {
        if (!respuesta.ok) throw new Error("Respuesta " + respuesta.status + " de api/votacion");
        return respuesta.json();
      })
      .then(limpiar);
  }

  function refrescar() {
    if (votando) return Promise.resolve();
    return pedirResultado()
      .then(pintar)
      .catch(function (error) {
        console.warn("Vota la próxima app:", error);
        // Si ya había resultado, se queda el último; si no, mensaje amable.
        if (!ultimo) estado.textContent = TEXTOS.errorCarga;
      });
  }

  function votar(indice) {
    if (votando || !ultimo || yaVoto(ultimo)) return;
    var resultado = ultimo;
    votando = true;
    mensajeVoto = TEXTOS.enviando;
    pintar(resultado);

    fetch("api/votar", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ candidato: indice })
    })
      .then(function (respuesta) {
        return respuesta.json().catch(function () { return {}; }).then(function (cuerpo) {
          votando = false;
          if (respuesta.status === 200 || respuesta.status === 409) {
            // 409: esta persona ya había votado. Mismo mensaje: no suma, pero gracias igual.
            recordarVoto(resultado);
            mensajeVoto = TEXTOS.gracias;
            var nuevo = null;
            try { if (cuerpo && cuerpo.resultado) nuevo = limpiar(cuerpo.resultado); } catch (e) { /* se pide abajo */ }
            if (nuevo) {
              pintar(nuevo);
              return;
            }
            // El voto contó pero no vino el resultado: se pinta "gracias" y se pide con el GET normal.
            pintar(resultado);
            return refrescar();
          }
          if (respuesta.status === 403) {
            // Abrió o cerró mientras tenías la página abierta: se pinta el estado real.
            mensajeVoto = "";
            return refrescar();
          }
          if (respuesta.status === 429) {
            // Límite por conexión: no se marca "ya voté", los botones siguen activos para probar desde otra red.
            mensajeVoto = (cuerpo && typeof cuerpo.mensaje === "string" && cuerpo.mensaje) ? cuerpo.mensaje : TEXTOS.limiteRed;
            pintar(resultado);
            return;
          }
          mensajeVoto = TEXTOS.errorUrna;
          pintar(resultado);
        });
      })
      .catch(function (error) {
        console.warn("Vota la próxima app:", error);
        votando = false;
        mensajeVoto = TEXTOS.errorRed;
        pintar(resultado);
      });
  }

  refrescar();
  setInterval(function () {
    if (document.visibilityState === "visible") refrescar();
  }, QUINCE_SEGUNDOS);
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") refrescar();
  });
})();

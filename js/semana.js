/* La app de la semana.
   Lee datos/semana.json y los issues públicos del repo en GitHub (sin clave)
   y pinta el nombre de la app, el día y las funciones terminadas. */
(function () {
  "use strict";

  var ZONA_POR_DEFECTO = "America/Bogota";
  var DIEZ_MINUTOS = 10 * 60 * 1000;
  var FECHA = /^\d{4}-\d{2}-\d{2}$/;

  // Fecha de hoy como texto "YYYY-MM-DD" en la zona del directo (igual para todo el público).
  function hoyEnZona(zona) {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: zona || ZONA_POR_DEFECTO,
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).format(new Date());
  }

  // Las fechas "YYYY-MM-DD" se pueden comparar como texto.
  function textoDelDia(semana, hoy) {
    var dias = (Array.isArray(semana.dias) ? semana.dias : []).filter(function (d) {
      return FECHA.test(d);
    });
    var publicacion = FECHA.test(semana.publicacion || "") ? semana.publicacion : "";
    if (!FECHA.test(hoy || "") || dias.length === 0) return "";

    var posicion = dias.indexOf(hoy);
    if (posicion !== -1) return "Día " + (posicion + 1) + " de " + dias.length;
    if (hoy < dias[0]) return "Preparando la app";
    if (publicacion) {
      if (hoy === publicacion) return "Hoy se publica";
      if (hoy > publicacion) return "¡Publicada!";
    }
    return "Hoy no hay directo";
  }

  // Para probar la lógica de días con node, sin navegador.
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { textoDelDia: textoDelDia, hoyEnZona: hoyEnZona };
  }
  if (typeof document === "undefined") return;

  var estado = document.getElementById("semana-estado");
  var contenido = document.getElementById("semana-contenido");
  if (!estado || !contenido) return;

  // Copia guardada en el navegador. try/catch: en modo privado localStorage puede fallar.
  function claveCopia(repo) {
    return "cev-semana-funciones:" + repo;
  }

  function leerCopia(repo) {
    try {
      var copia = JSON.parse(localStorage.getItem(claveCopia(repo)));
      if (copia && typeof copia.guardada === "number" && Array.isArray(copia.funciones)) return copia;
    } catch (e) { /* sin copia */ }
    return null;
  }

  function guardarCopia(repo, funciones) {
    try {
      localStorage.setItem(claveCopia(repo), JSON.stringify({ guardada: Date.now(), funciones: funciones }));
    } catch (e) { /* no se pudo guardar, no pasa nada */ }
  }

  function pedirJSON(url) {
    return fetch(url, { headers: { Accept: "application/json" } }).then(function (respuesta) {
      if (!respuesta.ok) throw new Error("Respuesta " + respuesta.status + " de " + url);
      return respuesta.json();
    });
  }

  // Solo lo que la página necesita: título, número y si está cerrada.
  function aFunciones(issues) {
    return issues
      .filter(function (issue) { return !issue.pull_request; })
      .map(function (issue) {
        return { titulo: String(issue.title || ""), numero: issue.number, cerrada: issue.state === "closed" };
      })
      .sort(function (a, b) { return a.numero - b.numero; });
  }

  function pedirFunciones(repo) {
    var copia = leerCopia(repo);
    if (copia && Date.now() - copia.guardada < DIEZ_MINUTOS) return Promise.resolve(copia.funciones);

    var url = "https://api.github.com/repos/" + repo + "/issues?state=all&per_page=100";
    return pedirJSON(url)
      .then(function (issues) {
        if (!Array.isArray(issues)) throw new Error("GitHub no devolvió una lista");
        var funciones = aFunciones(issues);
        guardarCopia(repo, funciones);
        return funciones;
      })
      .catch(function (error) {
        if (copia) {
          console.warn("La app de la semana: GitHub falló, uso la copia guardada.", error);
          return copia.funciones;
        }
        throw error;
      });
  }

  function crearFuncion(funcion) {
    var lista = funcion.cerrada;

    var item = document.createElement("li");
    item.className = "semana__funcion t-body" + (lista ? " semana__funcion--lista" : "");

    var marca = document.createElement("span");
    marca.className = "semana__marca t-label";
    marca.setAttribute("aria-hidden", "true");
    marca.textContent = lista ? "✓" : "";

    var leyenda = document.createElement("span");
    leyenda.className = "solo-lector";
    leyenda.textContent = lista ? "Lista: " : "Pendiente: ";

    var titulo = document.createElement("span");
    titulo.textContent = funcion.titulo; // textContent: el título nunca se interpreta como HTML

    item.appendChild(marca);
    item.appendChild(leyenda);
    item.appendChild(titulo);
    return item;
  }

  function pintar(semana, funciones) {
    var listas = funciones.filter(function (f) { return f.cerrada; }).length;

    document.getElementById("semana-app").textContent = semana.app;
    document.getElementById("semana-dia").textContent = textoDelDia(semana, hoyEnZona(semana.zona));
    document.getElementById("semana-cuenta").textContent = funciones.length === 0
      ? "Todavía no hay funciones publicadas."
      : listas + " de " + funciones.length + (funciones.length === 1 ? " lista" : " listas");

    var lista = document.getElementById("semana-lista");
    lista.textContent = "";
    funciones.forEach(function (f) { lista.appendChild(crearFuncion(f)); });

    estado.hidden = true;
    contenido.hidden = false;
  }

  function mostrarError(error) {
    console.warn("La app de la semana:", error);
    estado.textContent = "No pudimos cargar el avance ahora. Prueba en un rato.";
  }

  pedirJSON("datos/semana.json")
    .then(function (semana) {
      if (!semana || !/^[\w.-]+\/[\w.-]+$/.test(semana.repo || "")) {
        throw new Error("datos/semana.json no tiene un repo válido");
      }
      return pedirFunciones(semana.repo).then(function (funciones) {
        pintar(semana, funciones);
      });
    })
    .catch(mostrarError);
})();

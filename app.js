"use strict";

const STORAGE_KEY = "historialCarro";
const GEO_OPTIONS = {
  enableHighAccuracy: true,
  timeout: 15000,
  maximumAge: 0,
};

/* ---------- Almacenamiento ---------- */

function getHistorial() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const data = raw ? JSON.parse(raw) : [];
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.error("No se pudo leer el historial:", err);
    return [];
  }
}

function guardarHistorial(historial) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(historial));
}

function getHistorialOrdenado() {
  return getHistorial().slice().sort((a, b) => b.timestamp - a.timestamp);
}

function generarId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/* ---------- Utilidades ---------- */

function formatearFechaHora(timestamp) {
  const fecha = new Date(timestamp);
  const fechaTexto = fecha.toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const horaTexto = fecha.toLocaleTimeString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${fechaTexto}, ${horaTexto}`;
}

function formatearCoord(valor) {
  return Number(valor).toFixed(6);
}

function mensajeErrorGeo(error) {
  if (!error || typeof error.code === "undefined") {
    return "Ocurrió un error al obtener la ubicación.";
  }
  switch (error.code) {
    case error.PERMISSION_DENIED:
      return "Permiso de ubicación denegado. Actívalo en la configuración de tu navegador para usar Mi Carro.";
    case error.POSITION_UNAVAILABLE:
      return "No se pudo determinar tu ubicación. Verifica tu GPS o conexión.";
    case error.TIMEOUT:
      return "Se agotó el tiempo esperando tu ubicación. Intenta de nuevo.";
    default:
      return "Ocurrió un error al obtener la ubicación.";
  }
}

function obtenerPosicionActual() {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject({ mensaje: "Tu navegador no soporta geolocalización." });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (posicion) => resolve(posicion),
      (error) => reject({ mensaje: mensajeErrorGeo(error) }),
      GEO_OPTIONS
    );
  });
}

/* ---------- Toasts ---------- */

function mostrarToast(mensaje, tipo = "info") {
  const region = document.getElementById("toast-region");
  const toast = document.createElement("div");
  toast.className = `toast ${tipo}`;
  toast.textContent = mensaje;
  region.appendChild(toast);
  setTimeout(() => toast.remove(), 4500);
}

/* ---------- Render: última ubicación ---------- */

function renderUltimaUbicacion() {
  const contenedor = document.getElementById("last-location-content");
  const btnRegresar = document.getElementById("btn-return");
  const historial = getHistorialOrdenado();

  if (historial.length === 0) {
    contenedor.innerHTML = '<p class="empty-state">Aún no has guardado ninguna ubicación.</p>';
    btnRegresar.disabled = true;
    return;
  }

  const ultima = historial[0];
  btnRegresar.disabled = false;

  contenedor.innerHTML = `
    <div class="location-info">
      ${ultima.nota ? `<div class="location-note">${escapeHtml(ultima.nota)}</div>` : '<div class="location-note">Sin nota</div>'}
      <div class="location-meta">${formatearFechaHora(ultima.timestamp)} · Precisión: ±${Math.round(ultima.precision)} m</div>
      <div class="location-coords">${formatearCoord(ultima.lat)}, ${formatearCoord(ultima.lng)}</div>
    </div>
  `;
}

/* ---------- Render: historial ---------- */

function renderHistorial() {
  const lista = document.getElementById("history-list");
  const btnEliminarTodo = document.getElementById("btn-clear-all");
  const historial = getHistorialOrdenado();

  btnEliminarTodo.disabled = historial.length === 0;

  if (historial.length === 0) {
    lista.innerHTML = '<li class="empty-state">No hay estacionamientos guardados todavía.</li>';
    return;
  }

  lista.innerHTML = historial
    .map(
      (registro) => `
      <li class="history-item" data-id="${registro.id}">
        <div class="history-item-top">
          <span class="history-date">${formatearFechaHora(registro.timestamp)}</span>
          <span class="history-accuracy">±${Math.round(registro.precision)} m</span>
        </div>
        ${registro.nota ? `<div class="history-note">${escapeHtml(registro.nota)}</div>` : ""}
        <div class="history-coords">${formatearCoord(registro.lat)}, ${formatearCoord(registro.lng)}</div>
        <div class="history-item-actions">
          <button class="btn btn-secondary btn-small" data-accion="ver-mapa" data-id="${registro.id}" type="button">Ver en mapa</button>
          <button class="btn btn-primary btn-small" data-accion="navegar" data-id="${registro.id}" type="button">Navegar</button>
          <button class="btn btn-danger-outline btn-small" data-accion="eliminar" data-id="${registro.id}" type="button">Eliminar</button>
        </div>
      </li>
    `
    )
    .join("");
}

function escapeHtml(texto) {
  const div = document.createElement("div");
  div.textContent = texto;
  return div.innerHTML;
}

function renderTodo() {
  renderUltimaUbicacion();
  renderHistorial();
}

/* ---------- Guardar ubicación ---------- */

async function handleGuardar() {
  const btn = document.getElementById("btn-save");
  const notaInput = document.getElementById("note-input");

  btn.disabled = true;
  btn.textContent = "Obteniendo ubicación...";

  try {
    const posicion = await obtenerPosicionActual();
    const registro = {
      id: generarId(),
      lat: posicion.coords.latitude,
      lng: posicion.coords.longitude,
      precision: posicion.coords.accuracy,
      timestamp: Date.now(),
      nota: notaInput.value.trim(),
    };

    const historial = getHistorial();
    historial.push(registro);
    guardarHistorial(historial);

    notaInput.value = "";
    renderTodo();
    mostrarToast("Ubicación guardada correctamente.", "success");
  } catch (err) {
    mostrarToast(err.mensaje || "No se pudo guardar la ubicación.", "error");
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<span aria-hidden="true">📍</span> Guardar ubicación actual';
  }
}

/* ---------- Eliminar registros ---------- */

function eliminarRegistro(id) {
  const historial = getHistorial().filter((r) => r.id !== id);
  guardarHistorial(historial);
  renderTodo();
  mostrarToast("Registro eliminado.", "info");
}

function eliminarTodoElHistorial() {
  guardarHistorial([]);
  renderTodo();
  mostrarToast("Historial eliminado por completo.", "info");
}

/* ---------- Google Maps ---------- */

function abrirUbicacionEnMapa(registro) {
  const url = `https://www.google.com/maps/search/?api=1&query=${registro.lat},${registro.lng}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

function construirUrlDirecciones(modo, origen, destino) {
  const travelmode = modo === "caminando" ? "walking" : "driving";
  return `https://www.google.com/maps/dir/?api=1&origin=${origen.lat},${origen.lng}&destination=${destino.lat},${destino.lng}&travelmode=${travelmode}`;
}

let registroDestinoActual = null;

function abrirModalRegreso(registro) {
  registroDestinoActual = registro;
  document.getElementById("modal-overlay").classList.remove("hidden");
}

function cerrarModalRegreso() {
  document.getElementById("modal-overlay").classList.add("hidden");
  registroDestinoActual = null;
}

async function confirmarModoRegreso(modo) {
  const destino = registroDestinoActual;
  cerrarModalRegreso();

  if (!destino) return;

  mostrarToast("Obteniendo tu ubicación actual...", "info");

  try {
    const posicion = await obtenerPosicionActual();
    const origen = {
      lat: posicion.coords.latitude,
      lng: posicion.coords.longitude,
    };
    const url = construirUrlDirecciones(modo, origen, destino);
    window.open(url, "_blank", "noopener,noreferrer");
  } catch (err) {
    mostrarToast(err.mensaje || "No se pudo obtener tu ubicación actual.", "error");
  }
}

/* ---------- Confirmar eliminar todo ---------- */

function abrirModalConfirmarEliminarTodo() {
  document.getElementById("confirm-overlay").classList.remove("hidden");
}

function cerrarModalConfirmarEliminarTodo() {
  document.getElementById("confirm-overlay").classList.add("hidden");
}

/* ---------- Eventos ---------- */

function inicializarEventos() {
  document.getElementById("btn-save").addEventListener("click", handleGuardar);

  document.getElementById("btn-return").addEventListener("click", () => {
    const ultima = getHistorialOrdenado()[0];
    if (ultima) abrirModalRegreso(ultima);
  });

  document.getElementById("btn-walking").addEventListener("click", () => confirmarModoRegreso("caminando"));
  document.getElementById("btn-driving").addEventListener("click", () => confirmarModoRegreso("carro"));
  document.getElementById("btn-modal-cancel").addEventListener("click", cerrarModalRegreso);
  document.getElementById("modal-overlay").addEventListener("click", (e) => {
    if (e.target.id === "modal-overlay") cerrarModalRegreso();
  });

  document.getElementById("btn-clear-all").addEventListener("click", abrirModalConfirmarEliminarTodo);
  document.getElementById("btn-confirm-delete").addEventListener("click", () => {
    eliminarTodoElHistorial();
    cerrarModalConfirmarEliminarTodo();
  });
  document.getElementById("btn-confirm-cancel").addEventListener("click", cerrarModalConfirmarEliminarTodo);
  document.getElementById("confirm-overlay").addEventListener("click", (e) => {
    if (e.target.id === "confirm-overlay") cerrarModalConfirmarEliminarTodo();
  });

  document.getElementById("history-list").addEventListener("click", (e) => {
    const boton = e.target.closest("button[data-accion]");
    if (!boton) return;

    const id = boton.dataset.id;
    const accion = boton.dataset.accion;
    const registro = getHistorial().find((r) => r.id === id);
    if (!registro) return;

    if (accion === "ver-mapa") {
      abrirUbicacionEnMapa(registro);
    } else if (accion === "navegar") {
      abrirModalRegreso(registro);
    } else if (accion === "eliminar") {
      eliminarRegistro(id);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      cerrarModalRegreso();
      cerrarModalConfirmarEliminarTodo();
    }
  });
}

/* ---------- PWA: service worker e instalación ---------- */

function registrarServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch((err) => {
      console.error("No se pudo registrar el service worker:", err);
    });
  });
}

let eventoInstalacionDiferido = null;

function inicializarInstalacionPWA() {
  const btnInstalar = document.getElementById("btn-install");

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    eventoInstalacionDiferido = e;
    btnInstalar.classList.remove("hidden");
  });

  btnInstalar.addEventListener("click", async () => {
    if (!eventoInstalacionDiferido) return;
    eventoInstalacionDiferido.prompt();
    const resultado = await eventoInstalacionDiferido.userChoice;
    if (resultado.outcome === "accepted") {
      mostrarToast("¡Mi Carro se está instalando!", "success");
    }
    eventoInstalacionDiferido = null;
    btnInstalar.classList.add("hidden");
  });

  window.addEventListener("appinstalled", () => {
    btnInstalar.classList.add("hidden");
    mostrarToast("Mi Carro se instaló correctamente.", "success");
  });
}

/* ---------- Inicio ---------- */

document.addEventListener("DOMContentLoaded", () => {
  if (!("geolocation" in navigator)) {
    mostrarToast("Tu navegador no soporta geolocalización. Algunas funciones no estarán disponibles.", "error");
  }
  inicializarEventos();
  inicializarInstalacionPWA();
  registrarServiceWorker();
  renderTodo();
});

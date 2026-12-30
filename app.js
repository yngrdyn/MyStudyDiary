const CLAVE_SESIONES = "diario-de-estudio-sesiones";

const formulario = document.querySelector("#formulario");
const campoFecha = document.querySelector("#fecha");
const campoTema = document.querySelector("#tema");
const campoMinutos = document.querySelector("#minutos");
const mensajeError = document.querySelector("#error");
const listaSesiones = document.querySelector("#lista-sesiones");
const sinSesiones = document.querySelector("#sin-sesiones");
const numeroRacha = document.querySelector("#racha");
const textoDias = document.querySelector("#texto-dias");

// Construimos la fecha con componentes locales, sin convertirla a UTC.
function fechaLocal(fecha) {
  const año = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${año}-${mes}-${dia}`;
}

function cargarSesiones() {
  try {
    const datos = localStorage.getItem(CLAVE_SESIONES);
    const guardadas = datos ? JSON.parse(datos) : [];
    return Array.isArray(guardadas) ? guardadas : [];
  } catch (error) {
    mensajeError.textContent = "No se han podido cargar las sesiones guardadas.";
    return [];
  }
}

let sesiones = cargarSesiones();
campoFecha.value = fechaLocal(new Date());

function calcularRacha() {
  const diasEstudiados = new Set(sesiones.map((sesion) => sesion.fecha));
  const dia = new Date();
  dia.setHours(0, 0, 0, 0);

  // Si hoy aún no hay sesión, empezamos a contar desde ayer.
  if (!diasEstudiados.has(fechaLocal(dia))) {
    dia.setDate(dia.getDate() - 1);
  }

  let racha = 0;
  while (diasEstudiados.has(fechaLocal(dia))) {
    racha++;
    dia.setDate(dia.getDate() - 1);
  }
  return racha;
}

function mostrarSesiones() {
  listaSesiones.replaceChildren();
  sinSesiones.hidden = sesiones.length > 0;

  // Las fechas en formato AAAA-MM-DD se pueden ordenar como texto.
  const ordenadas = [...sesiones].sort((a, b) => b.fecha.localeCompare(a.fecha));

  for (const sesion of ordenadas) {
    const elemento = document.createElement("li");
    elemento.className = "sesion";

    const detalles = document.createElement("div");
    const tema = document.createElement("p");
    tema.className = "sesion-tema";
    tema.textContent = sesion.tema;

    const fecha = document.createElement("p");
    fecha.className = "sesion-fecha";
    const [año, mes, dia] = sesion.fecha.split("-");
    fecha.textContent = `${dia}/${mes}/${año}`;

    const minutos = document.createElement("span");
    minutos.className = "sesion-minutos";
    minutos.textContent = `${sesion.minutos} min`;

    detalles.append(tema, fecha);
    elemento.append(detalles, minutos);
    listaSesiones.append(elemento);
  }

  const racha = calcularRacha();
  numeroRacha.textContent = racha;
  textoDias.textContent = racha === 1 ? "día" : "días";
}

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();
  mensajeError.textContent = "";

  const tema = campoTema.value.trim();
  const minutos = Number(campoMinutos.value);
  if (!tema || !Number.isFinite(minutos) || minutos <= 0) {
    mensajeError.textContent = "Escribe un tema y unos minutos mayores que 0.";
    return;
  }

  const nuevaSesion = { fecha: campoFecha.value, tema, minutos };
  const nuevasSesiones = [nuevaSesion, ...sesiones];

  try {
    localStorage.setItem(CLAVE_SESIONES, JSON.stringify(nuevasSesiones));
  } catch (error) {
    mensajeError.textContent = "No se ha podido guardar la sesión en este navegador.";
    return;
  }

  sesiones = nuevasSesiones;
  formulario.reset();
  campoFecha.value = fechaLocal(new Date());
  mostrarSesiones();
});

mostrarSesiones();

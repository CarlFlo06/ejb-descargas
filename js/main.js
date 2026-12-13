/* Acceso visual solamente: protege de miradas casuales, no de alguien que lea el código.
La seguridad real es la clave de cada paquete, que nunca se publica aquí. */
const ACCESO = {
  sal: "4U7833ZTCPE8EGJ6",
  hash: "90d7a595cc8b0814321df885dbd2e519e7223eb10dda368ae7993f3322400b5c",
};
async function sha256(texto) {
  const datos = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(texto),
  );
  return Array.from(new Uint8Array(datos), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}
const LIMITE =
  30 *
  60 *
  1000; /* la sesión se cierra sola tras 30 minutos sin usar la página */
let ultimo = Date.now();
function mostrar() {
  document.getElementById("login").style.display = "none";
  document.getElementById("contenido").style.display = "block";
  document.getElementById("salir").style.display = "inline-block";
  ultimo = Date.now();
}
function cerrarSesion(motivo) {
  sessionStorage.removeItem("ejb-acceso");
  document.getElementById("contenido").style.display = "none";
  document.getElementById("salir").style.display = "none";
  document.getElementById("login").style.display = "block";
  const campo = document.getElementById("clave");
  campo.value = "";
  document.getElementById("error").textContent = "";
  document.getElementById("aviso").textContent = motivo;
  campo.focus();
}
document
  .getElementById("salir")
  .addEventListener("click", () => cerrarSesion("Sesión cerrada."));
["click", "keydown", "mousemove", "touchstart", "scroll"].forEach((ev) =>
  document.addEventListener(
    ev,
    () => {
      ultimo = Date.now();
    },
    { passive: true },
  ),
);
setInterval(() => {
  if (sessionStorage.getItem("ejb-acceso") && Date.now() - ultimo > LIMITE)
    cerrarSesion(
      "La sesión se cerró por inactividad. Ingrese la clave otra vez.",
    );
}, 30000);
if (sessionStorage.getItem("ejb-acceso") === ACCESO.hash) mostrar();
document.getElementById("f-login").addEventListener("submit", async (e) => {
  e.preventDefault();
  const campo = document.getElementById("clave");
  if ((await sha256(ACCESO.sal + campo.value)) === ACCESO.hash) {
    sessionStorage.setItem("ejb-acceso", ACCESO.hash);
    document.getElementById("aviso").textContent = "";
    mostrar();
  } else {
    document.getElementById("error").textContent = "Clave incorrecta.";
    campo.select();
  }
});

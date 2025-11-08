// Inicializa EmailJS con tu Public Key (la consigues en tu panel de EmailJS)
(function() {
  emailjs.init("TU_PUBLIC_KEY_AQUI"); // reemplaza esto con tu public key real
})();

// Función para enviar el correo de confirmación
function sendReservationEmail(event) {
  event.preventDefault(); // evita recargar la página al enviar el formulario

  // Capturar los valores desde el formulario
  const nombre = document.getElementById("nombre").value;
  const vuelo = document.getElementById("vuelo").value;
  const destino = document.getElementById("destino").value;
  const asiento = document.getElementById("asiento").value;
  const fecha = document.getElementById("fecha").value;
  const codigo = document.getElementById("codigo").value;
  const email = document.getElementById("email").value;

  // Enviar el correo con EmailJS
  emailjs.send("service_hnel9ss", "template_nhpf84p", {
    nombre: nombre,
    vuelo: vuelo,
    destino: destino,
    asiento: asiento,
    fecha: fecha,
    codigo: codigo,
    mensaje: "Tu vuelo ha sido confirmado con éxito.",
    email: email
  })
  .then(function(response) {
    alert("✈️ ¡Tu reserva ha sido confirmada! Se envió un correo a " + email);
    console.log("Éxito:", response.status, response.text);
  })
  .catch(function(error) {
    alert("❌ Error al enviar el correo. Revisa la consola.");
    console.error("Error:", error);
  });
}

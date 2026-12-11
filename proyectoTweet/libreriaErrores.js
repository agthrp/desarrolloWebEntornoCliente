// ==========================================
// LIBRERÍA PARA MOSTRAR MENSAJES DE ERROR
// ==========================================

// Exportamos la función para poder importarla en otros archivos JS.
// Usamos parámetros por defecto para poder llamarla solo con el mensaje: mostrarError('...')
export function mostrarError(
  mensaje,
  contenedor = document.querySelector('.main-container'),
  tiempo = 3000
) {
  // Si ya existe un mensaje de error en pantalla, lo borramos para no acumular varios
  const alertaPrevia = document.querySelector('.alerta-error');
  if (alertaPrevia) {
    alertaPrevia.remove();
  }

  // Creamos el párrafo para el error
  const mensajeError = document.createElement('p');
  mensajeError.textContent = mensaje.toUpperCase();
  mensajeError.classList.add('alerta-error');

  // Le damos estilos básicos para que destaque en rojo
  mensajeError.style.backgroundColor = 'red';
  mensajeError.style.color = 'white';
  mensajeError.style.textAlign = 'center';
  mensajeError.style.padding = '12px';
  mensajeError.style.marginTop = '20px';
  mensajeError.style.fontWeight = 'bold';
  mensajeError.style.borderRadius = '6px';

  // Insertamos el mensaje en el contenedor
  contenedor.appendChild(mensajeError);

  // Temporizador: eliminamos el mensaje automáticamente tras los milisegundos indicados
  setTimeout(() => {
    mensajeError.remove();
  }, tiempo);
}
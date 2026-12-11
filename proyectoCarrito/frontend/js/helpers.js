// IDEA: Vaciar un contenedor HTML rápido (Hito 5 y 8)
// PISTA: while + .firstChild + .removeChild()
export const limpiarHTML = (contenedor) => {
  while (contenedor.firstChild) {
    contenedor.removeChild(contenedor.firstChild);
  }
};

// IDEA: CARGAR el carrito guardado en el navegador (Hito 7)
// PISTA: JSON.parse + localStorage.getItem('carrito') + || [] (si está vacío, devuelve [])
export const obtenerCarritoStorage = () => {
  return JSON.parse(localStorage.getItem('carrito')) || [];
};

// IDEA: GUARDAR el carrito en el navegador como texto (Hito 7)
// PISTA: localStorage.setItem('carrito', JSON.stringify(carrito))
export const guardarCarritoStorage = (carrito) => {
  localStorage.setItem('carrito', JSON.stringify(carrito));
};

// IDEA: Calcular el precio total sumando (precio * cantidad) de cada curso (Hito 11)
// PISTA: .reduce((acumulado, { precio, cantidad }) => ..., 0)
export const calcularTotalCarrito = (carrito) => {
  return carrito.reduce(
    (acumulado, { precio, cantidad }) => acumulado + precio * cantidad,
    0
  );
};

// IDEA: Contar cuántos cursos hay en total para el numerito del icono del carrito
// PISTA: .reduce((acumulado, { cantidad }) => ..., 0)
export const calcularCantidadTotal = (carrito) => {
  return carrito.reduce((acumulado, { cantidad }) => acumulado + cantidad, 0);
};
// PISTA: Importamos nuestras funciones desde helpers.js (Hito 8)
import {
    limpiarHTML,
    obtenerCarritoStorage,
    guardarCarritoStorage,
    calcularTotalCarrito,
    calcularCantidadTotal
} from './helpers.js';

// ==========================================
// 1. VARIABLES Y SELECTORES DEL DOM (HITO 1)
// ==========================================
// PISTA: document.querySelector('#id') o ('.clase') para coger elementos del HTML
const contenedorCursos = document.querySelector('#contenedor-cursos');
const listaCarrito = document.querySelector('#lista-carrito');
const contadorCarrito = document.querySelector('#contador-carrito');
const totalCarrito = document.querySelector('#total-carrito');
const btnVaciarCarrito = document.querySelector('#vaciar-carrito');
const inputBuscador = document.querySelector('#buscador');
const formularioBusqueda = document.querySelector('.search');
const dialogCarrito = document.querySelector('#dialog-carrito');

let articulosCarrito = [];  // Cursos que hay dentro del carrito
let cursosDisponibles = []; // Todos los cursos que vinieron del servidor

// ==========================================
// 2. EVENT LISTENERS (HITO 2)
// ==========================================
// PISTA: Un solo listener en los contenedores padre (DELEGACIÓN)
const cargarEventListeners = () => {
    document.addEventListener('DOMContentLoaded', iniciarApp);
    contenedorCursos.addEventListener('click', agregarCurso);
    listaCarrito.addEventListener('click', gestionarAccionesCarrito);
    btnVaciarCarrito.addEventListener('click', vaciarCarrito);
    inputBuscador.addEventListener('input', filtrarCursos);
    formularioBusqueda.addEventListener('submit', (e) => e.preventDefault());
};

// ==========================================
// 3. FUNCIONES
// ==========================================

// IDEA: Al abrir la web -> carga localStorage, pinta el carrito y pide los cursos al servidor
const iniciarApp = () => {
    articulosCarrito = obtenerCarritoStorage();
    renderizarCarrito();
    cargarCursosDesdeServidor();
};

// IDEA: Traer los cursos del servidor (Hito 9 - Promesa)
// PISTA: fetch('/api/cursos') -> .then(res => res.json()) -> .then(cursos => ...) -> .catch()
const cargarCursosDesdeServidor = () => {
    fetch('/api/cursos')
        .then((respuesta) => {
            if (!respuesta.ok) throw new Error('Error al cargar los cursos');
            return respuesta.json();
        })
        .then((cursos) => {
            cursosDisponibles = cursos;
            renderizarCursos(cursosDisponibles);
        })
        .catch((error) => console.error(error));
};

// IDEA: Pintar las tarjetas de cursos en pantalla
// PISTA: limpiarHTML -> si length === 0 mensaje -> forEach + createElement + innerHTML + appendChild
const renderizarCursos = (cursos) => {
    limpiarHTML(contenedorCursos);

    // HITO 12: Si el buscador no encuentra nada, mostramos aviso
    if (cursos.length === 0) {
        const mensaje = document.createElement('p');
        mensaje.textContent = 'No hay resultados para tu búsqueda.';
        contenedorCursos.appendChild(mensaje);
        return;
    }

    cursos.forEach(({ src, titulo, author, precioAlto, precioBajo, id }) => {
        const card = document.createElement('article');
        card.className = 'card';
        card.innerHTML = `
      <img class="card__image" src="${src}" alt="${titulo}" />
      <div class="card__body">
        <h3 class="card__title">${titulo}</h3>
        <p class="card__author">${author}</p>
        <img class="card__rating" src="img/estrellas.png" alt="Valoración del curso" />
        <p class="card__price">
          <span class="card__price-old">${precioAlto}</span>
          <span class="card__price-current">${precioBajo}</span>
        </p>
        <a href="#" class="btn btn--primary btn--block agregar-carrito" data-id="${id}">
          Agregar al carrito
        </a>
      </div>
    `;
        contenedorCursos.appendChild(card);
    });
};

// IDEA: Detectar clic en "Agregar al carrito" (DELEGACIÓN + TRAVERSING)
// PISTA: e.target.classList.contains('agregar-carrito') + e.preventDefault() + .parentElement.parentElement
const agregarCurso = (e) => {
    if (!e.target.classList.contains('agregar-carrito')) return;
    e.preventDefault();

    // Subimos 2 niveles desde el botón <a> hasta toda la tarjeta <article>
    const cursoSeleccionado = e.target.parentElement.parentElement;
    const infoCurso = leerDatosCurso(cursoSeleccionado);

    insertarEnCarrito(infoCurso);
    renderizarCarrito(); // REGLA DE ORO: siempre renderizar tras cambiar el array
};

// IDEA: Sacar imagen, título, precio (en número) y data-id de la tarjeta
const leerDatosCurso = (curso) => ({
    imagen: curso.querySelector('.card__image').src,
    titulo: curso.querySelector('.card__title').textContent,
    precio: Number(
        curso.querySelector('.card__price-current').textContent.replace('$', '')
    ),
    id: curso.querySelector('.agregar-carrito').getAttribute('data-id'),
    cantidad: 1
});

// IDEA: Añadir curso sin repetirlo (Hito 3 y 6)
// PISTA: .some() (¿existe?) -> SI: .map() sumando +1 con ...curso | NO: [...articulosCarrito, infoCurso]
const insertarEnCarrito = (infoCurso) => {
    const existe = articulosCarrito.some((curso) => curso.id === infoCurso.id);

    if (existe) {
        articulosCarrito = articulosCarrito.map((curso) =>
            curso.id === infoCurso.id
                ? { ...curso, cantidad: curso.cantidad + 1 }
                : curso
        );
    } else {
        articulosCarrito = [...articulosCarrito, infoCurso];
    }
};

// IDEA: Detectar clic en borrar (X), sumar (+) o restar (-) dentro del carrito (DELEGACIÓN)
// PISTA: target.classList.contains(...) + target.getAttribute('data-id')
const gestionarAccionesCarrito = (e) => {
    const { target } = e;

    if (target.classList.contains('borrar-curso')) {
        e.preventDefault();
        eliminarCurso(target.getAttribute('data-id'));
    } else if (target.classList.contains('btn-sumar')) {
        actualizarCantidad(target.getAttribute('data-id'), 1);
    } else if (target.classList.contains('btn-restar')) {
        actualizarCantidad(target.getAttribute('data-id'), -1);
    }
};

// IDEA: Eliminar un curso del carrito (Hito 4)
// PISTA: .filter() quedándote con todos MENOS (!==) el cursoId + renderizarCarrito()
const eliminarCurso = (cursoId) => {
    articulosCarrito = articulosCarrito.filter((curso) => curso.id !== cursoId);
    renderizarCarrito();
};

// IDEA: Sumar (+1) o restar (-1) cantidad; si llega a 0 se borra solo (Hito 11)
// PISTA: .map() para cambiar cantidad + .filter(cantidad > 0) + renderizarCarrito()
const actualizarCantidad = (cursoId, cambio) => {
    articulosCarrito = articulosCarrito
        .map((curso) =>
            curso.id === cursoId
                ? { ...curso, cantidad: curso.cantidad + cambio }
                : curso
        )
        .filter((curso) => curso.cantidad > 0);

    renderizarCarrito();
};

// IDEA: Vaciar todo el carrito y sacar la ventana de confirmación (Hito 5 y 10)
// PISTA: articulosCarrito = [] + renderizarCarrito() + mostrarDialogConfirmacion()
const vaciarCarrito = (e) => {
    e.preventDefault();
    if (articulosCarrito.length === 0) return;

    articulosCarrito = [];
    renderizarCarrito();
    mostrarDialogConfirmacion();
};

// IDEA: Abrir <dialog> y cerrarlo automáticamente a los 2.5 segundos (Hito 10)
// PISTA: .showModal() + setTimeout(() => .close(), 2500)
const mostrarDialogConfirmacion = () => {
    dialogCarrito.showModal();
    setTimeout(() => {
        dialogCarrito.close();
    }, 2500);
};

// IDEA: Dibujar el carrito, actualizar el total/contador y guardar en localStorage
// PISTA: limpiarHTML -> forEach -> calcularTotal -> guardarCarritoStorage
const renderizarCarrito = () => {
    limpiarHTML(listaCarrito);

    articulosCarrito.forEach(({ imagen, titulo, precio, cantidad, id }) => {
        const item = document.createElement('li');
        item.className = 'cart__item';
        item.innerHTML = `
      <img class="cart__item-img" src="${imagen}" alt="${titulo}" />
      <span class="cart__item-title">${titulo}</span>
      <span class="cart__item-price">$${precio.toFixed(2)}</span>
      <div class="cart__item-qty">
        <button type="button" class="btn-restar" data-id="${id}">-</button>
        <span>${cantidad}</span>
        <button type="button" class="btn-sumar" data-id="${id}">+</button>
      </div>
      <a href="#" class="borrar-curso" data-id="${id}">X</a>
    `;
        listaCarrito.appendChild(item);
    });

    const total = calcularTotalCarrito(articulosCarrito);
    const cantidadTotal = calcularCantidadTotal(articulosCarrito);

    totalCarrito.textContent = `$${total.toFixed(2)}`;
    contadorCarrito.textContent = cantidadTotal > 0 ? cantidadTotal : '';
    btnVaciarCarrito.disabled = articulosCarrito.length === 0;

    // Guardamos siempre en localStorage al final de renderizar
    guardarCarritoStorage(articulosCarrito);
};

// IDEA: Buscador en tiempo real (Hito 12)
// PISTA: e.target.value.trim().toLowerCase() + .filter() + .includes() + renderizarCursos()
const filtrarCursos = (e) => {
    const termino = e.target.value.trim().toLowerCase();
    const cursosFiltrados = cursosDisponibles.filter(
        ({ titulo, author }) =>
            titulo.toLowerCase().includes(termino) ||
            author.toLowerCase().includes(termino)
    );
    renderizarCursos(cursosFiltrados);
};

// Arranca todos los eventos
cargarEventListeners();
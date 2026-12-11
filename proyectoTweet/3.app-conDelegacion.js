// Importamos la función desde nuestra librería propia
import { mostrarError } from './libreriaErrores.js';
import { sincronizarStorage } from './storage.js';

// ==========================================
// 1. VARIABLES Y SELECTORES DEL DOM
// ==========================================
const formulario = document.querySelector('#formulario');
const listaTweets = document.querySelector('#lista-tweets');
const btnResetear = document.querySelector('.btn--reset');

// Array donde guardaremos los objetos tweet con formato: { id, texto }
let tweets = [];


// ==========================================
// 2. EVENT LISTENERS (ESCUCHADORES DE EVENTOS)
// ==========================================
cargarEventListeners();

function cargarEventListeners() {
  // Al enviar el formulario, ejecutamos la función para agregar un tweet
  formulario.addEventListener('submit', agregarTweet);

  // Delegación de eventos: escuchamos los clics en todo el <ul> en lugar de botón por botón
  listaTweets.addEventListener('click', borrarTweet);

  // Al pulsar el botón "Resetear", borramos todo
  btnResetear.addEventListener('click', resetearTweets);

  // Al cargar la página por completo, recuperamos los tweets guardados en localStorage
  document.addEventListener('DOMContentLoaded', () => {
    tweets = JSON.parse(localStorage.getItem('tweets')) || [];
    crearHTML();
  });
}


// ==========================================
// 3. FUNCIONES PRINCIPALES
// ==========================================

// Añade un nuevo tweet al array y actualiza la vista y el storage
function agregarTweet(e) {
  // Evitamos que el formulario recargue la página al enviarse
  e.preventDefault();

  // Leemos el valor del textarea y quitamos espacios innecesarios
  const textoTweet = document.querySelector('#tweet').value.trim();

  // Validación: si está vacío, llamamos a nuestra librería de errores
  if (textoTweet === '') {
    mostrarError('Un mensaje no puede ir vacío');
    return;
  }
  
  // Creamos el objeto tweet con dos atributos: id único y texto
  const tweetObj = {
    id: Date.now(),
    texto: textoTweet
  };

  // Añadimos el objeto tweet a nuestro array
  tweets.push(tweetObj);

  // Volvemos a generar el HTML con el nuevo tweet incluido
  crearHTML();

  // Limpiamos el campo de texto del formulario
  formulario.reset();
}

// Pinta los tweets del array en el HTML y sincroniza con localStorage
function crearHTML() {
  limpiarHTML();

  tweets.forEach((tweet) => {
    // 1. Creamos el elemento <li> con el texto del tweet
    const li = document.createElement('li');
    li.textContent = tweet.texto;

    // 2. Creamos el botón de eliminar ('X')
    const btnBorrar = document.createElement('a');
    btnBorrar.classList.add('borrar-tweet');
    btnBorrar.textContent = 'X';
    btnBorrar.dataset.id = tweet.id;

    // 3. Metemos el botón dentro del <li> y el <li> dentro de la lista <ul>
    li.appendChild(btnBorrar);
    listaTweets.appendChild(li);
  });

  // Guardamos el estado actual del array en localStorage
  sincronizarStorage();
}

// Guarda el array de tweets en localStorage convertido a texto JSON
//function sincronizarStorage() {
//  localStorage.setItem('tweets', JSON.stringify(tweets));
//}

// Elimina un tweet concreto usando delegación de eventos
function borrarTweet(e) {
  if (e.target.classList.contains('borrar-tweet')) {
    const idTweet = Number(e.target.dataset.id);

    // Filtramos el array dejando fuera el tweet que coincide con ese ID
    tweets = tweets.filter((tweet) => tweet.id !== idTweet);

    crearHTML();
  }
}

// Vacía por completo el array, la vista HTML y localStorage
function resetearTweets() {
  tweets = [];
  limpiarHTML();
  localStorage.removeItem('tweets');
}

// Elimina todos los nodos hijos de la lista <ul> para evitar duplicados
function limpiarHTML() {
  while (listaTweets.firstChild) {
    listaTweets.removeChild(listaTweets.firstChild);
  }
}
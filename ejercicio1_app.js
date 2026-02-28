// URL de la API que vamos a consultar
const API_URL = 'https://jsonplaceholder.typicode.com/photos';

// Aquí guardamos todas las fotos que devuelve la API
let todasLasFotos = [];

// Control de paginación
let paginaActual = 1;
const FOTOS_POR_PAGINA = 20;

// Esta función se llama al hacer clic en "Cargar Fotos"
async function cargarFotos() {
  const btn = document.getElementById('btnCargar');
  const status = document.getElementById('status');
  const galeria = document.getElementById('galeria');
  const cantidad = parseInt(document.getElementById('inputCantidad').value) || 20;

  if (cantidad < 10 || cantidad > 100) {
    alert('Ingresa un número entre 10 y 100');
    return;
  }

  // Reseteamos la pantalla antes de cargar
  btn.disabled = true;
  btn.textContent = 'Cargando...';
  galeria.innerHTML = '';
  document.getElementById('paginacion').innerHTML = '';
  paginaActual = 1;

  status.innerHTML = '<div class="spinner"></div><p>Contactando la API...</p>';
  status.style.display = 'block';

  try {
    // fetch() hace la petición HTTP a la API
    // El parámetro _limit le dice cuántos resultados queremos
    const respuesta = await fetch(`${API_URL}?_limit=${cantidad}`);

    // Si el servidor devolvió error (404, 500, etc.)
    if (!respuesta.ok) {
      throw new Error(`Error del servidor: ${respuesta.status}`);
    }

    // .json() convierte el texto de respuesta en un array de objetos
    todasLasFotos = await respuesta.json();

    status.innerHTML = `<p>✅ ${todasLasFotos.length} fotos cargadas</p>`;

    // Esperamos un momento para que el usuario vea el mensaje
    setTimeout(() => {
      status.style.display = 'none';
      mostrarPagina(paginaActual);
    }, 1000);

  } catch (error) {
    status.innerHTML = `<p>❌ ${error.message}</p>`;
    console.error(error);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Cargar Fotos';
  }
}

// Muestra las fotos de una página específica
function mostrarPagina(numeroPagina) {
  const galeria = document.getElementById('galeria');
  galeria.innerHTML = '';

  // Calculamos qué fotos le tocan a esta página
  const inicio = (numeroPagina - 1) * FOTOS_POR_PAGINA;
  const fin = inicio + FOTOS_POR_PAGINA;
  const fotosDeEstaPagina = todasLasFotos.slice(inicio, fin);

  fotosDeEstaPagina.forEach((foto, index) => {
    const tarjeta = document.createElement('div');
    tarjeta.className = 'tarjeta';
    // Pequeño delay para que aparezcan en cascada
    tarjeta.style.animationDelay = `${index * 40}ms`;

    // Extraemos el color de fondo desde la URL de la imagen
    // La URL tiene formato: https://via.placeholder.com/600/a1b2c3
    // Donde a1b2c3 es el color en hexadecimal
    const colorHex = foto.url.split('/').pop() || '333333';

    tarjeta.innerHTML = `
      <div class="tarjeta-imagen" style="background-color:#${colorHex}">
        <img
          src="${foto.thumbnailUrl}"
          alt="${foto.title}"
          loading="lazy"
        />
      </div>
      <div class="tarjeta-cuerpo">
        <div class="tarjeta-id">Foto #${foto.id}</div>
        <div class="tarjeta-titulo">${foto.title}</div>
        <span class="tarjeta-album">📁 Álbum ${foto.albumId}</span>
      </div>
    `;

    galeria.appendChild(tarjeta);
  });

  construirPaginacion();
}

// Crea los botones de "Anterior" y "Siguiente"
function construirPaginacion() {
  const paginacion = document.getElementById('paginacion');
  const totalPaginas = Math.ceil(todasLasFotos.length / FOTOS_POR_PAGINA);

  paginacion.innerHTML = `
    <button onclick="cambiarPagina(-1)" ${paginaActual === 1 ? 'disabled' : ''}>← Anterior</button>
    <span>Página ${paginaActual} de ${totalPaginas}</span>
    <button onclick="cambiarPagina(1)" ${paginaActual === totalPaginas ? 'disabled' : ''}>Siguiente →</button>
  `;
}

function cambiarPagina(direccion) {
  const totalPaginas = Math.ceil(todasLasFotos.length / FOTOS_POR_PAGINA);
  paginaActual = Math.max(1, Math.min(totalPaginas, paginaActual + direccion));
  mostrarPagina(paginaActual);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Cargamos automáticamente cuando se abre la página
window.addEventListener('DOMContentLoaded', cargarFotos);

// URL del endpoint de clima actual de OpenWeatherMap
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

// Aquí guardamos la key que ingresa el usuario
let API_KEY = '';

// Emojis según el código de condición del clima
const ICONOS_CLIMA = {
  '01': '☀️',   // Despejado
  '02': '⛅',   // Pocas nubes
  '03': '☁️',   // Nublado
  '04': '☁️',   // Muy nublado
  '09': '🌧',   // Lluvia ligera
  '10': '🌦',   // Lluvia
  '11': '⛈',   // Tormenta
  '13': '❄️',   // Nieve
  '50': '🌫'    // Niebla
};

// Guarda la API Key en la variable y muestra confirmación
function guardarKey() {
  const input = document.getElementById('apiKeyInput');
  const keyEstado = document.getElementById('keyEstado');
  const key = input.value.trim();

  if (!key) {
    keyEstado.style.color = '#ff9090';
    keyEstado.textContent = '⚠️ Por favor ingresa tu key';
    return;
  }

  API_KEY = key;
  keyEstado.style.color = '#60f090';
  keyEstado.textContent = '✅ Key guardada. Si es nueva, espera 2-10 horas antes de usarla.';
}

// Acceso rápido desde los chips de ciudades
function buscarRapido(ciudad) {
  document.getElementById('ciudadInput').value = ciudad;
  buscarClima();
}

// Función principal: consulta el clima de la ciudad ingresada
async function buscarClima() {
  const ciudad = document.getElementById('ciudadInput').value.trim();
  const btnBuscar = document.getElementById('btnBuscar');

  if (!API_KEY) {
    mostrarError('⚠️ Primero guarda tu API Key en el campo de arriba');
    return;
  }

  if (!ciudad) {
    mostrarError('Escribe el nombre de una ciudad');
    return;
  }

  // Limpiamos pantalla y mostramos cargando
  ocultarResultados();
  document.getElementById('loadingMsg').style.display = 'block';
  btnBuscar.disabled = true;

  try {
    // Construimos la URL con todos los parámetros necesarios:
    // q       = nombre de ciudad
    // appid   = nuestra API Key
    // units   = metric → Celsius (sin esto devuelve Kelvin)
    // lang    = es → descripciones en español
    const url = `${BASE_URL}?q=${encodeURIComponent(ciudad)}&appid=${API_KEY}&units=metric&lang=es`;

    const respuesta = await fetch(url);

    // Revisamos el código de respuesta HTTP
    if (!respuesta.ok) {
      if (respuesta.status === 404) {
        throw new Error(`Ciudad "${ciudad}" no encontrada. Intenta con otro nombre o agrega el país (ej: "Cali,CO")`);
      }
      if (respuesta.status === 401) {
        throw new Error('API Key inválida o aún no activada. Las keys nuevas tardan 2-10 horas en activarse.');
      }
      throw new Error(`Error del servidor: ${respuesta.status}`);
    }

    const datos = await respuesta.json();
    mostrarClima(datos);

  } catch (error) {
    mostrarError(error.message);
    console.error('Error al buscar clima:', error);
  } finally {
    document.getElementById('loadingMsg').style.display = 'none';
    btnBuscar.disabled = false;
  }
}

// Rellena la tarjeta con los datos que devolvió la API
function mostrarClima(datos) {

  // La API devuelve los datos así:
  //   datos.name            → nombre de la ciudad
  //   datos.sys.country     → código del país (ej: "CO", "US")
  //   datos.main.temp       → temperatura en °C (porque pedimos units=metric)
  //   datos.main.humidity   → humedad en %
  //   datos.weather[0]      → objeto con descripción e icono
  //   datos.wind.speed      → velocidad del viento en m/s

  document.getElementById('wCiudad').textContent = datos.name;
  document.getElementById('wPais').textContent =
    `${datos.sys.country} · lat ${datos.coord.lat.toFixed(2)}, lon ${datos.coord.lon.toFixed(2)}`;

  document.getElementById('wTemp').textContent     = Math.round(datos.main.temp);
  document.getElementById('wDesc').textContent     = datos.weather[0].description;
  document.getElementById('wHumedad').textContent  = datos.main.humidity;
  document.getElementById('wViento').textContent   = Math.round(datos.wind.speed * 3.6); // m/s → km/h
  document.getElementById('wVis').textContent      = (datos.visibility / 1000).toFixed(1);
  document.getElementById('wPresion').textContent  = datos.main.pressure;
  document.getElementById('wSensacion').textContent = `${Math.round(datos.main.feels_like)}°C`;
  document.getElementById('wMin').textContent      = `${Math.round(datos.main.temp_min)}°C`;
  document.getElementById('wMax').textContent      = `${Math.round(datos.main.temp_max)}°C`;

  // Los primeros 2 caracteres del código de icono identifican la condición
  // Ejemplo: "01d" → sol de día, "10n" → lluvia de noche
  const codigoIcono = datos.weather[0].icon.substring(0, 2);
  document.getElementById('wIcono').textContent = ICONOS_CLIMA[codigoIcono] || '🌤';

  document.getElementById('tarjetaClima').style.display = 'block';
}

function mostrarError(mensaje) {
  const error = document.getElementById('errorMsg');
  error.textContent = `❌ ${mensaje}`;
  error.style.display = 'block';
}

function ocultarResultados() {
  document.getElementById('errorMsg').style.display = 'none';
  document.getElementById('tarjetaClima').style.display = 'none';
}

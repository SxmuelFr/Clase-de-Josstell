// URL base de PokeAPI — no necesita API Key, es gratuita
const POKEAPI = 'https://pokeapi.co/api/v2/pokemon/';

// Traducciones de los nombres de estadísticas al español
const NOMBRES_STATS = {
  'hp':              'HP',
  'attack':          'Ataque',
  'defense':         'Defensa',
  'special-attack':  'Sp. Ataque',
  'special-defense': 'Sp. Defensa',
  'speed':           'Velocidad'
};

// Devuelve un color según qué tan alto es el valor del stat
function colorDeStat(valor) {
  if (valor >= 100) return '#60d060';  // Verde: excelente
  if (valor >= 70)  return '#a8d840';  // Verde claro: bueno
  if (valor >= 45)  return '#f8d030';  // Amarillo: regular
  return '#f05030';                    // Rojo: bajo
}

// Atajo para los chips de sugerencias
function buscarRapido(nombre) {
  document.getElementById('pokeName').value = nombre;
  buscarPokemon();
}

// Función principal: llama a la API y muestra el pokémon
async function buscarPokemon() {
  const nombre = document.getElementById('pokeName').value.trim().toLowerCase();

  if (!nombre) {
    mostrarError('Escribe el nombre o número de un Pokémon');
    return;
  }

  ocultarResultados();
  document.getElementById('loadingMsg').style.display = 'block';
  document.getElementById('btnBuscar').disabled = true;

  try {
    // Primera llamada: datos generales del pokémon
    // Ejemplo de URL: https://pokeapi.co/api/v2/pokemon/pikachu
    const resp = await fetch(`${POKEAPI}${nombre}`);

    if (!resp.ok) {
      if (resp.status === 404) {
        throw new Error(`No se encontró "${nombre}". Verifica el nombre o usa el número del pokémon.`);
      }
      throw new Error(`Error de API: ${resp.status}`);
    }

    const datos = await resp.json();

    // Segunda llamada: especie del pokémon (tiene la descripción en texto)
    // La URL de la especie viene dentro de los datos del pokémon
    let descripcion = '';
    try {
      const respEspecie = await fetch(datos.species.url);
      const dataEspecie = await respEspecie.json();

      // Buscamos primero en español, si no encontramos usamos inglés
      const texto = dataEspecie.flavor_text_entries.find(e => e.language.name === 'es')
                 || dataEspecie.flavor_text_entries.find(e => e.language.name === 'en');

      if (texto) {
        // Limpiamos saltos de línea raros que vienen en los textos
        descripcion = texto.flavor_text.replace(/\f|\n/g, ' ');
      }
    } catch (_) {
      // Si falla la segunda llamada, seguimos sin descripción
    }

    // Construimos la tarjeta con todo
    construirTarjeta(datos, descripcion);

  } catch (error) {
    mostrarError(error.message);
    console.error('Error PokeAPI:', error);
  } finally {
    document.getElementById('loadingMsg').style.display = 'none';
    document.getElementById('btnBuscar').disabled = false;
  }
}

// Genera el HTML de la tarjeta y lo inserta en la página
function construirTarjeta(p, descripcion) {

  // Imagen principal (arte oficial de alta calidad)
  const imgPrincipal = p.sprites.other?.['official-artwork']?.front_default
                    || p.sprites.front_default;

  // Convertimos las unidades:
  // La API da altura en decímetros  → dividimos entre 10 para obtener metros
  // La API da peso en hectogramos   → dividimos entre 10 para obtener kilos
  const altura = (p.height / 10).toFixed(1);
  const peso   = (p.weight / 10).toFixed(1);

  // HTML de los badges de tipo (Fuego, Agua, etc.)
  const tiposHTML = p.types
    .map(t => `<span class="tipo-badge type-${t.type.name}">${t.type.name}</span>`)
    .join('');

  // HTML de las barras de estadísticas
  const statsHTML = p.stats.map(s => {
    const nombre = NOMBRES_STATS[s.stat.name] || s.stat.name;
    const valor  = s.base_stat;
    const porcentaje = Math.min(100, (valor / 255) * 100);

    return `
      <div class="stat-fila">
        <div class="stat-meta">
          <span class="stat-nombre">${nombre}</span>
          <span class="stat-valor">${valor}</span>
        </div>
        <div class="stat-barra">
          <div class="stat-relleno" style="width:${porcentaje}%; background:${colorDeStat(valor)}"></div>
        </div>
      </div>
    `;
  }).join('');

  // HTML de las habilidades
  const habilidadesHTML = p.abilities.map(h => `
    <div class="habilidad-item">
      <span>${h.ability.name.replace('-', ' ')}</span>
      ${h.is_hidden ? '<span class="etiqueta-oculta">OCULTA</span>' : ''}
    </div>
  `).join('');

  // Solo mostramos los primeros 15 movimientos para no saturar la pantalla
  const movimientosHTML = p.moves
    .slice(0, 15)
    .map(m => `<span class="move-tag">${m.move.name.replace('-', ' ')}</span>`)
    .join('');

  // Sprites alternativos (normal, espalda, shiny)
  const spritesHTML = [
    { url: p.sprites.front_default, label: 'Normal'   },
    { url: p.sprites.back_default,  label: 'Espalda'  },
    { url: p.sprites.front_shiny,   label: '✨ Shiny' },
    { url: p.sprites.back_shiny,    label: '✨ Esp.'  },
  ]
  .filter(s => s.url)
  .map(s => `
    <div class="sprite-box">
      <img src="${s.url}" alt="${s.label}"/>
      <span>${s.label}</span>
    </div>
  `)
  .join('');

  // Armamos el HTML completo de la tarjeta
  const card = document.getElementById('pokeCard');
  card.innerHTML = `
    <div class="poke-tarjeta">
      <div class="poke-cabeza">
        <div class="poke-img-wrap">
          <img src="${imgPrincipal}" alt="${p.name}"/>
        </div>
        <div class="poke-info">
          <div class="poke-numero">#${String(p.id).padStart(4, '0')}</div>
          <div class="poke-nombre">${p.name}</div>
          <div class="tipos">${tiposHTML}</div>
          ${descripcion ? `<p class="descripcion-texto">${descripcion}</p>` : ''}
          <div class="medidas">
            <div class="medida">
              <div class="medida-label">Altura</div>
              <div class="medida-valor">${altura} m</div>
            </div>
            <div class="medida">
              <div class="medida-label">Peso</div>
              <div class="medida-valor">${peso} kg</div>
            </div>
            <div class="medida">
              <div class="medida-label">Exp. base</div>
              <div class="medida-valor">${p.base_experience || '—'}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="poke-cuerpo">
        <div class="seccion">
          <div class="seccion-titulo">📊 Estadísticas</div>
          ${statsHTML}
        </div>

        <div class="seccion">
          <div class="seccion-titulo">⚡ Habilidades</div>
          <div class="habilidades-lista">${habilidadesHTML}</div>

          <div class="seccion-titulo" style="margin-top:1.5rem">🥊 Movimientos (15 de ${p.moves.length})</div>
          <div class="movimientos-wrap">${movimientosHTML}</div>
        </div>

        <div class="seccion" style="grid-column: 1 / -1">
          <div class="seccion-titulo">🎨 Sprites</div>
          <div class="sprites-fila">${spritesHTML}</div>
        </div>
      </div>
    </div>
  `;

  card.style.display = 'block';
}

function mostrarError(mensaje) {
  const el = document.getElementById('errorMsg');
  el.textContent = `❌ ${mensaje}`;
  el.style.display = 'block';
}

function ocultarResultados() {
  document.getElementById('errorMsg').style.display = 'none';
  document.getElementById('pokeCard').style.display = 'none';
  document.getElementById('pokeCard').innerHTML = '';
}

/* Refugios Climáticos Cataluña — lógica principal */
(function () {
  'use strict';

  var COLORES = { interior: '#1565c0', exterior: '#1b7a43', microrrefugio: '#6a3ab2' };

  /* ---------- idiomas (castellano / catalán) ---------- */
  var TEXTOS = {
    es: {
      docTitulo: 'Refugios Climáticos Cataluña',
      tipos: { interior: 'Interior', exterior: 'Exterior', microrrefugio: 'Microrrefugio' },
      aPie: 'a pie',
      verDetalle: 'Ver detalle',
      refugio: 'refugio', refugios: 'refugios',
      ordenados: 'ordenados por distancia desde',
      soloAbiertos: 'solo con horario que indica apertura ahora',
      abiertoTag: '✓ Abierto ahora',
      miUbicacion: 'Mi ubicación', buscando: 'Buscando…', elegirMunicipio: 'Elegir municipio',
      errorCarga: 'No se han podido cargar los datos de refugios. Revisa tu conexión e inténtalo de nuevo.',
      ui: {
        titulo: 'Refugios Climáticos',
        tipoInterior: 'Interior', tipoExterior: 'Exterior', tipoMicro: 'Microrrefugio',
        btnCercano: '❄️ Refugio más cercano',
        chipTodos: 'Todos',
        abiertoAhora: 'Abierto ahora <small>(orientativo)</small>',
        todosMunicipios: 'Todos los municipios',
        verMas: 'Ver más refugios',
        infoTitulo: '¿Qué es un refugio climático?',
        infoTexto: 'Es un espacio público —biblioteca, centro cívico, parque con sombra, ' +
          'piscina…— acondicionado para protegerse del calor extremo. Es gratuito y abierto ' +
          'a todo el mundo, con especial atención a personas mayores, niños y personas vulnerables.',
        infoAviso: '<strong>⚠️ Consulta el horario antes de desplazarte.</strong> ' +
          'Algunos refugios cierran a mediodía o en agosto, y los horarios varían por temporada.',
        consejosTitulo: 'Consejos durante una ola de calor',
        consejos:
          '<li>💧 Bebe agua a sorbos durante todo el día, aunque no tengas sed. Lleva siempre una botella.</li>' +
          '<li>☕ Evita el alcohol y el café: deshidratan.</li>' +
          '<li>🕶️ Evita salir en las horas centrales (13 h – 17 h). Haz los recados a primera hora.</li>' +
          '<li>👕 Ropa clara y ligera (algodón o lino), sombrero y crema solar factor 50.</li>' +
          '<li>🍉 Come ligero: fruta, ensaladas, gazpacho. Evita comidas calientes y pesadas.</li>' +
          '<li>🏠 En casa: persianas cerradas de día y ventila por la noche.</li>' +
          '<li>🚿 Una ducha fresca o un pañuelo mojado en el cuello refrescan rápido.</li>' +
          '<li>📞 En caso de emergencia, llama al 112.</li>',
        fuentes: 'Datos: Generalitat de Catalunya y Ajuntament de Barcelona (datos abiertos). Actualizado:',
        volver: '← Volver',
        horarioTitulo: 'Horario',
        horarioAviso: '⚠️ Puede variar por temporada. Confírmalo antes de ir.',
        comoLlegar: '🚶 Cómo llegar',
        navMapa: 'Mapa', navLista: 'Lista', navInfo: 'Info',
        dondeEstas: '¿Dónde estás?',
        dondeEstasTexto: 'No tenemos tu ubicación. Elige tu municipio para calcular distancias:',
        aceptar: 'Aceptar',
        usarGps: '📍 Usar mi ubicación',
        abiertoCorto: 'Abierto ahora',
        buscarMunicipio: '🔍 Buscar un municipio…'
      }
    },
    ca: {
      docTitulo: 'Refugis Climàtics Catalunya',
      tipos: { interior: 'Interior', exterior: 'Exterior', microrrefugio: 'Microrefugi' },
      aPie: 'a peu',
      verDetalle: 'Veure detall',
      refugio: 'refugi', refugios: 'refugis',
      ordenados: 'ordenats per distància des de',
      soloAbiertos: 'només amb horari que indica obertura ara',
      abiertoTag: '✓ Obert ara',
      miUbicacion: 'La meva ubicació', buscando: 'Cercant…', elegirMunicipio: 'Triar municipi',
      errorCarga: "No s'han pogut carregar les dades dels refugis. Revisa la connexió i torna-ho a provar.",
      ui: {
        titulo: 'Refugis Climàtics',
        tipoInterior: 'Interior', tipoExterior: 'Exterior', tipoMicro: 'Microrefugi',
        btnCercano: '❄️ Refugi més proper',
        chipTodos: 'Tots',
        abiertoAhora: 'Obert ara <small>(orientatiu)</small>',
        todosMunicipios: 'Tots els municipis',
        verMas: 'Veure més refugis',
        infoTitulo: 'Què és un refugi climàtic?',
        infoTexto: 'És un espai públic —biblioteca, centre cívic, parc amb ombra, ' +
          'piscina…— condicionat per protegir-se de la calor extrema. És gratuït i obert ' +
          'a tothom, amb especial atenció a la gent gran, els infants i les persones vulnerables.',
        infoAviso: "<strong>⚠️ Consulta l'horari abans de desplaçar-te.</strong> " +
          "Alguns refugis tanquen al migdia o a l'agost, i els horaris varien segons la temporada.",
        consejosTitulo: 'Consells durant una onada de calor',
        consejos:
          '<li>💧 Beu aigua a glops durant tot el dia, encara que no tinguis set. Porta sempre una ampolla.</li>' +
          "<li>☕ Evita l'alcohol i el cafè: deshidraten.</li>" +
          '<li>🕶️ Evita sortir a les hores centrals (13 h – 17 h). Fes els encàrrecs a primera hora.</li>' +
          '<li>👕 Roba clara i lleugera (cotó o lli), barret i crema solar factor 50.</li>' +
          '<li>🍉 Menja lleuger: fruita, amanides, gaspatxo. Evita àpats calents i pesats.</li>' +
          '<li>🏠 A casa: persianes tancades de dia i ventila a la nit.</li>' +
          '<li>🚿 Una dutxa fresca o un mocador mullat al coll refresquen ràpid.</li>' +
          "<li>📞 En cas d'emergència, truca al 112.</li>",
        fuentes: 'Dades: Generalitat de Catalunya i Ajuntament de Barcelona (dades obertes). Actualitzat:',
        volver: '← Torna',
        horarioTitulo: 'Horari',
        horarioAviso: '⚠️ Pot variar segons la temporada. Confirma-ho abans d\'anar-hi.',
        comoLlegar: '🚶 Com arribar-hi',
        navMapa: 'Mapa', navLista: 'Llista', navInfo: 'Info',
        dondeEstas: 'On ets?',
        dondeEstasTexto: 'No tenim la teva ubicació. Tria el teu municipi per calcular les distàncies:',
        aceptar: "D'acord",
        usarGps: '📍 Fes servir la meva ubicació',
        abiertoCorto: 'Obert ara',
        buscarMunicipio: '🔍 Cerca un municipi…'
      }
    },
    en: {
      docTitulo: 'Climate Shelters Catalonia',
      tipos: { interior: 'Indoor', exterior: 'Outdoor', microrrefugio: 'Micro-shelter' },
      aPie: 'walk', coma: false,
      verDetalle: 'View details',
      refugio: 'shelter', refugios: 'shelters',
      ordenados: 'sorted by distance from',
      soloAbiertos: 'only those whose hours suggest they are open now',
      abiertoTag: '✓ Open now',
      miUbicacion: 'My location', buscando: 'Locating…', elegirMunicipio: 'Choose town',
      errorCarga: 'Could not load shelter data. Check your connection and try again.',
      ui: {
        titulo: 'Climate Shelters',
        tipoInterior: 'Indoor', tipoExterior: 'Outdoor', tipoMicro: 'Micro-shelter',
        btnCercano: '❄️ Nearest shelter',
        chipTodos: 'All',
        abiertoAhora: 'Open now <small>(approximate)</small>',
        todosMunicipios: 'All municipalities',
        verMas: 'Show more shelters',
        infoTitulo: 'What is a climate shelter?',
        infoTexto: 'A public space —library, community centre, shaded park, swimming ' +
          'pool…— equipped to protect you from extreme heat. It is free and open to ' +
          'everyone, with special attention to older people, children and vulnerable people.',
        infoAviso: '<strong>⚠️ Check opening hours before you go.</strong> ' +
          'Some shelters close at midday or in August, and hours change with the season.',
        consejosTitulo: 'Tips during a heatwave',
        consejos:
          '<li>💧 Sip water throughout the day, even if you are not thirsty. Always carry a bottle.</li>' +
          '<li>☕ Avoid alcohol and coffee: they dehydrate you.</li>' +
          '<li>🕶️ Avoid going out in the hottest hours (1 pm – 5 pm). Run errands early in the morning.</li>' +
          '<li>👕 Wear light, pale clothing (cotton or linen), a hat and SPF 50 sunscreen.</li>' +
          '<li>🍉 Eat light: fruit, salads, gazpacho. Avoid hot, heavy meals.</li>' +
          '<li>🏠 At home: keep blinds closed by day and ventilate at night.</li>' +
          '<li>🚿 A cool shower or a wet scarf around your neck cools you down fast.</li>' +
          '<li>📞 In an emergency, call 112.</li>',
        fuentes: 'Data: Government of Catalonia and Barcelona City Council (open data). Updated:',
        volver: '← Back',
        horarioTitulo: 'Opening hours',
        horarioAviso: '⚠️ May change with the season. Confirm before you go.',
        comoLlegar: '🚶 Get directions',
        navMapa: 'Map', navLista: 'List', navInfo: 'Info',
        dondeEstas: 'Where are you?',
        dondeEstasTexto: "We don't have your location. Choose your municipality to calculate distances:",
        aceptar: 'OK',
        usarGps: '📍 Use my location',
        abiertoCorto: 'Open now',
        buscarMunicipio: '🔍 Search a town…'
      }
    }
  };

  // Catalán por defecto (los datos y el público principal son de Cataluña);
  // si el usuario ya eligió idioma en el toggle, se respeta el guardado.
  var idioma = 'ca';
  try {
    var guardado = localStorage.getItem('idioma');
    if (TEXTOS[guardado]) idioma = guardado;
  } catch (e) {}
  function T() { return TEXTOS[idioma]; }
  var LOTE_LISTA = 30;            // tarjetas por página en la lista
  var MIN_A_PIE_POR_KM = 12;      // ~5 km/h

  var refugios = [];
  var municipios = [];
  var usuario = null;             // {lat, lon, etiqueta, esGPS}
  var mapa, capaMarcadores, marcadorUsuario, marcadorDestacado = null;
  var marcadoresPorId = {};
  var filtro = { tipo: '', abierto: false, municipio: '' };
  var listaVisible = LOTE_LISTA;
  var vistaAnterior = 'mapa';

  var $ = function (id) { return document.getElementById(id); };

  /* ---------- utilidades ---------- */

  function haversineKm(lat1, lon1, lat2, lon2) {
    var R = 6371, rad = Math.PI / 180;
    var dLat = (lat2 - lat1) * rad, dLon = (lon2 - lon1) * rad;
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * rad) * Math.cos(lat2 * rad) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(a));
  }

  function textoDistancia(km) {
    if (km == null) return '';
    var min = Math.round(km * MIN_A_PIE_POR_KM);
    if (km < 1) return Math.round(km * 1000) + ' m · ' + min + ' min ' + T().aPie;
    var kmTxt = km.toFixed(1);
    if (T().coma !== false) kmTxt = kmTxt.replace('.', ',');
    return kmTxt + ' km · ' +
           (min >= 90 ? '+1 h' : min + ' min') + ' ' + T().aPie;
  }

  function distanciaDe(r) {
    if (!usuario) return null;
    return haversineKm(usuario.lat, usuario.lon, r.lat, r.lon);
  }

  function etiquetaUsuario() {
    return usuario.esGPS ? T().miUbicacion : usuario.etiqueta;
  }

  /* minúsculas y sin acentos, para comparar nombres de municipio */
  function norm(s) {
    s = (s || '').toLowerCase();
    return s.normalize ? s.normalize('NFD').replace(/[̀-ͯ]/g, '') : s;
  }

  /* Aplica el idioma a toda la interfaz: textos estáticos (data-i18n)
     y regeneración de los textos dinámicos ya pintados. */
  function aplicarIdioma(lang) {
    idioma = TEXTOS[lang] ? lang : 'es';
    try { localStorage.setItem('idioma', idioma); } catch (e) {}
    document.documentElement.lang = idioma;
    document.title = T().docTitulo;
    var ui = T().ui;
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var clave = el.getAttribute('data-i18n');
      if (ui[clave]) el.innerHTML = ui[clave];
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      var clave = el.getAttribute('data-i18n-placeholder');
      if (ui[clave]) el.setAttribute('placeholder', ui[clave]);
    });
    document.querySelectorAll('.lang-btn').forEach(function (b) {
      b.classList.toggle('activa', b.id === 'lang-' + idioma);
      b.setAttribute('aria-pressed', String(b.id === 'lang-' + idioma));
    });
    $('txt-ubicacion').textContent = usuario ? etiquetaUsuario() : T().elegirMunicipio;
    if (mapa) {
      refugios.forEach(function (r) {
        var m = marcadoresPorId[r.id];
        if (m) m.setPopupContent(popupDe(r));
      });
    }
    if (refugios.length) pintarLista();
  }

  /* "Abierto ahora" orientativo: busca rangos horarios en el texto libre
     y comprueba si la hora actual cae dentro de alguno. Si el texto no
     contiene ningún rango reconocible devuelve null (desconocido). */
  var RE_RANGO = /(\d{1,2})[:.h](\d{2})?\s*(?:h(?:ores)?)?\s*(?:a|fins(?:\s+a)?(?:\s+les)?|[–—-])\s*(?:les\s*)?(\d{1,2})[:.h](\d{2})?/gi;
  function abiertoAhora(r) {
    if (!r.horario) return null;
    var ahora = new Date(), m = ahora.getHours() * 60 + ahora.getMinutes();
    var encontrado = false, match;
    RE_RANGO.lastIndex = 0;
    while ((match = RE_RANGO.exec(r.horario)) !== null) {
      var ini = parseInt(match[1], 10) * 60 + (match[2] ? parseInt(match[2], 10) : 0);
      var fin = parseInt(match[3], 10) * 60 + (match[4] ? parseInt(match[4], 10) : 0);
      if (ini <= 24 * 60 && fin <= 24 * 60 && ini < fin) {
        encontrado = true;
        if (m >= ini && m <= fin) return true;
      }
    }
    return encontrado ? false : null;
  }

  /* ---------- carga de datos ---------- */

  function cargarDatos() {
    return fetch('data/refugios.json')
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (d) {
        refugios = d.refugios;
        municipios = d.municipios;
        $('txt-actualizado').textContent = (d.actualizado || '–') +
          (d.actualizado_barcelona ? ' (Barcelona: ' + d.actualizado_barcelona + ')' : '');
        poblarSelectores();
      });
  }

  function poblarSelectores() {
    [$('sel-municipio'), $('sel-municipio-filtro'), $('lista-municipios')].forEach(function (sel, idx) {
      municipios.forEach(function (m) {
        var op = document.createElement('option');
        op.value = m.nombre;
        if (idx !== 2) op.textContent = m.nombre + (idx === 1 ? ' (' + m.n + ')' : '');
        sel.appendChild(op);
      });
    });
  }

  /* ---------- mapa ---------- */

  function iniciarMapa() {
    // Zoom abajo a la izquierda: arriba va la barra de filtros
    mapa = L.map('mapa', { zoomControl: false }).setView([41.6, 1.8], 8); // Cataluña
    L.control.zoom({ position: 'bottomleft' }).addTo(mapa);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(mapa);

    var lienzo = L.canvas({ padding: 0.4 });
    capaMarcadores = L.layerGroup().addTo(mapa);
    refugios.forEach(function (r) {
      // Los microrrefugios llevan borde oscuro (los demás blanco): pista
      // de luminosidad además del color, distinguible con daltonismo.
      var borde = r.tipo === 'microrrefugio' ? '#0e2038' : '#ffffff';
      var marcador = L.circleMarker([r.lat, r.lon], {
        renderer: lienzo, radius: 8, weight: 2, color: borde,
        fillColor: COLORES[r.tipo] || '#555', fillOpacity: 0.95
      });
      marcador._borde = borde;
      marcador.bindPopup(popupDe(r), { maxWidth: 260 });
      marcador.on('popupopen', function () {
        var btn = document.querySelector('.popup-btn[data-id="' + r.id + '"]');
        if (btn) btn.onclick = function () { abrirDetalle(r); };
      });
      marcador.addTo(capaMarcadores);
      marcadoresPorId[r.id] = marcador;
    });
  }

  function popupDe(r) {
    var d = distanciaDe(r);
    return '<p class="popup-nombre">' + escapar(r.nombre) + '</p>' +
           '<span class="etiqueta ' + r.tipo + '">' + T().tipos[r.tipo] + '</span>' +
           (d != null ? '<p style="margin:6px 0 0;font-weight:700">' + textoDistancia(d) + '</p>' : '') +
           '<button class="popup-btn" data-id="' + r.id + '" type="button">' + T().verDetalle + '</button>';
  }

  function escapar(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function pintarUsuario() {
    if (!usuario) return;
    if (marcadorUsuario) mapa.removeLayer(marcadorUsuario);
    marcadorUsuario = L.marker([usuario.lat, usuario.lon], {
      title: 'Tu ubicación',
      icon: L.divIcon({
        className: '',
        html: '<div style="width:22px;height:22px;border-radius:50%;background:#e65100;' +
              'border:4px solid #fff;box-shadow:0 0 0 2px #e65100"></div>',
        iconSize: [22, 22], iconAnchor: [11, 11]
      })
    }).addTo(mapa);
    mapa.setView([usuario.lat, usuario.lon], usuario.esGPS ? 15 : 14);
    // refrescar popups con distancias
    refugios.forEach(function (r) {
      var m = marcadoresPorId[r.id];
      if (m) m.setPopupContent(popupDe(r));
    });
  }

  /* Filtro compartido entre mapa y lista (tipo + abierto ahora) */
  function pasaFiltroMapa(r) {
    if (filtro.tipo && r.tipo !== filtro.tipo) return false;
    if (filtro.abierto && abiertoAhora(r) !== true) return false;
    return true;
  }

  function aplicarFiltroMapa() {
    if (!mapa) return;
    refugios.forEach(function (r) {
      var m = marcadoresPorId[r.id];
      if (!m) return;
      var debe = pasaFiltroMapa(r), esta = capaMarcadores.hasLayer(m);
      if (debe && !esta) capaMarcadores.addLayer(m);
      else if (!debe && esta) capaMarcadores.removeLayer(m);
    });
  }

  /* Refleja el estado del filtro en los controles de mapa y lista */
  function sincronizarFiltros() {
    document.querySelectorAll('.chip[data-tipo]').forEach(function (c) {
      c.classList.toggle('activa', c.getAttribute('data-tipo') === filtro.tipo);
    });
    $('chip-abierto').classList.toggle('activa', filtro.abierto);
    $('chk-abierto').checked = filtro.abierto;
    listaVisible = LOTE_LISTA;
    pintarLista();
    aplicarFiltroMapa();
  }

  function irAlMasCercano() {
    if (!usuario) { abrirDialogoMunicipio(); return; }
    var mejor = null, mejorD = Infinity;
    refugios.forEach(function (r) {
      if (!pasaFiltroMapa(r)) return; // respeta los filtros activos
      var d = haversineKm(usuario.lat, usuario.lon, r.lat, r.lon);
      if (d < mejorD) { mejorD = d; mejor = r; }
    });
    if (!mejor) return;
    mostrarVista('mapa');
    var m = marcadoresPorId[mejor.id];
    if (marcadorDestacado) {
      marcadorDestacado.setStyle({ radius: 8, weight: 2, color: marcadorDestacado._borde });
    }
    m.setStyle({ radius: 13, weight: 4, color: '#e65100' });
    marcadorDestacado = m;
    mapa.setView([mejor.lat, mejor.lon], 16);
    m.openPopup();
  }

  /* ---------- geolocalización ---------- */

  function pedirUbicacion() {
    if (!('geolocation' in navigator)) { abrirDialogoMunicipio(); return; }
    $('txt-ubicacion').textContent = T().buscando;
    navigator.geolocation.getCurrentPosition(
      function (pos) {
        usuario = {
          lat: pos.coords.latitude, lon: pos.coords.longitude,
          etiqueta: '', esGPS: true
        };
        $('txt-ubicacion').textContent = T().miUbicacion;
        pintarUsuario();
        pintarLista();
      },
      function () {
        $('txt-ubicacion').textContent = T().elegirMunicipio;
        abrirDialogoMunicipio();
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 120000 }
    );
  }

  function abrirDialogoMunicipio() {
    var dlg = $('dialogo-municipio');
    if (typeof dlg.showModal === 'function') { if (!dlg.open) dlg.showModal(); }
    else dlg.setAttribute('open', '');
  }

  function cerrarDialogoMunicipio() {
    var dlg = $('dialogo-municipio');
    if (typeof dlg.close === 'function' && dlg.open) dlg.close();
    else dlg.removeAttribute('open');
  }

  function elegirMunicipio() {
    var nombre = $('sel-municipio').value;
    var m = null;
    for (var i = 0; i < municipios.length; i++) {
      if (municipios[i].nombre === nombre) { m = municipios[i]; break; }
    }
    if (!m) return;
    usuario = { lat: m.lat, lon: m.lon, etiqueta: m.nombre, esGPS: false };
    $('txt-ubicacion').textContent = m.nombre;
    cerrarDialogoMunicipio();
    pintarUsuario();
    pintarLista();
  }

  /* ---------- lista ---------- */

  function refugiosFiltrados() {
    var res = refugios.filter(function (r) {
      if (filtro.tipo && r.tipo !== filtro.tipo) return false;
      if (filtro.municipio && r.municipio !== filtro.municipio) return false;
      if (filtro.abierto && abiertoAhora(r) !== true) return false;
      return true;
    });
    if (usuario) {
      res.forEach(function (r) { r._d = distanciaDe(r); });
      res.sort(function (a, b) { return a._d - b._d; });
    } else {
      res.sort(function (a, b) { return a.nombre.localeCompare(b.nombre, 'es'); });
    }
    return res;
  }

  function pintarLista() {
    var res = refugiosFiltrados();
    var ul = $('lista');
    ul.innerHTML = '';
    $('lista-resumen').textContent = res.length + ' ' +
      (res.length === 1 ? T().refugio : T().refugios) +
      (usuario ? ' · ' + T().ordenados + ' ' + etiquetaUsuario() : '') +
      (filtro.abierto ? ' · ' + T().soloAbiertos : '');

    res.slice(0, listaVisible).forEach(function (r) {
      var li = document.createElement('li');
      var abierto = filtro.abierto ? true : abiertoAhora(r);
      li.innerHTML =
        '<button class="tarjeta" type="button">' +
          '<div class="tarjeta-cabecera">' +
            '<p class="tarjeta-nombre">' + escapar(r.nombre) + '</p>' +
            (r._d != null ? '<span class="tarjeta-distancia">' + textoDistancia(r._d) + '</span>' : '') +
          '</div>' +
          '<p class="tarjeta-direccion">' + escapar(r.direccion || r.municipio) +
            (r.municipio !== 'Barcelona' && r.direccion ? ' · ' + escapar(r.municipio) : '') + '</p>' +
          '<span class="etiqueta ' + r.tipo + '">' + T().tipos[r.tipo] + '</span>' +
          (abierto === true ? '<span class="abierto">' + T().abiertoTag + '</span>' : '') +
        '</button>';
      li.firstChild.addEventListener('click', function () { abrirDetalle(r); });
      ul.appendChild(li);
    });
    $('btn-mas').hidden = res.length <= listaVisible;
  }

  /* ---------- detalle ---------- */

  function abrirDetalle(r) {
    vistaAnterior = document.querySelector('.vista.activa').id.replace('vista-', '');
    $('det-nombre').textContent = r.nombre;
    var et = $('det-tipo');
    et.textContent = T().tipos[r.tipo];
    et.className = 'etiqueta ' + r.tipo;
    $('det-direccion').textContent = '📍 ' + (r.direccion ? r.direccion + ' · ' : '') + r.municipio;
    var d = distanciaDe(r);
    $('det-distancia').textContent = d != null ? '🚶 ' + textoDistancia(d) : '';

    var caja = $('det-caract');
    caja.innerHTML = '';
    r.caracteristicas.forEach(function (c) {
      var s = document.createElement('span');
      s.textContent = c;
      caja.appendChild(s);
    });

    var hayHorario = !!r.horario;
    $('det-horario-bloque').style.display = hayHorario ? '' : 'none';
    if (hayHorario) $('det-horario').textContent = r.horario;

    $('btn-llegar').href = 'https://www.google.com/maps/dir/?api=1&destination=' +
      r.lat + ',' + r.lon + '&travelmode=walking';

    $('vista-detalle').hidden = false;
    $('vista-detalle').scrollTop = 0;
    document.body.style.overflow = 'hidden';
  }

  function cerrarDetalle() {
    $('vista-detalle').hidden = true;
    document.body.style.overflow = '';
    mostrarVista(vistaAnterior);
  }

  /* ---------- navegación ---------- */

  function mostrarVista(nombre) {
    ['mapa', 'lista', 'info'].forEach(function (v) {
      var activa = v === nombre;
      $('vista-' + v).classList.toggle('activa', activa);
      $('nav-' + v).classList.toggle('activa', activa);
      $('nav-' + v).setAttribute('aria-pressed', String(activa));
    });
    if (nombre === 'mapa' && mapa) setTimeout(function () { mapa.invalidateSize(); }, 60);
    if (nombre === 'lista') pintarLista();
  }

  /* ---------- eventos ---------- */

  function conectarEventos() {
    document.querySelectorAll('.lang-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        aplicarIdioma(b.id.replace('lang-', ''));
      });
    });
    $('nav-mapa').addEventListener('click', function () { mostrarVista('mapa'); });
    $('nav-lista').addEventListener('click', function () { mostrarVista('lista'); });
    $('nav-info').addEventListener('click', function () { mostrarVista('info'); });
    $('btn-cercano').addEventListener('click', irAlMasCercano);
    $('btn-volver').addEventListener('click', cerrarDetalle);
    $('btn-ubicacion').addEventListener('click', abrirDialogoMunicipio);
    $('btn-municipio-ok').addEventListener('click', elegirMunicipio);
    $('btn-reintentar-gps').addEventListener('click', function () {
      cerrarDialogoMunicipio();
      pedirUbicacion();
    });
    $('btn-mas').addEventListener('click', function () {
      listaVisible += LOTE_LISTA;
      pintarLista();
    });

    document.querySelectorAll('.chip[data-tipo]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        filtro.tipo = chip.getAttribute('data-tipo');
        sincronizarFiltros();
      });
    });

    $('chk-abierto').addEventListener('change', function (e) {
      filtro.abierto = e.target.checked;
      sincronizarFiltros();
    });

    $('chip-abierto').addEventListener('click', function () {
      filtro.abierto = !filtro.abierto;
      sincronizarFiltros();
    });

    $('busca-municipio').addEventListener('change', function (e) {
      var texto = norm(e.target.value);
      if (!texto) return;
      for (var i = 0; i < municipios.length; i++) {
        if (norm(municipios[i].nombre) === texto ||
            norm(municipios[i].nombre).indexOf(texto) === 0) {
          mapa.setView([municipios[i].lat, municipios[i].lon], 14);
          e.target.value = municipios[i].nombre;
          e.target.blur();
          return;
        }
      }
    });

    $('sel-municipio-filtro').addEventListener('change', function (e) {
      filtro.municipio = e.target.value;
      listaVisible = LOTE_LISTA;
      pintarLista();
    });
  }

  /* ---------- arranque ---------- */

  aplicarIdioma(idioma); // aplicar cuanto antes para no mostrar otro idioma un instante
  cargarDatos()
    .then(function () {
      iniciarMapa();
      conectarEventos();
      aplicarIdioma(idioma);
      pedirUbicacion();
    })
    .catch(function (err) {
      document.body.insertAdjacentHTML('afterbegin',
        '<div style="padding:20px;background:#fdeaea;color:#7c1616;font-weight:700">' +
        T().errorCarga + '</div>');
      console.error('Error cargando datos:', err);
    });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function (e) {
        console.warn('Service worker no registrado:', e);
      });
    });
  }
})();

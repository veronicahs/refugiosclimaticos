/* Refugios Climáticos Cataluña — lógica principal */
(function () {
  'use strict';

  var COLORES = { interior: '#1565c0', exterior: '#1b7a43', microrrefugio: '#6a3ab2' };
  var NOMBRES_TIPO = { interior: 'Interior', exterior: 'Exterior', microrrefugio: 'Microrrefugio' };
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
    if (km < 1) return Math.round(km * 1000) + ' m · ' + min + ' min a pie';
    return km.toFixed(1).replace('.', ',') + ' km · ' +
           (min >= 90 ? '+1 h' : min + ' min') + ' a pie';
  }

  function distanciaDe(r) {
    if (!usuario) return null;
    return haversineKm(usuario.lat, usuario.lon, r.lat, r.lon);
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
        $('txt-actualizado').textContent = d.actualizado || '–';
        poblarSelectores();
      });
  }

  function poblarSelectores() {
    [$('sel-municipio'), $('sel-municipio-filtro')].forEach(function (sel, idx) {
      municipios.forEach(function (m) {
        var op = document.createElement('option');
        op.value = m.nombre;
        op.textContent = m.nombre + (idx === 1 ? ' (' + m.n + ')' : '');
        sel.appendChild(op);
      });
    });
  }

  /* ---------- mapa ---------- */

  function iniciarMapa() {
    mapa = L.map('mapa', { zoomControl: true }).setView([41.6, 1.8], 8); // Cataluña
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(mapa);

    var lienzo = L.canvas({ padding: 0.4 });
    capaMarcadores = L.layerGroup().addTo(mapa);
    refugios.forEach(function (r) {
      var marcador = L.circleMarker([r.lat, r.lon], {
        renderer: lienzo, radius: 8, weight: 2, color: '#ffffff',
        fillColor: COLORES[r.tipo] || '#555', fillOpacity: 0.95
      });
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
           '<span class="etiqueta ' + r.tipo + '">' + NOMBRES_TIPO[r.tipo] + '</span>' +
           (d != null ? '<p style="margin:6px 0 0;font-weight:700">' + textoDistancia(d) + '</p>' : '') +
           '<button class="popup-btn" data-id="' + r.id + '" type="button">Ver detalle</button>';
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

  function irAlMasCercano() {
    if (!usuario) { abrirDialogoMunicipio(); return; }
    var mejor = null, mejorD = Infinity;
    refugios.forEach(function (r) {
      var d = haversineKm(usuario.lat, usuario.lon, r.lat, r.lon);
      if (d < mejorD) { mejorD = d; mejor = r; }
    });
    if (!mejor) return;
    mostrarVista('mapa');
    var m = marcadoresPorId[mejor.id];
    if (marcadorDestacado) marcadorDestacado.setStyle({ radius: 8, weight: 2, color: '#ffffff' });
    m.setStyle({ radius: 13, weight: 4, color: '#e65100' });
    marcadorDestacado = m;
    mapa.setView([mejor.lat, mejor.lon], 16);
    m.openPopup();
  }

  /* ---------- geolocalización ---------- */

  function pedirUbicacion() {
    if (!('geolocation' in navigator)) { abrirDialogoMunicipio(); return; }
    $('txt-ubicacion').textContent = 'Buscando…';
    navigator.geolocation.getCurrentPosition(
      function (pos) {
        usuario = {
          lat: pos.coords.latitude, lon: pos.coords.longitude,
          etiqueta: 'Mi ubicación', esGPS: true
        };
        $('txt-ubicacion').textContent = 'Mi ubicación';
        pintarUsuario();
        pintarLista();
      },
      function () {
        $('txt-ubicacion').textContent = 'Elegir municipio';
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
    $('lista-resumen').textContent = res.length + ' refugio' + (res.length === 1 ? '' : 's') +
      (usuario ? ' · ordenados por distancia desde ' + usuario.etiqueta : '') +
      (filtro.abierto ? ' · solo con horario que indica apertura ahora' : '');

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
          '<span class="etiqueta ' + r.tipo + '">' + NOMBRES_TIPO[r.tipo] + '</span>' +
          (abierto === true ? '<span class="abierto">✓ Abierto ahora</span>' : '') +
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
    et.textContent = NOMBRES_TIPO[r.tipo];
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

    document.querySelectorAll('.chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        document.querySelectorAll('.chip').forEach(function (c) { c.classList.remove('activa'); });
        chip.classList.add('activa');
        filtro.tipo = chip.getAttribute('data-tipo');
        listaVisible = LOTE_LISTA;
        pintarLista();
      });
    });

    $('chk-abierto').addEventListener('change', function (e) {
      filtro.abierto = e.target.checked;
      listaVisible = LOTE_LISTA;
      pintarLista();
    });

    $('sel-municipio-filtro').addEventListener('change', function (e) {
      filtro.municipio = e.target.value;
      listaVisible = LOTE_LISTA;
      pintarLista();
    });
  }

  /* ---------- arranque ---------- */

  cargarDatos()
    .then(function () {
      iniciarMapa();
      conectarEventos();
      pedirUbicacion();
    })
    .catch(function (err) {
      document.body.insertAdjacentHTML('afterbegin',
        '<div style="padding:20px;background:#fdeaea;color:#7c1616;font-weight:700">' +
        'No se han podido cargar los datos de refugios. Revisa tu conexión e inténtalo de nuevo.</div>');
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

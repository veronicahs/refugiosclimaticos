# Refugios Climáticos Cataluña

PWA para encontrar el refugio climático más cercano en Cataluña durante olas de calor.
Sin backend: sitio estático con los datos pre-procesados en build time.

## Estructura

- `public/` — la web app completa (esto es lo que se despliega)
- `scripts/build_data.py` — descarga y pre-procesa los datos abiertos
- `data-raw/` — ficheros crudos descargados (no se versionan)

## Actualizar los datos

Se actualizan solos: el workflow de GitHub Actions
[`actualizar-datos.yml`](.github/workflows/actualizar-datos.yml) se ejecuta
cada lunes a las 05:30 UTC, regenera los datos y hace push solo si hay
cambios reales (lo que a su vez redespliega la web en Vercel/Netlify).
También se puede lanzar a mano desde la pestaña **Actions** del repositorio.

**Barcelona es un caso aparte:** Open Data BCN rechaza (403) las descargas
desde los servidores de GitHub. Cuando pasa, el workflow actualiza el resto de
Cataluña, conserva los refugios de Barcelona ya publicados, deja un aviso en la
ejecución y la app muestra la fecha de Barcelona aparte. Para refrescar
Barcelona hay que ejecutar el script en local (desde ahí sí responde) y hacer
commit y push de `public/data/refugios.json`.

Para actualizarlos manualmente en local:

```
python scripts/build_data.py --download
```

Regenera `public/data/refugios.json` a partir de:

1. **Cataluña** — Generalitat de Catalunya (Socrata `9gu7-iwci`,
   analisi.transparenciacatalunya.cat). ~54% de las coordenadas vienen sin
   punto decimal; el script las corrige y valida contra el bounding box de
   Cataluña. Los ~500 registros de Barcelona ciudad se descartan a favor de:
2. **Barcelona ciudad** — Open Data BCN (registro de equipamientos, JSON,
   actualización semanal). Más detallado: horarios, servicios y tipo
   (interior / aire libre / microrrefugio) desde `classifications_data`.
   Solo se incluye la red de refugios **de verano**.

## Probar en local

```
cd public
python -m http.server 8080
```

(El service worker requiere HTTPS o localhost.)

## Desplegar

Repositorio listo para Vercel (`vercel.json`) o Netlify (`netlify.toml`):
ambos publican la carpeta `public/` sin paso de build.

**Importante:** al cambiar cualquier fichero de la app (html/css/js) hay que
subir el número de `VERSION` en `public/sw.js`. Si no, los usuarios que ya
tengan la app instalada seguirán viendo la versión antigua cacheada por el
service worker. (Los datos no lo necesitan: van con estrategia red-primero.)

## Idiomas

Castellano, catalán e inglés, con toggle ES/CA/EN en la cabecera y
preferencia guardada en localStorage. Los textos estáticos usan atributos
`data-i18n` en el HTML y los dinámicos salen del diccionario `TEXTOS` de
`public/js/app.js` — para añadir o tocar traducciones, todo está ahí.

## Notas de diseño

- El filtro "Abierto ahora" es **orientativo**: infiere rangos horarios del
  texto libre del horario; si no reconoce ninguno, el refugio no aparece con
  ese filtro activo.
- Cálculo de distancias con fórmula de Haversine; tiempo a pie a ~5 km/h.
- Mapa Leaflet + OpenStreetMap (sin API key). Los 2.400 marcadores se
  dibujan en un renderer canvas para que vaya fluido en móviles.
- Accesibilidad: texto grande con base en `%` (respeta el tamaño de letra
  del navegador del usuario), alto contraste, botones táctiles ≥44px, sin
  mayúsculas forzadas en palabras largas (dislexia), el tipo de refugio
  nunca se comunica solo con color (daltonismo) y el zoom táctil no está
  bloqueado.

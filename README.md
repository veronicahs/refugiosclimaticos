# Refugios Climáticos Cataluña

PWA para encontrar el refugio climático más cercano en Cataluña durante olas de calor.
Sin backend: sitio estático con los datos pre-procesados en build time.

## Estructura

- `public/` — la web app completa (esto es lo que se despliega)
- `scripts/build_data.py` — descarga y pre-procesa los datos abiertos
- `data-raw/` — ficheros crudos descargados (no se versionan)

## Actualizar los datos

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

## Notas de diseño

- El filtro "Abierto ahora" es **orientativo**: infiere rangos horarios del
  texto libre del horario; si no reconoce ninguno, el refugio no aparece con
  ese filtro activo.
- Cálculo de distancias con fórmula de Haversine; tiempo a pie a ~5 km/h.
- Mapa Leaflet + OpenStreetMap (sin API key). Los 2.400 marcadores se
  dibujan en un renderer canvas para que vaya fluido en móviles.

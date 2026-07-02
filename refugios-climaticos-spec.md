# Refugios Climáticos — Especificación para Fable 5

## Objetivo
Web app (PWA, sin descarga de tienda) que ayude a encontrar el refugio climático más cercano en Cataluña durante olas de calor. Público objetivo: cualquier ciudadano, con especial atención a personas mayores (accesibilidad, contraste alto, botones grandes).

## Fuentes de datos
1. **Cataluña (todos los municipios)** — Generalitat de Catalunya
   https://datos.gob.es/es/catalogo/a09002970-refugios-climaticos-de-los-municipios-de-cataluna
   (4 formatos de distribución disponibles, comprobar cuál da datos estructurados con coordenadas)

2. **Barcelona ciudad** (más detallado, actualización semanal) — Open Data BCN
   CSV: https://opendata-ajuntament.barcelona.cat/data/dataset/8f9da263-ff41-4765-ab0d-61b97d7a00b2/resource/7ecae024-6cb2-427d-b2d0-e170500e2a38/download
   JSON: https://opendata-ajuntament.barcelona.cat/data/dataset/8f9da263-ff41-4765-ab0d-61b97d7a00b2/resource/d88129fe-7aaa-4ae6-b9fd-908ad3f7480d/download

**Nota importante para quien construya esto:** no he verificado los nombres exactos de columnas de ambos ficheros. Primer paso técnico: descargar ambos, inspeccionar estructura real, y decidir si se fusionan en un modelo único o se usa solo uno como fuente principal (recomendado: Barcelona JSON para la ciudad, dataset catalán para el resto, deduplicando si se solapan).

## Modelo de datos unificado (ajustar tras inspeccionar los ficheros reales)
```
{
  id: string,
  nombre: string,
  municipio: string,
  direccion: string,
  tipo: "interior" | "exterior" | "microrrefugio",
  lat: number,
  lon: number,
  horario: string (texto libre, los horarios varían mucho por temporada),
  caracteristicas: string[] (ej: "agua potable", "aseos", "accesible", "aire acondicionado"),
  fuente: "barcelona" | "cataluña"
}
```

## Pantallas

**1. Home / Mapa**
- Mapa centrado en la ubicación del usuario (pedir permiso de geolocalización, con fallback a selector manual de municipio)
- Marcadores de refugios cercanos, coloreados por tipo
- Botón destacado: "Refugio más cercano" → centra y resalta el más próximo

**2. Lista**
- Vista lista alternativa al mapa (toggle mapa/lista)
- Ordenada por distancia
- Filtros: tipo (interior/exterior/microrrefugio), abierto ahora mismo si se puede inferir del horario, municipio

**3. Detalle de refugio**
- Nombre, dirección, tipo, horario, características
- Botón "Cómo llegar" (enlace a Google Maps con coordenadas)
- Distancia y tiempo estimado a pie

**4. Info / Qué es un refugio climático**
- Explicación breve, un par de líneas
- Aviso: "Consulta el horario antes de desplazarte, algunos cierran a mediodía o en agosto"

## Requisitos técnicos
- PWA: manifest.json + service worker básico, instalable en pantalla de inicio (iOS y Android)
- Mobile-first, pero usable en desktop
- Sin backend: los datos se cargan del CSV/JSON en build time o fetch al cargar, no hace falta servidor propio
- Cálculo de distancia: fórmula de Haversine, sin depender de API de pago
- Mapa: Leaflet + OpenStreetMap (gratuito, sin API key)
- Despliegue objetivo: Vercel o Netlify (gratis)

## Estilo visual
- Alto contraste, texto grande (pensado para gente mayor con el sol dando en la pantalla)
- Paleta: azules/blancos fríos para transmitir frescor, con acento cálido (naranja/rojo) solo para alertas de calor
- Botones grandes, táctiles, sin gestos complejos
- Nada de scroll infinito ni menús ocultos: todo a un toque

---

## PROMPT PARA FABLE 5 (copiar y pegar tal cual)

Quiero que construyas una PWA (progressive web app) completa llamada "Refugios Climáticos Cataluña".

CONTEXTO: Es una app de utilidad social para encontrar el refugio climático (espacio público para protegerse del calor) más cercano en Cataluña. Usuario objetivo: cualquier persona, especial atención a accesibilidad para gente mayor.

FUENTES DE DATOS (descárgalas e inspecciona su estructura real antes de programar el modelo de datos):
1. Refugios de toda Cataluña: https://datos.gob.es/es/catalogo/a09002970-refugios-climaticos-de-los-municipios-de-cataluna
2. Refugios de Barcelona ciudad (más detallado, actualizado semanalmente):
   CSV: https://opendata-ajuntament.barcelona.cat/data/dataset/8f9da263-ff41-4765-ab0d-61b97d7a00b2/resource/7ecae024-6cb2-427d-b2d0-e170500e2a38/download
   JSON: https://opendata-ajuntament.barcelona.cat/data/dataset/8f9da263-ff41-4765-ab0d-61b97d7a00b2/resource/d88129fe-7aaa-4ae6-b9fd-908ad3f7480d/download

PANTALLAS necesarias:
1. Home con mapa (Leaflet + OpenStreetMap, sin API key de pago) centrado en la ubicación del usuario, con marcadores de refugios cercanos coloreados por tipo, y un botón destacado "Refugio más cercano"
2. Vista lista alternativa, ordenada por distancia, con filtros por tipo (interior/exterior/microrrefugio) y municipio
3. Detalle de cada refugio: nombre, dirección, horario, características, botón "Cómo llegar" (enlace a Google Maps), distancia estimada a pie
4. Pantalla breve "Qué es un refugio climático" con aviso de que hay que consultar horarios porque varían por temporada

REQUISITOS TÉCNICOS:
- PWA instalable (manifest.json + service worker), mobile-first pero usable en desktop
- Sin backend: carga los datos directamente de las fuentes o los pre-procesas en build time
- Cálculo de distancia con fórmula de Haversine
- Geolocalización del navegador con fallback manual (selector de municipio) si el usuario no da permiso

ESTILO VISUAL: alto contraste, texto grande (pensado para uso al sol y por gente mayor), paleta de azules/blancos fríos con acentos cálidos solo para alertas, botones grandes y táctiles, sin menús ocultos ni gestos complejos.

Estructura el proyecto como una app desplegable en Vercel o Netlify. Si algún dataset no tiene el formato esperado o le faltan coordenadas, dímelo explícitamente en vez de inventar datos.

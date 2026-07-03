# Versión Lisboa — análisis y plan (aparcado)

Investigación hecha el 2026-07-03 para una posible versión de la app en Lisboa.
Aparcado a propósito para no perder el foco en Cataluña. Todo lo necesario para
retomarlo está en esta carpeta.

## Estado de los datos

**No existe un dataset oficial "refúgios climáticos" de Lisboa** con coordenadas
(comprobado en dados.gov.pt, en el catálogo público de ArcGIS y en el portal
municipal geodados.cm-lisboa.pt, que además bloquea el acceso automatizado con
Cloudflare).

**Pero la red oficial sí existe** (publicada en julio de 2026): ~90 espacios,
41 parques/espacios verdes + 49 equipamientos culturales. Está como lista de
nombres, sin coordenadas, en:
https://www.lisboa.pt/ondas-de-calor-medidas-de-autoprotecao

La lista extraída y limpia está en [`refugios-lisboa-oficial.json`](refugios-lisboa-oficial.json)
(los avisos de cierre temporal por la ola de calor de julio 2026 se eliminaron).

## Dónde están las coordenadas

La propia página oficial carga sus mapas desde servicios ArcGIS **públicos** de
la Câmara (sin API key; admiten `f=geojson` en el endpoint `/query`):

Base: `https://services.arcgis.com/1dSrzEWVQn5kHHyK/ArcGIS/rest/services`

| Servicio / capa | Contenido | Registros | Geometría |
|---|---|---|---|
| `Ambiente_DMEVAE/FeatureServer/4` | Espaços Verdes (nombre, dirección, freguesia) | 3.525 | polígonos |
| `Ambiente_DMEVAE/FeatureServer/1` | Elementos de Água (fuentes, bebederos) | 1.145 | puntos |
| `EquipamentosCulturais/FeatureServer/1` | Bibliotecas y archivos | — | puntos |
| `EquipamentosCulturais/FeatureServer/2-4` | Cines, museos, teatros | — | puntos |
| `Ambiente_DMEVAE/FeatureServer/0` | Arvoredo (arbolado) | — | puntos |

Ejemplo de consulta:
```
{base}/Ambiente_DMEVAE/FeatureServer/4/query?where=1%3D1&outFields=*&f=geojson
```
(paginar con `resultOffset` si `exceededTransferLimit: true`).

## Plan para construirlo (cuando se retome)

1. **Script `scripts/build_data_lisboa.py`** análogo al catalán:
   - Descargar las capas ArcGIS de arriba.
   - Cruzar los 90 nombres oficiales del JSON con las capas por nombre
     normalizado (minúsculas, sin acentos, sin artículos). Para los polígonos
     de Espaços Verdes, usar el centroide.
   - Reportar los no casados para repaso manual (estimación: los nombres
     municipales suelen coincidir bien; quizá 10-20 necesiten coordenada a mano).
2. **Decisiones pendientes**:
   - ¿App separada (refugios-lisboa.netlify.app) o multi-región en la misma?
     El modelo de datos actual (nombre, tipo, lat/lon, características, fuente)
     encaja tal cual; multi-región requeriría selector de región y dos ficheros
     de datos.
   - Añadir **portugués** al toggle de idiomas (el diccionario TEXTOS de
     `public/js/app.js` está preparado: añadir clave `pt` y botón).
   - Horarios: la lista oficial no los trae; las capas culturales traen
     teléfono/dirección pero no horario. Valorar enlazar a la web de cada
     equipamiento.
3. **Fragilidad a vigilar**: la lista oficial es una página web (no un dataset
   versionado); el scraping puede romperse si la Câmara la reestructura. La
   actualización automática semanal estilo GitHub Actions no es fiable aquí
   sin fuente estructurada — mejor regeneración manual de temporada en temporada.

## Referencias

- Página oficial: https://www.lisboa.pt/ondas-de-calor-medidas-de-autoprotecao
- Precedente de la comunidad (mismo enfoque de datos):
  https://manuelbanza.github.io/refugios-climaticos-lisboa-priorizar/
- Noticias del lanzamiento de la red (julio 2026): RTP, A Mensagem, Lisboa Para Pessoas

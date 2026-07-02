# -*- coding: utf-8 -*-
"""
Pre-procesado de datos para "Refugios Climáticos Cataluña".

Lee los dos datasets crudos de data-raw/ y genera public/data/refugios.json
con el modelo unificado de la spec. Ejecutar con:  python scripts/build_data.py
Añadir --download para volver a descargar las fuentes antes de procesar.

Fuentes:
  - Cataluña (Generalitat, Socrata): analisi.transparenciacatalunya.cat 9gu7-iwci
  - Barcelona ciudad (Open Data BCN): registro de equipamientos "Refugis climàtics"

Decisiones tomadas tras inspeccionar los ficheros reales (2026-07-02):
  - El dataset catalán trae ~54% de coordenadas SIN punto decimal
    ("41521503" en vez de 41.521503): se corrigen dividiendo por 10 hasta
    caer en el bounding box de Cataluña; si no encaja, se descarta y se cuenta.
  - El dataset catalán incluye ~500 registros de Barcelona ciudad: se
    descartan a favor del dataset municipal (más detallado y semanal).
  - En Barcelona el tipo sale de classifications_data (Interior / A l'aire
    lliure / Microrefugis); en Cataluña se infiere de la tipología textual.
"""
import json
import re
import sys
import unicodedata
import urllib.request
from collections import defaultdict
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "data-raw"
OUT = ROOT / "public" / "data" / "refugios.json"

URL_CATALUNYA = "https://analisi.transparenciacatalunya.cat/resource/9gu7-iwci.json?$limit=50000"
URL_BARCELONA = ("https://opendata-ajuntament.barcelona.cat/data/dataset/"
                 "8f9da263-ff41-4765-ab0d-61b97d7a00b2/resource/"
                 "d88129fe-7aaa-4ae6-b9fd-908ad3f7480d/download")

# Bounding box de Cataluña con algo de margen
LAT_MIN, LAT_MAX = 40.4, 42.95
LON_MIN, LON_MAX = 0.05, 3.45

EXTERIOR_KW = ("parc", "jard", "piscin", "joc", "pati", "plac", "platja",
               "illa", "arbrat", "descobert", "aire lliure", "zona verda",
               "font", "riu", "llac", "passeig", "rambla", "horta")


def download():
    RAW.mkdir(exist_ok=True)
    for url, name in ((URL_CATALUNYA, "catalunya.json"), (URL_BARCELONA, "barcelona.json")):
        print("Descargando", name, "...")
        req = urllib.request.Request(url, headers={"User-Agent": "refugios-climaticos-build"})
        with urllib.request.urlopen(req, timeout=180) as r, open(RAW / name, "wb") as f:
            f.write(r.read())


def norm(s):
    return unicodedata.normalize("NFKD", s or "").encode("ascii", "ignore").decode().lower()


def fix_coord(value, lo, hi):
    """Corrige coordenadas sin punto decimal dividiendo por 10 hasta el rango."""
    try:
        f = float(str(value).replace(",", "."))
    except (TypeError, ValueError):
        return None
    if f <= 0:
        return None
    while f > hi:
        f /= 10.0
    if lo <= f <= hi:
        return round(f, 6)
    return None


def strip_html(html):
    if not html:
        return ""
    text = re.sub(r"</tr>", "\n", html, flags=re.I)
    text = re.sub(r"</(td|th|p|div)>", " ", text, flags=re.I)
    text = re.sub(r"<[^>]+>", "", text)
    text = text.replace("&nbsp;", " ").replace("&amp;", "&")
    lines = [re.sub(r"\s+", " ", ln).strip(" |") for ln in text.splitlines()]
    return "\n".join(ln for ln in lines if ln)[:600]


def build_barcelona():
    data = json.loads((RAW / "barcelona.json").read_text(encoding="utf-8"))
    out, skipped = [], 0
    for rec in data:
        paths = " | ".join((c.get("full_path") or "") for c in rec.get("classifications_data") or [])
        npaths = norm(paths)
        # Solo la red de refugios de verano (la app es para olas de calor)
        if "d'estiu" not in npaths and "destiu" not in npaths:
            skipped += 1
            continue
        geo = rec.get("geo_epgs_4326_latlon") or {}
        lat, lon = geo.get("lat"), geo.get("lon")
        if not (lat and lon and LAT_MIN <= lat <= LAT_MAX and LON_MIN <= lon <= LON_MAX):
            skipped += 1
            continue
        if "microrefugi" in npaths:
            tipo = "microrrefugio"
        elif "a l'aire lliure" in npaths or "aire lliure" in npaths:
            tipo = "exterior"
        else:
            tipo = "interior"
        caract = []
        if "amb aigua per beure" in npaths:
            caract.append("agua potable")
        if "amb lavabos" in npaths:
            caract.append("aseos")
        if "accessible per a persones" in npaths:
            caract.append("accesible")
        if "amb wifi" in npaths:
            caract.append("wifi")
        if "s'admeten animals" in npaths and "no s'admeten" not in npaths:
            caract.append("se admiten mascotas")
        if tipo == "interior":
            caract.append("espacio climatizado")
        addr = (rec.get("addresses") or [{}])[0]
        direccion = addr.get("address_name") or ""
        if addr.get("street_number_1"):
            direccion += ", " + str(addr["street_number_1"])
        horario = strip_html((rec.get("timetable") or {}).get("html"))
        out.append({
            "id": "bcn-{}".format(rec["register_id"]),
            "nombre": (rec.get("name") or "").strip(),
            "municipio": "Barcelona",
            "direccion": direccion.strip(),
            "tipo": tipo,
            "lat": round(lat, 6),
            "lon": round(lon, 6),
            "horario": horario,
            "caracteristicas": caract,
            "fuente": "barcelona",
        })
    print("Barcelona: {} refugios, {} descartados".format(len(out), skipped))
    return out


def build_catalunya():
    data = json.loads((RAW / "catalunya.json").read_text(encoding="utf-8"))
    out, bad_coord, bcn_dup = [], 0, 0
    for rec in data:
        if rec.get("municipi") == "Barcelona":
            bcn_dup += 1  # deduplicado: BCN va con su propio dataset
            continue
        lat = fix_coord(rec.get("latitud"), LAT_MIN, LAT_MAX)
        lon = fix_coord(rec.get("longitud"), LON_MIN, LON_MAX)
        if lat is None or lon is None:
            bad_coord += 1
            continue
        tip = norm(rec.get("tipologia"))
        if "microrefugi" in tip:
            tipo = "microrrefugio"
        elif any(k in tip for k in EXTERIOR_KW):
            tipo = "exterior"
        else:
            tipo = "interior"
        caract = []
        if rec.get("aigua") == "Sí":
            caract.append("agua potable")
        if rec.get("lavabo") == "Sí":
            caract.append("aseos")
        if rec.get("accessibilitat") == "Sí":
            caract.append("accesible")
        if rec.get("climatitzacio") == "Sí":
            caract.append("aire acondicionado")
        if rec.get("area_descans") == "Sí":
            caract.append("área de descanso")
        slug = re.sub(r"[^A-Za-z0-9]+", "-", rec.get("indicador_refugi") or "").strip("-").lower()
        out.append({
            "id": "cat-" + slug,
            "nombre": (rec.get("nom") or "").strip(),
            "municipio": (rec.get("municipi") or "").strip(),
            "direccion": (rec.get("adreca") or "").strip(),
            "tipo": tipo,
            "lat": lat,
            "lon": lon,
            "horario": (rec.get("informacio_web") or "").strip()[:600],
            "caracteristicas": caract,
            "fuente": "cataluña",
        })
    print("Cataluña: {} refugios, {} sin coordenadas válidas, {} de BCN deduplicados"
          .format(len(out), bad_coord, bcn_dup))
    return out


def main():
    if "--download" in sys.argv:
        download()
    refugios = build_barcelona() + build_catalunya()

    # ids únicos
    seen = set()
    for r in refugios:
        base, i = r["id"], 2
        while r["id"] in seen:
            r["id"] = "{}-{}".format(base, i)
            i += 1
        seen.add(r["id"])

    # centroides por municipio para el selector manual
    coords = defaultdict(list)
    for r in refugios:
        coords[r["municipio"]].append((r["lat"], r["lon"]))
    municipios = sorted(
        ({"nombre": m, "lat": round(sum(c[0] for c in v) / len(v), 5),
          "lon": round(sum(c[1] for c in v) / len(v), 5), "n": len(v)}
         for m, v in coords.items() if m),
        key=lambda x: norm(x["nombre"]))

    OUT.parent.mkdir(parents=True, exist_ok=True)
    # Si el contenido no ha cambiado, conservar la fecha anterior para no
    # generar commits vacíos en la actualización automática semanal.
    actualizado = date.today().isoformat()
    if OUT.exists():
        try:
            previo = json.loads(OUT.read_text(encoding="utf-8"))
            if previo.get("refugios") == refugios and previo.get("municipios") == municipios:
                actualizado = previo.get("actualizado", actualizado)
        except (ValueError, OSError):
            pass
    payload = {"actualizado": actualizado,
               "refugios": refugios, "municipios": municipios}
    OUT.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")),
                   encoding="utf-8")
    print("Total: {} refugios en {} municipios -> {} ({:.0f} KB)".format(
        len(refugios), len(municipios), OUT.relative_to(ROOT),
        OUT.stat().st_size / 1024))


if __name__ == "__main__":
    main()

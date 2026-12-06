#!/usr/bin/env python3
"""
Genera la versión web estática del Generador MERP (para GitHub Pages u otro hosting estático).
Copia `web/` a un directorio de salida y exporta:
  - `data/reglas.json` (desde `merp/reglas.py`)
  - `data/plantillas.json` (las 17 plantillas oficiales en `personajes/`)
"""
import argparse
import json
import shutil
import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(BASE_DIR))

from servidor import PLANTILLAS_PROTEGIDAS, WEB_DIR, _cargar_dict_personaje, _construir_payload_reglas


def exportar_sitio_estatico(destino: Path) -> dict:
    """Construye el sitio estático completo en `destino` y devuelve estadísticas de exportación."""
    if destino.exists():
        shutil.rmtree(destino)
    shutil.copytree(WEB_DIR, destino)

    data_dir = destino / "data"
    data_dir.mkdir(parents=True, exist_ok=True)

    reglas_payload = _construir_payload_reglas()
    reglas_path = data_dir / "reglas.json"
    reglas_path.write_text(json.dumps(reglas_payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    plantillas = []
    personajes_src = BASE_DIR / "personajes"
    for archivo in sorted(PLANTILLAS_PROTEGIDAS):
        ruta = personajes_src / archivo
        if not ruta.exists():
            continue
        pj = _cargar_dict_personaje(ruta)
        if pj is None:
            continue
        nombre = pj.get("datos_generales", {}).get("nombre") or ruta.stem.replace("_", " ").title()
        plantillas.append({
            "archivo": archivo,
            "nombre_archivo": ruta.stem,
            "nombre": nombre,
            "es_plantilla": True,
            "personaje": pj,
        })

    plantillas.sort(key=lambda item: item["nombre"].lower())
    plantillas_path = data_dir / "plantillas.json"
    plantillas_path.write_text(
        json.dumps({"personajes": plantillas}, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )

    # Evitar procesamiento Jekyll en GitHub Pages
    (destino / ".nojekyll").write_text("", encoding="utf-8")

    return {
        "destino": str(destino),
        "reglas_bytes": reglas_path.stat().st_size,
        "plantillas_count": len(plantillas),
        "plantillas_bytes": plantillas_path.stat().st_size,
    }


def main():
    parser = argparse.ArgumentParser(description="Exporta la versión estática para GitHub Pages.")
    parser.add_argument("--out", default=str(BASE_DIR / "dist_pages"), help="Directorio de salida del sitio estático")
    args = parser.parse_args()

    res = exportar_sitio_estatico(Path(args.out).resolve())
    print(
        f"✓ Sitio estático exportado en {res['destino']} "
        f"(reglas.json: {res['reglas_bytes']} B, {res['plantillas_count']} plantillas: {res['plantillas_bytes']} B)"
    )


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""
Servidor local para el Generador de Personajes de El Señor de los Anillos (MERP).
Sirve la interfaz web visual y expone la API para gestionar reglas y personajes en Python.
"""

import sys
import os
import json
import importlib.util
from pathlib import Path
from http.server import HTTPServer, SimpleHTTPRequestHandler
import urllib.parse

# Asegurar que el directorio raíz está en el path
BASE_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(BASE_DIR))

from merp.reglas import (
    ABREVIATURAS_CARACS,
    CARACTERISTICAS_ORDEN,
    TABLA_BT1,
    TABLA_BT1_FILAS,
    TABLA_BT2,
    CARACTERISTICAS_HABILIDADES,
    HABILIDADES_SIN_GRADOS,
    TABLA_BT3,
    RAZAS,
    TABLA_BT4,
    obtener_bono_bt1,
    obtener_bono_grado_bt4,
    TABLA_BT5_COLUMNAS_PESO,
    TABLA_BT5_FILAS,
    obtener_penalizacion_carga_bt5,
    TABLA_BT6,
    PROFESIONES,
    TABLA_CGT2,
    TABLA_CGT3,
    TABLA_CGT4,
    TABLA_CGT5,
    TABLA_CGT1,
    TABLA_ST1,
    TABLA_ST3,
    TABLA_ST4,
    TABLA_ST5,
    TABLA_VENENOS,
    HABILIDADES_SECUNDARIAS,
    resolver_tirada_raza_cgt3,
    calcular_probabilidad_sortilegios,
    ARMADURAS,
    LISTAS_SORTILEGIOS,
    HABILIDADES_RS1,
    HOJA_RS1_ESTRUCTURA,
)
from merp.exportador_python import exportar_personaje_a_codigo_python

PERSONAJES_DIR = BASE_DIR / "personajes"
WEB_DIR = BASE_DIR / "web"
PERSONAJES_DIR.mkdir(exist_ok=True)
WEB_DIR.mkdir(exist_ok=True)

PLANTILLAS_PROTEGIDAS = frozenset({
    "varak_tanuk.py",
    "mutfast_piextrano.py",
    "wilhaet_brem.py",
    "alf_mep.py",
    "neniel.py",
    "pariel.py",
    "nari.py",
    "aragorn.py",
    "elrond.py",
    "eomer.py",
    "frodo.py",
    "galadriel.py",
    "gandalf.py",
    "gimli.py",
    "glorfindel.py",
    "legolas.py",
    "radagast.py",
})


def _resolver_archivo_personaje(raw_path: str):
    """Valida y resuelve un nombre de archivo .py dentro de PERSONAJES_DIR sin path traversal."""
    nombre_arch = urllib.parse.unquote(raw_path.replace("/api/personajes/", "", 1)).strip()
    if not nombre_arch or "/" in nombre_arch or "\\" in nombre_arch or ".." in nombre_arch:
        return None, None
    if not nombre_arch.endswith(".py"):
        nombre_arch += ".py"
    if nombre_arch.startswith("__"):
        return None, None
    destino = (PERSONAJES_DIR / nombre_arch).resolve()
    if destino.parent != PERSONAJES_DIR.resolve():
        return None, None
    return nombre_arch, destino


class MERPHandler(SimpleHTTPRequestHandler):
    """Manejador HTTP para la aplicación web y API REST de MERP."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(WEB_DIR), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path == "/api/reglas":
            self.send_json_response({
                "abreviaturas_caracs": ABREVIATURAS_CARACS,
                "caracteristicas_orden": CARACTERISTICAS_ORDEN,
                "razas": RAZAS,
                "profesiones": PROFESIONES,
                "armaduras": ARMADURAS,
                "listas_sortilegios": LISTAS_SORTILEGIOS,
                "habilidades_rs1": HABILIDADES_RS1,
                "habilidades_secundarias": HABILIDADES_SECUNDARIAS,
                "caracteristicas_habilidades": CARACTERISTICAS_HABILIDADES,
                "habilidades_sin_grados": list(HABILIDADES_SIN_GRADOS),
                # Tablas oficiales del manual
                "tabla_bt1": TABLA_BT1_FILAS,
                "tabla_bt2": TABLA_BT2,
                "tabla_bt3": TABLA_BT3,
                "tabla_bt4": TABLA_BT4,
                "tabla_bt5": {
                    "columnas_peso": TABLA_BT5_COLUMNAS_PESO,
                    "filas": TABLA_BT5_FILAS,
                },
                "tabla_bt6": PROFESIONES,
                "tabla_cgt1": TABLA_CGT1,
                "tabla_cgt2": TABLA_CGT2,
                "tabla_cgt3": TABLA_CGT3,
                "tabla_cgt4": TABLA_CGT4,
                "tabla_cgt5": TABLA_CGT5,
                "tabla_st1": TABLA_ST1,
                "tabla_st3": TABLA_ST3,
                "tabla_st4": TABLA_ST4,
                "tabla_st5": TABLA_ST5,
                "tabla_venenos": TABLA_VENENOS,
                "hoja_rs1": HOJA_RS1_ESTRUCTURA,
            })
            return

        if path == "/api/personajes":
            # Listar archivos .py en personajes/
            pjs = []
            import re
            for f in sorted(PERSONAJES_DIR.glob("*.py")):
                if f.name.startswith("__"):
                    continue
                nombre_pj = f.stem.replace("_", " ").title()
                try:
                    with open(f, "r", encoding="utf-8") as pf:
                        content = pf.read()
                        m = re.search(r'["\']nombre["\']:\s*["\']([^"\']+)["\']', content)
                        if m:
                            nombre_pj = m.group(1)
                except Exception:
                    pass
                pjs.append({
                    "archivo": f.name,
                    "nombre_archivo": f.stem,
                    "nombre": nombre_pj,
                    "es_plantilla": f.name in PLANTILLAS_PROTEGIDAS,
                })
            pjs.sort(key=lambda item: (item["es_plantilla"], item["nombre"].lower()))
            self.send_json_response({"personajes": pjs})
            return

        if path.startswith("/api/personajes/"):
            nombre_arch, file_path = _resolver_archivo_personaje(path)
            if not nombre_arch or not file_path:
                self.send_error(400, "Nombre de archivo inválido")
                return
            if not file_path.exists():
                self.send_error(404, "Personaje no encontrado")
                return

            try:
                # Cargar el módulo Python dinámicamente
                spec = importlib.util.spec_from_file_location("pj_mod", file_path)
                pj_mod = importlib.util.module_from_spec(spec)
                spec.loader.exec_module(pj_mod)

                # Buscar la variable del diccionario del personaje
                pj_data = None
                for attr_name in dir(pj_mod):
                    if not attr_name.startswith("__") and isinstance(getattr(pj_mod, attr_name), dict):
                        val = getattr(pj_mod, attr_name)
                        if "datos_generales" in val and "caracteristicas" in val:
                            pj_data = val
                            break

                if pj_data is None:
                    self.send_error(500, "No se encontró el diccionario del personaje en el archivo .py")
                    return

                self.send_json_response({"personaje": pj_data, "archivo": nombre_arch})
                return
            except Exception as e:
                self.send_error(500, f"Error cargando personaje: {e}")
                return

        # Para archivos estáticos normales (HTML, CSS, JS)
        super().do_GET()

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_DELETE(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path.startswith("/api/personajes/"):
            nombre_arch, file_path = _resolver_archivo_personaje(path)
            if not nombre_arch or not file_path:
                self.send_json_response({"error": "Nombre de archivo inválido."}, status_code=400)
                return
            if nombre_arch in PLANTILLAS_PROTEGIDAS:
                self.send_json_response(
                    {"error": f"La plantilla oficial '{nombre_arch}' está protegida y no se puede borrar."},
                    status_code=403,
                )
                return
            if not file_path.exists():
                self.send_json_response({"error": "Personaje no encontrado."}, status_code=404)
                return
            try:
                file_path.unlink()
                self.send_json_response({
                    "status": "ok",
                    "mensaje": f"Personaje {nombre_arch} eliminado",
                    "archivo": nombre_arch,
                })
                return
            except Exception as e:
                self.send_error(500, f"Error borrando personaje: {e}")
                return

        self.send_error(404, "Endpoint no encontrado")

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path in ("/api/guardar", "/api/personajes"):
            content_length = int(self.headers.get("Content-Length", 0))
            post_data = self.rfile.read(content_length)

            try:
                data = json.loads(post_data.decode("utf-8"))
                pj = data.get("personaje", data)
                nombre = pj.get("datos_generales", {}).get("nombre", "personaje").strip()
                nombre_limpio = "".join(c for c in nombre if c.isalnum() or c in (" ", "_", "-")).strip()
                nombre_archivo = nombre_limpio.lower().replace(" ", "_") or "personaje"
                if not nombre_archivo.endswith(".py"):
                    nombre_archivo += ".py"

                if nombre_archivo in PLANTILLAS_PROTEGIDAS:
                    self.send_json_response(
                        {"error": f"No se puede sobrescribir la plantilla oficial '{nombre_archivo}'. Cambia el nombre del personaje para guardar una copia."},
                        status_code=403,
                    )
                    return

                destino = PERSONAJES_DIR / nombre_archivo
                codigo_py = exportar_personaje_a_codigo_python(pj)

                with open(destino, "w", encoding="utf-8") as f:
                    f.write(codigo_py)

                self.send_json_response({
                    "status": "ok",
                    "mensaje": f"Personaje guardado como {nombre_archivo}",
                    "archivo": nombre_archivo,
                    "codigo_python": codigo_py,
                })
                return
            except Exception as e:
                self.send_error(500, f"Error guardando personaje: {e}")
                return

        self.send_error(404, "Endpoint no encontrado")

    def send_json_response(self, data: dict, status_code: int = 200):
        body = json.dumps(data, ensure_ascii=False, indent=2).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(body)


def main():
    puerto = 8080
    if len(sys.argv) > 1:
        try:
            puerto = int(sys.argv[1])
        except ValueError:
            pass

    server_address = ("", puerto)
    httpd = HTTPServer(server_address, MERPHandler)
    print(f"============================================================")
    print(f"🏰 Servidor MERP iniciado con éxito")
    print(f"📜 Abre tu navegador en: http://localhost:{puerto}")
    print(f"⚔️  Directorio de personajes: {PERSONAJES_DIR}")
    print(f"============================================================")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nServidor detenido.")
        httpd.server_close()


if __name__ == "__main__":
    main()

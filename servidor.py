#!/usr/bin/env python3
"""
Servidor local para el Generador de Personajes de El Señor de los Anillos (MERP).
Sirve la interfaz web visual y expone la API para gestionar reglas y personajes en Python.
"""

import sys
import os
import re
import json
import html as html_lib
import shutil
import socket
import subprocess
import tempfile
import threading
import webbrowser
import importlib.util
from pathlib import Path
from http.server import HTTPServer, SimpleHTTPRequestHandler
import urllib.parse

# Rutas compatibles tanto en ejecución directa desde Python como empaquetado con PyInstaller (.exe)
IS_FROZEN = getattr(sys, "frozen", False)
BASE_DIR = Path(sys.executable).resolve().parent if IS_FROZEN else Path(__file__).resolve().parent
RESOURCE_DIR = Path(getattr(sys, "_MEIPASS", BASE_DIR))
if str(RESOURCE_DIR) not in sys.path:
    sys.path.insert(0, str(RESOURCE_DIR))
if str(BASE_DIR) not in sys.path:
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
    DETALLES_LISTAS_SORTILEGIOS,
    HABILIDADES_RS1,
    HOJA_RS1_ESTRUCTURA,
)
from merp.exportador_python import exportar_personaje_a_codigo_python

def _resolver_dir_personajes(base_dir: Path, is_frozen: bool) -> Path:
    """Devuelve una carpeta escribible para guardar los personajes del jugador."""
    if not is_frozen:
        p = base_dir / "personajes"
        p.mkdir(exist_ok=True)
        return p
    for cand in (base_dir / "personajes", Path.home() / "MERP_Personajes"):
        try:
            cand.mkdir(parents=True, exist_ok=True)
            probe = cand / ".write_test"
            probe.write_text("ok", encoding="utf-8")
            probe.unlink()
            return cand
        except OSError:
            continue
    return Path.home()


WEB_DIR = RESOURCE_DIR / "web"
PLANTILLAS_DIR = RESOURCE_DIR / "personajes"
PERSONAJES_DIR = _resolver_dir_personajes(BASE_DIR, IS_FROZEN)
if not IS_FROZEN:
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


def _construir_payload_reglas() -> dict:
    """Construye el diccionario completo de reglas y tablas oficiales servido a la interfaz web."""
    return {
        "abreviaturas_caracs": ABREVIATURAS_CARACS,
        "caracteristicas_orden": CARACTERISTICAS_ORDEN,
        "razas": RAZAS,
        "profesiones": PROFESIONES,
        "armaduras": ARMADURAS,
        "listas_sortilegios": LISTAS_SORTILEGIOS,
        "detalles_listas_sortilegios": DETALLES_LISTAS_SORTILEGIOS,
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
    }


def _cargar_dict_personaje(file_path: Path):
    """Carga un módulo .py de personaje y devuelve su diccionario principal o None."""
    spec = importlib.util.spec_from_file_location(f"pj_mod_{file_path.stem}", file_path)
    pj_mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(pj_mod)
    for attr_name in dir(pj_mod):
        if not attr_name.startswith("__") and isinstance(getattr(pj_mod, attr_name), dict):
            val = getattr(pj_mod, attr_name)
            if "datos_generales" in val and "caracteristicas" in val:
                return val
    return None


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


def _construir_html_pdf_rs1(html_front: str, html_back: str, titulo: str) -> str:
    """Compone un documento HTML autocontenido con styles.css local para renderizar RS-1 en A4 (2 págs.)."""
    styles_path = WEB_DIR / "css" / "styles.css"
    css_text = styles_path.read_text(encoding="utf-8") if styles_path.exists() else ""
    limpiar_scripts = lambda s: re.sub(r"<script\b[^>]*>[\s\S]*?</script>", "", s or "", flags=re.IGNORECASE)
    front_clean = limpiar_scripts(html_front)
    back_clean = limpiar_scripts(html_back)
    title_safe = html_lib.escape(titulo or "Hoja RS-1 MERP")
    return (
        "<!DOCTYPE html>\n"
        '<html lang="es">\n<head>\n'
        '<meta charset="utf-8">\n'
        f"<title>{title_safe}</title>\n"
        "<style>\n"
        f"{css_text}\n"
        "@page { size: A4 portrait; margin: 6mm; }\n"
        "body.pdf-export-body { background: #fff !important; margin: 0 !important; padding: 0 !important; }\n"
        "</style>\n</head>\n"
        '<body class="pdf-export-body">\n'
        '<main class="main-container">\n'
        '<section id="step-12" class="wizard-panel active">\n'
        f"{front_clean}\n{back_clean}\n"
        "</section>\n</main>\n</body>\n</html>"
    )


def _renderizar_pdf_desde_html(doc_html: str) -> bytes:
    """Genera un PDF A4 usando WeasyPrint, Python del sistema o un navegador headless local."""
    try:
        import weasyprint  # type: ignore
        return weasyprint.HTML(string=doc_html, base_url=str(WEB_DIR)).write_pdf()
    except ImportError:
        pass

    # Si se ejecuta desde un .venv sin weasyprint, intentar usar el python3 del sistema si lo tiene
    exe_actual = Path(sys.executable)
    for sys_py in dict.fromkeys(
        p for p in (str(Path(sys.base_prefix) / "bin" / "python3"), "/usr/bin/python3", shutil.which("python3"))
        if p and os.path.exists(p) and Path(p) != exe_actual
    ):
        try:
            proc = subprocess.run(
                [
                    sys_py,
                    "-c",
                    "import sys, weasyprint; sys.stdout.buffer.write(weasyprint.HTML(string=sys.stdin.read(), base_url=sys.argv[1]).write_pdf())",
                    str(WEB_DIR),
                ],
                input=doc_html.encode("utf-8"),
                capture_output=True,
                timeout=20,
                check=True,
            )
            if proc.stdout.startswith(b"%PDF-"):
                return proc.stdout
        except Exception:
            continue

    candidatos_nav = [
        shutil.which(cmd)
        for cmd in (
            "google-chrome",
            "chromium",
            "chromium-browser",
            "msedge",
            "brave",
            "brave-browser",
            "vivaldi",
            "vivaldi-stable",
        )
    ]
    if os.name == "nt":
        for cand in (
            r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
            r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
            r"C:\Program Files\Google\Chrome\Application\chrome.exe",
            r"C:\Program Files\BraveSoftware\Brave-Browser\Application\brave.exe",
        ):
            if os.path.exists(cand):
                candidatos_nav.append(cand)

    sub_kwargs = {}
    if os.name == "nt" and hasattr(subprocess, "CREATE_NO_WINDOW"):
        sub_kwargs["creationflags"] = subprocess.CREATE_NO_WINDOW

    for navegador in dict.fromkeys(p for p in candidatos_nav if p):
        try:
            with tempfile.TemporaryDirectory() as tmp_dir:
                html_path = Path(tmp_dir) / "hoja_rs1.html"
                pdf_path = Path(tmp_dir) / "hoja_rs1.pdf"
                html_path.write_text(doc_html, encoding="utf-8")
                subprocess.run(
                    [
                        navegador,
                        "--headless",
                        "--disable-gpu",
                        "--no-pdf-header-footer",
                        f"--print-to-pdf={pdf_path}",
                        html_path.as_uri(),
                    ],
                    check=True,
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                    timeout=20,
                    **sub_kwargs,
                )
                if pdf_path.exists():
                    return pdf_path.read_bytes()
        except Exception:
            continue

    raise RuntimeError("pdf_engine_unavailable")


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
            self.send_json_response(_construir_payload_reglas())
            return

        if path == "/api/personajes":
            # Listar personajes propios (PERSONAJES_DIR) + plantillas oficiales (PLANTILLAS_DIR)
            por_archivo = {}
            directorios = [PERSONAJES_DIR]
            if PLANTILLAS_DIR.resolve() != PERSONAJES_DIR.resolve() and PLANTILLAS_DIR.exists():
                directorios.insert(0, PLANTILLAS_DIR)
            for carpeta in directorios:
                if not carpeta.exists():
                    continue
                for f in sorted(carpeta.glob("*.py")):
                    if f.name.startswith("__"):
                        continue
                    es_tpl = f.name in PLANTILLAS_PROTEGIDAS
                    if carpeta != PLANTILLAS_DIR and es_tpl and f.name in por_archivo:
                        continue
                    nombre_pj = f.stem.replace("_", " ").title()
                    try:
                        content = f.read_text(encoding="utf-8")
                        m = re.search(r'["\']nombre["\']:\s*["\']([^"\']+)["\']', content)
                        if m:
                            nombre_pj = m.group(1)
                    except Exception:
                        pass
                    por_archivo[f.name] = {
                        "archivo": f.name,
                        "nombre_archivo": f.stem,
                        "nombre": nombre_pj,
                        "es_plantilla": es_tpl,
                    }
            pjs = sorted(por_archivo.values(), key=lambda item: (item["es_plantilla"], item["nombre"].lower()))
            self.send_json_response({"personajes": pjs})
            return

        if path.startswith("/api/personajes/"):
            nombre_arch, file_path = _resolver_archivo_personaje(path)
            if not nombre_arch or not file_path:
                self.send_error(400, "Nombre de archivo inválido")
                return
            if nombre_arch in PLANTILLAS_PROTEGIDAS and (PLANTILLAS_DIR / nombre_arch).exists():
                file_path = PLANTILLAS_DIR / nombre_arch
            if not file_path.exists():
                self.send_error(404, "Personaje no encontrado")
                return

            try:
                pj_data = _cargar_dict_personaje(file_path)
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

        if path == "/api/exportar_pdf":
            content_length = int(self.headers.get("Content-Length", 0))
            post_data = self.rfile.read(content_length)
            try:
                data = json.loads(post_data.decode("utf-8"))
                html_front = data.get("html_front", "")
                html_back = data.get("html_back", "")
                if not html_front.strip() or not html_back.strip():
                    self.send_json_response({"error": "Faltan bloques de la hoja RS-1."}, status_code=400)
                    return
                nombre = str(data.get("nombre", "personaje")).strip()
                slug = "".join(c for c in nombre if c.isalnum() or c in (" ", "_", "-")).strip().lower().replace(" ", "_") or "personaje"
                doc_html = _construir_html_pdf_rs1(html_front, html_back, f"Hoja RS-1 — {nombre or slug}")
                pdf_bytes = _renderizar_pdf_desde_html(doc_html)
                self.send_response(200)
                self.send_header("Content-Type", "application/pdf")
                self.send_header("Content-Disposition", f'attachment; filename="{slug}_RS1.pdf"')
                self.send_header("Content-Length", str(len(pdf_bytes)))
                self.send_header("Access-Control-Allow-Origin", "*")
                self.end_headers()
                self.wfile.write(pdf_bytes)
                return
            except RuntimeError as err:
                if "pdf_engine_unavailable" in str(err):
                    self.send_json_response({"error": "pdf_engine_unavailable"}, status_code=501)
                    return
                self.send_json_response({"error": str(err)}, status_code=500)
                return
            except Exception as e:
                self.send_json_response({"error": f"Error generando PDF: {e}"}, status_code=500)
                return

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


def _puerto_disponible(puerto: int) -> bool:
    """Comprueba si un puerto TCP local está libre para aceptar conexiones."""
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        try:
            sock.bind(("", puerto))
            return True
        except OSError:
            return False


def _seleccionar_puerto(puerto_inicial: int, permitir_alternativo: bool = True) -> int:
    """Devuelve puerto_inicial si está libre o busca el siguiente disponible hasta +20."""
    if _puerto_disponible(puerto_inicial) or not permitir_alternativo:
        return puerto_inicial
    for candidato in range(puerto_inicial + 1, puerto_inicial + 21):
        if _puerto_disponible(candidato):
            return candidato
    return puerto_inicial


def main():
    if hasattr(sys.stdout, "reconfigure"):
        try:
            sys.stdout.reconfigure(encoding="utf-8", errors="replace")
        except Exception:
            pass
    puerto_base = 8080
    puerto_explicito = False
    abrir_navegador = os.environ.get("MERP_NO_BROWSER", "").strip().lower() not in ("1", "true", "yes")

    env_port = os.environ.get("PORT", "").strip()
    if env_port:
        try:
            puerto_base = int(env_port)
            puerto_explicito = True
        except ValueError:
            pass

    for arg in sys.argv[1:]:
        if arg in ("--no-browser", "--sin-navegador"):
            abrir_navegador = False
            continue
        try:
            puerto_base = int(arg)
            puerto_explicito = True
        except ValueError:
            pass

    puerto = _seleccionar_puerto(puerto_base, permitir_alternativo=not puerto_explicito)
    server_address = ("", puerto)
    httpd = HTTPServer(server_address, MERPHandler)
    url = f"http://localhost:{puerto}"
    print("=" * 60)
    print("🏰 Generador de Personajes MERP iniciado con éxito")
    if puerto != puerto_base:
        print(f"ℹ️  El puerto {puerto_base} estaba ocupado; usando el puerto {puerto}.")
    print(f"📜 Abre tu navegador en: {url}")
    print(f"⚔️  Directorio de personajes: {PERSONAJES_DIR}")
    print("ℹ️  Cierra esta ventana o pulsa Ctrl+C cuando termines de jugar.")
    print("=" * 60)

    if abrir_navegador:
        timer = threading.Timer(0.4, lambda: webbrowser.open(url))
        timer.daemon = True
        timer.start()

    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nServidor detenido.")
        httpd.server_close()


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""
Empaquetador del Generador de Personajes MERP en un ejecutable único con PyInstaller.
Pensado para ejecutarse en Windows (localmente o mediante GitHub Actions) y generar
dist/GeneradorMERP.exe + dist/GeneradorMERP-Windows.zip listos para compartir.
"""
import os
import shutil
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(BASE_DIR))

from servidor import PLANTILLAS_PROTEGIDAS

LEEME_USUARIO = """EL SEÑOR DE LOS ANILLOS (MERP) — GENERADOR DE PERSONAJES
=========================================================

CÓMO USARLO (SIN INSTALAR NADA):
1. Extrae todo el contenido de este ZIP en una carpeta (por ejemplo en tu Escritorio o Documentos).
2. Haz doble clic en "GeneradorMERP.exe".
3. Si Windows muestra el aviso azul "Windows protegió su PC":
   pulsa "Más información" -> "Ejecutar de todas formas".
   (Aparece solo porque el programa no tiene firma comercial de pago.)
4. Se abrirá una pequeña ventana de estado y tu navegador con la aplicación.
   NO cierres esa ventana negra mientras estés creando o imprimiendo fichas;
   ciérrala cuando termines de jugar.

DÓNDE SE GUARDAN TUS PERSONAJES:
- Los personajes que pulses en "Guardar" se almacenan en una carpeta llamada "personajes"
  junto al ejecutable (por eso conviene no ejecutarlo dentro del propio ZIP).
- También puedes usar "Exportar", "Importar" y "PDF" (requiere Microsoft Edge o Chrome instalado).
"""


def main():
    sep = os.pathsep
    dist_dir = BASE_DIR / "dist"
    build_dir = BASE_DIR / "build"
    dist_dir.mkdir(exist_ok=True)

    with tempfile.TemporaryDirectory() as tmp:
        tmp_path = Path(tmp)
        staging_pjs = tmp_path / "personajes"
        staging_pjs.mkdir(parents=True, exist_ok=True)

        init_py = BASE_DIR / "personajes" / "__init__.py"
        if init_py.exists():
            shutil.copy2(init_py, staging_pjs / "__init__.py")
        for tpl in sorted(PLANTILLAS_PROTEGIDAS):
            src = BASE_DIR / "personajes" / tpl
            if src.exists():
                shutil.copy2(src, staging_pjs / tpl)

        cmd = [
            sys.executable,
            "-m",
            "PyInstaller",
            "--noconfirm",
            "--clean",
            "--onefile",
            "--console",
            "--name",
            "GeneradorMERP",
            "--workpath",
            str(build_dir),
            "--distpath",
            str(dist_dir),
            "--specpath",
            str(tmp_path),
            "--hidden-import",
            "merp",
            "--hidden-import",
            "merp.reglas",
            "--hidden-import",
            "merp.exportador_python",
            "--add-data",
            f"{BASE_DIR / 'web'}{sep}web",
            "--add-data",
            f"{BASE_DIR / 'merp'}{sep}merp",
            "--add-data",
            f"{staging_pjs}{sep}personajes",
            str(BASE_DIR / "servidor.py"),
        ]
        print("Ejecutando PyInstaller:", " ".join(cmd))
        subprocess.run(cmd, check=True)

    exe_name = "GeneradorMERP.exe" if os.name == "nt" else "GeneradorMERP"
    exe_path = dist_dir / exe_name
    if not exe_path.exists():
        raise FileNotFoundError(f"No se encontró el ejecutable esperado en {exe_path}")

    leeme_path = dist_dir / "LEEME.txt"
    leeme_path.write_text(LEEME_USUARIO, encoding="utf-8")

    zip_name = "GeneradorMERP-Windows.zip" if os.name == "nt" else "GeneradorMERP-Linux.zip"
    zip_path = dist_dir / zip_name
    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.write(exe_path, arcname=exe_name)
        zf.write(leeme_path, arcname="LEEME.txt")

    print(f"Paquete generado con éxito: {zip_path}")


if __name__ == "__main__":
    main()

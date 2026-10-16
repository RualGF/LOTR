# aragorn.py
# Hoja de Personaje de El Señor de los Anillos (MERP / Joc Internacional)
# Generado para: Aragorn (Dúnedain Montaraz, Nivel 1)

aragorn = {
    # ==========================================================
    # DATOS GENERALES
    # ==========================================================
    "datos_generales": {
        "nombre": "Aragorn",
        "raza": "Dúnedain",
        "profesion": "Montaraz",
        "nivel": 1,
        "puntos_experiencia": 10000,
        "estatura": "1,80 m",
        "peso": "80 kg",
        "pelo": "Castaño",
        "ojos": "Marrones",
        "actitud": "Resuelta",
        "especial": "",
        "idiomas": {
        },
    },

    # ==========================================================
    # CARACTERÍSTICAS (Valores base, mods raciales BT-3 y bonos BT-1)
    # ==========================================================
    "caracteristicas": {
        "fuerza": {"valor": 50, "mod_raza": 0, "total": 50, "bono": 0},  # BT-1: +0
        "agilidad": {"valor": 50, "mod_raza": 0, "total": 50, "bono": 0},  # BT-1: +0
        "constitucion": {"valor": 50, "mod_raza": 0, "total": 50, "bono": 0},  # BT-1: +0
        "inteligencia": {"valor": 50, "mod_raza": 0, "total": 50, "bono": 0},  # BT-1: +0
        "intuicion": {"valor": 50, "mod_raza": 0, "total": 50, "bono": 0},  # BT-1: +0
        "presencia": {"valor": 50, "mod_raza": 0, "total": 50, "bono": 0},  # BT-1: +0
        "apariencia": {"valor": 50, "mod_raza": 0, "total": 50, "bono": 0},  # BT-1: +0
    },

    # ==========================================================
    # COMBATE Y RESISTENCIAS
    # ==========================================================
    "combate": {
        "armadura": "Sin armadura",
        "bonificacion_defensiva_bd": 0,  # BD total
        "puntos_vida": 20,  # PV máximos
        "puntos_poder": 0,  # Puntos de Poder mágicos
        "penalizacion_carga": 0,
        "tiradas_resistencia": {
        },
    },

    # ==========================================================
    # HABILIDADES (Grados, bono carac., profesión, objeto -> Total)
    # ==========================================================
    "habilidades": {
    },

    # ==========================================================
    # LISTAS DE SORTILEGIOS
    # ==========================================================
    "listas_sortilegios": [
    ],

    # ==========================================================
    # EQUIPO Y OBJETOS
    # ==========================================================
    "equipo": [
    ],
}

# Para imprimir un resumen rápido al ejecutar directamente el archivo:
if __name__ == "__main__":
    print(f"--- Ficha de {aragorn['datos_generales']['nombre']} ---")
    print(f"Raza: {aragorn['datos_generales']['raza']} | Profesión: {aragorn['datos_generales']['profesion']} | Nivel: {aragorn['datos_generales']['nivel']}")
    print(f"Puntos de Vida (PV): {aragorn['combate']['puntos_vida']} | BD: {aragorn['combate']['bonificacion_defensiva_bd']} | PP: {aragorn['combate']['puntos_poder']}")
    print("Características:")
    for k, v in aragorn["caracteristicas"].items():
        print(f"  {k.upper()[:3]}: {v['total']} (Bono: {v['bono']:+d})")

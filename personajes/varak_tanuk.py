# varak_tanuk.py
# Ficha oficial de Varak Tanuk (Extraída de las páginas 37 y 38 del libro de reglas de Joc Internacional)

varak_tanuk = {
    "datos_generales": {
        "nombre": "Varak Tanuk",
        "raza": "Dúnedain",
        "profesion": "Montaraz",
        "nivel": 1,
        "puntos_experiencia": 10000,
        "estatura": "1,90 m",
        "peso": "110 kg",
        "pelo": "Negro",
        "ojos": "Grises",
        "actitud": "Severa",
        "especial": "Muy observador (+10 a Percepción y Rastrear)",
        "idiomas": {
            "Adunaico": 4,
            "Oestron": 5,
            "Quenya": 2,
            "Sindarin": 5,
            "Rohírrico": 3,
            "Hobbítico": 1,
            "Silvano": 1,
        },
    },
    "caracteristicas": {
        "fuerza": {"valor": 98, "bono_normal": 20, "mod_raza": 5, "bono_total": 25, "bono": 25},
        "agilidad": {"valor": 91, "bono_normal": 10, "mod_raza": 0, "bono_total": 10, "bono": 10},
        "constitucion": {"valor": 90, "bono_normal": 10, "mod_raza": 10, "bono_total": 20, "bono": 20},  # Reemplazada por 90 por CP
        "inteligencia": {"valor": 44, "bono_normal": 0, "mod_raza": 0, "bono_total": 0, "bono": 0},
        "intuicion": {"valor": 85, "bono_normal": 5, "mod_raza": 0, "bono_total": 5, "bono": 5},
        "presencia": {"valor": 63, "bono_normal": 0, "mod_raza": 5, "bono_total": 5, "bono": 5},
        "apariencia": {"valor": 77, "bono_presencia": 5, "total": 82},
    },
    "combate": {
        "dominio": "Canalización",
        "puntos_vida": 49,  # 5 grados DF (5+8+4+3+4 = 24) + Bono CON 20 + 5 base = 49
        "puntos_poder": 1,  # Intuición 85 da 1 PP por nivel
        "bonificacion_defensiva_bd": 10,  # AGI +10 (sin escudo)
        "peso_equipo": 35.7,
        "penalizacion_peso": 25,
        "penalizacion_carga": 0,  # FUE +25 compensa el peso de 35,7 kg (-25)
        "equipo_protector": {
            "armadura": "Cuero endurecido",
            "escudo": "",
            "yelmo": "Cuero",
            "brazales": "",
            "grebas": "",
        },
    },
    "bonos_objeto": {
        "de_filo": 15,
        "rastrear": 10,
        "percepcion": 5,
    },
    "habilidades_secundarias": [
        {"nombre": "Conocimiento de cuevas", "carac": "inteligencia", "grados": 5, "obj": 0},
    ],
    "grados_habilidad": {
        "sin_armadura": 1,
        "cuero": 0,
        "cuero_endurecido": 3,
        "cota_de_malla": 0,
        "coraza": 0,
        "de_filo": 4,
        "contundentes": 0,
        "a_dos_manos": 1,
        "arrojadizas": 0,
        "proyectiles": 0,
        "armas_de_asta": 1,
        "trepar": 1,
        "montar": 1,
        "nadar": 1,
        "rastrear": 1,
        "emboscar": 0,
        "acechar_esconderse": 1,
        "abrir_cerraduras": 0,
        "desactivar_trampas": 0,
        "leer_runas": 0,
        "usar_objetos": 0,
        "sortilegios_dirigidos": 0,
        "percepcion": 1,
        "desarrollo_fisico": 5,
        "sortilegios_base": 0,
        "liderazgo_influencia": 0,
        "bonificacion_defensiva": 0,
        "tr_esencia": 0,
        "tr_canalizacion": 0,
        "tr_venenos": 0,
        "tr_enfermedad": 0,
    },
    "listas_sortilegios": [
        "Vías del Movimiento",
    ],
    "equipo": [
        "Espada ancha mágica de calidad (+15 BO, peso 1,5 kg)",
        "Armadura de cuero endurecido",
        "Yelmo de cuero (-5 a Percepción)",
        "Hacha (peso 1,5 kg)",
        "Arco compuesto (peso 1,5 kg)",
        "Carcaj con 20 flechas (peso 1,0 kg)",
        "Mochila con suministros y raciones",
        "Cuerda de 15 m con garfio",
        "2 gemas de oro y 15 monedas de plata",
    ],
}

if __name__ == "__main__":
    print(f"=== Ficha de {varak_tanuk['datos_generales']['nombre']} ===")
    print(f"Raza: {varak_tanuk['datos_generales']['raza']} | Profesión: {varak_tanuk['datos_generales']['profesion']} | Nivel: {varak_tanuk['datos_generales']['nivel']}")
    print(f"PV: {varak_tanuk['combate']['puntos_vida']} | BD: {varak_tanuk['combate']['bonificacion_defensiva_bd']} | PP: {varak_tanuk['combate']['puntos_poder']}")
    print("Características:")
    for k, v in varak_tanuk["caracteristicas"].items():
        val = v.get("total", v.get("valor", 0))
        bono = v.get("bono", v.get("bono_total", 0))
        print(f"  {k.upper()[:3]}: {val} (Bono: {bono:+d})")

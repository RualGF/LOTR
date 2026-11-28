# aragorn.py
# Plantilla de personaje jugador: Aragorn (Dúnadan Montaraz, Nivel 1)

aragorn = {
    "datos_generales": {
        "nombre": "Aragorn II",
        "raza": "Dúnedain",
        "profesion": "Montaraz",
        "nivel": 1,
        "puntos_experiencia": 10000,
        "estatura": "1,98 m",
        "peso": "95 kg",
        "pelo": "Negro",
        "ojos": "Grises",
        "actitud": "Sereno, resuelto y noble",
        "especial": "Muy observador (+10 Percepción y Rastrear)",
        "sexo": "H",
        "idiomas": {
            "Oestron": 5,
            "Sindarin": 5,
            "Adunaico": 4,
            "Quenya": 3,
            "Rohírrico": 2,
        },
    },
    "caracteristicas": {
        "fuerza": {"tirada_base": 96, "valor": 96, "bono_normal": 15, "mod_raza": 5, "bono_total": 20},
        "agilidad": {"tirada_base": 95, "valor": 95, "bono_normal": 15, "mod_raza": 0, "bono_total": 15},
        "constitucion": {"tirada_base": 90, "valor": 90, "bono_normal": 10, "mod_raza": 10, "bono_total": 20, "cp_sustituido_90": True, "tirada_pre_90": 65},
        "inteligencia": {"tirada_base": 90, "valor": 90, "bono_normal": 10, "mod_raza": 0, "bono_total": 10, "pp": 1},
        "intuicion": {"tirada_base": 92, "valor": 92, "bono_normal": 10, "mod_raza": 0, "bono_total": 10, "pp": 1},
        "presencia": {"tirada_base": 98, "valor": 98, "bono_normal": 20, "mod_raza": 5, "bono_total": 25},
        "apariencia": {"valor": 70, "bono_presencia": 25, "total": 95},
    },
    "tiradas_disponibles": [96, 95, 65, 90, 92, 98],
    "asignacion_dados": {"fuerza": 0, "agilidad": 1, "constitucion": None, "inteligencia": 3, "intuicion": 4, "presencia": 5},
    "combate": {
        "dominio": "Canalización",
        "armadura": "Cuero endurecido",
        "bonificacion_defensiva_bd": 15,
        "puntos_vida": 50,
        "tiradas_pv": [6, 5, 5, 5, 4],
        "puntos_poder": 1,
        "peso_equipo": 9.25,
        "penalizacion_peso": 5,
        "penalizacion_carga": 0,
        "equipo_protector": {
            "armadura": "Cuero endurecido",
            "escudo": False,
            "yelmo": False,
            "brazales": False,
            "grebas": False,
        },
    },
    "grados_adolescencia": {
        "sin_armadura": 1,
        "cuero_endurecido": 1,
        "cota_de_malla": 2,
        "de_filo": 2,
        "a_dos_manos": 1,
        "proyectiles": 1,
        "armas_de_asta": 1,
        "montar": 1,
        "nadar": 1,
        "leer_runas": 1,
        "usar_objetos": 1,
        "desarrollo_fisico": 3,
    },
    "grados_desarrollo": {
        "cuero_endurecido": 2,
        "de_filo": 2,
        "trepar": 1,
        "rastrear": 2,
        "acechar_esconderse": 2,
        "percepcion": 1,
        "desarrollo_fisico": 2,
    },
    "transferencias_desarrollo": [
        {"id": "tr-aragorn-1", "origen": "generales", "destino": "df", "puntos": 2},
        {"id": "tr-aragorn-2", "origen": "idiomas", "destino": "percepcion", "puntos": 1},
    ],
    "grados_habilidad": {
        "sin_armadura": 1,
        "cuero_endurecido": 3,
        "cota_de_malla": 2,
        "de_filo": 4,
        "a_dos_manos": 1,
        "proyectiles": 1,
        "armas_de_asta": 1,
        "trepar": 1,
        "montar": 1,
        "nadar": 1,
        "rastrear": 2,
        "acechar_esconderse": 2,
        "leer_runas": 1,
        "usar_objetos": 1,
        "percepcion": 1,
        "desarrollo_fisico": 5,
    },
    "elecciones_historial": [
        {"tipo": "capacidades_especiales", "rango": "81-85", "titulo_corto": "Muy observador (+10 Percepción/Rastrear)"},
        {"tipo": "objetos_especiales", "rango": "01-60", "subtipo_obj": "arma_magica", "arma_id_obj": "espada_ancha", "nombre_obj": "Espada de los Reyes del Norte (+10 BO)"},
        {"tipo": "grados_no_profesionales", "subopcion": "secundaria", "hab": "forrajear"},
    ],
    "bonos_objeto": {},
    "bonos_objeto_manual": {},
    "habilidades_secundarias": [
        {"id": "forrajear", "nombre": "Forrajear", "carac": "intuicion", "abr": "I", "sufijo": "ME", "grados_historial": 5, "grados_desarrollo": 0, "bono_esp": 0, "bono_obj": 0, "agregada_manualmente": False},
    ],
    "listas_sortilegios": [
        "Dominio de las sendas",
    ],
    "armas_inicio": {"arma1": "espada_ancha", "arma2": "arco_largo"},
    "equipo_comprado": [
        {"id": "carcaj_flechas", "cat": "accesorios", "nombre": "Carcaj con 20 flechas", "precio": "5mb", "precio_me": 500, "peso": 1.5, "cantidad": 1, "puesto": False},
        {"id": "capa", "cat": "accesorios", "nombre": "Capa", "precio": "9mb", "precio_me": 900, "peso": 1.0, "cantidad": 1, "puesto": True},
        {"id": "saco_dormir", "cat": "accesorios", "nombre": "Saco de dormir (lana) / Manta", "precio": "2mb", "precio_me": 200, "peso": 2.5, "cantidad": 1, "puesto": False},
        {"id": "raciones_viaje", "cat": "accesorios", "nombre": "Raciones de viaje (1 semana)", "precio": "1mb", "precio_me": 100, "peso": 7.0, "cantidad": 1, "puesto": False},
    ],
    "monedas": {"mo": 1, "mp": 8, "mb": 3, "mc": 0, "me": 0, "mm": 0, "gemas": 0},
    "equipo": [
        "Espada ancha mágica (+10 BO)",
        "Arco largo y carcaj con 20 flechas",
        "Armadura de cuero endurecido (puesta)",
        "Capa montaraz, manta de lana y raciones de viaje",
    ],
    "apendice1_opciones": {
        "beornida_cambiante": False,
        "omitir_restricciones_dj": False,
        "clima_umli": "templado",
        "luz_entorno": "oscuridad",
    },
    "historia_estilo": "cronica",
    "historia_tono": "epico",
    "historia_origen": "arnor",
    "historia_estirpe": "montaraz_norte",
    "historia_personaje": "Criado en Rivendel bajo tutela élfica como heredero de Arnor, Aragorn recorre los pasos del septentrión bajo el manto austero de los montaraces del Norte antes de que llegue la hora de reclamar su linaje.",
}

if __name__ == "__main__":
    print(f"--- Ficha de {aragorn['datos_generales']['nombre']} ---")
    print(f"Raza: {aragorn['datos_generales']['raza']} | Profesión: {aragorn['datos_generales']['profesion']} | Nivel: {aragorn['datos_generales']['nivel']}")
    print(f"Puntos de Vida (PV): {aragorn['combate']['puntos_vida']} | BD: {aragorn['combate']['bonificacion_defensiva_bd']} | PP: {aragorn['combate']['puntos_poder']}")
    for k, v in aragorn["caracteristicas"].items():
        val = v.get("total", v.get("valor", 0))
        bono = v.get("bono_total", v.get("bono", 0))
        print(f"  {k.upper()[:3]}: {val} (Bono: {bono:+d})")

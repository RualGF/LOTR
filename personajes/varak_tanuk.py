# varak_tanuk.py
# Ficha oficial de Varak Tanuk (Extraída íntegramente de las páginas 29-38 del manual de MERP / Joc Internacional)

varak_tanuk = {
    # ==========================================================
    # DATOS GENERALES
    # ==========================================================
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
        "actitud": "Severa y noble",
        "especial": "Muy observador (+10 a Percepción y Rastrear)",
        "sexo": "H",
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

    # ==========================================================
    # CARACTERÍSTICAS (Tiradas base: 91, 98, 28->90 CP, 44, 85, 63)
    # ==========================================================
    "caracteristicas": {
        "fuerza": {"tirada_base": 98, "valor": 98, "bono_normal": 20, "mod_raza": 5, "bono_total": 25, "bono": 25},
        "agilidad": {"tirada_base": 91, "valor": 91, "bono_normal": 10, "mod_raza": 0, "bono_total": 10, "bono": 10},
        "constitucion": {"tirada_base": 90, "valor": 90, "bono_normal": 10, "mod_raza": 10, "bono_total": 20, "bono": 20, "cp_sustituido_90": True, "tirada_pre_90": 28},
        "inteligencia": {"tirada_base": 44, "valor": 44, "bono_normal": 0, "mod_raza": 0, "bono_total": 0, "bono": 0},
        "intuicion": {"tirada_base": 85, "valor": 85, "bono_normal": 5, "mod_raza": 0, "bono_total": 5, "bono": 5, "pp": 1},
        "presencia": {"tirada_base": 63, "valor": 63, "bono_normal": 0, "mod_raza": 5, "bono_total": 5, "bono": 5},
        "apariencia": {"valor": 77, "bono_presencia": 5, "total": 82},
    },
    "tiradas_disponibles": [91, 98, 28, 44, 85, 63],
    "asignacion_dados": {"fuerza": 1, "agilidad": 0, "constitucion": None, "inteligencia": 3, "intuicion": 4, "presencia": 5},

    # ==========================================================
    # COMBATE Y RESISTENCIAS
    # ==========================================================
    "combate": {
        "dominio": "Canalización",
        "armadura": "Cuero endurecido",
        "bonificacion_defensiva_bd": 35,  # AGI +10 + Escudo +25 (+10 sin escudo)
        "puntos_vida": 49,  # 5 grados DF (5+8+4+3+4 = 24) + Bono CON 20 + 5 base = 49
        "tiradas_pv": [5, 8, 4, 3, 4],
        "puntos_poder": 1,  # Intuición 85 da 1 PP por nivel
        "peso_equipo": 35.25,
        "penalizacion_peso": 25,
        "penalizacion_carga": 0,  # FUE +25 compensa el peso (-25)
        "equipo_protector": {
            "armadura": "Cuero endurecido",
            "escudo": True,
            "yelmo": True,
            "brazales": False,
            "grebas": False,
        },
    },

    # ==========================================================
    # GRADOS (Adolescencia CGT-5 + Aprendizaje CGT-4)
    # ==========================================================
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
        "rastrear": 1,
        "acechar_esconderse": 1,
        "desactivar_trampas": 1,
        "percepcion": 1,
        "desarrollo_fisico": 2,
    },
    "transferencias_desarrollo": [
        {"id": "tr-varak-1", "origen": "generales", "destino": "df", "puntos": 2},
        {"id": "tr-varak-2", "origen": "idiomas", "destino": "percepcion", "puntos": 1},
    ],
    "grados_habilidad": {
        "sin_armadura": 1,
        "cuero": 0,
        "cuero_endurecido": 3,
        "cota_de_malla": 2,
        "coraza": 0,
        "de_filo": 4,
        "contundentes": 0,
        "a_dos_manos": 1,
        "arrojadizas": 0,
        "proyectiles": 1,
        "armas_de_asta": 1,
        "trepar": 1,
        "montar": 1,
        "nadar": 1,
        "rastrear": 1,
        "emboscar": 0,
        "acechar_esconderse": 1,
        "abrir_cerraduras": 0,
        "desactivar_trampas": 1,
        "leer_runas": 1,
        "usar_objetos": 1,
        "sortilegios_dirigidos": 0,
        "percepcion": 1,
        "desarrollo_fisico": 5,
    },

    # ==========================================================
    # HISTORIAL (3 puntos Dúnedain — Pág. 33) Y OBJETOS
    # ==========================================================
    "elecciones_historial": [
        {"tipo": "capacidades_especiales", "rango": "81-85", "titulo_corto": "Muy observador (+10 Percepción/Rastrear)"},
        {"tipo": "objetos_especiales", "rango": "90-00", "subtipo_obj": "arma_magica", "arma_id_obj": "espada_ancha", "nombre_obj": "Espada ancha mágica (+15 BO, 1,5 kg)"},
        {"tipo": "grados_no_profesionales", "subopcion": "secundaria", "hab": "conocimiento_cuevas"},
    ],
    "bonos_objeto": {},
    "bonos_objeto_manual": {},
    "habilidades_secundarias": [
        {"id": "conocimiento_cuevas", "nombre": "Conocimiento de las cuevas", "carac": "inteligencia", "abr": "INT", "sufijo": "ME", "grados_historial": 5, "grados_desarrollo": 0, "bono_esp": 0, "bono_obj": 0, "agregada_manualmente": False},
    ],

    # ==========================================================
    # LISTAS DE SORTILEGIOS Y EQUIPO (Pág. 31, 35, 36)
    # ==========================================================
    "listas_sortilegios": [
        "Vías de movimiento",
    ],
    "intentos_sortilegios": [
        {"lista": "Maneras de la naturaleza", "prob": 20},
    ],
    "armas_inicio": {"arma1": "hacha", "arma2": "arco_compuesto"},
    "equipo_comprado": [
        {"id": "yelmo_cuero", "cat": "equipo_protector", "nombre": "Yelmo de cuero", "precio": "25mb", "precio_me": 2500, "peso": 1.0, "cantidad": 1, "puesto": True, "tipo_protector": "yelmo"},
        {"id": "escudo", "cat": "equipo_protector", "nombre": "Escudo", "precio": "55mb", "precio_me": 5500, "peso": 7.5, "cantidad": 1, "puesto": False, "tipo_protector": "escudo"},
        {"id": "daga", "cat": "armas", "nombre": "Daga", "precio": "3mp", "precio_me": 3000, "peso": 0.5, "cantidad": 1, "puesto": False},
        {"id": "carcaj_flechas", "cat": "accesorios", "nombre": "Carcaj con 20 flechas", "precio": "5mb", "precio_me": 500, "peso": 1.5, "cantidad": 2, "puesto": False},
        {"id": "mochila", "cat": "accesorios", "nombre": "Mochila", "precio": "2mb", "precio_me": 200, "peso": 1.0, "cantidad": 1, "puesto": False},
        {"id": "saco_dormir", "cat": "accesorios", "nombre": "Saco de dormir (lana) / Manta", "precio": "2mb", "precio_me": 200, "peso": 2.5, "cantidad": 1, "puesto": False},
        {"id": "lona_embreada", "cat": "accesorios", "nombre": "Lona embreada (1,5x2,4 m.)", "precio": "1mb", "precio_me": 100, "peso": 2.0, "cantidad": 1, "puesto": False},
        {"id": "yesca_pedernal", "cat": "accesorios", "nombre": "Yesca y pedernal", "precio": "1mb", "precio_me": 100, "peso": 0.25, "cantidad": 1, "puesto": False},
        {"id": "cuerda_superior", "cat": "accesorios", "nombre": "Cuerda superior (15 m.)", "precio": "12mb", "precio_me": 1200, "peso": 1.5, "cantidad": 2, "puesto": False},
        {"id": "antorcha", "cat": "accesorios", "nombre": "Antorcha", "precio": "3me", "precio_me": 3, "peso": 0.5, "cantidad": 5, "puesto": False},
        {"id": "cantimplora", "cat": "accesorios", "nombre": "Cantimplora (0,5 litros, llena)", "precio": "1mc", "precio_me": 10, "peso": 0.5, "cantidad": 1, "puesto": False},
        {"id": "raciones_viaje", "cat": "accesorios", "nombre": "Raciones de viaje (1 semana)", "precio": "1mb", "precio_me": 100, "peso": 7.0, "cantidad": 1, "puesto": False},
    ],
    "monedas": {"mo": 0, "mp": 4, "mb": 8, "mc": 7, "me": 5, "mm": 0, "gemas": 0},
    "equipo": [
        "Espada ancha mágica (+15 BO, peso 1,5 kg)",
        "Armadura de cuero endurecido (puesta)",
        "Hacha (2,5 kg)",
        "Arco compuesto (1,5 kg)",
        "Yelmo de cuero (puesto, -5 a Percepción)",
        "Escudo (7,5 kg)",
        "Daga (0,5 kg)",
        "2 carcajes con 20 flechas c/u (3 kg)",
        "Mochila (1 kg) con manta, lona embreada, yesca y pedernal, 30 m de cuerda superior, 5 antorchas, cantimplora llena y raciones de viaje (1 semana)",
    ],
    "apendice1_opciones": {
        "beornida_cambiante": False,
        "omitir_restricciones_dj": False,
        "clima_umli": "templado",
        "luz_entorno": "oscuridad",
    },
    "historia_estilo": "cronica",
    "historia_tono": "equilibrado",
    "historia_origen": "arnor",
    "historia_estirpe": "montaraz_norte",
    "historia_personaje": "Varak es el hijo menor de Canae Tanuk, un montaraz dúnadan del Norte de Arnor. Toda su familia, a excepción de su padre, murió en un ataque orco cuando Varak era niño. Su padre lo adiestró en el conocimiento de las cuevas y los bosques antes de desaparecer cuando Varak tenía diecisiete años, dejándole únicamente su espada ancha de +15. Noble aunque implacable con los siervos de Sauron, acaba su aprendizaje junto a Pralom Durban decidido a averiguar qué le ocurrió a su padre mientras combate a la Sombra.",
}

if __name__ == "__main__":
    print(f"=== Ficha de {varak_tanuk['datos_generales']['nombre']} ===")
    print(f"Raza: {varak_tanuk['datos_generales']['raza']} | Profesión: {varak_tanuk['datos_generales']['profesion']} | Nivel: {varak_tanuk['datos_generales']['nivel']}")
    print(f"PV: {varak_tanuk['combate']['puntos_vida']} | BD: {varak_tanuk['combate']['bonificacion_defensiva_bd']} | PP: {varak_tanuk['combate']['puntos_poder']}")
    for k, v in varak_tanuk["caracteristicas"].items():
        val = v.get("total", v.get("valor", 0))
        bono = v.get("bono_total", v.get("bono", 0))
        print(f"  {k.upper()[:3]}: {val} (Bono: {bono:+d})")

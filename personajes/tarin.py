# tarin.py
# Hoja de Personaje de El Señor de los Anillos
# Generado para: Tarin (Burgueses Mago, Nivel 1)

tarin = {
    # ==========================================================
    # DATOS GENERALES
    # ==========================================================
    "datos_generales": {
        "nombre": "Tarin",
        "raza": "Burgueses",
        "profesion": "Mago",
        "nivel": 1,
        "puntos_experiencia": 10000,
        "estatura": "1,75 m",
        "peso": "80 kg",
        "pelo": "Negro",
        "ojos": "Marrones",
        "actitud": "Práctico",
        "especial": "Mirada atenta y calculadora",
        "idiomas": {
            "Oestron (lengua común)": 5,  # Grado 5
            "Adunaico": 3,  # Grado 3
            "Sindarin": 2,  # Grado 2
        },
    },

    # ==========================================================
    # CARACTERÍSTICAS (FUE, AGI, CON, INT, I, PRE, APA)
    # ==========================================================
    "caracteristicas": {
        "fuerza": {"valor": 33, "bono_normal": 0, "mod_raza": 5, "bono_total": 5},  # Normal: +0, Raza: +5 -> Total: +5
        "agilidad": {"valor": 92, "bono_normal": 10, "mod_raza": 0, "bono_total": 10},  # Normal: +10, Raza: +0 -> Total: +10
        "constitucion": {"valor": 91, "bono_normal": 10, "mod_raza": 0, "bono_total": 10},  # Normal: +10, Raza: +0 -> Total: +10
        "inteligencia": {"valor": 90, "bono_normal": 10, "mod_raza": 0, "bono_total": 10},  # Normal: +10, Raza: +0 -> Total: +10, 1 PP/nivel
        "intuicion": {"valor": 69, "bono_normal": 0, "mod_raza": 0, "bono_total": 0},  # Normal: +0, Raza: +0 -> Total: +0
        "presencia": {"valor": 71, "bono_normal": 0, "mod_raza": 0, "bono_total": 0},  # Normal: +0, Raza: +0 -> Total: +0
        "apariencia": {"valor": 35, "bono_presencia": 0, "total": 35},  # Tirada: 35 + Bono PRE: +0 -> APA: 35
    },

    # ==========================================================
    # COMBATE Y RESISTENCIAS
    # ==========================================================
    "combate": {
        "dominio": "Esencia",
        "armadura": "Sin armadura",
        "bonificacion_defensiva_bd": 0,
        "puntos_vida": 43,
        "puntos_poder": 1,
        "peso_equipo": 6.75,
        "penalizacion_peso": 0,
        "penalizacion_carga": 0,
        "equipo_protector": {
            "armadura": "Sin armadura",
            "escudo": "False",
            "yelmo": "False",
            "brazales": "False",
            "grebas": "False",
        },
    },

    # ==========================================================
    # GRADOS DE HABILIDAD
    # ==========================================================
    "grados_habilidad": {
        "sin_armadura": 1,
        "de_filo": 1,
        "proyectiles": 1,
        "trepar": 1,
        "montar": 1,
        "nadar": 1,
        "leer_runas": 3,
        "usar_objetos": 2,
        "desarrollo_fisico": 2,
        "percepcion": 1,
        "sortilegios_dirigidos": 1,
    },

    # ==========================================================
    # BONIFICACIONES DE OBJETOS
    # ==========================================================
    "bonos_objeto": {
    },

    # ==========================================================
    # HABILIDADES SECUNDARIAS
    # ==========================================================
    "habilidades_secundarias": [
    ],

    # ==========================================================
    # LISTAS DE SORTILEGIOS
    # ==========================================================
    "listas_sortilegios": [
        "Ley de la luz",
        "Mano de la Esencia",
    ],

    # ==========================================================
    # EQUIPO Y OBJETOS
    # ==========================================================
    "equipo": [
    ],
    "apendice1_opciones": {
        "beornida_cambiante": False,
        "omitir_restricciones_dj": False,
        "clima_umli": "templado",
        "luz_entorno": "oscuridad",
    },
    "historia_estilo": "cronica",
    "historia_tono": "equilibrado",
    "historia_origen": "",
    "historia_estirpe": "",
    "historia_personaje": "Nacido en los barrios gremiales y muelles de piedra de Pelargir, Tarin es un burgués, criado entre oficios urbanos, cofradías, casas de comercio y murmuraciones de taberna; fiel a los suyos, sabe leer gestos ajenos, ponderar acuerdos con rapidez y moverse entre nobles, guardias y pícaros sin perder el aplomo. Quienes se cruzan con él reparan al punto en que mide 1,75 m y ronda los 80 kg, luce cabello negro y ojos marrones, muestra un semblante duro y marcado por las penurias y como rasgo inconfundible, mirada atenta y calculadora. En el trato cercano se muestra práctico.\n\nTarin abrazó la senda del mago —oficio poco frecuente entre su pueblo—, apoyándose sobre todo en una agilidad presta y unos reflejos afilados y un aguante incansable. Aunque su vigor natural parecía destinarlo a las armas, la huella de un maestro y una obstinada vocación de estudio lo inclinaron hacia los saberes arcanos. Su adiestramiento se dejó sentir especialmente en la pericia para descifrar runas antiguas y manuscritos arcanos, despertar el poder oculto en artefactos y talismanes, endurecer su cuerpo frente a heridas y fatigas y escalar muros y riscos escarpados. Lejos de ceñirse a una instrucción rígida, orientó parte de su aprendizaje hacia saberes poco frecuentes en su oficio, reforzando especialmente disciplina de sortilegios. Canaliza sus sortilegios a través de la Esencia, habiendo dominado los secretos de Ley de la luz y Mano de la Esencia. Por cuna se expresa en Oestron, y además asimiló Adunaico y Sindarin siguiendo rutas de caravanas y viejas rutas comerciales. Ese objeto imbuido de poder enlaza de forma natural con su dominio mágico, ofreciéndole un respaldo precioso cuando el agotamiento acecha.\n\nSu pasado dejó huellas decisivas: recibió un talento natural poco común en desarrollo físico, conserva desde su juventud un talismán arcano), objeto encantado que encierra conjuros prestos para la jornada (1.º nivel (4 veces/día)) y partió con una bolsa bien provista procedente de la dote de partida de los suyos. Destaca por su desenvoltura social y agudeza para los asuntos de ciudad. Mira con escepticismo a las gentes montaraces de costumbres ásperas y teme los disturbios que arruinan el comercio.\n\nEn los albores de su andadura más allá de los refugios conocidos, emprende el camino armado con una daga y boleadoras, ropas de viaje sin armadura pesada; además lleva yesca y pedernal, raciones de gran pan, una manta de lana, una capa, una dosis de rewk y una dosis de arkasu, con una bolsa bien provista de oro y piezas de valor, movido por el propósito de saldar una vieja deuda gremial buscando fortuna fuera de las murallas.",
}

# Para imprimir un resumen rápido al ejecutar directamente el archivo:
if __name__ == "__main__":
    print(f"--- Ficha de {tarin['datos_generales']['nombre']} ---")
    print(f"Raza: {tarin['datos_generales']['raza']} | Profesión: {tarin['datos_generales']['profesion']} | Nivel: {tarin['datos_generales']['nivel']}")
    print(f"Puntos de Vida (PV): {tarin['combate']['puntos_vida']} | BD: {tarin['combate']['bonificacion_defensiva_bd']} | PP: {tarin['combate']['puntos_poder']}")
    print("Características:")
    abrs = {"fuerza": "FUE", "agilidad": "AGI", "constitucion": "CON", "inteligencia": "INT", "intuicion": "I", "presencia": "PRE", "apariencia": "APA"}
    for k, v in tarin["caracteristicas"].items():
        abr = abrs.get(k, k.upper()[:3])
        if k == "apariencia":
            print(f"  {abr}: {v.get('total', 77)}")
        else:
            print(f"  {abr}: {v.get('valor', 50)} (Bono: {v.get('bono_total', v.get('bono', 0)):+d})")

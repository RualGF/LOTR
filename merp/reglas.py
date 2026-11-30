"""
Reglas oficiales del Juego de Rol del Señor de los Anillos (MERP / Joc Internacional 1ª Edición).
Extraídas EXCLUSIVAMENTE del manual original "Libro de reglas del Señor de los Anillos.pdf":
- BT-1: Bonificaciones por característica y Puntos de Poder (pág. 28)
- BT-2: Efecto de la bonificación por característica en habilidades (pág. 29)
- BT-3: Modificaciones especiales según la raza (pág. 30)
- BT-4: Tabla de bonificaciones por grado de habilidad (pág. 37)
- BT-5: Penalizaciones por carga (pág. 37)
- BT-6: Tabla de profesiones (pág. 34)
- CGT-2: Opciones de historial (pág. 34)
- CGT-4: Tabla de puntos de desarrollo (pág. 36)
- CGT-5: Tabla de grados de habilidad en la adolescencia (pág. 32)
- ST-1: Idiomas de la Tierra Media (pág. 31)
- Hoja RS-1: Hoja oficial de personaje (pág. 196)
"""

from typing import Optional, Union

# ==============================================================================
# CARACTERÍSTICAS PRINCIPALES Y ABREVIATURAS OFICIALES (Pág. 27-28, 196)
# ==============================================================================
ABREVIATURAS_CARACS = {
    "fuerza": "FUE",
    "agilidad": "AGI",
    "constitucion": "CON",
    "inteligencia": "INT",
    "intuicion": "I",
    "presencia": "PRE",
    "apariencia": "APA",
}

CARACTERISTICAS_ORDEN = [
    ("fuerza", "FUE", "Fuerza"),
    ("agilidad", "AGI", "Agilidad"),
    ("constitucion", "CON", "Constitución"),
    ("inteligencia", "INT", "Inteligencia"),
    ("intuicion", "I", "Intuición"),
    ("presencia", "PRE", "Presencia"),
    ("apariencia", "APA", "Apariencia"),
]


# ==============================================================================
# BT-1: TABLA DE BONIFICACIONES POR CARACTERÍSTICA (Pág. 28)
# ==============================================================================
# Mapeo: (min_valor, max_valor): (bonificacion, puntos_poder_por_nivel)
TABLA_BT1 = {
    (102, 999): (35, 4),
    (101, 101): (30, 3),
    (100, 100): (25, 3),
    (98, 99): (20, 2),
    (95, 97): (15, 2),
    (90, 94): (10, 1),
    (75, 89): (5, 1),
    (25, 74): (0, 0),
    (10, 24): (-5, 0),
    (5, 9): (-10, 0),
    (3, 4): (-15, 0),
    (2, 2): (-20, 0),
    (1, 1): (-25, 0),
}

TABLA_BT1_FILAS = [
    {"rango": "102+", "min": 102, "max": 999, "bono": 35, "pp": 4},
    {"rango": "101", "min": 101, "max": 101, "bono": 30, "pp": 3},
    {"rango": "100", "min": 100, "max": 100, "bono": 25, "pp": 3},
    {"rango": "98-99", "min": 98, "max": 99, "bono": 20, "pp": 2},
    {"rango": "95-97", "min": 95, "max": 97, "bono": 15, "pp": 2},
    {"rango": "90-94", "min": 90, "max": 94, "bono": 10, "pp": 1},
    {"rango": "75-89", "min": 75, "max": 89, "bono": 5, "pp": 1},
    {"rango": "25-74", "min": 25, "max": 74, "bono": 0, "pp": 0},
    {"rango": "10-24", "min": 10, "max": 24, "bono": -5, "pp": 0},
    {"rango": "5-9", "min": 5, "max": 9, "bono": -10, "pp": 0},
    {"rango": "3-4", "min": 3, "max": 4, "bono": -15, "pp": 0},
    {"rango": "2", "min": 2, "max": 2, "bono": -20, "pp": 0},
    {"rango": "1", "min": 1, "max": 1, "bono": -25, "pp": 0},
]

def obtener_bono_bt1(valor: int) -> tuple[int, int]:
    """Devuelve (bonificación, puntos_poder_por_nivel) según la tabla BT-1 (pág. 28)."""
    if valor < 1:
        valor = 1
    for (min_val, max_val), (bono, pp) in TABLA_BT1.items():
        if min_val <= valor <= max_val:
            return bono, pp
    return 35, 4


# ==============================================================================
# BT-2: TABLA DE EFECTO DE LA BONIFICACIÓN POR CARACTERÍSTICA (Pág. 29)
# ==============================================================================
TABLA_BT2 = [
    {"habilidad": "Movimiento y maniobra: Sin armadura, o cuero", "carac": "agilidad", "abr": "AGI", "tipo": "MM"},
    {"habilidad": "Movimiento y maniobra: Cota de malla o coraza", "carac": "fuerza", "abr": "FUE", "tipo": "MM"},
    {"habilidad": "BO cuerpo a cuerpo", "carac": "fuerza", "abr": "FUE", "tipo": "BO"},
    {"habilidad": "BO proyectiles y armas arrojadizas", "carac": "agilidad", "abr": "AGI", "tipo": "BO"},
    {"habilidad": "Trepar", "carac": "agilidad", "abr": "AGI", "tipo": "MM"},
    {"habilidad": "Montar o cabalgar", "carac": "intuicion", "abr": "I", "tipo": "MM"},
    {"habilidad": "Nadar", "carac": "agilidad", "abr": "AGI", "tipo": "MM"},
    {"habilidad": "Rastrear", "carac": "inteligencia", "abr": "INT", "tipo": "ME"},
    {"habilidad": "Emboscar", "carac": None, "abr": "-", "tipo": "PE"},
    {"habilidad": "Acechar/esconderse", "carac": "presencia", "abr": "PRE", "tipo": "PE"},
    {"habilidad": "Abrir cerraduras", "carac": "inteligencia", "abr": "INT", "tipo": "ME"},
    {"habilidad": "Desactivar trampas", "carac": "intuicion", "abr": "I", "tipo": "ME"},
    {"habilidad": "Leer runas", "carac": "inteligencia", "abr": "INT", "tipo": "ME"},
    {"habilidad": "Usar objetos", "carac": "intuicion", "abr": "I", "tipo": "ME"},
    {"habilidad": "Sortilegios dirigidos", "carac": "agilidad", "abr": "AGI", "tipo": "BO"},
    {"habilidad": "Percepción", "carac": "intuicion", "abr": "I", "tipo": "ME"},
    {"habilidad": "Liderazgo e influencia", "carac": "presencia", "abr": "PRE", "tipo": "ME"},
    {"habilidad": "Desarrollo físico", "carac": "constitucion", "abr": "CON", "tipo": "PE"},
    {"habilidad": "Bonificación defensiva", "carac": "agilidad", "abr": "AGI", "tipo": "BD"},
    {"habilidad": "Tirada resistencia contra Esencia", "carac": "inteligencia", "abr": "INT", "tipo": "TR"},
    {"habilidad": "Tirada resistencia contra Canalización", "carac": "intuicion", "abr": "I", "tipo": "TR"},
    {"habilidad": "Tirada resistencia contra venenos", "carac": "constitucion", "abr": "CON", "tipo": "TR"},
    {"habilidad": "Tirada resistencia contra enfermedad", "carac": "constitucion", "abr": "CON", "tipo": "TR"},
]

CARACTERISTICAS_HABILIDADES = {
    "sin_armadura": "agilidad",
    "cuero": "agilidad",
    "cuero_endurecido": "agilidad",
    "cota_de_malla": "fuerza",
    "coraza": "fuerza",
    "de_filo": "fuerza",
    "contundentes": "fuerza",
    "a_dos_manos": "fuerza",
    "arrojadizas": "agilidad",
    "proyectiles": "agilidad",
    "armas_de_asta": "fuerza",
    "trepar": "agilidad",
    "montar": "intuicion",
    "nadar": "agilidad",
    "rastrear": "inteligencia",
    "emboscar": None,
    "acechar_esconderse": "presencia",
    "abrir_cerraduras": "inteligencia",
    "desactivar_trampas": "intuicion",
    "leer_runas": "inteligencia",
    "usar_objetos": "intuicion",
    "sortilegios_dirigidos": "agilidad",
    "percepcion": "intuicion",
    "desarrollo_fisico": "constitucion",
    "sortilegios_base": None,
    "liderazgo_influencia": "presencia",
    "bonificacion_defensiva": "agilidad",
    "tr_esencia": "inteligencia",
    "tr_canalizacion": "intuicion",
    "tr_venenos": "constitucion",
    "tr_enfermedad": "constitucion",
}

HABILIDADES_SIN_GRADOS = {
    "sortilegios_base",
    "liderazgo_influencia",
    "bonificacion_defensiva",
    "tr_esencia",
    "tr_canalizacion",
    "tr_venenos",
    "tr_enfermedad",
}


# ==============================================================================
# BT-3: MODIFICACIONES ESPECIALES SEGÚN LA RAZA (Pág. 30)
# ==============================================================================
# Modificaciones a características y a tiradas de resistencia (TR)
TABLA_BT3 = {
    "Hobbit": {
        "caracteristicas": {"fuerza": -20, "agilidad": 15, "constitucion": 15, "inteligencia": 0, "intuicion": -5, "presencia": -5},
        "tr": {"esencia": 50, "canalizacion": 20, "veneno": 30, "enfermedad": 15},
    },
    "Umli": {
        "caracteristicas": {"fuerza": 5, "agilidad": 0, "constitucion": 10, "inteligencia": 0, "intuicion": -5, "presencia": -5},
        "tr": {"esencia": 20, "canalizacion": 0, "veneno": 5, "enfermedad": 5},
    },
    "Enano": {
        "caracteristicas": {"fuerza": 5, "agilidad": -5, "constitucion": 15, "inteligencia": 0, "intuicion": -5, "presencia": -5},
        "tr": {"esencia": 40, "canalizacion": 0, "veneno": 10, "enfermedad": 10},
    },
    "Wose": {
        "caracteristicas": {"fuerza": 0, "agilidad": 0, "constitucion": 5, "inteligencia": 0, "intuicion": 0, "presencia": -5},
        "tr": {"esencia": 20, "canalizacion": 0, "veneno": 0, "enfermedad": 0},
    },
    "Humano": {
        "caracteristicas": {"fuerza": 5, "agilidad": 0, "constitucion": 0, "inteligencia": 0, "intuicion": 0, "presencia": 0},
        "tr": {"esencia": 0, "canalizacion": 0, "veneno": 0, "enfermedad": 0},
    },
    "Dúnedain": {
        "caracteristicas": {"fuerza": 5, "agilidad": 0, "constitucion": 10, "inteligencia": 0, "intuicion": 0, "presencia": 5},
        "tr": {"esencia": 0, "canalizacion": 0, "veneno": 5, "enfermedad": 5},
    },
    "Medio elfo": {
        "caracteristicas": {"fuerza": 5, "agilidad": 5, "constitucion": 5, "inteligencia": 0, "intuicion": 0, "presencia": 5},
        "tr": {"esencia": 0, "canalizacion": 0, "veneno": 5, "enfermedad": 50},
    },
    "Elfo Silvano": {
        "caracteristicas": {"fuerza": 0, "agilidad": 10, "constitucion": 0, "inteligencia": 0, "intuicion": 5, "presencia": 5},
        "tr": {"esencia": 0, "canalizacion": 0, "veneno": 10, "enfermedad": 100},
    },
    "Elfo Sindar": {
        "caracteristicas": {"fuerza": 0, "agilidad": 10, "constitucion": 5, "inteligencia": 0, "intuicion": 5, "presencia": 10},
        "tr": {"esencia": 0, "canalizacion": 0, "veneno": 10, "enfermedad": 100},
    },
    "Elfo Noldor": {
        "caracteristicas": {"fuerza": 0, "agilidad": 15, "constitucion": 10, "inteligencia": 5, "intuicion": 5, "presencia": 15},
        "tr": {"esencia": 0, "canalizacion": 0, "veneno": 10, "enfermedad": 100},
    },
    "Medio orco": {
        "caracteristicas": {"fuerza": 5, "agilidad": 0, "constitucion": 5, "inteligencia": 0, "intuicion": 0, "presencia": -5},
        "tr": {"esencia": 0, "canalizacion": 0, "veneno": 10, "enfermedad": 0},
    },
    "Orco": {
        "caracteristicas": {"fuerza": 5, "agilidad": -5, "constitucion": 15, "inteligencia": -10, "intuicion": -10, "presencia": -10},
        "tr": {"esencia": 0, "canalizacion": 0, "veneno": 20, "enfermedad": 5},
    },
    "Uruk-hai": {
        "caracteristicas": {"fuerza": 10, "agilidad": 0, "constitucion": 20, "inteligencia": 0, "intuicion": -5, "presencia": -10},
        "tr": {"esencia": 0, "canalizacion": 0, "veneno": 20, "enfermedad": 5},
    },
    "Medio troll": {
        "caracteristicas": {"fuerza": 10, "agilidad": -5, "constitucion": 10, "inteligencia": -5, "intuicion": -5, "presencia": -5},
        "tr": {"esencia": 0, "canalizacion": 0, "veneno": 15, "enfermedad": 5},
    },
    "Troll": {
        "caracteristicas": {"fuerza": 15, "agilidad": -10, "constitucion": 15, "inteligencia": -15, "intuicion": -15, "presencia": -10},
        "tr": {"esencia": 0, "canalizacion": 0, "veneno": 30, "enfermedad": 10},
    },
    "Olog-hai": {
        "caracteristicas": {"fuerza": 20, "agilidad": -5, "constitucion": 15, "inteligencia": -5, "intuicion": -10, "presencia": -10},
        "tr": {"esencia": 0, "canalizacion": 0, "veneno": 20, "enfermedad": 10},
    },
}

# Aliases de plurales y nombres alternativos en TABLA_BT3 para acceso directo sin fallos:
TABLA_BT3["Elfos Noldor"] = TABLA_BT3["Elfo Noldor"]
TABLA_BT3["Elfos Sindar"] = TABLA_BT3["Elfo Sindar"]
TABLA_BT3["Elfos Silvanos"] = TABLA_BT3["Elfo Silvano"]
TABLA_BT3["Elfo silvano"] = TABLA_BT3["Elfo Silvano"]
TABLA_BT3["Medio elfos"] = TABLA_BT3["Medio elfo"]
TABLA_BT3["Enanos"] = TABLA_BT3["Enano"]
TABLA_BT3["Hobbits"] = TABLA_BT3["Hobbit"]
TABLA_BT3["Woses"] = TABLA_BT3["Wose"]
TABLA_BT3["Orcos"] = TABLA_BT3["Orco"]
TABLA_BT3["Medio orcos"] = TABLA_BT3["Medio orco"]
TABLA_BT3["Trolls"] = TABLA_BT3["Troll"]
TABLA_BT3["Medio trolls"] = TABLA_BT3["Medio troll"]
TABLA_BT3["Humanos"] = TABLA_BT3["Humano"]
TABLA_BT3["Dúnadan"] = TABLA_BT3["Dúnedain"]
# Los Númenóreanos Negros fueron corrompidos y usan los modificadores de Humano estándar:
TABLA_BT3["Núm. Negros"] = TABLA_BT3["Humano"]
TABLA_BT3["Númenóreanos Negros"] = TABLA_BT3["Humano"]
TABLA_BT3["Númenóreano Negro"] = TABLA_BT3["Humano"]

# Todas las culturas humanas que usan los modificadores de Humano en BT-3:
for _cultura_humana in [
    "Rohirrim", "Rohîr", "Beórnidas", "Beórnida", "H. de los bosques",
    "Hombres de los bosques", "Hombre de los bosques", "Dorwinrim", "Dorwinadan",
    "Lossoth", "Lossadan", "Dunlendinos", "Dunlendino", "Hombres del Este",
    "Hombre del Este", "Haradrim", "Haradan", "Corsarios", "Corsario",
    "Variags", "Variag", "Campesinos", "Campesino", "Burgueses", "Burgués",
    "Núm. Negros", "Númenóreanos Negros", "Númenóreano Negro"
]:
    TABLA_BT3[_cultura_humana] = TABLA_BT3["Humano"]

# Diccionario completo de las 28 razas y culturas oficiales con sus idiomas nativos, historial y bonificaciones
RAZAS = {
    # --- DÚNEDAIN ---
    "Dúnedain": {
        "singular": "Dúnadan",
        "plural": "Dúnedain",
        "caracteristicas": TABLA_BT3["Dúnedain"]["caracteristicas"],
        "tr": TABLA_BT3["Dúnedain"]["tr"],
        "puntos_historial": 3,
        "prob_sortilegios": 10,
        "grados_idiomas_adicionales": 6,
        "idiomas_inicio": {"Adunaico": 4, "Oestron": 5, "Sindarin": 4, "Quenya": 1},
    },

    # --- CULTURAS HUMANAS (Los más comunes: Campesinos y Burgueses) ---
    "Campesinos": {
        "singular": "Campesino",
        "plural": "Campesinos",
        "caracteristicas": TABLA_BT3["Humano"]["caracteristicas"],
        "tr": TABLA_BT3["Humano"]["tr"],
        "puntos_historial": 5,
        "prob_sortilegios": 3,
        "grados_idiomas_adicionales": 4,
        "idiomas_inicio": {"Oestron": 5},
    },
    "Burgueses": {
        "singular": "Burgués",
        "plural": "Burgueses",
        "caracteristicas": TABLA_BT3["Humano"]["caracteristicas"],
        "tr": TABLA_BT3["Humano"]["tr"],
        "puntos_historial": 5,
        "prob_sortilegios": 15,
        "grados_idiomas_adicionales": 5,
        "idiomas_inicio": {"Oestron": 5},
    },
    "Rohirrim": {
        "singular": "Rohîr",
        "plural": "Rohirrim",
        "caracteristicas": TABLA_BT3["Humano"]["caracteristicas"],
        "tr": TABLA_BT3["Humano"]["tr"],
        "puntos_historial": 5,
        "prob_sortilegios": 3,
        "grados_idiomas_adicionales": 4,
        "idiomas_inicio": {"Rohírrico": 5, "Oestron": 5, "Dunael": 1},
    },
    "Beórnidas": {
        "singular": "Beórnida",
        "plural": "Beórnidas",
        "caracteristicas": TABLA_BT3["Humano"]["caracteristicas"],
        "tr": TABLA_BT3["Humano"]["tr"],
        "puntos_historial": 5,
        "prob_sortilegios": 3,
        "grados_idiomas_adicionales": 3,
        "idiomas_inicio": {"Atliduk": 5, "Nahaiduk": 5, "Waildyth": 5, "Oestron": 5},
    },
    "H. de los bosques": {
        "singular": "Hombre de los bosques",
        "plural": "Hombres de los bosques",
        "caracteristicas": TABLA_BT3["Humano"]["caracteristicas"],
        "tr": TABLA_BT3["Humano"]["tr"],
        "puntos_historial": 5,
        "prob_sortilegios": 3,
        "grados_idiomas_adicionales": 2,
        "idiomas_inicio": {"Nahaiduk": 5, "Oestron": 2, "Sindarin": 2},
    },
    "Dorwinrim": {
        "singular": "Dorwinadan",
        "plural": "Dorwinrim",
        "caracteristicas": TABLA_BT3["Humano"]["caracteristicas"],
        "tr": TABLA_BT3["Humano"]["tr"],
        "puntos_historial": 5,
        "prob_sortilegios": 10,
        "grados_idiomas_adicionales": 5,
        "idiomas_inicio": {"Logathig": 5, "Oestron": 5},
    },
    "Lossoth": {
        "singular": "Lossadan",
        "plural": "Lossoth",
        "caracteristicas": TABLA_BT3["Humano"]["caracteristicas"],
        "tr": TABLA_BT3["Humano"]["tr"],
        "puntos_historial": 4,
        "prob_sortilegios": 5,
        "grados_idiomas_adicionales": 1,
        "idiomas_inicio": {"Labba": 5, "Oestron": 2, "Sindarin": 2},
    },
    "Dunlendinos": {
        "singular": "Dunlendino",
        "plural": "Dunlendinos",
        "caracteristicas": TABLA_BT3["Humano"]["caracteristicas"],
        "tr": TABLA_BT3["Humano"]["tr"],
        "puntos_historial": 4,
        "prob_sortilegios": 2,
        "grados_idiomas_adicionales": 2,
        "idiomas_inicio": {"Dunael": 5, "Oestron": 4},
    },
    "Hombres del Este": {
        "singular": "Hombre del Este",
        "plural": "Hombres del Este",
        "caracteristicas": TABLA_BT3["Humano"]["caracteristicas"],
        "tr": TABLA_BT3["Humano"]["tr"],
        "puntos_historial": 4,
        "prob_sortilegios": 2,
        "grados_idiomas_adicionales": 2,
        "idiomas_inicio": {"Logathig": 5, "Oestron": 2},
    },
    "Haradrim": {
        "singular": "Haradan",
        "plural": "Haradrim",
        "caracteristicas": TABLA_BT3["Humano"]["caracteristicas"],
        "tr": TABLA_BT3["Humano"]["tr"],
        "puntos_historial": 5,
        "prob_sortilegios": 2,
        "grados_idiomas_adicionales": 3,
        "idiomas_inicio": {"Haradaico": 5, "Apysaico": 4, "Oestron": 4},
    },
    "Corsarios": {
        "singular": "Corsario",
        "plural": "Corsarios",
        "caracteristicas": TABLA_BT3["Humano"]["caracteristicas"],
        "tr": TABLA_BT3["Humano"]["tr"],
        "puntos_historial": 5,
        "prob_sortilegios": 5,
        "grados_idiomas_adicionales": 5,
        "idiomas_inicio": {"Adunaico": 5, "Oestron": 5, "Haradaico": 4},
    },
    "Variags": {
        "singular": "Variag",
        "plural": "Variags",
        "caracteristicas": TABLA_BT3["Humano"]["caracteristicas"],
        "tr": TABLA_BT3["Humano"]["tr"],
        "puntos_historial": 4,
        "prob_sortilegios": 5,
        "grados_idiomas_adicionales": 3,
        "idiomas_inicio": {"Varadja": 5, "Haradaico": 3, "Oestron": 2},
    },
    "Núm. Negros": {
        "singular": "Númenóreano Negro",
        "plural": "Númenóreanos Negros",
        "caracteristicas": TABLA_BT3["Humano"]["caracteristicas"],
        "tr": TABLA_BT3["Humano"]["tr"],
        "puntos_historial": 3,
        "prob_sortilegios": 10,
        "grados_idiomas_adicionales": 6,
        "idiomas_inicio": {"Adunaico": 5, "Haradaico": 5, "Oestron": 5},
    },

    # --- ELFOS Y MEDIO ELFOS ---
    "Elfos Noldor": {
        "singular": "Elfo Noldor",
        "plural": "Elfos Noldor",
        "caracteristicas": TABLA_BT3["Elfo Noldor"]["caracteristicas"],
        "tr": TABLA_BT3["Elfo Noldor"]["tr"],
        "puntos_historial": 2,
        "prob_sortilegios": 40,
        "grados_idiomas_adicionales": 10,
        "idiomas_inicio": {"Quenya": 5, "Sindarin": 5, "Oestron": 5, "Adunaico": 3},
    },
    "Elfos Sindar": {
        "singular": "Elfo Sindar",
        "plural": "Elfos Sindar",
        "caracteristicas": TABLA_BT3["Elfo Sindar"]["caracteristicas"],
        "tr": TABLA_BT3["Elfo Sindar"]["tr"],
        "puntos_historial": 3,
        "prob_sortilegios": 30,
        "grados_idiomas_adicionales": 8,
        "idiomas_inicio": {"Sindarin": 5, "Oestron": 5, "Silvano": 4, "Quenya": 3},
    },
    "Elfos Silvanos": {
        "singular": "Elfo Silvano",
        "plural": "Elfos Silvanos",
        "caracteristicas": TABLA_BT3["Elfo Silvano"]["caracteristicas"],
        "tr": TABLA_BT3["Elfo Silvano"]["tr"],
        "puntos_historial": 4,
        "prob_sortilegios": 20,
        "grados_idiomas_adicionales": 6,
        "idiomas_inicio": {"Silvano": 5, "Sindarin": 5, "Oestron": 4, "Quenya": 2},
    },
    "Medio elfos": {
        "singular": "Medio elfo",
        "plural": "Medio elfos",
        "caracteristicas": TABLA_BT3["Medio elfo"]["caracteristicas"],
        "tr": TABLA_BT3["Medio elfo"]["tr"],
        "puntos_historial": 3,
        "prob_sortilegios": 10,
        "grados_idiomas_adicionales": 4,
        "idiomas_inicio": {"Sindarin": 5, "Oestron": 5, "Quenya": 3},
    },

    # --- ENANOS Y MEDIANOS ---
    "Enanos": {
        "singular": "Enano",
        "plural": "Enanos",
        "caracteristicas": TABLA_BT3["Enano"]["caracteristicas"],
        "tr": TABLA_BT3["Enano"]["tr"],
        "puntos_historial": 4,
        "prob_sortilegios": 3,
        "grados_idiomas_adicionales": 4,
        "idiomas_inicio": {"Khuzdul": 5, "Oestron": 5, "Sindarin": 3},
    },
    "Hobbits": {
        "singular": "Hobbit",
        "plural": "Hobbits",
        "caracteristicas": TABLA_BT3["Hobbit"]["caracteristicas"],
        "tr": TABLA_BT3["Hobbit"]["tr"],
        "puntos_historial": 5,
        "prob_sortilegios": 0,
        "grados_idiomas_adicionales": 3,
        "idiomas_inicio": {"Kuduk": 5, "Oestron": 5},
    },
    "Umli": {
        "singular": "Umli",
        "plural": "Umli",
        "caracteristicas": TABLA_BT3["Umli"]["caracteristicas"],
        "tr": TABLA_BT3["Umli"]["tr"],
        "puntos_historial": 4,
        "prob_sortilegios": 5,
        "grados_idiomas_adicionales": 3,
        "idiomas_inicio": {"Umítico": 5, "Oestron": 2, "Labba": 2, "Khuzdul": 1},
    },
    "Woses": {
        "singular": "Wose",
        "plural": "Woses",
        "caracteristicas": TABLA_BT3["Wose"]["caracteristicas"],
        "tr": TABLA_BT3["Wose"]["tr"],
        "puntos_historial": 5,
        "prob_sortilegios": 5,
        "grados_idiomas_adicionales": 2,
        "idiomas_inicio": {"Pukael": 5, "Dunael": 2, "Oestron": 2},
    },

    # --- PUEBLOS OSCUROS / PJS NO COMUNES ---
    "Medio orcos": {
        "singular": "Medio orco",
        "plural": "Medio orcos",
        "caracteristicas": TABLA_BT3["Medio orco"]["caracteristicas"],
        "tr": TABLA_BT3["Medio orco"]["tr"],
        "puntos_historial": 3,
        "prob_sortilegios": 0,
        "grados_idiomas_adicionales": 2,
        "idiomas_inicio": {"Oestron": 5, "Orco": 3, "Lengua Negra": 2},
    },
    "Orcos": {
        "singular": "Orco",
        "plural": "Orcos",
        "caracteristicas": TABLA_BT3["Orco"]["caracteristicas"],
        "tr": TABLA_BT3["Orco"]["tr"],
        "puntos_historial": 2,
        "prob_sortilegios": 0,
        "grados_idiomas_adicionales": 2,
        "idiomas_inicio": {"Orco": 5, "Oestron": 3},
    },
    "Uruk-hai": {
        "singular": "Uruk-hai",
        "plural": "Uruk-hai",
        "caracteristicas": TABLA_BT3["Uruk-hai"]["caracteristicas"],
        "tr": TABLA_BT3["Uruk-hai"]["tr"],
        "puntos_historial": 2,
        "prob_sortilegios": 0,
        "grados_idiomas_adicionales": 2,
        "idiomas_inicio": {"Lengua Negra": 5, "Orco": 4, "Oestron": 4},
    },
    "Medio trolls": {
        "singular": "Medio troll",
        "plural": "Medio trolls",
        "caracteristicas": TABLA_BT3["Medio troll"]["caracteristicas"],
        "tr": TABLA_BT3["Medio troll"]["tr"],
        "puntos_historial": 2,
        "prob_sortilegios": 0,
        "grados_idiomas_adicionales": 2,
        "idiomas_inicio": {"Lengua Negra": 5, "Oestron": 3},
    },
    "Trolls": {
        "singular": "Troll",
        "plural": "Trolls",
        "caracteristicas": TABLA_BT3["Troll"]["caracteristicas"],
        "tr": TABLA_BT3["Troll"]["tr"],
        "puntos_historial": 1,
        "prob_sortilegios": 0,
        "grados_idiomas_adicionales": 2,
        "idiomas_inicio": {"Oestron": 4},
    },
    "Olog-hai": {
        "singular": "Olog-hai",
        "plural": "Olog-hai",
        "caracteristicas": TABLA_BT3["Olog-hai"]["caracteristicas"],
        "tr": TABLA_BT3["Olog-hai"]["tr"],
        "puntos_historial": 1,
        "prob_sortilegios": 0,
        "grados_idiomas_adicionales": 2,
        "idiomas_inicio": {"Lengua Negra": 5, "Oestron": 3},
    },
}

# Aliases en singular para acceder a RAZAS:
RAZAS["Elfo Noldor"] = RAZAS["Elfos Noldor"]
RAZAS["Elfo Sindar"] = RAZAS["Elfos Sindar"]
RAZAS["Elfo Silvano"] = RAZAS["Elfos Silvanos"]
RAZAS["Elfo silvano"] = RAZAS["Elfos Silvanos"]
RAZAS["Medio elfo"] = RAZAS["Medio elfos"]
RAZAS["Enano"] = RAZAS["Enanos"]
RAZAS["Hobbit"] = RAZAS["Hobbits"]
RAZAS["Wose"] = RAZAS["Woses"]
RAZAS["Orco"] = RAZAS["Orcos"]
RAZAS["Medio orco"] = RAZAS["Medio orcos"]
RAZAS["Troll"] = RAZAS["Trolls"]
RAZAS["Medio troll"] = RAZAS["Medio trolls"]
RAZAS["Dúnadan"] = RAZAS["Dúnedain"]
RAZAS["Númenóreanos Negros"] = RAZAS["Núm. Negros"]
RAZAS["Númenóreano Negro"] = RAZAS["Núm. Negros"]
RAZAS["Hombres de los bosques"] = RAZAS["H. de los bosques"]
RAZAS["Hombre de los bosques"] = RAZAS["H. de los bosques"]
RAZAS["Rohîr"] = RAZAS["Rohirrim"]
RAZAS["Beórnida"] = RAZAS["Beórnidas"]
RAZAS["Dorwinadan"] = RAZAS["Dorwinrim"]
RAZAS["Lossadan"] = RAZAS["Lossoth"]
RAZAS["Dunlendino"] = RAZAS["Dunlendinos"]
RAZAS["Hombre del Este"] = RAZAS["Hombres del Este"]
RAZAS["Haradan"] = RAZAS["Haradrim"]
RAZAS["Corsario"] = RAZAS["Corsarios"]
RAZAS["Variag"] = RAZAS["Variags"]
RAZAS["Campesino"] = RAZAS["Campesinos"]
RAZAS["Burgués"] = RAZAS["Burgueses"]
RAZAS["Humano"] = RAZAS["Campesinos"]
RAZAS["Humanos"] = RAZAS["Campesinos"]

# ==============================================================================
# APÉNDICE 1: DESCRIPCIÓN DE LAS RAZAS (Manual págs. 86 - 105)
# ==============================================================================
APENDICE1_RAZAS = {
    "Dúnedain": {
        "pagina": "Pág. 96",
        "estatura_h": "1,95 m",
        "estatura_m": "1,75 m",
        "peso_h": "110 kg",
        "peso_m": "75 kg",
        "complexion": "Altos y fuertes (sangre élfica y maia).",
        "color": "Piel blanca; cabello negro o castaño oscuro; ojos grises, avellana, azules o verdes.",
        "pelo_tipico": "Negro o castaño oscuro",
        "ojos_tipicos": "Grises, avellana, azules o verdes",
        "aguante": "Considerable.",
        "ciclo_vital": "100-300 años.",
        "resistencias": "Normal.",
        "resistencias_num": {},
        "capacidades_especiales": "Ninguna especial de regla (bien dotados para la magia, esp. Arnor).",
        "miedos_incapacidades": "Temen a la muerte, conscientes de sus grandes posibilidades.",
        "actitud": "Nobles, confiados, impacientes, orgullosos y a menudo altivos.",
        "actitud_tipica": "Nobles, confiados, impacientes, orgullosos",
        "prejuicios": "Odian a Corsarios y Númenóreanos Negros; enemigos de dunlendinos, haradrim, huargos y orcos.",
        "cultura": "Sociedad acomodada y organizada en torno a ciudades y pueblos; sepulturas elaboradas con preservación; adoran a Eru, Manwé, Oromé y Varda.",
        "profesiones_prohibidas": [],
        "profesiones_raras": [],
        "restriccion_texto": "Ninguna.",
        "bonos_primarias": {},
        "bonos_primarias_por_profesion": {},
        "bonos_secundarias": {},
        "bono_bo_todas": 0,
        "bono_bd": 0,
        "bo_montado": 0,
        "efectos_luz_clima": None,
    },
    "Campesinos": {
        "pagina": "Pág. 94",
        "estatura_h": "1,75 m",
        "estatura_m": "1,60 m",
        "peso_h": "80 kg",
        "peso_m": "60 kg",
        "complexion": "Media (hombres comunes rurales de Eriador y Gondor).",
        "color": "Piel de blanca a morena u olivácea; todos los colores de cabello y ojos.",
        "pelo_tipico": "",
        "ojos_tipicos": "",
        "aguante": "Normal.",
        "ciclo_vital": "60-80 años.",
        "resistencias": "Normal.",
        "resistencias_num": {},
        "capacidades_especiales": "Ninguna.",
        "miedos_incapacidades": "Ninguno aparte de supersticiones locales.",
        "actitud": "Prácticos, laboriosos, tranquilos, leales y a menudo tímidos.",
        "actitud_tipica": "Prácticos, laboriosos, tranquilos, leales",
        "prejuicios": "Desconfían de extranjeros; odian a orcos y huargos.",
        "cultura": "Granjeros y ganaderos; cultos locales y veneración a Eru y Araw (Oromé).",
        "profesiones_prohibidas": ["Mago", "Bardo", "Animista"],
        "profesiones_raras": ["Montaraz"],
        "restriccion_texto": "No producen verdaderos Magos, Bardos ni Animistas; los Montaraces son muy escasos.",
        "bonos_primarias": {},
        "bonos_primarias_por_profesion": {},
        "bonos_secundarias": {},
        "bono_bo_todas": 0,
        "bono_bd": 0,
        "bo_montado": 0,
        "efectos_luz_clima": None,
    },
    "Burgueses": {
        "pagina": "Págs. 93-94",
        "estatura_h": "1,75 m",
        "estatura_m": "1,60 m",
        "peso_h": "80 kg",
        "peso_m": "60 kg",
        "complexion": "Media (hombres comunes de ciudades y pueblos).",
        "color": "Piel de blanca a morena u olivácea; todos los colores de cabello y ojos.",
        "pelo_tipico": "",
        "ojos_tipicos": "",
        "aguante": "Normal.",
        "ciclo_vital": "65-85 años.",
        "resistencias": "Normal.",
        "resistencias_num": {},
        "capacidades_especiales": "Ninguna.",
        "miedos_incapacidades": "Ninguno aparte de supersticiones locales.",
        "actitud": "Prácticos, afables, laboriosos y curiosos.",
        "actitud_tipica": "Prácticos, afables, laboriosos y curiosos",
        "prejuicios": "Mundanos; solo odian a orcos y huargos.",
        "cultura": "Cosmopolitas, mercaderes y gremios urbanos; veneran a Eru y Araw (Oromé).",
        "profesiones_prohibidas": [],
        "profesiones_raras": ["Mago", "Bardo", "Animista", "Montaraz"],
        "restriccion_texto": "Ninguna prohibición, aunque Magos, Bardos, Animistas y Montaraces son bastante raros fuera de las grandes ciudades.",
        "bonos_primarias": {},
        "bonos_primarias_por_profesion": {},
        "bonos_secundarias": {},
        "bono_bo_todas": 0,
        "bono_bd": 0,
        "bo_montado": 0,
        "efectos_luz_clima": None,
    },
    "Rohirrim": {
        "pagina": "Págs. 100-101",
        "estatura_h": "1,80 m",
        "estatura_m": "1,60 m",
        "peso_h": "95 kg",
        "peso_m": "65 kg",
        "complexion": "Media a fuerte y robusta; abundante vello facial.",
        "color": "Rubios, piel clara y ojos azules.",
        "pelo_tipico": "Rubio",
        "ojos_tipicos": "Azules",
        "aguante": "Normal (pueden cabalgar mientras aguanten sus monturas y permanezcan despiertos).",
        "ciclo_vital": "60-85 años.",
        "resistencias": "Normal.",
        "resistencias_num": {},
        "capacidades_especiales": "+20 a la BO cuerpo a cuerpo cuando luchan a caballo.",
        "miedos_incapacidades": "Ninguno.",
        "actitud": "Prácticos, resistentes, directos y algo ruidosos; amantes de canciones, juegos y batallas.",
        "actitud_tipica": "Prácticos, resistentes, directos",
        "prejuicios": "Odian a dunlendinos, orcos, huargos, hombres del este y dragones; desprecian a los woses.",
        "cultura": "Criadores y señores de caballos en campamentos y aldeas de Rohan; veneran a Araw (Oromé).",
        "profesiones_prohibidas": [],
        "profesiones_raras": ["Mago"],
        "restriccion_texto": "Ninguna prohibición, aunque hay muy pocos Magos rohirrim.",
        "bonos_primarias": {},
        "bonos_primarias_por_profesion": {},
        "bonos_secundarias": {},
        "bono_bo_todas": 0,
        "bono_bd": 0,
        "bo_montado": 20,
        "efectos_luz_clima": None,
    },
    "Beórnidas": {
        "pagina": "Págs. 92-93",
        "estatura_h": "1,90 m",
        "estatura_m": "1,70 m",
        "peso_h": "110 kg",
        "peso_m": "70 kg",
        "complexion": "Los nórdicos más grandes; complexión robusta, fuerte estructura ósea y muy peludos.",
        "color": "Piel clara; mayoría pelirrojos.",
        "pelo_tipico": "Pelirrojo",
        "ojos_tipicos": "",
        "aguante": "Solo necesitan dormir 2 veces cada 3 días.",
        "ciclo_vital": "80-100 años.",
        "resistencias": "Normal.",
        "resistencias_num": {},
        "capacidades_especiales": "Los animales salvajes nunca les atacan si no se les provoca. Linaje noble/Cambiante: acceso a Cambiar de forma (+2 grados/nivel).",
        "miedos_incapacidades": "Evitan las ciudades.",
        "actitud": "Solitarios, generosos, normalmente tranquilos; guerreros fieros e incontrolables si se enfurecen.",
        "actitud_tipica": "Solitarios, generosos, tranquilos",
        "prejuicios": "Odian a orcos, huargos, trolls, gigantes y dragones.",
        "cultura": "Granjas y pasos de montaña con amigos animales; Culto del Oso (Bairakyn) y veneración a Oromé (Araw).",
        "profesiones_prohibidas": ["Mago"],
        "profesiones_raras": [],
        "restriccion_texto": "No producen Magos.",
        "bonos_primarias": {},
        "bonos_primarias_por_profesion": {},
        "bonos_secundarias": {},
        "habilidad_especial_opcional": {
            "id": "cambiar_de_forma",
            "nombre": "Cambiar de forma",
            "abr": "I",
            "carac": "intuicion",
            "sufijo": "MT-2",
            "grados_por_nivel": 2,
            "nota": "Solo beórnidas nobles (Cambiantes). +2 grados/nivel.",
        },
        "bono_bo_todas": 0,
        "bono_bd": 0,
        "bo_montado": 0,
        "efectos_luz_clima": None,
    },
    "H. de los bosques": {
        "pagina": "Págs. 98-99",
        "estatura_h": "1,80 m",
        "estatura_m": "1,65 m",
        "peso_h": "",
        "peso_m": "",
        "complexion": "Normal o rechoncha, rasgos marcados y angulosos, abundante vello facial.",
        "color": "Piel blanca con tendencia rojiza; pelo rubio y ojos azules o verdes.",
        "pelo_tipico": "Rubio",
        "ojos_tipicos": "Azules o verdes",
        "aguante": "Normal.",
        "ciclo_vital": "45-85 años.",
        "resistencias": "Normal.",
        "resistencias_num": {},
        "capacidades_especiales": "+20 a Trepar y Acrobacia; +10 a Forrajear.",
        "miedos_incapacidades": "Ninguno.",
        "actitud": "Tranquilos, independientes y solitarios.",
        "actitud_tipica": "Tranquilos, independientes y solitarios",
        "prejuicios": "Odian a orcos, huargos, trolls y arañas gigantes.",
        "cultura": "Cazadores-recolectores del Bosque Negro; solo tratan con beórnidas y elfos silvanos; Culto del Crecimiento.",
        "profesiones_prohibidas": [],
        "profesiones_raras": [],
        "restriccion_texto": "Ninguna.",
        "bonos_primarias": {"trepar": 20},
        "bonos_primarias_por_profesion": {},
        "bonos_secundarias": {"acrobacia": 20, "forrajear": 10},
        "bono_bo_todas": 0,
        "bono_bd": 0,
        "bo_montado": 0,
        "efectos_luz_clima": None,
    },
    "Dorwinrim": {
        "pagina": "Págs. 95-96",
        "estatura_h": "1,70 m",
        "estatura_m": "1,55 m",
        "peso_h": "80 kg",
        "peso_m": "55 kg",
        "complexion": "Algo más corpulentos y rechonchos que otros hombres comunes; narices afiladas y ojos rasgados.",
        "color": "Tez blanca ligeramente amarilla; ojos pequeños marrones (a veces azules/verdes) y pelo marrón liso.",
        "pelo_tipico": "Marrón liso",
        "ojos_tipicos": "Marrones (a veces azules o verdes)",
        "aguante": "Normal.",
        "ciclo_vital": "60-80 años.",
        "resistencias": "Normal (+30 a TR contra venenos).",
        "resistencias_num": {"veneno": 30},
        "capacidades_especiales": "+30 a TR contra venenos; +15 a Actuar y Oratoria (hablar en público); +10 a Remar.",
        "miedos_incapacidades": "Ninguno.",
        "actitud": "Carácter fuerte, hospitalarios, amantes de fiestas, historias y bebidas fuertes; leales con amigos y crueles con enemigos.",
        "actitud_tipica": "Carácter fuerte, hospitalarios, leales",
        "prejuicios": "Exploradores y comerciantes abiertos a tratar con diversidad de elfos y hombres.",
        "cultura": "Mercaderes y hombres de río de Dorwinion (vinos, aceites); tótems familiares.",
        "profesiones_prohibidas": [],
        "profesiones_raras": [],
        "restriccion_texto": "Ninguna.",
        "bonos_primarias": {"tr_venenos": 30},
        "bonos_primarias_por_profesion": {},
        "bonos_secundarias": {"actuar": 15, "oratoria": 15, "remar": 10},
        "bono_bo_todas": 0,
        "bono_bd": 0,
        "bo_montado": 0,
        "efectos_luz_clima": None,
    },
    "Lossoth": {
        "pagina": "Pág. 99",
        "estatura_h": "1,60 m",
        "estatura_m": "1,55 m",
        "peso_h": "85 kg",
        "peso_m": "70 kg",
        "complexion": "Rechonchos y robustos, destacada musculatura, manos y pies grandes.",
        "color": "Piel blanca tirando a rojiza; pelo rubio y ojos azul claro.",
        "pelo_tipico": "Rubio",
        "ojos_tipicos": "Azul claro",
        "aguante": "Muy resistentes; recorren grandes distancias sin apenas descansar.",
        "ciclo_vital": "75-90 años.",
        "resistencias": "+20 contra frío/hielo; -20 contra calor/fuego.",
        "resistencias_num": {"frio": 20, "calor": -20, "fuego": -20},
        "capacidades_especiales": "Olfato muy desarrollado (1 milla con viento en contra); +10 a Percepción.",
        "miedos_incapacidades": "Muchos temen a la Oscuridad.",
        "actitud": "Generosos, tranquilos, pausados, reservados, tímidos, intrépidos y perseverantes.",
        "actitud_tipica": "Generosos, tranquilos, reservados, intrépidos",
        "prejuicios": "Odian a huargos, dragones, gigantes, trolls y orcos.",
        "cultura": "Nómadas de las nieves (Forodwaith), cazadores y pastores de renos en trineo.",
        "profesiones_prohibidas": [],
        "profesiones_raras": [],
        "restriccion_texto": "Ninguna.",
        "bonos_primarias": {"percepcion": 10},
        "bonos_primarias_por_profesion": {},
        "bonos_secundarias": {},
        "bono_bo_todas": 0,
        "bono_bd": 0,
        "bo_montado": 0,
        "efectos_luz_clima": None,
    },
    "Dunlendinos": {
        "pagina": "Págs. 96-97",
        "estatura_h": "1,75 m",
        "estatura_m": "1,65 m",
        "peso_h": "90 kg",
        "peso_m": "70 kg",
        "complexion": "Media o rechoncha y robustos, con poco vello.",
        "color": "Morenos o pelirrojos, cabellos rizados u ondulados.",
        "pelo_tipico": "Moreno o pelirrojo, rizado u ondulado",
        "ojos_tipicos": "",
        "aguante": "Montañeros inigualables; se mueven por terreno abrupto con poco esfuerzo.",
        "ciclo_vital": "50-80 años.",
        "resistencias": "Normal.",
        "resistencias_num": {},
        "capacidades_especiales": "+20 a Trepar y Acrobacia; +20 a Actuar y Oratoria (hablar en público).",
        "miedos_incapacidades": "Supersticiosos; miedo notable a la Oscuridad (espíritus nocturnos).",
        "actitud": "Desconfiados y ensimismados, pero charlatanes, dados a reír, cantar y gritar.",
        "actitud_tipica": "Desconfiados, ensimismados y charlatanes",
        "prejuicios": "Odian a rohirrim y woses por encima de todo; también desprecian a dúnedain, enanos y orcos.",
        "cultura": "Montañeses, ganaderos y cazadores en aldeas; linaje materno; tradición oral y sacrificios.",
        "profesiones_prohibidas": [],
        "profesiones_raras": [],
        "restriccion_texto": "Ninguna.",
        "bonos_primarias": {"trepar": 20},
        "bonos_primarias_por_profesion": {},
        "bonos_secundarias": {"acrobacia": 20, "actuar": 20, "oratoria": 20},
        "bono_bo_todas": 0,
        "bono_bd": 0,
        "bo_montado": 0,
        "efectos_luz_clima": None,
    },
    "Hombres del Este": {
        "pagina": "Pág. 98",
        "estatura_h": "1,65 m",
        "estatura_m": "1,50 m",
        "peso_h": "70 kg",
        "peso_m": "50 kg",
        "complexion": "Compactos y ágiles.",
        "color": "Atezados, tono entre amarillo y moreno.",
        "pelo_tipico": "",
        "ojos_tipicos": "",
        "aguante": "Normal (cabalgan o viajan en carros largos periodos sin agotarse).",
        "ciclo_vital": "40-65 años.",
        "resistencias": "Normal.",
        "resistencias_num": {},
        "capacidades_especiales": "+10 a BO luchando a caballo o en carro; +20 a adiestrar, apaciguar o trabar amistad con un caballo.",
        "miedos_incapacidades": "La Oscuridad y las tormentas.",
        "actitud": "Fríos, decididos, valientes hasta la temeridad; no temen morir en combate.",
        "actitud_tipica": "Fríos, decididos, valientes hasta la temeridad",
        "prejuicios": "Poco respeto por otros pueblos; odian a los Dúnedain.",
        "cultura": "Confederaciones nómadas en grandes carromatos (Sagath, Balchoth, Aurigas); muchos adoran las Tinieblas y a Morgoth.",
        "profesiones_prohibidas": [],
        "profesiones_raras": [],
        "restriccion_texto": "Ninguna.",
        "bonos_primarias": {},
        "bonos_primarias_por_profesion": {},
        "bonos_secundarias": {},
        "bono_bo_todas": 0,
        "bono_bd": 0,
        "bo_montado": 10,
        "efectos_luz_clima": None,
    },
    "Haradrim": {
        "pagina": "Págs. 97-98",
        "estatura_h": "1,65 m (Norte) / 1,90 m (Sur)",
        "estatura_m": "1,50 m (Norte) / 1,80 m (Sur)",
        "peso_h": "65 kg (Norte) / 90 kg (Sur)",
        "peso_m": "50 kg (Norte) / 70 kg (Sur)",
        "complexion": "Norte: pequeños y nervudos. Sur/costas: altos y nervudos.",
        "color": "Norte: piel grisácea o marrón, pelo negro liso. Sur: piel gris oscuro, marrón o negra, pelo negro liso o rizado.",
        "pelo_tipico": "Negro liso (Norte) / Negro liso o rizado (Sur)",
        "ojos_tipicos": "Marrón oscuro o negros",
        "aguante": "Viajan grandes distancias en climas calurosos con poca agua; la arena no les frena; mala adaptación al frío.",
        "ciclo_vital": "80-100 años (Norte) / 40-60 años (Sur).",
        "resistencias": "+10 contra fuego/calor; -10 contra hielo/frío.",
        "resistencias_num": {"fuego": 10, "calor": 10, "frio": -10, "hielo": -10},
        "capacidades_especiales": "Inmunes a los resplandores cegadores de luz brillante.",
        "miedos_incapacidades": "Ninguno.",
        "actitud": "Apasionados, orgullosos, peculiar sentido del honor; considerados crueles y vengativos.",
        "actitud_tipica": "Apasionados, orgullosos, sentido peculiar del honor",
        "prejuicios": "Odian a dúnedain, elfos y enanos; desconfían de casi todos los pueblos.",
        "cultura": "Ciudades y caravanas de Harad; jinetes de camellos, caballos y mûmakil; ropas rojas, púrpura y oro.",
        "profesiones_prohibidas": [],
        "profesiones_raras": [],
        "restriccion_texto": "Ninguna.",
        "bonos_primarias": {},
        "bonos_primarias_por_profesion": {},
        "bonos_secundarias": {},
        "bono_bo_todas": 0,
        "bono_bd": 0,
        "bo_montado": 0,
        "efectos_luz_clima": None,
        "subgrupos_fisicos": {
            "Norte": {"estatura_h": "1,65 m", "estatura_m": "1,50 m", "peso_h": "65 kg", "peso_m": "50 kg", "pelo_tipico": "Negro liso", "ojos_tipicos": "Marrón oscuro"},
            "Sur": {"estatura_h": "1,90 m", "estatura_m": "1,80 m", "peso_h": "90 kg", "peso_m": "70 kg", "pelo_tipico": "Negro liso o rizado", "ojos_tipicos": "Negros o marrón oscuro"},
        },
    },
    "Corsarios": {
        "pagina": "Págs. 94-95",
        "estatura_h": "1,90 m",
        "estatura_m": "1,70 m",
        "peso_h": "110 kg",
        "peso_m": "75 kg",
        "complexion": "Fuerte complexión (descendientes de rebeldes Dúnedain de Umbar).",
        "color": "Piel blanca, ojos grises o azulados, cabello negro o castaño oscuro.",
        "pelo_tipico": "Negro o castaño oscuro",
        "ojos_tipicos": "Grises o azulados",
        "aguante": "Considerable; no se marean en barco.",
        "ciclo_vital": "95-190 años.",
        "resistencias": "Normal.",
        "resistencias_num": {},
        "capacidades_especiales": "+25 a Climatología (predecir el tiempo) y Conocimiento de los cielos (guiarse por las estrellas); inmunes al mareo naval.",
        "miedos_incapacidades": "Las enfermedades y su propia mortalidad natural.",
        "actitud": "Agresivos, altivos, decididos, amargados; actitud de reyes en exilio injusto.",
        "actitud_tipica": "Agresivos, altivos, decididos, amargados",
        "prejuicios": "Desdén hacia Númenóreanos Negros y Haradrim; odio capital hacia los nórdicos (rohirrim, beórnidas, etc.).",
        "cultura": "Aristocracia marinera en Umbar; sedas púrpura, rojo y oro; culto a la Muerte y reyes númenóreanos.",
        "profesiones_prohibidas": [],
        "profesiones_raras": [],
        "restriccion_texto": "Ninguna.",
        "bonos_primarias": {},
        "bonos_primarias_por_profesion": {},
        "bonos_secundarias": {"climatologia": 25, "conocimiento_cielos": 25},
        "bono_bo_todas": 0,
        "bono_bd": 0,
        "bo_montado": 0,
        "efectos_luz_clima": None,
    },
    "Variags": {
        "pagina": "Págs. 101-102",
        "estatura_h": "1,70 m",
        "estatura_m": "1,60 m",
        "peso_h": "75 kg",
        "peso_m": "60 kg",
        "complexion": "Complexión media.",
        "color": "Piel negra o gris muy oscuro, cabello negro liso y ojos marrones o rojizos.",
        "pelo_tipico": "Negro liso",
        "ojos_tipicos": "Marrones o rojizos",
        "aguante": "Recorren largas distancias sin apenas descansar.",
        "ciclo_vital": "50-70 años.",
        "resistencias": "Normal.",
        "resistencias_num": {},
        "capacidades_especiales": "Excelentes jinetes de caballo y camello: +10 a BO luchando a caballo (+5 en camello).",
        "miedos_incapacidades": "Ninguna.",
        "actitud": "Seguros de sí mismos, temerarios, celosos, impulsivos, hoscos y despiadados.",
        "actitud_tipica": "Seguros de sí mismos, temerarios, impulsivos",
        "prejuicios": "Desprecian a todos los hombres salvo quienes les vencieron en batalla; odian a razas no humanas.",
        "cultura": "Nómadas guerreros de Khand; linaje materno, sacerdotisas y adoración al Señor Oscuro.",
        "profesiones_prohibidas": [],
        "profesiones_raras": [],
        "restriccion_texto": "Ninguna.",
        "bonos_primarias": {},
        "bonos_primarias_por_profesion": {},
        "bonos_secundarias": {},
        "bono_bo_todas": 0,
        "bono_bd": 0,
        "bo_montado": 10,
        "efectos_luz_clima": None,
    },
    "Núm. Negros": {
        "pagina": "Pág. 100",
        "estatura_h": "1,90 m",
        "estatura_m": "1,75 m",
        "peso_h": "110 kg",
        "peso_m": "75 kg",
        "complexion": "Fuertes e imponentes, rasgos acusados.",
        "color": "Piel morena atezada, cabello negro y ojos penetrantes de diversos matices de gris.",
        "pelo_tipico": "Negro",
        "ojos_tipicos": "Grises",
        "aguante": "Considerable.",
        "ciclo_vital": "90-175 años.",
        "resistencias": "Normal.",
        "resistencias_num": {},
        "capacidades_especiales": "+25 a Navegación; +10 a todas las Bonificaciones Ofensivas (BO); -10 a las Bonificaciones Defensivas (BD).",
        "miedos_incapacidades": "Temen a la muerte, pero no en combate (temerarios).",
        "actitud": "Altivos, egocéntricos, temerarios, combativos y despiadados.",
        "actitud_tipica": "Altivos, temerarios, combativos",
        "prejuicios": "En contra de casi todos los pueblos, esp. Dúnedain y Elfos.",
        "cultura": "Oligarcas y guerreros de élite de Umbar/Númenor Infiel; construcción naval; momificación; culto a la Oscuridad y Tulkas.",
        "profesiones_prohibidas": [],
        "profesiones_raras": [],
        "restriccion_texto": "Ninguna.",
        "bonos_primarias": {},
        "bonos_primarias_por_profesion": {},
        "bonos_secundarias": {"navegar": 25},
        "bono_bo_todas": 10,
        "bono_bd": -10,
        "bo_montado": 0,
        "efectos_luz_clima": None,
    },
    "Elfos Noldor": {
        "pagina": "Págs. 86, 88",
        "estatura_h": "2,00 m",
        "estatura_m": "1,90 m",
        "peso_h": "",
        "peso_m": "",
        "complexion": "Los elfos más fuertes y recios, aunque más estilizados que los humanos.",
        "color": "Piel blanca; mayoría cabello oscuro y ojos grises (a veces rubios y ojos azules).",
        "pelo_tipico": "Oscuro (a veces rubio)",
        "ojos_tipicos": "Grises (a veces azules)",
        "aguante": "Viajan 16-20 h/día; no duermen (trance 1-3 h/día para recuperar PP).",
        "ciclo_vital": "Inmortales (solo mueren por violencia o cansancio del mundo).",
        "resistencias": "Inmunes a enfermedades y dolencias naturales; no cicatrizan; +20 contra ataques de frío.",
        "resistencias_num": {"frio": 20},
        "capacidades_especiales": "Visión nocturna perfecta a 150 m bajo luna/estrellas (15-30 m con poca luz); oído x3; +20 a Usar objetos.",
        "miedos_incapacidades": "Ninguno.",
        "actitud": "Porte noble, altivos, apasionados, inquisitivos y ávidos de conocimiento y artesanía.",
        "actitud_tipica": "Porte noble, altivos, apasionados, inquisitivos",
        "prejuicios": "Odian a orcos, trolls y dragones; suelen despreciar a humanos que no son dúnedain.",
        "cultura": "Comunidades organizadas y lujosas; veneran a Varda y Aulë.",
        "profesiones_prohibidas": [],
        "profesiones_raras": [],
        "restriccion_texto": "Ninguna (muchos sabios y bardos).",
        "restriccion_presencia_top": 1,
        "restriccion_presencia_texto": "Cada elfo Noldor debe asignar su valor más alto (1.º) a la Presencia.",
        "bonos_primarias": {"usar_objetos": 20},
        "bonos_primarias_por_profesion": {},
        "bonos_secundarias": {},
        "bono_bo_todas": 0,
        "bono_bd": 0,
        "bo_montado": 0,
        "efectos_luz_clima": None,
    },
    "Elfos Sindar": {
        "pagina": "Págs. 86, 88-89",
        "estatura_h": "1,95 m",
        "estatura_m": "1,85 m",
        "peso_h": "",
        "peso_m": "",
        "complexion": "Casi tan altos como Noldor pero más ligeros; más musculosos que Silvanos.",
        "color": "Piel blanca; mayoría pelo rubio y ojos azul claro o grises.",
        "pelo_tipico": "Rubio",
        "ojos_tipicos": "Azul claro o grises",
        "aguante": "Viajan 16-20 h/día; no duermen (trance 1-3 h/día).",
        "ciclo_vital": "Inmortales.",
        "resistencias": "Inmunes a enfermedades naturales; no cicatrizan; +15 contra ataques de frío.",
        "resistencias_num": {"frio": 15},
        "capacidades_especiales": "Visión nocturna élfica (15-30 m con poca luz, día bajo estrellas); oído x3; los mejores constructores de barcos.",
        "miedos_incapacidades": "Ninguno.",
        "actitud": "Los elfos más tranquilos, calmos y felices; profundos (añoranza del mar).",
        "actitud_tipica": "Tranquilos, calmos, felices y profundos",
        "prejuicios": "Amigos de la mayoría de razas incluidos enanos; enemigos de orcos, huargos y dragones.",
        "cultura": "Ciudades y puertos élficos; ropas grises y plateadas utilitarias de gran calidad; veneran a Varda y Ulmo.",
        "profesiones_prohibidas": [],
        "profesiones_raras": [],
        "restriccion_texto": "Ninguna.",
        "restriccion_presencia_top": 2,
        "restriccion_presencia_texto": "Cada elfo Sindar debe asignar uno de sus dos valores más altos (Top 2) a la Presencia.",
        "bonos_primarias": {},
        "bonos_primarias_por_profesion": {},
        "bonos_secundarias": {},
        "bono_bo_todas": 0,
        "bono_bd": 0,
        "bo_montado": 0,
        "efectos_luz_clima": None,
    },
    "Elfos Silvanos": {
        "pagina": "Págs. 86, 89",
        "estatura_h": "1,80 m",
        "estatura_m": "1,70 m",
        "peso_h": "",
        "peso_m": "",
        "complexion": "Complexión ligera y delgada.",
        "color": "Rubicundos, cabellos dorados y ojos azules o grises (diversidad).",
        "pelo_tipico": "Dorado",
        "ojos_tipicos": "Azules o grises",
        "aguante": "Viajan 16-20 h/día; no duermen (trance 1-3 h/día).",
        "ciclo_vital": "Inmortales.",
        "resistencias": "Inmunes a enfermedades naturales; no cicatrizan; +10 contra ataques de frío.",
        "resistencias_num": {"frio": 10},
        "capacidades_especiales": "Visión nocturna élfica; oído x3; +10 a Acechar/esconderse y maniobras de astucia/maña; +10 a sortilegios de ataque de Bardo.",
        "miedos_incapacidades": "Ninguno.",
        "actitud": "Alegres, juguetones, amantes de los viajes, aventuras, música y mañas; maestros de la madera.",
        "actitud_tipica": "Alegres, juguetones, aventureros",
        "prejuicios": "Desconfían de extraños fuera de los bosques; odian a orcos, arañas y servidores de la Sombra.",
        "cultura": "Poco estructurada y rústica en bosques; ropas verde bosque, gris o marrón; veneran a Varda y Oromé.",
        "profesiones_prohibidas": [],
        "profesiones_raras": [],
        "restriccion_texto": "Ninguna.",
        "restriccion_presencia_top": 3,
        "restriccion_presencia_texto": "Cada elfo Silvano debe asignar uno de sus tres valores más altos (Top 3) a la Presencia.",
        "bonos_primarias": {"acechar_esconderse": 10},
        "bonos_primarias_por_profesion": {"Bardo": {"sortilegios_dirigidos": 10}},
        "bonos_secundarias": {"mana": 10},
        "bono_bo_todas": 0,
        "bono_bd": 0,
        "bo_montado": 0,
        "efectos_luz_clima": None,
    },
    "Medio elfos": {
        "pagina": "Pág. 87",
        "estatura_h": "1,95 m",
        "estatura_m": "1,75 m",
        "peso_h": "100 kg",
        "peso_m": "70 kg",
        "complexion": "Fuertes y esbeltos; más delgados que hombres pero más robustos que elfos.",
        "color": "Piel blanca, cabello castaño o negro y ojos grises.",
        "pelo_tipico": "Castaño o negro",
        "ojos_tipicos": "Grises",
        "aguante": "Considerable; solo descansan 4 h/día (sueño o meditación).",
        "ciclo_vital": "250-500 años (si eligen mortalidad) o inmortales (si eligen destino élfico).",
        "resistencias": "Virtualmente inmunes a enfermedades naturales; +5 contra ataques de frío.",
        "resistencias_num": {"frio": 5},
        "capacidades_especiales": "Ven a 150 m bajo luna/estrellas y 15-30 m con poca fuente de luz.",
        "miedos_incapacidades": "Ninguno.",
        "actitud": "Pacientes, reservados, considerados, equilibrados, reflexivos y dulces.",
        "actitud_tipica": "Pacientes, reservados, equilibrados, reflexivos",
        "prejuicios": "Enemigos acérrimos de los orcos.",
        "cultura": "Viven en refugios secretos o entre elfos; veneran a Varda, Oromé y Ulmo.",
        "profesiones_prohibidas": [],
        "profesiones_raras": [],
        "restriccion_texto": "Ninguna.",
        "bonos_primarias": {},
        "bonos_primarias_por_profesion": {},
        "bonos_secundarias": {},
        "bono_bo_todas": 0,
        "bono_bd": 0,
        "bo_montado": 0,
        "efectos_luz_clima": None,
    },
    "Enanos": {
        "pagina": "Pág. 90",
        "estatura_h": "1,20 - 1,50 m",
        "estatura_m": "1,20 - 1,50 m",
        "peso_h": "",
        "peso_m": "",
        "complexion": "Cortos de talla, rechonchos y fuertes, extremidades muy robustas.",
        "color": "Cabellos negros, rojos o marrón oscuro; tez rubia o rubicunda.",
        "pelo_tipico": "Negro, rojo o marrón oscuro",
        "ojos_tipicos": "",
        "aguante": "Tremendo; llevan grandes cargas durante largos recorridos con muy poco descanso.",
        "ciclo_vital": "200-400 años.",
        "resistencias": "+30 contra ataques de frío y calor (llamas y hielo).",
        "resistencias_num": {"frio": 30, "calor": 30, "fuego": 30},
        "capacidades_especiales": "Visión nocturna extrema: 15-30 m con mínima luz; hasta 3 m en oscuridad total no mágica.",
        "miedos_incapacidades": "Aguas abiertas y Ulmo; no suelen saber nadar (-50 a Nadar).",
        "actitud": "Sobrios, tranquilos, posesivos, desconfiados, tenaces, introvertidos y a menudo codiciosos.",
        "actitud_tipica": "Sobrios, desconfiados, tenaces, introvertidos",
        "prejuicios": "Enemigos mortales de orcos, huargos y dragones; desconfían de magos y elfos.",
        "cultura": "Ciudades subterráneas, minería y herrería; barbas trenzadas; veneran antepasados y a Aulë (Mahal).",
        "profesiones_prohibidas": ["Mago", "Bardo"],
        "profesiones_raras": [],
        "restriccion_texto": "No hay Magos ni Bardos enanos (tienen alquimistas e ingenieros).",
        "bonos_primarias": {"nadar": -50},
        "bonos_primarias_por_profesion": {},
        "bonos_secundarias": {},
        "bono_bo_todas": 0,
        "bono_bd": 0,
        "bo_montado": 0,
        "efectos_luz_clima": None,
    },
    "Hobbits": {
        "pagina": "Págs. 91-92",
        "estatura_h": "0,60 - 1,20 m",
        "estatura_m": "0,60 - 1,20 m",
        "peso_h": "",
        "peso_m": "",
        "complexion": "Los más pequeños (Pelosos ≤90 cm, Fuertes medios, Albos 90-120 cm); gordos, mofletudos, grandes pies peludos.",
        "color": "Pelo castaño rizado (o rubio en Albos); piel morena a clara según tribu.",
        "pelo_tipico": "Castaño rizado",
        "ojos_tipicos": "",
        "aguante": "Sutil robustez; aguantan grandes distancias si se les obliga aunque prefieren seis comidas al día.",
        "ciclo_vital": "90-110 años (adultos a los 30).",
        "resistencias": "Manos y pies casi inmunes al frío y al calor (van descalzos); elevada resistencia a la magia.",
        "resistencias_num": {},
        "capacidades_especiales": "Hábiles, sigilosos y de dedos esbeltos (excelentes artesanos y ladrones).",
        "miedos_incapacidades": "Huyen de lo extraño, lo inusual y las torres.",
        "actitud": "Alegres, conservadores, sin pretensiones, pacíficos y conformistas.",
        "actitud_tipica": "Alegres, conservadores, pacíficos y conformistas",
        "prejuicios": "Odian a huargos y orcos.",
        "cultura": "Smials y casas bajas en La Comarca; pipas, fiestas estacionales y seis comidas diarias.",
        "profesiones_prohibidas": ["Mago", "Animista", "Bardo", "Montaraz"],
        "profesiones_raras": [],
        "restriccion_texto": "No producen Magos, Animistas, Bardos ni Montaraces (solo Guerreros y Exploradores).",
        "bonos_primarias": {},
        "bonos_primarias_por_profesion": {},
        "bonos_secundarias": {},
        "bono_bo_todas": 0,
        "bono_bd": 0,
        "bo_montado": 0,
        "efectos_luz_clima": None,
    },
    "Umli": {
        "pagina": "Págs. 90-91",
        "estatura_h": "1,20 - 1,50 m",
        "estatura_m": "1,20 - 1,50 m",
        "peso_h": "75 kg",
        "peso_m": "65 kg",
        "complexion": "Fuertes y rechonchos, grandes facciones y abundante barba (medio enanos).",
        "color": "Piel rojiza, cabellos rojos y penetrantes ojos azules.",
        "pelo_tipico": "Rojo",
        "ojos_tipicos": "Azules penetrantes",
        "aguante": "Excepcional en frío, normal en templado, escaso en cálido; solo necesitan 3 horas de sueño al día.",
        "ciclo_vital": "100-200 años.",
        "resistencias": "+30 contra frío/hielo; -15 contra calor/fuego.",
        "resistencias_num": {"frio": 30, "hielo": 30, "calor": -15, "fuego": -15},
        "capacidades_especiales": "Clima < 0°C: penalización por carga a la mitad. Clima > 32°C: penalización por carga doble. Solo 3 h de sueño.",
        "miedos_incapacidades": "Ninguno.",
        "actitud": "Posesivos, perseverantes, testarudos, orgullosos y tranquilos.",
        "actitud_tipica": "Posesivos, perseverantes, testarudos, orgullosos",
        "prejuicios": "Odian a dragones y huargos más que a nadie.",
        "cultura": "Cazadores, mineros y herreros del lejano norte; veneran a Aulë (Mahlic).",
        "profesiones_prohibidas": [],
        "profesiones_raras": [],
        "restriccion_texto": "Ninguna.",
        "bonos_primarias": {},
        "bonos_primarias_por_profesion": {},
        "bonos_secundarias": {},
        "bono_bo_todas": 0,
        "bono_bd": 0,
        "bo_montado": 0,
        "efectos_luz_clima": "umli_temperatura",
    },
    "Woses": {
        "pagina": "Págs. 102-103",
        "estatura_h": "1,20 - 1,50 m",
        "estatura_m": "1,20 - 1,50 m",
        "peso_h": "",
        "peso_m": "",
        "complexion": "Anchos y achaparrados, caras chatas, ojos hundidos, piernas cortas y robustas; calvos salvo lados de la cabeza.",
        "color": "Piel rojiza; pelo y ojos negros (brillan rojo cuando se enfadan).",
        "pelo_tipico": "Negro",
        "ojos_tipicos": "Negros (brillan rojo al enfadarse)",
        "aguante": "Normal (pueden permanecer sentados inmóviles como estatuas durante días).",
        "ciclo_vital": "30-50 años.",
        "resistencias": "Normal.",
        "resistencias_num": {},
        "capacidades_especiales": "Olfato agudísimo y visión nocturna (300 m en bosque de noche); +25 a Rastrear; +15 a Forrajear.",
        "miedos_incapacidades": "No les gustan los pueblos ni las ciudades; las corrientes de agua detienen su rastreo.",
        "actitud": "Frugales, silenciosos, vegetarianos y reservados.",
        "actitud_tipica": "Frugales, silenciosos, reservados",
        "prejuicios": "Odian a orcos, huargos y rohirrim.",
        "cultura": "Bosques y piedras guardianas (Púkelmen); casi sin ropas, con pigmentos corporales.",
        "profesiones_prohibidas": ["Mago", "Bardo"],
        "profesiones_raras": [],
        "restriccion_texto": "No hay Magos ni Bardos entre los Woses.",
        "bonos_primarias": {"rastrear": 25},
        "bonos_primarias_por_profesion": {},
        "bonos_secundarias": {"forrajear": 15},
        "bono_bo_todas": 0,
        "bono_bd": 0,
        "bo_montado": 0,
        "efectos_luz_clima": None,
    },
    "Medio orcos": {
        "pagina": "Pág. 103",
        "estatura_h": "1,50 - 1,80 m",
        "estatura_m": "1,50 - 1,80 m",
        "peso_h": "",
        "peso_m": "",
        "complexion": "Similares a los Uruk-hai pero de aspecto más parecido a hombres oscuros (sangre dunlendina/humana).",
        "color": "Tez cetrina u oscura, rasgos humanos toscos.",
        "pelo_tipico": "",
        "ojos_tipicos": "",
        "aguante": "Alto; operan libremente a plena luz del día.",
        "ciclo_vital": "Similar a humano/orco.",
        "resistencias": "Normal.",
        "resistencias_num": {},
        "capacidades_especiales": "Se mezclan con comunidades humanas (espías/agentes); actúan a plena luz del día sin penalización.",
        "miedos_incapacidades": "Ninguna especial de la luz solar.",
        "actitud": "Taimados, agresivos, astutos y peligrosos.",
        "actitud_tipica": "Taimados, agresivos, astutos y peligrosos",
        "prejuicios": "Odian a pueblos libres y sirven a señores como Saruman.",
        "cultura": "Agentes, espías y lugartenientes en Eriador e Isengard.",
        "profesiones_prohibidas": [],
        "profesiones_raras": [],
        "restriccion_texto": "Ninguna (no tienen restricciones al escoger profesión).",
        "bonos_primarias": {},
        "bonos_primarias_por_profesion": {},
        "bonos_secundarias": {},
        "bono_bo_todas": 0,
        "bono_bd": 0,
        "bo_montado": 0,
        "efectos_luz_clima": None,
    },
    "Orcos": {
        "pagina": "Págs. 103-104",
        "estatura_h": "0,90 - 1,50 m",
        "estatura_m": "0,90 - 1,50 m",
        "peso_h": "",
        "peso_m": "",
        "complexion": "Pesados, piel dura, piernas cortas, brazos largos y delgados, caras grotescas con colmillos.",
        "color": "Pelo negro o gris, piel negra o gris oscuro, ojos negros o marrón rojizo.",
        "pelo_tipico": "Negro o gris",
        "ojos_tipicos": "Negros o marrón rojizo",
        "aguante": "Tremendo: viajan 2 días sin descansar o corren 12 h seguidas; duermen de día 1 vez cada 3 días.",
        "ciclo_vital": "Indefinido (cientos de años, rara vez superan 50 por violencia).",
        "resistencias": "+30 contra calor/fuego.",
        "resistencias_num": {"calor": 30, "fuego": 30},
        "capacidades_especiales": "En la mayor oscuridad ven como los elfos; ven 3 m en oscuridad total; buenos herreros y curanderos.",
        "miedos_incapacidades": "Luz del sol y aguas profundas/corrientes: -60 actividad a plena luz del día; -25 luz artificial/mágica.",
        "actitud": "Crueles, celosos, ambiciosos, desconfiados, egoístas y mezquinos.",
        "actitud_tipica": "Crueles, celosos, ambiciosos, desconfiados",
        "prejuicios": "Odian a todas las razas (incluso otras tribus orcas), esp. a los elfos.",
        "cultura": "Tribus guerreras basadas en el miedo y la fuerza; canibalismo; adoran la Oscuridad y a Sauron.",
        "profesiones_prohibidas": ["Mago", "Bardo", "Animista", "Montaraz"],
        "profesiones_raras": [],
        "restriccion_texto": "No tienen Magos, Bardos, Animistas ni Montaraces.",
        "bonos_primarias": {},
        "bonos_primarias_por_profesion": {},
        "bonos_secundarias": {},
        "bono_bo_todas": 0,
        "bono_bd": 0,
        "bo_montado": 0,
        "efectos_luz_clima": "orco_luz",
    },
    "Uruk-hai": {
        "pagina": "Pág. 103",
        "estatura_h": "1,50 - 1,80 m",
        "estatura_m": "1,50 - 1,80 m",
        "peso_h": "",
        "peso_m": "",
        "complexion": "Aspecto más humano que los orcos comunes; piernas más largas, rectas y robustas; ojos de gato y colmillos.",
        "color": "Piel gris/negra.",
        "pelo_tipico": "",
        "ojos_tipicos": "Ojos de gato",
        "aguante": "Tremendo (como orcos); pueden operar libremente a plena luz del día.",
        "ciclo_vital": "Indefinido (guerreros de élite).",
        "resistencias": "+30 contra calor/fuego (linaje orco).",
        "resistencias_num": {"calor": 30, "fuego": 30},
        "capacidades_especiales": "Inteligentes y astutos; visión nocturna orca; operan a plena luz del día sin penalización.",
        "miedos_incapacidades": "Aguas corrientes y profundas (prefieren oscuridad pero resisten el sol).",
        "actitud": "Disciplinados para ser orcos, crueles, orgullosos y brutales.",
        "actitud_tipica": "Disciplinados, crueles, orgullosos y brutales",
        "prejuicios": "Desprecian a los orcos comunes y odian a los pueblos libres.",
        "cultura": "Tropas de élite e infantería organizada de Mordor/Isengard.",
        "profesiones_prohibidas": ["Mago", "Bardo", "Animista", "Montaraz"],
        "profesiones_raras": [],
        "restriccion_texto": "Como los orcos, no tienen Magos, Bardos, Animistas ni Montaraces.",
        "bonos_primarias": {},
        "bonos_primarias_por_profesion": {},
        "bonos_secundarias": {},
        "bono_bo_todas": 0,
        "bono_bd": 0,
        "bo_montado": 0,
        "efectos_luz_clima": None,
    },
    "Medio trolls": {
        "pagina": "Pág. 104",
        "estatura_h": "2,10 m",
        "estatura_m": "2,10 m",
        "peso_h": "",
        "peso_m": "",
        "complexion": "Cruce de Olog-hai y humanos Variag; más pequeños, ágiles y rápidos que los trolls.",
        "color": "Piel negro profundo, lenguas largas y rojas, brillantes ojos rojos.",
        "pelo_tipico": "",
        "ojos_tipicos": "Rojos brillantes",
        "aguante": "Alto; operan de día.",
        "ciclo_vital": "Variable.",
        "resistencias": "Resistencia elevada.",
        "resistencias_num": {},
        "capacidades_especiales": "Inteligentes como los humanos y más ágiles que otros trolls; actúan a plena luz del día.",
        "miedos_incapacidades": "Separados de otros trolls y pueblos libres.",
        "actitud": "Fieros, agresivos y disciplinados bajo el mando de Mordor.",
        "actitud_tipica": "Fieros, agresivos y disciplinados",
        "prejuicios": "Odian a todas las razas libres.",
        "cultura": "Ropas negras primitivas y armaduras; tropas especiales de Khand/Mordor.",
        "profesiones_prohibidas": ["Explorador", "Montaraz", "Mago", "Animista", "Bardo"],
        "profesiones_raras": [],
        "restriccion_texto": "Como los trolls, solo pueden ser Guerreros.",
        "bonos_primarias": {},
        "bonos_primarias_por_profesion": {},
        "bonos_secundarias": {},
        "bono_bo_todas": 0,
        "bono_bd": 0,
        "bo_montado": 0,
        "efectos_luz_clima": None,
    },
    "Trolls": {
        "pagina": "Págs. 104-105",
        "estatura_h": "2,70 - 3,30 m",
        "estatura_m": "2,70 - 3,30 m",
        "peso_h": "",
        "peso_m": "",
        "complexion": "Enormes y tremendamente fuertes; cuerpos pesados y piel gruesa (escamas o vello).",
        "color": "Tonos marrones, verdes o grises; ojos negros o marrones; sangre negra.",
        "pelo_tipico": "",
        "ojos_tipicos": "Negros o marrones",
        "aguante": "Normal.",
        "ciclo_vital": "Variable, cientos de años.",
        "resistencias": "No saben lo que es el miedo.",
        "resistencias_num": {},
        "capacidades_especiales": "Vista en oscuridad como los orcos (3 m en oscuridad total, visión élfica en semioscuridad).",
        "miedos_incapacidades": "La luz del sol: expuestos a la luz del día se convierten en piedra.",
        "actitud": "Malvados, lentos, estúpidos y bastante vagos.",
        "actitud_tipica": "Malvados, lentos, estúpidos y vagos",
        "prejuicios": "No respetan a nadie; odian particularmente a los enanos.",
        "cultura": "Dispersos en cavernas y ruinas; salen de noche para saquear y comer carne.",
        "profesiones_prohibidas": ["Explorador", "Montaraz", "Mago", "Animista", "Bardo"],
        "profesiones_raras": [],
        "restriccion_texto": "Los trolls solo pueden ser Guerreros.",
        "bonos_primarias": {},
        "bonos_primarias_por_profesion": {},
        "bonos_secundarias": {},
        "bono_bo_todas": 0,
        "bono_bd": 0,
        "bo_montado": 0,
        "efectos_luz_clima": "troll_sol",
    },
    "Olog-hai": {
        "pagina": "Pág. 104",
        "estatura_h": "2,70 - 3,30 m",
        "estatura_m": "2,70 - 3,30 m",
        "peso_h": "",
        "peso_m": "",
        "complexion": "Tan grandes y fuertes como los trolls comunes, pero astutos, organizados y relativamente rápidos.",
        "color": "Piel negra escamosa y sangre negra.",
        "pelo_tipico": "",
        "ojos_tipicos": "",
        "aguante": "Alto; operan libremente a plena luz del día.",
        "ciclo_vital": "Variable, cientos de años.",
        "resistencias": "No conocen el miedo; ignoran hemorragia y aturdimiento por críticos de armas normales (no encantadas).",
        "resistencias_num": {},
        "capacidades_especiales": "Ignoran hemorragia/aturdimiento de críticos de armas no mágicas; resisten la luz del día; hablan Lengua Negra (5) y Oestron (3).",
        "miedos_incapacidades": "Ninguno (sedientos de sangre y victoria).",
        "actitud": "Astutos, organizados, implacables y sedientos de victoria.",
        "actitud_tipica": "Astutos, organizados, implacables",
        "prejuicios": "Odian a todas las criaturas libres y particularmente a los enanos.",
        "cultura": "Trolls negros criados por Sauron; llevan escudos sin adornos y martillos de guerra.",
        "profesiones_prohibidas": ["Explorador", "Montaraz", "Mago", "Animista", "Bardo"],
        "profesiones_raras": [],
        "restriccion_texto": "Como los trolls, solo pueden ser Guerreros.",
        "bonos_primarias": {},
        "bonos_primarias_por_profesion": {},
        "bonos_secundarias": {},
        "bono_bo_todas": 0,
        "bono_bd": 0,
        "bo_montado": 0,
        "efectos_luz_clima": None,
    },
}


def obtener_apendice1_raza(raza_nombre: str) -> dict:
    """Devuelve la ficha del Apéndice 1 (págs. 86-105) para una raza o alias."""
    datos_raza = RAZAS.get(raza_nombre)
    if datos_raza and "apendice1" in datos_raza:
        return datos_raza["apendice1"]
    return APENDICE1_RAZAS.get(raza_nombre, {})


# Normalizar idiomas y adjuntar Apéndice 1 a cada entrada de RAZAS
for nombre_r, r in RAZAS.items():
    if "idiomas" not in r:
        r["idiomas"] = r.get("idiomas_inicio", {})
    if "apendice1" not in r and nombre_r in APENDICE1_RAZAS:
        r["apendice1"] = APENDICE1_RAZAS[nombre_r]


# ==============================================================================
# BT-4: TABLA DE BONIFICACIONES POR GRADO DE HABILIDAD (Pág. 37)
# ==============================================================================
TABLA_BT4 = {
    0: -25,
    1: 5,
    2: 10,
    3: 15,
    4: 20,
    5: 25,
    6: 30,
    7: 35,
    8: 40,
    9: 45,
    10: 50,
    11: 52,
    12: 54,
    13: 56,
    14: 58,
    15: 60,
    16: 62,
    17: 64,
    18: 66,
    19: 68,
    20: 70,
}

def obtener_bono_grado_bt4(grados: int, admite_grados: bool = True) -> int:
    """Devuelve la bonificación por grado según la tabla BT-4 (pág. 37).
    Las habilidades no desarrollables (Sortilegios de base, Liderazgo, BD, TRs) no sufren la penalización de -25.
    +5 por grado del 1 al 10.
    +2 por grado del 11 al 20.
    +1 por cada grado por encima de 20.
    """
    if not admite_grados:
        return 0
    if grados <= 0:
        return -25
    if grados <= 10:
        return grados * 5
    if grados <= 20:
        return 50 + (grados - 10) * 2
    return 70 + (grados - 20) * 1


# ==============================================================================
# BT-5: TABLA DE PENALIZACIÓN POR CARGA (Pág. 37)
# ==============================================================================
TABLA_BT5_COLUMNAS_PESO = [
    (8, 12),
    (13, 18),
    (19, 22),
    (23, 30),
    (31, 40),
    (41, 50),
    (51, 60),
    (61, 70),
    (71, 80),
]

TABLA_BT5_FILAS = [
    {"min_peso_pj": 20, "max_peso_pj": 30, "penalizaciones": [30, 60, 999, 999, 999, 999, 999, 999, 999]},
    {"min_peso_pj": 31, "max_peso_pj": 40, "penalizaciones": [20, 35, 60, 80, 999, 999, 999, 999, 999]},
    {"min_peso_pj": 41, "max_peso_pj": 50, "penalizaciones": [15, 25, 40, 60, 999, 999, 999, 999, 999]},
    {"min_peso_pj": 51, "max_peso_pj": 60, "penalizaciones": [15, 20, 30, 40, 60, 999, 999, 999, 999]},
    {"min_peso_pj": 61, "max_peso_pj": 70, "penalizaciones": [10, 15, 25, 35, 40, 60, 999, 999, 999]},
    {"min_peso_pj": 71, "max_peso_pj": 80, "penalizaciones": [10, 15, 20, 30, 35, 40, 60, 999, 999]},
    {"min_peso_pj": 81, "max_peso_pj": 90, "penalizaciones": [5, 10, 15, 25, 30, 35, 45, 60, 999]},
    {"min_peso_pj": 91, "max_peso_pj": 100, "penalizaciones": [5, 10, 15, 20, 25, 30, 35, 50, 60]},
    {"min_peso_pj": 101, "max_peso_pj": 110, "penalizaciones": [5, 10, 15, 20, 25, 30, 35, 45, 55]},
    {"min_peso_pj": 111, "max_peso_pj": 120, "penalizaciones": [0, 10, 10, 15, 20, 25, 30, 40, 50]},
    {"min_peso_pj": 121, "max_peso_pj": 130, "penalizaciones": [0, 10, 10, 15, 20, 25, 30, 35, 45]},
    {"min_peso_pj": 131, "max_peso_pj": 140, "penalizaciones": [0, 5, 10, 15, 15, 20, 25, 30, 40]},
    {"min_peso_pj": 141, "max_peso_pj": 150, "penalizaciones": [0, 5, 5, 10, 15, 20, 25, 30, 35]},
    {"min_peso_pj": 151, "max_peso_pj": 175, "penalizaciones": [0, 0, 5, 10, 10, 20, 25, 25, 35]},
    {"min_peso_pj": 176, "max_peso_pj": 300, "penalizaciones": [0, 0, 0, 5, 10, 15, 20, 25, 30]},
]

def obtener_penalizacion_carga_bt5(peso_personaje: float, peso_equipo: float) -> int:
    """Calcula la penalización por peso según la tabla BT-5 (pág. 37).
    Si el peso de equipo es <= 7 kg, no hay penalización.
    999 representa NP (No Posible).
    """
    if peso_equipo <= 7:
        return 0

    if peso_equipo >= 71:
        col = 8
    elif peso_equipo >= 61:
        col = 7
    elif peso_equipo >= 51:
        col = 6
    elif peso_equipo >= 41:
        col = 5
    elif peso_equipo >= 31:
        col = 4
    elif peso_equipo >= 23:
        col = 3
    elif peso_equipo >= 19:
        col = 2
    elif peso_equipo >= 13:
        col = 1
    else:
        col = 0

    fila_pen = None
    for f in TABLA_BT5_FILAS:
        if f["min_peso_pj"] <= peso_personaje <= f["max_peso_pj"]:
            fila_pen = f["penalizaciones"]
            break
    if not fila_pen:
        fila_pen = TABLA_BT5_FILAS[0]["penalizaciones"] if peso_personaje < 20 else TABLA_BT5_FILAS[-1]["penalizaciones"]

    pen = fila_pen[col]
    if pen >= 999:
        pen = 99
    if peso_equipo > 80:
        pen += int((peso_equipo - 80) // 5) * 5
    return pen


# ==============================================================================
# BT-6: TABLA DE PROFESIONES (Pág. 34)
# ==============================================================================
PROFESIONES = {
    "Guerrero": {
        "carac_principal": "fuerza",
        "dominio_magia": ["Esencia", "Canalización"],
        "dominio_nota": "Pueden escoger uno de los dos Dominios",
        "bonificaciones_nivel_texto": "(+1) Habilidades generales; (+2) Desarrollo físico; (+3) Habilidades en el manejo de armas.",
        "bonificaciones_nivel": {
            "generales": 1,
            "desarrollo_fisico": 2,
            "armas": 3,
        },
        "puntos_desarrollo": {
            "mm": 3,
            "armas": 5,
            "generales": 2,
            "subterfugio": 2,
            "magicas": 0,
            "df": 3,
            "idiomas": 0,
            "sortilegios": 0,
        },
    },
    "Explorador": {
        "carac_principal": "agilidad",
        "dominio_magia": ["Esencia", "Canalización"],
        "dominio_nota": "Pueden escoger uno de los dos Dominios",
        "bonificaciones_nivel_texto": "(+1) Habilidades en el manejo de armas, habilidades generales; (+2) Habilidades de subterfugio; (+3) Percepción.",
        "bonificaciones_nivel": {
            "armas": 1,
            "generales": 1,
            "subterfugio": 2,
            "percepcion": 3,
        },
        "puntos_desarrollo": {
            "mm": 1,
            "armas": 3,
            "generales": 3,
            "subterfugio": 5,
            "magicas": 0,
            "df": 2,
            "idiomas": 1,
            "sortilegios": 0,
        },
    },
    "Montaraz": {
        "carac_principal": "constitucion",
        "dominio_magia": ["Canalización"],
        "dominio_nota": "Canalización",
        "bonificaciones_nivel_texto": "(+2) Habilidades en el manejo de armas, percepción, acechar/esconderse; (+3) Habilidades generales.",
        "bonificaciones_nivel": {
            "armas": 2,
            "percepcion": 2,
            "acechar_esconderse": 2,
            "generales": 3,
        },
        "puntos_desarrollo": {
            "mm": 2,
            "armas": 3,
            "generales": 4,
            "subterfugio": 2,
            "magicas": 0,
            "df": 2,
            "idiomas": 1,
            "sortilegios": 1,
        },
    },
    "Mago": {
        "carac_principal": "inteligencia",
        "dominio_magia": ["Esencia"],
        "dominio_nota": "Esencia",
        "bonificaciones_nivel_texto": "(+2) Leer runas, usar objetos, sortilegios de base; (+3) Sortilegios dirigidos.",
        "bonificaciones_nivel": {
            "leer_runas": 2,
            "usar_objetos": 2,
            "sortilegios_base": 2,
            "sortilegios_dirigidos": 3,
        },
        "puntos_desarrollo": {
            "mm": 0,
            "armas": 0,
            "generales": 2,
            "subterfugio": 0,
            "magicas": 5,
            "df": 1,
            "idiomas": 2,
            "sortilegios": 5,
        },
    },
    "Animista": {
        "carac_principal": "intuicion",
        "dominio_magia": ["Canalización"],
        "dominio_nota": "Canalización",
        "bonificaciones_nivel_texto": "(+1) Leer runas, usar objetos, habilidades generales, percepción; (+2) Sortilegios dirigidos, sortilegios de base.",
        "bonificaciones_nivel": {
            "leer_runas": 1,
            "usar_objetos": 1,
            "generales": 1,
            "percepcion": 1,
            "sortilegios_dirigidos": 2,
            "sortilegios_base": 2,
        },
        "puntos_desarrollo": {
            "mm": 1,
            "armas": 1,
            "generales": 2,
            "subterfugio": 1,
            "magicas": 2,
            "df": 1,
            "idiomas": 2,
            "sortilegios": 5,
        },
    },
    "Bardo": {
        "carac_principal": "presencia",
        "dominio_magia": ["Esencia"],
        "dominio_nota": "Esencia",
        "bonificaciones_nivel_texto": "(+1) Habilidades en el manejo de armas, habilidades generales, habilidades de subterfugio, habilidades mágicas, sortilegios de base, percepción.",
        "bonificaciones_nivel": {
            "armas": 1,
            "generales": 1,
            "subterfugio": 1,
            "magicas": 1,
            "sortilegios_base": 1,
            "percepcion": 1,
        },
        "puntos_desarrollo": {
            "mm": 0,
            "armas": 2,
            "generales": 2,
            "subterfugio": 2,
            "magicas": 3,
            "df": 1,
            "idiomas": 3,
            "sortilegios": 2,
        },
    },
}

TABLA_BT6 = PROFESIONES


# ==============================================================================
# CGT-2: TABLA DE OPCIONES DE HISTORIAL (Pág. 34)
# ==============================================================================
TABLA_CGT2 = {
    "grados_habilidades_no_profesionales": {
        "titulo": "Grados de habilidades no profesionales",
        "descripcion": "Se aumenta una habilidad primaria en 2 grados o se aumenta una habilidad secundaria en 5 grados.",
        "opciones": [
            {"tipo": "primaria", "grados": 2, "texto": "+2 grados en una habilidad primaria"},
            {"tipo": "secundaria", "grados": 5, "texto": "+5 grados en una habilidad secundaria"},
        ],
    },
    "incremento_caracteristicas": {
        "titulo": "Incremento de las características",
        "descripcion": "Se incrementa una característica en 2 o se incrementan tres características en 1 cada una.",
        "opciones": [
            {"tipo": "una_carac", "incremento": 2, "texto": "+2 a una característica"},
            {"tipo": "tres_caracs", "incremento": 1, "cantidad": 3, "texto": "+1 a tres características cada una"},
        ],
    },
    "idiomas": {
        "titulo": "Idiomas",
        "descripcion": "Se aprende un idioma hasta grado 5.",
        "grados": 5,
    },
    "capacidades_especiales": {
        "titulo": "Capacidades especiales",
        "descripcion": "Tirada percentil (1-100) en la lista de capacidades especiales.",
        "tabla": [
            {"tirada_min": 1, "tirada_max": 50, "rango": "01-50", "titulo_corto": "Bonificación +5 a Habilidad Primaria", "capacidad": "Bonificación especial de +5 a una habilidad primaria cualquiera."},
            {"tirada_min": 51, "tirada_max": 55, "rango": "51-55", "titulo_corto": "Bonificación +15 a Habilidad Secundaria", "capacidad": "Bonificación especial de +15 a una habilidad secundaria."},
            {"tirada_min": 56, "tirada_max": 60, "rango": "56-60", "titulo_corto": "Empatía con una especie animal", "capacidad": "Empatía con una especie animal: se comienza con una mascota o leal acompañante de dicha especie (por ejemplo, halcón, perro, caballo, etc.). Maniobras con o sobre el animal reciben +25 especial."},
            {"tirada_min": 61, "tirada_max": 65, "rango": "61-65", "titulo_corto": "Infravisión (30 metros)", "capacidad": "Infravisión: capacidad de ver las fuentes de calor en la oscuridad hasta 30 metros (o mejorar otro sentido de forma parecida)."},
            {"tirada_min": 66, "tirada_max": 70, "rango": "66-70", "titulo_corto": "Resistencia (+10 a TR)", "capacidad": "Resistencia: bonificación especial de +10 a las tiradas de resistencia (TR) contra Esencia, Canalización, venenos o enfermedades."},
            {"tirada_min": 71, "tirada_max": 75, "rango": "71-75", "titulo_corto": "Eficacia con los sortilegios", "capacidad": "Eficacia con los sortilegios: se comienza teniendo una lista de sortilegios extra (sólo una vez, dentro de los límites de profesión y raza)."},
            {"tirada_min": 76, "tirada_max": 80, "rango": "76-80", "titulo_corto": "Buenas aptitudes para MM (+10)", "capacidad": "Buenas aptitudes para las maniobras de movimiento: bonificación especial de +10 a todas las maniobras de movimiento."},
            {"tirada_min": 81, "tirada_max": 85, "rango": "81-85", "titulo_corto": "Muy observador (+10 Percepción/Rastrear)", "capacidad": "Muy observador: bonificación especial de +10 a la percepción y rastrear."},
            {"tirada_min": 86, "tirada_max": 90, "rango": "86-90", "titulo_corto": "Reflejos rápidos (+5 BD / +5 BO)", "capacidad": "Reflejos rápidos: +5 a la Bonificación Defensiva (BD) y +5 a todas las BO."},
            {"tirada_min": 91, "tirada_max": 95, "rango": "91-95", "titulo_corto": "Carismático (+10 Liderazgo/Influencia)", "capacidad": "Carismático: +10 al liderazgo e influencia."},
            {"tirada_min": 96, "tirada_max": 100, "rango": "96-00", "titulo_corto": "Resistencia al dolor (+3 PV por D10)", "capacidad": "Resistencia al dolor: +3 a cada tirada de D10 para puntos de vida debidas al desarrollo físico como habilidad."},
        ],
    },
    "objetos_especiales": {
        "titulo": "Objetos especiales",
        "descripcion": "Tirada percentil (1-100) en la lista de objetos especiales.",
        "nota": "Si se obtienen varias elecciones de este tipo, se pueden reunir en un único objeto hasta un máximo de +30 acumulativo o distribuir.",
        "tabla": [
            {
                "tirada_min": 1,
                "tirada_max": 60,
                "rango": "01-60",
                "titulo_corto": "Objeto mágico +10 (o sortilegio adicional)",
                "objeto": "Objeto mágico con bonificación de +10 a cualquier habilidad con la que se use el objeto O objeto que añade un sortilegio adicional por día sin gastar puntos de poder (longitud mínima 1m, portado en mano).",
            },
            {
                "tirada_min": 61,
                "tirada_max": 89,
                "rango": "61-89",
                "titulo_corto": "Objeto con sortilegios diarios",
                "objeto": "Objeto con sortilegios diarios: sortilegio de 1er nivel 4 veces/día; de 2º nivel 3 veces/día; de 3er nivel 2 veces/día; o de 4º nivel 1 vez/día O objeto especial acordado con el DJ (cantimplora que se vuelve a llenar 1 vez/día, cuerda que se ata sola, mochila sin peso).",
            },
            {
                "tirada_min": 90,
                "tirada_max": 100,
                "rango": "90-00",
                "titulo_corto": "Objeto mágico +15 (o 2 sortilegios adicionales)",
                "objeto": "Objeto mágico de +15 O un objeto que añade 2 sortilegios adicionales por día sin gastar puntos de poder.",
            },
        ],
    },
    "opcion_monetaria": {
        "titulo": "Opción monetaria",
        "descripcion": "Tirada percentil (1-100) para determinar dinero inicial en monedas de oro (mo).",
        "tabla": [
            {"tirada_min": 1, "tirada_max": 2, "rango": "01-02", "mo": 1},
            {"tirada_min": 3, "tirada_max": 5, "rango": "03-05", "mo": 2},
            {"tirada_min": 6, "tirada_max": 15, "rango": "06-15", "mo": 5},
            {"tirada_min": 16, "tirada_max": 25, "rango": "16-25", "mo": 10},
            {"tirada_min": 26, "tirada_max": 35, "rango": "26-35", "mo": 15},
            {"tirada_min": 36, "tirada_max": 45, "rango": "36-45", "mo": 20},
            {"tirada_min": 46, "tirada_max": 55, "rango": "46-55", "mo": 30},
            {"tirada_min": 56, "tirada_max": 65, "rango": "56-65", "mo": 35},
            {"tirada_min": 66, "tirada_max": 70, "rango": "66-70", "mo": 40},
            {"tirada_min": 71, "tirada_max": 75, "rango": "71-75", "mo": 50},
            {"tirada_min": 76, "tirada_max": 80, "rango": "76-80", "mo": 60},
            {"tirada_min": 81, "tirada_max": 85, "rango": "81-85", "mo": 70},
            {"tirada_min": 86, "tirada_max": 90, "rango": "86-90", "mo": 80},
            {"tirada_min": 91, "tirada_max": 94, "rango": "91-94", "mo": 100},
            {"tirada_min": 95, "tirada_max": 97, "rango": "95-97", "mo": 125},
            {"tirada_min": 98, "tirada_max": 99, "rango": "98-99", "mo": 150},
            {"tirada_min": 100, "tirada_max": 100, "rango": "00", "mo": 200},
        ],
    },
}


# ==============================================================================
# CGT-4: TABLA DE PUNTOS DE DESARROLLO (Pág. 36)
# ==============================================================================
TABLA_CGT4 = {
    "categorias_habilidades": {
        "movimiento_y_maniobra": ["Sin armadura", "Cuero", "Cuero endurecido", "Cota de malla", "Coraza"],
        "armas": ["De filo", "Contundente", "A 2 manos", "Arrojadizas", "Proyectiles", "De asta"],
        "generales": ["Trepar", "Montar", "Nadar", "Rastrear"],
        "subterfugio": ["Emboscar", "Acechar/Esconderse", "Abrir cerraduras", "Desactivar trampas"],
        "magicas": ["Leer Runas", "Usar objetos", "Sortilegios dirigidos"],
        "desarrollo_fisico": ["Desarrollo físico"],
        "idiomas": ["Idiomas"],
        "sortilegios": ["Listas de sortilegios"],
        "percepcion": ["Percepción"],  # Puede desarrollarse con puntos de cualquier categoría
    },
    "puntos_por_profesion": {
        "Guerrero": {"mm": 3, "armas": 5, "generales": 2, "subterfugio": 2, "magicas": 0, "df": 3, "idiomas": 0, "sortilegios": 0},
        "Mago": {"mm": 0, "armas": 0, "generales": 2, "subterfugio": 0, "magicas": 5, "df": 1, "idiomas": 2, "sortilegios": 5},
        "Animista": {"mm": 1, "armas": 1, "generales": 2, "subterfugio": 1, "magicas": 2, "df": 1, "idiomas": 2, "sortilegios": 5},
        "Explorador": {"mm": 1, "armas": 3, "generales": 3, "subterfugio": 5, "magicas": 0, "df": 2, "idiomas": 1, "sortilegios": 0},
        "Montaraz": {"mm": 2, "armas": 3, "generales": 4, "subterfugio": 2, "magicas": 0, "df": 2, "idiomas": 1, "sortilegios": 1},
        "Bardo": {"mm": 0, "armas": 2, "generales": 2, "subterfugio": 2, "magicas": 3, "df": 1, "idiomas": 3, "sortilegios": 2},
    },
    "reglas_especiales": {
        "listas_de_sortilegios": "Cada lista se aprende por separado.",
        "idiomas": "La habilidad para cada idioma se desarrolla por separado.",
        "desarrollo_fisico": "Determina los puntos de vida de un personaje.",
        "percepcion": "Esta habilidad puede desarrollarse con puntos de cualquier categoría o combinación de ellas.",
    },
}


# ==============================================================================
# CGT-5: TABLA DE GRADOS DE HABILIDAD EN LA ADOLESCENCIA (Pág. 32)
# ==============================================================================
TABLA_CGT5 = {
    "Enanos": {
        "mm": {"sin_armadura": 1, "cuero": 0, "cuero_endurecido": 1, "cota_de_malla": 3},
        "armas": {"de_filo": 0, "contundentes": 4, "a_dos_manos": 0, "arrojadizas": 1, "proyectiles": 0, "armas_de_asta": 0},
        "generales": {"trepar": 1, "montar": 0, "nadar": 0},
        "subterfugio": {"emboscar": 0, "acechar_esconderse": 0, "abrir_cerraduras": 1, "desactivar_trampas": 1},
        "magicas": {"leer_runas": 0, "usar_objetos": 0},
        "otras": {"desarrollo_fisico": 3, "percepcion": 2},
        "prob_sortilegios": 3,
        "grados_idiomas_adicionales": 4,
        "puntos_historial": 4,
    },
    "Umli": {
        "mm": {"sin_armadura": 1, "cuero": 3, "cuero_endurecido": 3, "cota_de_malla": 0},
        "armas": {"de_filo": 0, "contundentes": 3, "a_dos_manos": 1, "arrojadizas": 1, "proyectiles": 0, "armas_de_asta": 0},
        "generales": {"trepar": 0, "montar": 0, "nadar": 1},
        "subterfugio": {"emboscar": 0, "acechar_esconderse": 1, "abrir_cerraduras": 0, "desactivar_trampas": 0},
        "magicas": {"leer_runas": 0, "usar_objetos": 0},
        "otras": {"desarrollo_fisico": 2, "percepcion": 1},
        "prob_sortilegios": 5,
        "grados_idiomas_adicionales": 3,
        "puntos_historial": 4,
    },
    "Elfos Noldor": {
        "mm": {"sin_armadura": 1, "cuero": 0, "cuero_endurecido": 0, "cota_de_malla": 0},
        "armas": {"de_filo": 1, "contundentes": 0, "a_dos_manos": 0, "arrojadizas": 0, "proyectiles": 1, "armas_de_asta": 0},
        "generales": {"trepar": 0, "montar": 1, "nadar": 2},
        "subterfugio": {"emboscar": 0, "acechar_esconderse": 2, "abrir_cerraduras": 0, "desactivar_trampas": 0},
        "magicas": {"leer_runas": 2, "usar_objetos": 1},
        "otras": {"desarrollo_fisico": 1, "percepcion": 3},
        "prob_sortilegios": 40,
        "grados_idiomas_adicionales": 10,
        "puntos_historial": 2,
    },
    "Elfos Sindar": {
        "mm": {"sin_armadura": 1, "cuero": 0, "cuero_endurecido": 0, "cota_de_malla": 0},
        "armas": {"de_filo": 1, "contundentes": 0, "a_dos_manos": 0, "arrojadizas": 0, "proyectiles": 2, "armas_de_asta": 0},
        "generales": {"trepar": 1, "montar": 1, "nadar": 2},
        "subterfugio": {"emboscar": 0, "acechar_esconderse": 3, "abrir_cerraduras": 0, "desactivar_trampas": 0},
        "magicas": {"leer_runas": 1, "usar_objetos": 1},
        "otras": {"desarrollo_fisico": 1, "percepcion": 3},
        "prob_sortilegios": 30,
        "grados_idiomas_adicionales": 8,
        "puntos_historial": 3,
    },
    "Elfos Silvanos": {
        "mm": {"sin_armadura": 1, "cuero": 0, "cuero_endurecido": 0, "cota_de_malla": 0},
        "armas": {"de_filo": 1, "contundentes": 0, "a_dos_manos": 0, "arrojadizas": 0, "proyectiles": 3, "armas_de_asta": 0},
        "generales": {"trepar": 2, "montar": 1, "nadar": 3},
        "subterfugio": {"emboscar": 0, "acechar_esconderse": 4, "abrir_cerraduras": 0, "desactivar_trampas": 0},
        "magicas": {"leer_runas": 1, "usar_objetos": 0},
        "otras": {"desarrollo_fisico": 1, "percepcion": 3},
        "prob_sortilegios": 20,
        "grados_idiomas_adicionales": 6,
        "puntos_historial": 4,
    },
    "Medio elfos": {
        "mm": {"sin_armadura": 1, "cuero": 0, "cuero_endurecido": 1, "cota_de_malla": 1},
        "armas": {"de_filo": 1, "contundentes": 0, "a_dos_manos": 0, "arrojadizas": 0, "proyectiles": 2, "armas_de_asta": 0},
        "generales": {"trepar": 1, "montar": 1, "nadar": 1},
        "subterfugio": {"emboscar": 0, "acechar_esconderse": 2, "abrir_cerraduras": 0, "desactivar_trampas": 0},
        "magicas": {"leer_runas": 1, "usar_objetos": 0},
        "otras": {"desarrollo_fisico": 1, "percepcion": 1},
        "prob_sortilegios": 10,
        "grados_idiomas_adicionales": 4,
        "puntos_historial": 3,
    },
    "Hobbits": {
        "mm": {"sin_armadura": 1, "cuero": 0, "cuero_endurecido": 0, "cota_de_malla": 0},
        "armas": {"de_filo": 0, "contundentes": 0, "a_dos_manos": 0, "arrojadizas": 2, "proyectiles": 2, "armas_de_asta": 0},
        "generales": {"trepar": 2, "montar": 0, "nadar": 0},
        "subterfugio": {"emboscar": 0, "acechar_esconderse": 5, "abrir_cerraduras": 1, "desactivar_trampas": 1},
        "magicas": {"leer_runas": 0, "usar_objetos": 0},
        "otras": {"desarrollo_fisico": 2, "percepcion": 4},
        "prob_sortilegios": 0,
        "grados_idiomas_adicionales": 3,
        "puntos_historial": 5,
    },
    "Beórnidas": {
        "mm": {"sin_armadura": 1, "cuero": 0, "cuero_endurecido": 0, "cota_de_malla": 0},
        "armas": {"de_filo": 0, "contundentes": 0, "a_dos_manos": 1, "arrojadizas": 1, "proyectiles": 0, "armas_de_asta": 2},
        "generales": {"trepar": 2, "montar": 0, "nadar": 2},
        "subterfugio": {"emboscar": 0, "acechar_esconderse": 4, "abrir_cerraduras": 0, "desactivar_trampas": 0},
        "magicas": {"leer_runas": 0, "usar_objetos": 0},
        "otras": {"desarrollo_fisico": 3, "percepcion": 1},
        "prob_sortilegios": 3,
        "grados_idiomas_adicionales": 3,
        "puntos_historial": 5,
    },
    "Núm. Negros": {
        "mm": {"sin_armadura": 1, "cuero": 0, "cuero_endurecido": 0, "cota_de_malla": 2},
        "armas": {"de_filo": 1, "contundentes": 0, "a_dos_manos": 0, "arrojadizas": 1, "proyectiles": 1, "armas_de_asta": 0},
        "generales": {"trepar": 0, "montar": 1, "nadar": 3},
        "subterfugio": {"emboscar": 0, "acechar_esconderse": 0, "abrir_cerraduras": 0, "desactivar_trampas": 0},
        "magicas": {"leer_runas": 1, "usar_objetos": 1},
        "otras": {"desarrollo_fisico": 2, "percepcion": 0},
        "prob_sortilegios": 10,
        "grados_idiomas_adicionales": 6,
        "puntos_historial": 3,
    },
    "Corsarios": {
        "mm": {"sin_armadura": 1, "cuero": 0, "cuero_endurecido": 2, "cota_de_malla": 0},
        "armas": {"de_filo": 2, "contundentes": 0, "a_dos_manos": 0, "arrojadizas": 1, "proyectiles": 1, "armas_de_asta": 0},
        "generales": {"trepar": 0, "montar": 0, "nadar": 5},
        "subterfugio": {"emboscar": 0, "acechar_esconderse": 0, "abrir_cerraduras": 0, "desactivar_trampas": 0},
        "magicas": {"leer_runas": 0, "usar_objetos": 0},
        "otras": {"desarrollo_fisico": 2, "percepcion": 0},
        "prob_sortilegios": 5,
        "grados_idiomas_adicionales": 5,
        "puntos_historial": 5,
    },
    "Dorwinrim": {
        "mm": {"sin_armadura": 1, "cuero": 0, "cuero_endurecido": 1, "cota_de_malla": 0},
        "armas": {"de_filo": 0, "contundentes": 1, "a_dos_manos": 0, "arrojadizas": 1, "proyectiles": 1, "armas_de_asta": 1},
        "generales": {"trepar": 0, "montar": 2, "nadar": 1},
        "subterfugio": {"emboscar": 0, "acechar_esconderse": 0, "abrir_cerraduras": 0, "desactivar_trampas": 0},
        "magicas": {"leer_runas": 0, "usar_objetos": 0},
        "otras": {"desarrollo_fisico": 1, "percepcion": 0},
        "prob_sortilegios": 10,
        "grados_idiomas_adicionales": 5,
        "puntos_historial": 5,
    },
    "Dúnedain": {
        "mm": {"sin_armadura": 1, "cuero": 0, "cuero_endurecido": 1, "cota_de_malla": 2},
        "armas": {"de_filo": 2, "contundentes": 0, "a_dos_manos": 1, "arrojadizas": 0, "proyectiles": 1, "armas_de_asta": 1},
        "generales": {"trepar": 0, "montar": 1, "nadar": 1},
        "subterfugio": {"emboscar": 0, "acechar_esconderse": 0, "abrir_cerraduras": 0, "desactivar_trampas": 0},
        "magicas": {"leer_runas": 1, "usar_objetos": 1},
        "otras": {"desarrollo_fisico": 3, "percepcion": 0},
        "prob_sortilegios": 10,
        "grados_idiomas_adicionales": 6,
        "puntos_historial": 3,
    },
    "Dunlendinos": {
        "mm": {"sin_armadura": 1, "cuero": 0, "cuero_endurecido": 1, "cota_de_malla": 0},
        "armas": {"de_filo": 0, "contundentes": 1, "a_dos_manos": 0, "arrojadizas": 2, "proyectiles": 1, "armas_de_asta": 2},
        "generales": {"trepar": 5, "montar": 0, "nadar": 1},
        "subterfugio": {"emboscar": 0, "acechar_esconderse": 2, "abrir_cerraduras": 0, "desactivar_trampas": 0},
        "magicas": {"leer_runas": 0, "usar_objetos": 0},
        "otras": {"desarrollo_fisico": 3, "percepcion": 1},
        "prob_sortilegios": 2,
        "grados_idiomas_adicionales": 2,
        "puntos_historial": 4,
    },
    "Hombres del Este": {
        "mm": {"sin_armadura": 1, "cuero": 0, "cuero_endurecido": 0, "cota_de_malla": 0},
        "armas": {"de_filo": 1, "contundentes": 0, "a_dos_manos": 0, "arrojadizas": 1, "proyectiles": 2, "armas_de_asta": 2},
        "generales": {"trepar": 0, "montar": 5, "nadar": 0},
        "subterfugio": {"emboscar": 0, "acechar_esconderse": 0, "abrir_cerraduras": 0, "desactivar_trampas": 0},
        "magicas": {"leer_runas": 0, "usar_objetos": 0},
        "otras": {"desarrollo_fisico": 2, "percepcion": 1},
        "prob_sortilegios": 2,
        "grados_idiomas_adicionales": 2,
        "puntos_historial": 4,
    },
    "Haradrim": {
        "mm": {"sin_armadura": 1, "cuero": 1, "cuero_endurecido": 0, "cota_de_malla": 0},
        "armas": {"de_filo": 1, "contundentes": 0, "a_dos_manos": 0, "arrojadizas": 1, "proyectiles": 0, "armas_de_asta": 2},
        "generales": {"trepar": 0, "montar": 7, "nadar": 0},
        "subterfugio": {"emboscar": 0, "acechar_esconderse": 0, "abrir_cerraduras": 0, "desactivar_trampas": 0},
        "magicas": {"leer_runas": 0, "usar_objetos": 0},
        "otras": {"desarrollo_fisico": 2, "percepcion": 1},
        "prob_sortilegios": 2,
        "grados_idiomas_adicionales": 3,
        "puntos_historial": 5,
    },
    "Lossoth": {
        "mm": {"sin_armadura": 1, "cuero": 3, "cuero_endurecido": 0, "cota_de_malla": 0},
        "armas": {"de_filo": 0, "contundentes": 0, "a_dos_manos": 0, "arrojadizas": 3, "proyectiles": 0, "armas_de_asta": 2},
        "generales": {"trepar": 0, "montar": 0, "nadar": 2},
        "subterfugio": {"emboscar": 0, "acechar_esconderse": 4, "abrir_cerraduras": 0, "desactivar_trampas": 0},
        "magicas": {"leer_runas": 0, "usar_objetos": 0},
        "otras": {"desarrollo_fisico": 3, "percepcion": 1},
        "prob_sortilegios": 5,
        "grados_idiomas_adicionales": 1,
        "puntos_historial": 4,
    },
    "Rohirrim": {
        "mm": {"sin_armadura": 1, "cuero": 0, "cuero_endurecido": 1, "cota_de_malla": 2},
        "armas": {"de_filo": 2, "contundentes": 0, "a_dos_manos": 0, "arrojadizas": 0, "proyectiles": 1, "armas_de_asta": 1},
        "generales": {"trepar": 0, "montar": 8, "nadar": 1},
        "subterfugio": {"emboscar": 0, "acechar_esconderse": 0, "abrir_cerraduras": 0, "desactivar_trampas": 0},
        "magicas": {"leer_runas": 0, "usar_objetos": 0},
        "otras": {"desarrollo_fisico": 2, "percepcion": 1},
        "prob_sortilegios": 3,
        "grados_idiomas_adicionales": 4,
        "puntos_historial": 5,
    },
    "Campesinos": {
        "mm": {"sin_armadura": 1, "cuero": 1, "cuero_endurecido": 1, "cota_de_malla": 1},
        "armas": {"de_filo": 1, "contundentes": 0, "a_dos_manos": 0, "arrojadizas": 1, "proyectiles": 1, "armas_de_asta": 1},
        "generales": {"trepar": 0, "montar": 1, "nadar": 1},
        "subterfugio": {"emboscar": 0, "acechar_esconderse": 1, "abrir_cerraduras": 0, "desactivar_trampas": 0},
        "magicas": {"leer_runas": 0, "usar_objetos": 0},
        "otras": {"desarrollo_fisico": 2, "percepcion": 1},
        "prob_sortilegios": 3,
        "grados_idiomas_adicionales": 4,
        "puntos_historial": 5,
    },
    "Burgueses": {
        "mm": {"sin_armadura": 1, "cuero": 0, "cuero_endurecido": 0, "cota_de_malla": 0},
        "armas": {"de_filo": 1, "contundentes": 0, "a_dos_manos": 0, "arrojadizas": 0, "proyectiles": 1, "armas_de_asta": 0},
        "generales": {"trepar": 0, "montar": 0, "nadar": 1},
        "subterfugio": {"emboscar": 0, "acechar_esconderse": 0, "abrir_cerraduras": 0, "desactivar_trampas": 0},
        "magicas": {"leer_runas": 1, "usar_objetos": 1},
        "otras": {"desarrollo_fisico": 1, "percepcion": 1},
        "prob_sortilegios": 15,
        "grados_idiomas_adicionales": 5,
        "puntos_historial": 5,
    },
    "Variags": {
        "mm": {"sin_armadura": 1, "cuero": 1, "cuero_endurecido": 0, "cota_de_malla": 0},
        "armas": {"de_filo": 2, "contundentes": 0, "a_dos_manos": 0, "arrojadizas": 1, "proyectiles": 1, "armas_de_asta": 1},
        "generales": {"trepar": 0, "montar": 4, "nadar": 0},
        "subterfugio": {"emboscar": 0, "acechar_esconderse": 1, "abrir_cerraduras": 0, "desactivar_trampas": 0},
        "magicas": {"leer_runas": 0, "usar_objetos": 0},
        "otras": {"desarrollo_fisico": 2, "percepcion": 1},
        "prob_sortilegios": 5,
        "grados_idiomas_adicionales": 3,
        "puntos_historial": 4,
    },
    "H. de los bosques": {
        "mm": {"sin_armadura": 1, "cuero": 1, "cuero_endurecido": 0, "cota_de_malla": 0},
        "armas": {"de_filo": 1, "contundentes": 0, "a_dos_manos": 0, "arrojadizas": 1, "proyectiles": 1, "armas_de_asta": 1},
        "generales": {"trepar": 3, "montar": 0, "nadar": 1},
        "subterfugio": {"emboscar": 0, "acechar_esconderse": 4, "abrir_cerraduras": 0, "desactivar_trampas": 0},
        "magicas": {"leer_runas": 0, "usar_objetos": 0},
        "otras": {"desarrollo_fisico": 2, "percepcion": 1},
        "prob_sortilegios": 3,
        "grados_idiomas_adicionales": 2,
        "puntos_historial": 5,
    },
    "Woses": {
        "mm": {"sin_armadura": 1, "cuero": 3, "cuero_endurecido": 0, "cota_de_malla": 0},
        "armas": {"de_filo": 2, "contundentes": 0, "a_dos_manos": 0, "arrojadizas": 4, "proyectiles": 0, "armas_de_asta": 1},
        "generales": {"trepar": 3, "montar": 0, "nadar": 2},
        "subterfugio": {"emboscar": 2, "acechar_esconderse": 4, "abrir_cerraduras": 0, "desactivar_trampas": 0},
        "magicas": {"leer_runas": 0, "usar_objetos": 0},
        "otras": {"desarrollo_fisico": 3, "percepcion": 1},
        "prob_sortilegios": 5,
        "grados_idiomas_adicionales": 2,
        "puntos_historial": 5,
    },
    "Orcos": {
        "mm": {"sin_armadura": 1, "cuero": 1, "cuero_endurecido": 3, "cota_de_malla": 2},
        "armas": {"de_filo": 0, "contundentes": 3, "a_dos_manos": 0, "arrojadizas": 1, "proyectiles": 0, "armas_de_asta": 1},
        "generales": {"trepar": 1, "montar": 0, "nadar": 0},
        "subterfugio": {"emboscar": 1, "acechar_esconderse": 0, "abrir_cerraduras": 0, "desactivar_trampas": 0},
        "magicas": {"leer_runas": 0, "usar_objetos": 0},
        "otras": {"desarrollo_fisico": 2, "percepcion": 0},
        "prob_sortilegios": 0,
        "grados_idiomas_adicionales": 2,
        "puntos_historial": 2,
    },
    "Uruk-hai": {
        "mm": {"sin_armadura": 1, "cuero": 1, "cuero_endurecido": 3, "cota_de_malla": 3},
        "armas": {"de_filo": 4, "contundentes": 1, "a_dos_manos": 1, "arrojadizas": 1, "proyectiles": 1, "armas_de_asta": 1},
        "generales": {"trepar": 1, "montar": 1, "nadar": 0},
        "subterfugio": {"emboscar": 1, "acechar_esconderse": 0, "abrir_cerraduras": 0, "desactivar_trampas": 0},
        "magicas": {"leer_runas": 0, "usar_objetos": 0},
        "otras": {"desarrollo_fisico": 3, "percepcion": 1},
        "prob_sortilegios": 0,
        "grados_idiomas_adicionales": 2,
        "puntos_historial": 2,
    },
    "Medio orcos": {
        "mm": {"sin_armadura": 1, "cuero": 1, "cuero_endurecido": 3, "cota_de_malla": 1},
        "armas": {"de_filo": 0, "contundentes": 3, "a_dos_manos": 0, "arrojadizas": 1, "proyectiles": 1, "armas_de_asta": 0},
        "generales": {"trepar": 1, "montar": 0, "nadar": 0},
        "subterfugio": {"emboscar": 1, "acechar_esconderse": 0, "abrir_cerraduras": 0, "desactivar_trampas": 0},
        "magicas": {"leer_runas": 0, "usar_objetos": 0},
        "otras": {"desarrollo_fisico": 2, "percepcion": 0},
        "prob_sortilegios": 0,
        "grados_idiomas_adicionales": 2,
        "puntos_historial": 3,
    },
    "Trolls": {
        "mm": {"sin_armadura": 1, "cuero": 0, "cuero_endurecido": 0, "cota_de_malla": 0},
        "armas": {"de_filo": 0, "contundentes": 0, "a_dos_manos": 3, "arrojadizas": 1, "proyectiles": 0, "armas_de_asta": 0},
        "generales": {"trepar": 1, "montar": 0, "nadar": 0},
        "subterfugio": {"emboscar": 0, "acechar_esconderse": 0, "abrir_cerraduras": 0, "desactivar_trampas": 0},
        "magicas": {"leer_runas": 0, "usar_objetos": 0},
        "otras": {"desarrollo_fisico": 5, "percepcion": 0},
        "prob_sortilegios": 0,
        "grados_idiomas_adicionales": 2,
        "puntos_historial": 1,
    },
    "Olog-hai": {
        "mm": {"sin_armadura": 1, "cuero": 0, "cuero_endurecido": 0, "cota_de_malla": 0},
        "armas": {"de_filo": 0, "contundentes": 0, "a_dos_manos": 5, "arrojadizas": 2, "proyectiles": 0, "armas_de_asta": 0},
        "generales": {"trepar": 1, "montar": 0, "nadar": 0},
        "subterfugio": {"emboscar": 0, "acechar_esconderse": 0, "abrir_cerraduras": 0, "desactivar_trampas": 0},
        "magicas": {"leer_runas": 0, "usar_objetos": 0},
        "otras": {"desarrollo_fisico": 5, "percepcion": 1},
        "prob_sortilegios": 0,
        "grados_idiomas_adicionales": 2,
        "puntos_historial": 1,
    },
    "Medio trolls": {
        "mm": {"sin_armadura": 1, "cuero": 1, "cuero_endurecido": 2, "cota_de_malla": 3},
        "armas": {"de_filo": 0, "contundentes": 0, "a_dos_manos": 4, "arrojadizas": 2, "proyectiles": 0, "armas_de_asta": 0},
        "generales": {"trepar": 1, "montar": 0, "nadar": 0},
        "subterfugio": {"emboscar": 0, "acechar_esconderse": 0, "abrir_cerraduras": 0, "desactivar_trampas": 0},
        "magicas": {"leer_runas": 0, "usar_objetos": 0},
        "otras": {"desarrollo_fisico": 4, "percepcion": 0},
        "prob_sortilegios": 0,
        "grados_idiomas_adicionales": 2,
        "puntos_historial": 2,
    },
}

# Aliases en singular y formas alternativas para TABLA_CGT5:
TABLA_CGT5["Elfo Noldor"] = TABLA_CGT5["Elfos Noldor"]
TABLA_CGT5["Elfo Sindar"] = TABLA_CGT5["Elfos Sindar"]
TABLA_CGT5["Elfo Silvano"] = TABLA_CGT5["Elfos Silvanos"]
TABLA_CGT5["Elfo silvano"] = TABLA_CGT5["Elfos Silvanos"]
TABLA_CGT5["Medio elfo"] = TABLA_CGT5["Medio elfos"]
TABLA_CGT5["Enano"] = TABLA_CGT5["Enanos"]
TABLA_CGT5["Hobbit"] = TABLA_CGT5["Hobbits"]
TABLA_CGT5["Wose"] = TABLA_CGT5["Woses"]
TABLA_CGT5["Orco"] = TABLA_CGT5["Orcos"]
TABLA_CGT5["Medio orco"] = TABLA_CGT5["Medio orcos"]
TABLA_CGT5["Troll"] = TABLA_CGT5["Trolls"]
TABLA_CGT5["Medio troll"] = TABLA_CGT5["Medio trolls"]
TABLA_CGT5["Dúnadan"] = TABLA_CGT5["Dúnedain"]
TABLA_CGT5["Númenóreanos Negros"] = TABLA_CGT5["Núm. Negros"]
TABLA_CGT5["Númenóreano Negro"] = TABLA_CGT5["Núm. Negros"]
TABLA_CGT5["Hombres de los bosques"] = TABLA_CGT5["H. de los bosques"]
TABLA_CGT5["Hombre de los bosques"] = TABLA_CGT5["H. de los bosques"]
TABLA_CGT5["Rohîr"] = TABLA_CGT5["Rohirrim"]
TABLA_CGT5["Beórnida"] = TABLA_CGT5["Beórnidas"]
TABLA_CGT5["Dorwinadan"] = TABLA_CGT5["Dorwinrim"]
TABLA_CGT5["Lossadan"] = TABLA_CGT5["Lossoth"]
TABLA_CGT5["Dunlendino"] = TABLA_CGT5["Dunlendinos"]
TABLA_CGT5["Hombre del Este"] = TABLA_CGT5["Hombres del Este"]
TABLA_CGT5["Haradan"] = TABLA_CGT5["Haradrim"]
TABLA_CGT5["Corsario"] = TABLA_CGT5["Corsarios"]
TABLA_CGT5["Variag"] = TABLA_CGT5["Variags"]
TABLA_CGT5["Campesino"] = TABLA_CGT5["Campesinos"]
TABLA_CGT5["Burgués"] = TABLA_CGT5["Burgueses"]
TABLA_CGT5["Humano"] = TABLA_CGT5["Campesinos"]
TABLA_CGT5["Humanos"] = TABLA_CGT5["Campesinos"]


# ==============================================================================
# ST-1: IDIOMAS DE LA TIERRA MEDIA (Pág. 31)
# ==============================================================================
TABLA_ST1 = {
    "Adunaico": {
        "nombre": "Adunaico",
        "descripcion": "Lengua nativa de los Númenóreanos.",
        "hablantes": [
            {"raza": "corsarios", "grado": 5, "materna": True},
            {"raza": "dúnedain", "grado": 4, "materna": False},
            {"raza": "elfos Noldor", "grado": 3, "materna": False},
            {"raza": "númenóreanos negros", "grado": 5, "materna": True},
        ],
    },
    "Apysaico": {
        "nombre": "Apysaico",
        "descripcion": "Idioma del sur de Harad.",
        "hablantes": [
            {"raza": "haradrim del norte", "grado": 4, "materna": False},
            {"raza": "haradrim del sur", "grado": 5, "materna": True},
        ],
    },
    "Atliduk": {
        "nombre": "Atliduk",
        "descripcion": "Lengua de los Beórnidas.",
        "hablantes": [
            {"raza": "beórnidas", "grado": 5, "materna": True},
        ],
    },
    "Lengua negra (Morbeth)": {
        "nombre": "Lengua negra (Morbeth)",
        "descripcion": "Lengua creada por Sauron en Mordor.",
        "hablantes": [
            {"raza": "medio orcos", "grado": 2, "materna": False},
            {"raza": "medio trolls", "grado": 5, "materna": True},
            {"raza": "olog-hai", "grado": 5, "materna": True},
            {"raza": "uruk-hai", "grado": 5, "materna": True},
        ],
    },
    "Dunael": {
        "nombre": "Dunael",
        "descripcion": "Lengua de los Dunlendinos y pueblos de las colinas.",
        "hablantes": [
            {"raza": "dunlendinos", "grado": 5, "materna": True},
            {"raza": "rohirrim", "grado": 1, "materna": False},
            {"raza": "woses", "grado": 2, "materna": False},
        ],
    },
    "Haradaico": {
        "nombre": "Haradaico",
        "descripcion": "Idioma común de las tierras de Harad.",
        "hablantes": [
            {"raza": "corsarios", "grado": 4, "materna": False},
            {"raza": "haradrim del norte", "grado": 5, "materna": True},
            {"raza": "haradrim del sur", "grado": 3, "materna": False},
            {"raza": "númenóreanos negros", "grado": 5, "materna": True},
            {"raza": "variags", "grado": 3, "materna": False},
        ],
    },
    "Khuzdul (enano)": {
        "nombre": "Khuzdul (enano)",
        "descripcion": "Lengua secreta dada a los Enanos por Aulë.",
        "hablantes": [
            {"raza": "enanos", "grado": 5, "materna": True},
            {"raza": "umli", "grado": 1, "materna": False},
        ],
    },
    "Kuduk": {
        "nombre": "Kuduk",
        "descripcion": "La sutil variante del Oestron de los hobbits.",
        "hablantes": [
            {"raza": "hobbits", "grado": 5, "materna": True},
        ],
    },
    "Labba": {
        "nombre": "Labba",
        "descripcion": "Lengua de los Lossoth (hombres de las nieves de Forochel).",
        "hablantes": [
            {"raza": "lossoth", "grado": 5, "materna": True},
            {"raza": "umli", "grado": 2, "materna": False},
        ],
    },
    "Logathig": {
        "nombre": "Logathig",
        "descripcion": "Lengua de los pueblos orientales y Dorwinrim.",
        "hablantes": [
            {"raza": "dorwinrim", "grado": 5, "materna": True},
            {"raza": "hombres del este", "grado": 5, "materna": True},
        ],
    },
    "Nahaiduk": {
        "nombre": "Nahaiduk",
        "descripcion": "Lengua de los Hombres del Bosque.",
        "hablantes": [
            {"raza": "beórnidas", "grado": 5, "materna": True},
            {"raza": "hombres del bosque", "grado": 5, "materna": True},
        ],
    },
    "Orco": {
        "nombre": "Orco",
        "descripcion": "Dialectos orcos degradados.",
        "hablantes": [
            {"raza": "medio orcos", "grado": 3, "materna": False},
            {"raza": "orcos", "grado": 5, "materna": True},
            {"raza": "uruk-hai", "grado": 4, "materna": False},
        ],
    },
    "Oestron (lengua común)": {
        "nombre": "Oestron (lengua común)",
        "descripcion": "La lengua franca más extendida en la Tierra Media.",
        "hablantes": [
            {"raza": "beórnidas", "grado": 5, "materna": False},
            {"raza": "burgueses", "grado": 5, "materna": True},
            {"raza": "campesinos", "grado": 5, "materna": True},
            {"raza": "corsarios", "grado": 5, "materna": False},
            {"raza": "dorwinrim", "grado": 5, "materna": False},
            {"raza": "dúnedain", "grado": 5, "materna": True},
            {"raza": "dunlendinos", "grado": 4, "materna": False},
            {"raza": "elfos noldor", "grado": 5, "materna": False},
            {"raza": "elfos silvanos", "grado": 4, "materna": False},
            {"raza": "elfos sindar", "grado": 5, "materna": False},
            {"raza": "enanos", "grado": 5, "materna": False},
            {"raza": "haradrim del norte", "grado": 5, "materna": False},
            {"raza": "haradrim del sur", "grado": 3, "materna": False},
            {"raza": "hobbits", "grado": 5, "materna": False},
            {"raza": "hombres del bosque", "grado": 2, "materna": False},
            {"raza": "hombres del Este", "grado": 2, "materna": False},
            {"raza": "lossoth", "grado": 2, "materna": False},
            {"raza": "medio elfos", "grado": 5, "materna": True},
            {"raza": "medio orcos", "grado": 5, "materna": True},
            {"raza": "medio trolls", "grado": 3, "materna": False},
            {"raza": "númenóreanos negros", "grado": 5, "materna": False},
            {"raza": "olog-hai", "grado": 3, "materna": False},
            {"raza": "orcos", "grado": 3, "materna": False},
            {"raza": "rohirrim", "grado": 5, "materna": False},
            {"raza": "trolls", "grado": 4, "materna": False},
            {"raza": "umli", "grado": 2, "materna": False},
            {"raza": "uruk-hai", "grado": 4, "materna": False},
            {"raza": "variags", "grado": 2, "materna": False},
            {"raza": "woses", "grado": 2, "materna": False},
        ],
    },
    "Pukael": {
        "nombre": "Pukael",
        "descripcion": "Lengua de los Woses (Hombres Salvajes o Drúedain).",
        "hablantes": [
            {"raza": "woses", "grado": 5, "materna": True},
        ],
    },
    "Quenya": {
        "nombre": "Quenya",
        "descripcion": "El alto élfico, lengua de los Sabios y de Valinor.",
        "hablantes": [
            {"raza": "dúnedain", "grado": 1, "materna": False},
            {"raza": "elfos noldor", "grado": 5, "materna": True},
            {"raza": "elfos silvanos", "grado": 2, "materna": False},
            {"raza": "elfos sindar", "grado": 3, "materna": False},
            {"raza": "medio elfos", "grado": 3, "materna": False},
        ],
    },
    "Rohírrico": {
        "nombre": "Rohírrico",
        "descripcion": "Lengua de los jinetes de Rohan.",
        "hablantes": [
            {"raza": "rohirrim", "grado": 5, "materna": True},
        ],
    },
    "Sindarin": {
        "nombre": "Sindarin",
        "descripcion": "El élfico gris, lengua élfica cotidiana de la Tierra Media.",
        "hablantes": [
            {"raza": "dúnedain", "grado": 4, "materna": False},
            {"raza": "elfos noldor", "grado": 5, "materna": False},
            {"raza": "elfos silvanos", "grado": 5, "materna": False},
            {"raza": "elfos sindar", "grado": 5, "materna": True},
            {"raza": "enanos", "grado": 3, "materna": False},
            {"raza": "hombres del bosque", "grado": 2, "materna": False},
            {"raza": "lossoth", "grado": 2, "materna": False},
            {"raza": "medio elfos", "grado": 5, "materna": True},
        ],
    },
    "Silvano (Beththeur)": {
        "nombre": "Silvano (Beththeur)",
        "descripcion": "Lengua de los Elfos de los Bosques.",
        "hablantes": [
            {"raza": "elfos silvanos", "grado": 5, "materna": True},
            {"raza": "elfos sindar", "grado": 4, "materna": False},
        ],
    },
    "Umítico": {
        "nombre": "Umítico",
        "descripcion": "Lengua propia de los Umli.",
        "hablantes": [
            {"raza": "umli", "grado": 5, "materna": True},
        ],
    },
    "Varadja": {
        "nombre": "Varadja",
        "descripcion": "Lengua de los Variags de Khand.",
        "hablantes": [
            {"raza": "variags", "grado": 5, "materna": True},
        ],
    },
    "Waildyth (señas de la Naturaleza)": {
        "nombre": "Waildyth (señas de la Naturaleza)",
        "descripcion": "Lenguaje silencioso y señas naturales de los Beórnidas.",
        "hablantes": [
            {"raza": "beórnidas", "grado": 5, "materna": True},
        ],
    },
}


# ==============================================================================
# HOJA OFICIAL RS-1: ESTRUCTURA COMPLETA (Pág. 196)
# ==============================================================================
ARMADURAS = [
    "Sin armadura",
    "Cuero",
    "Cuero endurecido",
    "Cota de malla",
    "Coraza",
]

LISTAS_SORTILEGIOS = [
    # 7.11 L. abiertas de sortilegios de la Esencia (Pág. 67)
    "Enaltecimiento físico",
    "Mano de la Esencia",
    "Ilusiones",
    "Vías de apertura",
    "Vías de los sortilegios",
    "Vías de la Esencia",
    "Dominio espiritual",
    "Percepciones de la Esencia",
    # 7.12 L. de sortilegios para Magos (Pág. 71)
    "Ley de la tierra",
    "Ley del hielo",
    "Ley de la luz",
    "Ley del fuego",
    "Puente sublime",
    "Ley del agua",
    "Cambios vitales",
    "Ley del viento",
    # 7.13 L. de sortilegios para Bardos (Pág. 75)
    "Canciones de control",
    "Conocimiento de los objetos",
    "Sabiduría",
    "Control del sonido",
    # 7.14 L. de sortilegios para Montaraces (Pág. 77)
    "Dominio de las sendas",
    "Vías de movimiento",
    "Maneras de la naturaleza",
    "Vías de la naturaleza",
    # 7.15 L. abiertas de sortilegios de Canalización (Pág. 79)
    "Maestría en la detección",
    "Vías de la luz y del sonido",
    "Serenar espíritus",
    "Vías de la superficie",
    "Protecciones",
    "Defensa de sortilegios",
    "Movimiento de la naturaleza",
    "Conocimiento de la naturaleza",
    # 7.16 L. de sortilegios para Animistas (Pág. 82)
    "Dominio de las plantas",
    "Canalización directa",
    "Dominio de los animales",
    "Vías de los músculos y huesos",
    "Vías de la sangre",
    "Vías de los órganos",
    "Purificaciones",
    "Creaciones",
]

HABILIDADES_RS1 = [
    {
        "categoria": "MOVIMIENTO Y MANIOBRA",
        "items": [
            {"id": "sin_armadura", "nombre": "Sin armadura", "abr": "AGI", "carac": "agilidad", "max5": 2, "max2": 0, "sufijo": "MM", "esp1Fijo": 0, "nota": "máximo 2 rangos", "rangoMaximo": 2, "admiteGrados": True},
            {"id": "cuero", "nombre": "Cuero", "abr": "AGI", "carac": "agilidad", "max5": 3, "max2": 0, "sufijo": "MM", "esp1Fijo": -15, "nota": "máximo 3 rangos", "rangoMaximo": 3, "admiteGrados": True},
            {"id": "cuero_endurecido", "nombre": "Cuero endurecido", "abr": "AGI", "carac": "agilidad", "max5": 5, "max2": 0, "sufijo": "MM", "esp1Fijo": -30, "nota": "máximo 5 rangos", "rangoMaximo": 5, "admiteGrados": True},
            {"id": "cota_de_malla", "nombre": "Cota de malla", "abr": "FUE", "carac": "fuerza", "max5": 7, "max2": 0, "sufijo": "MM", "esp1Fijo": -45, "nota": "máximo 7 rangos", "rangoMaximo": 7, "admiteGrados": True},
            {"id": "coraza", "nombre": "Coraza", "abr": "FUE", "carac": "fuerza", "max5": 9, "max2": 0, "sufijo": "MM", "esp1Fijo": -60, "nota": "máximo 9 rangos", "rangoMaximo": 9, "admiteGrados": True},
        ],
    },
    {
        "categoria": "HABILIDADES CON ARMAS (Bonificaciones ofensivas)",
        "items": [
            {"id": "de_filo", "nombre": "De filo", "abr": "FUE", "carac": "fuerza", "max5": 10, "max2": 5, "sufijo": "BO", "esp1Fijo": None, "admiteGrados": True},
            {"id": "contundentes", "nombre": "Contundentes", "abr": "FUE", "carac": "fuerza", "max5": 10, "max2": 5, "sufijo": "BO", "esp1Fijo": None, "admiteGrados": True},
            {"id": "a_dos_manos", "nombre": "A 2 manos", "abr": "FUE", "carac": "fuerza", "max5": 10, "max2": 5, "sufijo": "BO", "esp1Fijo": None, "admiteGrados": True},
            {"id": "arrojadizas", "nombre": "Arrojadizas", "abr": "AGI", "carac": "agilidad", "max5": 10, "max2": 5, "sufijo": "BO", "esp1Fijo": None, "admiteGrados": True},
            {"id": "proyectiles", "nombre": "Proyectiles", "abr": "AGI", "carac": "agilidad", "max5": 10, "max2": 5, "sufijo": "BO", "esp1Fijo": None, "admiteGrados": True},
            {"id": "armas_de_asta", "nombre": "Armas de asta", "abr": "FUE", "carac": "fuerza", "max5": 10, "max2": 5, "sufijo": "BO", "esp1Fijo": None, "admiteGrados": True},
        ],
    },
    {
        "categoria": "HABILIDADES GENERALES",
        "items": [
            {"id": "trepar", "nombre": "Trepar", "abr": "AGI", "carac": "agilidad", "max5": 10, "max2": 5, "sufijo": "MM", "esp1Fijo": None, "admiteGrados": True},
            {"id": "montar", "nombre": "Montar", "abr": "I", "carac": "intuicion", "max5": 10, "max2": 5, "sufijo": "MM", "esp1Fijo": None, "admiteGrados": True},
            {"id": "nadar", "nombre": "Nadar", "abr": "AGI", "carac": "agilidad", "max5": 10, "max2": 5, "sufijo": "MM", "esp1Fijo": None, "admiteGrados": True},
            {"id": "rastrear", "nombre": "Rastrear", "abr": "INT", "carac": "inteligencia", "max5": 10, "max2": 5, "sufijo": "ME", "esp1Fijo": None, "admiteGrados": True},
        ],
    },
    {
        "categoria": "HABILIDADES DE SUBTERFUGIO",
        "items": [
            {"id": "emboscar", "nombre": "Emboscar", "abr": "-", "carac": None, "max5": 10, "max2": 5, "sufijo": "PE", "esp1Fijo": None, "admiteGrados": True},
            {"id": "acechar_esconderse", "nombre": "Acechar/esconderse", "abr": "PRE", "carac": "presencia", "max5": 10, "max2": 5, "sufijo": "PE", "esp1Fijo": None, "admiteGrados": True},
            {"id": "abrir_cerraduras", "nombre": "Abrir cerraduras", "abr": "INT", "carac": "inteligencia", "max5": 10, "max2": 5, "sufijo": "ME", "esp1Fijo": None, "admiteGrados": True},
            {"id": "desactivar_trampas", "nombre": "Desactivar trampas", "abr": "I", "carac": "intuicion", "max5": 10, "max2": 5, "sufijo": "ME", "esp1Fijo": None, "admiteGrados": True},
        ],
    },
    {
        "categoria": "HABILIDADES MAGICAS",
        "items": [
            {"id": "leer_runas", "nombre": "Leer Runas", "abr": "INT", "carac": "inteligencia", "max5": 10, "max2": 5, "sufijo": "ME", "esp1Fijo": None, "admiteGrados": True},
            {"id": "usar_objetos", "nombre": "Usar objetos", "abr": "I", "carac": "intuicion", "max5": 10, "max2": 5, "sufijo": "ME", "esp1Fijo": None, "admiteGrados": True},
            {"id": "sortilegios_dirigidos", "nombre": "Sortilegios dirigidos", "abr": "AGI", "carac": "agilidad", "max5": 10, "max2": 5, "sufijo": "BO", "esp1Fijo": None, "admiteGrados": True},
        ],
    },
    {
        "categoria": "OTRAS HABILIDADES Y BONIFICACIONES",
        "items": [
            {"id": "percepcion", "nombre": "Percepción", "abr": "I", "carac": "intuicion", "max5": 10, "max2": 5, "sufijo": "ME", "esp1Fijo": None, "admiteGrados": True},
            {"id": "desarrollo_fisico", "nombre": "Desarrollo físico", "abr": "CON", "carac": "constitucion", "max5": 10, "max2": 5, "sufijo": "PE", "esp1Fijo": 5, "admiteGrados": True},
            {"id": "sortilegios_base", "nombre": "Sortilegios de base", "abr": "xxxx", "carac": None, "max5": 0, "max2": 0, "sufijo": "BO", "esp1Fijo": None, "marcaEspecial": "xx", "admiteGrados": False},
            {"id": "liderazgo_influencia", "nombre": "Liderazgo e influencia", "abr": "PRE", "carac": "presencia", "max5": 0, "max2": 0, "sufijo": "ME", "esp1Fijo": None, "marcaEspecial": "xx", "admiteGrados": False},
            {"id": "bonificacion_defensiva", "nombre": "Bonificación defensiva", "abr": "AGI", "carac": "agilidad", "max5": 0, "max2": 0, "sufijo": "BD", "esp1Fijo": None, "marcaEspecial": "xx", "admiteGrados": False},
            {"id": "tr_esencia", "nombre": "TR Esencia", "abr": "INT", "carac": "inteligencia", "max5": 0, "max2": 0, "sufijo": "TR", "esp1Fijo": None, "marcaEspecial": "xx", "admiteGrados": False},
            {"id": "tr_canalizacion", "nombre": "TR Canalización", "abr": "I", "carac": "intuicion", "max5": 0, "max2": 0, "sufijo": "TR", "esp1Fijo": None, "marcaEspecial": "xx", "admiteGrados": False},
            {"id": "tr_venenos", "nombre": "TR Venenos", "abr": "CON", "carac": "constitucion", "max5": 0, "max2": 0, "sufijo": "TR", "esp1Fijo": None, "marcaEspecial": "xx", "admiteGrados": False},
            {"id": "tr_enfermedad", "nombre": "TR Enfermedad", "abr": "CON", "carac": "constitucion", "max5": 0, "max2": 0, "sufijo": "TR", "esp1Fijo": None, "marcaEspecial": "xx", "admiteGrados": False},
        ],
    },
]

# Estructura canónica y oficial de la hoja RS-1 (pág. 196)
HOJA_RS1_ESTRUCTURA = {
    "codigo": "RS-1",
    "titulo": "HOJA DE PERSONAJE",
    "pagina_manual": 196,
    "secciones": [
        {
            "id": "datos_generales",
            "titulo": "DATOS DEL PERSONAJE",
            "campos": [
                "nombre", "profesion", "nivel", "experiencia", "raza",
                "apariencia", "edad", "altura", "peso", "ojos", "cabello", "rasgos_especiales"
            ],
        },
        {
            "id": "caracteristicas",
            "titulo": "CARACTERÍSTICAS",
            "columnas": ["Característica", "Abreviatura", "Tirada / Valor", "Bono Normal", "Mod. Raza", "Total"],
            "filas": [
                {"carac": "Fuerza", "abr": "FUE", "id": "fuerza"},
                {"carac": "Agilidad", "abr": "AGI", "id": "agilidad"},
                {"carac": "Constitución", "abr": "CON", "id": "constitucion"},
                {"carac": "Inteligencia", "abr": "INT", "id": "inteligencia"},
                {"carac": "Intuición", "abr": "I", "id": "intuicion"},
                {"carac": "Presencia", "abr": "PRE", "id": "presencia"},
                {"carac": "Apariencia", "abr": "APA", "id": "apariencia"},
            ],
        },
        {
            "id": "habilidades",
            "titulo": "HABILIDADES",
            "columnas": ["Habilidad", "Grados", "Bono Grado", "Bono Carac.", "Especial 1", "Especial 2", "Total"],
            "categorias": HABILIDADES_RS1,
        },
        {
            "id": "magia",
            "titulo": "SORTILEGIOS Y PUNTOS DE PODER",
            "campos": ["dominio", "puntos_poder_nivel", "total_puntos_poder", "listas_sortilegios"],
        },
        {
            "id": "vitales",
            "titulo": "PUNTOS DE GOLPE Y FATIGA",
            "campos": ["puntos_vida_max", "heridas_actuales", "puntos_fatiga"],
        },
        {
            "id": "idiomas",
            "titulo": "IDIOMAS",
            "columnas": ["Idioma", "Grado"],
            "max_idiomas": 10,
        },
        {
            "id": "equipo_carga",
            "titulo": "EQUIPO Y CARGA",
            "campos": ["armadura", "casco", "escudo", "peso_total_equipo", "penalizacion_carga", "dinero"],
        },
        {
            "id": "historial",
            "titulo": "HISTORIAL Y ANTECEDENTES",
            "campos": ["capacidades_especiales", "objetos_especiales", "historia_personal"],
        },
    ],
}


# ==============================================================================
# CGT-3: TABLA DE RAZAS (Pág. 30)
# ==============================================================================
TABLA_CGT3 = {
    "primera_tirada": [
        {"min": 1, "max": 3, "rango": "01-03", "raza": "Hobbit", "es_humano": False},
        {"min": 4, "max": 8, "rango": "04-08", "raza": "Umli", "pj_no_comun": "Medio orco", "es_humano": False},
        {"min": 9, "max": 21, "rango": "09-21", "raza": "Enano", "es_humano": False},
        {"min": 22, "max": 25, "rango": "22-25", "raza": "Wose", "pj_no_comun": "Troll", "es_humano": False},
        {"min": 26, "max": 75, "rango": "26-75", "raza": "Humano", "pj_no_comun": "Orco", "es_humano": True},
        {"min": 76, "max": 78, "rango": "76-78", "raza": "Medio elfo", "pj_no_comun": "Medio troll", "es_humano": False},
        {"min": 79, "max": 91, "rango": "79-91", "raza": "Elfo silvano", "pj_no_comun": "Uruk-hai", "es_humano": False},
        {"min": 92, "max": 97, "rango": "92-97", "raza": "Elfo Sindar", "es_humano": False},
        {"min": 98, "max": 100, "rango": "98-00", "raza": "Elfo Noldor", "pj_no_comun": "Olog-hai", "es_humano": False},
    ],
    "segunda_tirada_humanos": [
        {"min": 1, "max": 5, "rango": "01-05", "cultura": "Dúnedain", "singular": "Dúnadan"},
        {"min": 6, "max": 10, "rango": "06-10", "cultura": "Rohirrim", "singular": "Rohîr"},
        {"min": 11, "max": 15, "rango": "11-15", "cultura": "Beórnidas", "singular": "Beórnida"},
        {"min": 16, "max": 20, "rango": "16-20", "cultura": "H. de los bosques", "singular": "Hombre de los bosques"},
        {"min": 21, "max": 25, "rango": "21-25", "cultura": "Dorwinrim", "singular": "Dorwinadan"},
        {"min": 26, "max": 30, "rango": "26-30", "cultura": "Lossoth", "singular": "Lossadan"},
        {"min": 31, "max": 54, "rango": "31-54", "cultura": "Campesinos", "singular": "Campesino"},
        {"min": 55, "max": 78, "rango": "55-78", "cultura": "Burgueses", "singular": "Burgués"},
        {"min": 79, "max": 83, "rango": "79-83", "cultura": "Dunlendinos", "singular": "Dunlendino"},
        {"min": 84, "max": 86, "rango": "84-86", "cultura": "Hombres del Este", "singular": "Hombre del Este"},
        {"min": 87, "max": 89, "rango": "87-89", "cultura": "Haradrim", "singular": "Haradan"},
        {"min": 90, "max": 92, "rango": "90-92", "cultura": "Corsarios", "singular": "Corsario"},
        {"min": 93, "max": 95, "rango": "93-95", "cultura": "Variags", "singular": "Variag"},
        {"min": 96, "max": 100, "rango": "96-00", "cultura": "Núm. Negros", "singular": "Númenóreano Negro"},
    ],
}

def resolver_tirada_raza_cgt3(tirada1: int, tirada2: Optional[int] = None) -> dict:
    """Resuelve la raza o cultura usando la tabla CGT-3 (pág. 30)."""
    raza_entry = None
    for r in TABLA_CGT3["primera_tirada"]:
        if r["min"] <= tirada1 <= r["max"]:
            raza_entry = r
            break
    if not raza_entry:
        raza_entry = TABLA_CGT3["primera_tirada"][4]  # Humano por defecto

    if raza_entry["es_humano"] and tirada2 is not None:
        cultura_entry = None
        for c in TABLA_CGT3["segunda_tirada_humanos"]:
            if c["min"] <= tirada2 <= c["max"]:
                cultura_entry = c
                break
        if not cultura_entry:
            cultura_entry = TABLA_CGT3["segunda_tirada_humanos"][6]  # Campesino
        return {
            "raza_base": "Humano",
            "raza": cultura_entry["cultura"],
            "singular": cultura_entry["singular"],
            "tirada1": tirada1,
            "tirada2": tirada2,
            "es_humano": True,
        }

    return {
        "raza_base": raza_entry["raza"],
        "raza": raza_entry["raza"],
        "singular": raza_entry["raza"],
        "tirada1": tirada1,
        "tirada2": None,
        "es_humano": False,
    }


# ==============================================================================
# CGT-1: TABLA DE GRADOS DE IDIOMAS (Pág. 31)
# ==============================================================================
TABLA_CGT1 = {
    1: {
        "grado": 1,
        "titulo": "Comunicación verbal básica",
        "descripcion": "Permite comunicación verbal básica mediante frases sencillas (por ejemplo: ¿bueno para comer? ¿Peligro? ¿Cuánto vale? ¿dónde está el baño?, etc.). Ni leer ni escribir.",
        "hablar": "Básico",
        "leer": "No",
        "escribir": "No",
    },
    2: {
        "grado": 2,
        "titulo": "Temas sencillos y lectura general",
        "descripcion": "Permite hablar sobre temas sencillos mediante construcciones sencillas si ambos interlocutores hablan despacio y con cuidado. Permite leer frases sencillas, captando el significado general pero sin detalles. No escribir.",
        "hablar": "Sencillo (despacio)",
        "leer": "Frases sencillas",
        "escribir": "No",
    },
    3: {
        "grado": 3,
        "titulo": "Fluidez verbal con acento / Lectura y escritura simple",
        "descripcion": "Permite hablar con la fluidez de alguien para quien ésta sea la lengua materna, pero sin las cualidades tonales (es decir, se habla con acento extranjero). Permite leer y escribir moderadamente textos simples (hasta quinto nivel).",
        "hablar": "Fluido con acento",
        "leer": "Textos simples",
        "escribir": "Textos simples",
    },
    4: {
        "grado": 4,
        "titulo": "Hombre de letras medio",
        "descripcion": "Se habla como en grado 3 y la capacidad de leer y escribir es la de un hombre de letras medio (es decir de hasta noveno nivel).",
        "hablar": "Fluido con acento",
        "leer": "Avanzado",
        "escribir": "Avanzado",
    },
    5: {
        "grado": 5,
        "titulo": "Dominio nativo absoluto",
        "descripcion": "Permite una absoluta fluidez, sin acento extranjero, y leer y escribir también al completo.",
        "hablar": "Nativo absoluto",
        "leer": "Completo",
        "escribir": "Completo",
    },
}


# ==============================================================================
# HABILIDADES SECUNDARIAS OFICIALES (Sección 2.33, Pág. 18)
# ==============================================================================
HABILIDADES_SECUNDARIAS = [
    {"id": "acrobacia", "nombre": "Acrobacia", "carac": "agilidad", "abr": "AGI", "sufijo": "MM", "desc": "Ayuda a reducir el efecto de las caídas y realizar acrobacias."},
    {"id": "actuar", "nombre": "Actuar", "carac": "presencia", "abr": "PRE", "sufijo": "PE", "desc": "Representar otras identidades, suplantar a otras personas, etc."},
    {"id": "baile", "nombre": "Baile", "carac": "inteligencia", "abr": "INT", "sufijo": "ME", "desc": "Reproducir un baile que se vea, incluyendo rituales mágicos."},
    {"id": "climatologia", "nombre": "Climatología", "carac": "intuicion", "abr": "I", "sufijo": "ME", "desc": "Determinar el clima del lugar durante las siguientes 24 horas."},
    {"id": "cocinar", "nombre": "Cocinar", "carac": "intuicion", "abr": "I", "sufijo": "ME", "desc": "Detectar comida en mal estado, preparar y neutralizar hierbas peligrosas."},
    {"id": "conocimiento_cuevas", "nombre": "Conocimiento de las cuevas", "carac": "inteligencia", "abr": "INT", "sufijo": "ME", "desc": "Determinar curso natural y disposición de cavernas y movimientos limitados."},
    {"id": "conocimiento_cielos", "nombre": "Conocimiento de los cielos", "carac": "intuicion", "abr": "I", "sufijo": "ME", "desc": "Determinar fechas, direcciones y lugares observando las estrellas (navegación)."},
    {"id": "construir_trampas", "nombre": "Construir trampas", "carac": "inteligencia", "abr": "INT", "sufijo": "ME", "desc": "Construir trampas a partir de lo disponible; resta a la percepción ajena para descubrirlas."},
    {"id": "contorsionismo", "nombre": "Contorsionismo", "carac": "agilidad", "abr": "AGI", "sufijo": "MM", "desc": "Pasar por pequeñas aberturas, absorber impactos traumáticos o escapar ataduras."},
    {"id": "cordeleria", "nombre": "Cordelería", "carac": "inteligencia", "abr": "INT", "sufijo": "ME", "desc": "Reconocer nudos, trenzar o empalmar cuerdas o realizar maniobras colgado."},
    {"id": "dar_volteretas", "nombre": "Dar volteretas", "carac": "agilidad", "abr": "AGI", "sufijo": "MM", "desc": "Caídas horizontales, rodar sobre uno mismo o girar sobre objetos."},
    {"id": "esquiar", "nombre": "Esquiar", "carac": "agilidad", "abr": "AGI", "sufijo": "MM", "desc": "Maniobras de esquí o de deslizamiento sobre nieve y hielo."},
    {"id": "forrajear", "nombre": "Forrajear", "carac": "intuicion", "abr": "I", "sufijo": "ME", "desc": "Encontrar agua potable, plantas comestibles o hierbas medicinales."},
    {"id": "hacer_flechas", "nombre": "Hacer flechas", "carac": "agilidad", "abr": "AGI", "sufijo": "ME", "desc": "Hacer flechas de madera, metal, papel y plumas disponibles."},
    {"id": "herreria", "nombre": "Herrería", "carac": "fuerza", "abr": "FUE", "sufijo": "ME", "desc": "Trabajar con metales creando o reparando armas y armaduras."},
    {"id": "jugar", "nombre": "Jugar", "carac": "intuicion", "abr": "I", "sufijo": "ME", "desc": "Practicar juegos que tengan elemento de suerte o azar."},
    {"id": "mana", "nombre": "Maña", "carac": "presencia", "abr": "PRE", "sufijo": "PE", "desc": "Maniobras con las manos, robar bolsillos, trucos visuales y prestidigitación."},
    {"id": "meditacion", "nombre": "Meditación", "carac": "presencia", "abr": "PRE", "sufijo": "ME", "desc": "Entrar, salir y aprovechar trances meditativos y serenidad."},
    {"id": "musica", "nombre": "Música", "carac": "agilidad", "abr": "AGI", "sufijo": "ME", "desc": "Tocar un instrumento y usar escritura musical."},
    {"id": "navegar", "nombre": "Navegar", "carac": "intuicion", "abr": "I", "sufijo": "ME", "desc": "Maniobras de navegación y conocimiento de las aguas y corrientes."},
    {"id": "oratoria", "nombre": "Oratoria", "carac": "presencia", "abr": "PRE", "sufijo": "ME", "desc": "Impresionar, distraer o manipular individuos o grupos."},
    {"id": "pastoreo", "nombre": "Pastoreo", "carac": "presencia", "abr": "PRE", "sufijo": "ME", "desc": "Reunir, amparar o manipular animales en rebaños o manadas."},
    {"id": "remar", "nombre": "Remar", "carac": "fuerza", "abr": "FUE", "sufijo": "MM", "desc": "Maniobras en botes que incluyan el remo o el uso de pértigas."},
    {"id": "senales", "nombre": "Señales", "carac": "inteligencia", "abr": "INT", "sufijo": "ME", "desc": "Comunicación a distancia por medio de señales visuales o acústicas."},
    {"id": "tallar_madera", "nombre": "Tallar madera", "carac": "agilidad", "abr": "AGI", "sufijo": "ME", "desc": "Dar forma a un objeto a partir de madera, hueso o materiales parecidos."},
    {"id": "trabajar_cuero", "nombre": "Trabajar el cuero", "carac": "agilidad", "abr": "AGI", "sufijo": "ME", "desc": "Trabajar pieles y fabricar objetos de cuero y armaduras."},
    {"id": "zambullirse", "nombre": "Zambullirse", "carac": "agilidad", "abr": "AGI", "sufijo": "MM", "desc": "Maniobras de caída controlada al agua sin importar el medio."},
]

def calcular_probabilidad_sortilegios(raza: str, profesion: str) -> int:
    """Calcula la probabilidad total para aprender una lista de sortilegios:
    % Raza (CGT-5) + Grados de sortilegios por profesión (CGT-4) * 20%.
    """
    prob_raza = 0
    if raza in TABLA_CGT5:
        prob_raza = TABLA_CGT5[raza].get("prob_sortilegios", 0)
    elif "Humano" in TABLA_CGT5:
        prob_raza = TABLA_CGT5.get("Campesinos", {}).get("prob_sortilegios", 3)

    sortilegios_prof = 0
    if profesion in TABLA_CGT4["puntos_por_profesion"]:
        sortilegios_prof = TABLA_CGT4["puntos_por_profesion"][profesion].get("sortilegios", 0)

    total_prob = prob_raza + (sortilegios_prof * 20)
    return max(0, total_prob)


# ==============================================================================
# ST-4: TABLA DE PRECIOS Y EQUIPO (Págs. 185-186) Y CST-1 (Pág. 168)
# ==============================================================================
# Equivalencia monetaria oficial (Pág. 36 y ST-4):
# 1 mm (mithril) = 100 mo | 1 mo (oro) = 10 mp | 1 mp (plata) = 10 mb | 1 mb (bronce) = 10 mc | 1 mc (cobre) = 10 me (estaño)
TABLA_ST4 = {
    "monedas_equivalencia_me": {
        "mm": 1000000,
        "mo": 10000,
        "mp": 1000,
        "mb": 100,
        "mc": 10,
        "me": 1,
    },
    "equipo_inicial_gratis": {
        "monedas_oro_iniciales": 2,
        "num_armas_normales": 2,
        "grado_minimo_arma": 1,
        "bono_mm_minimo_armadura": 10,
        "incluye_puesto_sin_peso": [
            "Ropas (camisa, pantalones, sobretodo)",
            "Botas",
            "Capa",
            "Cinto y vainas para las armas",
            "Efectos personales corrientes",
        ],
    },
    "equipo_protector": [
        {"id": "escudo", "nombre": "Escudo", "precio": "55mb", "precio_me": 5500, "peso": 7.5, "puesto_sin_peso": False, "tipo_protector": "escudo", "nota": "+25 a la BD (frontal / flanco izq.)"},
        {"id": "yelmo_cuero", "nombre": "Yelmo de cuero", "precio": "25mb", "precio_me": 2500, "peso": 1.0, "puesto_sin_peso": True, "tipo_protector": "yelmo", "nota": "-5 a Percepción"},
        {"id": "yelmo_metal", "nombre": "Yelmo de metal", "precio": "4mp", "precio_me": 4000, "peso": 1.5, "puesto_sin_peso": True, "tipo_protector": "yelmo", "nota": "-5 a Percepción"},
        {"id": "brazales_cuero", "nombre": "Brazales de cuero", "precio": "2mp", "precio_me": 2000, "peso": 1.0, "puesto_sin_peso": True, "tipo_protector": "brazales", "nota": "-5 a BO"},
        {"id": "brazales_metal", "nombre": "Brazales metálicos", "precio": "4mp", "precio_me": 4000, "peso": 1.5, "puesto_sin_peso": True, "tipo_protector": "brazales", "nota": "-5 a BO"},
        {"id": "grebas_cuero", "nombre": "Grebas de cuero", "precio": "2mp", "precio_me": 2000, "peso": 1.0, "puesto_sin_peso": True, "tipo_protector": "grebas", "nota": "-5 a MM"},
        {"id": "grebas_metal", "nombre": "Grebas metálicas", "precio": "4mp", "precio_me": 4000, "peso": 1.5, "puesto_sin_peso": True, "tipo_protector": "grebas", "nota": "-5 a MM"},
        {"id": "armadura_cuero", "nombre": "Armadura de cuero", "armadura_nombre": "Cuero", "hab_id": "cuero", "precio": "3mp", "precio_me": 3000, "peso": 6.0, "puesto_sin_peso": True, "tipo_protector": "armadura", "nota": "Penalización base -15 MM"},
        {"id": "armadura_cuero_endurecido", "nombre": "Armadura de cuero endurecido", "armadura_nombre": "Cuero endurecido", "hab_id": "cuero_endurecido", "precio": "10mp", "precio_me": 10000, "peso": 7.0, "puesto_sin_peso": True, "tipo_protector": "armadura", "nota": "Penalización base -30 MM"},
        {"id": "cota_de_malla", "nombre": "Cota de malla", "armadura_nombre": "Cota de malla", "hab_id": "cota_de_malla", "precio": "35mp", "precio_me": 35000, "peso": 10.0, "puesto_sin_peso": True, "tipo_protector": "armadura", "nota": "Penalización base -45 MM"},
        {"id": "coraza", "nombre": "Coraza", "armadura_nombre": "Coraza", "hab_id": "coraza", "precio": "50mp", "precio_me": 50000, "peso": 12.5, "puesto_sin_peso": True, "tipo_protector": "armadura", "nota": "Penalización base -60 MM"},
    ],
    "armas": [
        {
            "id": "alabarda", "nombre": "Alabarda", "abrev": "ab", "precio": "14mp", "precio_me": 14000, "peso": 3.5,
            "tipo": "Arma de asta a 2 manos", "habilidades": ["armas_de_asta"],
            "pifia": 7, "critico_principal": "TA", "critico_secundario": "PE", "alcance": "-",
            "mod_bo_general": -5, "mod_bo_malla_coraza": 0, "mod_bo_otras_armaduras": 0,
            "mod_especial_texto": "-5 BO (combate a 2 manos); se puede usar a partir de 1,5 m de distancia"
        },
        {
            "id": "arco_compuesto", "nombre": "Arco compuesto", "abrev": "acp", "precio": "17mp", "precio_me": 17000, "peso": 1.5,
            "tipo": "Proyectiles", "habilidades": ["proyectiles"],
            "pifia": 4, "critico_principal": "PE", "critico_secundario": "-", "alcance": "22,5 m*",
            "mod_bo_general": 0, "mod_bo_malla_coraza": 0, "mod_bo_otras_armaduras": 0,
            "mod_especial_texto": "Carga (1 asalto), o recarga (0 asaltos) con -25 a la BO"
        },
        {
            "id": "arco_corto", "nombre": "Arco corto", "abrev": "ac", "precio": "6mp", "precio_me": 6000, "peso": 1.0,
            "tipo": "Proyectiles", "habilidades": ["proyectiles"],
            "pifia": 4, "critico_principal": "PE", "critico_secundario": "-", "alcance": "18 m*",
            "mod_bo_general": 0, "mod_bo_malla_coraza": 0, "mod_bo_otras_armaduras": 0,
            "mod_especial_texto": "Carga (1 asalto), o recarga (0 asaltos) con -10 a la BO"
        },
        {
            "id": "arco_largo", "nombre": "Arco largo", "abrev": "al", "precio": "10mp", "precio_me": 10000, "peso": 1.5,
            "tipo": "Proyectiles", "habilidades": ["proyectiles"],
            "pifia": 5, "critico_principal": "PE", "critico_secundario": "-", "alcance": "30 m*",
            "mod_bo_general": 0, "mod_bo_malla_coraza": 0, "mod_bo_otras_armaduras": 0,
            "mod_especial_texto": "Carga (1 asalto), o recarga (0 asaltos) con -35 a la BO"
        },
        {
            "id": "ballesta", "nombre": "Ballesta", "abrev": "bs", "precio": "25mp", "precio_me": 25000, "peso": 4.0,
            "tipo": "Proyectiles", "habilidades": ["proyectiles"],
            "pifia": 5, "critico_principal": "PE", "critico_secundario": "-", "alcance": "27 m",
            "mod_bo_general": 0, "mod_bo_malla_coraza": 0, "mod_bo_otras_armaduras": 0,
            "mod_especial_texto": "Carga (2 asaltos); +20 BO hasta a 15 m de distancia"
        },
        {
            "id": "baston", "nombre": "Bastón", "abrev": "ba", "precio": "5mc", "precio_me": 50, "peso": 2.0,
            "tipo": "A 2 manos", "habilidades": ["a_dos_manos"],
            "pifia": 3, "critico_principal": "AP", "critico_secundario": "-", "alcance": "-",
            "mod_bo_general": -10, "mod_bo_malla_coraza": 0, "mod_bo_otras_armaduras": 0,
            "mod_especial_texto": "-10 BO (no se puede usar con escudo)"
        },
        {
            "id": "boleadoras", "nombre": "Boleadoras", "abrev": "bo", "precio": "5mp", "precio_me": 5000, "peso": 1.5,
            "tipo": "Proyectiles", "habilidades": ["proyectiles"],
            "pifia": 7, "critico_principal": "PR", "critico_secundario": "AP(A)", "alcance": "12 m",
            "mod_bo_general": -5, "mod_bo_malla_coraza": 0, "mod_bo_otras_armaduras": 0,
            "mod_especial_texto": "-5 BO; se recibe un crítico 'B' si hay pifia"
        },
        {
            "id": "cimitarra", "nombre": "Cimitarra", "abrev": "ci", "precio": "10mp", "precio_me": 10000, "peso": 2.0,
            "tipo": "De filo", "habilidades": ["de_filo"],
            "pifia": 4, "critico_principal": "TA", "critico_secundario": "-", "alcance": "-",
            "mod_bo_general": 0, "mod_bo_malla_coraza": -5, "mod_bo_otras_armaduras": 5,
            "mod_especial_texto": "-5 BO contra cota de malla/coraza; +5 BO contra las demás"
        },
        {
            "id": "daga", "nombre": "Daga", "abrev": "da", "precio": "3mp", "precio_me": 3000, "peso": 0.5,
            "tipo": "De filo / Arrojadiza", "habilidades": ["de_filo", "arrojadizas"],
            "pifia": 1, "critico_principal": "PE(C)", "critico_secundario": "-", "alcance": "5 m",
            "mod_bo_general": 0, "mod_bo_malla_coraza": -15, "mod_bo_otras_armaduras": 0,
            "mod_especial_texto": "-15 BO contra cota de malla/coraza"
        },
        {
            "id": "espada_ancha", "nombre": "Espada ancha", "abrev": "ea", "precio": "10mp", "precio_me": 10000, "peso": 2.0,
            "tipo": "De filo", "habilidades": ["de_filo"],
            "pifia": 3, "critico_principal": "TA", "critico_secundario": "-", "alcance": "-",
            "mod_bo_general": 0, "mod_bo_malla_coraza": 0, "mod_bo_otras_armaduras": 0,
            "mod_especial_texto": "Sin modificadores especiales por armadura"
        },
        {
            "id": "espada_corta", "nombre": "Espada corta", "abrev": "ec", "precio": "7mp", "precio_me": 7000, "peso": 1.5,
            "tipo": "De filo / Arrojadiza", "habilidades": ["de_filo", "arrojadizas"],
            "pifia": 2, "critico_principal": "TA", "critico_secundario": "-", "alcance": "1 m",
            "mod_bo_general": 0, "mod_bo_malla_coraza": -10, "mod_bo_otras_armaduras": 10,
            "mod_especial_texto": "-10 BO contra cota de malla/coraza; +10 BO contra las demás"
        },
        {
            "id": "espadon", "nombre": "Espadón (a 2 manos)", "abrev": "e2", "precio": "20mp", "precio_me": 20000, "peso": 4.0,
            "tipo": "A 2 manos", "habilidades": ["a_dos_manos"],
            "pifia": 5, "critico_principal": "TA", "critico_secundario": "AP", "alcance": "-",
            "mod_bo_general": 0, "mod_bo_malla_coraza": 0, "mod_bo_otras_armaduras": 0,
            "mod_especial_texto": "Sin modificadores especiales por armadura (no usable con escudo)"
        },
        {
            "id": "garrote", "nombre": "Garrote", "abrev": "ga", "precio": "1mc", "precio_me": 10, "peso": 2.5,
            "tipo": "Contundente / Arrojadiza", "habilidades": ["contundentes", "arrojadizas"],
            "pifia": 4, "critico_principal": "AP(D)", "critico_secundario": "-", "alcance": "0,6 m",
            "mod_bo_general": -10, "mod_bo_malla_coraza": 0, "mod_bo_otras_armaduras": 0,
            "mod_especial_texto": "-10 BO"
        },
        {
            "id": "hacha", "nombre": "Hacha", "abrev": "ha", "precio": "5mp", "precio_me": 5000, "peso": 2.5,
            "tipo": "De filo / Arrojadiza", "habilidades": ["de_filo", "arrojadizas"],
            "pifia": 4, "critico_principal": "TA", "critico_secundario": "-", "alcance": "5 m",
            "mod_bo_general": 0, "mod_bo_malla_coraza": 5, "mod_bo_otras_armaduras": 0,
            "mod_especial_texto": "+5 BO contra cota de malla y coraza"
        },
        {
            "id": "hacha_combate", "nombre": "Hacha de combate", "abrev": "hc", "precio": "13mp", "precio_me": 13000, "peso": 3.5,
            "tipo": "A 2 manos", "habilidades": ["a_dos_manos"],
            "pifia": 5, "critico_principal": "TA", "critico_secundario": "AP", "alcance": "-",
            "mod_bo_general": 0, "mod_bo_malla_coraza": 5, "mod_bo_otras_armaduras": -5,
            "mod_especial_texto": "+5 BO contra cota de malla/coraza; -5 BO contra las demás"
        },
        {
            "id": "honda", "nombre": "Honda", "abrev": "ho", "precio": "9mb", "precio_me": 900, "peso": 0.5,
            "tipo": "Proyectiles", "habilidades": ["proyectiles"],
            "pifia": 6, "critico_principal": "AP(D)", "critico_secundario": "-", "alcance": "15 m*",
            "mod_bo_general": 0, "mod_bo_malla_coraza": 0, "mod_bo_otras_armaduras": 0,
            "mod_especial_texto": "Carga (1 asalto); puede usarse con escudo"
        },
        {
            "id": "jabalina", "nombre": "Jabalina", "abrev": "ja", "precio": "3mp", "precio_me": 3000, "peso": 2.0,
            "tipo": "Arma de asta 1 mano / Arrojadiza", "habilidades": ["armas_de_asta", "arrojadizas"],
            "pifia": 4, "critico_principal": "PE", "critico_secundario": "-", "alcance": "9 m",
            "mod_bo_general": -10, "mod_bo_malla_coraza": 0, "mod_bo_otras_armaduras": 0,
            "mod_especial_texto": "-10 BO, usable desde 1,5 m (con escudo: 1 mano; a 2 manos: +10 BO)"
        },
        {
            "id": "lanza", "nombre": "Lanza", "abrev": "la", "precio": "23mb", "precio_me": 2300, "peso": 2.5,
            "tipo": "Arma de asta 1 mano / Arrojadiza", "habilidades": ["armas_de_asta", "arrojadizas"],
            "pifia": 5, "critico_principal": "PE", "critico_secundario": "TA(A)", "alcance": "6 m",
            "mod_bo_general": -5, "mod_bo_malla_coraza": 0, "mod_bo_otras_armaduras": 0,
            "mod_especial_texto": "-5 BO, usable desde 1,5 m (con escudo: 1 mano; a 2 manos: +10 BO)"
        },
        {
            "id": "lanza_caballeria", "nombre": "Lanza de caballería", "abrev": "lc", "precio": "5mp", "precio_me": 5000, "peso": 5.0,
            "tipo": "Arma de asta a 2 manos", "habilidades": ["armas_de_asta"],
            "pifia": 7, "critico_principal": "PE", "critico_secundario": "DE", "alcance": "-",
            "mod_bo_general": 15, "mod_bo_malla_coraza": 0, "mod_bo_otras_armaduras": 0,
            "mod_especial_texto": "+15 BO (combate a 2 manos); se recibe un crítico 'B' si hay pifia"
        },
        {
            "id": "latigo", "nombre": "Látigo", "abrev": "lt", "precio": "2mp", "precio_me": 2000, "peso": 1.5,
            "tipo": "De filo", "habilidades": ["de_filo"],
            "pifia": 6, "critico_principal": "PR(C)", "critico_secundario": "TA(A)", "alcance": "-",
            "mod_bo_general": -10, "mod_bo_malla_coraza": 0, "mod_bo_otras_armaduras": 0,
            "mod_especial_texto": "-10 BO; se puede usar a partir de 3 m de distancia"
        },
        {
            "id": "martillo_guerra", "nombre": "Martillo de guerra", "abrev": "mt", "precio": "15mp", "precio_me": 15000, "peso": 2.5,
            "tipo": "Contundente / Arrojadiza", "habilidades": ["contundentes", "arrojadizas"],
            "pifia": 4, "critico_principal": "AP", "critico_secundario": "-", "alcance": "3 m",
            "mod_bo_general": 5, "mod_bo_malla_coraza": 0, "mod_bo_otras_armaduras": 0,
            "mod_especial_texto": "+5 BO"
        },
        {
            "id": "mayal", "nombre": "Mayal", "abrev": "my", "precio": "19mp", "precio_me": 19000, "peso": 3.0,
            "tipo": "A 2 manos", "habilidades": ["a_dos_manos"],
            "pifia": 8, "critico_principal": "AP", "critico_secundario": "PE", "alcance": "-",
            "mod_bo_general": 10, "mod_bo_malla_coraza": 0, "mod_bo_otras_armaduras": 0,
            "mod_especial_texto": "+10 BO; se recibe un crítico 'C' si hay pifia"
        },
        {
            "id": "maza", "nombre": "Maza", "abrev": "ma", "precio": "6mp", "precio_me": 6000, "peso": 2.5,
            "tipo": "Contundente / Arrojadiza", "habilidades": ["contundentes", "arrojadizas"],
            "pifia": 2, "critico_principal": "AP", "critico_secundario": "-", "alcance": "1,5 m",
            "mod_bo_general": 0, "mod_bo_malla_coraza": 0, "mod_bo_otras_armaduras": 0,
            "mod_especial_texto": "Sin modificadores especiales por armadura"
        },
        {
            "id": "maza_guerra", "nombre": "Maza de guerra", "abrev": "mg", "precio": "16mp", "precio_me": 16000, "peso": 2.5,
            "tipo": "Contundente", "habilidades": ["contundentes"],
            "pifia": 8, "critico_principal": "AP", "critico_secundario": "PE(A)", "alcance": "-",
            "mod_bo_general": 10, "mod_bo_malla_coraza": 0, "mod_bo_otras_armaduras": 0,
            "mod_especial_texto": "+10 BO; se recibe un crítico 'B' si hay pifia"
        },
        {
            "id": "red", "nombre": "Red", "abrev": "re", "precio": "7mp", "precio_me": 7000, "peso": 1.5,
            "tipo": "Contundente / Arrojadiza", "habilidades": ["contundentes", "arrojadizas"],
            "pifia": 6, "critico_principal": "PR", "critico_secundario": "-", "alcance": "3 m",
            "mod_bo_general": 0, "mod_bo_malla_coraza": 0, "mod_bo_otras_armaduras": 0,
            "mod_especial_texto": "Usa ataque de magnitud media"
        },
    ],
    "accesorios": [
        {"id": "antorcha", "nombre": "Antorcha", "precio": "3me", "precio_me": 3, "peso": 0.5, "nota": "Ilumina un diámetro de 6 m."},
        {"id": "arco_fuego", "nombre": "Arco para encender fuego", "precio": "8me", "precio_me": 8, "peso": 0.25, "nota": "Tarda 5 minutos."},
        {"id": "botas", "nombre": "Botas", "precio": "1mp", "precio_me": 1000, "peso": 1.5, "puesto_sin_peso": True, "nota": "Puestas no cuentan para carga."},
        {"id": "camisa", "nombre": "Camisa", "precio": "3mb", "precio_me": 300, "peso": 0.5, "puesto_sin_peso": True, "nota": "Puesta no cuenta para carga."},
        {"id": "cantimplora", "nombre": "Cantimplora (0,5 litros, llena)", "precio": "1mc", "precio_me": 10, "peso": 0.5, "nota": "Vacía 0 kg; llena pesa 0,5 kg."},
        {"id": "capa", "nombre": "Capa", "precio": "9mb", "precio_me": 900, "peso": 1.0, "puesto_sin_peso": True, "nota": "Puesta no cuenta para carga."},
        {"id": "carcaj_flechas", "nombre": "Carcaj con 20 flechas", "precio": "5mb", "precio_me": 500, "peso": 1.5, "nota": "Carcaj (1mb, 0,25k) + 20 flechas (4mb, 1,25k)."},
        {"id": "carcaj", "nombre": "Carcaj vacío (capacidad 20)", "precio": "1mb", "precio_me": 100, "peso": 0.25, "nota": "Contiene flechas o pivotes."},
        {"id": "cinto", "nombre": "Cinto", "precio": "5mb", "precio_me": 500, "peso": 0.5, "puesto_sin_peso": True, "nota": "Puesto no cuenta para carga."},
        {"id": "cuerda", "nombre": "Cuerda (15 m.)", "precio": "4mb", "precio_me": 400, "peso": 3.0, "nota": "15 metros."},
        {"id": "cuerda_superior", "nombre": "Cuerda superior (15 m.)", "precio": "12mb", "precio_me": 1200, "peso": 1.5, "nota": "15 metros, peso reducido."},
        {"id": "chaqueta", "nombre": "Chaqueta", "precio": "15mb", "precio_me": 1500, "peso": 3.0, "puesto_sin_peso": True, "nota": "Puesta no cuenta para carga."},
        {"id": "escarpias_10", "nombre": "Escarpias (10)", "precio": "2mb", "precio_me": 200, "peso": 1.5, "nota": "De hierro."},
        {"id": "estacas_10", "nombre": "Estacas (10)", "precio": "9me", "precio_me": 9, "peso": 1.0, "nota": "De madera."},
        {"id": "flechas_20", "nombre": "Flechas (20)", "precio": "4mb", "precio_me": 400, "peso": 1.5, "nota": "40% de rotura al usarlas."},
        {"id": "frasco_aceite", "nombre": "Frasco de aceite", "precio": "3mb", "precio_me": 300, "peso": 0.5, "nota": "Recarga para 6 horas."},
        {"id": "juego_ganzuas", "nombre": "Juego de ganzúas", "precio": "1mp", "precio_me": 1000, "peso": 0.25, "nota": "Bonificación +5 a Abrir cerraduras."},
        {"id": "linterna", "nombre": "Linterna", "precio": "12mb", "precio_me": 1200, "peso": 1.0, "nota": "Ilumina diámetro de 15 m."},
        {"id": "lona_embreada", "nombre": "Lona embreada (1,5x2,4 m.)", "precio": "1mb", "precio_me": 100, "peso": 2.0, "nota": "Impermeable."},
        {"id": "mochila", "nombre": "Mochila", "precio": "2mb", "precio_me": 200, "peso": 1.0, "nota": "Capacidad 10 kilos, 30 dm³."},
        {"id": "pantalones", "nombre": "Pantalones", "precio": "25mc", "precio_me": 250, "peso": 0.5, "puesto_sin_peso": True, "nota": "Puestos no cuentan para carga."},
        {"id": "petate", "nombre": "Petate", "precio": "33mc", "precio_me": 330, "peso": 1.5, "nota": "Capacidad 22,5 kilos, 60 dm³."},
        {"id": "pivotes_20", "nombre": "Pivotes de ballesta (20)", "precio": "11mb", "precio_me": 1100, "peso": 1.5, "nota": "15% de rotura al usarlos."},
        {"id": "saco_25", "nombre": "Saco (25 kilos)", "precio": "8mc", "precio_me": 80, "peso": 1.0, "nota": "Capacidad 25 kilos, 90 dm³."},
        {"id": "saco_dormir", "nombre": "Saco de dormir (lana) / Manta", "precio": "2mb", "precio_me": 200, "peso": 2.5, "nota": "Manta de viaje."},
        {"id": "sobretodo", "nombre": "Sobretodo", "precio": "9mb", "precio_me": 900, "peso": 0.5, "puesto_sin_peso": True, "nota": "Puesto no cuenta para carga."},
        {"id": "tienda", "nombre": "Tienda de campaña", "precio": "2mp", "precio_me": 2000, "peso": 4.5, "nota": "Caben dos personas."},
        {"id": "vaina", "nombre": "Vaina", "precio": "25mb", "precio_me": 2500, "peso": 0.5, "puesto_sin_peso": True, "nota": "Incluida con armas iniciales."},
        {"id": "vara_3m", "nombre": "Vara (3 m.)", "precio": "5mc", "precio_me": 50, "peso": 4.0, "nota": "De madera."},
        {"id": "yesca_pedernal", "nombre": "Yesca y pedernal", "precio": "1mb", "precio_me": 100, "peso": 0.25, "nota": "Tarda 3 minutos."},
        {"id": "raciones_normales", "nombre": "Raciones normales (1 semana)", "precio": "5mc", "precio_me": 50, "peso": 9.0, "nota": "Caducidad normal. Peso 9 kg."},
        {"id": "raciones_viaje", "nombre": "Raciones de viaje (1 semana)", "precio": "1mb", "precio_me": 100, "peso": 7.0, "nota": "Conservadas. Peso 7 kg."},
        {"id": "gran_pan", "nombre": "Gran pan (1 semana)", "precio": "3mo", "precio_me": 30000, "peso": 2.0, "nota": "Conservado. Peso 2 kg."},
        {"id": "pan_viaje", "nombre": "Pan de viaje / Lembas (1 mes)", "precio": "15mo", "precio_me": 150000, "peso": 2.0, "nota": "Conservado. Peso 2 kg."},
    ],
    "transporte": [
        {"id": "caballo_ligero", "nombre": "Caballo ligero", "precio": "45mp", "precio_me": 45000, "peso": 0.0, "nota": "Vel. 60 m/as, Cap. 100 kg, Bonif. montar +0"},
        {"id": "caballo", "nombre": "Caballo medio", "precio": "60mp", "precio_me": 60000, "peso": 0.0, "nota": "Vel. 48 m/as, Cap. 150 kg, Bonif. montar +0"},
        {"id": "caballo_pesado", "nombre": "Caballo pesado", "precio": "80mp", "precio_me": 80000, "peso": 0.0, "nota": "Vel. 36 m/as, Cap. 200 kg, Bonif. montar +0"},
        {"id": "caballo_guerra", "nombre": "Caballo de guerra", "precio": "20mo", "precio_me": 200000, "peso": 0.0, "nota": "Vel. 54 m/as, Cap. 175 kg, Bonif. montar +15"},
        {"id": "mula_burro", "nombre": "Mula / Burro", "precio": "32mp", "precio_me": 32000, "peso": 0.0, "nota": "Vel. 36 m/as, Cap. 125 kg, Bonif. montar -10"},
        {"id": "poney", "nombre": "Poney", "precio": "40mp", "precio_me": 40000, "peso": 0.0, "nota": "Vel. 42 m/as, Cap. 90 kg, Bonif. montar +5"},
        {"id": "carreta", "nombre": "Carreta", "precio": "6mo", "precio_me": 60000, "peso": 0.0, "nota": "Vel. 15 m/as, Cap. 750 kg"},
    ],
}

# ==============================================================================
# ST-5: TABLA DE HIERBAS (Págs. 187-188)
# ==============================================================================
TABLA_ST5 = [
    {"id": "suranie", "nombre": "Suranie", "codigo": "t-F-3", "forma": "baya/ingestión", "precio": "2mo", "precio_me": 20000, "peso": 0.0, "efecto": "Quita el aturdimiento (1 asalto)."},
    {"id": "vinuk", "nombre": "Vinuk", "codigo": "s-S-4", "forma": "raíz/infusión", "precio": "12mp", "precio_me": 12000, "peso": 0.0, "efecto": "Se conserva 10 días. Quita el aturdimiento (1-10 asaltos)."},
    {"id": "witan", "nombre": "Witan", "codigo": "h-J-6", "forma": "hoja/ingestión", "precio": "12mo", "precio_me": 120000, "peso": 0.0, "efecto": "Quita los efectos de 2 asaltos de aturdimiento."},
    {"id": "arlan_hoja", "nombre": "Arlan (hoja)", "codigo": "t-T-2", "forma": "hoja/aplicación", "precio": "13mp", "precio_me": 13000, "peso": 0.0, "efecto": "Recupera entre 4-9 puntos de vida."},
    {"id": "darsurion", "nombre": "Darsurion", "codigo": "c-M-3", "forma": "hoja/aplicación", "precio": "3mp", "precio_me": 3000, "peso": 0.0, "efecto": "Recupera entre 1-6 puntos de vida."},
    {"id": "draaf", "nombre": "Draaf", "codigo": "s-O-2", "forma": "hoja/ingestión", "precio": "5mp", "precio_me": 5000, "peso": 0.0, "efecto": "Recupera entre 1-10 puntos de vida."},
    {"id": "gariig", "nombre": "Gariig", "codigo": "a-Z-3", "forma": "cactus/ingestión", "precio": "55mo", "precio_me": 550000, "peso": 0.0, "efecto": "Recupera 30 puntos de vida."},
    {"id": "gefnul", "nombre": "Gefnul", "codigo": "e-V-5", "forma": "liquen/ingestión", "precio": "90mo", "precio_me": 900000, "peso": 0.0, "efecto": "Recupera 100 puntos de vida."},
    {"id": "mirenna", "nombre": "Mirenna", "codigo": "c-M-3", "forma": "baya/ingestión", "precio": "10mo", "precio_me": 100000, "peso": 0.0, "efecto": "Recupera 10 puntos de vida."},
    {"id": "rewk", "nombre": "Rewk", "codigo": "t-D-3", "forma": "nódulo/infusión", "precio": "9mp", "precio_me": 9000, "peso": 0.0, "efecto": "Recupera entre 2-20 puntos de vida."},
    {"id": "thurl", "nombre": "Thurl", "codigo": "t-D-1", "forma": "especia/infusión", "precio": "1mp", "precio_me": 1000, "peso": 0.0, "efecto": "Recupera entre 1-4 puntos de vida."},
    {"id": "winclamit", "nombre": "Winclamit", "codigo": "c-C-7", "forma": "fruto/ingestión", "precio": "100mo", "precio_me": 1000000, "peso": 0.0, "efecto": "Recupera entre 3-300 puntos de vida."},
    {"id": "yavethalion", "nombre": "Yavethalion", "codigo": "m-O-5", "forma": "fruto/ingestión", "precio": "45mo", "precio_me": 450000, "peso": 0.0, "efecto": "Recupera entre 5-50 puntos de vida."},
    {"id": "aloe", "nombre": "Aloe", "codigo": "t-H-4", "forma": "hoja/aplicación", "precio": "5mb", "precio_me": 500, "peso": 0.0, "efecto": "Dobla velocidad de curación de quemaduras y cortes leves."},
    {"id": "culkas", "nombre": "Culkas", "codigo": "a-Z-4", "forma": "hoja/aplicación", "precio": "35mo", "precio_me": 350000, "peso": 0.0, "efecto": "Cura 1 m² de quemaduras."},
    {"id": "jojojopo", "nombre": "Jojojopo", "codigo": "f-M-4", "forma": "hoja/aplicación", "precio": "9mp", "precio_me": 9000, "peso": 0.0, "efecto": "Cura congelaciones. Recupera 2-20 pv perdidos por frío."},
    {"id": "kelventari", "nombre": "Kelventari", "codigo": "t-T-3", "forma": "baya/aplicación", "precio": "19mo", "precio_me": 190000, "peso": 0.0, "efecto": "Cura quemaduras de 1º y 2º grado (recupera 1-10 pv)."},
    {"id": "atigax", "nombre": "Atigax", "codigo": "f-H-4", "forma": "raíz/infusión", "precio": "40mo", "precio_me": 400000, "peso": 0.0, "efecto": "Protege los ojos de luz intensa o resplandores (9 horas)."},
    {"id": "breldiar", "nombre": "Breldiar", "codigo": "m-V-4", "forma": "flor/ingestión", "precio": "25mo", "precio_me": 250000, "peso": 0.0, "efecto": "-30 MM/cuerpo a cuerpo, +50 ataques sortilegios/proyectiles (1h)."},
    {"id": "gylvir", "nombre": "Gylvir", "codigo": "m-O-5", "forma": "algas/ingestión", "precio": "45mo", "precio_me": 450000, "peso": 0.0, "efecto": "Permite respirar bajo el agua durante 4 horas."},
    {"id": "kathkusa", "nombre": "Kathkusa", "codigo": "f-W-3", "forma": "hoja/ingestión", "precio": "50mo", "precio_me": 500000, "peso": 0.0, "efecto": "Dobla la fuerza (1-10 asaltos), +10 BO, dobla pv causados."},
    {"id": "kilmakur", "nombre": "Kilmakur", "codigo": "h-S-5", "forma": "raíz/infusión", "precio": "65mo", "precio_me": 650000, "peso": 0.0, "efecto": "Protege contra llamas y calor durante 1-10 horas."},
    {"id": "klagul", "nombre": "Klagul", "codigo": "s-S-3", "forma": "capullo/infusión", "precio": "27mo", "precio_me": 270000, "peso": 0.0, "efecto": "Visión élfica durante 6 horas."},
    {"id": "megillos", "nombre": "Megillos", "codigo": "c-M-3", "forma": "hoja/ingestión", "precio": "12mp", "precio_me": 12000, "peso": 0.0, "efecto": "Aumenta percepción visual durante 10 minutos."},
    {"id": "yaran", "nombre": "Yaran", "codigo": "t-S-2", "forma": "polen/ingestión", "precio": "9mp", "precio_me": 9000, "peso": 0.0, "efecto": "Agudiza el olfato y el gusto durante 1 hora."},
    {"id": "zulsendura", "nombre": "Zulsendura", "codigo": "a-U-4", "forma": "seta/infusión", "precio": "70mo", "precio_me": 700000, "peso": 0.0, "efecto": "Rapidez durante 3 asaltos."},
    {"id": "zur", "nombre": "Zur", "codigo": "c-U-4", "forma": "hongo/infusión", "precio": "12mo", "precio_me": 120000, "peso": 0.0, "efecto": "Agudiza el olfato y el oído durante 1 hora."},
    {"id": "arkasu", "nombre": "Arkasu", "codigo": "m-T-4", "forma": "savia/aplicación", "precio": "12mo", "precio_me": 120000, "peso": 0.0, "efecto": "Recupera 2-12 pv. Dobla velocidad de curación de heridas graves."},
    {"id": "arlan_raiz", "nombre": "Arlan (raíz)", "codigo": "c-M-2", "forma": "raíz/ingestión", "precio": "5mb", "precio_me": 500, "peso": 0.0, "efecto": "Descongestivo. +20 TR enfermedades respiratorias."},
    {"id": "athelas", "nombre": "Athelas (Hojas de Reyes)", "codigo": "t-C-5", "forma": "hoja/infusión", "precio": "200mo", "precio_me": 2000000, "peso": 0.0, "efecto": "Cura cualquier mal en manos de un rey ungido."},
    {"id": "attanar", "nombre": "Attanar", "codigo": "t-F-4", "forma": "musgo/aplicación", "precio": "8mo", "precio_me": 80000, "peso": 0.0, "efecto": "Cura la fiebre."},
    {"id": "delrean", "nombre": "Delrean", "codigo": "c-C-2", "forma": "corteza/aplicación", "precio": "3mp", "precio_me": 3000, "peso": 0.0, "efecto": "Ahuyenta a los insectos, pero huele muy mal."},
    {"id": "felmather", "nombre": "Felmather", "codigo": "m-O-5", "forma": "hoja/ingestión", "precio": "105mo", "precio_me": 1050000, "peso": 0.0, "efecto": "Cura el estado de coma; convoca mentalmente a un amigo."},
    {"id": "melandar", "nombre": "Melandar", "codigo": "c-F-3", "forma": "musgo/infusión", "precio": "12mp", "precio_me": 12000, "peso": 0.0, "efecto": "+10 a TR contra enfermedad durante 1-10 días."},
    {"id": "ur", "nombre": "Ur", "codigo": "f-H-3", "forma": "nuez/ingestión", "precio": "3mo", "precio_me": 30000, "peso": 0.0, "efecto": "Alimento para un día."},
    # Pág. 188 — Modificadores de características, preservación de la vida y reparación física/órganos
    {"id": "lestagii", "nombre": "Lestagii", "codigo": "a-Z-9", "forma": "capullo/ingestión", "precio": "520mo", "precio_me": 5200000, "peso": 0.0, "efecto": "Restaura pérdidas en las características que no hayan sido causadas por el envejecimiento. Sólo afecta a una."},
    {"id": "merrig", "nombre": "Merrig", "codigo": "s-S-5", "forma": "espino/infusión", "precio": "2mo", "precio_me": 20000, "peso": 0.0, "efecto": "Uso diario +5 PRE y APA (tras 10 días; adicción tras 2 semanas; interrupción -10 CON, -5 INT/PRE/APA)."},
    {"id": "degiik", "nombre": "Degiik", "codigo": "h-O-5", "forma": "hoja/ingestión", "precio": "100mo", "precio_me": 1000000, "peso": 0.0, "efecto": "Vida suspendida (1 día)."},
    {"id": "oiolosse", "nombre": "Oiolosse", "codigo": "f-F-8", "forma": "especie/ingestión", "precio": "600mo", "precio_me": 6000000, "peso": 0.0, "efecto": "Resucita a los elfos si es administrada en los 7 días siguientes a la muerte."},
    {"id": "olvar", "nombre": "Olvar", "codigo": "f-O-6", "forma": "flor/ingestión", "precio": "200mo", "precio_me": 2000000, "peso": 0.0, "efecto": "Vida suspendida (2-20 días)."},
    {"id": "pargen", "nombre": "Pargen", "codigo": "h-J-8", "forma": "baya/ingestión", "precio": "800mo", "precio_me": 8000000, "peso": 0.0, "efecto": "Resucita si se administra a los 4 días de la muerte."},
    {"id": "anserke", "nombre": "Anserke", "codigo": "h-O-6", "forma": "raíz/aplicación", "precio": "75mo", "precio_me": 750000, "peso": 0.0, "efecto": "Detiene hemorragias por coagulación (tarda 3 asaltos; inmóvil 5 min o se reabren)."},
    {"id": "belan", "nombre": "Belan", "codigo": "h-O-5", "forma": "nuez/ingestión", "precio": "40mo", "precio_me": 400000, "peso": 0.0, "efecto": "Acaba con cualquier hemorragia (1-10 asaltos; inmóvil 1 hora o se reabren)."},
    {"id": "harfy", "nombre": "Harfy", "codigo": "s-S-6", "forma": "resina/aplicación", "precio": "150mo", "precio_me": 1500000, "peso": 0.0, "efecto": "Detiene inmediatamente cualquier tipo de hemorragia."},
    {"id": "arfandas", "nombre": "Arfandas", "codigo": "c-F-5", "forma": "tallo/aplicación", "precio": "2mp", "precio_me": 2000, "peso": 0.0, "efecto": "Dobla la velocidad de curación de las fracturas."},
    {"id": "bursthelas", "nombre": "Bursthelas", "codigo": "t-S-7", "forma": "troncho/infusión", "precio": "110mo", "precio_me": 1100000, "peso": 0.0, "efecto": "Repara los huesos y articulaciones destrozados."},
    {"id": "edram", "nombre": "Edram", "codigo": "c-F-6", "forma": "musgo/ingestión", "precio": "31mo", "precio_me": 310000, "peso": 0.0, "efecto": "Arregla huesos."},
    {"id": "arnuminas", "nombre": "Arnuminas", "codigo": "m-S-2", "forma": "hoja/aplicación", "precio": "6mb", "precio_me": 600, "peso": 0.0, "efecto": "Dobla la velocidad de curación de lesiones de ligamentos, cartílagos y músculos."},
    {"id": "arpsusar", "nombre": "Arpsusar", "codigo": "t-F-5", "forma": "troncho/infusión", "precio": "30mo", "precio_me": 300000, "peso": 0.0, "efecto": "Repara las lesiones musculares."},
    {"id": "dagmather", "nombre": "Dagmather", "codigo": "s-S-5", "forma": "espinas/infusión", "precio": "28mo", "precio_me": 280000, "peso": 0.0, "efecto": "Repara las lesiones de cartílagos."},
    {"id": "ebur", "nombre": "Ebur", "codigo": "m-O-4", "forma": "flor/ingestión", "precio": "22mo", "precio_me": 220000, "peso": 0.0, "efecto": "Repara torceduras."},
    {"id": "belramba", "nombre": "Belramba", "codigo": "s-C-6", "forma": "liquen/infusión", "precio": "60mo", "precio_me": 600000, "peso": 0.0, "efecto": "Repara lesiones del sistema nervioso."},
    {"id": "terbas", "nombre": "Terbas", "codigo": "m-D-3", "forma": "hoja/aplicación", "precio": "2mo", "precio_me": 20000, "peso": 0.0, "efecto": "Dobla la velocidad de curación de lesiones nerviosas."},
    {"id": "aldaka", "nombre": "Aldaka", "codigo": "c-M-5", "forma": "raíz/infusión", "precio": "102mo", "precio_me": 1020000, "peso": 0.0, "efecto": "Restaura la vista."},
    {"id": "berterin", "nombre": "Berterin", "codigo": "m-D-3", "forma": "musgo/infusión", "precio": "19mo", "precio_me": 190000, "peso": 0.0, "efecto": "Preservación de materia orgánica de hasta el tamaño de un cuerpo durante 1 día."},
    {"id": "febfendu", "nombre": "Febfendu", "codigo": "c-F-4", "forma": "raíz/infusión", "precio": "90mo", "precio_me": 900000, "peso": 0.0, "efecto": "Restaura el oído."},
    {"id": "siran", "nombre": "Siran", "codigo": "s-S-6", "forma": "especia/ingestión", "precio": "80mo", "precio_me": 800000, "peso": 0.0, "efecto": "Restaura 1 órgano. Secundario: enfermedad de piel (PRE reducida al 10%)."},
    {"id": "siriena", "nombre": "Siriena", "codigo": "s-S-5", "forma": "hierba/aplicación", "precio": "70mo", "precio_me": 700000, "peso": 0.0, "efecto": "Preservación de materia orgánica de hasta el tamaño de un cuerpo durante 1 semana."},
    {"id": "tarnas", "nombre": "Tarnas", "codigo": "h-J-6", "forma": "nódulo/infusión", "precio": "220mo", "precio_me": 2200000, "peso": 0.0, "efecto": "Repara lesiones en un órgano."},
]


# ==============================================================================
# VENENOS (ST-5 continuación, Pág. 189) — el nivel es el nivel del ataque
# ==============================================================================
TABLA_VENENOS = [
    {"id": "acaana", "nombre": "Acaana", "codigo": "f-M-7", "forma": "flor/pasta", "nivel": 10, "precio": "600mo", "precio_me": 6000000, "peso": 0.0, "efecto": "Mata instantáneamente."},
    {"id": "dynallca", "nombre": "Dynallca", "codigo": "h-F-3", "forma": "hoja/pasta", "nivel": 3, "precio": "14mo", "precio_me": 140000, "peso": 0.0, "efecto": "Destruye el oído y se pierden 10 pv."},
    {"id": "galenaana", "nombre": "Galenaana", "codigo": "c-A-6", "forma": "hoja/polvo", "nivel": 9, "precio": "179mo", "precio_me": 1790000, "peso": 0.0, "efecto": "Mata a los elfos y a las demás razas en coma."},
    {"id": "jegga", "nombre": "Jegga", "codigo": "m-U-5", "forma": "murciélagos/pasta", "nivel": 7, "precio": "92mo", "precio_me": 920000, "peso": 0.0, "efecto": "Se pierden 1-100 puntos de vida."},
    {"id": "jitsu", "nombre": "Jitsu", "codigo": "m-O-4", "forma": "almejas/líquido", "nivel": 5, "precio": "34mo", "precio_me": 340000, "peso": 0.0, "efecto": "Se pierden 1-50 puntos de vida."},
    {"id": "juth", "nombre": "Juth", "codigo": "a-Z-5", "forma": "escorpión/líquido", "nivel": 2, "precio": "41mo", "precio_me": 410000, "peso": 0.0, "efecto": "Causa la locura gradualmente."},
    {"id": "karfar", "nombre": "Karfar", "codigo": "h-J-4", "forma": "hoja/pasta", "nivel": 7, "precio": "142mo", "precio_me": 1420000, "peso": 0.0, "efecto": "Mata en 2-12 asaltos."},
    {"id": "kly", "nombre": "Kly", "codigo": "s-H-5", "forma": "baya/pasta", "nivel": 3, "precio": "154mo", "precio_me": 1540000, "peso": 0.0, "efecto": "Se pierden 3-300 puntos de vida."},
    {"id": "klytun", "nombre": "Klytun", "codigo": "s-B-4", "forma": "raíz/pasta", "nivel": 3, "precio": "53mo", "precio_me": 530000, "peso": 0.0, "efecto": "Causa un estado de coma que dura 1-10 días."},
    {"id": "silmaana", "nombre": "Silmaana", "codigo": "m-T-2", "forma": "troncho/polvo", "nivel": 9, "precio": "4mo", "precio_me": 40000, "peso": 0.0, "efecto": "Causa cicatrices en la piel, se pierden 2-20 pv."},
    {"id": "slota", "nombre": "Slota", "codigo": "t-D-7", "forma": "araña/pasta", "nivel": 5, "precio": "36mo", "precio_me": 360000, "peso": 0.0, "efecto": "Parálisis lenta (1 día) y muerte."},
    {"id": "taynaga", "nombre": "Taynaga", "codigo": "c-C-5", "forma": "corteza/polvo", "nivel": 8, "precio": "27mo", "precio_me": 270000, "peso": 0.0, "efecto": "Esteriliza y se pierden 5-50 pv."},
    {"id": "uraana", "nombre": "Uraana", "codigo": "t-S-3", "forma": "hoja/pasta", "nivel": 6, "precio": "12mo", "precio_me": 120000, "peso": 0.0, "efecto": "Se pierden 3-30 puntos de vida."},
    {"id": "veneno_aspid", "nombre": "Veneno de áspid", "codigo": "m-T-3", "forma": "áspid/pasta", "nivel": 5, "precio": "23mo", "precio_me": 230000, "peso": 0.0, "efecto": "Pérdida de la extremidad atacada."},
    {"id": "zaganzar", "nombre": "Zaganzar", "codigo": "t-M-6", "forma": "raíz/líquido", "nivel": 2, "precio": "139mo", "precio_me": 1390000, "peso": 0.0, "efecto": "Se pierde la visión y además 1-10 puntos de vida."},
]


# ==============================================================================
# ST-3 TABLA GENERAL DE PERSONAJES (Págs. 183-185) — Personajes rápidos y PNJs
# ==============================================================================
TABLA_ST3 = {
    "meta": {
        "titulo": "ST-3 Tabla General de Personajes (Págs. 183-185)",
        "descripcion": "Bonificaciones promedio por profesión y nivel (1.º a 10.º) para PNJs y personajes rápidos.",
        "niveles": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        "nota": "Las bonificaciones que no llevan (-) son positivas (+). Las que no aparecen tienen valor 0.",
    },
    "filas": [
        {"id": "sin_armadura", "nombre": "Sin armadura", "grupo": "MM"},
        {"id": "cuero", "nombre": "Cuero", "grupo": "MM"},
        {"id": "cuero_endurecido", "nombre": "Cuero end.", "grupo": "MM"},
        {"id": "cota_de_malla", "nombre": "Cota de malla", "grupo": "MM"},
        {"id": "coraza", "nombre": "Coraza", "grupo": "MM"},
        {"id": "bonificacion_defensiva", "nombre": "Bonificación defensiva", "grupo": "BD"},
        {"id": "arma_principal", "nombre": "Arma princ.", "grupo": "Armas"},
        {"id": "arma_secundaria", "nombre": "Arma sec.", "grupo": "Armas"},
        {"id": "arma_terciaria", "nombre": "Arma terc.", "grupo": "Armas"},
        {"id": "otras_armas", "nombre": "Otras armas", "grupo": "Armas"},
        {"id": "trepar", "nombre": "Trepar", "grupo": "Generales"},
        {"id": "montar", "nombre": "Montar", "grupo": "Generales"},
        {"id": "nadar", "nombre": "Nadar", "grupo": "Generales"},
        {"id": "rastrear", "nombre": "Rastrear", "grupo": "Generales"},
        {"id": "emboscar", "nombre": "Emboscar", "grupo": "Subterfugio"},
        {"id": "acechar_esconderse", "nombre": "Acechar / Esconderse", "grupo": "Subterfugio"},
        {"id": "abrir_cerraduras", "nombre": "Abrir cerraduras", "grupo": "Subterfugio"},
        {"id": "desactivar_trampas", "nombre": "Desactivar trampas", "grupo": "Subterfugio"},
        {"id": "leer_runas", "nombre": "Leer Runas", "grupo": "Mágicas"},
        {"id": "usar_objetos", "nombre": "Usar objetos", "grupo": "Mágicas"},
        {"id": "sortilegios_dirigidos", "nombre": "Sortilegios dirigidos", "grupo": "Mágicas"},
        {"id": "percepcion", "nombre": "Percepción", "grupo": "Otras"},
        {"id": "desarrollo_fisico", "nombre": "Desarrollo físico (pv)", "grupo": "Otras"},
        {"id": "sortilegios_base", "nombre": "Sortilegios de base", "grupo": "Magia"},
        {"id": "num_idiomas", "nombre": "N.º idiomas", "grupo": "Otros"},
        {"id": "num_listas_sortilegios", "nombre": "N.º listas de sortilegios", "grupo": "Otros"},
    ],
    "profesiones": {
        "Guerrero": {
            "caracs_resumen": "FUE (+15), AGI (+10), CON (+5), las demás (+0)",
            "bonos_carac": {"fuerza": 15, "agilidad": 10, "constitucion": 5, "inteligencia": 0, "intuicion": 0, "presencia": 0},
            "raza_ejemplo": "Campesinos",
            "suposiciones": [
                "Raza base de ejemplo: Campesinos (humanos).",
                "Historial: 1) Arma principal +10; 2) Reflejos rápidos (+5 BD/+5 BO); 3) 30 mo; 4) Secundaria a grado 5; 5) Característica +2.",
            ],
            "valores": {
                "sin_armadura": [15, 15, 15, 15, 15, 15, 15, 20, 20, 20],
                "cuero": [0, 0, 0, 0, 0, 0, 0, 0, 5, 10],
                "cuero_endurecido": [0, 5, 5, 5, 5, 5, 5, 5, 5, 5],
                "cota_de_malla": [-25, -15, 0, 5, 5, 5, 5, 5, 5, 5],
                "coraza": [-70, -70, -70, -35, -20, -5, 0, 0, 0, 0],
                "bonificacion_defensiva": [15, 15, 15, 15, 15, 15, 15, 15, 15, 15],
                "arma_principal": [43, 56, 69, 82, 95, 100, 105, 110, 115, 120],
                "arma_secundaria": [28, 36, 44, 52, 60, 73, 86, 91, 96, 101],
                "arma_terciaria": [33, 41, 49, 57, 65, 73, 81, 94, 97, 100],
                "otras_armas": [28, 31, 34, 37, 40, 43, 46, 49, 57, 65],
                "trepar": [16, 22, 23, 24, 25, 31, 32, 33, 34, 40],
                "montar": [6, 12, 18, 24, 30, 36, 42, 48, 54, 60],
                "nadar": [16, 17, 18, 19, 20, 21, 22, 23, 24, 25],
                "rastrear": [6, 7, 13, 14, 20, 21, 27, 28, 34, 35],
                "emboscar": [0, 0, 0, 1, 1, 1, 1, 2, 2, 2],
                "acechar_esconderse": [5, 10, 10, 15, 15, 20, 20, 25, 25, 30],
                "abrir_cerraduras": [5, 5, 10, 10, 15, 15, 20, 20, 25, 25],
                "desactivar_trampas": [5, 5, 10, 10, 15, 15, 20, 20, 25, 25],
                "leer_runas": [-25, -25, -25, -25, -25, -25, 5, 5, 10, 10],
                "usar_objetos": [-25, -25, -25, -25, -25, -25, -25, 5, 5, 10],
                "sortilegios_dirigidos": [-15, -15, -15, -15, -15, -15, -15, -15, -15, -15],
                "percepcion": [5, 10, 10, 15, 15, 20, 20, 25, 25, 30],
                "desarrollo_fisico": [34, 47, 60, 73, 86, 99, 106, 114, 121, 129],
                "sortilegios_base": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                "num_idiomas": [2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
                "num_listas_sortilegios": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            },
        },
        "Explorador": {
            "caracs_resumen": "FUE (+10), AGI (+15), CON (+5), las demás (+0)",
            "bonos_carac": {"fuerza": 10, "agilidad": 15, "constitucion": 5, "inteligencia": 0, "intuicion": 0, "presencia": 0},
            "raza_ejemplo": "Campesinos",
            "suposiciones": [
                "Raza base de ejemplo: Campesinos (humanos).",
                "Historial: 1) Arma principal +10; 2) Reflejos rápidos (+5 BD/+5 BO); 3) 30 mo; 4) Secundaria a grado 5; 5) Característica +2.",
            ],
            "valores": {
                "sin_armadura": [25, 25, 25, 25, 25, 25, 25, 25, 25, 25],
                "cuero": [5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
                "cuero_endurecido": [-10, -5, 0, 5, 10, 10, 10, 10, 10, 10],
                "cota_de_malla": [-30, -30, -30, -30, -30, -25, -20, -15, -10, -5],
                "coraza": [-75, -75, -75, -75, -75, -75, -75, -75, -75, -75],
                "bonificacion_defensiva": [20, 20, 20, 20, 20, 20, 20, 20, 20, 20],
                "arma_principal": [41, 52, 63, 74, 80, 83, 86, 89, 92, 95],
                "arma_secundaria": [31, 37, 43, 49, 55, 61, 67, 73, 79, 82],
                "arma_terciaria": [21, 22, 23, 24, 30, 36, 42, 48, 54, 60],
                "otras_armas": [-10, -10, -10, -10, -10, -10, -10, -10, -10, -10],
                "trepar": [21, 27, 33, 39, 45, 51, 57, 63, 69, 75],
                "montar": [6, 12, 18, 24, 30, 36, 42, 48, 54, 60],
                "nadar": [21, 22, 23, 24, 25, 26, 27, 28, 29, 30],
                "rastrear": [6, 12, 18, 24, 25, 26, 27, 33, 39, 45],
                "emboscar": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
                "acechar_esconderse": [12, 19, 26, 28, 35, 42, 49, 56, 63, 70],
                "abrir_cerraduras": [7, 14, 21, 28, 35, 42, 49, 56, 63, 70],
                "desactivar_trampas": [7, 14, 21, 28, 35, 42, 49, 56, 63, 70],
                "leer_runas": [-25, -25, -25, -25, 5, 5, 5, 5, 5, 5],
                "usar_objetos": [-25, -25, -25, -25, -25, 5, 5, 5, 5, 5],
                "sortilegios_dirigidos": [-10, -10, -10, -10, -10, -10, -10, -10, -10, -10],
                "percepcion": [13, 21, 29, 37, 45, 48, 51, 59, 67, 75],
                "desarrollo_fisico": [27, 32, 38, 43, 49, 54, 60, 65, 71, 76],
                "sortilegios_base": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                "num_idiomas": [2, 2, 2, 2, 3, 3, 3, 3, 4, 4],
                "num_listas_sortilegios": [0, 0, 0, 0, 0, 1, 1, 1, 1, 1],
            },
        },
        "Montaraz": {
            "caracs_resumen": "FUE (+10), AGI (+5), CON (+10), I (+5), las demás (+0)",
            "bonos_carac": {"fuerza": 10, "agilidad": 5, "constitucion": 10, "inteligencia": 0, "intuicion": 5, "presencia": 0},
            "raza_ejemplo": "Campesinos",
            "suposiciones": [
                "Raza base de ejemplo: Campesinos (humanos).",
                "Historial: 1) Arma principal +10; 2) Reflejos rápidos (+5 BD/+5 BO); 3) 30 mo; 4) Secundaria a grado 5; 5) Característica +2.",
            ],
            "valores": {
                "sin_armadura": [10, 10, 15, 15, 15, 15, 15, 15, 15, 15],
                "cuero": [-5, -5, 0, 5, 5, 5, 5, 5, 5, 5],
                "cuero_endurecido": [-10, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                "cota_de_malla": [-30, -30, -30, -25, -20, -15, -5, 0, 0, 0],
                "coraza": [-75, -75, -75, -75, -75, -75, -75, -45, -35, -25],
                "bonificacion_defensiva": [10, 10, 10, 10, 10, 10, 10, 10, 10, 10],
                "arma_principal": [42, 54, 66, 78, 85, 89, 93, 97, 101, 105],
                "arma_secundaria": [22, 29, 36, 43, 50, 57, 64, 71, 78, 82],
                "arma_terciaria": [17, 19, 21, 23, 30, 37, 44, 51, 58, 65],
                "otras_armas": [-8, -6, -4, -2, 0, 2, 4, 6, 8, 10],
                "trepar": [13, 21, 29, 37, 45, 53, 61, 69, 77, 85],
                "montar": [18, 26, 34, 42, 50, 58, 66, 74, 82, 87],
                "nadar": [13, 16, 19, 22, 25, 28, 31, 34, 37, 40],
                "rastrear": [8, 16, 24, 32, 40, 48, 56, 64, 72, 80],
                "emboscar": [0, 0, 1, 2, 2, 2, 3, 4, 5, 6],
                "acechar_esconderse": [12, 19, 26, 33, 40, 47, 54, 61, 68, 72],
                "abrir_cerraduras": [5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
                "desactivar_trampas": [-20, 10, 10, 10, 10, 10, 10, 10, 10, 10],
                "leer_runas": [-25, -25, -25, -25, 5, 5, 5, 5, 5, 5],
                "usar_objetos": [-20, -20, -20, -20, -20, 10, 10, 10, 10, 10],
                "sortilegios_dirigidos": [-20, -20, -20, -20, -20, -20, -20, -20, -20, -20],
                "percepcion": [12, 19, 26, 33, 40, 47, 54, 61, 68, 72],
                "desarrollo_fisico": [32, 37, 43, 48, 54, 59, 65, 70, 76, 81],
                "sortilegios_base": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                "num_idiomas": [2, 2, 2, 2, 3, 3, 3, 3, 3, 4],
                "num_listas_sortilegios": [0, 1, 1, 1, 2, 2, 3, 4, 4, 5],
            },
        },
        "Bardo": {
            "caracs_resumen": "AGI (+5), INT (+10), I (+5), PRE (+10), las demás (+0)",
            "bonos_carac": {"fuerza": 0, "agilidad": 5, "constitucion": 0, "inteligencia": 10, "intuicion": 5, "presencia": 10},
            "raza_ejemplo": "Burgueses",
            "suposiciones": [
                "Raza base de ejemplo: Burgueses (humanos).",
                "Historial: 1) Sumando de sortilegios +2; 2) Lista de sortilegios adicional; 3) 30 mo; 4) Secundaria a grado 5; 5) Característica +2.",
            ],
            "valores": {
                "sin_armadura": [10, 10, 10, 10, 10, 10, 10, 10, 10, 10],
                "cuero": [-35, -35, -35, -35, -35, -35, -35, -35, -35, -35],
                "cuero_endurecido": [-50, -50, -50, -50, -50, -50, -50, -50, -50, -50],
                "cota_de_malla": [-70, -70, -70, -70, -70, -70, -70, -70, -70, -70],
                "coraza": [-85, -85, -85, -85, -85, -85, -85, -85, -85, -85],
                "bonificacion_defensiva": [5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
                "arma_principal": [11, 17, 23, 29, 35, 41, 47, 53, 59, 62],
                "arma_secundaria": [16, 22, 28, 34, 40, 46, 52, 58, 64, 67],
                "arma_terciaria": [-25, -25, -25, -25, -25, -25, -25, -25, -25, -25],
                "otras_armas": [-25, -25, -25, -25, -25, -25, -25, -25, -25, -25],
                "trepar": [6, 7, 13, 19, 25, 31, 37, 43, 49, 55],
                "montar": [6, 12, 13, 19, 25, 31, 37, 43, 49, 55],
                "nadar": [6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
                "rastrear": [11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
                "emboscar": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                "acechar_esconderse": [16, 17, 23, 29, 30, 36, 42, 43, 49, 55],
                "abrir_cerraduras": [16, 22, 23, 29, 30, 36, 42, 43, 49, 55],
                "desactivar_trampas": [-19, 12, 18, 19, 25, 31, 32, 38, 44, 45],
                "leer_runas": [21, 27, 33, 39, 45, 51, 57, 63, 69, 72],
                "usar_objetos": [16, 22, 28, 34, 40, 46, 52, 58, 64, 67],
                "sortilegios_dirigidos": [-19, -18, 13, 14, 15, 16, 17, 18, 19, 20],
                "percepcion": [16, 22, 28, 34, 40, 46, 52, 58, 64, 67],
                "desarrollo_fisico": [16, 22, 27, 33, 38, 44, 49, 55, 60, 66],
                "sortilegios_base": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
                "num_idiomas": [3, 3, 4, 4, 5, 5, 6, 6, 7, 7],
                "num_listas_sortilegios": [1, 2, 3, 3, 4, 5, 5, 6, 7, 8],
            },
        },
        "Mago": {
            "caracs_resumen": "AGI (+5), INT (+15), I (+5), PRE (+5), las demás (+0)",
            "bonos_carac": {"fuerza": 0, "agilidad": 5, "constitucion": 0, "inteligencia": 15, "intuicion": 5, "presencia": 5},
            "raza_ejemplo": "Burgueses",
            "suposiciones": [
                "Raza base de ejemplo: Burgueses (humanos).",
                "Historial: 1) Sumando de sortilegios +2; 2) Lista de sortilegios adicional; 3) 30 mo; 4) Secundaria a grado 5; 5) Característica +2.",
            ],
            "valores": {
                "sin_armadura": [10, 10, 10, 10, 10, 10, 10, 10, 15, 15],
                "cuero": [-35, -35, -35, -35, -35, -35, -35, -35, -35, -35],
                "cuero_endurecido": [-50, -50, -50, -50, -50, -50, -50, -50, -50, -50],
                "cota_de_malla": [-70, -70, -70, -70, -70, -70, -70, -70, -70, -70],
                "coraza": [-85, -85, -85, -85, -85, -85, -85, -85, -85, -85],
                "bonificacion_defensiva": [5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
                "arma_principal": [5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
                "arma_secundaria": [10, 10, 10, 10, 10, 10, 10, 10, 10, 10],
                "arma_terciaria": [-25, -25, -25, -25, -25, -25, -25, -25, -25, -25],
                "otras_armas": [-25, -25, -25, -25, -25, -25, -25, -25, -25, -25],
                "trepar": [10, 10, 10, 10, 10, 10, 10, 10, 10, 10],
                "montar": [10, 10, 10, 10, 10, 10, 10, 10, 10, 10],
                "nadar": [10, 10, 10, 10, 10, 10, 10, 10, 10, 10],
                "rastrear": [20, 20, 20, 20, 20, 20, 20, 20, 20, 20],
                "emboscar": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                "acechar_esconderse": [-20, -20, 10, 10, 10, 10, 10, 10, 10, 10],
                "abrir_cerraduras": [-10, -10, -10, -10, 20, 20, 20, 20, 20, 20],
                "desactivar_trampas": [-20, -20, -20, -20, -20, -20, 10, 10, 10, 10],
                "leer_runas": [27, 34, 41, 48, 55, 62, 69, 81, 87, 91],
                "usar_objetos": [17, 24, 31, 38, 45, 57, 69, 73, 77, 81],
                "sortilegios_dirigidos": [18, 31, 44, 57, 70, 75, 80, 85, 90, 95],
                "percepcion": [15, 15, 15, 15, 15, 15, 15, 15, 15, 20],
                "desarrollo_fisico": [16, 22, 27, 33, 38, 44, 49, 55, 60, 66],
                "sortilegios_base": [2, 4, 6, 8, 10, 12, 14, 16, 18, 20],
                "num_idiomas": [3, 3, 3, 4, 4, 4, 5, 5, 5, 6],
                "num_listas_sortilegios": [2, 3, 5, 6, 7, 9, 10, 11, 13, 14],
            },
        },
        "Animista": {
            "caracs_resumen": "FUE (+5), AGI (+5), INT (+5), I (+15), las demás (+0)",
            "bonos_carac": {"fuerza": 5, "agilidad": 5, "constitucion": 0, "inteligencia": 5, "intuicion": 15, "presencia": 0},
            "raza_ejemplo": "Campesinos",
            "suposiciones": [
                "Raza base de ejemplo: Campesinos (humanos).",
                "Historial: 1) Sumando de sortilegios +2; 2) Lista de sortilegios adicional; 3) 30 mo; 4) Secundaria a grado 5; 5) Característica +2.",
            ],
            "valores": {
                "sin_armadura": [15, 15, 15, 15, 15, 15, 15, 15, 15, 15],
                "cuero": [-5, -5, -5, -5, -5, 0, 5, 5, 5, 5],
                "cuero_endurecido": [-20, -15, -10, -5, 0, 0, 0, 0, 0, 0],
                "cota_de_malla": [-35, -35, -35, -35, -35, -35, -35, -35, -35, -35],
                "coraza": [-80, -80, -80, -80, -80, -80, -80, -80, -80, -80],
                "bonificacion_defensiva": [5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
                "arma_principal": [15, 20, 25, 30, 35, 40, 45, 50, 55, 57],
                "arma_secundaria": [15, 20, 25, 30, 35, 40, 45, 50, 55, 57],
                "arma_terciaria": [10, 10, 10, 10, 10, 10, 10, 10, 10, 10],
                "otras_armas": [-20, -20, -20, -20, -20, -20, -20, -20, -20, -20],
                "trepar": [11, 12, 18, 24, 25, 31, 37, 38, 44, 50],
                "montar": [21, 27, 28, 34, 40, 41, 47, 53, 59, 65],
                "nadar": [11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
                "rastrear": [11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
                "emboscar": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                "acechar_esconderse": [5, 5, 10, 15, 20, 25, 30, 35, 40, 45],
                "abrir_cerraduras": [10, 10, 10, 10, 10, 10, 10, 10, 10, 10],
                "desactivar_trampas": [-10, 20, 20, 20, 20, 20, 20, 20, 20, 20],
                "leer_runas": [11, 12, 18, 24, 30, 36, 42, 48, 54, 60],
                "usar_objetos": [21, 27, 28, 34, 40, 46, 52, 58, 64, 70],
                "sortilegios_dirigidos": [-18, 14, 21, 23, 25, 27, 29, 31, 33, 35],
                "percepcion": [21, 27, 33, 34, 40, 46, 47, 53, 59, 65],
                "desarrollo_fisico": [16, 22, 27, 33, 38, 44, 49, 55, 60, 66],
                "sortilegios_base": [2, 4, 6, 8, 10, 12, 14, 16, 18, 20],
                "num_idiomas": [2, 2, 2, 3, 3, 3, 4, 4, 4, 5],
                "num_listas_sortilegios": [2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
            },
        },
    },
}


# ==============================================================================
# DETALLES DE LAS 40 LISTAS DE SORTILEGIOS (Sección 7, Págs. 67-85)
# ==============================================================================
def _build_lista(cat, dom, pag, resumen, items):
    return {
        "categoria": cat,
        "dominio": dom,
        "pagina": pag,
        "resumen": resumen,
        "sortilegios": [
            {"nivel": nv, "nombre": nom, "clase": cl, "area": ar, "duracion": dur, "alcance": alc, "efecto": ef}
            for (nv, nom, cl, ar, dur, alc, ef) in items
        ],
    }


DETALLES_LISTAS_SORTILEGIOS = {
    # 7.11 Listas abiertas de sortilegios de la Esencia (Págs. 67-71)
    "Enaltecimiento físico": _build_lista(
        "Abierta de Esencia", "Esencia", 67,
        "Resistencia a calor/frío, sentidos agudizados, equilibrio, infravisión y respiración bajo el agua o gases.",
        [
            (1, "Resistencia al calor", "U", "1 blanco", "1 min./nivel", "3 m.", "Protege del calor natural hasta 93 °C, +10 TR calor y -10 a ataques de fuego/calor."),
            (2, "Resistencia al frío", "U", "1 blanco", "1 min./nivel", "3 m.", "Protege del frío natural hasta -27 °C y modifica +10/-10 los ataques y TR de frío."),
            (3, "Oído aguzado", "U", "1 blanco", "10 min./nivel", "3 m.", "Duplica la capacidad auditiva del blanco."),
            (4, "Equilibrio*", "U*", "1 blanco", "varía", "3 m.", "Suma +50 a todas las tiradas de maniobra lenta (como andar sobre una barra estrecha)."),
            (5, "Infravisión", "U", "1 blanco", "10 min./nivel", "3 m.", "Permite ver hasta 30 m en oscuridad normal (noche o estancias oscuras) como de día."),
            (6, "Visión lateral", "U", "1 blanco", "10 min./nivel", "3 m.", "Campo de visión de 300° (ve todo salvo justo detrás)."),
            (7, "Sonoridad", "U", "1 blanco", "10 min./nivel", "3 m.", "Triplica el volumen de la voz del blanco."),
            (8, "Visión acuática", "U", "1 blanco", "10 min./nivel", "3 m.", "Permite ver hasta 30 m bajo el agua, incluso en aguas turbias."),
            (9, "Respirar en el agua", "U", "1 blanco", "10 min./nivel", "3 m.", "El blanco respira bajo el agua (pero no en aire normal mientras dura)."),
            (10, "Respirar gases", "U", "1 blanco", "10 min./nivel", "3 m.", "El blanco respira cualquier gas como si fuera aire normal."),
        ],
    ),
    "Mano de la Esencia": _build_lista(
        "Abierta de Esencia", "Esencia", 68,
        "Telequinesis, vibraciones, escudo de fuerza (+25 BD) y desvío de proyectiles u hojas.",
        [
            (1, "Vibraciones", "F", "hasta 2,5 kg", "1 min./nivel", "30 m.", "Hace vibrar un objeto hasta 2,5 kg; quien lo empuña debe pasar TR o lo suelta cada asalto."),
            (2, "Escudo*", "F*", "uno mismo", "1 min./nivel", "uno mismo", "Crea un escudo de fuerza equivalente a un escudo normal (-25 a ataques CaC/proyectil si no usa otro)."),
            (3, "Retención", "F", "hasta 2,5 kg", "1 min./nivel", "30 m.", "Ejerce una presión de 2,5 kg en una dirección sobre persona u objeto."),
            (4, "Telequinesis", "F", "hasta 2,5 kg", "1 min./nivel", "30 m.", "Mueve hasta 2,5 kg a 30 cm/s con concentración."),
            (5, "Desviación*", "F*", "1 proyectil", "-", "30 m.", "Resta 100 a la tirada de ataque de un proyectil que pase a 30 m."),
            (6, "Vibraciones (10 kg)", "F", "hasta 10 kg", "1 min./nivel", "30 m.", "Como Vibraciones (niv. 1), hasta 10 kg de masa."),
            (7, "Desvío de hoja*", "F*", "1 ataque CaC", "-", "30 m.", "Como Desviación, contra un ataque cuerpo a cuerpo (-100 BO)."),
            (8, "Retención (10 kg)", "F", "hasta 10 kg", "1 min./nivel", "30 m.", "Como Retención (niv. 3), hasta 10 kg."),
            (9, "Telequinesis (10 kg)", "F", "hasta 10 kg", "1 min./nivel", "30 m.", "Como Telequinesis (niv. 4), hasta 10 kg."),
            (10, "Puntería*", "F*", "1 proyectil", "1 asalto", "contacto", "Suma +50 a la tirada de ataque de un proyectil mientras se concentra y toca al tirador."),
        ],
    ),
    "Ilusiones": _build_lista(
        "Abierta de Esencia", "Esencia", 68,
        "Espejismos sensoriales, invisibilidad personal o de área y fantasmas móviles sin TR.",
        [
            (1, "Espejismo sonoro", "E", "3 m. R", "10 min./nivel", "30 m.", "Crea sonidos sencillos e inmóviles o amortigua sonidos normales hasta nivel de conversación."),
            (2, "Inadvertido", "E", "1 blanco", "máx. 24 horas", "3 m.", "Vuelve invisible al blanco hasta 24 h o hasta recibir golpe violento o atacar."),
            (3, "Espejismo lumínico", "E", "3 m. R", "10 min./nivel", "30 m.", "Imagen inmóvil y sencilla o amortiguación de luces normales."),
            (4, "Invisibilidad", "E", "1 blanco", "máx. 24 horas", "3 m.", "Como Inadvertido, manteniendo invisibles objetos a menos de 30 cm del blanco."),
            (5, "Espejismo gustativo/olfativo", "E", "3 m. R", "1 min./nivel", "30 m.", "Crea o amortigua sabores y olores sencillos en 3 m de radio."),
            (6, "Ilusión II", "E", "varía", "varía", "varía", "Imagen/escena sencilla inmóvil con opción extra: +1 sentido, doble duración, doble alcance o doble radio."),
            (7, "Fantasma I", "E", "3 m. R", "10 min./nivel", "30 m.", "Imagen de objeto o ser móvil mientras mantiene concentración."),
            (8, "Invisibilidad (área)", "E", "3 m. R", "máx. 24 horas", "3 m.", "Hace invisibles todos los seres y objetos dentro de una esfera de 3 m de radio."),
            (9, "Ilusión III", "E", "varía", "varía", "varía", "Como Ilusión II, pudiendo elegir DOS opciones adicionales."),
            (10, "Fantasma II", "E", "varía", "varía", "varía", "Como Fantasma I más una opción de Ilusión II, o permite mover dos imágenes a la vez."),
        ],
    ),
    "Vías de apertura": _build_lista(
        "Abierta de Esencia", "Esencia", 69,
        "Cerrar, atrancar, analizar o abrir mágicamente cerraduras, trampas y puertas.",
        [
            (1, "Cierre", "F", "1 cerradura", "-", "30 m.", "Cierra una cerradura visible dentro de 30 m."),
            (2, "Cierre mágico", "F", "1 puerta", "1 min./nivel", "contacto", "Cierra mágicamente una puerta o contenedor (solo se abre rompiéndolo o disipándolo)."),
            (3, "Conocimiento de cerraduras", "I", "1 cerradura", "-", "contacto", "+20 al abrir la cerradura analizada y +10 a describirla."),
            (4, "Apertura I", "F", "1 cerradura", "-", "contacto", "20% de abrir cerradura normal y 45% un Cierre Mágico (10% si falla de activar trampa)."),
            (5, "Conocimiento de trampas", "I", "1 trampa", "-", "contacto", "Como Conocimiento de cerraduras (+20/+10), aplicado a desactivar trampas."),
            (6, "Desactivar I", "F", "1 trampa", "-", "contacto", "Como Apertura I, aplicado a desactivar trampas (20%/45%)."),
            (7, "Atascar", "F", "1 puerta", "P", "15 m.", "Dilata y atasca una puerta en su marco según tirada 1-100."),
            (8, "Debilitar", "F", "1 puerta", "P", "15 m.", "Reduce en un 50% la resistencia estructural de una puerta."),
            (9, "Apertura II", "F", "1 cerradura", "-", "contacto", "Como Apertura I, pero 40% en cerradura normal y 90% en Cierre Mágico."),
            (10, "Quitapuertas", "F", "1 puerta", "P", "3 m.", "Volatiliza una puerta no mágica de hasta 15 cm de espesor."),
        ],
    ),
    "Vías de los sortilegios": _build_lista(
        "Abierta de Esencia", "Esencia", 69,
        "Reserva de conjuros, runas en pergamino, cancelar o disipar Esencia/Canalización y signo de aturdimiento.",
        [
            (1, "Reserva de sortilegio", "U", "1 sortilegio", "varía", "uno mismo", "Guarda un sortilegio lanzado justo después para dispararlo en cualquier momento sin penalización."),
            (2, "Cancelar Esencia*", "F*", "uno mismo", "C", "uno mismo", "Obliga al atacante de Esencia a superar una TR para que su conjuro surta efecto."),
            (3, "Runas I", "F", "1 hoja/pergamino", "varía", "contacto", "Inscribe en papel rúnico un sortilegio de 1.º nivel para lanzarlo una vez."),
            (4, "Cancelar Canalización*", "F*", "uno mismo", "C", "uno mismo", "Igual que Cancelar Esencia, contra ataques de Canalización."),
            (5, "Runas II", "F", "1 hoja/pergamino", "varía", "contacto", "Inscribe sortilegios de 1.º o 2.º nivel."),
            (6, "Disipar Esencia*", "F*", "3 m. R", "C", "uno mismo", "Como Cancelar Esencia en 3 m de radio; los conjuros activos hacen TR +30 o se anulan."),
            (7, "Runas III", "F", "1 hoja/pergamino", "varía", "contacto", "Inscribe sortilegios de 1.º, 2.º o 3.º nivel."),
            (8, "Disipar Canalización*", "F*", "3 m. R", "C", "uno mismo", "Como Disipar Esencia, afectando al dominio de Canalización."),
            (9, "Runas V", "F", "1 hoja/pergamino", "varía", "contacto", "Inscribe sortilegios de nivel 1 a 5."),
            (10, "Signo de aturdimiento", "F", "30 dm²", "varía", "contacto", "Graba un signo activable por tiempo, sonido, movimiento, contacto o lectura; aturde 10 min./10 ptos. fallo TR."),
        ],
    ),
    "Vías de la Esencia": _build_lista(
        "Abierta de Esencia", "Esencia", 70,
        "Detección mágica, lectura de idiomas desconocidos, detectar lo invisible, trampas y análisis de objetos.",
        [
            (1, "Detectar Esencia", "P", "1,5 m. R", "1 min./nivel", "30 m.", "Detecta objetos o sortilegios activos de Esencia."),
            (2, "Análisis de texto I", "I", "texto", "1 min./nivel", "uno mismo", "Permite entender conceptos elementales de un texto en idioma desconocido."),
            (3, "Detectar Canalización", "P", "1,5 m. R", "1 min./nivel", "30 m.", "Detecta objetos o sortilegios activos de Canalización."),
            (4, "Detectar lo invisible", "P", "1,5 m. R", "1 min./nivel", "30 m.", "Detecta seres/objetos invisibles (permite atacarles con -50)."),
            (5, "Detectar trampas", "P", "1,5 m. R", "1 min./nivel", "30 m.", "75% de probabilidad de detectar trampas en el área."),
            (6, "Análisis de texto II", "I", "texto", "1 min./nivel", "uno mismo", "Comprensión técnica completa (sin modismos ni referencias sutiles)."),
            (7, "Detectar el mal", "P", "1,5 m. R", "1 min./nivel", "30 m.", "Detecta si un ser u objeto es maligno o fue usado para el mal."),
            (8, "Localización", "P", "1 blanco", "1 min./nivel", "30 m.", "Indica distancia y dirección a un lugar u objeto conocido o descrito en detalle."),
            (9, "Percibir poder", "P", "1,5 m. R", "1 min./nivel", "30 m.", "Indica el nivel o potencia mágica del objeto/persona que lanzó un sortilegio."),
            (10, "Indagación", "I", "1 objeto", "-", "contacto", "Revela detalles significativos sobre propósito y construcción de un objeto."),
        ],
    ),
    "Dominio espiritual": _build_lista(
        "Abierta de Esencia", "Esencia", 70,
        "Control mental básico: dormir enemigos, encantar semejantes, confusión, sugestión y búsqueda.",
        [
            (1, "Dormir V", "F", "varía", "varía", "30 m.", "Duerme blancos visibles hasta un total de 5 niveles."),
            (2, "Encantar semejante", "F", "1 blanco", "1 hora/nivel", "30 m.", "El blanco humanoide cree que quien lanza el sortilegio es buen amigo."),
            (3, "Dormir VII", "F", "varía", "varía", "30 m.", "Duerme hasta 7 niveles de criaturas visibles."),
            (4, "Confusión", "F", "1 blanco", "varía", "30 m.", "Incapacita al blanco para decidir/iniciar acciones (1 asalto/5 ptos. fallo TR)."),
            (5, "Sugestión", "F", "1 blanco", "varía", "3 m.", "El blanco realiza un acto sugerido que no le resulte completamente extraño."),
            (6, "Dormir X", "F", "varía", "varía", "30 m.", "Duerme hasta 10 niveles de criaturas visibles."),
            (7, "Retener semejante", "F", "1 blanco", "C", "30 m.", "Reduce a un blanco humanoide al 25% de actividad mientras se concentra."),
            (8, "Señor de semejante", "F", "1 blanco", "10 min./nivel", "15 m.", "Obediencia completa mediante cualquier número de sugestiones no extrañas."),
            (9, "Encantamiento verdadero", "F", "1 blanco", "1 hora/nivel", "30 m.", "Como Encantar semejante, aplicable a cualquier criatura viva sensible."),
            (10, "Búsqueda", "F", "1 blanco", "varía", "3 m.", "Impone una misión; si falla recibe una penalización elegida por el DJ."),
        ],
    ),
    "Percepciones de la Esencia": _build_lista(
        "Abierta de Esencia", "Esencia", 71,
        "Familiar animal, detección de presencia por radio, escucha y visión a distancia y telepatía.",
        [
            (1, "Familiar", "P", "1 blanco", "P", "contacto", "Sintoniza con un animal pequeño (<=10% masa) para ver/sentir por él hasta 15 m/nivel."),
            (2, "Presencia I*", "P*", "3 m. R", "1 asalto/nivel", "uno mismo", "Advierte todos los seres vivos/inteligentes en 3 m de radio."),
            (3, "Escuchar", "U", "varía", "1 min./nivel", "3 m.", "Escucha como si estuviera en un punto situado hasta 3 m."),
            (4, "Presencia III*", "P*", "9 m. R", "1 asalto/nivel", "uno mismo", "Como Presencia I, radio de alerta de 9 m."),
            (5, "Gran oído", "U", "varía", "1 min./nivel", "30 m.", "Como Escuchar, moviendo el punto de escucha hasta 30 m (3 m/asalto)."),
            (6, "Observar", "U", "varía", "1 min./nivel", "3 m.", "Como Escuchar, pero viendo desde el punto fijado."),
            (7, "Ojo avizor", "U", "varía", "1 min./nivel", "30 m.", "Como Gran oído, viendo desde el punto móvil hasta 30 m."),
            (8, "Vigilar", "U", "varía", "1 min./nivel", "30 m.", "Permite escuchar y ver simultáneamente hasta 30 m."),
            (9, "Presencia V*", "P*", "15 m. R", "1 asalto/nivel", "uno mismo", "Como Presencia I, radio de alerta de 15 m."),
            (10, "Telepatía", "P", "1 blanco", "1 asalto/nivel", "3 m.", "Lee pensamientos superficiales del blanco."),
        ],
    ),

    # 7.12 Listas de sortilegios solo para Magos (Págs. 71-75)
    "Ley de la tierra": _build_lista(
        "Mago", "Esencia", 71,
        "Manipulación de tierra y piedra: cuerdas animadas, muros de tierra/piedra, grietas y transmutación.",
        [
            (1, "Cuerda encantada", "F", "una cuerda", "C", "3 m./nivel", "Mueve una cuerda en toda su longitud y permite hacer nudos."),
            (2, "Aflojar tierra", "F", "3 m³", "P", "30 m.", "Hace que 3 m³ de tierra queden como recién arados."),
            (3, "Pulverizar piedra", "F", "5x5x5 cm", "-", "30 m.", "Convierte un fragmento de piedra (no encantada) en polvo."),
            (4, "Muro de tierra", "E", "3x3x0,45 m", "1 min./nivel", "30 m.", "Crea muro sólido de tierra apisonada de 3x3 m."),
            (5, "Invocar grietas", "F", "27 m³", "-", "30 m.", "Extiende al máximo grietas ya existentes en materia inerte."),
            (6, "Muro de piedra", "E", "3x3x0,3 m", "1 min./nivel", "30 m.", "Crea muro resistente de piedra de 3x3x0,30 m."),
            (7, "Piedra en tierra", "F", "3 m³", "P", "30 m.", "Transforma 3 m³ de piedra en tierra apisonada en 3 asaltos."),
            (8, "Muro de tierra verdadero", "E", "3x3x0,3 m", "P", "30 m.", "Como Muro de tierra, de duración permanente."),
            (9, "Tierra en barro", "F", "3 m³", "P", "30 m.", "Transforma 3 m³ de tierra en barro blando."),
            (10, "Tierra en piedra", "F", "3 m³", "P", "30 m.", "Transforma tierra apisonada en piedra y tierra suelta en grava."),
        ],
    ),
    "Ley del hielo": _build_lista(
        "Mago", "Esencia", 72,
        "Ataques de rayo/bola de frío, congelación y muros o círculos de hielo.",
        [
            (1, "Congelar líquido", "F", "30 dm³/nivel", "P", "3 m.", "Congela líquidos inanimados hasta -34 °C."),
            (2, "Enfriar sólido", "F", "30 dm³/nivel", "24 horas", "3 m.", "Enfría sólidos no metálicos hasta -29 °C."),
            (3, "Muro frío", "E", "3x3x0,30 m", "1 asalto/nivel", "30 m.", "Muro transparente de intenso frío; quien lo atraviesa sufre crítico A de frío (sin TR)."),
            (4, "Enfriar aire", "E", "30 m³/nivel", "1 hora", "30 m.", "Enfría aire en recinto cerrado hasta -29 °C."),
            (5, "Helar sólido", "F", "30 dm³/nivel", "1 hora", "3 m.", "Enfría sólido hasta -129 °C."),
            (6, "Rayo de hielo", "E", "1 blanco", "-", "30 m.", "Rayo elemental de hielo (Tabla de Ataques de Rayo)."),
            (7, "Bola de frío (6 m.)", "E", "6 m. R", "-", "30 m.", "Bola elemental de frío de 6 m de radio (Tabla de Ataques de Bola)."),
            (8, "Muro de hielo", "E", "3x3x0,3 m", "P", "30 m.", "Muro sólido de hielo permanente (100 PV)."),
            (9, "Invocar frío", "E", "6x6x6 m", "1 asalto/nivel", "3 m.", "Cubo de frío de 6x6x6 m que inflige críticos por frío."),
            (10, "Círculo de frío", "E", "6 m.Rx6x0,3 m", "1 asalto/nivel", "uno mismo", "Círculo protector/dañino de frío de 6 m de alto en torno al lanzador."),
        ],
    ),
    "Ley de la luz": _build_lista(
        "Mago", "Esencia", 72,
        "Proyección de luz, rayos eléctricos y relámpagos, destellos cegadores/aturdidores y oscuridad.",
        [
            (1, "Proyección de luz", "F", "rayo de 15 m", "10 min./nivel", "uno mismo", "Haz de luz de 15 m desde la palma (como linterna)."),
            (2, "Rayo de descarga", "E", "1 blanco", "-", "30 m.", "Rayo cargado eléctricamente hasta 30 m (Tabla de Ataques de Rayo)."),
            (3, "Luz I", "F", "3 m. R", "10 min./nivel", "contacto", "Ilumina un radio de 3 m en torno al punto tocado."),
            (4, "Sombra", "F", "30 m. R", "10 min./nivel", "30 m.", "Acentúa sombras y otorga +25 a esconderse."),
            (5, "Luz repentina", "F", "3 m. R", "-", "30 m.", "Destello intenso; aturde 1 asalto por cada 5 ptos. de fallo de TR."),
            (6, "Oscuridad", "F", "3 m. R", "10 min./nivel", "contacto", "Oscuridad de noche sin luna en 3 m de radio."),
            (7, "Luz V", "F", "15 m. R", "10 min./nivel", "contacto", "Como Luz I, radio ajustable hasta 15 m."),
            (8, "Rayo de descarga (100 m.)", "E", "1 blanco", "-", "100 m.", "Como Rayo de descarga, con alcance de 100 m."),
            (9, "Oscuridad (15 m.)", "F", "15 m. R", "10 min./nivel", "contacto", "Como Oscuridad, radio ajustable hasta 15 m."),
            (10, "Relámpago", "E", "1 blanco", "-", "30 m.", "Lanza un potente relámpago de ataque (Tabla de Ataques de Rayo)."),
        ],
    ),
    "Ley del fuego": _build_lista(
        "Mago", "Esencia", 73,
        "Combustión, muros y auras de llamas, rayos ígneos y bolas de fuego.",
        [
            (1, "Hervir líquido", "F", "30 dm³/nivel", "P", "3 m.", "Calienta un líquido inerte hasta su punto de ebullición."),
            (2, "Calentar sólido", "F", "30 dm³/nivel", "24 horas", "3 m.", "Calienta sólido inerte no metálico hasta 38 °C."),
            (3, "Combustión de madera", "F", "30 cm. R", "-", "30 cm.", "Enciende madera o materia orgánica inerte a 30 cm."),
            (4, "Muro de fuego", "E", "3x3x0,15 m", "1 asalto/nivel", "30 m.", "Muro opaco de fuego; atravesarlo inflige crítico A de calor (sin TR)."),
            (5, "Caldear sólido", "F", "30 dm³/nivel", "1 hora", "3 m.", "Caldea sólido inerte hasta 260 °C."),
            (6, "Rayo ígneo", "E", "1 blanco", "-", "30 m.", "Rayo elemental de fuego hasta 30 m (Tabla de Ataques de Rayo)."),
            (7, "Invocar llamas", "E", "3x3x3 m", "1 asalto/nivel", "3 m.", "Cubo opaco de llamas; atravesarlo inflige crítico A de calor (sin TR)."),
            (8, "Bola de fuego", "E", "3 m. R", "-", "30 m.", "Estalla bola de fuego de 3 m de radio (Tabla de Ataques de Bola)."),
            (9, "Aura de llamas", "E", "1 objeto", "1 asalto/nivel", "contacto", "Rodea objeto/arma en fuego; inflige crítico B de calor adicional."),
            (10, "Círculo flamígero", "E", "3 m. R", "1 asalto/nivel", "uno mismo", "Círculo de llamas de 3 m alrededor del lanzador."),
        ],
    ),
    "Puente sublime": _build_lista(
        "Mago", "Esencia", 73,
        "Saltos prodigiosos, caídas seguras, levitación, vuelo, portales a través de muros y teletransporte.",
        [
            (1, "Saltar*", "U*", "1 blanco", "1 asalto", "30 m.", "Salta 15 m horizontales o 6 m verticales en el asalto."),
            (2, "Caer*", "U*", "1 blanco", "hasta aterrizar", "30 m.", "Aterriza ileso de caídas de hasta 6 m/nivel (o resta esa distancia)."),
            (3, "Salir (30 m.)", "U", "1 blanco", "-", "3 m.", "Teletransporta en línea recta sin obstáculos hasta 30 m."),
            (4, "Levitar", "U", "1 blanco", "1 min./nivel", "3 m.", "Mueve verticalmente al blanco a 3 m/asalto."),
            (5, "Volar (23 m./asalto)", "U", "1 blanco", "1 min./nivel", "3 m.", "Vuelo completo hasta 23 m/asalto (unos 8 km/h)."),
            (6, "Portal", "U", "90x180x90 cm", "1 asalto/nivel", "contacto", "Abre paso transitable en cualquier superficie sólida."),
            (7, "Volar (45 m./asalto)", "U", "1 blanco", "1 min./nivel", "3 m.", "Vuelo hasta 45 m/asalto."),
            (8, "Luenga puerta (30 m.)", "U", "1 blanco", "-", "3 m.", "Teletransporte de hasta 30 m atravesando obstáculos."),
            (9, "Salir (100 m.)", "U", "1 blanco", "-", "3 m.", "Teletransporte en línea recta hasta 100 m."),
            (10, "Teletransportar", "U", "1 blanco", "-", "3 m.", "Teletransporte de hasta 15 km/nivel (con probabilidad de error si no conoce el destino)."),
        ],
    ),
    "Ley del agua": _build_lista(
        "Mago", "Esencia", 74,
        "Condensación, niebla, muros y rayos de agua, purificación y calma de tempestades.",
        [
            (1, "Condensación", "F", "-", "P", "contacto", "Condensa 30 dm³ de agua de la atmósfera."),
            (2, "Invocar niebla", "F", "3 m. R/nivel", "P", "3 m./nivel", "Niebla espesa que dificulta visión y resta 50 a ataques de proyectil."),
            (3, "Muro de agua", "E", "3x3x0,3 m", "C", "30 m.", "Muro líquido; maniobra -40 para cruzar y -80 a ataques a través."),
            (4, "Rayo de agua", "E", "1 blanco", "-", "30 m.", "Rayo elemental de agua hasta 30 m (Tabla de Ataques de Rayo)."),
            (5, "Disipar niebla", "F", "3 m. R", "P", "30 m.", "Disipa la niebla en el área."),
            (6, "Calmar aguas", "F", "30 m. R", "C", "30 m.", "Calma olas (reduce hasta 6 m en el centro)."),
            (7, "Muro de agua verdadero", "E", "3x3x0,3 m", "1 min./nivel", "30 m.", "Como Muro de agua sin necesidad de concentración."),
            (8, "Purificar agua", "F", "30 m³/nivel", "P", "30 m.", "Elimina sedimentos y sustancias disueltas."),
            (9, "Rayo de agua (100 m.)", "E", "1 blanco", "-", "100 m.", "Como Rayo de agua con 100 m de alcance."),
            (10, "Invocar lluvia", "F", "30 m. R/nivel", "10 min./nivel", "30 m./nivel", "Provoca lluvia si existen nubes al aire libre."),
        ],
    ),
    "Cambios vitales": _build_lista(
        "Mago", "Esencia", 74,
        "Aceleración (Velocidad/Rapidez), esprintar x3/x4, cambio de tamaño y metamorfosis humanoide.",
        [
            (1, "Correr*", "F*", "1 blanco", "10 min./nivel", "3 m.", "Duplica velocidad de carrera sin cansancio mientras no se detenga."),
            (2, "Velocidad I*", "F*", "1 blanco", "1 asalto", "3 m.", "Doble actividad (200%) seguido de tantos asaltos al 50%."),
            (3, "Cambio del propio tamaño", "F", "uno mismo", "1 min./nivel", "uno mismo", "Reduce la propia masa hasta la mitad (o vuelve a su tamaño)."),
            (4, "Esprintar*", "F*", "1 blanco", "10 min./nivel", "3 m.", "Como Correr, a triple velocidad (x3)."),
            (5, "Metamorfosis", "F", "1 blanco", "10 min./nivel", "3 m.", "Cambia apariencia para imitar cualquier raza humanoide (+-10% masa)."),
            (6, "Rapidez I*", "F*", "1 blanco", "1 asalto", "3 m.", "Como Velocidad I, sin penalización posterior al 50%."),
            (7, "Velocidad III*", "F*", "varía", "varía", "3 m.", "3 asaltos repartidos entre blancos a 200% de actividad (luego 50%)."),
            (8, "Supersprint*", "F*", "1 blanco", "10 min./nivel", "3 m.", "Como Correr, a cuádruple velocidad (x4)."),
            (9, "Cambio de tamaño", "F", "1 blanco", "10 min./nivel", "3 m.", "Altera la masa de un blanco en +-10% por nivel."),
            (10, "Rapidez III*", "F*", "varía", "varía", "3 m.", "Como Velocidad III, sin penalización posterior."),
        ],
    ),
    "Ley del viento": _build_lista(
        "Mago", "Esencia", 74,
        "Brisas, muros de aire, detención del viento y nubes aturdidoras o letales.",
        [
            (1, "Invocar brisa", "F", "cono de 6 m", "1 asalto/nivel", "uno mismo", "Brisa en cono que aleja gases y resta 30 a ataques de proyectil."),
            (2, "Muro de aire", "E", "3x3x0,9 m", "C", "30 m.", "Muro de aire denso (maniobra -25 cruzar, ataques -50)."),
            (3, "Condensación", "F", "varía", "varía", "contacto", "Condensa 30 dm³ de agua en manos ahuecadas (1-10 asaltos)."),
            (4, "Nube aturdidora", "F", "1,5 m. R", "6 asaltos", "3 m.", "Nube de gas: crítico C electricidad (as. 1-2), B impacto (3-4), A (5-6)."),
            (5, "Detención del aire", "F", "3 m. R", "C", "30 m.", "Reduce movimiento del aire/viento hasta en 45 km/h en 3 m R."),
            (6, "Nube aturdidora (3 m.)", "F", "3 m. R", "6 asaltos", "6 m.", "Como Nube aturdidora, 3 m de radio y 6 m alcance."),
            (7, "Vacío", "F", "1,5 m. R", "-", "30 m.", "Cuasi vacío súbito: crítico B impacto a quienes estén dentro."),
            (8, "Detención del aire (6 m.)", "F", "6 m. R", "C", "30 m.", "Como Detención del aire, radio de 6 m."),
            (9, "Nube aturdidora (6 m.)", "F", "6 m. R", "6 asaltos", "12 m.", "Como Nube aturdidora, 6 m de radio y 12 m alcance."),
            (10, "Nube mortal", "F", "1,5 m. R", "10 asaltos", "3 m.", "Nube letal: críticos E, D, C, B y A en sucesivos pares de asaltos."),
        ],
    ),

    # 7.13 Listas de sortilegios solo para Bardos (Págs. 75-77)
    "Canciones de control": _build_lista(
        "Bardo", "Esencia", 75,
        "Cantos e interpretaciones que calman, paralizan, aturden, duermen, encantan o borran recuerdos.",
        [
            (1, "Canción tranquilizante", "F", "1 blanco", "C", "15 m.", "Impide al blanco realizar acciones agresivas mientras cante el bardo."),
            (2, "Canción paralizante", "F", "1 blanco", "C", "15 m.", "El blanco solo puede realizar un 25% de sus acciones normales."),
            (3, "Canción aturdidora", "F", "1 blanco", "C", "15 m.", "El blanco queda aturdido mientras dure el canto."),
            (4, "Canción del silencio", "F", "1 blanco", "C", "15 m.", "Impide hablar al blanco mientras cante."),
            (5, "Canción del sueño", "F", "1 blanco", "C", "15 m.", "El blanco cae en un sueño ligero mientras dure el canto."),
            (6, "Canción encantamiento", "F", "1 blanco", "C", "15 m.", "El blanco cree buen amigo al bardo; dura 10 min tras cantar al menos 3 asaltos."),
            (7, "Canción del miedo", "F", "1 blanco", "C", "15 m.", "El blanco teme al bardo e intenta alejarse de él."),
            (8, "Canción tranquilizante verdadera", "F", "1 blanco", "varía", "15 m.", "Efecto dura tras callar tantos asaltos como duró el canto."),
            (9, "Canción aturdidora verdadera", "F", "1 blanco", "varía", "15 m.", "Igual que la anterior, manteniendo aturdido al blanco tras callar."),
            (10, "Canción del olvido", "F", "1 blanco", "P", "15 m.", "Borra recuerdos ocurridos en los últimos días (hasta 1 día/nivel)."),
        ],
    ),
    "Conocimiento de los objetos": _build_lista(
        "Bardo", "Esencia", 75,
        "Tasación, detección y análisis de poderes encantados, maldiciones, origen e historia de objetos.",
        [
            (1, "Tasar joyas y metales", "I", "1 objeto", "-", "contacto", "Determina valor de joyas y metales con margen +-10%."),
            (2, "Tasar objeto", "I", "1 objeto", "-", "contacto", "Tasa cualquier objeto manufacturado (sin propiedades mágicas)."),
            (3, "Detectar poder", "I", "1 objeto", "-", "contacto", "Detecta encantamiento, dominio mágico y potencia de un objeto."),
            (4, "Analizar objeto", "I", "1 objeto", "-", "contacto", "10% por capacidad de revelar sus bonificaciones y conjuros."),
            (5, "Tasar verdadero", "I", "1 objeto", "-", "contacto", "Permite valorar cualquier cosa no mágica (ganado, casas, barcos...)."),
            (6, "Trascendencia", "I", "1 objeto", "-", "contacto", "Revela si el objeto tiene importancia histórica o cultural."),
            (7, "Detectar maldición", "I", "1 objeto", "-", "contacto", "Detecta maldiciones e imagen de quien lo maldijo."),
            (8, "Origen", "I", "1 objeto", "-", "contacto", "Revela raza/naturaleza del creador, lugar (+-100 millas) y fecha (+-100 años)."),
            (9, "Analizar objeto II", "I", "1 objeto", "-", "contacto", "Como Analizar objeto, con 20% por cada capacidad."),
            (10, "Historia", "I", "1 objeto", "-", "contacto", "Visión de un acontecimiento pasado vivido por el objeto."),
        ],
    ),
    "Sabiduría": _build_lista(
        "Bardo", "Esencia", 76,
        "Memoria fotográfica (Estudio I-III), aprendizaje acelerado de idiomas, traducción al vuelo y lectura mental.",
        [
            (1, "Estudio I", "U", "uno mismo", "C", "uno mismo", "Memoria fotográfica de todo lo que aprenda o lea mientras se concentra."),
            (2, "Aprender idioma II", "U", "uno mismo", "C", "uno mismo", "Duplica (x2) la velocidad/eficacia al aprender un idioma."),
            (3, "Conocimiento de idioma", "I", "1 texto", "-", "contacto", "Identifica idioma de un texto, autor conocido o importancia."),
            (4, "Conocimiento de la mente I", "P", "1 blanco", "1 asalto", "15 m.", "10% por dato concreto conocido por el blanco sobre un tema (si falla TR)."),
            (5, "Estudio II", "U", "uno mismo", "C", "uno mismo", "Memoria fotográfica leyendo a doble velocidad."),
            (6, "Oído traductor", "P", "1 orador", "C", "uno mismo", "Comprende al instante a cualquier orador sin importar el idioma."),
            (7, "Aprender idioma III", "U", "uno mismo", "C", "uno mismo", "Triplica (x3) la velocidad al aprender idiomas."),
            (8, "Conocimiento de la mente III", "P", "1 blanco", "1 asalto", "15 m.", "Como Conocimiento de la mente I, con 30% por dato."),
            (9, "Estudio III", "U", "uno mismo", "C", "uno mismo", "Memoria fotográfica leyendo al triple de velocidad."),
            (10, "Origen de un pasaje", "I", "uno mismo", "C", "uno mismo", "Identifica si es traducción, idioma original, época y región."),
        ],
    ),
    "Control del sonido": _build_lista(
        "Bardo", "Esencia", 76,
        "Proyección de susurros, zonas de silencio, manipulación sonora y potenciación múltiple de Canciones.",
        [
            (1, "Largo susurro*", "F*", "1 punto", "C", "15 m./nivel", "Dirige su susurro a un punto hasta 15 m/nivel."),
            (2, "Silencio", "F", "3 m. R", "1 min./nivel", "uno mismo", "Los sonidos originados dentro de 3 m no salen fuera."),
            (3, "Amplificar canción II*", "F*", "1 canción", "igual que canción", "x2", "Lanzado antes de Canciones de control, duplica el alcance."),
            (4, "Canción II*", "F*", "2 blancos", "igual que canción", "igual", "Permite afectar a 2 blancos con la siguiente Canción de control."),
            (5, "Ley sónica", "F", "3 m. R", "C", "uno mismo", "Manipula o crea cualquier sonido en un radio de 3 m."),
            (6, "Gran canción*", "F*", "3 m. R", "igual que canción", "igual", "Afecta a todos los situados en 3 m del bardo con su canción."),
            (7, "Silencio (15 m.)", "F", "15 m. R", "1 min./nivel", "uno mismo", "Como Silencio (niv. 2), radio de 15 m."),
            (8, "Amplificar canción III*", "F*", "1 canción", "igual que canción", "x3", "Triplica (x3) el alcance de la canción."),
            (9, "Canción III*", "F*", "3 blancos", "igual que canción", "igual", "Permite afectar hasta a 3 blancos con una canción."),
            (10, "Ley sónica (30 m.)", "F", "30 m. R", "C", "uno mismo", "Como Ley sónica, radio de 30 m."),
        ],
    ),

    # 7.14 Listas de sortilegios solo para Montaraces (Págs. 77-78)
    "Dominio de las sendas": _build_lista(
        "Montaraz", "Canalización", 77,
        "Orientación de rutas, detección de trampas y emboscadas, lectura de huellas e idiomas animales.",
        [
            (1, "Conocimiento de las sendas", "I", "3 m. R", "-", "uno mismo", "Visión del destino próximo en ambas direcciones de un camino/túnel."),
            (2, "Detección de trampas", "P", "1,5 m. R", "1 min./nivel", "3 m.", "75% de detectar cualquier trampa al aire libre."),
            (3, "Rastrear", "I", "uno mismo", "C", "uno mismo", "Bonificación especial de +50 al rastrear."),
            (4, "Historia de la senda", "I", "uno mismo", "-", "uno mismo", "Visión de quiénes pasaron por la senda en la última hora/nivel."),
            (5, "Buscasendas (1,5 km.)", "I", "1,5 km. R", "C", "1,5 km.", "Esquema mental de caminos en 1.500 m; +25 a seguir uno al aire libre."),
            (6, "Conocimiento de las huellas", "I", "-", "-", "contacto", "Imagen visual del ser que dejó las huellas."),
            (7, "Detectar emboscada", "P", "15 m. R", "10 min./nivel", "uno mismo", "Detecta seres hostiles en 15 m e indica dirección."),
            (8, "Conocimiento de paso", "I", "-", "-", "contacto", "Visión de quienes pasaron a 15 m del objeto en 1 hora/nivel."),
            (9, "Buscasendas (7,5 km.)", "I", "7,5 km.", "C", "7,5 km.", "Como Buscasendas, radio de 7,5 km."),
            (10, "Idiomas animales", "U", "uno mismo", "1 min./nivel", "uno mismo", "Comprende y habla un idioma animal (ejemplar a menos de 30 m)."),
        ],
    ),
    "Vías de movimiento": _build_lista(
        "Montaraz", "Canalización", 77,
        "Desplazamiento sobre piedra, ramas, arena y agua; borrado de huellas y natación sin fatiga.",
        [
            (1, "Correr sobre piedra", "F", "uno mismo", "1 min./nivel", "uno mismo", "Corre sobre piedra con hasta 75° de desnivel como terreno llano."),
            (2, "Andar por las ramas", "F", "uno mismo", "1 min./nivel", "uno mismo", "Camina por ramas horizontales que soporten su peso."),
            (3, "Nadar*", "F*", "uno mismo", "5 min./nivel", "uno mismo", "Nada sin cansarse ni gastar energía."),
            (4, "Correr sobre arena", "F", "uno mismo", "1 min./nivel", "uno mismo", "Corre sobre arena como si fuese terreno firme."),
            (5, "Andar sobre las aguas", "F", "uno mismo", "1 min./nivel", "uno mismo", "Anda sobre el agua como terreno seco y llano."),
            (6, "Correr por las ramas", "F", "uno mismo", "1 min./nivel", "uno mismo", "Permite correr por las ramas."),
            (7, "Paso sin huellas", "F", "uno mismo", "C", "uno mismo", "Anda sin dejar rastro ni huellas mientras se concentra."),
            (8, "Ocultar huellas", "F", "-", "C", "15 m.", "Oculta las propias huellas y las de otro ser al que sigue."),
            (9, "Correr sobre las aguas", "F", "uno mismo", "1 min./nivel", "uno mismo", "Corre sobre la superficie del agua."),
            (10, "Nadar verdadero*", "F*", "uno mismo", "5 min./nivel", "uno mismo", "Nada a la misma velocidad que corre sin cansarse."),
        ],
    ),
    "Maneras de la naturaleza": _build_lista(
        "Montaraz", "Canalización", 78,
        "Camuflaje (+50/+75), silencio, luz/oscuridad, helar líquidos, aspecto vegetal y mente en blanco.",
        [
            (1, "Matizar", "F", "uno mismo", "1 min./nivel", "uno mismo", "Adopta coloración orgánica del entorno (+50 a esconderse)."),
            (2, "Tinieblas", "F", "30 m. R", "10 min./nivel", "contacto", "Acentúa sombras (+25 a esconderse) en 30 m de radio."),
            (3, "Helar", "F", "30 dm³/asalto", "C", "3 m.", "Enfría líquido inanimado hasta -34 °C."),
            (4, "Movimientos silenciosos", "F", "uno mismo", "1 min./nivel", "uno mismo", "Mueve sin hacer ruido (salvo sonidos >30 cm del cuerpo)."),
            (5, "Autodisimulo", "F", "uno mismo", "C", "uno mismo", "Inmóvil, se confunde con el terreno (+75 a esconderse)."),
            (6, "Luz", "F", "3 m. R", "10 min./nivel", "contacto", "Ilumina 3 m de radio."),
            (7, "Oscuridad", "F", "3 m. R", "10 min./nivel", "contacto", "Oscuridad total de noche sin luna en 3 m."),
            (8, "Sombra", "F", "uno mismo", "1 hora/nivel", "uno mismo", "Parece una sombra en zonas oscuras/sombreadas."),
            (9, "Aspecto de planta", "F", "uno mismo", "1 min./nivel", "uno mismo", "Ilusión visual que hace parecer una planta local."),
            (10, "Mente en blanco", "U", "uno mismo", "C", "uno mismo", "Oculta esquemas mentales ante conjuros como Presencia."),
        ],
    ),
    "Vías de la naturaleza": _build_lista(
        "Montaraz", "Canalización", 78,
        "Hallar agua/comida/refugio, encender fuego, resistir calor/frío, trampas, predecir clima y alerta vegetal.",
        [
            (1, "Descubrir agua", "I", "1,5 km. R", "-", "uno mismo", "Localiza fuentes de agua corriente (>4 litros) en 1,5 km."),
            (2, "Encender fuego", "F", "30 cm. R", "P", "contacto", "Enciende madera o materia orgánica a 30 cm."),
            (3, "Resistencia al calor*", "U*", "uno mismo", "1 min./nivel", "uno mismo", "Protege hasta 93 °C, +20 TR calor y -20 ataques de fuego."),
            (4, "Resistencia al frío*", "U*", "uno mismo", "1 min./nivel", "uno mismo", "Protege hasta -29 °C, +20 TR frío y -20 ataques de frío."),
            (5, "Descubrir comida", "I", "1,5 km. R", "-", "uno mismo", "Localiza comida animal o vegetal en 1,5 km."),
            (6, "Esterilización", "P", "30 dm³/nivel", "-", "contacto", "Elimina microorganismos/parásitos de hasta 30 dm³/nivel."),
            (7, "Descubrir refugio", "I", "1,5 km. R", "-", "uno mismo", "Localiza refugios secos mayores de 4 m³."),
            (8, "Trampas pequeñas", "F", "varía", "P", "contacto", "Fabrica trampa exterior en 1 min. (capaz de crítico B)."),
            (9, "Predicción del tiempo", "I", "1,5 km. R", "-", "uno mismo", "95% de precisión climática para las próximas 24 h."),
            (10, "Conciencia de la naturaleza", "I", "30 m. R", "C", "uno mismo", "Controla actividad animada en 30 m usando plantas/animales."),
        ],
    ),

    # 7.15 Listas abiertas de sortilegios de Canalización (Págs. 79-82)
    "Maestría en la detección": _build_lista(
        "Abierta de Canalización", "Canalización", 79,
        "Detección de Canalización/Esencia, mal, maldiciones, trampas, invisible y localización.",
        [
            (1, "Detectar Canalización", "P", "1,5 m. R", "1 min./nivel", "15 m.", "Detecta objetos o sortilegios activos de Canalización."),
            (2, "Detectar Esencia", "P", "1,5 m. R", "1 min./nivel", "15 m.", "Detecta objetos o sortilegios activos de Esencia."),
            (3, "Detectar el mal", "P", "1,5 m. R", "1 min./nivel", "15 m.", "Detecta seres u objetos malignos o corrompidos por el mal."),
            (4, "Detectar maldición", "P", "1,5 m. R", "1 min./nivel", "15 m.", "Detecta maldiciones sobre personas o cosas."),
            (5, "Localización (30 m.)", "P", "1 blanco", "1 min./nivel", "30 m.", "Indica dirección y distancia a un objeto conocido o descrito."),
            (6, "Detectar trampas", "P", "1,5 m. R", "1 min./nivel", "15 m.", "75% de detectar cualquier trampa en el radio de 1,5 m."),
            (7, "Localización (100 m.)", "P", "1 blanco", "1 min./nivel", "100 m.", "Como Localización, hasta 100 m."),
            (8, "Detectar lo invisible", "P", "1,5 m. R", "1 min./nivel", "15 m.", "Detecta cosas invisibles (permite atacarles con -50)."),
            (9, "Localización (150 m.)", "P", "1 blanco", "1 min./nivel", "150 m.", "Como Localización, hasta 150 m."),
            (10, "Historia de maldición", "I", "1 maldición", "-", "3 m.", "Revela naturaleza, origen e identidad de quien lanzó la maldición."),
        ],
    ),
    "Vías de la luz y del sonido": _build_lista(
        "Abierta de Canalización", "Canalización", 79,
        "Luz, rayos de descarga, destellos aturdidores, zonas de silencio/quietud, habla y luz diurna.",
        [
            (1, "Proyección de luz", "F", "rayo de 15 m", "10 min./nivel", "uno mismo", "Haz de luz de 15 m desde la palma."),
            (2, "Habla I", "P", "1 blanco", "C", "3 m.", "Comunica ideas elementales en el idioma de alguien a menos de 3 m."),
            (3, "Luz", "F", "3 m. R", "10 min./nivel", "contacto", "Ilumina 3 m de radio (equivalente a una antorcha)."),
            (4, "Quietud", "F", "30 cm. R", "1 min./nivel", "30 m.", "Zona móvil de 30 cm centrada en el blanco que no deja entrar ni salir sonido."),
            (5, "Luz repentina", "F", "3 m. R", "-", "30 m.", "Esfera de luz intensa; aturde 1 asalto/5 ptos. fallo de TR."),
            (6, "Habla II", "P", "1 blanco", "C", "3 m.", "Como Habla I, conceptos más elaborados."),
            (7, "Rayo de descarga", "E", "1 blanco", "-", "30 m.", "Rayo eléctrico de 30 m (Tabla de Ataques de Rayo)."),
            (8, "Silencio", "F", "3 m. R", "1 min./nivel", "30 m.", "Como Quietud, pero con radio de 3 m."),
            (9, "Luz total", "F", "3 m. R", "1 min./nivel", "contacto", "Crea luz diurna en 3 m y disipa toda oscuridad mágica."),
            (10, "Luz de espera", "F", "3 m. R", "varía", "contacto", "Como Luz, retardable hasta 24 h/nivel o hasta que se cumpla una condición."),
        ],
    ),
    "Serenar espíritus": _build_lista(
        "Abierta de Canalización", "Canalización", 79,
        "Pacificación (Calmar I-V), retener blancos, aturdir, dormir profundamente y cegar enemigos.",
        [
            (1, "Calmar I", "F", "1 blanco", "1 min./nivel", "30 m.", "El blanco no realiza acciones ofensivas (solo se defiende si es atacado)."),
            (2, "Calmar II", "F", "2 blancos", "1 min./nivel", "30 m.", "Afecta hasta a 2 blancos visibles."),
            (3, "Retención", "F", "1 blanco", "C", "30 m.", "Reduce la actividad del blanco al 25% mientras se concentra."),
            (4, "Calmar luengo", "F", "1 blanco", "1 min./nivel", "100 m.", "Como Calmar I, con alcance de 100 m."),
            (5, "Aturdir*", "F*", "1 blanco", "varía", "15 m.", "Aturde 1 asalto por cada 10 ptos. que falle su TR."),
            (6, "Calmar III", "F", "3 blancos", "1 min./nivel", "30 m.", "Afecta hasta a 3 blancos."),
            (7, "Calmar IV", "F", "4 blancos", "1 min./nivel", "30 m.", "Afecta hasta a 4 blancos."),
            (8, "Dulces sueños*", "F*", "1 blanco", "varía", "15 m.", "Sueño profundo 1 asalto por cada 10 ptos. de fallo de TR."),
            (9, "Calmar V", "F", "5 blancos", "1 min./nivel", "30 m.", "Afecta hasta a 5 blancos."),
            (10, "Cegar*", "F*", "1 blanco", "varía", "15 m.", "Ciega al blanco 10 min. por cada 10 ptos. de fallo de TR."),
        ],
    ),
    "Vías de la superficie": _build_lista(
        "Abierta de Canalización", "Canalización", 80,
        "Curación de puntos de vida (Curar 10/50), quemaduras, congelaciones, aturdimiento y regeneración.",
        [
            (1, "Curar 10", "U", "1 blanco", "P", "contacto", "Recupera 1-10 puntos de vida."),
            (2, "Alivio quemadura/congelación I", "U", "1 zona", "P", "contacto", "Cura quemadura de 1.º grado o congelación leve."),
            (3, "Alivio de aturdimiento I*", "U*", "1 blanco", "P", "contacto", "Reduce en 1 asalto el aturdimiento del blanco."),
            (4, "Regeneración I*", "U*", "1 blanco", "C", "contacto", "Reduce hemorragia en 1 pv/asalto mientras se concentra."),
            (5, "Alivio quemadura/congelación II", "U", "varía", "P", "contacto", "Cura 2 zonas leves o 1 zona de daño medio (2.º grado)."),
            (6, "Despertar", "U", "1 blanco", "P", "contacto", "Despierta al blanco inmediatamente."),
            (7, "Curar 50", "U", "1 blanco", "P", "contacto", "Recupera 5-50 puntos de vida."),
            (8, "Alivio quemadura/congelación III", "U", "varía", "P", "contacto", "Cura 3 leves, 1 leve + 1 media o 1 grave (3.º grado)."),
            (9, "Alivio de aturdimiento III*", "U*", "1 blanco", "P", "contacto", "Alivia 3 asaltos de aturdimiento."),
            (10, "Regeneración III*", "U*", "1 blanco", "C", "contacto", "Recupera 3 puntos de vida por asalto de concentración."),
        ],
    ),
    "Protecciones": _build_lista(
        "Abierta de Canalización", "Canalización", 80,
        "Oración (+10 TR/maniobras), Bendición (+10 BD), resistencia elemental, sombra y desvío orgánico.",
        [
            (1, "Oración", "U", "1 blanco", "1 min./nivel", "30 m.", "+10 a todas las TR y tiradas de maniobra."),
            (2, "Bendición", "U", "1 blanco", "1 min./nivel", "30 m.", "+10 a BD y a tiradas de maniobra."),
            (3, "Resistencia", "U", "1 blanco", "1 min./nivel", "30 m.", "+5 a TR y +5 a BD."),
            (4, "Resistir elementos", "U", "1 blanco", "1 min./nivel", "30 m.", "Protege de calor/frío (93 °C / -34 °C), +20 TR y +20 BD frente a ellos."),
            (5, "Aspecto vegetal", "E", "uno mismo", "1 min./nivel", "uno mismo", "Ilusión visual que adopta apariencia de una planta similar."),
            (6, "Respirar bajo el agua", "U", "uno mismo", "1 min./nivel", "uno mismo", "Permite respirar tanto aire normal como bajo el agua."),
            (7, "Aspecto animal", "E", "uno mismo", "1 min./nivel", "uno mismo", "Ilusión visual con apariencia de cualquier animal."),
            (8, "Sombra", "F", "uno mismo", "1 hora/nivel", "uno mismo", "Parece una sombra (casi invisible en zonas oscuras)."),
            (9, "Desviar orgánico*", "F*", "uno mismo", "-", "uno mismo", "Resta 100 al ataque de un proyectil hecho al menos en parte de materia orgánica."),
            (10, "Parar orgánico*", "F*", "uno mismo", "-", "uno mismo", "Resta 100 a un ataque cuerpo a cuerpo de arma orgánica."),
        ],
    ),
    "Defensa de sortilegios": _build_lista(
        "Abierta de Canalización", "Canalización", 81,
        "Protección individual/de área (+10/+20/+30 TR y -BD ataques elementales) y neutralizar maldiciones o conjuros.",
        [
            (1, "Protección I", "P", "1 blanco", "1 min./nivel", "3 m.", "+10 TR contra sortilegios y -10 a ataques elementales contra el blanco."),
            (2, "Área de protección I", "P", "3 m. R", "1 min./nivel", "3 m.", "Como Protección I en un radio de 3 m."),
            (3, "Neutralizar maldición", "F", "1 maldición", "1 min./nivel", "contacto", "Suprime temporalmente los efectos de una maldición mientras dura."),
            (4, "Protección II", "P", "1 blanco", "1 min./nivel", "3 m.", "Como Protección I, con bonificación de +-20."),
            (5, "Área de protección II", "P", "3 m. R", "1 min./nivel", "3 m.", "Como Área de protección I, con +-20."),
            (6, "Quitar maldición", "F", "1 maldición", "P", "contacto", "Anula permanentemente una maldición si falla su TR."),
            (7, "Neutralizar maldición (1 h/niv)", "F", "1 maldición", "1 hora/nivel", "3 m.", "Como Neutralizar maldición, duración 1 hora/nivel y 3 m alcance."),
            (8, "Anular sortilegio", "F", "1 sortilegio", "P", "3 m.", "Anula un sortilegio activo (como Quitar maldición)."),
            (9, "Protección III", "P", "1 blanco", "1 min./nivel", "3 m.", "Como Protección I, con bonificación de +-30."),
            (10, "Área de protección III", "P", "3 m. R", "1 min./nivel", "3 m.", "Como Área de protección I, con +-30."),
        ],
    ),
    "Movimiento de la naturaleza": _build_lista(
        "Abierta de Canalización", "Canalización", 81,
        "Paso por ramas, aguas, arena y piedra; fusión orgánica, caminar por el aire y nadar verdadero.",
        [
            (1, "Andar por las ramas", "F", "uno mismo", "1 min./nivel", "uno mismo", "Camina sobre ramas horizontales capaces de soportar el peso."),
            (2, "Andar sobre las aguas", "F", "uno mismo", "1 min./nivel", "uno mismo", "Anda sobre el agua hasta 15 m/asalto."),
            (3, "Nadar*", "F*", "uno mismo", "5 min./nivel", "uno mismo", "Nada sin cansarse ni gastar energía."),
            (4, "Correr sobre arena", "F", "uno mismo", "1 min./nivel", "uno mismo", "Corre sobre arena como tierra firme."),
            (5, "Fusionar orgánico", "F", "uno mismo", "1 min./nivel", "uno mismo", "Funde el cuerpo hasta 30 cm dentro de materia orgánica manteniendo consciencia."),
            (6, "Correr por las ramas", "F", "uno mismo", "1 min./nivel", "uno mismo", "Corre sobre ramas."),
            (7, "Correr sobre piedras", "F", "uno mismo", "1 min./nivel", "uno mismo", "Corre sobre piedra con hasta 75° de inclinación."),
            (8, "Correr sobre las aguas", "F", "uno mismo", "1 min./nivel", "uno mismo", "Corre sobre la superficie del agua."),
            (9, "Andar por el aire", "F", "uno mismo", "1 min./nivel", "uno mismo", "Camina por corrientes de aire a altura constante."),
            (10, "Nadar verdadero*", "F*", "uno mismo", "5 min./nivel", "uno mismo", "Nada a la velocidad máxima de carrera sin fatigarse."),
        ],
    ),
    "Conocimiento de la naturaleza": _build_lista(
        "Abierta de Canalización", "Canalización", 82,
        "Detección de trampas, alerta vegetal/animal, predicción meteorológica, brisa y niebla.",
        [
            (1, "Detección de trampas", "P", "1,5 m. R", "1 min./nivel", "3 m.", "75% de detectar trampas al aire libre."),
            (2, "Conciencia de la naturaleza (30 m.)", "I", "30 m. R", "C", "uno mismo", "Percibe actividad animada en 30 m vía plantas/animales."),
            (3, "Predicción de tormentas", "I", "1,5 km/niv R", "-", "uno mismo", "95% de predecir tormentas próximas (aprox. +-15 min.)."),
            (4, "Predicción del tiempo (24 h)", "I", "1,5 km/niv R", "-", "uno mismo", "Predicción climática general de las próximas 24 h."),
            (5, "Conciencia de la naturaleza (100 m.)", "I", "100 m. R", "C", "uno mismo", "Como niv. 2, en radio de 100 m."),
            (6, "Invocar brisa", "F", "cono de 6 m", "1 asalto/nivel", "uno mismo", "Torbellino direccional que aleja gases y resta 30 a proyectiles."),
            (7, "Conciencia que aguarda", "I", "3 m. R", "1 hora/nivel", "uno mismo", "Alerta al lanzador si entra actividad animada en 3 m."),
            (8, "Invocar niebla", "F", "3 m./niv R", "P", "3 m./nivel", "Niebla espesa (-50 a ataques de proyectil)."),
            (9, "Conciencia de la naturaleza (150 m.)", "I", "150 m. R", "C", "uno mismo", "Como niv. 2, en radio de 150 m."),
            (10, "Predicción del tiempo (1 día/niv)", "I", "1,5 km/niv R", "-", "uno mismo", "Predicción climática a razón de 1 día por nivel."),
        ],
    ),

    # 7.16 Listas de sortilegios solo para Animistas (Págs. 82-85)
    "Dominio de las plantas": _build_lista(
        "Animista", "Canalización", 82,
        "Idioma y control vegetal, hierbas instantáneas/dobladas/purificadas y crecimiento rápido.",
        [
            (1, "Conocimiento de las plantas", "I", "1 planta", "-", "contacto", "Conoce la naturaleza e historia de una planta."),
            (2, "Idiomas vegetales", "U", "uno mismo", "1 min./nivel", "uno mismo", "Comprende/habla el idioma de una especie vegetal (a menos de 30 m)."),
            (3, "Curación por hierba instantánea", "U", "1 hierba", "-", "contacto", "Hace que la hierba aplicada surta efecto de inmediato."),
            (4, "Control de hierbas", "U", "1 hierba", "P", "contacto", "Duplica la potencia de una dosis de hierba (o completa media dosis)."),
            (5, "Localizar planta", "P", "1,5 km. R", "-", "1,5 km.", "Localiza ejemplares de una planta en 1,5 km."),
            (6, "Limpiar hierba", "U", "1 hierba", "P", "3 m.", "Elimina venenos, residuos dañinos o efectos secundarios nocivos de una dosis."),
            (7, "Crecimiento rápido", "F", "3 m. R", "1 día", "3 m.", "Multiplica x100 la velocidad de crecimiento de una especie vegetal."),
            (8, "Producir hierba", "F", "1 hierba", "P", "contacto", "Hace brotar y madurar una hierba estéril en 1-10 asaltos desde semilla."),
            (9, "Crecimiento vegetal", "F", "1 planta", "P", "contacto", "Duplica el tamaño normal de una planta en 1 día."),
            (10, "Control de las plantas", "F", "1 planta", "1 min./nivel", "30 m.", "Controla procesos y movimientos de una planta determinada."),
        ],
    ),
    "Canalización directa": _build_lista(
        "Animista", "Canalización", 83,
        "Preservación de cuerpos, Vida Suspendida (evita muerte definitiva), intuiciones y sueños proféticos.",
        [
            (1, "Preservación (1 h/niv)", "U", "1 cuerpo", "1 hora/nivel", "3 m.", "Evita mayor deterioro/hemorragia en un cuerpo (no impide que muera el alma)."),
            (2, "Intuiciones I", "I", "uno mismo", "-", "uno mismo", "Visión probable de lo que sucederá el minuto siguiente ante una acción."),
            (3, "Sueño I", "I", "uno mismo", "-", "uno mismo", "Sueña sobre un tema elegido tras 8 h de sueño/meditación."),
            (4, "Vida suspendida (1 h/niv)", "U", "1 cuerpo", "1 hora/nivel", "3 m.", "Retiene el alma hasta 1 h/nivel (lanzado antes de 2 min/12 asaltos tras morir)."),
            (5, "Intuiciones III", "I", "uno mismo", "-", "uno mismo", "Como Intuiciones I, abarcando 3 minutos."),
            (6, "Relato de la muerte", "I", "1 cuerpo", "1 día/nivel", "3 m.", "Ve por los ojos del cadáver los últimos momentos y qué lo mató."),
            (7, "Preservación (1 día/niv)", "U", "1 cuerpo", "1 día/nivel", "3 m.", "Como Preservación (niv. 1), dura 1 día/nivel."),
            (8, "Intuiciones V", "I", "uno mismo", "-", "uno mismo", "Como Intuiciones I, abarcando 5 minutos."),
            (9, "Sueños III", "I", "uno mismo", "-", "uno mismo", "Como Sueño I, hasta 3 sueños/temas en 8 horas."),
            (10, "Vida suspendida (1 día/niv)", "U", "1 cuerpo", "1 día/nivel", "3 m.", "Como Vida suspendida (niv. 4), dura 1 día/nivel."),
        ],
    ),
    "Dominio de los animales": _build_lista(
        "Animista", "Canalización", 83,
        "Dormir, convocar (I/III/V), controlar, localizar, hablar y empatizar con animales.",
        [
            (1, "Dormir animal", "F", "1 animal", "1 min./nivel", "30 m.", "Duerme a un animal no inteligente/encantado."),
            (2, "Camuflaje", "E", "uno mismo", "1 min./nivel", "uno mismo", "Confunde con el terreno (+30 a esconderse de animales)."),
            (3, "Convocar I", "F", "-", "1 min.", "30 m.", "Convoca y controla una criatura animal de nivel 1 durante 1 minuto."),
            (4, "Idiomas animales", "U", "uno mismo", "1 min./nivel", "uno mismo", "Comprende y se comunica con una especie animal cercana (<30 m)."),
            (5, "Control de animales", "F", "1 animal", "C", "30 m.", "Controla las acciones de un animal mientras se concentra."),
            (6, "Convocar III", "F", "-", "varía", "30 m.", "Convoca hasta nivel 3 total (niveles x minutos <= 3)."),
            (7, "Localizar animal", "P", "1,5 km. R", "-", "1,5 km.", "Localiza ejemplares de una especie animal en 1,5 km."),
            (8, "Amistad", "F", "15 m. R", "C", "uno mismo", "Vuelve amigables a todos los animales en 15 m."),
            (9, "Empatía animal", "P", "1 animal", "C", "30 m.", "Visualiza y entiende emociones y pensamientos de un animal."),
            (10, "Convocar V", "F", "-", "varía", "30 m.", "Como Convocar III, hasta suma niveles x minutos <= 5."),
        ],
    ),
    "Vías de los músculos y huesos": _build_lista(
        "Animista", "Canalización", 83,
        "Curación de torceduras, fracturas, músculos, cartílagos, tendones, dientes, cráneo y unión de miembros.",
        [
            (1, "Arreglar torcedura", "U", "1 torcedura", "P", "contacto", "Repara una torcedura."),
            (2, "Arreglar fractura leve", "U", "1 fractura", "P", "contacto", "Arregla fractura sencilla en 1-10 horas."),
            (3, "Arreglar músculo", "U", "1 músculo", "P", "contacto", "Repara un músculo dañado (no órganos) en 1-10 horas."),
            (4, "Arreglar cartílago", "U", "1 articulación", "P", "contacto", "Repara cartílagos dañados en torno a 1 articulación en 1-10 h."),
            (5, "Arreglar tendón", "U", "1 tendón", "P", "contacto", "Repara un tendón dañado en 1-10 horas."),
            (6, "Arreglar fractura grave", "U", "1 fractura", "P", "contacto", "Arregla fractura sencilla o compuesta en 1-10 horas."),
            (7, "Unión*", "U*", "1 miembro", "P", "contacto", "Junto con los Unión de Sangre y Órganos, reimplanta miembro seccionado (1-10 días)."),
            (8, "Arreglar diente", "U", "1 diente", "P", "contacto", "Cura flemones, caries y dientes rotos."),
            (9, "Arreglar cráneo", "U", "1 cráneo", "P", "contacto", "Repara fracturas craneales (no zonas destrozadas) en 1-10 h."),
            (10, "Arreglar articulación", "U", "1 articulación", "P", "contacto", "Repara una articulación dañada (no destrozada) en 1-10 días."),
        ],
    ),
    "Vías de la sangre": _build_lista(
        "Animista", "Canalización", 84,
        "Coagulación de hemorragias, cierre de cortes, reparación arterial, transfusión de sangre y unión.",
        [
            (1, "Coagulación I", "U", "1 blanco", "P", "contacto", "Reduce pérdida de sangre en 1 pv/asalto (1 h sin luchar/correr)."),
            (2, "Cerrar cortes I", "U", "1 blanco", "P", "contacto", "Reduce pérdida de sangre en 1 pv/asalto de forma permanente."),
            (3, "Arreglar vaso sanguíneo", "U", "1 blanco", "P", "contacto", "Reduce en 3 pv/asalto la pérdida por vasos pequeños."),
            (4, "Coagulación V", "U", "1 blanco", "P", "contacto", "Como Coagulación I, reduciendo en 5 pv/asalto."),
            (5, "Cerrar corte III", "U", "1 blanco", "P", "contacto", "Como Cerrar cortes I, reduciendo en 3 pv/asalto."),
            (6, "Arreglar vaso sanguíneo princ.", "U", "1 herida", "P", "contacto", "Repara arteria o vena principal dañada (pérdidas >=5 pv/asalto)."),
            (7, "Unión*", "U*", "1 miembro", "P", "contacto", "Componente sanguíneo para reimplantar un miembro seccionado (1-10 días)."),
            (8, "Transfusión de sangre", "U", "1 blanco", "P", "contacto", "Transfiere 25 cl de donante a receptor: recupera 50 pv (-20 actividad donante 12 h)."),
            (9, "Coagulación global", "U", "1 blanco", "P", "contacto", "Como Coagulación I, reduciendo tanto pv/asalto como nivel del animista."),
            (10, "Cierre global de cortes", "U", "1 blanco", "P", "contacto", "Como Cerrar cortes I, reduciendo tanto pv/asalto como nivel del animista."),
        ],
    ),
    "Vías de los órganos": _build_lista(
        "Animista", "Canalización", 84,
        "Reparación de nervios, oídos, ojos, nariz y órganos internos vitales más unión de miembros.",
        [
            (1, "Reparar daño nasal", "U", "1 nariz", "P", "contacto", "Repara daño nasal (no pérdida completa)."),
            (2, "Reparar daño leve en nervios", "U", "1 zona", "P", "contacto", "Cura daño nervioso leve en 1 zona en 1-10 horas."),
            (3, "Reparar daño leve en oído", "U", "1 oreja", "P", "contacto", "Repara lesión externa del oído o pérdida de oreja en 1-10 h."),
            (4, "Reparar daño leve en ojo", "U", "1 ojo", "P", "contacto", "Cura arañazos, desprendimiento de retina u objetos incrustados."),
            (5, "Reparar daño grave en nervios", "U", "1 zona", "P", "contacto", "Cura daños graves en nervios en 1-10 horas."),
            (6, "Reparar daño grave en oído", "U", "1 oreja", "P", "contacto", "Cura lesiones internas del oído (restaura audición)."),
            (7, "Unión*", "U*", "1 miembro", "P", "contacto", "Componente nervioso/orgánico para reimplantar un miembro (1-10 días)."),
            (8, "Reparar daño grave en ojo", "U", "1 ojo", "P", "contacto", "Cura cualquier daño ocular salvo pérdida completa del ojo."),
            (9, "Reparar daño en nervios verdadero", "U", "1 zona", "P", "contacto", "Cura daño grave en nervios de forma instantánea."),
            (10, "Reparar órgano", "U", "1 órgano", "P", "contacto", "Repara cualquier órgano dañado (no cerebro/destrucción total) en 1-10 h."),
        ],
    ),
    "Purificaciones": _build_lista(
        "Animista", "Canalización", 85,
        "Purificar agua/comida, detectar y curar enfermedades, venenos y aflicciones mentales.",
        [
            (1, "Purificar comida/agua", "P", "30 cm. R", "-", "3 m.", "Elimina venenos y enfermedades de comida y agua en 30 cm."),
            (2, "Detectar enfermedad", "P", "1,5 m. R", "1 min./nivel", "30 m.", "Detecta cualquier enfermedad o foco infeccioso."),
            (3, "Purificación de enfermedad", "P", "1 blanco", "P", "3 m.", "Detiene el avance de la enfermedad/infección (el daño previo queda)."),
            (4, "Detectar veneno", "P", "1,5 m. R", "1 min./nivel", "30 m.", "Detecta veneno en el área."),
            (5, "Purificación veneno", "P", "1 blanco", "P", "3 m.", "Neutraliza 1 veneno activo en el cuerpo."),
            (6, "Resistencia a la enfermedad", "U", "1 blanco", "1 min./nivel", "3 m.", "Otorga una 2.ª TR contra enfermedades (se queda el mejor resultado)."),
            (7, "Resistencia al veneno", "U", "1 blanco", "1 min./nivel", "3 m.", "Otorga una 2.ª TR contra venenos."),
            (8, "Neutralizar enfermedad", "P", "3 m. R", "P", "3 m.", "Esteriliza y destruye todas las enfermedades en 3 m."),
            (9, "Neutralizar veneno", "P", "3 m. R", "P", "3 m.", "Anula todos los venenos dentro de 3 m."),
            (10, "Curación mental", "P", "1 blanco", "P", "3 m.", "Cura enfermedades mentales (neurosis, fobias, psicosis) en 1-50 días."),
        ],
    ),
    "Creaciones": _build_lista(
        "Animista", "Canalización", 85,
        "Autosustento, producir agua/comida/pan nutritivo, muros de aire/agua/madera/tierra/hielo y pozo.",
        [
            (1, "Autosustento", "U", "uno mismo", "1 día", "uno mismo", "Aporta nutrición y agua necesarias para 1 día."),
            (2, "Muro de aire", "E", "3x3x0,9 m", "C", "15 m.", "Muro transparente de aire denso (reduce 50% movimiento y ataque)."),
            (3, "Producir agua", "P", "-", "P", "3 m.", "Produce agua potable para 1 persona durante 1 día."),
            (4, "Producir comida", "P", "-", "P", "3 m.", "Produce ración diaria saciante (se pudre a las 24 h si sobra)."),
            (5, "Muro de agua", "E", "3x3x0,3 m", "C", "15 m.", "Muro líquido (reduce 80% movimientos y ataques)."),
            (6, "Muro de madera", "E", "3x6x0,05 m", "1 min./nivel", "15 m.", "Muro sólido de madera apoyado en superficie sólida (50 pv fuego)."),
            (7, "Muro de tierra", "E", "3x3x0,9/0,6 m", "1 min./nivel", "15 m.", "Muro de tierra apisonada."),
            (8, "Muro de hielo", "E", "3x3x0,45 m", "P", "15 m.", "Muro permanente de hielo (100 pv fuego)."),
            (9, "Conjuro nutritivo", "F", "-", "P", "3 m.", "Crea hogaza de 100 g que sustenta 1 día (conserva potencia 1 mes)."),
            (10, "Barrera profunda", "E", "15-30 m³", "P", "15 m.", "Abre pozo de 15 m³ en piedra o 30 m³ en tierra o hielo."),
        ],
    ),
}





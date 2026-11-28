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



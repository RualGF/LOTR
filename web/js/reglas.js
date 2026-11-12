/**
 * REGLAS OFICIALES DE EL SEÑOR DE LOS ANILLOS (MERP / Joc Internacional 1ª Edición)
 * 
 * FUENTE DE LA VERDAD ÚNICA: merp/reglas.py
 * Este módulo JavaScript carga dinámicamente las reglas desde la API de Python (/api/reglas)
 * y provee las funciones de cálculo para respuesta reactiva inmediata en el navegador.
 */

const REGLAS_MERP = {
  // Contenedores poblados dinámicamente desde merp/reglas.py vía /api/reglas
  ABREVIATURAS_CARACS: {},
  razas: {},
  profesiones: {},
  armaduras: [],
  listasSortilegios: [],
  habilidadesRS1: [],
  caracHabilidad: {},
  habilidadesSinGrados: [],
  cargado: false,

  // Carga dinámica desde el servidor Python (/api/reglas)
  async cargarDesdeServidor() {
    try {
      const resp = await fetch('/api/reglas');
      if (resp.ok) {
        const data = await resp.json();
        this.ABREVIATURAS_CARACS = data.abreviaturas_caracs || {};
        this.razas = data.razas || {};
        this.profesiones = data.profesiones || {};
        this.armaduras = data.armaduras || [];
        this.listasSortilegios = data.listas_sortilegios || [];
        this.habilidadesRS1 = data.habilidades_rs1 || [];
        this.caracHabilidad = data.caracteristicas_habilidades || {};
        this.habilidadesSinGrados = data.habilidades_sin_grados || [];
        // Tablas oficiales completas de MERP 1ª Edición
        this.tablaBT1 = data.tabla_bt1 || [];
        this.tablaBT2 = data.tabla_bt2 || [];
        this.tablaBT3 = data.tabla_bt3 || {};
        this.tablaBT4 = data.tabla_bt4 || {};
        this.tablaBT5 = data.tabla_bt5 || {};
        this.tablaBT6 = data.tabla_bt6 || {};
        this.tablaCGT1 = data.tabla_cgt1 || {};
        this.tablaCGT2 = data.tabla_cgt2 || {};
        this.tablaCGT3 = data.tabla_cgt3 || {};
        this.tablaCGT4 = data.tabla_cgt4 || {};
        this.tablaCGT5 = data.tabla_cgt5 || {};
        this.tablaST1 = data.tabla_st1 || {};
        this.tablaST4 = data.tabla_st4 || {};
        this.tablaST5 = data.tabla_st5 || [];
        this.habilidadesSecundarias = data.habilidades_secundarias || [];
        this.hojaRS1 = data.hoja_rs1 || {};
        this.cargado = true;
        return true;
      }
    } catch (e) {
      console.warn("No se pudo conectar con /api/reglas:", e);
    }
    return false;
  },

  // BT-1: Bonificaciones por Característica y PP por nivel (Pág. 28)
  obtenerBonoBT1(valor) {
    const v = parseInt(valor, 10) || 50;
    if (v >= 102) return { bono: 35, pp: 4 };
    if (v === 101) return { bono: 30, pp: 3 };
    if (v === 100) return { bono: 25, pp: 3 };
    if (v >= 98) return { bono: 20, pp: 2 };
    if (v >= 95) return { bono: 15, pp: 2 };
    if (v >= 90) return { bono: 10, pp: 1 };
    if (v >= 75) return { bono: 5, pp: 1 };
    if (v >= 25) return { bono: 0, pp: 0 };
    if (v >= 10) return { bono: -5, pp: 0 };
    if (v >= 5) return { bono: -10, pp: 0 };
    if (v >= 3) return { bono: -15, pp: 0 };
    if (v === 2) return { bono: -20, pp: 0 };
    return { bono: -25, pp: 0 };
  },

  // BT-4: Bonificaciones por grado de habilidad (Pág. 37)
  obtenerBonoGradoBT4(grados, admiteGrados = true) {
    if (!admiteGrados) return 0; // Habilidades fijas no sufren el -25
    const g = parseInt(grados, 10) || 0;
    if (g <= 0) return -25;
    if (g <= 10) return g * 5;
    if (g <= 20) return 50 + (g - 10) * 2;
    return 70 + (g - 20) * 1;
  },

  obtenerBonoGrado(grados, admiteGrados = true) {
    return this.obtenerBonoGradoBT4(grados, admiteGrados);
  },

  // BT-5: Tabla de penalización por carga (Pág. 37)
  obtenerPenalizacionCargaBT5(pesoPersonaje, pesoEquipo) {
    const pPj = parseFloat(pesoPersonaje) || 75;
    const pEq = parseFloat(pesoEquipo) || 0;
    if (pEq <= 7) return 0;

    const rangosPj = [
      { min: 20, max: 30, pen: [30, 60, 999, 999, 999, 999, 999, 999, 999] },
      { min: 31, max: 40, pen: [20, 35, 60, 80, 999, 999, 999, 999, 999] },
      { min: 41, max: 50, pen: [15, 25, 40, 60, 999, 999, 999, 999, 999] },
      { min: 51, max: 60, pen: [15, 20, 30, 40, 60, 999, 999, 999, 999] },
      { min: 61, max: 70, pen: [10, 15, 25, 35, 40, 60, 999, 999, 999] },
      { min: 71, max: 80, pen: [10, 15, 20, 30, 35, 40, 60, 999, 999] },
      { min: 81, max: 90, pen: [5, 10, 15, 25, 30, 35, 45, 60, 999] },
      { min: 91, max: 100, pen: [5, 10, 15, 20, 25, 30, 35, 50, 60] },
      { min: 101, max: 110, pen: [5, 10, 15, 20, 25, 30, 35, 45, 55] },
      { min: 111, max: 120, pen: [0, 10, 10, 15, 20, 25, 30, 40, 50] },
      { min: 121, max: 130, pen: [0, 10, 10, 15, 20, 25, 30, 35, 45] },
      { min: 131, max: 140, pen: [0, 5, 10, 15, 15, 20, 25, 30, 40] },
      { min: 141, max: 150, pen: [0, 5, 5, 10, 15, 20, 25, 30, 35] },
      { min: 151, max: 175, pen: [0, 0, 5, 10, 10, 20, 25, 25, 35] },
      { min: 176, max: 300, pen: [0, 0, 0, 5, 10, 15, 20, 25, 30] }
    ];

    let colIdx = 0;
    if (pEq >= 71) colIdx = 8;
    else if (pEq >= 61) colIdx = 7;
    else if (pEq >= 51) colIdx = 6;
    else if (pEq >= 41) colIdx = 5;
    else if (pEq >= 31) colIdx = 4;
    else if (pEq >= 23) colIdx = 3;
    else if (pEq >= 19) colIdx = 2;
    else if (pEq >= 13) colIdx = 1;
    else colIdx = 0;

    let fila = rangosPj.find(r => pPj >= r.min && pPj <= r.max);
    if (!fila) fila = pPj < 20 ? rangosPj[0] : rangosPj[rangosPj.length - 1];

    let pen = fila.pen[colIdx];
    if (pen >= 999) pen = 99; // NP: no permitido / carga imposible
    if (pEq > 80) {
      pen += Math.floor((pEq - 80) / 5) * 5;
    }
    return pen;
  },

  obtenerPenalizacionCarga(pesoPersonaje, pesoEquipo) {
    return this.obtenerPenalizacionCargaBT5(pesoPersonaje, pesoEquipo);
  },

  // Límites máximos absolutos de rangos (Adolescencia + Profesión + Historial)
  limitesRangosMaximos: {
    sin_armadura: 2,
    cuero: 3,
    cuero_endurecido: 5,
    cota_de_malla: 7,
    coraza: 9
  },

  obtenerLimiteRango(itemOrId) {
    if (!itemOrId) return undefined;
    if (typeof itemOrId === 'object') {
      if (itemOrId.rangoMaximo !== undefined) return itemOrId.rangoMaximo;
      if (itemOrId.id && this.limitesRangosMaximos[itemOrId.id] !== undefined) return this.limitesRangosMaximos[itemOrId.id];
      return undefined;
    }
    return this.limitesRangosMaximos[itemOrId];
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = REGLAS_MERP;
}

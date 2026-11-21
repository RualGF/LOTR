/**
 * APLICACIÓN GENERADOR DE PERSONAJES Y HOJA OFICIAL RS-1 (MERP)
 * Basada EXCLUSIVAMENTE en el Libro de Reglas del Señor de los Anillos (Joc Internacional 1ª Edición).
 * 
 * Flujo Oficial de 12 Pasos:
 * 1. Elegir la raza o tirar en tabla CGT-3 (Pág. 30).
 * 2. Tirar características (6d100 descartando < 20).
 * 3. Elegir profesión (BT-6).
 * 4. Asignar tiradas y/o el 90 de profesión en Característica Principal (CP).
 * 5. Asignar valores y bonificaciones de características según BT-1 y BT-3.
 * 6. Asignar grados de adolescencia fijos por raza (CGT-5). Guardar contadores para sortilegios, idiomas e historial.
 * 7. Asignar bonificaciones fijas por nivel de la profesión (BT-6).
 * 8. Asignar puntos de desarrollo por profesión (CGT-4) a la espera de ser asignados.
 * 9. Opciones de historial (CGT-2): elegir o tirar (primarias, secundarias sección 2.33, caracs, idiomas, capacidades, objetos, monedas).
 * 10. Pestaña dedicada para idiomas (ST-1): idiomas nativos bloqueados al mínimo, ampliación con puntos guardados, fluidez CGT-1.
 * 11. Lista de sortilegios: probabilidad = % Raza (CGT-5) + Grados profesión * 20% (CGT-4). Directa si 100%, tirada si < 100%.
 * 12. Asignación final de puntos de desarrollo por categoría con Percepción comodín.
 */

document.addEventListener('DOMContentLoaded', () => {

  // =========================================================================
  // FUNCIONES AUXILIARES GLOBALES
  // =========================================================================
  function rollD100() {
    return Math.floor(Math.random() * 100) + 1;
  }

  const ICON_DICE_SVG = '<svg class="icon-dice" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3" ry="3"/><circle cx="8" cy="8" r="1.5" fill="currentColor"/><circle cx="16" cy="8" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="8" cy="16" r="1.5" fill="currentColor"/><circle cx="16" cy="16" r="1.5" fill="currentColor"/></svg>';

  // =========================================================================
  // ESTADO GLOBAL DEL PERSONAJE
  // =========================================================================
  const state = {
    datos_generales: {
      nombre: "",
      raza: "Campesinos",
      profesion: "Guerrero",
      nivel: 1,
      puntos_experiencia: 10000,
      estatura: "",
      peso: "75 kg",
      pelo: "",
      ojos: "",
      actitud: "",
      especial: ""
    },
    raza: "Campesinos",
    profesion: "Guerrero",
    dominio_magia: "Canalización",

    // Paso 2: Características y Tiradas
    tiradas_disponibles: [],
    asignacion_dados: {
      fuerza: null,
      agilidad: null,
      constitucion: null,
      inteligencia: null,
      intuicion: null,
      presencia: null
    },
    caracteristicas: {
      fuerza: { valor: 50, bono_normal: 0, mod_raza: 0, bono_total: 0 },
      agilidad: { valor: 50, bono_normal: 0, mod_raza: 0, bono_total: 0 },
      constitucion: { valor: 50, bono_normal: 0, mod_raza: 0, bono_total: 0 },
      inteligencia: { valor: 50, bono_normal: 0, mod_raza: 0, bono_total: 0 },
      intuicion: { valor: 50, bono_normal: 0, mod_raza: 0, bono_total: 0 },
      presencia: { valor: 50, bono_normal: 0, mod_raza: 0, bono_total: 0 },
      apariencia: { valor: 50, bono_presencia: 0, total: 50 }
    },

    // Paso 6: Grados de adolescencia fijos (CGT-5)
    grados_adolescencia: {},
    prob_sortilegios_raza: 0,
    grados_idiomas_adolescencia: 0,
    puntos_historial_total: 0,

    // Paso 7: Bonificaciones por profesión (BT-6)
    bonificaciones_profesion: {},

    // Paso 8 & 12: Puntos de desarrollo por profesión (CGT-4)
    puntos_desarrollo_profesion: { mm: 2, armas: 3, generales: 4, subterfugio: 2, magicas: 0, df: 2, idiomas: 1, sortilegios: 1 },
    puntos_desarrollo_gastados: { mm: 0, armas: 0, generales: 0, subterfugio: 0, magicas: 0, df: 0, idiomas_profesion_en_percepcion: 0, percepcion_stack: [], percepcion_origen: {}, secundarias_stack: [] },
    grados_desarrollo: {},
    transferencias_desarrollo: [],

    // Paso 9: Opciones de historial (CGT-2)
    elecciones_historial: [],
    historial_grados_primaria: {},
    habilidades_secundarias: [],
    historial_bonos_carac: { fuerza: 0, agilidad: 0, constitucion: 0, inteligencia: 0, intuicion: 0, presencia: 0 },
    historial_bonos_habilidades: {},
    historial_resistencia_dolor: false,
    historial_puntos_idiomas: 0,
    historial_capacidades_texto: "",
    historial_objetos_texto: "",
    bonos_objeto: {},
    bonos_objeto_manual: {},
    dinero_mo_extra: 0,

    // Paso 10: Idiomas (ST-1)
    idiomas: [],

    // Paso 11: Sortilegios (CGT-5 + CGT-4)
    sortilegio_prob_total: 0,
    sortilegio_tirada: null,
    sortilegio_exito: false,
    listas_sortilegios: [],
    intentos_sortilegios: [],
    lista_sortilegio_historial: null,

    // Combate y Vida
    combate: {
      puntos_vida: 20,
      tiradas_pv: [],
      puntos_poder: 0,
      peso_equipo: 0,
      penalizacion_peso: 0,
      penalizacion_carga: 0
    },
    equipo_protector: {
      armadura: "Sin armadura",
      escudo: false,
      yelmo: false,
      brazales: false,
      grebas: false
    },
    monedas: { me: 0, mc: 0, mb: 0, mp: 0, mo: 2, mm: 0, gemas: 0 },
    equipo_texto: "",
    armas_inicio: { arma1: "", arma2: "" },
    // Modo de visualización/impresión de RS-1 ('pdf' = completa solo lectura, 'papel' = editable en papel)
    rs1_modo: "pdf",
    rs1_marcar_grados_papel: true,
    equipo_comprado: [],
    carga_en_transporte: true,
    peso_manual_override: false,
    inventario_manual_override: false,
    monedas_manual_override: false,
    armadura_manual_override: false,
    beornida_cambiante: false,
    omitir_restricciones_dj: false,
    clima_umli: "templado",
    luz_entorno: "oscuridad",
    historia_personaje: "",
    historia_estilo: "cronica",
    historia_origen: "",
    historia_estirpe: "",
    historia_variante: 0,
    historia_incluir_rs1: false,
    historia_versiones: []
  };

  const CARACS_KEYS = [
    { key: "fuerza", abr: "FUE", label: "Fuerza" },
    { key: "agilidad", abr: "AGI", label: "Agilidad" },
    { key: "constitucion", abr: "CON", label: "Constitución" },
    { key: "inteligencia", abr: "INT", label: "Inteligencia" },
    { key: "intuicion", abr: "I", label: "Intuición" },
    { key: "presencia", abr: "PRE", label: "Presencia" }
  ];

  // =========================================================================
  // INICIALIZACIÓN
  // =========================================================================
  async function init() {
    try {
      await REGLAS_MERP.cargarDesdeServidor();
    } catch (e) {
      console.error("Error al cargar reglas:", e);
    }

    try {
      initTabs();
      initPaso1Raza();
      initPaso2Caracteristicas();
      initPaso3Profesion();
      initPaso4Asignacion();
      initPaso5Historial();
      initPaso6Idiomas();
      initPaso7Sortilegios();
      initPaso8Desarrollo();
      initPaso9Combate();
      initPaso10RS1();
      initGeneradorHistoria();
    } catch (e) {
      console.error("Error inicializando pasos del generador:", e);
    }

    try {
      await cargarListaGuardados();
    } catch (e) {
      console.error("Error cargando lista de guardados:", e);
    }

    try {
      aplicarRaza(state.raza, false);
      aplicarProfesion(state.profesion, false);
      sincronizarDOMCombateYEquipo();
      recalcularTodo();
    } catch (e) {
      console.error("Error calculando estado inicial:", e);
    }
  }

  // =========================================================================
  // CONTROL DE PESTAÑAS (WIZARD TABS)
  // =========================================================================
  function initTabs() {
    const tabs = document.querySelectorAll('.wizard-tabs .tab-btn');

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const stepNum = tab.dataset.step;
        activarPaso(stepNum);
      });
    });

    document.querySelectorAll('.btn-next').forEach(btn => {
      btn.addEventListener('click', () => {
        activarPaso(btn.dataset.next);
      });
    });

    document.querySelectorAll('.btn-prev').forEach(btn => {
      btn.addEventListener('click', () => {
        activarPaso(btn.dataset.prev);
      });
    });

    document.getElementById('btn-nuevo-pj').addEventListener('click', nuevoPersonaje);
  }

  function activarPaso(stepNum) {
    const sNum = parseInt(stepNum, 10);
    document.querySelectorAll('.wizard-tabs .tab-btn').forEach(t => {
      t.classList.toggle('active', parseInt(t.dataset.step, 10) === sNum);
    });
    document.querySelectorAll('.wizard-panel').forEach(p => {
      p.classList.toggle('active', p.id === `step-${sNum}`);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (sNum === 3) {
      renderizarProfesiones();
      renderizarResumenProfEspera();
    } else if (sNum === 4) {
      renderizarInputsCaracteristicas();
    } else if (sNum === 5) {
      renderizarRanurasHistorial();
    } else if (sNum === 6) {
      renderizarHabilidadesInteractivas();
    } else if (sNum === 7) {
      renderizarTablaIdiomas();
    } else if (sNum === 8) {
      actualizarFormulaSortilegios();
      poblarListasSortilegiosCheckboxes();
    } else if (sNum === 9 || sNum === 10) {
      sincronizarDOMCombateYEquipo();
    } else if (sNum === 11) {
      renderizarChipsRasgosRaza();
      actualizarResumenFactoresHistoria();
    } else if (sNum === 12) {
      renderizarHojaRS1();
    }
    recalcularTodo();
  }

  // =========================================================================
  // PASO 1: RAZA Y TIRADA CGT-3 (Pág. 30)
  // =========================================================================
  function initPaso1Raza() {
    const selectRaza = document.getElementById('select-raza');
    selectRaza.innerHTML = '';

    const grupos = [
      {
        label: "Dúnedain",
        razas: [
          { key: "Dúnedain", label: "Dúnedain (Hombres del Oeste)" }
        ]
      },
      {
        label: "Culturas Humanas",
        razas: [
          { key: "Campesinos", label: "Campesinos (Hombres rurales - los más comunes)" },
          { key: "Burgueses", label: "Burgueses (Hombres urbanos - los más comunes)" },
          { key: "Rohirrim", label: "Rohirrim (Jinetes de Rohan)" },
          { key: "Beórnidas", label: "Beórnidas (Hombres oso del Anduin)" },
          { key: "H. de los bosques", label: "Hombres de los bosques (H. de los bosques)" },
          { key: "Dorwinrim", label: "Dorwinrim (Hombres del Mar de Rhûn)" },
          { key: "Lossoth", label: "Lossoth (Hombres de las nieves de Forochel)" },
          { key: "Dunlendinos", label: "Dunlendinos (Pueblo de las colinas)" },
          { key: "Hombres del Este", label: "Hombres del Este (Orientales)" },
          { key: "Haradrim", label: "Haradrim (Hombres del Sur)" },
          { key: "Corsarios", label: "Corsarios (Corsarios de Umbar)" },
          { key: "Variags", label: "Variags (Jinetes de Khand)" },
          { key: "Núm. Negros", label: "Númenóreanos Negros (Núm. Negros)" }
        ]
      },
      {
        label: "Elfos y Medio Elfos",
        razas: [
          { key: "Elfos Noldor", label: "Elfos Noldor (Altos Elfos)" },
          { key: "Elfos Sindar", label: "Elfos Sindar (Elfos Grises)" },
          { key: "Elfos Silvanos", label: "Elfos Silvanos (Elfos del Bosque)" },
          { key: "Medio elfos", label: "Medio elfos" }
        ]
      },
      {
        label: "Enanos y Medianos",
        razas: [
          { key: "Enanos", label: "Enanos (Pueblo de Durin / Khazâd)" },
          { key: "Hobbits", label: "Hobbits (Medianos de la Comarca)" },
          { key: "Umli", label: "Umli (Medio enanos del norte)" },
          { key: "Woses", label: "Woses (Hombres salvajes / Drúedain)" }
        ]
      },
      {
        label: "Pueblos de la Oscuridad / PJs No Comunes",
        razas: [
          { key: "Orcos", label: "Orcos (Comunes)" },
          { key: "Uruk-hai", label: "Uruk-hai (Grandes orcos)" },
          { key: "Medio orcos", label: "Medio orcos" },
          { key: "Trolls", label: "Trolls (Comunes)" },
          { key: "Olog-hai", label: "Olog-hai (Grandes trolls)" },
          { key: "Medio trolls", label: "Medio trolls" }
        ]
      }
    ];

    grupos.forEach(g => {
      const optGroup = document.createElement('optgroup');
      optGroup.label = g.label;
      g.razas.forEach(r => {
        const opt = document.createElement('option');
        opt.value = r.key;
        opt.textContent = r.label;
        if (r.key === state.raza) opt.selected = true;
        optGroup.appendChild(opt);
      });
      selectRaza.appendChild(optGroup);
    });

    selectRaza.addEventListener('change', e => {
      aplicarRaza(e.target.value);
    });

    // Tirador en tabla CGT-3
    document.getElementById('btn-tirar-raza-cgt3').addEventListener('click', () => {
      const d1 = rollD100();
      let resTexto = "";
      let razaElegida = "Campesinos";

      const cgt3 = REGLAS_MERP.tablaCGT3;
      if (cgt3 && cgt3.primera_tirada) {
        let entry1 = cgt3.primera_tirada.find(r => d1 >= r.min && d1 <= r.max);
        if (!entry1) entry1 = cgt3.primera_tirada[4];

        if (entry1.es_humano) {
          const d2 = rollD100();
          let entry2 = cgt3.segunda_tirada_humanos.find(c => d2 >= c.min && d2 <= c.max);
          if (!entry2) entry2 = cgt3.segunda_tirada_humanos[6]; // Campesino por defecto
          razaElegida = entry2.cultura;
          resTexto = `1ª Tirada: ${d1} (Humano: requiere 2ª tirada) ➔ 2ª Tirada: ${d2} (${entry2.singular} / ${entry2.cultura})`;
        } else {
          razaElegida = entry1.raza;
          resTexto = `Tirada: ${d1} ➔ ${entry1.raza}`;
        }
      } else {
        razaElegida = "Dúnedain";
        resTexto = `Tirada: ${d1} ➔ Dúnedain`;
      }

      const banner = document.getElementById('cgt3-roll-display');
      banner.style.display = 'flex';
      document.getElementById('cgt3-roll-text').textContent = resTexto;

      // Buscar si coincide directamente o mediante plural/singular con alguna opción
      let matchedOpt = Array.from(selectRaza.options).find(o => o.value === razaElegida);
      if (!matchedOpt) {
        matchedOpt = Array.from(selectRaza.options).find(o => {
          const v = o.value.toLowerCase();
          const r = razaElegida.toLowerCase();
          return v === r || v === r + 's' || r === v + 's' || v.includes(r) || r.includes(v);
        });
      }
      if (matchedOpt) {
        razaElegida = matchedOpt.value;
      }

      selectRaza.value = razaElegida;
      aplicarRaza(razaElegida);
    });

    // Inputs de datos personales
    ['pj-nombre', 'pj-estatura', 'pj-peso', 'pj-pelo', 'pj-ojos', 'pj-actitud', 'pj-especial'].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', e => {
          const campo = id.replace('pj-', '');
          state.datos_generales[campo] = e.target.value;
          recalcularTodo();
        });
      }
    });

    const elNivel = document.getElementById('pj-nivel');
    if (elNivel) {
      elNivel.addEventListener('input', e => {
        state.datos_generales.nivel = parseInt(e.target.value, 10) || 1;
        sincronizarSecundariasRaciales();
        renderizarWizardSecundarias();
        recalcularTodo();
      });
    }

    const elExp = document.getElementById('pj-exp');
    if (elExp) {
      elExp.addEventListener('input', e => {
        const val = parseInt(e.target.value, 10);
        state.datos_generales.puntos_experiencia = Number.isNaN(val) ? 10000 : Math.max(0, val);
        recalcularTodo();
      });
    }

    ['btn-aplicar-rasgos-ap1', 'btn-aplicar-rasgos-identidad'].forEach(btnId => {
      const elBtn = document.getElementById(btnId);
      if (elBtn) {
        elBtn.addEventListener('click', () => {
          const sexo = (document.getElementById('ap1-sexo-select') && document.getElementById('ap1-sexo-select').value) || 'H';
          const sub = (document.getElementById('ap1-subgrupo-select') && document.getElementById('ap1-subgrupo-select').value) || '';
          aplicarRasgosFisicosRaza(sexo, sub);
        });
      }
    });

    const elBtnSortearNombre = document.getElementById('btn-sortear-nombre');
    if (elBtnSortearNombre) {
      elBtnSortearNombre.addEventListener('click', () => {
        const sexo = (document.getElementById('ap1-sexo-select') && document.getElementById('ap1-sexo-select').value) || 'H';
        sortearNombreAcordeRaza(sexo);
      });
    }

    const elSexoAp1 = document.getElementById('ap1-sexo-select');
    if (elSexoAp1) {
      elSexoAp1.addEventListener('change', () => {
        renderizarChipsRasgosRaza();
      });
    }

    const elSubAp1 = document.getElementById('ap1-subgrupo-select');
    if (elSubAp1) {
      elSubAp1.addEventListener('change', () => {
        renderizarChipsRasgosRaza();
        if (typeof actualizarSelectoresCulturaHistoria === 'function') actualizarSelectoresCulturaHistoria();
      });
    }

    const elChkBeornida = document.getElementById('chk-beornida-cambiante');
    if (elChkBeornida) {
      elChkBeornida.addEventListener('change', e => {
        state.beornida_cambiante = Boolean(e.target.checked);
        sincronizarSecundariasRaciales();
        renderizarWizardSecundarias();
        recalcularTodo();
      });
    }
  }

  function aplicarRaza(nuevaRaza, reiniciarOpciones = true) {
    state.raza = nuevaRaza;
    state.datos_generales.raza = nuevaRaza;

    if (reiniciarOpciones && normalizarNombreRaza(nuevaRaza) !== "Beórnidas") {
      state.beornida_cambiante = false;
    }

    const razaBt3Key = resolverClaveBt3(nuevaRaza);
    const bt3Data = (REGLAS_MERP.tablaBT3 && (REGLAS_MERP.tablaBT3[razaBt3Key] || REGLAS_MERP.tablaBT3[nuevaRaza])) || {
      caracteristicas: { fuerza: 0, agilidad: 0, constitucion: 0, inteligencia: 0, intuicion: 0, presencia: 0 },
      tr: { esencia: 0, canalizacion: 0, veneno: 0, enfermedad: 0 }
    };

    CARACS_KEYS.forEach(c => {
      state.caracteristicas[c.key].mod_raza = (bt3Data.caracteristicas && bt3Data.caracteristicas[c.key]) || 0;
    });

    const razaCgt5Key = resolverClaveCgt5(nuevaRaza);
    const cgt5Data = (REGLAS_MERP.tablaCGT5 && (REGLAS_MERP.tablaCGT5[razaCgt5Key] || REGLAS_MERP.tablaCGT5[nuevaRaza])) || {};
    state.prob_sortilegios_raza = cgt5Data.prob_sortilegios !== undefined ? cgt5Data.prob_sortilegios : 0;
    state.grados_idiomas_adolescencia = cgt5Data.grados_idiomas_adicionales !== undefined ? cgt5Data.grados_idiomas_adicionales : 0;
    state.puntos_historial_total = cgt5Data.puntos_historial !== undefined ? cgt5Data.puntos_historial : 3;

    state.grados_adolescencia = {};
    if (cgt5Data.mm) Object.assign(state.grados_adolescencia, cgt5Data.mm);
    if (cgt5Data.armas) Object.assign(state.grados_adolescencia, cgt5Data.armas);
    if (cgt5Data.generales) Object.assign(state.grados_adolescencia, cgt5Data.generales);
    if (cgt5Data.subterfugio) Object.assign(state.grados_adolescencia, cgt5Data.subterfugio);
    if (cgt5Data.magicas) Object.assign(state.grados_adolescencia, cgt5Data.magicas);
    if (cgt5Data.otras) Object.assign(state.grados_adolescencia, cgt5Data.otras);

    if (reiniciarOpciones) {
      cargarIdiomasNativos(nuevaRaza);
      inicializarRanurasHistorial();
    }

    sincronizarSecundariasRaciales();

    // Aplicar restricciones de profesión del Apéndice 1 (Págs. 86-105)
    const permProf = esProfesionPermitidaRaza(state.profesion, nuevaRaza);
    if (!permProf.permitida) {
      aplicarProfesion("Guerrero");
    } else {
      renderizarProfesiones();
    }

    renderizarSpecsRaza();
    if (reiniciarOpciones) {
      state.historia_origen = "";
      state.historia_estirpe = "";
    }
    if (typeof actualizarSelectoresCulturaHistoria === 'function') actualizarSelectoresCulturaHistoria();
    renderizarResumenAdolescencia();
    renderizarWizardSecundarias();
    actualizarFormulaSortilegios();
    recalcularTodo();
  }

  function resolverClaveBt3(razaNombre) {
    if (!razaNombre) return "Humano";
    if (REGLAS_MERP.tablaBT3 && REGLAS_MERP.tablaBT3[razaNombre]) return razaNombre;

    const MAPA_BT3 = {
      "Elfos Noldor": "Elfo Noldor",
      "Elfo Noldor": "Elfo Noldor",
      "Elfos Sindar": "Elfo Sindar",
      "Elfo Sindar": "Elfo Sindar",
      "Elfos Silvanos": "Elfo Silvano",
      "Elfo Silvano": "Elfo Silvano",
      "Elfo silvano": "Elfo Silvano",
      "Medio elfos": "Medio elfo",
      "Medio elfo": "Medio elfo",
      "Enanos": "Enano",
      "Enano": "Enano",
      "Hobbits": "Hobbit",
      "Hobbit": "Hobbit",
      "Umli": "Umli",
      "Woses": "Wose",
      "Wose": "Wose",
      "Orcos": "Orco",
      "Orco": "Orco",
      "Medio orcos": "Medio orco",
      "Medio orco": "Medio orco",
      "Uruk-hai": "Uruk-hai",
      "Trolls": "Troll",
      "Troll": "Troll",
      "Olog-hai": "Olog-hai",
      "Medio trolls": "Medio troll",
      "Medio troll": "Medio troll",
      "Dúnedain": "Dúnedain",
      "Dúnadan": "Dúnedain",
      // Los Númenóreanos Negros fueron corrompidos y se les considera humanos normales
      "Núm. Negros": "Humano",
      "Númenóreanos Negros": "Humano",
      "Númenóreano Negro": "Humano",
      "Campesinos": "Humano",
      "Campesino": "Humano",
      "Burgueses": "Humano",
      "Burgués": "Humano"
    };

    if (MAPA_BT3[razaNombre]) {
      const target = MAPA_BT3[razaNombre];
      if (REGLAS_MERP.tablaBT3 && REGLAS_MERP.tablaBT3[target]) return target;
    }

    const humanos = [
      "Rohirrim", "Rohîr", "Beórnidas", "Beórnida", "H. de los bosques", "Hombres de los bosques",
      "Hombre de los bosques", "Dorwinrim", "Dorwinadan", "Lossoth", "Lossadan", "Dunlendinos",
      "Dunlendino", "Hombres del Este", "Hombre del Este", "Haradrim", "Haradan", "Corsarios",
      "Corsario", "Variags", "Variag", "Campesinos", "Campesino", "Burgueses", "Burgués",
      "Núm. Negros", "Númenóreanos Negros", "Númenóreano Negro"
    ];
    if (humanos.includes(razaNombre)) return "Humano";

    const lower = razaNombre.toLowerCase();
    if (lower.includes("noldor")) return "Elfo Noldor";
    if (lower.includes("sindar")) return "Elfo Sindar";
    if (lower.includes("silvano")) return "Elfo Silvano";
    if (lower.includes("medio elfo")) return "Medio elfo";
    if (lower.includes("enano")) return "Enano";
    if (lower.includes("hobbit")) return "Hobbit";
    if (lower.includes("umli")) return "Umli";
    if (lower.includes("wose")) return "Wose";
    if (lower.includes("uruk")) return "Uruk-hai";
    if (lower.includes("olog")) return "Olog-hai";
    if (lower.includes("medio troll")) return "Medio troll";
    if (lower.includes("troll")) return "Troll";
    if (lower.includes("medio orco")) return "Medio orco";
    if (lower.includes("orco")) return "Orco";
    if (lower.includes("dúnedain") || lower.includes("dunedain")) return "Dúnedain";

    return "Humano";
  }

  function normalizarNombreRaza(raza) {
    if (!raza) return "Campesinos";
    const r = raza.trim();
    const MAPA = {
      "Núm. Negros": "Númenóreanos Negros",
      "Númenóreano Negro": "Númenóreanos Negros",
      "Núm. negros": "Númenóreanos Negros",
      "H. de los bosques": "Hombres de los bosques",
      "Hombre de los bosques": "Hombres de los bosques",
      "Rohîr": "Rohirrim",
      "Beórnida": "Beórnidas",
      "Dorwinadan": "Dorwinrim",
      "Lossadan": "Lossoth",
      "Dunlendino": "Dunlendinos",
      "Hombre del Este": "Hombres del Este",
      "Haradan": "Haradrim",
      "Corsario": "Corsarios",
      "Variag": "Variags",
      "Campesino": "Campesinos",
      "Burgués": "Burgueses",
      "Dúnadan": "Dúnedain",
      "Elfo Noldor": "Elfos Noldor",
      "Elfo noldor": "Elfos Noldor",
      "Elfo Sindar": "Elfos Sindar",
      "Elfo sindar": "Elfos Sindar",
      "Elfo Silvano": "Elfos Silvanos",
      "Elfo silvano": "Elfos Silvanos",
      "Medio elfo": "Medio elfos",
      "Enano": "Enanos",
      "Hobbit": "Hobbits",
      "Wose": "Woses",
      "Orco": "Orcos",
      "Medio orco": "Medio orcos",
      "Troll": "Trolls",
      "Medio troll": "Medio trolls"
    };
    if (MAPA[r]) return MAPA[r];
    const rLow = r.toLowerCase();
    for (const [k, v] of Object.entries(MAPA)) {
      if (k.toLowerCase() === rLow) return v;
    }
    return r;
  }

  function resolverClaveCgt5(razaNombre) {
    if (!razaNombre) return "Campesinos";
    if (REGLAS_MERP.tablaCGT5 && REGLAS_MERP.tablaCGT5[razaNombre]) return razaNombre;
    const norm = normalizarNombreRaza(razaNombre);
    if (REGLAS_MERP.tablaCGT5 && REGLAS_MERP.tablaCGT5[norm]) return norm;
    if (REGLAS_MERP.tablaCGT5) {
      const low = razaNombre.toLowerCase();
      const match = Object.keys(REGLAS_MERP.tablaCGT5).find(k => k.toLowerCase() === low || k.toLowerCase().includes(low) || low.includes(k.toLowerCase()));
      if (match) return match;
    }
    return "Campesinos";
  }

  function obtenerApendice1Raza(razaNombre) {
    const rName = razaNombre || state.raza || "Campesinos";
    const razas = REGLAS_MERP.razas || {};
    if (razas[rName] && razas[rName].apendice1) return razas[rName].apendice1;
    const cgt5Key = resolverClaveCgt5(rName);
    if (razas[cgt5Key] && razas[cgt5Key].apendice1) return razas[cgt5Key].apendice1;
    const norm = normalizarNombreRaza(rName);
    if (razas[norm] && razas[norm].apendice1) return razas[norm].apendice1;
    return {};
  }

  function esProfesionPermitidaRaza(nombreProf, razaNombre) {
    const ap1 = obtenerApendice1Raza(razaNombre);
    const prohibidas = ap1.profesiones_prohibidas || [];
    const raras = ap1.profesiones_raras || [];
    const prohibidaRaza = prohibidas.includes(nombreProf);
    const rara = raras.includes(nombreProf);
    const permitida = Boolean(state.omitir_restricciones_dj) || !prohibidaRaza;
    return {
      permitida,
      prohibidaRaza,
      rara,
      motivo: ap1.restriccion_texto || "Ninguna."
    };
  }

  const ELFO_PRESENCIA_CONFIG = {
    "Elfos Noldor": {
      topMax: 1,
      etiquetaCorto: "1.º más alto",
      etiquetaBadge: "🧝 Regla Noldor: 1.º más alto",
      rs1Nota: "*Debe ser el valor más alto (1º)",
      descripcion: "Cada elfo Noldor debe asignar su valor más alto (1.º) a la Presencia (Sección 2.21, Pág. 14)."
    },
    "Elfos Sindar": {
      topMax: 2,
      etiquetaCorto: "uno de los 2 más altos",
      etiquetaBadge: "🧝 Regla Sindar: Top 2 más altos",
      rs1Nota: "*Uno de los 2 más altos",
      descripcion: "Cada elfo Sindar debe asignar uno de sus dos valores más altos (Top 2) a la Presencia (Sección 2.21, Pág. 14)."
    },
    "Elfos Silvanos": {
      topMax: 3,
      etiquetaCorto: "uno de los 3 más altos",
      etiquetaBadge: "🧝 Regla Silvana: Top 3 más altos",
      rs1Nota: "*Uno de los 3 más altos",
      descripcion: "Cada elfo Silvano debe asignar uno de sus tres valores más altos (Top 3) a la Presencia (Sección 2.21, Pág. 14)."
    }
  };

  function obtenerRestriccionPresenciaRaza(razaNombre) {
    const rName = razaNombre || state.raza || "Campesinos";
    const norm = normalizarNombreRaza(rName);
    const ap1 = obtenerApendice1Raza(rName);
    const cfg = ELFO_PRESENCIA_CONFIG[norm] || ELFO_PRESENCIA_CONFIG[rName];
    const topMax = ap1.restriccion_presencia_top || (cfg ? cfg.topMax : 0);
    if (!topMax) return null;
    const baseCfg = cfg || (
      topMax === 1 ? ELFO_PRESENCIA_CONFIG["Elfos Noldor"]
      : (topMax === 2 ? ELFO_PRESENCIA_CONFIG["Elfos Sindar"] : ELFO_PRESENCIA_CONFIG["Elfos Silvanos"])
    );
    return {
      topMax,
      etiquetaCorto: baseCfg.etiquetaCorto,
      etiquetaBadge: baseCfg.etiquetaBadge,
      rs1Nota: baseCfg.rs1Nota,
      descripcion: ap1.restriccion_presencia_texto || baseCfg.descripcion
    };
  }

  function validarRestriccionPresenciaElfos() {
    const restr = obtenerRestriccionPresenciaRaza(state.raza);
    if (!restr) {
      return { aplica: false, cumple: true, cumpleRegla: true, omitidaPorDJ: false };
    }

    const entradas = CARACS_KEYS.map(c => {
      const s = state.caracteristicas[c.key] || {};
      const base = s.tirada_base !== undefined ? s.tirada_base : (s.valor !== undefined ? s.valor : 50);
      return {
        key: c.key,
        abr: c.abr,
        label: c.label,
        val: Number(base) || 0,
        cp90: Boolean(s.cp_sustituido_90),
        pre90: s.tirada_pre_90 !== undefined && s.tirada_pre_90 !== null ? Number(s.tirada_pre_90) : undefined
      };
    });

    const preEntry = entradas.find(e => e.key === 'presencia') || { val: 50 };
    const valPre = preEntry.val;
    let superiores = entradas.filter(e => e.key !== 'presencia' && e.val > valPre);
    let puestoActual = superiores.length + 1;
    let cumpleRegla = superiores.length < restr.topMax;
    let notaRegla90 = false;

    // Si se aplicó la Regla del 90 (Paso 5) en una CP distinta de Presencia después de asignar las tiradas (Paso 4),
    // verificar si la asignación de tiradas original sí cumplía la restricción élfica.
    if (!cumpleRegla) {
      const hayCp90Externa = entradas.some(e => e.key !== 'presencia' && e.cp90);
      if (hayCp90Externa) {
        const entradasPre90 = entradas.map(e => (e.key !== 'presencia' && e.cp90 && e.pre90 !== undefined)
          ? Object.assign({}, e, { val: e.pre90 })
          : e);
        const supPre90 = entradasPre90.filter(e => e.key !== 'presencia' && e.val > valPre);
        if (entriesHavePre90(entradas) && supPre90.length < restr.topMax) {
          cumpleRegla = true;
          notaRegla90 = true;
          superiores = supPre90;
          puestoActual = supPre90.length + 1;
        } else if (!entriesHavePre90(entradas)) {
          const supSinCP = entradas.filter(e => e.key !== 'presencia' && !e.cp90 && e.val > valPre);
          const preIdx = state.asignacion_dados ? state.asignacion_dados.presencia : null;
          const dados = Array.isArray(state.tiradas_disponibles) ? state.tiradas_disponibles : [];
          if (supSinCP.length < restr.topMax && preIdx !== null && preIdx !== undefined && dados.length > 0) {
            const dadosSup = dados.filter(v => Number(v) > valPre).length;
            if (dadosSup < restr.topMax) {
              cumpleRegla = true;
              notaRegla90 = true;
              superiores = supSinCP;
              puestoActual = Math.max(supSinCP.length + 1, dadosSup + 1);
            }
          }
        }
      }
    }

    const omitidaPorDJ = Boolean(state.omitir_restricciones_dj);
    return {
      aplica: true,
      topMax: restr.topMax,
      restriccion: restr,
      cumple: omitidaPorDJ || cumpleRegla,
      cumpleRegla,
      omitidaPorDJ,
      notaRegla90,
      valPre,
      puestoActual,
      superiores
    };
  }

  function entriesHavePre90(entradas) {
    return entradas.some(e => e.key !== 'presencia' && e.cp90 && e.pre90 !== undefined);
  }

  function corregirPresenciaElfos() {
    if (Array.isArray(state.tiradas_disponibles) && state.tiradas_disponibles.length >= 6) {
      autoAsignarTodosMayorAMenor();
      return;
    }
    const baseVal = k => {
      const s = state.caracteristicas[k] || {};
      return s.tirada_base !== undefined ? Number(s.tirada_base) : Number(s.valor || 50);
    };
    let topKey = 'presencia';
    let topVal = baseVal('presencia');
    CARACS_KEYS.forEach(c => {
      const v = baseVal(c.key);
      if (v > topVal) {
        topVal = v;
        topKey = c.key;
      }
    });
    if (topKey !== 'presencia') {
      const prevPre = baseVal('presencia');
      state.caracteristicas.presencia.tirada_base = topVal;
      state.caracteristicas.presencia.valor = topVal + (state.caracteristicas.presencia.inc_historial || 0);
      state.caracteristicas[topKey].tirada_base = prevPre;
      state.caracteristicas[topKey].valor = prevPre + (state.caracteristicas[topKey].inc_historial || 0);
      delete state.caracteristicas.presencia.cp_sustituido_90;
      delete state.caracteristicas.presencia.tirada_pre_90;
      delete state.caracteristicas[topKey].cp_sustituido_90;
      delete state.caracteristicas[topKey].tirada_pre_90;
    }
    renderizarInputsCaracteristicas();
    recalcularTodo();
  }

  function actualizarBannerElfosPresencia() {
    const banner = document.getElementById('elfos-presencia-banner');
    const res = validarRestriccionPresenciaElfos();
    const rowPre = document.getElementById('row-carac-presencia');
    const badgePre = document.getElementById('badge-elfos-pre-status');

    if (!res.aplica) {
      if (banner) {
        banner.style.display = 'none';
        banner.innerHTML = '';
      }
      if (rowPre && rowPre.style) {
        rowPre.style.background = '';
      }
      if (badgePre) {
        badgePre.style.display = 'none';
      }
      return res;
    }

    if (banner) {
      banner.style.display = 'block';
      let bg = '#ecfdf5';
      let border = '#10b981';
      let color = '#065f46';
      let estadoHtml = `✅ <strong>Cumplida:</strong> Presencia (${res.valPre}) está en posición <strong>${res.puestoActual}.ª</strong> (requisito: ${res.restriccion.etiquetaCorto}).`;
      if (res.notaRegla90) {
        estadoHtml += ' <em>(Cumplida en la asignación de tiradas antes de aplicar la Regla del 90 en la CP).</em>';
      }

      if (res.omitidaPorDJ && !res.cumpleRegla) {
        bg = '#eff6ff';
        border = '#3b82f6';
        color = '#1e3a8a';
        estadoHtml = `ℹ️ <strong>Omitida por criterio del DJ (Pág. 86):</strong> actualmente Presencia (${res.valPre}) ocupa el puesto ${res.puestoActual}.º.`;
      } else if (!res.cumple) {
        bg = '#fef2f2';
        border = '#dc2626';
        color = '#991b1b';
        const supList = res.superiores.map(e => `${e.abr} (${e.val})`).join(', ');
        estadoHtml = `⚠️ <strong>Restricción incumplida:</strong> Presencia tiene <strong>${res.valPre}</strong> (puesto ${res.puestoActual}.º), por debajo de ${supList}. Debe recibir <strong>${res.restriccion.etiquetaCorto}</strong>. <button type="button" id="btn-elfos-auto-fix" class="btn btn-sm btn-accent" style="margin-left:8px; padding:2px 8px; font-size:11.5px;">⚡ Autoajustar según regla élfica</button>`;
      }

      banner.style.background = bg;
      banner.style.border = `1.5px solid ${border}`;
      banner.style.color = color;
      banner.innerHTML = `
        <div><strong>🧝 Restricción racial de características (${state.raza}, Sección 2.21, Pág. 14):</strong> ${res.restriccion.descripcion}</div>
        <div style="margin-top:4px;">${estadoHtml}</div>
      `;

      const btnFix = document.getElementById('btn-elfos-auto-fix');
      if (btnFix) {
        btnFix.addEventListener('click', corregirPresenciaElfos);
      }
    }

    if (rowPre && rowPre.style) {
      rowPre.style.background = (!res.cumple && !res.omitidaPorDJ) ? 'rgba(254, 226, 226, 0.55)' : '';
    }
    if (badgePre) {
      badgePre.style.display = 'inline-block';
      badgePre.textContent = res.cumple
        ? `${res.restriccion.etiquetaBadge} ✓`
        : `${res.restriccion.etiquetaBadge} ⚠️`;
      badgePre.style.background = res.cumple ? '#dcfce7' : '#fee2e2';
      badgePre.style.color = res.cumple ? '#166534' : '#991b1b';
      badgePre.style.border = `1px solid ${res.cumple ? '#86efac' : '#fca5a5'}`;
    }

    return res;
  }

  function obtenerPenalizacionLuzOrco(ap1) {
    const data = ap1 || obtenerApendice1Raza(state.raza);
    if (data.efectos_luz_clima !== "orco_luz") return 0;
    if (state.luz_entorno === "luz_solar") return -60;
    if (state.luz_entorno === "luz_artificial") return -25;
    return 0;
  }

  function obtenerBonoRacialHabilidad(itemId, catKey, sufijo) {
    const ap1 = obtenerApendice1Raza(state.raza);
    let bono = 0;
    if (ap1.bonos_primarias && ap1.bonos_primarias[itemId]) {
      bono += ap1.bonos_primarias[itemId];
    }
    if (ap1.bonos_primarias_por_profesion && ap1.bonos_primarias_por_profesion[state.profesion]) {
      const profBonos = ap1.bonos_primarias_por_profesion[state.profesion];
      if (profBonos[itemId]) bono += profBonos[itemId];
    }
    if ((catKey === "armas" || sufijo === "BO") && ap1.bono_bo_todas) {
      bono += ap1.bono_bo_todas;
    }
    if (itemId === "bonificacion_defensiva" && ap1.bono_bd) {
      bono += ap1.bono_bd;
    }
    const penLuz = obtenerPenalizacionLuzOrco(ap1);
    if (penLuz !== 0 && (["mm", "armas", "generales", "subterfugio", "magicas"].includes(catKey) || itemId === "percepcion")) {
      bono += penLuz;
    }
    return bono;
  }

  function calcularEsp1ItemHabilidad(item, catKey) {
    if (item.id === "desarrollo_fisico") return 5;
    const bonoRacial = obtenerBonoRacialHabilidad(item.id, catKey, item.sufijo);
    if (item.id === "bonificacion_defensiva") return bonoRacial;
    if (item.id.startsWith("tr_")) {
      const trKeyMap = {
        tr_esencia: "esencia",
        tr_canalizacion: "canalizacion",
        tr_venenos: "veneno",
        tr_enfermedad: "enfermedad"
      };
      const trKey = trKeyMap[item.id];
      const razaBt3Key = resolverClaveBt3(state.raza);
      const trData = (REGLAS_MERP.tablaBT3 && REGLAS_MERP.tablaBT3[razaBt3Key] && REGLAS_MERP.tablaBT3[razaBt3Key].tr) || {};
      return ((trKey && trData[trKey] !== undefined) ? trData[trKey] : 0) + bonoRacial;
    }
    const baseFijo = (item.esp1Fijo !== null && item.esp1Fijo !== undefined) ? item.esp1Fijo : 0;
    return baseFijo + bonoRacial;
  }

  function obtenerBonoRacialSecundaria(secId) {
    const ap1 = obtenerApendice1Raza(state.raza);
    const bonoSec = (ap1.bonos_secundarias && ap1.bonos_secundarias[secId]) || 0;
    return bonoSec + obtenerPenalizacionLuzOrco(ap1);
  }

  function obtenerBonoRacialBD() {
    const ap1 = obtenerApendice1Raza(state.raza);
    return ap1.bono_bd || 0;
  }

  function sincronizarSecundariasRaciales() {
    if (!Array.isArray(state.habilidades_secundarias)) state.habilidades_secundarias = [];
    const ap1 = obtenerApendice1Raza(state.raza);
    const nivel = Math.max(1, (state.datos_generales && state.datos_generales.nivel) || 1);
    const idsRacialesDeseados = Object.keys(ap1.bonos_secundarias || {});
    const esBeornidaCambiante = resolverClaveCgt5(state.raza) === "Beórnidas" && Boolean(state.beornida_cambiante) && Boolean(ap1.habilidad_especial_opcional);
    if (esBeornidaCambiante) {
      idsRacialesDeseados.push(ap1.habilidad_especial_opcional.id);
    }

    // Limpiar secundarias raciales previas que no tengan grados manuales ni pertenezcan a la raza actual
    state.habilidades_secundarias = state.habilidades_secundarias.filter(s => {
      if (!s || !s.origen_racial) return true;
      if (s.id === "cambiar_de_forma") return esBeornidaCambiante;
      if (idsRacialesDeseados.includes(s.id)) return true;
      return (s.grados_historial || 0) > 0 || (s.grados_desarrollo || 0) > 0 || Boolean(s.agregada_manualmente);
    });

    idsRacialesDeseados.forEach(secId => {
      const existente = state.habilidades_secundarias.find(s => s.id === secId);
      if (secId === "cambiar_de_forma" && ap1.habilidad_especial_opcional) {
        const esp = ap1.habilidad_especial_opcional;
        const gradosCambiante = (esp.grados_por_nivel || 2) * nivel;
        if (existente) {
          existente.origen_racial = true;
          existente.grados_historial = gradosCambiante;
          existente.sufijo = esp.sufijo || "MT-2";
        } else {
          state.habilidades_secundarias.push({
            id: esp.id,
            nombre: esp.nombre,
            carac: esp.carac || "intuicion",
            abr: esp.abr || "I",
            sufijo: esp.sufijo || "MT-2",
            desc: esp.nota || "Capacidad racial de Beórnidas Cambiantes (Pág. 93).",
            categoria_pd: "generales",
            grados_historial: gradosCambiante,
            grados_desarrollo: 0,
            bono_esp: 0,
            bono_obj: 0,
            origen_racial: true,
            agregada_manualmente: false
          });
        }
        return;
      }

      if (!existente) {
        const def = (REGLAS_MERP.habilidadesSecundarias || []).find(x => x.id === secId);
        if (def) {
          state.habilidades_secundarias.push({
            id: def.id,
            nombre: def.nombre,
            carac: def.carac,
            abr: def.abr,
            sufijo: def.sufijo || "ME",
            desc: def.desc || "",
            categoria_pd: def.sufijo === "MM" ? "mm" : (def.sufijo === "PE" ? "subterfugio" : "generales"),
            grados_historial: 0,
            grados_desarrollo: 0,
            bono_esp: 0,
            bono_obj: 0,
            origen_racial: true,
            agregada_manualmente: false
          });
        }
      }
    });
  }

  function capitalizarInicio(txt) {
    const t = String(txt || '').trim();
    if (!t) return '';
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  function parsearOpcionesColor(raw) {
    const txt = String(raw || '').trim();
    if (!txt) return [];
    if (/moreno\s+o\s+pelirrojo,\s*rizado\s+u\s+ondulado/i.test(txt)) {
      return [
        { val: 'Moreno rizado', w: 1 },
        { val: 'Moreno ondulado', w: 1 },
        { val: 'Pelirrojo rizado', w: 1 },
        { val: 'Pelirrojo ondulado', w: 1 }
      ];
    }
    if (/negro\s+liso\s+o\s+rizado/i.test(txt)) {
      return [
        { val: 'Negro liso', w: 1 },
        { val: 'Negro rizado', w: 1 }
      ];
    }
    if (/^negros\s*\(brillan rojo al enfadarse\)$/i.test(txt)) {
      return [{ val: 'Negros', w: 1 }];
    }

    const splitLista = seg => String(seg || '')
      .split(/\s*(?:,|\s+o\s+|\s+u\s+)\s*/i)
      .map(s => capitalizarInicio(s.trim()))
      .filter(Boolean);

    const mVeces = txt.match(/^(.*?)\s*\(\s*a veces\s+([^)]+)\s*\)$/i);
    if (mVeces) {
      const primarios = splitLista(mVeces[1]).map(v => ({ val: v, w: 4 }));
      const secundarios = splitLista(mVeces[2]).map(v => ({ val: v, w: 1 }));
      return [...primarios, ...secundarios];
    }

    return splitLista(txt).map(v => ({ val: v, w: 1 }));
  }

  function parsearOpcionesEstatura(raw) {
    const txt = String(raw || '').trim();
    if (!txt) return { opciones: [], min: null, max: null, fija: '' };
    const mRango = txt.match(/^(\d+[.,]\d+)\s*[-–]\s*(\d+[.,]\d+)\s*m/i);
    if (mRango) {
      const min = parseFloat(mRango[1].replace(',', '.'));
      const max = parseFloat(mRango[2].replace(',', '.'));
      if (!isNaN(min) && !isNaN(max) && max > min) {
        const fmt = n => `${n.toFixed(2).replace('.', ',')} m`;
        const baja = min + (max - min) * 0.2;
        const media = (min + max) / 2;
        const alta = min + (max - min) * 0.8;
        return {
          opciones: [
            { val: fmt(baja), w: 1 },
            { val: fmt(media), w: 2 },
            { val: fmt(alta), w: 1 }
          ],
          min,
          max,
          fija: ''
        };
      }
    }
    return { opciones: [{ val: txt, w: 1 }], min: null, max: null, fija: txt };
  }

  function singularizarPalabraActitud(rawPalabra, esM) {
    const raw = String(rawPalabra || '').trim();
    if (!raw) return '';
    const low = raw.toLowerCase();
    const irreg = {
      'seguros': esM ? 'Segura' : 'Seguro',
      'mismos': esM ? 'misma' : 'mismo',
      'charlatanes': esM ? 'Charlatana' : 'Charlatán',
      'holgazanes': esM ? 'Holgazana' : 'Holgazán',
      'juguetones': esM ? 'Juguetona' : 'Juguetón',
      'burlones': esM ? 'Burlona' : 'Burlón',
      'gruñones': esM ? 'Gruñona' : 'Gruñón',
      'jóvenes': 'Joven',
      'comunes': 'Común',
      'corteses': 'Cortés',
      'monteses': 'Montés'
    };
    if (irreg[low]) return irreg[low];

    if (/^(.*?)[aeiouáéíóú]ces$/i.test(raw)) {
      return capitalizarInicio(raw.replace(/ces$/i, 'z'));
    }
    if (/[bcdfghjklmnpqrstvwxyz]ces$/i.test(raw)) {
      return capitalizarInicio(raw.replace(/s$/i, ''));
    }
    if (/ones$/i.test(raw)) {
      return capitalizarInicio(esM ? raw.replace(/ones$/i, 'ona') : raw.replace(/ones$/i, 'ón'));
    }
    if (/anes$/i.test(raw)) {
      return capitalizarInicio(esM ? raw.replace(/anes$/i, 'ana') : raw.replace(/anes$/i, 'án'));
    }
    if (/ores$/i.test(raw)) {
      return capitalizarInicio(esM ? raw.replace(/ores$/i, 'ora') : raw.replace(/ores$/i, 'or'));
    }
    if (/[aeiouáéíóú]les$/i.test(raw) && !/bles$/i.test(raw)) {
      return capitalizarInicio(raw.replace(/es$/i, ''));
    }
    if (/es$/i.test(raw)) {
      return capitalizarInicio(raw.replace(/s$/i, ''));
    }
    if (/os$/i.test(raw)) {
      return capitalizarInicio(raw.replace(/os$/i, esM ? 'a' : 'o'));
    }
    if (/stas$/i.test(raw)) {
      return capitalizarInicio(raw.replace(/s$/i, ''));
    }
    return capitalizarInicio(raw);
  }

  function singularizarRasgoActitud(termino, sexo = 'H') {
    const esM = sexo === 'M';
    const raw = String(termino || '').trim().replace(/\.$/, '');
    if (!raw) return '';
    const low = raw.toLowerCase();

    const irregFrases = {
      'porte noble': 'Porte noble',
      'carácter fuerte': 'Carácter fuerte',
      'sentido peculiar del honor': 'Sentido peculiar del honor',
      'seguros de sí mismos': esM ? 'Segura de sí misma' : 'Seguro de sí mismo'
    };
    if (irregFrases[low]) return irregFrases[low];

    // Frases compuestas como "valientes hasta la temeridad" o "muy inquietos": singularizar el adjetivo clave
    if (/\s/.test(low)) {
      const mPrep = raw.match(/^([^\s]+)\s+((?:hasta|con|en|de|para|por|sin)\b.*)$/i);
      if (mPrep) {
        return `${singularizarPalabraActitud(mPrep[1], esM)} ${mPrep[2]}`;
      }
      const mAdv = raw.match(/^(muy|poco|algo|bastante)\s+([^\s]+)$/i);
      if (mAdv) {
        return `${capitalizarInicio(mAdv[1])} ${singularizarPalabraActitud(mAdv[2], esM).toLowerCase()}`;
      }
      return capitalizarInicio(raw);
    }

    return singularizarPalabraActitud(raw, esM);
  }

  function parsearOpcionesActitud(raw, sexo = 'H') {
    const txt = String(raw || '').trim();
    if (!txt) return [];
    const partes = txt
      .split(/\s*(?:,|\s+y\s+|\s+e\s+)\s*/i)
      .map(p => singularizarRasgoActitud(p, sexo))
      .filter(Boolean);
    return Array.from(new Set(partes));
  }

  function elegirPonderado(opciones) {
    if (!Array.isArray(opciones) || opciones.length === 0) return '';
    const total = opciones.reduce((acc, o) => acc + (o.w || 1), 0);
    let r = Math.random() * total;
    for (const o of opciones) {
      r -= (o.w || 1);
      if (r <= 0) return o.val;
    }
    return opciones[opciones.length - 1].val;
  }

  const NOMBRES_RAZAS_HISTORIA = {
    "Dúnedain": { h: ["Aradan", "Barahir", "Halbarad", "Eldarion", "Damrod", "Dirhael", "Valandil"], m: ["Morwen", "Gilraen", "Finduilas", "Ivorwen", "Lothíriel", "Berúthiel"] },
    "Campesinos": { h: ["Aldor", "Bram", "Milo", "Garrick", "Rowan", "Tomas", "Barney"], m: ["Clara", "Nora", "Rosie", "Hilda", "Marta", "Bess"] },
    "Burgueses": { h: ["Cebadilla", "Cedric", "Corwin", "Gideon", "Anselm", "Tarin", "Marlowe"], m: ["Beatriz", "Livia", "Mirabel", "Elena", "Celia", "Marga"] },
    "Rohirrim": { h: ["Éomer", "Erkenbrand", "Elfhelm", "Háma", "Grimbold", "Déorwine", "Ceol"], m: ["Éowyn", "Hild", "Elfhild", "Théodwyn", "Freawine", "Lífa"] },
    "Beórnidas": { h: ["Beorn", "Grimbeorn", "Beren", "Arnulf", "Vikar", "Thorben", "Hrothgar"], m: ["Astrid", "Bera", "Freya", "Sigrid", "Ingrid", "Thora"] },
    "H. de los bosques": { h: ["Rúmil", "Arngrim", "Haldir", "Garth", "Wulfstan", "Kaelen", "Brand"], m: ["Silvia", "Aelwen", "Ysolde", "Brynna", "Maia", "Astrid"] },
    "Dorwinrim": { h: ["Aldamir", "Vëantur", "Castamir", "Doron", "Targon", "Erendis"], m: ["Níniel", "Varda", "Súlima", "Irielle", "Doreth", "Celeste"] },
    "Lossoth": { h: ["Arvedui", "Kalli", "Ilmar", "Väinö", "Tapio", "Sisu", "Lumi"], m: ["Aino", "Tuuli", "Katri", "Sirkka", "Ilona", "Meri"] },
    "Dunlendinos": { h: ["Wulf", "Freca", "Bran", "Cadfan", "Madoc", "Gethin", "Tudor"], m: ["Bryn", "Gwenllian", "Rhiannon", "Morwenna", "Elen", "Mair"] },
    "Hombres del Este": { h: ["Khamûl", "Bór", "Ulfang", "Uldor", "Brodda", "Sargan", "Tark"], m: ["Zara", "Kira", "Sora", "Talia", "Nadia", "Vesper"] },
    "Haradrim": { h: ["Suladân", "Cassimir", "Zahir", "Tariq", "Farid", "Karim", "Rashid"], m: ["Zafira", "Layla", "Samira", "Nadia", "Soraya", "Yasmin"] },
    "Corsarios": { h: ["Castamir", "Sangahyando", "Angamaitë", "Drakko", "Vardek", "Korsar"], m: ["Maris", "Sirena", "Nerea", "Corina", "Valeria", "Selene"] },
    "Variags": { h: ["Khandor", "Varak", "Tarkun", "Dragan", "Batu", "Orkhan"], m: ["Tamina", "Zarina", "Sura", "Darya", "Meral", "Ayla"] },
    "Núm. Negros": { h: ["Herumor", "Fuinur", "Ar-Pharazôn", "Malakor", "Sauronor", "Zimrahin"], m: ["Zimraphel", "Mirielis", "Beruth", "Morwenis", "Númeniel", "Vanyaris"] },
    "Elfos Noldor": { h: ["Glorfindel", "Celebrimbor", "Gildor", "Maedhros", "Fingon", "Voronwë", "Erestor"], m: ["Galadriel", "Idril", "Aredhel", "Finduilas", "Nerdanel", "Indis"] },
    "Elfos Sindar": { h: ["Beleg", "Mablung", "Círdan", "Celeborn", "Thingol", "Orophin", "Daeron"], m: ["Lúthien", "Nimloth", "Celebrían", "Arwen", "Míriel", "Elwing"] },
    "Elfos Silvanos": { h: ["Legolas", "Haldir", "Rúmil", "Mepandir", "Amroth", "Thranduil", "Lindir"], m: ["Nimrodel", "Tauriel", "Silmarien", "Líriel", "Aranel", "Mithrellas"] },
    "Medio elfos": { h: ["Elrond", "Elros", "Elladan", "Elrohir", "Dior", "Eärendil"], m: ["Arwen", "Elwing", "Lúthien", "Celebrían", "Galadwen", "Níniel"] },
    "Enanos": { h: ["Thorin", "Balin", "Dwalin", "Glóin", "Óin", "Bifur", "Gimli", "Thráin"], m: ["Dís", "Kíla", "Bryn", "Thora", "Hilda", "Runa"] },
    "Hobbits": { h: ["Bilbo", "Frodo", "Meriadoc", "Peregrin", "Samsagaz", "Bandobras", "Folco"], m: ["Rosita", "Lobelia", "Prímula", "Belladona", "Diamante", "Elanor"] },
    "Umli": { h: ["Ulmor", "Bardin", "Torgrim", "Hakon", "Keld", "Snorri"], m: ["Astrid", "Signe", "Bera", "Greta", "Freja", "Ragnhild"] },
    "Woses": { h: ["Ghân-buri-Ghân", "Drûg", "Krag", "Thok", "Bûr", "Mog"], m: ["Drûna", "Shala", "Bûra", "Kira", "Moga", "Tala"] },
    "Medio orcos": { h: ["Grishnákh", "Mauhúr", "Snaga", "Boz", "Krag", "Vorg"], m: ["Grisha", "Vorga", "Kraga", "Skara", "Bura", "Naza"] },
    "Orcos": { h: ["Azog", "Bolg", "Shagrat", "Gorbag", "Ufthak", "Lagduf", "Muzgash"], m: ["Grima", "Skara", "Urzha", "Barga", "Kruga", "Morgra"] },
    "Uruk-hai": { h: ["Uglúk", "Lurtz", "Shagrat", "Vraskû", "Lugdush", "Mauhúr"], m: ["Urzha", "Varga", "Karga", "Shagra", "Lugra", "Draka"] },
    "Medio trolls": { h: ["Gorgor", "Brak", "Thok", "Kragor", "Morg", "Skar"], m: ["Braka", "Thoka", "Gorga", "Kragra", "Morga", "Skara"] },
    "Trolls": { h: ["Tom", "Bert", "Guille", "Rogrog", "Gorg", "Brog"], m: ["Berta", "Gorga", "Broga", "Troga", "Morga", "Roga"] },
    "Olog-hai": { h: ["Gorgûn", "Olog", "Brogûn", "Kharg", "Morgûn", "Thrag"], m: ["Gorgûna", "Broga", "Kharga", "Morgûna", "Thraga", "Ologa"] }
  };

  function obtenerClaveTablaHistoriaRaza(raza) {
    const raw = String(raza || '').trim();
    if (!raw) return 'Campesinos';
    if (NOMBRES_RAZAS_HISTORIA[raw]) return raw;
    const norm = normalizarNombreRaza(raw);
    if (NOMBRES_RAZAS_HISTORIA[norm]) return norm;
    const aliasInv = {
      'Hombres de los bosques': 'H. de los bosques',
      'Númenóreanos Negros': 'Núm. Negros',
      'Elfo Silvano': 'Elfos Silvanos',
      'Elfo silvano': 'Elfos Silvanos',
      'Elfo Sindar': 'Elfos Sindar',
      'Elfo sindar': 'Elfos Sindar',
      'Elfo Noldor': 'Elfos Noldor',
      'Elfo noldor': 'Elfos Noldor'
    };
    if (aliasInv[raw]) return aliasInv[raw];
    if (aliasInv[norm]) return aliasInv[norm];
    return 'Campesinos';
  }

  function generarNombreAcordeRaza(raza = state.raza, sexo = 'H') {
    const key = obtenerClaveTablaHistoriaRaza(raza);
    const poolObj = NOMBRES_RAZAS_HISTORIA[key] || NOMBRES_RAZAS_HISTORIA["Campesinos"];
    const lista = sexo === 'M' ? poolObj.m : poolObj.h;
    if (!Array.isArray(lista) || lista.length === 0) return 'Aldor';
    const actual = (state.datos_generales.nombre || '').trim();
    const candidatos = lista.filter(n => n.toLowerCase() !== actual.toLowerCase());
    const fuente = candidatos.length > 0 ? candidatos : lista;
    return fuente[Math.floor(Math.random() * fuente.length)];
  }

  function sortearNombreAcordeRaza(sexo = 'H') {
    const nom = generarNombreAcordeRaza(state.raza, sexo);
    state.datos_generales.nombre = nom;
    const inp = document.getElementById('pj-nombre');
    if (inp) inp.value = nom;
    recalcularTodo();
    return nom;
  }

  function parsearAlturaMetros(estaturaStr, ap1 = {}, sexo = 'H', subgrupo = '') {
    const txt = String(estaturaStr || '').trim();
    const mFija = txt.match(/(\d+[.,]\d+)\s*m/i);
    if (mFija && !/[-–]/.test(txt)) {
      const n = parseFloat(mFija[1].replace(',', '.'));
      if (!isNaN(n) && n > 0.3) return n;
    }
    const sub = (ap1.subgrupos_fisicos && subgrupo && ap1.subgrupos_fisicos[subgrupo]) ? ap1.subgrupos_fisicos[subgrupo] : ap1;
    const raw = (sexo === 'M' ? sub.estatura_m : sub.estatura_h) || ap1.estatura_h || '1,75 m';
    const parsed = parsearOpcionesEstatura(raw);
    if (parsed.min !== null && parsed.max !== null) return (parsed.min + parsed.max) / 2;
    const m = String(parsed.fija || '1,75 m').match(/(\d+[.,]\d+)/);
    return m ? parseFloat(m[1].replace(',', '.')) : 1.75;
  }

  function estimarPesoAcordeRaza(raza = state.raza, estaturaStr = '', sexo = 'H', subgrupo = '', pesoOficialStr = '') {
    const off = String(pesoOficialStr || '').trim();
    if (off) return off;

    const ap1 = obtenerApendice1Raza(raza) || {};
    const h = parsearAlturaMetros(estaturaStr, ap1, sexo, subgrupo);
    const key = obtenerClaveTablaHistoriaRaza(raza);
    const factorSexo = sexo === 'M' ? 0.90 : 1.0;

    // Densidad / complexión basada en Apéndice 1 cuando no figura peso fijo en la tabla
    const PERFILES_BMI = {
      "Elfos Silvanos": 19.5,
      "Elfos Sindar": 20.4,
      "Elfos Noldor": 21.8,
      "H. de los bosques": 24.0,
      "Enanos": 35.5,
      "Hobbits": 34.0,
      "Woses": 35.0,
      "Orcos": 38.0,
      "Medio orcos": 28.0,
      "Uruk-hai": 31.5,
      "Medio trolls": 35.0,
      "Trolls": 47.0,
      "Olog-hai": 49.0
    };
    const bmi = PERFILES_BMI[key] || 24.0;
    const kg = Math.max(18, Math.round(h * h * bmi * factorSexo));
    return `${kg} kg`;
  }

  function obtenerRasgosEspecialesSugeridosAPA(apaVal, raza = state.raza) {
    const key = obtenerClaveTablaHistoriaRaza(raza);
    const esElfo = ['Elfos Noldor', 'Elfos Sindar', 'Elfos Silvanos', 'Medio elfos'].includes(key);
    if (apaVal <= 25) {
      return esElfo
        ? ['Cicatriz antigua en el rostro', 'Secuela de fuego o cautiverio oscuro', 'Semblante endurecido por antiguas batallas']
        : ['Cicatriz visible en la mejilla', 'Rostro curtido y marcado por el combate', 'Quemadura antigua en la frente'];
    }
    if (apaVal >= 85) {
      return esElfo
        ? ['Elegancia luminosa de los Primeros Nacidos', 'Porte sereno y voz armoniosa', 'Mirada clara e inolvidable']
        : ['Porte distinguido y presencia magnética', 'Mirada penetrante y facciones nobles', 'Presencia llamativa'];
    }
    return ['Ninguno', 'Tatuaje discreto de clan', 'Mirada atenta y calculadora'];
  }

  function extraerOpcionesRasgosRaza(sexo = 'H', subgrupo = '') {
    const ap1 = obtenerApendice1Raza(state.raza);
    if (!ap1 || Object.keys(ap1).length === 0) {
      return { estaturaInfo: { opciones: [] }, peso: '', pesoEstimado: '', peloOpciones: [], ojosOpciones: [], actitudRasgos: [] };
    }
    const sub = (ap1.subgrupos_fisicos && subgrupo && ap1.subgrupos_fisicos[subgrupo]) ? ap1.subgrupos_fisicos[subgrupo] : ap1;
    const estRaw = sexo === 'M' ? sub.estatura_m : sub.estatura_h;
    const pesoRaw = sexo === 'M' ? sub.peso_m : sub.peso_h;
    const peloRaw = (sub.pelo_tipico !== undefined ? sub.pelo_tipico : ap1.pelo_tipico) || '';
    const ojosRaw = (sub.ojos_tipicos !== undefined ? sub.ojos_tipicos : ap1.ojos_tipicos) || '';
    const actRaw = (sub.actitud_tipica !== undefined ? sub.actitud_tipica : ap1.actitud_tipica) || '';
    const pesoEst = pesoRaw ? pesoRaw : estimarPesoAcordeRaza(state.raza, state.datos_generales?.estatura || estRaw, sexo, subgrupo, '');

    return {
      estaturaInfo: parsearOpcionesEstatura(estRaw),
      peso: pesoRaw || '',
      pesoEstimado: pesoEst,
      peloOpciones: parsearOpcionesColor(peloRaw),
      ojosOpciones: parsearOpcionesColor(ojosRaw),
      actitudRasgos: parsearOpcionesActitud(actRaw, sexo)
    };
  }

  function renderizarChipsRasgosRaza() {
    const sexo = obtenerSexoSeleccionado();
    const sub = obtenerSubgrupoSeleccionado();
    const opts = extraerOpcionesRasgosRaza(sexo, sub);

    const poblar = (contId, campo, inputId, listaVals) => {
      const cont = document.getElementById(contId);
      if (!cont) return;
      cont.innerHTML = '';
      if (!listaVals || listaVals.length === 0) return;
      const actual = (state.datos_generales[campo] || '').trim().toLowerCase();
      listaVals.forEach(val => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'rasgo-chip' + (actual === val.toLowerCase() ? ' active' : '');
        btn.textContent = val;
        btn.title = `Elegir "${val}"`;
        btn.addEventListener('click', () => {
          state.datos_generales[campo] = val;
          const inp = document.getElementById(inputId);
          if (inp) inp.value = val;
          renderizarChipsRasgosRaza();
          recalcularTodo();
        });
        cont.appendChild(btn);
      });
    };

    poblar('chips-pj-estatura', 'estatura', 'pj-estatura', opts.estaturaInfo.opciones.map(o => o.val));
    poblar('chips-pj-peso', 'peso', 'pj-peso', opts.peso ? [opts.peso] : (opts.pesoEstimado ? [opts.pesoEstimado] : []));
    poblar('chips-pj-pelo', 'pelo', 'pj-pelo', opts.peloOpciones.map(o => o.val));
    poblar('chips-pj-ojos', 'ojos', 'pj-ojos', opts.ojosOpciones.map(o => o.val));

    // Actitud: mostrar combinación singular completa + cada rasgo individual
    const actCombos = [];
    if (opts.actitudRasgos.length >= 2) {
      const completo = unirListaEs(opts.actitudRasgos.map((t, i) => (i === 0 ? t : t.toLowerCase())));
      actCombos.push(completo);
    }
    opts.actitudRasgos.forEach(t => {
      if (!actCombos.includes(t)) actCombos.push(t);
    });
    poblar('chips-pj-actitud', 'actitud', 'pj-actitud', actCombos);

    const apaActual = (state.caracteristicas.apariencia && state.caracteristicas.apariencia.valor) || 50;
    poblar('chips-pj-especial', 'especial', 'pj-especial', obtenerRasgosEspecialesSugeridosAPA(apaActual, state.raza));
  }

  function aplicarRasgosFisicosRaza(sexo = "H", subgrupo = "") {
    const ap1 = obtenerApendice1Raza(state.raza);
    if (!ap1 || Object.keys(ap1).length === 0) return;
    const opts = extraerOpcionesRasgosRaza(sexo, subgrupo);

    let estConcreta = opts.estaturaInfo.fija || '';
    if (!estConcreta && opts.estaturaInfo.min !== null && opts.estaturaInfo.max !== null) {
      const randM = opts.estaturaInfo.min + Math.random() * (opts.estaturaInfo.max - opts.estaturaInfo.min);
      estConcreta = `${randM.toFixed(2).replace('.', ',')} m`;
    }

    const pesoConcreto = opts.peso || estimarPesoAcordeRaza(state.raza, estConcreta, sexo, subgrupo, '');
    const peloConcreto = elegirPonderado(opts.peloOpciones);
    const ojosConcreto = elegirPonderado(opts.ojosOpciones);

    let actConcreta = '';
    if (opts.actitudRasgos.length > 0) {
      if (opts.actitudRasgos.length <= 2) {
        actConcreta = unirListaEs(opts.actitudRasgos.map((t, i) => (i === 0 ? t : t.toLowerCase())));
      } else {
        // Elegir 2 o 3 rasgos singulares concretos para evitar listados rígidos repetitivos
        const copia = opts.actitudRasgos.slice();
        const elegidos = [copia.shift()];
        while (copia.length > 0 && elegidos.length < 3) {
          const idx = Math.floor(Math.random() * copia.length);
          elegidos.push(copia.splice(idx, 1)[0]);
        }
        actConcreta = unirListaEs(elegidos.map((t, i) => (i === 0 ? t : t.toLowerCase())));
      }
    }

    const apaActual = (state.caracteristicas.apariencia && state.caracteristicas.apariencia.valor) || 50;
    let especialConcreto = state.datos_generales.especial || '';
    if (!especialConcreto && (apaActual <= 25 || apaActual >= 85)) {
      const sugsEsp = obtenerRasgosEspecialesSugeridosAPA(apaActual, state.raza);
      especialConcreto = sugsEsp[Math.floor(Math.random() * sugsEsp.length)] || '';
    }

    const rasgos = [
      { campo: 'estatura', elId: 'pj-estatura', val: estConcreta || "" },
      { campo: 'peso', elId: 'pj-peso', val: pesoConcreto || "" },
      { campo: 'pelo', elId: 'pj-pelo', val: peloConcreto },
      { campo: 'ojos', elId: 'pj-ojos', val: ojosConcreto },
      { campo: 'actitud', elId: 'pj-actitud', val: actConcreta },
      { campo: 'especial', elId: 'pj-especial', val: especialConcreto }
    ];
    for (const r of rasgos) {
      state.datos_generales[r.campo] = r.val;
      const el = document.getElementById(r.elId);
      if (el) el.value = r.val;
    }
    renderizarChipsRasgosRaza();
    recalcularTodo();
  }

  function renderizarCajaCombateRacial() {
    const box = document.getElementById('combate-racial-mod-box');
    if (!box) return;
    const ap1 = obtenerApendice1Raza(state.raza);
    const chips = [];

    if (ap1.resistencias && ap1.resistencias !== "Normal.") {
      chips.push(`🛡️ <strong>Resistencias (${state.raza}):</strong> ${ap1.resistencias}`);
    }
    if (ap1.bono_bo_todas) {
      chips.push(`⚔️ <strong>Bono Racial Ofensivo:</strong> ${ap1.bono_bo_todas >= 0 ? '+' : ''}${ap1.bono_bo_todas} a todas las BO`);
    }
    if (ap1.bono_bd) {
      chips.push(`🛡️ <strong>Modificador Racial Defensivo:</strong> ${ap1.bono_bd >= 0 ? '+' : ''}${ap1.bono_bd} a BD`);
    }
    if (ap1.bo_montado) {
      chips.push(`🐎 <strong>Combate Montado (${state.raza}):</strong> +${ap1.bo_montado} BO luchando a caballo${resolverClaveCgt5(state.raza) === "Variags" ? " (+5 en camello)" : ""}`);
    }
    if (resolverClaveCgt5(state.raza) === "Olog-hai") {
      chips.push(`🪨 <strong>Olog-hai (Pág. 104):</strong> Ignoran hemorragia y aturdimiento por críticos de armas normales (no encantadas).`);
    }
    if (ap1.miedos_incapacidades && ap1.miedos_incapacidades !== "Ninguno." && ap1.miedos_incapacidades !== "Ninguna.") {
      chips.push(`⚠️ <strong>Miedos / Incapacidades:</strong> ${ap1.miedos_incapacidades}`);
    }

    let controlesHtml = '';
    if (ap1.efectos_luz_clima === "umli_temperatura") {
      controlesHtml += `
        <div style="margin-top: 8px; padding: 8px 10px; background: #eff6ff; border: 1px solid #93c5fd; border-radius: 6px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;">
          <span style="font-size: 12.5px; color: #1e3a8a;"><strong>❄️ Clima Umli (Págs. 90-91):</strong> Afecta a la penalización por carga (BT-5):</span>
          <select id="select-clima-umli" class="select-prominent" style="font-size: 12.5px; padding: 3px 8px;">
            <option value="templado" ${state.clima_umli === "templado" ? "selected" : ""}>Templado (0°C – 32°C): Carga normal</option>
            <option value="frio" ${state.clima_umli === "frio" ? "selected" : ""}>Frío (&lt; 0°C): Carga a la mitad (÷2)</option>
            <option value="calor" ${state.clima_umli === "calor" ? "selected" : ""}>Cálido (&gt; 32°C): Carga doble (×2)</option>
          </select>
        </div>
      `;
    } else if (ap1.efectos_luz_clima === "orco_luz") {
      controlesHtml += `
        <div style="margin-top: 8px; padding: 8px 10px; background: #fef2f2; border: 1px solid #fca5a5; border-radius: 6px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;">
          <span style="font-size: 12.5px; color: #991b1b;"><strong>☀️ Iluminación — Orcos (Pág. 104):</strong> Penalizador a toda actividad:</span>
          <select id="select-luz-entorno" class="select-prominent" style="font-size: 12.5px; padding: 3px 8px;">
            <option value="oscuridad" ${state.luz_entorno === "oscuridad" ? "selected" : ""}>Oscuridad / Cavernas (0 penalización)</option>
            <option value="luz_artificial" ${state.luz_entorno === "luz_artificial" ? "selected" : ""}>Luz artificial o mágica (-25 actividad)</option>
            <option value="luz_solar" ${state.luz_entorno === "luz_solar" ? "selected" : ""}>Plena luz del día (-60 actividad)</option>
          </select>
        </div>
      `;
    } else if (ap1.efectos_luz_clima === "troll_sol") {
      controlesHtml += `
        <div style="margin-top: 8px; padding: 8px 10px; background: #fef2f2; border: 1px solid #dc2626; border-radius: 6px; font-size: 12.5px; color: #7f1d1d;">
          🪨 <strong>Alerta Solar — Trolls Comunes (Págs. 104-105):</strong> Si el personaje se expone a la luz directa del día, vuelve a convertirse en <strong>piedra</strong> (su sustancia original).
        </div>
      `;
    }

    if (chips.length === 0 && !controlesHtml) {
      box.style.display = 'none';
      box.innerHTML = '';
      return;
    }

    box.style.display = 'block';
    box.innerHTML = `
      <h3 class="card-title" style="margin-bottom: 8px;">🧬 Modificadores y Reglas Raciales en Juego (${state.raza}, ${ap1.pagina || "Apéndice 1"})</h3>
      <div style="display: flex; flex-direction: column; gap: 4px; font-size: 12.5px; color: #3f2e1e;">
        ${chips.map(c => `<div>• ${c}</div>`).join('')}
      </div>
      ${controlesHtml}
    `;

    const elUmli = document.getElementById('select-clima-umli');
    if (elUmli) {
      elUmli.addEventListener('change', e => {
        state.clima_umli = e.target.value;
        recalcularTodo();
      });
    }
    const elLuz = document.getElementById('select-luz-entorno');
    if (elLuz) {
      elLuz.addEventListener('change', e => {
        state.luz_entorno = e.target.value;
        recalcularTodo();
      });
    }
  }

  function renderizarSpecsRaza() {
    document.getElementById('raza-nombre-display').textContent = state.raza;
    const modsCont = document.getElementById('raza-mods-container');
    const trCont = document.getElementById('raza-tr-container');
    modsCont.innerHTML = '';
    trCont.innerHTML = '';

    CARACS_KEYS.forEach(c => {
      const bono = state.caracteristicas[c.key].mod_raza;
      const b = document.createElement('span');
      b.className = 'badge-tag';
      b.innerHTML = `<strong>${c.abr}:</strong> ${bono >= 0 ? '+' : ''}${bono}`;
      modsCont.appendChild(b);
    });

    const razaBt3Key = resolverClaveBt3(state.raza);
    const trData = (REGLAS_MERP.tablaBT3 && REGLAS_MERP.tablaBT3[razaBt3Key] && REGLAS_MERP.tablaBT3[razaBt3Key].tr) || {};
    const ap1 = obtenerApendice1Raza(state.raza);
    const bonusVenenoRacial = (ap1.bonos_primarias && ap1.bonos_primarias.tr_venenos) || 0;
    const trs = [
      { id: "esencia", abr: "ESE", label: "Esencia", extra: 0 },
      { id: "canalizacion", abr: "CAN", label: "Canalización", extra: 0 },
      { id: "veneno", abr: "VE", label: "Veneno", extra: bonusVenenoRacial },
      { id: "enfermedad", abr: "ENF", label: "Enfermedad", extra: 0 }
    ];
    trs.forEach(tr => {
      const val = (trData[tr.id] || 0) + (tr.extra || 0);
      const b = document.createElement('span');
      b.className = 'badge-tag';
      b.innerHTML = `<strong>${tr.abr}:</strong> ${val >= 0 ? '+' : ''}${val}${tr.extra ? ' <small>(Ap.1)</small>' : ''}`;
      trCont.appendChild(b);
    });

    document.getElementById('raza-disp-prob-sort').textContent = `${state.prob_sortilegios_raza}%`;
    document.getElementById('raza-disp-grados-id').textContent = state.grados_idiomas_adolescencia;
    document.getElementById('raza-disp-puntos-hist').textContent = state.puntos_historial_total;

    // Panel Apéndice 1 (Págs. 86-105)
    const elRef = document.getElementById('ap1-pagina-ref');
    if (elRef) elRef.textContent = ap1.pagina || "Págs. 86-105";

    const elSub = document.getElementById('ap1-subgrupo-select');
    if (elSub) {
      elSub.style.display = ap1.subgrupos_fisicos ? 'inline-block' : 'none';
    }

    const elBeornidaWrap = document.getElementById('apendice1-beornida-cambiante-wrap');
    const elChkBeornida = document.getElementById('chk-beornida-cambiante');
    if (elBeornidaWrap && elChkBeornida) {
      const esBeornida = resolverClaveCgt5(state.raza) === "Beórnidas";
      elBeornidaWrap.style.display = esBeornida ? 'block' : 'none';
      elChkBeornida.checked = Boolean(state.beornida_cambiante);
    }

    const elBody = document.getElementById('raza-apendice1-body');
    if (elBody) {
      if (!ap1 || Object.keys(ap1).length === 0) {
        elBody.innerHTML = '<em>Sin información adicional disponible.</em>';
      } else {
        const pesoStr = (ap1.peso_h || ap1.peso_m)
          ? `V: ${ap1.peso_h || '—'} / M: ${ap1.peso_m || '—'}`
          : 'No especificado en manual';
        const hasProhibidas = (ap1.profesiones_prohibidas || []).length > 0;
        const restrColor = hasProhibidas ? '#991b1b' : '#1e3a8a';
        elBody.innerHTML = `
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 6px 12px; margin-bottom: 6px; background: rgba(255,255,255,0.55); padding: 7px 9px; border-radius: 5px; border: 1px solid #dfd2bc;">
            <div><strong>Estatura típica:</strong> V: ${ap1.estatura_h || '—'} / M: ${ap1.estatura_m || '—'}</div>
            <div><strong>Peso típico:</strong> ${pesoStr}</div>
            <div><strong>Complexión:</strong> ${ap1.complexion || '—'}</div>
            <div><strong>Color / Rasgos:</strong> ${ap1.color || '—'}</div>
            <div><strong>Aguante / Descanso:</strong> ${ap1.aguante || '—'}</div>
            <div><strong>Ciclo vital:</strong> ${ap1.ciclo_vital || '—'}</div>
          </div>
          <div style="display: flex; flex-direction: column; gap: 4px;">
            <div><strong>Resistencias:</strong> ${ap1.resistencias || 'Normal.'}</div>
            <div><strong>Capacidades especiales:</strong> ${ap1.capacidades_especiales || 'Ninguna.'}</div>
            <div><strong>Miedos e incapacidades:</strong> ${ap1.miedos_incapacidades || 'Ninguno.'}</div>
            <div style="color: ${restrColor};"><strong>Restricciones de profesión:</strong> ${ap1.restriccion_texto || 'Ninguna.'}</div>
            ${ap1.restriccion_presencia_texto ? `<div style="color: #7c2d12;"><strong>Restricción de características (Secc. 2.21):</strong> ${ap1.restriccion_presencia_texto}</div>` : ''}
            <div><strong>Actitud y Prejuicios:</strong> ${ap1.actitud || '—'} · <em>Prejuicios:</em> ${ap1.prejuicios || '—'}</div>
            <div><strong>Cultura y Religión:</strong> ${ap1.cultura || '—'}</div>
          </div>
        `;
      }
    }

    renderizarChipsRasgosRaza();
  }

  // =========================================================================
  // PASO 2: TIRADA DE CARACTERÍSTICAS (SECCIÓN 3.4)
  // =========================================================================
  function initPaso2Caracteristicas() {
    renderizarPoolDados();

    document.getElementById('btn-tirar-caracs').addEventListener('click', () => {
      state.tiradas_disponibles = [];
      state.asignacion_dados = {
        fuerza: null,
        agilidad: null,
        constitucion: null,
        inteligencia: null,
        intuicion: null,
        presencia: null
      };
      for (let i = 0; i < 6; i++) {
        let r;
        do {
          r = rollD100();
        } while (r < 20); // Regla oficial sección 3.4
        state.tiradas_disponibles.push(r);
      }
      renderizarPoolDados();
      renderizarPoolDadosMini();
      renderizarInputsCaracteristicas();
    });
  }

  function renderizarPoolDados() {
    const cont = document.getElementById('dice-pool-container');
    if (!cont) return;
    cont.innerHTML = '';
    if (state.tiradas_disponibles.length === 0) {
      cont.innerHTML = `<p class="small-text" style="color: #6b7280; font-style: italic; margin: 8px 0; grid-column: 1 / -1;">Pulsa el botón "${ICON_DICE_SVG} Tirar 6 Dados" para generar las tiradas de características (mínimo 20 según regla oficial 3.4).</p>`;
      return;
    }
    state.tiradas_disponibles.forEach((val, idx) => {
      const card = document.createElement('div');
      card.className = 'dice-card';
      card.innerHTML = `
        <span class="dice-icon">${ICON_DICE_SVG}</span>
        <span class="dice-label">Dado ${idx + 1}</span>
        <strong class="dice-val">${val}</strong>
      `;
      cont.appendChild(card);
    });
  }

  // -------------------------------------------------------------------------
  // Helpers para asignación de dados 1 a 1 sin duplicados
  // -------------------------------------------------------------------------
  function getDadoAsignado(caracKey) {
    if (!state.asignacion_dados) return null;
    const idx = state.asignacion_dados[caracKey];
    if (idx !== null && idx !== undefined && idx >= 0 && idx < state.tiradas_disponibles.length) {
      return { index: idx, valor: state.tiradas_disponibles[idx] };
    }
    return null;
  }

  function getCaracDeDado(dieIdx) {
    if (!state.asignacion_dados) return null;
    return Object.keys(state.asignacion_dados).find(k => state.asignacion_dados[k] === dieIdx) || null;
  }

  function getDadosDisponibles(excluirCaracKey = null) {
    const res = [];
    state.tiradas_disponibles.forEach((val, idx) => {
      const asignadoA = getCaracDeDado(idx);
      if (!asignadoA || (excluirCaracKey && asignadoA === excluirCaracKey)) {
        res.push({ index: idx, valor: val });
      }
    });
    return res;
  }

  function getMayorDadoDisponible(excluirCaracKey = null) {
    const disp = getDadosDisponibles(excluirCaracKey);
    if (disp.length === 0) return null;
    return disp.slice().sort((a, b) => b.valor - a.valor)[0];
  }

  function asignarDadoACarac(dieIdx, caracKey) {
    if (!state.asignacion_dados) state.asignacion_dados = {};
    // Si este dado ya estaba asignado a otra carac, quitarlo de ella
    Object.keys(state.asignacion_dados).forEach(k => {
      if (state.asignacion_dados[k] === dieIdx && k !== caracKey) {
        state.asignacion_dados[k] = null;
      }
    });

    state.asignacion_dados[caracKey] = dieIdx;
    const val = state.tiradas_disponibles[dieIdx];
    state.caracteristicas[caracKey].tirada_base = val;
    state.caracteristicas[caracKey].valor = val + (state.caracteristicas[caracKey].inc_historial || 0);
    state.caracteristicas[caracKey].cp_sustituido_90 = false;
    delete state.caracteristicas[caracKey].tirada_pre_90;

    renderizarPoolDadosMini();
    renderizarInputsCaracteristicas();
    recalcularTodo();
  }

  function desasignarDadoDeCarac(caracKey) {
    if (!state.asignacion_dados) return;
    state.asignacion_dados[caracKey] = null;
    state.caracteristicas[caracKey].cp_sustituido_90 = false;
    delete state.caracteristicas[caracKey].tirada_pre_90;
    renderizarPoolDadosMini();
    renderizarInputsCaracteristicas();
    recalcularTodo();
  }

  function asignarMayorACarac(caracKey) {
    // Buscar la tirada más alta entre las disponibles (incluyendo la que ya tuviera caracKey)
    const mayor = getMayorDadoDisponible(caracKey);
    if (mayor) {
      asignarDadoACarac(mayor.index, caracKey);
    }
  }

  function asignarDadoAPrimerHueco(dieIdx) {
    const prof = REGLAS_MERP.profesiones && REGLAS_MERP.profesiones[state.profesion];
    const cpKey = prof ? prof.carac_principal : "constitucion";

    if (state.asignacion_dados[cpKey] === null || state.asignacion_dados[cpKey] === undefined) {
      asignarDadoACarac(dieIdx, cpKey);
      return;
    }
    const vacia = CARACS_KEYS.find(c => state.asignacion_dados[c.key] === null || state.asignacion_dados[c.key] === undefined);
    if (vacia) {
      asignarDadoACarac(dieIdx, vacia.key);
    }
  }

  function autoAsignarTodosMayorAMenor() {
    CARACS_KEYS.forEach(c => {
      state.asignacion_dados[c.key] = null;
    });

    const prof = REGLAS_MERP.profesiones && REGLAS_MERP.profesiones[state.profesion];
    const cpKey = prof ? prof.carac_principal : "constitucion";

    const ordenados = state.tiradas_disponibles
      .map((val, idx) => ({ index: idx, valor: val }))
      .sort((a, b) => b.valor - a.valor);

    const restrElfo = (!state.omitir_restricciones_dj) ? obtenerRestriccionPresenciaRaza(state.raza) : null;
    const restantes = CARACS_KEYS.map(c => c.key).filter(k => k !== cpKey && k !== 'presencia');
    let ordenDestino;
    if (!restrElfo) {
      ordenDestino = [cpKey, ...CARACS_KEYS.map(c => c.key).filter(k => k !== cpKey)];
    } else if (cpKey === 'presencia') {
      ordenDestino = ['presencia', ...restantes];
    } else if (restrElfo.topMax === 1) {
      // Noldor: Presencia debe recibir siempre el valor más alto (1.º); CP el 2.º
      ordenDestino = ['presencia', cpKey, ...restantes];
    } else if (restrElfo.topMax === 2) {
      // Sindar: CP el 1.º; Presencia el 2.º (uno de los 2 más altos)
      ordenDestino = [cpKey, 'presencia', ...restantes];
    } else {
      // Silvanos: CP el 1.º; Presencia al menos el 3.º (uno de los 3 más altos)
      const [segundo, ...resto] = restantes;
      ordenDestino = segundo
        ? [cpKey, segundo, 'presencia', ...resto]
        : [cpKey, 'presencia'];
    }

    ordenDestino.forEach(caracKey => {
      if (ordenados.length > 0) {
        const item = ordenados.shift();
        state.asignacion_dados[caracKey] = item.index;
        state.caracteristicas[caracKey].tirada_base = item.valor;
        state.caracteristicas[caracKey].valor = item.valor + (state.caracteristicas[caracKey].inc_historial || 0);
        state.caracteristicas[caracKey].cp_sustituido_90 = false;
        delete state.caracteristicas[caracKey].tirada_pre_90;
      }
    });

    renderizarPoolDadosMini();
    renderizarInputsCaracteristicas();
    recalcularTodo();
  }

  function liberarTodosLosDados() {
    CARACS_KEYS.forEach(c => {
      state.asignacion_dados[c.key] = null;
    });
    renderizarPoolDadosMini();
    renderizarInputsCaracteristicas();
    recalcularTodo();
  }

  function renderizarPoolDadosMini() {
    const cont = document.getElementById('dice-pool-mini-container');
    const elStatus = document.getElementById('dice-pool-status-text');
    if (!cont) return;
    cont.innerHTML = '';

    let asignadosCount = 0;

    state.tiradas_disponibles.forEach((val, idx) => {
      const asignadoA = getCaracDeDado(idx);
      const card = document.createElement('div');

      if (asignadoA) {
        asignadosCount++;
        const caracObj = CARACS_KEYS.find(k => k.key === asignadoA);
        const abr = caracObj ? caracObj.abr : asignadoA.toUpperCase();
        card.className = 'dice-chip assigned';
        card.innerHTML = `
          <span class="chip-label">Dado ${idx + 1}:</span>
          <strong class="chip-val">${val}</strong>
          <span class="chip-target">➔ ${abr}</span>
          <button type="button" class="btn-free-die" data-carac="${asignadoA}" title="Liberar tirada de ${caracObj ? caracObj.label : asignadoA}">✕</button>
        `;
        card.querySelector('.btn-free-die').addEventListener('click', (e) => {
          e.stopPropagation();
          desasignarDadoDeCarac(asignadoA);
        });
      } else {
        card.className = 'dice-chip available';
        card.title = `Dado ${idx + 1}: ${val} (Disponible). Haz clic para asignar a la siguiente característica libre.`;
        card.innerHTML = `
          <span class="chip-label">Dado ${idx + 1}:</span>
          <strong class="chip-val">${val}</strong>
          <span style="font-size: 10px; color: #1e7e34; font-weight: bold; background: #e8f5e9; padding: 2px 6px; border-radius: 4px;">Libre</span>
        `;
        card.addEventListener('click', () => {
          asignarDadoAPrimerHueco(idx);
        });
      }
      cont.appendChild(card);
    });

    if (elStatus) {
      if (state.tiradas_disponibles.length === 0) {
        elStatus.innerHTML = `<span style="color:#6b7280; font-style:italic;">Sin dados tirados en reserva (ve al Paso 2 o introduce valores directamente)</span>`;
      } else {
        const libres = state.tiradas_disponibles.length - asignadosCount;
        if (libres === 0) {
          elStatus.innerHTML = `<span style="color:#1b5e20;">✓ Todos los dados asignados (6/6)</span>`;
        } else {
          elStatus.innerHTML = `<span>${libres} de 6 disponibles en reserva</span>`;
        }
      }
    }
  }

  // =========================================================================
  // PASO 3: ELECCIÓN DE PROFESIÓN (BT-6) Y DOMINIO DE LA MAGIA (4.5)
  // =========================================================================
  const REGLAS_MAGIA_PROFESION = {
    "Mago": {
      dominio_fijo: "Esencia",
      carac_pp: "inteligencia",
      carac_pp_abr: "INT",
      carac_principal_nombre: "Inteligencia",
      resumen_listas: "Listas propias de Mago (Niv. 1-10) y Abiertas de Esencia (Niv. 1-10)",
      listas_propias_prof: "Mago",
      propias_max_nivel: 10,
      abiertas_dominio: "Esencia",
      abiertas_max_nivel: 10,
      permite_cambio_dominio: false,
      explicacion: "Como <strong>Mago</strong>, tu dominio está fijado en la <strong>Esencia</strong> (basada en Inteligencia). Tienes abiertas todas tus listas propias de Mago y las listas abiertas de la Esencia (hasta nivel 10)."
    },
    "Animista": {
      dominio_fijo: "Canalización",
      carac_pp: "intuicion",
      carac_pp_abr: "I",
      carac_principal_nombre: "Intuición",
      resumen_listas: "Listas propias de Animista (Niv. 1-10) y Abiertas de Canalización (Niv. 1-10)",
      listas_propias_prof: "Animista",
      propias_max_nivel: 10,
      abiertas_dominio: "Canalización",
      abiertas_max_nivel: 10,
      permite_cambio_dominio: false,
      explicacion: "Como <strong>Animista</strong>, tu dominio está fijado en la <strong>Canalización</strong> (basada en Intuición). Tienes abiertas todas tus listas propias de Animista y las listas abiertas de Canalización (hasta nivel 10)."
    },
    "Bardo": {
      dominio_fijo: "Esencia",
      carac_pp: "inteligencia",
      carac_pp_abr: "INT",
      carac_principal_nombre: "Presencia",
      resumen_listas: "Listas propias de Bardo (Niv. 1-10) y Abiertas de Esencia hasta nivel 5",
      listas_propias_prof: "Bardo",
      propias_max_nivel: 10,
      abiertas_dominio: "Esencia",
      abiertas_max_nivel: 5,
      permite_cambio_dominio: false,
      explicacion: "Como <strong>Bardo</strong>, tu dominio está fijado en la <strong>Esencia</strong> (tus Puntos de Poder se calculan por Inteligencia, aunque tu Característica Principal sea Presencia). Tienes abiertas tus propias listas de Bardo y las listas abiertas de Esencia <strong>hasta nivel 5</strong>."
    },
    "Montaraz": {
      dominio_fijo: "Canalización",
      carac_pp: "intuicion",
      carac_pp_abr: "I",
      carac_principal_nombre: "Constitución",
      resumen_listas: "Listas propias de Montaraz (Niv. 1-10) y Abiertas de Canalización hasta nivel 5",
      listas_propias_prof: "Montaraz",
      propias_max_nivel: 10,
      abiertas_dominio: "Canalización",
      abiertas_max_nivel: 5,
      permite_cambio_dominio: false,
      explicacion: "Como <strong>Montaraz</strong>, tu dominio está fijado en la <strong>Canalización</strong> (tus Puntos de Poder se calculan por Intuición, aunque tu Característica Principal sea Constitución). Tienes abiertas tus propias listas de Montaraz y las listas abiertas de Canalización <strong>hasta nivel 5</strong>."
    },
    "Guerrero": {
      dominio_fijo: null,
      carac_principal_nombre: "Fuerza",
      resumen_listas: "Listas abiertas de Esencia o Canalización hasta nivel 3 (según dominio elegido, si tiene PP)",
      listas_propias_prof: null,
      propias_max_nivel: 0,
      abiertas_max_nivel: 3,
      permite_cambio_dominio: true,
      explicacion: "Como <strong>Guerrero</strong>, puedes elegir tu dominio entre <strong>Esencia</strong> (Inteligencia) o <strong>Canalización</strong> (Intuición) tras asignar tus tiradas de características. Elige el dominio donde hayas obtenido mayor tirada (INT o I) para maximizar tus Puntos de Poder. Tienes acceso a las listas abiertas de tu dominio elegido <strong>hasta nivel 3</strong>."
    },
    "Explorador": {
      dominio_fijo: null,
      carac_principal_nombre: "Agilidad",
      resumen_listas: "Listas abiertas de Esencia o Canalización hasta nivel 5 (según dominio elegido, si tiene PP)",
      listas_propias_prof: null,
      propias_max_nivel: 0,
      abiertas_max_nivel: 5,
      permite_cambio_dominio: true,
      explicacion: "Como <strong>Explorador</strong>, puedes elegir tu dominio entre <strong>Esencia</strong> (Inteligencia) o <strong>Canalización</strong> (Intuición) tras asignar tus tiradas de características. Elige el dominio donde hayas obtenido mayor tirada (INT o I) para maximizar tus Puntos de Poder. Tienes acceso a las listas abiertas de tu dominio elegido <strong>hasta nivel 5</strong>."
    }
  };

  function initPaso3Profesion() {
    const chkDj = document.getElementById('chk-omitir-restricciones-dj');
    if (chkDj) {
      chkDj.checked = Boolean(state.omitir_restricciones_dj);
      chkDj.addEventListener('change', e => {
        state.omitir_restricciones_dj = Boolean(e.target.checked);
        const perm = esProfesionPermitidaRaza(state.profesion, state.raza);
        if (!perm.permitida) {
          aplicarProfesion("Guerrero");
        } else {
          renderizarProfesiones();
          renderizarInputsCaracteristicas();
          recalcularTodo();
        }
      });
    }

    renderizarProfesiones();
    actualizarDominioMagiaUI();

    document.querySelectorAll('input[name="dominio-magia"]').forEach(radio => {
      radio.addEventListener('change', e => {
        state.dominio_magia = e.target.value;
        actualizarDominioMagiaUI();
        renderizarProfesiones();
        actualizarFormulaSortilegios();
        poblarListasSortilegiosCheckboxes();
        recalcularTodo();
      });
    });
  }

  function actualizarDominioMagiaUI() {
    const regla = REGLAS_MAGIA_PROFESION[state.profesion] || REGLAS_MAGIA_PROFESION["Guerrero"];
    const elBadge = document.getElementById('dominio-active-badge');
    const elExp = document.getElementById('dominio-explicacion-prof');
    const elPPBox = document.getElementById('dominio-pp-info-box');
    const radCan = document.querySelector('input[name="dominio-magia"][value="Canalización"]');
    const radEse = document.querySelector('input[name="dominio-magia"][value="Esencia"]');
    const labelCan = document.getElementById('label-radio-canalizacion');
    const labelEse = document.getElementById('label-radio-esencia');
    const textCan = document.getElementById('text-radio-canalizacion');
    const textEse = document.getElementById('text-radio-esencia');

    const valINT = (state.caracteristicas["inteligencia"] && state.caracteristicas["inteligencia"].valor) || 0;
    const bt1INT = REGLAS_MERP.obtenerBonoBT1(valINT);
    const ppINT = bt1INT.pp || 0;

    const valI = (state.caracteristicas["intuicion"] && state.caracteristicas["intuicion"].valor) || 0;
    const bt1I = REGLAS_MERP.obtenerBonoBT1(valI);
    const ppI = bt1I.pp || 0;

    if (regla.dominio_fijo) {
      state.dominio_magia = regla.dominio_fijo;
      if (radCan && radEse) {
        radCan.checked = (state.dominio_magia === "Canalización");
        radEse.checked = (state.dominio_magia === "Esencia");
        radCan.disabled = (regla.dominio_fijo !== "Canalización");
        radEse.disabled = (regla.dominio_fijo !== "Esencia");
        if (labelCan) labelCan.classList.toggle('disabled', radCan.disabled);
        if (labelEse) labelEse.classList.toggle('disabled', radEse.disabled);
      }
    } else {
      if (radCan && radEse) {
        radCan.disabled = false;
        radEse.disabled = false;
        radCan.checked = (state.dominio_magia === "Canalización");
        radEse.checked = (state.dominio_magia === "Esencia");
        if (labelCan) labelCan.classList.remove('disabled');
        if (labelEse) labelEse.classList.remove('disabled');
      }
    }

    if (textCan) {
      textCan.innerHTML = `<strong>Canalización</strong> (Intuición / I: <strong>${valI}</strong> &rarr; <span style="color: ${ppI > 0 ? '#1b6437' : '#7a6a58'}; font-weight: bold;">${ppI} PP/nivel</span>)`;
    }
    if (textEse) {
      textEse.innerHTML = `<strong>Esencia</strong> (Inteligencia / INT: <strong>${valINT}</strong> &rarr; <span style="color: ${ppINT > 0 ? '#1b6437' : '#7a6a58'}; font-weight: bold;">${ppINT} PP/nivel</span>)`;
    }

    if (elBadge) elBadge.textContent = state.dominio_magia;
    if (elExp) elExp.innerHTML = regla.explicacion;

    if (elPPBox) {
      const caracPP = state.dominio_magia === "Esencia" ? "inteligencia" : "intuicion";
      const caracPPAbr = state.dominio_magia === "Esencia" ? "INT" : "I";
      const valCarac = state.dominio_magia === "Esencia" ? valINT : valI;
      const pp = state.dominio_magia === "Esencia" ? ppINT : ppI;

      if (regla.permite_cambio_dominio) {
        if (ppI > 0 || ppINT > 0) {
          elPPBox.innerHTML = `<strong>Puntos de Poder (PP) para ${state.profesion}:</strong> Con tus tiradas asignadas, <strong>Canalización</strong> te da <strong>${ppI} PP/nivel</strong> (I: ${valI}) y <strong>Esencia</strong> te da <strong>${ppINT} PP/nivel</strong> (INT: ${valINT}). Actualmente tienes elegido <strong>${state.dominio_magia}</strong> (&rarr; <strong>${pp} PP por nivel</strong>).`;
        } else {
          elPPBox.innerHTML = `<strong>Puntos de Poder (PP) para ${state.profesion}:</strong> Tus tiradas en INT (${valINT}) e I (${valI}) son menores de 75, por lo que tienes <strong>0 PP por nivel</strong> en ambos dominios (se necesita al menos 75 en la característica rectora para obtener PP según BT-1). Podrás elegir cualquiera de los dos dominios si deseas aprender listas abiertas de nivel 1-${regla.abiertas_max_nivel || 3}.`;
        }
      } else {
        if (pp > 0) {
          elPPBox.innerHTML = `<strong>Puntos de Poder (PP) para ${state.profesion}:</strong> Tu valor en ${caracPPAbr} (${valCarac}) te otorga <strong>${pp} PP por nivel</strong> en ${state.dominio_magia} (fijado por tu profesión).`;
        } else {
          elPPBox.innerHTML = `<strong>Puntos de Poder (PP) para ${state.profesion}:</strong> Tu valor en ${caracPPAbr} (${valCarac}) es menor de 75, por lo que tienes <strong>0 PP por nivel</strong> en ${state.dominio_magia} (fijado por tu profesión).`;
        }
      }
    }
  }

  function renderizarProfesiones() {
    const cont = document.getElementById('profesiones-cards-container');
    const profs = REGLAS_MERP.profesiones || {};
    const reglaActiva = REGLAS_MAGIA_PROFESION[state.profesion] || REGLAS_MAGIA_PROFESION["Guerrero"];
    const cpKeyActiva = (profs[state.profesion] && profs[state.profesion].carac_principal) || "constitucion";
    const cpAbrActiva = (REGLAS_MERP.ABREVIATURAS_CARACS && REGLAS_MERP.ABREVIATURAS_CARACS[cpKeyActiva]) || "CON";

    // Actualizar banner superior
    const bName = document.getElementById('prof-banner-name');
    const bDesc = document.getElementById('prof-banner-desc');
    const bBadges = document.getElementById('prof-banner-badges');
    if (bName) bName.textContent = state.profesion;
    if (bDesc) {
      const domDesc = reglaActiva.permite_cambio_dominio ? 'A elegir al asignar Caract. (según tiradas INT/I)' : state.dominio_magia;
      bDesc.innerHTML = `<strong>CP:</strong> ${cpAbrActiva} (${reglaActiva.carac_principal_nombre}) • <strong>Dominio:</strong> ${domDesc} • <strong>Sortilegios:</strong> ${reglaActiva.resumen_listas}`;
    }
    if (bBadges) {
      const domBadge = reglaActiva.permite_cambio_dominio ? 'Dominio: Elección en Caract.' : `Dominio: ${state.dominio_magia}`;
      bBadges.innerHTML = `
        <span class="prof-selected-badge">✓ SELECCIONADA</span>
        <span class="badge-tag">CP: ${cpAbrActiva}</span>
        <span class="badge-tag">${domBadge}</span>
      `;
    }

    if (!cont) return;
    cont.innerHTML = '';

    const chkDj = document.getElementById('chk-omitir-restricciones-dj');
    if (chkDj) chkDj.checked = Boolean(state.omitir_restricciones_dj);

    const ap1 = obtenerApendice1Raza(state.raza);
    const restrBanner = document.getElementById('prof-restricciones-banner');
    if (restrBanner) {
      const hasProh = (ap1.profesiones_prohibidas || []).length > 0;
      const hasRaras = (ap1.profesiones_raras || []).length > 0;
      if (hasProh || hasRaras) {
        restrBanner.style.display = 'block';
        restrBanner.innerHTML = `<strong>📜 Restricciones de profesión para ${state.raza} (${ap1.pagina || "Apéndice 1"}):</strong> ${ap1.restriccion_texto || ""}${state.omitir_restricciones_dj ? ' <em>(Omitidas por criterio del DJ, Pág. 86)</em>' : ''}`;
      } else {
        restrBanner.style.display = 'none';
        restrBanner.innerHTML = '';
      }
    }

    Object.entries(profs).forEach(([nombre, data]) => {
      const card = document.createElement('div');
      const isSelected = nombre === state.profesion;
      const perm = esProfesionPermitidaRaza(nombre, state.raza);
      const isBlocked = !perm.permitida;
      card.className = `profesion-card ${isSelected ? 'selected' : ''} ${isBlocked ? 'prof-prohibida' : ''}`;
      if (isBlocked) {
        card.style.opacity = '0.52';
        card.style.cursor = 'not-allowed';
        card.title = `Prohibida para ${state.raza}: ${perm.motivo}`;
      }
      card.dataset.prof = nombre;

      const cpAbr = (REGLAS_MERP.ABREVIATURAS_CARACS && REGLAS_MERP.ABREVIATURAS_CARACS[data.carac_principal]) || data.carac_principal;
      const regla = REGLAS_MAGIA_PROFESION[nombre] || {};
      const pd = data.puntos_desarrollo || {};
      const domTexto = regla.permite_cambio_dominio ? 'A elegir al asignar Caract. (Esencia o Canalización)' : regla.dominio_fijo;

      let restrBadgeHtml = '';
      if (isBlocked) {
        restrBadgeHtml = `<span class="badge-tag" style="background: #fee2e2; border-color: #ef4444; color: #991b1b; font-size: 11px;">⛔ Prohibida (${state.raza})</span>`;
      } else if (perm.prohibidaRaza && state.omitir_restricciones_dj) {
        restrBadgeHtml = `<span class="badge-tag" style="background: #e0f2fe; border-color: #38bdf8; color: #0369a1; font-size: 11px;">🔓 Permitida por DJ</span>`;
      } else if (perm.rara) {
        restrBadgeHtml = `<span class="badge-tag" style="background: #fef3c7; border-color: #f59e0b; color: #92400e; font-size: 11px;">⚠️ Rara en ${state.raza}</span>`;
      }

      card.innerHTML = `
        <div class="prof-header">
          <div style="min-width: 0; flex: 1;">
            <h3 class="prof-title">${nombre}</h3>
            <div class="prof-badges-wrap">
              <span class="badge-tag" style="font-size: 11px;">CP: <strong>${cpAbr}</strong> (${regla.carac_principal_nombre || cpAbr})</span>
              ${restrBadgeHtml}
            </div>
          </div>
          ${isSelected ? '<span class="prof-selected-badge">✓ SELECCIONADA</span>' : (isBlocked ? '' : '<span class="badge-tag" style="opacity: 0.7; font-size: 11px;">Clic para elegir</span>')}
        </div>
        
        <div class="prof-meta-section">
          <div class="prof-dominio">
            <strong>Dominio:</strong> ${domTexto}
          </div>
          <div class="prof-magic-detail">
            📜 <strong>Sortilegios:</strong> ${regla.resumen_listas || ''}
          </div>
          <p class="prof-bono">
            <strong>Bonificaciones por nivel:</strong> ${data.bonificaciones_nivel_texto || ''}
          </p>
        </div>

        <div class="prof-pd-pills" title="Puntos de desarrollo por nivel (Tabla CGT-4)">
          <span class="pd-pill">MM: ${pd.mm || 0}</span>
          <span class="pd-pill">Armas: ${pd.armas || 0}</span>
          <span class="pd-pill">Gen: ${pd.generales || 0}</span>
          <span class="pd-pill">Subt: ${pd.subterfugio || 0}</span>
          <span class="pd-pill">Mág: ${pd.magicas || 0}</span>
          <span class="pd-pill">DF: ${pd.df || 0}</span>
          <span class="pd-pill">Id: ${pd.idiomas || 0}</span>
          <span class="pd-pill">Sort: ${pd.sortilegios || 0}</span>
        </div>
      `;

      card.addEventListener('click', () => {
        if (!esProfesionPermitidaRaza(nombre, state.raza).permitida) return;
        aplicarProfesion(nombre);
      });

      cont.appendChild(card);
    });
  }

  function aplicarProfesion(nombreProf) {
    if (!esProfesionPermitidaRaza(nombreProf, state.raza).permitida) {
      nombreProf = "Guerrero";
    }
    state.profesion = nombreProf;
    state.datos_generales.profesion = nombreProf;

    const profData = (REGLAS_MERP.profesiones && REGLAS_MERP.profesiones[nombreProf]) || {};
    const reglaMagia = REGLAS_MAGIA_PROFESION[nombreProf] || REGLAS_MAGIA_PROFESION["Guerrero"];

    if (reglaMagia.dominio_fijo) {
      state.dominio_magia = reglaMagia.dominio_fijo;
    } else {
      // Si la profesión permite elegir dominio (Guerrero, Explorador),
      // seleccionamos inicialmente el que otorgue más PP según las tiradas actuales de INT e I
      const valINT = (state.caracteristicas["inteligencia"] && state.caracteristicas["inteligencia"].valor) || 0;
      const bt1INT = REGLAS_MERP.obtenerBonoBT1(valINT);
      const ppINT = bt1INT.pp || 0;

      const valI = (state.caracteristicas["intuicion"] && state.caracteristicas["intuicion"].valor) || 0;
      const bt1I = REGLAS_MERP.obtenerBonoBT1(valI);
      const ppI = bt1I.pp || 0;

      if (ppINT > ppI) {
        state.dominio_magia = "Esencia";
      } else if (ppI > ppINT) {
        state.dominio_magia = "Canalización";
      } else if (!state.dominio_magia) {
        state.dominio_magia = "Canalización";
      }
    }

    if (profData.puntos_desarrollo) {
      state.puntos_desarrollo_profesion = Object.assign({}, profData.puntos_desarrollo);
      state.transferencias_desarrollo = [];
      state.grados_desarrollo = {};
      state.puntos_desarrollo_gastados = { mm: 0, armas: 0, generales: 0, subterfugio: 0, magicas: 0, df: 0, idiomas_profesion_en_percepcion: 0, percepcion_stack: [], percepcion_origen: {}, secundarias_stack: [] };
    }

    state.bonificaciones_profesion = Object.assign({}, profData.bonificaciones_nivel || {});

    renderizarProfesiones();
    actualizarDominioMagiaUI();

    const elProfPaso78 = document.getElementById('disp-prof-paso78');
    if (elProfPaso78) elProfPaso78.textContent = nombreProf;
    const elProfPD = document.getElementById('pd-profesion-badge');
    if (elProfPD) elProfPD.textContent = nombreProf;

    renderizarResumenProfEspera();
    renderizarInputsCaracteristicas();
    actualizarFormulaSortilegios();
    poblarListasSortilegiosCheckboxes();
    recalcularTodo();
  }

  function renderizarResumenProfEspera() {
    const cont = document.getElementById('disp-resumen-prof-espera');
    if (!cont) return;
    cont.innerHTML = '';
    const profData = (REGLAS_MERP.profesiones && REGLAS_MERP.profesiones[state.profesion]) || {};

    const b = document.createElement('span');
    b.className = 'badge-tag';
    b.innerHTML = `Bonos nivel: <strong>${profData.bonificaciones_nivel_texto || 'Estándar'}</strong>`;
    cont.appendChild(b);

    const pd = state.puntos_desarrollo_profesion || {};
    const bPD = document.createElement('span');
    bPD.className = 'badge-tag';
    bPD.innerHTML = `Puntos CGT-4: <strong>MM ${pd.mm || 0}, Armas ${pd.armas || 0}, Gen ${pd.generales || 0}, Subt ${pd.subterfugio || 0}, Mág ${pd.magicas || 0}, DF ${pd.df || 0}, Id ${pd.idiomas || 0}, Sort ${pd.sortilegios || 0}</strong>`;
    cont.appendChild(bPD);
  }

  // =========================================================================
  // PASOS 4 Y 5: ASIGNACIÓN DE TIRADAS, 90 Y BONIFICACIONES (BT-1 Y BT-3)
  // =========================================================================
  function aplicarRegla90CP() {
    const prof = REGLAS_MERP.profesiones && REGLAS_MERP.profesiones[state.profesion];
    const cpKey = prof ? prof.carac_principal : "constitucion";
    const tiradaOriginal = state.caracteristicas[cpKey].tirada_base !== undefined
      ? state.caracteristicas[cpKey].tirada_base
      : state.caracteristicas[cpKey].valor;
    // Si tenía un dado asignado del pool, liberarlo para que vuelva a estar disponible
    if (state.asignacion_dados && state.asignacion_dados[cpKey] !== null && state.asignacion_dados[cpKey] !== undefined) {
      state.asignacion_dados[cpKey] = null;
    }
    state.caracteristicas[cpKey].tirada_pre_90 = tiradaOriginal;
    state.caracteristicas[cpKey].tirada_base = 90;
    state.caracteristicas[cpKey].valor = 90 + (state.caracteristicas[cpKey].inc_historial || 0);
    state.caracteristicas[cpKey].cp_sustituido_90 = true;
    renderizarPoolDadosMini();
    renderizarInputsCaracteristicas();
    recalcularTodo();
  }

  function initPaso4Asignacion() {
    renderizarPoolDadosMini();

    const btnAuto = document.getElementById('btn-auto-assign-all');
    if (btnAuto) {
      btnAuto.addEventListener('click', autoAsignarTodosMayorAMenor);
    }

    const btnFreeAll = document.getElementById('btn-free-all-dice');
    if (btnFreeAll) {
      btnFreeAll.addEventListener('click', liberarTodosLosDados);
    }

    const btnApp90 = document.getElementById('btn-aplicar-90');
    if (btnApp90) {
      btnApp90.addEventListener('click', aplicarRegla90CP);
    }

    document.getElementById('btn-roll-ap').addEventListener('click', () => {
      const r = rollD100();
      document.getElementById('input-ap-val').value = r;
      state.caracteristicas.apariencia.valor = r;
      recalcularTodo();
    });

    document.getElementById('input-ap-val').addEventListener('input', e => {
      state.caracteristicas.apariencia.valor = parseInt(e.target.value, 10) || 0;
      recalcularTodo();
    });

    renderizarInputsCaracteristicas();
  }

  function renderizarInputsCaracteristicas() {
    const tbody = document.getElementById('caracteristicas-inputs-tbody');
    if (!tbody) return;
    tbody.innerHTML = '';

    const prof = REGLAS_MERP.profesiones && REGLAS_MERP.profesiones[state.profesion];
    const cpKey = prof ? prof.carac_principal : "constitucion";
    const cpBadge = document.getElementById('cp-nombre-badge');
    if (cpBadge) {
      cpBadge.textContent = (REGLAS_MERP.ABREVIATURAS_CARACS && REGLAS_MERP.ABREVIATURAS_CARACS[cpKey]) || "CON";
    }

    renderizarPoolDadosMini();

    const restrElfoPre = obtenerRestriccionPresenciaRaza(state.raza);

    CARACS_KEYS.forEach(c => {
      const stat = state.caracteristicas[c.key];
      const esCP = c.key === cpKey;
      const esElfoPre = c.key === 'presencia' && Boolean(restrElfoPre);
      const dadoAsignado = getDadoAsignado(c.key);
      const dadosDisponibles = getDadosDisponibles(c.key);
      const mayorDisponible = getMayorDadoDisponible(c.key);

      const tr = document.createElement('tr');
      tr.id = `row-carac-${c.key}`;
      if (esCP) tr.classList.add('highlight-row');

      // Opciones para el selector:
      let selectHtml = `<select class="select-pool-carac" data-carac="${c.key}" style="font-size: 12px; padding: 4px 6px;">`;
      if (dadoAsignado) {
        selectHtml += `<option value="${dadoAsignado.index}" selected>Dado ${dadoAsignado.index + 1}: ${dadoAsignado.valor} (Asignado)</option>`;
        selectHtml += `<option value="unassign">-- Desasignar dado --</option>`;
      } else {
        selectHtml += `<option value="" selected>-- Elegir tirada --</option>`;
      }
      dadosDisponibles.forEach(d => {
        if (!dadoAsignado || d.index !== dadoAsignado.index) {
          selectHtml += `<option value="${d.index}">Dado ${d.index + 1}: ${d.valor}</option>`;
        }
      });
      selectHtml += `</select>`;

      const btnMayorHtml = `
        <button type="button" class="btn-assign-highest" data-carac="${c.key}" ${mayorDisponible ? '' : 'disabled'} title="${mayorDisponible ? `Asignar tirada más alta disponible (${mayorDisponible.valor})` : 'No hay tiradas disponibles'}">
          ⚡ Más alta ${mayorDisponible ? `(${mayorDisponible.valor})` : ''}
        </button>
      `;

      const btnSustituir90Html = esCP ? `
        <button type="button" class="btn-substituir-90-row" data-carac="${c.key}" title="Regla oficial 3.4 (Pág. 28): Si la tirada en tu Característica Principal es menor de 90, ¡puedes sustituirla automáticamente por 90!">
          ⭐ Sustituir por 90
        </button>
      ` : '';

      const btnQuitarHtml = dadoAsignado ? `
        <button type="button" class="btn-unassign-row" data-carac="${c.key}" title="Liberar tirada y devolverla a la reserva">
          ✕
        </button>
      ` : '';

      const incHist = stat.inc_historial || 0;
      const esModificado = incHist > 0;
      const tiradaBase = stat.tirada_base !== undefined ? stat.tirada_base : stat.valor;
      const valorFinal = stat.valor !== undefined ? stat.valor : (tiradaBase + incHist);

      tr.innerHTML = `
        <td>
          <div class="carac-name-cell">
            <strong>${c.label}</strong>
            ${esCP ? '<span class="badge-tag" style="font-size:10px; background:var(--c-gold); color:#111;">★ Principal</span>' : ''}
            ${esElfoPre ? `<span id="badge-elfos-pre-status" class="badge-tag" style="font-size:10px; padding:1px 6px;">${restrElfoPre.etiquetaBadge}</span>` : ''}
            ${esModificado ? '<span class="badge-tag pos" style="font-size:10px; padding:1px 5px;" title="Modificado por Opciones de Historial (CGT-2)">⚡ +Historial</span>' : ''}
          </div>
        </td>
        <td><strong>${c.abr}</strong></td>
        <td>
          <div style="display: flex; align-items: center; gap: 6px;">
            <input type="number" min="1" max="100" class="num-box input-carac-val" data-carac="${c.key}" value="${tiradaBase}" style="width: 72px;" title="Tirada base de dados (1-100)">
            ${esModificado ? `<span id="disp-arrow-${c.key}" style="font-size: 13px; font-weight: 800; color: #15803d; white-space: nowrap;" title="Tirada ${tiradaBase} + ${incHist} de Historial = Valor ${valorFinal}">➔ <strong>${valorFinal}</strong></span>` : ''}
          </div>
          ${stat.cp_sustituido_90 ? '<span class="badge-tag" style="font-size: 9px; margin-top: 3px; background: #e0f2fe; color: #0369a1;">Sustituido por 90</span>' : ''}
          ${esModificado ? `
            <div id="disp-pill-${c.key}" class="stat-hist-pill" style="margin-top: 4px; padding: 2px 6px; background: #ecfdf5; border: 1px solid #10b981; border-radius: 4px; font-size: 10px; color: #065f46; font-weight: 600; line-height: 1.3;" title="Aumento directo al valor por opción de historial CGT-2">
              ✨ +${incHist} Historial (Valor: <strong>${valorFinal}</strong>)
            </div>
          ` : ''}
        </td>
        <td>
          <div class="assign-cell-controls">
            <div style="display: inline-flex; gap: 4px; align-items: center; flex-wrap: wrap;">
              ${btnMayorHtml}
              ${btnSustituir90Html}
            </div>
            ${selectHtml}
            ${btnQuitarHtml}
          </div>
        </td>
        <td>
          <div style="display: flex; flex-direction: column; align-items: center; justify-content: center;">
            <strong id="disp-bn-${c.key}">+0</strong>
            <span id="disp-bn-note-${c.key}" class="small-text" style="font-size: 10px; color: #059669; font-weight: 600; ${esModificado ? '' : 'display: none;'}">
              ${esModificado ? `(por valor ${valorFinal})` : ''}
            </span>
          </div>
        </td>
        <td><span id="disp-mr-${c.key}">+0</span></td>
        <td><strong id="disp-bt-${c.key}" class="calc-highlight">+0</strong></td>
      `;

      tbody.appendChild(tr);
    });

    tbody.querySelectorAll('.input-carac-val').forEach(inp => {
      inp.addEventListener('input', e => {
        const caracKey = e.target.dataset.carac;
        let val = parseInt(e.target.value, 10);
        if (isNaN(val)) return;
        if (val > 100) {
          val = 100;
          e.target.value = 100;
        } else if (val < 1) {
          val = 1;
        }
        state.caracteristicas[caracKey].tirada_base = val;
        state.caracteristicas[caracKey].valor = val + (state.caracteristicas[caracKey].inc_historial || 0);
        if (val !== 90) {
          state.caracteristicas[caracKey].cp_sustituido_90 = false;
          delete state.caracteristicas[caracKey].tirada_pre_90;
        }
        const dado = getDadoAsignado(caracKey);
        if (dado && dado.valor !== val && !state.caracteristicas[caracKey].cp_sustituido_90) {
          state.asignacion_dados[caracKey] = null;
          renderizarPoolDadosMini();
        }
        recalcularTodo();
      });

      inp.addEventListener('change', e => {
        const caracKey = e.target.dataset.carac;
        let val = parseInt(e.target.value, 10);
        if (isNaN(val) || val < 1) {
          val = 1;
          e.target.value = 1;
        } else if (val > 100) {
          val = 100;
          e.target.value = 100;
        }
        state.caracteristicas[caracKey].tirada_base = val;
        state.caracteristicas[caracKey].valor = val + (state.caracteristicas[caracKey].inc_historial || 0);
        recalcularTodo();
      });
    });

    tbody.querySelectorAll('.select-pool-carac').forEach(sel => {
      sel.addEventListener('change', e => {
        const caracKey = e.target.dataset.carac;
        const v = e.target.value;
        if (v === 'unassign') {
          desasignarDadoDeCarac(caracKey);
        } else if (v !== '') {
          const dieIdx = parseInt(v, 10);
          asignarDadoACarac(dieIdx, caracKey);
        }
      });
    });

    tbody.querySelectorAll('.btn-assign-highest').forEach(btn => {
      btn.addEventListener('click', e => {
        const caracKey = e.currentTarget.dataset.carac;
        asignarMayorACarac(caracKey);
      });
    });

    tbody.querySelectorAll('.btn-substituir-90-row').forEach(btn => {
      btn.addEventListener('click', () => {
        aplicarRegla90CP();
      });
    });

    tbody.querySelectorAll('.btn-unassign-row').forEach(btn => {
      btn.addEventListener('click', e => {
        const caracKey = e.currentTarget.dataset.carac;
        desasignarDadoDeCarac(caracKey);
      });
    });

    recalcularTodo();
  }

  // =========================================================================
  // PASOS 6 A 9: ADOLESCENCIA (CGT-5) E HISTORIAL (CGT-2)
  // =========================================================================
  function initPaso5Historial() {
    inicializarRanurasHistorial();
  }

  function renderizarResumenAdolescencia() {
    const elRaza = document.getElementById('cgt5-raza-nombre');
    if (elRaza) elRaza.textContent = state.raza;
    const cont = document.getElementById('cgt5-resumen-grados');
    if (!cont) return;
    cont.innerHTML = '';

    const entries = Object.entries(state.grados_adolescencia).filter(([k, v]) => v > 0);
    if (entries.length === 0) {
      cont.innerHTML = '<em>Sin grados específicos en la adolescencia.</em>';
      return;
    }

    entries.forEach(([habId, grados]) => {
      const nombreHab = formatearNombreHab(habId);
      const span = document.createElement('span');
      span.className = 'badge-tag';
      span.innerHTML = `${nombreHab}: <strong>+${grados}</strong>`;
      cont.appendChild(span);
    });
  }

  function inicializarRanurasHistorial() {
    const totalSlots = state.puntos_historial_total || 3;
    const elTotDisp = document.getElementById('historial-puntos-total-disp');
    if (elTotDisp) elTotDisp.textContent = totalSlots;

    while (state.elecciones_historial.length < totalSlots) {
      state.elecciones_historial.push({ tipo: "grados_no_profesionales", subopcion: "primaria", hab: "de_filo", detalle: "" });
    }
    state.elecciones_historial = state.elecciones_historial.slice(0, totalSlots);

    renderizarRanurasHistorial();
  }

  function renderizarRanurasHistorial() {
    const cont = document.getElementById('historial-slots-container');
    if (!cont) return;
    cont.innerHTML = '';

    state.elecciones_historial.forEach((slot, idx) => {
      const div = document.createElement('div');
      div.className = 'history-card-slot';

      div.innerHTML = `
        <div class="history-slot-header">
          <span class="history-slot-title">Opción de Historial ${idx + 1} de ${state.puntos_historial_total}</span>
          <select class="select-tipo-historial select-prominent" data-slot="${idx}" style="max-width: 320px; font-size: 13px;">
            <option value="grados_no_profesionales" ${slot.tipo === 'grados_no_profesionales' ? 'selected' : ''}>1. Grados no profesionales (+2 prim / +5 sec)</option>
            <option value="incremento_caracteristicas" ${slot.tipo === 'incremento_caracteristicas' ? 'selected' : ''}>2. Incremento de características (+2 o +1 a tres)</option>
            <option value="idiomas" ${slot.tipo === 'idiomas' ? 'selected' : ''}>3. Idiomas (+5 grados de idiomas)</option>
            <option value="capacidades_especiales" ${slot.tipo === 'capacidades_especiales' ? 'selected' : ''}>4. Capacidades especiales (Tabla 01-00)</option>
            <option value="objetos_especiales" ${slot.tipo === 'objetos_especiales' ? 'selected' : ''}>5. Objetos especiales (Tabla 01-00)</option>
            <option value="opcion_monetaria" ${slot.tipo === 'opcion_monetaria' ? 'selected' : ''}>6. Opción monetaria (Tabla 01-00)</option>
          </select>
        </div>
        <div class="history-slot-body" id="slot-body-${idx}"></div>
      `;

      cont.appendChild(div);
      renderizarSubopcionHistorial(idx);
    });

    cont.querySelectorAll('.select-tipo-historial').forEach(sel => {
      sel.addEventListener('change', e => {
        const slotIdx = parseInt(e.target.dataset.slot, 10);
        state.elecciones_historial[slotIdx].tipo = e.target.value;
        if (e.target.value === 'incremento_caracteristicas') {
          state.elecciones_historial[slotIdx].submodo = 'una_carac_2';
          state.elecciones_historial[slotIdx].carac_1 = 'fuerza';
          state.elecciones_historial[slotIdx].carac_2 = 'agilidad';
          state.elecciones_historial[slotIdx].carac_3 = 'constitucion';
          state.elecciones_historial[slotIdx].hab = 'fuerza';
        }
        renderizarSubopcionHistorial(slotIdx);
        recalcularHistorialEfectos();
        recalcularTodo();
      });
    });

    const elRest = document.getElementById('historial-puntos-restantes');
    if (elRest) elRest.textContent = "0";
  }

  function obtenerObjetivosBonoObjetoCGT2() {
    const grupos = [];
    const vistos = new Set();
    const rs1 = REGLAS_MERP.habilidadesRS1 || [];
    rs1.forEach(cat => {
      const items = [];
      (cat.items || []).forEach(it => {
        if (it.id === 'desarrollo_fisico' || it.id === 'sortilegios_base' || it.id === 'emboscar') return;
        vistos.add(it.id);
        items.push({ id: it.id, nombre: it.nombre, sufijo: it.sufijo || '' });
      });
      if (items.length > 0) grupos.push({ grupo: cat.categoria, items });
    });

    const secItems = [];
    (REGLAS_MERP.habilidadesSecundarias || []).forEach(s => {
      if (!vistos.has(s.id)) {
        vistos.add(s.id);
        secItems.push({ id: s.id, nombre: s.nombre, sufijo: s.sufijo || 'ME', esSecundaria: true });
      }
    });
    (state.habilidades_secundarias || []).forEach(s => {
      if (s && s.id && !vistos.has(s.id)) {
        vistos.add(s.id);
        secItems.push({ id: s.id, nombre: s.nombre || formatearNombreHab(s.id), sufijo: s.sufijo || 'ME', esSecundaria: true });
      }
    });
    if (secItems.length > 0) {
      grupos.push({ grupo: "HABILIDADES SECUNDARIAS", items: secItems });
    }
    return grupos;
  }

  function obtenerBonoNumericoObjetoCGT2(slot) {
    if (!slot || slot.tipo !== 'objetos_especiales') return 0;
    const sub = slot.subtipo_obj || (slot.rango === '61-89' ? 'sortilegios_diarios' : (slot.arma_id_obj ? 'arma_magica' : 'bono_habilidad'));
    if (sub !== 'bono_habilidad' && sub !== 'arma_magica') return 0;
    if (slot.rango === '90-00') return 15;
    if (slot.rango === '01-60') return 10;
    return 0;
  }

  function resolverArmaObjetoCGT2(slot) {
    if (!slot) return null;
    const catalogo = obtenerCatalogoArmasST4();
    let arma = slot.arma_id_obj ? catalogo.find(a => a.id === slot.arma_id_obj) : null;
    if (!arma && slot.nombre_obj) {
      const low = String(slot.nombre_obj).toLowerCase();
      // Buscar coincidencia más larga primero ("espada corta" antes que "espada")
      arma = catalogo.slice().sort((a, b) => b.nombre.length - a.nombre.length)
        .find(a => low.includes(a.nombre.toLowerCase())) || null;
    }
    if (!arma) arma = catalogo.find(a => a.id === 'espada_ancha') || catalogo[0] || null;
    return arma ? { arma, bono: obtenerBonoNumericoObjetoCGT2(slot) } : null;
  }

  function sugerirNombreObjetoPorRango(rango, subtipo = null, targetId = 'de_filo', detalleExtra = '') {
    const bono = rango === '90-00' ? 15 : 10;
    const sub = subtipo || (rango === '61-89' ? 'sortilegios_diarios' : 'bono_habilidad');
    if (sub === 'arma_magica') {
      const catalogo = obtenerCatalogoArmasST4();
      const arma = catalogo.find(a => a.id === detalleExtra || a.id === targetId) || catalogo.find(a => a.id === 'espada_ancha');
      const nomArma = arma ? arma.nombre : 'Espada ancha';
      return `${nomArma} mágica (+${bono} BO)`;
    }
    if (sub === 'sortilegio_extra') {
      const cant = rango === '90-00' ? '2 sortilegios adicionales/día' : '1 sortilegio adicional/día';
      return detalleExtra
        ? `Vara rúnica (${cant} sin gastar PP: ${detalleExtra})`
        : `Vara rúnica (${cant} sin gastar PP)`;
    }
    if (sub === 'sortilegios_diarios') {
      return detalleExtra
        ? `Talismán arcano (${detalleExtra})`
        : `Talismán arcano (sortilegio 1.º niv., 4 veces/día)`;
    }
    if (sub === 'utilidad_dj') {
      return detalleExtra || 'Cantimplora inagotable (1 vez/día)';
    }
    if (!targetId || targetId === '__otro__') {
      return `Reliquia singular (+${bono})`;
    }
    const sugerenciasTarget = {
      de_filo: `Anillo de esgrima (+${bono} De filo)`,
      contundentes: `Brazalete de golpe (+${bono} Contundentes)`,
      a_dos_manos: `Cinturón de vigor marcial (+${bono} A 2 manos)`,
      arrojadizas: `Guantelete de puntería (+${bono} Arrojadizas)`,
      proyectiles: `Brazal de arquero (+${bono} Proyectiles)`,
      armas_de_asta: `Tahalí de lancero (+${bono} Armas de asta)`,
      bonificacion_defensiva: `Anillo de protección (+${bono} BD)`,
      acechar_esconderse: `Capa de las sombras (+${bono} Acechar/esconderse)`,
      percepcion: `Broche de vigía (+${bono} Percepción)`,
      rastrear: `Medallón de montaraz (+${bono} Rastrear)`,
      leer_runas: `Lente o anillo de erudito (+${bono} Leer Runas)`,
      usar_objetos: `Varita de sintonía (+${bono} Usar objetos)`,
      sortilegios_dirigidos: `Brazalete arcano (+${bono} Sortilegios dirigidos)`,
      liderazgo_influencia: `Corona o sello señorial (+${bono} Liderazgo e influencia)`,
      tr_esencia: `Amuleto contra la Esencia (+${bono} TR Esencia)`,
      tr_canalizacion: `Reliquia contra Canalización (+${bono} TR Canalización)`,
      tr_venenos: `Sortija antiveneno (+${bono} TR Venenos)`,
      tr_enfermedad: `Talismán de salud (+${bono} TR Enfermedad)`
    };
    if (sugerenciasTarget[targetId]) return sugerenciasTarget[targetId];
    return `Objeto mágico (+${bono} ${formatearNombreHab(targetId)})`;
  }

  const TITULOS_CORTOS_CAPACIDADES = {
    '01-50': 'Bonificación +5 a Habilidad Primaria',
    '51-55': 'Bonificación +15 a Habilidad Secundaria',
    '56-60': 'Empatía con una especie animal',
    '61-65': 'Infravisión (30 metros)',
    '66-70': 'Resistencia (+10 a TR)',
    '71-75': 'Eficacia con los sortilegios',
    '76-80': 'Buenas aptitudes para MM (+10)',
    '81-85': 'Muy observador (+10 Percepción/Rastrear)',
    '86-90': 'Reflejos rápidos (+5 BD / +5 BO)',
    '91-95': 'Carismático (+10 Liderazgo/Influencia)',
    '96-00': 'Resistencia al dolor (+3 PV por D10)'
  };

  const TITULOS_CORTOS_OBJETOS = {
    '01-60': 'Objeto mágico +10 (o sortilegio adicional)',
    '61-89': 'Objeto con sortilegios diarios',
    '90-00': 'Objeto mágico +15 (o 2 sortilegios adicionales)'
  };

  function renderizarSubopcionHistorial(idx) {
    const slot = state.elecciones_historial[idx];
    const body = document.getElementById(`slot-body-${idx}`);
    if (!body) return;

    if (slot.tipo === 'grados_no_profesionales') {
      const secundarias = REGLAS_MERP.habilidadesSecundarias || [];
      body.innerHTML = `
        <div class="form-grid-2">
          <div>
            <label>Tipo de Habilidad:</label>
            <select class="sel-sub-hab" data-slot="${idx}">
              <option value="primaria" ${slot.subopcion !== 'secundaria' ? 'selected' : ''}>+2 grados en Habilidad Primaria (se guardan para Aprendizaje / PD)</option>
              <option value="secundaria" ${slot.subopcion === 'secundaria' ? 'selected' : ''}>+5 grados en Habilidad Secundaria (Pág. 18, Sec. 2.33)</option>
            </select>
          </div>
          <div>
            <label>Habilidad Elegida:</label>
            <select class="sel-hab-elegida" data-slot="${idx}">
              ${slot.subopcion === 'secundaria'
          ? secundarias.map(s => `<option value="${s.id}" ${slot.hab === s.id ? 'selected' : ''}>${s.nombre} (${s.abr})</option>`).join('')
          : obtenerHabilidadesPrimariasDesarrollables().map(h => `<option value="${h.id}" ${slot.hab === h.id ? 'selected' : ''}>${h.nombre}</option>`).join('')}
            </select>
          </div>
        </div>
      `;

      const subHab = body.querySelector('.sel-sub-hab');
      if (subHab) {
        subHab.addEventListener('change', e => {
          slot.subopcion = e.target.value;
          slot.hab = e.target.value === 'secundaria' ? (secundarias[0] ? secundarias[0].id : '') : 'de_filo';
          renderizarSubopcionHistorial(idx);
          recalcularHistorialEfectos();
          recalcularTodo();
        });
      }

      const habElegida = body.querySelector('.sel-hab-elegida');
      if (habElegida) {
        habElegida.addEventListener('change', e => {
          slot.hab = e.target.value;
          recalcularHistorialEfectos();
          recalcularTodo();
        });
      }

    } else if (slot.tipo === 'incremento_caracteristicas') {
      const CARAC_KEYS_LIST = ['fuerza', 'agilidad', 'constitucion', 'inteligencia', 'intuicion', 'presencia'];
      const esCaracValida = (k) => CARAC_KEYS_LIST.includes(k);

      if (!slot.submodo || (slot.submodo !== 'una_carac_2' && slot.submodo !== 'tres_caracs_1')) {
        slot.submodo = 'una_carac_2';
      }
      if (!esCaracValida(slot.carac_1)) {
        slot.carac_1 = esCaracValida(slot.hab) ? slot.hab : 'fuerza';
      }
      if (!esCaracValida(slot.carac_2) || slot.carac_2 === slot.carac_1) {
        slot.carac_2 = slot.carac_1 === 'agilidad' ? 'intuicion' : 'agilidad';
      }
      if (!esCaracValida(slot.carac_3) || slot.carac_3 === slot.carac_1 || slot.carac_3 === slot.carac_2) {
        slot.carac_3 = (slot.carac_1 !== 'constitucion' && slot.carac_2 !== 'constitucion') ? 'constitucion' : 'fuerza';
      }
      slot.hab = slot.carac_1;

      const esUnaCarac = slot.submodo === 'una_carac_2';

      let controlesHtml = '';
      if (esUnaCarac) {
        controlesHtml = `
          <div class="form-row">
            <label>Característica a incrementar (+2 al valor base):</label>
            <select class="sel-inc-carac-1" data-slot="${idx}">
              ${CARACS_KEYS.map(c => {
          const base = (state.caracteristicas[c.key] && (state.caracteristicas[c.key].tirada_base !== undefined ? state.caracteristicas[c.key].tirada_base : state.caracteristicas[c.key].valor)) || 50;
          return `<option value="${c.key}" ${slot.carac_1 === c.key ? 'selected' : ''}>+2 a ${c.label} (${c.abr}) — [Base: ${base} ➔ Nuevo: ${base + 2}]</option>`;
        }).join('')}
            </select>
          </div>
        `;
      } else {
        controlesHtml = `
          <div class="form-row">
            <label>Selecciona 3 características distintas (+1 al valor base a cada una):</label>
            <div class="form-grid-3" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 8px;">
              <div>
                <label class="small-text">1ª Carac. (+1):</label>
                <select class="sel-inc-carac-1" data-slot="${idx}">
                  ${CARACS_KEYS.map(c => {
          const base = (state.caracteristicas[c.key] && (state.caracteristicas[c.key].tirada_base !== undefined ? state.caracteristicas[c.key].tirada_base : state.caracteristicas[c.key].valor)) || 50;
          return `<option value="${c.key}" ${slot.carac_1 === c.key ? 'selected' : ''}>${c.label} (${base} ➔ ${base + 1})</option>`;
        }).join('')}
                </select>
              </div>
              <div>
                <label class="small-text">2ª Carac. (+1):</label>
                <select class="sel-inc-carac-2" data-slot="${idx}">
                  ${CARACS_KEYS.map(c => {
          const base = (state.caracteristicas[c.key] && (state.caracteristicas[c.key].tirada_base !== undefined ? state.caracteristicas[c.key].tirada_base : state.caracteristicas[c.key].valor)) || 50;
          return `<option value="${c.key}" ${slot.carac_2 === c.key ? 'selected' : ''}>${c.label} (${base} ➔ ${base + 1})</option>`;
        }).join('')}
                </select>
              </div>
              <div>
                <label class="small-text">3ª Carac. (+1):</label>
                <select class="sel-inc-carac-3" data-slot="${idx}">
                  ${CARACS_KEYS.map(c => {
          const base = (state.caracteristicas[c.key] && (state.caracteristicas[c.key].tirada_base !== undefined ? state.caracteristicas[c.key].tirada_base : state.caracteristicas[c.key].valor)) || 50;
          return `<option value="${c.key}" ${slot.carac_3 === c.key ? 'selected' : ''}>${c.label} (${base} ➔ ${base + 1})</option>`;
        }).join('')}
                </select>
              </div>
            </div>
            ${(slot.carac_1 === slot.carac_2 || slot.carac_1 === slot.carac_3 || slot.carac_2 === slot.carac_3)
            ? '<p class="small-text" style="color: #b91c1c; font-weight: 600; margin-top: 4px;">⚠️ Debes elegir 3 características diferentes para repartir el +1 a cada una.</p>'
            : ''}
          </div>
        `;
      }

      body.innerHTML = `
        <div class="form-grid-2">
          <div class="form-row">
            <label>Modalidad de incremento (Tabla CGT-2, Pág. 34):</label>
            <select class="sel-submodo-inc" data-slot="${idx}">
              <option value="una_carac_2" ${esUnaCarac ? 'selected' : ''}>Subir +2 a UNA característica</option>
              <option value="tres_caracs_1" ${!esUnaCarac ? 'selected' : ''}>Subir +1 a TRES características</option>
            </select>
          </div>
          <div>
            ${controlesHtml}
          </div>
        </div>
        <p class="small-text" style="margin: 6px 0 0 0; color: #5c4a32; font-style: italic;">
          ℹ️ <strong>Regla oficial CGT-2:</strong> Este incremento aumenta directamente el <strong>valor numérico</strong> de la característica (siendo la única forma de alcanzar <strong>101</strong> o <strong>102</strong> en la tabla BT-1), recalculando automáticamente sus bonificaciones normales y Puntos de Poder.
        </p>
      `;

      function actualizarAvisoDuplicados() {
        const warnEl = body.querySelector('.warn-duplicados');
        const esDup = (slot.carac_1 === slot.carac_2 || slot.carac_1 === slot.carac_3 || slot.carac_2 === slot.carac_3);
        if (warnEl) {
          warnEl.style.display = esDup ? 'block' : 'none';
        }
      }

      const selSubmodo = body.querySelector('.sel-submodo-inc');
      if (selSubmodo) {
        selSubmodo.addEventListener('change', e => {
          slot.submodo = e.target.value;
          recalcularHistorialEfectos();
          recalcularTodo();
          renderizarSubopcionHistorial(idx);
        });
      }

      const selC1 = body.querySelector('.sel-inc-carac-1');
      if (selC1) {
        selC1.addEventListener('change', e => {
          slot.carac_1 = e.target.value;
          slot.hab = e.target.value;
          actualizarAvisoDuplicados();
          recalcularHistorialEfectos();
          recalcularTodo();
        });
      }

      const selC2 = body.querySelector('.sel-inc-carac-2');
      if (selC2) {
        selC2.addEventListener('change', e => {
          slot.carac_2 = e.target.value;
          actualizarAvisoDuplicados();
          recalcularHistorialEfectos();
          recalcularTodo();
        });
      }

      const selC3 = body.querySelector('.sel-inc-carac-3');
      if (selC3) {
        selC3.addEventListener('change', e => {
          slot.carac_3 = e.target.value;
          actualizarAvisoDuplicados();
          recalcularHistorialEfectos();
          recalcularTodo();
        });
      }

    } else if (slot.tipo === 'idiomas') {
      body.innerHTML = `
        <div class="calc-strip" style="margin: 0; background: #fbf8f0;">
          <span>Esta opción otorga <strong>+5 puntos</strong> que se guardan para la pestaña de Idiomas.</span>
        </div>
      `;

    } else if (slot.tipo === 'capacidades_especiales') {
      const tablaCap = (REGLAS_MERP.tablaCGT2 && REGLAS_MERP.tablaCGT2.capacidades_especiales && REGLAS_MERP.tablaCGT2.capacidades_especiales.tabla) || [];
      if (!slot.rango) slot.rango = '01-50';
      const itemActual = tablaCap.find(c => c.rango === slot.rango) || tablaCap[0];

      body.innerHTML = `
        <div style="display: flex; gap: 10px; align-items: flex-end; margin-bottom: 8px; flex-wrap: wrap;">
          <div style="flex: 1; min-width: 250px;">
            <label>Capacidad Especial (Tabla CGT-2):</label>
            <select class="sel-cap-esp" data-slot="${idx}">
              ${tablaCap.map(c => {
        const tit = c.titulo_corto || TITULOS_CORTOS_CAPACIDADES[c.rango] || c.capacidad;
        return `<option value="${c.rango}" ${slot.rango === c.rango ? 'selected' : ''}>${c.rango}: ${tit}</option>`;
      }).join('')}
            </select>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <button class="btn btn-sm btn-secondary btn-roll-cap" data-slot="${idx}">${ICON_DICE_SVG} Tirar 1d100</button>
            <span class="roll-result-badge" id="badge-roll-cap-${idx}" style="${slot.tirada ? '' : 'display: none;'}">
              🎲 Tirada: <strong>${slot.tirada || ''}</strong> <span style="font-weight: normal; font-size: 11px; opacity: 0.85;">(Rango ${slot.rango})</span>
            </span>
          </div>
        </div>

        <!-- Descripción completa oficial fuera del selector -->
        <div id="box-desc-cap-${idx}" class="historial-detail-box">
          <strong style="color: #785834; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 3px;">Descripción Oficial (Tabla CGT-2, Pág. 34):</strong>
          <span id="desc-cap-${idx}" style="color: #2d1d0f;">${itemActual ? itemActual.capacidad : ''}</span>
        </div>

        <div id="extra-ctrl-cap-${idx}"></div>
      `;

      const sel = body.querySelector('.sel-cap-esp');
      const desc = body.querySelector(`#desc-cap-${idx}`);
      const extraDiv = body.querySelector(`#extra-ctrl-cap-${idx}`);
      const badgeRoll = body.querySelector(`#badge-roll-cap-${idx}`);

      function actualizarDesc() {
        if (!sel || !desc) return;
        const selVal = sel.value;
        const item = tablaCap.find(c => c.rango === selVal);
        if (item) {
          desc.textContent = item.capacidad;
          slot.rango = item.rango;
          slot.detalle = item.capacidad;

          if (extraDiv) {
            extraDiv.innerHTML = '';
            if (slot.rango === '01-50') {
              const primarias = obtenerHabilidadesPrimariasDesarrollables();
              if (!slot.hab_primaria_esp) slot.hab_primaria_esp = 'desarrollo_fisico';
              extraDiv.innerHTML = `
                <div class="form-row" style="margin-top: 6px;">
                  <label class="small-text">Habilidad primaria que recibe la bonificación especial (+5):</label>
                  <select class="sel-cap-hab-esp" data-slot="${idx}">
                    ${primarias.map(h => `<option value="${h.id}" ${slot.hab_primaria_esp === h.id ? 'selected' : ''}>${h.nombre}</option>`).join('')}
                  </select>
                </div>
              `;
              const selHabEsp = extraDiv.querySelector('.sel-cap-hab-esp');
              if (selHabEsp) {
                selHabEsp.addEventListener('change', e => {
                  slot.hab_primaria_esp = e.target.value;
                  recalcularHistorialEfectos();
                  recalcularTodo();
                });
              }
            } else if (slot.rango === '51-55') {
              const secundarias = REGLAS_MERP.habilidadesSecundarias || [];
              if (!slot.hab_secundaria_esp) {
                const yaElegida = state.habilidades_secundarias.length > 0 ? state.habilidades_secundarias[0].id : (secundarias[0] ? secundarias[0].id : 'navegar');
                slot.hab_secundaria_esp = yaElegida;
              }
              extraDiv.innerHTML = `
                <div class="form-row" style="margin-top: 6px;">
                  <label class="small-text">Habilidad secundaria que recibe la bonificación especial (+15):</label>
                  <select class="sel-cap-sec-esp" data-slot="${idx}">
                    ${secundarias.map(s => `<option value="${s.id}" ${slot.hab_secundaria_esp === s.id ? 'selected' : ''}>${s.nombre} (${s.abr})</option>`).join('')}
                  </select>
                </div>
                <div style="margin-top: 4px; padding: 4px 8px; background: #e0f2fe; border: 1px solid #7dd3fc; border-radius: 4px; color: #0369a1; font-size: 11px;">
                  💡 Esta habilidad secundaria se añade automáticamente al personaje con un bono especial de <strong>+15</strong> en ESP. 2, y podrás desarrollarla por nivel en la pestaña de Puntos de Desarrollo.
                </div>
              `;
              const selSecEsp = extraDiv.querySelector('.sel-cap-sec-esp');
              if (selSecEsp) {
                selSecEsp.addEventListener('change', e => {
                  slot.hab_secundaria_esp = e.target.value;
                  recalcularHistorialEfectos();
                  recalcularTodo();
                });
              }
            } else if (slot.rango === '56-60') {
              if (!slot.especie_animal) slot.especie_animal = 'Halcón';
              extraDiv.innerHTML = `
                <div class="form-row" style="margin-top: 6px;">
                  <label class="small-text">Especie animal acompañante (+25 especial a maniobras):</label>
                  <input type="text" class="inp-cap-animal" data-slot="${idx}" value="${slot.especie_animal}" placeholder="Ej. Halcón, Caballo, Perro, etc.">
                </div>
              `;
              const inpAnimal = extraDiv.querySelector('.inp-cap-animal');
              if (inpAnimal) {
                inpAnimal.addEventListener('input', e => {
                  slot.especie_animal = e.target.value;
                  recalcularHistorialEfectos();
                  recalcularTodo();
                });
              }
            } else if (slot.rango === '61-65') {
              extraDiv.innerHTML = `
                <div style="margin-top: 6px; padding: 6px 10px; background: #fef3c7; border: 1px solid #fde68a; border-radius: 4px; color: #92400e; font-size: 12px; font-weight: 600;">
                  👁️ <strong>Infravisión activa:</strong> Ver fuentes de calor en la oscuridad hasta 30 metros.
                </div>
              `;
            } else if (slot.rango === '66-70') {
              if (!slot.tr_elegida) slot.tr_elegida = 'todas';
              extraDiv.innerHTML = `
                <div class="form-row" style="margin-top: 6px;">
                  <label class="small-text">Tirada de Resistencia que recibe la bonificación (+10):</label>
                  <select class="sel-cap-tr-esp" data-slot="${idx}">
                    <option value="todas" ${slot.tr_elegida === 'todas' ? 'selected' : ''}>Todas las TR (+10 a Esencia, Canalización, Venenos y Enfermedad)</option>
                    <option value="tr_esencia" ${slot.tr_elegida === 'tr_esencia' ? 'selected' : ''}>TR Esencia (+10)</option>
                    <option value="tr_canalizacion" ${slot.tr_elegida === 'tr_canalizacion' ? 'selected' : ''}>TR Canalización (+10)</option>
                    <option value="tr_venenos" ${slot.tr_elegida === 'tr_venenos' ? 'selected' : ''}>TR Venenos (+10)</option>
                    <option value="tr_enfermedad" ${slot.tr_elegida === 'tr_enfermedad' ? 'selected' : ''}>TR Enfermedad (+10)</option>
                  </select>
                </div>
                <div style="margin-top: 4px; padding: 4px 8px; background: #dcfce7; border: 1px solid #86efac; border-radius: 4px; color: #166534; font-size: 11px;">
                  🛡️ Aplica <strong>+10</strong> a la columna ESP. 2 de las Tiradas de Resistencia en la hoja RS-1.
                </div>
              `;
              const selTrEsp = extraDiv.querySelector('.sel-cap-tr-esp');
              if (selTrEsp) {
                selTrEsp.addEventListener('change', e => {
                  slot.tr_elegida = e.target.value;
                  recalcularHistorialEfectos();
                  recalcularTodo();
                });
              }
            } else if (slot.rango === '71-75') {
              extraDiv.innerHTML = `
                <div style="margin-top: 6px; padding: 6px 10px; background: #e0e7ff; border: 1px solid #c7d2fe; border-radius: 4px; color: #3730a3; font-size: 12px; font-weight: 600;">
                  ✨ <strong>Eficacia con los sortilegios:</strong> Otorga una lista de sortilegios extra al personaje.
                </div>
              `;
            } else if (slot.rango === '96-00') {
              extraDiv.innerHTML = `
                <div style="margin-top: 6px; padding: 6px 10px; background: #dcfce7; border: 1px solid #86efac; border-radius: 4px; color: #166534; font-size: 12px; font-weight: 600;">
                  🛡️ <strong>Resistencia al dolor activa:</strong> Otorga <strong>+3 puntos de vida</strong> a cada tirada de D10 de Desarrollo Físico.
                </div>
              `;
            }
          }
        }
      }

      if (sel) {
        sel.addEventListener('change', () => {
          slot.tirada = null;
          if (badgeRoll) badgeRoll.style.display = 'none';
          actualizarDesc();
          recalcularHistorialEfectos();
          recalcularTodo();
        });
      }

      const btnCap = body.querySelector('.btn-roll-cap');
      if (btnCap) {
        btnCap.addEventListener('click', () => {
          const d = rollD100();
          slot.tirada = d;
          const item = tablaCap.find(c => d >= c.tirada_min && d <= c.tirada_max) || tablaCap[0];
          if (sel) sel.value = item.rango;
          if (badgeRoll) {
            badgeRoll.style.display = 'inline-flex';
            badgeRoll.innerHTML = `🎲 Tirada: <strong>${d}</strong> <span style="font-weight: normal; font-size: 11px; opacity: 0.85;">(Rango ${item.rango})</span>`;
            badgeRoll.style.animation = 'none';
            badgeRoll.offsetHeight;
            badgeRoll.style.animation = 'pulseBadge 0.4s ease';
          }
          actualizarDesc();
          recalcularHistorialEfectos();
          recalcularTodo();
        });
      }

      actualizarDesc();

    } else if (slot.tipo === 'objetos_especiales') {
      const tablaObj = (REGLAS_MERP.tablaCGT2 && REGLAS_MERP.tablaCGT2.objetos_especiales && REGLAS_MERP.tablaCGT2.objetos_especiales.tabla) || [];
      if (!slot.rango) slot.rango = '01-60';
      const itemActual = tablaObj.find(o => o.rango === slot.rango) || tablaObj[0];

      const esRangoBono = slot.rango === '01-60' || slot.rango === '90-00';
      const bonoNum = slot.rango === '90-00' ? 15 : 10;
      const opcionesSubtipo = esRangoBono
        ? [
            { val: 'arma_magica', label: `Arma mágica específica (+${bonoNum} BO solo al empuñar/arrojar esa arma)` },
            { val: 'bono_habilidad', label: `Objeto de habilidad / BD / TR (+${bonoNum} en columna OBJETO de RS-1)` },
            { val: 'sortilegio_extra', label: slot.rango === '90-00' ? '+2 sortilegios adicionales/día (sin gastar PP)' : '+1 sortilegio adicional/día (sin gastar PP)' }
          ]
        : [
            { val: 'sortilegios_diarios', label: 'Objeto con sortilegios diarios (1.º-4.º nivel)' },
            { val: 'utilidad_dj', label: 'Objeto de utilidad especial (acordado con el DJ)' }
          ];

      if (!slot.subtipo_obj || !opcionesSubtipo.some(o => o.val === slot.subtipo_obj)) {
        slot.subtipo_obj = esRangoBono
          ? (slot.target_obj && !slot.arma_id_obj ? 'bono_habilidad' : 'arma_magica')
          : opcionesSubtipo[0].val;
      }
      if (slot.subtipo_obj === 'arma_magica' && !slot.arma_id_obj) {
        slot.arma_id_obj = 'espada_ancha';
      }
      if (slot.subtipo_obj === 'bono_habilidad' && !slot.target_obj) {
        slot.target_obj = 'bonificacion_defensiva';
      }
      if (!slot.obj_sortilegio) {
        if (slot.subtipo_obj === 'sortilegios_diarios') slot.obj_sortilegio = '1.º nivel (4 veces/día)';
        else if (slot.subtipo_obj === 'utilidad_dj') slot.obj_sortilegio = 'Cantimplora inagotable (1 vez/día)';
      }

      const NOMBRES_GENERICOS = [
        'Espada ancha mágica (+15 BO)',
        'Espada (+10 BO) o Anillo de +10',
        'Espada ancha (+10 BO) o Anillo de +10',
        'Cantimplora inagotable (o sortilegio 1º niv. 4/día)',
        'Espada mágica (+15 BO)',
        'Objeto mágico especial'
      ];
      if (!slot.nombre_obj || NOMBRES_GENERICOS.includes(slot.nombre_obj)) {
        const extraAuto = slot.subtipo_obj === 'arma_magica' ? slot.arma_id_obj : slot.obj_sortilegio;
        slot.nombre_obj = sugerirNombreObjetoPorRango(slot.rango, slot.subtipo_obj, slot.target_obj, extraAuto);
        slot.nombre_personalizado = false;
      }

      const gruposObj = obtenerObjetivosBonoObjetoCGT2();
      const targetSelectHtml = gruposObj.map(g => `
        <optgroup label="${g.grupo}">
          ${g.items.map(it => `<option value="${it.id}" ${slot.target_obj === it.id ? 'selected' : ''}>${it.nombre}${it.sufijo ? ` (${it.sufijo})` : ''}</option>`).join('')}
        </optgroup>
      `).join('') + `<optgroup label="Otros"><option value="__otro__" ${slot.target_obj === '__otro__' ? 'selected' : ''}>Otro efecto especial (sin bono numérico en tabla)</option></optgroup>`;

      const PRESETS_SORT_DIARIOS = [
        '1.º nivel (4 veces/día)',
        '2.º nivel (3 veces/día)',
        '3.º nivel (2 veces/día)',
        '4.º nivel (1 vez/día)'
      ];
      const PRESETS_UTILIDAD_DJ = [
        'Cantimplora inagotable (1 vez/día)',
        'Cuerda que se ata sola',
        'Mochila sin peso',
        'Objeto singular acordado con el DJ'
      ];

      let configExtraHtml = '';
      if (slot.subtipo_obj === 'arma_magica') {
        const catArmas = obtenerCatalogoArmasST4();
        configExtraHtml = `
          <div class="form-row" style="margin-top: 8px;">
            <label>Arma específica (+${bonoNum} BO en mano / arrojada si aplica; aparecerá en Armas y BO):</label>
            <select class="sel-obj-arma" data-slot="${idx}">
              ${catArmas.map(a => {
          const esArr = (a.habilidades || []).includes('arrojadizas');
          return `<option value="${a.id}" ${slot.arma_id_obj === a.id ? 'selected' : ''}>${a.nombre} — ${a.tipo}${esArr ? ` (Alc. arrojadiza: ${a.alcance})` : ''}</option>`;
        }).join('')}
            </select>
          </div>
        `;
      } else if (slot.subtipo_obj === 'bono_habilidad') {
        configExtraHtml = `
          <div class="form-row" style="margin-top: 8px;">
            <label>Habilidad o bonificación que mejora (+${bonoNum} en la columna OBJETO de RS-1):</label>
            <select class="sel-obj-target" data-slot="${idx}">
              ${targetSelectHtml}
            </select>
          </div>
        `;
      } else if (slot.subtipo_obj === 'sortilegios_diarios') {
        configExtraHtml = `
          <div class="form-grid-2" style="margin-top: 8px;">
            <div class="form-row">
              <label>Frecuencia diaria oficial (CGT-2):</label>
              <select class="sel-obj-sort-preset" data-slot="${idx}">
                ${PRESETS_SORT_DIARIOS.map(p => `<option value="${p}" ${slot.obj_sortilegio === p ? 'selected' : ''}>${p}</option>`).join('')}
              </select>
            </div>
            <div class="form-row">
              <label>Sortilegio o lista concreta (opcional):</label>
              <input type="text" class="inp-obj-sortilegio" data-slot="${idx}" value="${escapeHtmlSimple(slot.obj_detalle_spell || '')}" placeholder="Ej. Luz, Curación menor, Detectar trampas...">
            </div>
          </div>
        `;
      } else if (slot.subtipo_obj === 'sortilegio_extra') {
        const numSpells = slot.rango === '90-00' ? 2 : 1;
        configExtraHtml = `
          <div class="form-row" style="margin-top: 8px;">
            <label>Sortilegio${numSpells > 1 ? 's' : ''} o lista ligada (+${numSpells} lanzamiento/día sin gastar PP, longitud mín. 1 m):</label>
            <input type="text" class="inp-obj-sortilegio" data-slot="${idx}" value="${escapeHtmlSimple(slot.obj_sortilegio || '')}" placeholder="Ej. Ley de la luz, Escudo (Vías de la Esencia) o cualquiera conocido">
          </div>
        `;
      } else {
        configExtraHtml = `
          <div class="form-row" style="margin-top: 8px;">
            <label>Efecto singular acordado con el DJ:</label>
            <select class="sel-obj-sort-preset" data-slot="${idx}">
              ${PRESETS_UTILIDAD_DJ.map(p => `<option value="${p}" ${slot.obj_sortilegio === p ? 'selected' : ''}>${p}</option>`).join('')}
            </select>
          </div>
        `;
      }

      body.innerHTML = `
        <div style="display: flex; gap: 10px; align-items: flex-end; margin-bottom: 8px; flex-wrap: wrap;">
          <div style="flex: 1; min-width: 250px;">
            <label>Objeto Especial (Tabla CGT-2):</label>
            <select class="sel-obj-esp" data-slot="${idx}">
              ${tablaObj.map(o => {
        const tit = o.titulo_corto || TITULOS_CORTOS_OBJETOS[o.rango] || o.objeto;
        return `<option value="${o.rango}" ${slot.rango === o.rango ? 'selected' : ''}>${o.rango}: ${tit}</option>`;
      }).join('')}
            </select>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <button class="btn btn-sm btn-secondary btn-roll-obj" data-slot="${idx}">${ICON_DICE_SVG} Tirar 1d100</button>
            <span class="roll-result-badge" id="badge-roll-obj-${idx}" style="${slot.tirada ? '' : 'display: none;'}">
              🎲 Tirada: <strong>${slot.tirada || ''}</strong> <span style="font-weight: normal; font-size: 11px; opacity: 0.85;">(Rango ${slot.rango})</span>
            </span>
          </div>
        </div>

        <!-- Descripción completa oficial fuera del selector -->
        <div id="box-desc-obj-${idx}" class="historial-detail-box">
          <strong style="color: #785834; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 3px;">Descripción Oficial (Tabla CGT-2, Pág. 34):</strong>
          <span id="desc-obj-${idx}" style="color: #2d1d0f;">${itemActual ? itemActual.objeto : ''}</span>
        </div>

        <div class="form-row" style="margin-top: 8px;">
          <label>Naturaleza / Efecto elegido:</label>
          <select class="sel-obj-subtipo" data-slot="${idx}">
            ${opcionesSubtipo.map(op => `<option value="${op.val}" ${slot.subtipo_obj === op.val ? 'selected' : ''}>${op.label}</option>`).join('')}
          </select>
        </div>

        ${configExtraHtml}

        <div class="form-row" style="margin-top: 8px;">
          <label>Descripción / Nombre específico del Objeto (para RS-1 e Historia):</label>
          <input type="text" class="inp-obj-nombre" data-slot="${idx}" value="${escapeHtmlSimple(slot.nombre_obj || '')}" placeholder="Ej. Espada ancha mágica (+10 BO), Anillo de protección (+10 BD)...">
        </div>
      `;

      const sel = body.querySelector('.sel-obj-esp');
      const selSub = body.querySelector('.sel-obj-subtipo');
      const selArmaObj = body.querySelector('.sel-obj-arma');
      const selTarget = body.querySelector('.sel-obj-target');
      const selPreset = body.querySelector('.sel-obj-sort-preset');
      const inpSort = body.querySelector('.inp-obj-sortilegio');
      const badgeRoll = body.querySelector(`#badge-roll-obj-${idx}`);
      const inpObj = body.querySelector('.inp-obj-nombre');

      function refrescarNombreSiAuto() {
        if (!slot.nombre_personalizado) {
          let extraDesc = slot.obj_sortilegio || '';
          if (slot.subtipo_obj === 'sortilegios_diarios') {
            extraDesc = [slot.obj_sortilegio, slot.obj_detalle_spell].filter(Boolean).join(' — ');
          } else if (slot.subtipo_obj === 'arma_magica') {
            extraDesc = slot.arma_id_obj || 'espada_ancha';
          }
          slot.nombre_obj = sugerirNombreObjetoPorRango(slot.rango, slot.subtipo_obj, slot.target_obj, extraDesc);
          if (inpObj) inpObj.value = slot.nombre_obj;
        }
      }

      if (sel) {
        sel.addEventListener('change', () => {
          slot.tirada = null;
          slot.rango = sel.value;
          slot.subtipo_obj = slot.rango === '61-89' ? 'sortilegios_diarios' : 'arma_magica';
          if (slot.subtipo_obj === 'arma_magica' && !slot.arma_id_obj) slot.arma_id_obj = 'espada_ancha';
          if (slot.subtipo_obj === 'bono_habilidad' && !slot.target_obj) slot.target_obj = 'bonificacion_defensiva';
          if (slot.subtipo_obj === 'sortilegios_diarios') slot.obj_sortilegio = '1.º nivel (4 veces/día)';
          slot.nombre_personalizado = false;
          slot.nombre_obj = sugerirNombreObjetoPorRango(slot.rango, slot.subtipo_obj, slot.target_obj, slot.subtipo_obj === 'arma_magica' ? slot.arma_id_obj : slot.obj_sortilegio);
          renderizarSubopcionHistorial(idx);
          recalcularHistorialEfectos();
          recalcularTodo();
        });
      }

      if (selSub) {
        selSub.addEventListener('change', () => {
          slot.subtipo_obj = selSub.value;
          if (slot.subtipo_obj === 'arma_magica' && !slot.arma_id_obj) slot.arma_id_obj = 'espada_ancha';
          if (slot.subtipo_obj === 'bono_habilidad' && !slot.target_obj) slot.target_obj = 'bonificacion_defensiva';
          if (slot.subtipo_obj === 'sortilegios_diarios') slot.obj_sortilegio = '1.º nivel (4 veces/día)';
          else if (slot.subtipo_obj === 'utilidad_dj') slot.obj_sortilegio = 'Cantimplora inagotable (1 vez/día)';
          else if (slot.subtipo_obj === 'sortilegio_extra') slot.obj_sortilegio = '';
          slot.nombre_personalizado = false;
          slot.nombre_obj = sugerirNombreObjetoPorRango(slot.rango, slot.subtipo_obj, slot.target_obj, slot.subtipo_obj === 'arma_magica' ? slot.arma_id_obj : slot.obj_sortilegio);
          renderizarSubopcionHistorial(idx);
          recalcularHistorialEfectos();
          recalcularTodo();
        });
      }

      if (selArmaObj) {
        selArmaObj.addEventListener('change', () => {
          slot.arma_id_obj = selArmaObj.value;
          slot.nombre_personalizado = false;
          refrescarNombreSiAuto();
          recalcularHistorialEfectos();
          recalcularTodo();
        });
      }

      if (selTarget) {
        selTarget.addEventListener('change', () => {
          slot.target_obj = selTarget.value;
          slot.nombre_personalizado = false;
          refrescarNombreSiAuto();
          recalcularHistorialEfectos();
          recalcularTodo();
        });
      }

      if (selPreset) {
        selPreset.addEventListener('change', () => {
          slot.obj_sortilegio = selPreset.value;
          refrescarNombreSiAuto();
          recalcularHistorialEfectos();
          recalcularTodo();
        });
      }

      if (inpSort) {
        inpSort.addEventListener('input', e => {
          if (slot.subtipo_obj === 'sortilegios_diarios') {
            slot.obj_detalle_spell = e.target.value;
          } else {
            slot.obj_sortilegio = e.target.value;
          }
          refrescarNombreSiAuto();
          recalcularHistorialEfectos();
          recalcularTodo();
        });
      }

      if (inpObj) {
        inpObj.addEventListener('input', e => {
          slot.nombre_obj = e.target.value;
          slot.nombre_personalizado = Boolean((e.target.value || '').trim());
          recalcularHistorialEfectos();
          recalcularTodo();
        });
      }

      const btnObj = body.querySelector('.btn-roll-obj');
      if (btnObj) {
        btnObj.addEventListener('click', () => {
          const d = rollD100();
          slot.tirada = d;
          const item = tablaObj.find(o => d >= o.tirada_min && d <= o.tirada_max) || tablaObj[0];
          slot.rango = item.rango;
          slot.subtipo_obj = slot.rango === '61-89' ? 'sortilegios_diarios' : 'arma_magica';
          if (slot.subtipo_obj === 'arma_magica' && !slot.arma_id_obj) slot.arma_id_obj = 'espada_ancha';
          if (slot.subtipo_obj === 'bono_habilidad' && !slot.target_obj) slot.target_obj = 'bonificacion_defensiva';
          if (slot.subtipo_obj === 'sortilegios_diarios') slot.obj_sortilegio = '1.º nivel (4 veces/día)';
          slot.nombre_personalizado = false;
          slot.nombre_obj = sugerirNombreObjetoPorRango(slot.rango, slot.subtipo_obj, slot.target_obj, slot.subtipo_obj === 'arma_magica' ? slot.arma_id_obj : slot.obj_sortilegio);
          renderizarSubopcionHistorial(idx);
          recalcularHistorialEfectos();
          recalcularTodo();
        });
      }

    } else if (slot.tipo === 'opcion_monetaria') {
      const tablaMon = (REGLAS_MERP.tablaCGT2 && REGLAS_MERP.tablaCGT2.opcion_monetaria && REGLAS_MERP.tablaCGT2.opcion_monetaria.tabla) || [];
      body.innerHTML = `
        <div style="display: flex; gap: 10px; align-items: flex-end;">
          <div style="flex: 1;">
            <label>Monedas de Oro Iniciales (CGT-2):</label>
            <span class="calc-highlight" id="disp-monedas-${idx}">10 mo</span>
          </div>
          <button class="btn btn-sm btn-secondary btn-roll-mon" data-slot="${idx}">${ICON_DICE_SVG} Tirar 1d100 (Monedas de Oro)</button>
        </div>
      `;

      const btnMon = body.querySelector('.btn-roll-mon');
      if (btnMon) {
        btnMon.addEventListener('click', () => {
          const d = rollD100();
          const item = tablaMon.find(m => d >= m.tirada_min && d <= m.tirada_max) || tablaMon[3];
          slot.mo = item.mo;
          const disp = body.querySelector(`#disp-monedas-${idx}`);
          if (disp) disp.textContent = `Tirada: ${d} ➔ ${item.mo} mo`;
          recalcularHistorialEfectos();
          recalcularTodo();
        });
      }
    }
  }

  function obtenerHabilidadesPrimariasDesarrollables() {
    const res = [];
    (REGLAS_MERP.habilidadesRS1 || []).forEach(cat => {
      cat.items.forEach(item => {
        if (item.admiteGrados) res.push(item);
      });
    });
    return res;
  }

  function recalcularHistorialEfectos() {
    state.historial_grados_primaria = {};
    state.historial_puntos_idiomas = 0;
    state.dinero_mo_extra = 0;
    state.historial_bonos_habilidades = {};
    state.historial_resistencia_dolor = false;
    state.historial_sortilegio_extra = false;
    state.bonos_objeto = Object.assign({}, state.bonos_objeto_manual || {});
    state.historial_bonos_carac = {
      fuerza: 0,
      agilidad: 0,
      constitucion: 0,
      inteligencia: 0,
      intuicion: 0,
      presencia: 0
    };

    // Preservar grados de desarrollo previamente asignados e ítems manuales
    const desarrolloPrevio = {};
    const manualesPrevias = [];
    (state.habilidades_secundarias || []).forEach(s => {
      desarrolloPrevio[s.id] = s.grados_desarrollo || 0;
      if (s.agregada_manualmente) {
        manualesPrevias.push(s);
      }
    });

    const secDict = {};
    manualesPrevias.forEach(s => {
      secDict[s.id] = Object.assign({}, s, {
        grados_historial: 0,
        grados_desarrollo: s.grados_desarrollo || 0,
        bono_esp: 0
      });
    });

    function obtenerOInicializarSec(hId) {
      if (!hId) return null;
      if (!secDict[hId]) {
        const secDef = (REGLAS_MERP.habilidadesSecundarias || []).find(x => x.id === hId) || {
          id: hId,
          nombre: formatearNombreHab(hId),
          carac: "inteligencia",
          abr: "INT",
          sufijo: "ME"
        };
        secDict[hId] = {
          id: secDef.id,
          nombre: secDef.nombre,
          carac: secDef.carac,
          abr: secDef.abr,
          sufijo: secDef.sufijo || "ME",
          categoria_pd: secDef.sufijo === "MM" ? "mm" : (secDef.sufijo === "PE" ? "subterfugio" : "generales"),
          grados_historial: 0,
          grados_desarrollo: desarrolloPrevio[hId] || 0,
          bono_esp: 0,
          bono_obj: 0
        };
      }
      return secDict[hId];
    }

    state.elecciones_historial.forEach(slot => {
      if (slot.tipo === 'grados_no_profesionales') {
        if (slot.subopcion === 'secundaria') {
          const sObj = obtenerOInicializarSec(slot.hab || 'navegar');
          if (sObj) sObj.grados_historial = (sObj.grados_historial || 0) + 5;
        } else {
          const hId = slot.hab || 'de_filo';
          state.historial_grados_primaria[hId] = (state.historial_grados_primaria[hId] || 0) + 2;
        }
      } else if (slot.tipo === 'incremento_caracteristicas') {
        const CARAC_KEYS_LIST = ['fuerza', 'agilidad', 'constitucion', 'inteligencia', 'intuicion', 'presencia'];
        const esVal = (k) => CARAC_KEYS_LIST.includes(k);

        if (!slot.submodo || slot.submodo === 'una_carac_2') {
          const c1 = esVal(slot.carac_1) ? slot.carac_1 : (esVal(slot.hab) ? slot.hab : 'fuerza');
          if (state.historial_bonos_carac[c1] !== undefined) {
            state.historial_bonos_carac[c1] += 2;
          }
        } else if (slot.submodo === 'tres_caracs_1') {
          const c1 = esVal(slot.carac_1) ? slot.carac_1 : 'fuerza';
          const c2 = esVal(slot.carac_2) ? slot.carac_2 : 'agilidad';
          const c3 = esVal(slot.carac_3) ? slot.carac_3 : 'constitucion';
          [c1, c2, c3].forEach(k => {
            if (state.historial_bonos_carac[k] !== undefined) {
              state.historial_bonos_carac[k] += 1;
            }
          });
        }
      } else if (slot.tipo === 'idiomas') {
        state.historial_puntos_idiomas += 5;
      } else if (slot.tipo === 'opcion_monetaria') {
        state.dinero_mo_extra += (slot.mo || 10);
      } else if (slot.tipo === 'capacidades_especiales') {
        if (slot.rango === '96-00' || (slot.detalle && slot.detalle.includes('Resistencia al dolor'))) {
          state.historial_resistencia_dolor = true;
        }
        if (slot.rango === '01-50') {
          const hId = slot.hab_primaria_esp || 'desarrollo_fisico';
          state.historial_bonos_habilidades[hId] = (state.historial_bonos_habilidades[hId] || 0) + 5;
        }
        if (slot.rango === '51-55') {
          const secId = slot.hab_secundaria_esp || (slot.hab || 'navegar');
          const sObj = obtenerOInicializarSec(secId);
          if (sObj) sObj.bono_esp = (sObj.bono_esp || 0) + 15;
        }
        if (slot.rango === '66-70') {
          const trElegida = slot.tr_elegida || 'todas';
          if (trElegida === 'todas') {
            state.historial_bonos_habilidades['tr_esencia'] = (state.historial_bonos_habilidades['tr_esencia'] || 0) + 10;
            state.historial_bonos_habilidades['tr_canalizacion'] = (state.historial_bonos_habilidades['tr_canalizacion'] || 0) + 10;
            state.historial_bonos_habilidades['tr_venenos'] = (state.historial_bonos_habilidades['tr_venenos'] || 0) + 10;
            state.historial_bonos_habilidades['tr_enfermedad'] = (state.historial_bonos_habilidades['tr_enfermedad'] || 0) + 10;
          } else {
            state.historial_bonos_habilidades[trElegida] = (state.historial_bonos_habilidades[trElegida] || 0) + 10;
          }
        }
        if (slot.rango === '71-75') {
          state.historial_sortilegio_extra = true;
        }
        if (slot.rango === '81-85') {
          state.historial_bonos_habilidades['percepcion'] = (state.historial_bonos_habilidades['percepcion'] || 0) + 10;
          state.historial_bonos_habilidades['rastrear'] = (state.historial_bonos_habilidades['rastrear'] || 0) + 10;
        }
        if (slot.rango === '86-90') {
          state.historial_bonos_habilidades['bonificacion_defensiva'] = (state.historial_bonos_habilidades['bonificacion_defensiva'] || 0) + 5;
          state.historial_bonos_habilidades['bo_todas'] = (state.historial_bonos_habilidades['bo_todas'] || 0) + 5;
        }
        if (slot.rango === '91-95') {
          state.historial_bonos_habilidades['liderazgo_influencia'] = (state.historial_bonos_habilidades['liderazgo_influencia'] || 0) + 10;
        }
        if (slot.rango === '76-80') {
          state.historial_bonos_habilidades['mm_todas'] = (state.historial_bonos_habilidades['mm_todas'] || 0) + 10;
        }
      } else if (slot.tipo === 'objetos_especiales') {
        const sub = slot.subtipo_obj || (slot.rango === '61-89' ? 'sortilegios_diarios' : (slot.arma_id_obj ? 'arma_magica' : 'bono_habilidad'));
        if (sub === 'bono_habilidad') {
          const bonoObj = obtenerBonoNumericoObjetoCGT2(slot);
          const tgt = slot.target_obj;
          if (bonoObj > 0 && tgt && tgt !== '__otro__') {
            const esPrimariaRS1 = (REGLAS_MERP.habilidadesRS1 || []).some(cat =>
              (cat.items || []).some(it => it.id === tgt)
            );
            if (esPrimariaRS1) {
              state.bonos_objeto[tgt] = Math.min(30, (state.bonos_objeto[tgt] || 0) + bonoObj);
            } else {
              const sObj = obtenerOInicializarSec(tgt);
              if (sObj) sObj.bono_obj = Math.min(30, (sObj.bono_obj || 0) + bonoObj);
            }
          }
        }
      }
    });

    state.habilidades_secundarias = Object.values(secDict);
    sincronizarSecundariasRaciales();
    state.habilidades_secundarias.forEach(s => {
      if (desarrolloPrevio[s.id] && !s.grados_desarrollo) {
        s.grados_desarrollo = desarrolloPrevio[s.id];
      }
    });
    sincronizarTiradasPV(false);
    renderizarWizardSecundarias();
    actualizarIndicadoresIdiomas();
  }

  // =========================================================================
  // PASO 10: PESTAÑA DEDICADA DE IDIOMAS (ST-1 Y CGT-1)
  // =========================================================================
  function initPaso6Idiomas() {
    const selNuevo = document.getElementById('select-nuevo-idioma');
    selNuevo.innerHTML = '';
    const st1 = REGLAS_MERP.tablaST1 || {};

    Object.keys(st1).forEach(idName => {
      const opt = document.createElement('option');
      opt.value = idName;
      opt.textContent = idName;
      selNuevo.appendChild(opt);
    });

    document.getElementById('btn-anadir-idioma').addEventListener('click', () => {
      const nuevoId = selNuevo.value;
      if (!nuevoId) return;
      const existe = state.idiomas.find(i => i.nombre === nuevoId);
      if (existe) {
        alert("El idioma ya está en la lista.");
        return;
      }
      state.idiomas.push({ nombre: nuevoId, grado: 1, min_grado: 0, materna: false });
      renderizarTablaIdiomas();
      recalcularTodo();
    });

    renderizarTablaIdiomas();
  }

  function cargarIdiomasNativos(raza) {
    const st1 = REGLAS_MERP.tablaST1 || {};
    const nuevosIdiomas = [];
    const razaNorm = normalizarNombreRaza(raza);
    const razaData = (REGLAS_MERP.razas && (REGLAS_MERP.razas[raza] || REGLAS_MERP.razas[razaNorm])) || {};
    const inits = razaData.idiomas_inicio || razaData.idiomas;

    if (inits && Object.keys(inits).length > 0) {
      const normLower = razaNorm.toLowerCase();
      Object.entries(inits).forEach(([idShort, grado]) => {
        let st1Key = Object.keys(st1).find(k => k.toLowerCase() === idShort.toLowerCase() || k.toLowerCase().startsWith(idShort.toLowerCase()));
        if (!st1Key) st1Key = idShort;

        let materna = false;
        const habs = (st1[st1Key] && st1[st1Key].hablantes) || [];
        for (const h of habs) {
          const hr = (h.raza || '').toLowerCase();
          if (normLower === hr || hr.includes(normLower) || normLower.includes(hr)) {
            materna = !!h.materna;
            break;
          }
        }
        if (!materna && grado === 5 && (Object.keys(inits).length === 1 || idShort.toLowerCase() !== 'oestron')) {
          materna = true;
        }

        nuevosIdiomas.push({
          nombre: st1Key,
          grado: grado,
          min_grado: grado,
          materna: materna
        });
      });
    } else {
      const razaLower = razaNorm.toLowerCase();
      Object.entries(st1).forEach(([nombreId, data]) => {
        const hablante = (data.hablantes || []).find(h => {
          const hRaza = (h.raza || '').toLowerCase();
          return razaLower === hRaza || (razaLower.length > 4 && hRaza.includes(razaLower)) || (hRaza.length > 4 && razaLower.includes(hRaza));
        });

        if (hablante) {
          nuevosIdiomas.push({
            nombre: nombreId,
            grado: hablante.grado,
            min_grado: hablante.grado,
            materna: hablante.materna
          });
        }
      });
    }

    if (nuevosIdiomas.length === 0) {
      nuevosIdiomas.push({ nombre: "Oestron (lengua común)", grado: 5, min_grado: 5, materna: true });
    }

    state.idiomas = nuevosIdiomas;
    renderizarTablaIdiomas();
  }

  function calcularPuntosIdiomasProfesionLibres() {
    if (typeof calcularResumenPuntosCategoria === 'function') {
      return calcularResumenPuntosCategoria("idiomas").libres;
    }
    const profIdTotal = (state.puntos_desarrollo_profesion && state.puntos_desarrollo_profesion.idiomas) || 0;
    if (profIdTotal <= 0) return 0;
    const baseIdiomasTab = (state.grados_idiomas_adolescencia || 0) + (state.historial_puntos_idiomas || 0);
    const gastadosEnIdiomasTab = calcularPuntosIdiomasGastados();
    const profGastadosEnIdiomas = Math.max(0, gastadosEnIdiomasTab - baseIdiomasTab);
    return Math.max(0, profIdTotal - profGastadosEnIdiomas);
  }

  function calcularPuntosIdiomasTotales() {
    const base = (state.grados_idiomas_adolescencia || 0) + (state.historial_puntos_idiomas || 0);
    const resId = typeof calcularResumenPuntosCategoria === 'function'
      ? calcularResumenPuntosCategoria("idiomas")
      : { totalDisponible: (state.puntos_desarrollo_profesion && state.puntos_desarrollo_profesion.idiomas) || 0 };
    const stackSec = (state.puntos_desarrollo_gastados && state.puntos_desarrollo_gastados.secundarias_stack) || [];
    const gastadosEnSec = stackSec.filter(e => e.cat === "idiomas").length;
    const profLibresParaIdiomas = Math.max(0, resId.totalDisponible - gastadosEnSec);
    return base + profLibresParaIdiomas;
  }

  function calcularPuntosIdiomasGastados() {
    let gastados = 0;
    state.idiomas.forEach(id => {
      const min = id.min_grado || 0;
      if (id.grado > min) {
        gastados += (id.grado - min);
      }
    });
    return gastados;
  }

  function actualizarIndicadoresIdiomas() {
    const tot = calcularPuntosIdiomasTotales();
    const gastados = calcularPuntosIdiomasGastados();
    const restantes = Math.max(0, tot - gastados);

    const elAdol = document.getElementById('id-pts-adol');
    const elHist = document.getElementById('id-pts-hist');
    const elProf = document.getElementById('id-pts-prof');
    const elDisp = document.getElementById('id-pts-disponibles');

    const profLibres = calcularPuntosIdiomasProfesionLibres();
    const resId = typeof calcularResumenPuntosCategoria === 'function'
      ? calcularResumenPuntosCategoria("idiomas")
      : { totalDisponible: ((state.puntos_desarrollo_profesion && state.puntos_desarrollo_profesion.idiomas) || 0), base: 0, ganados: 0, enviados: 0 };

    if (elAdol) elAdol.textContent = state.grados_idiomas_adolescencia || 0;
    if (elHist) elHist.textContent = state.historial_puntos_idiomas || 0;
    if (elProf) {
      if (resId.totalDisponible === 0) {
        elProf.textContent = "0";
      } else {
        let txt = `${profLibres} de ${resId.totalDisponible}`;
        if (resId.ganados > 0 || resId.enviados > 0) {
          txt += ` (${resId.base} base${resId.ganados > 0 ? ` +${resId.ganados} transf.` : ''}${resId.enviados > 0 ? ` -${resId.enviados} env.` : ''})`;
        }
        elProf.textContent = txt;
      }
    }
    if (elDisp) elDisp.textContent = restantes;
  }

  function renderizarTablaIdiomas() {
    const tbody = document.getElementById('tabla-idiomas-tbody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const cgt1 = REGLAS_MERP.tablaCGT1 || {};
    const tot = calcularPuntosIdiomasTotales();
    const gastados = calcularPuntosIdiomasGastados();
    const disponibles = tot - gastados;

    state.idiomas.forEach((item, idx) => {
      const minGrado = item.min_grado || 0;
      const fluidezInfo = cgt1[item.grado] || { titulo: "", descripcion: "" };

      const tr = document.createElement('tr');
      if (item.materna) tr.classList.add('highlight-row');

      tr.innerHTML = `
        <td>
          <strong style="${item.materna ? 'font-style: italic; font-weight: 700; color: #2d1d0f;' : 'font-weight: 600;'}">${item.nombre}</strong>
        </td>
        <td style="text-align: center;">
          <div style="display: inline-flex; align-items: center; gap: 6px;">
            <button class="btn-point btn-id-minus" data-idx="${idx}" ${item.grado <= minGrado ? 'disabled' : ''}>-</button>
            <strong style="font-size: 16px; min-width: 18px; text-align: center;">${item.grado}</strong>
            <button class="btn-point btn-id-plus" data-idx="${idx}" ${item.grado >= 5 || disponibles <= 0 ? 'disabled' : ''}>+</button>
          </div>
        </td>
        <td>
          <span class="small-text">${minGrado > 0 ? `Nativo (Mín: ${minGrado})` : 'Aprendido'}</span>
        </td>
        <td>
          <p class="small-text" style="margin: 0; color: #4a3928; line-height: 1.45;">${fluidezInfo.descripcion || ''}</p>
        </td>
        <td style="text-align: center;">
          ${minGrado === 0 ? `<button class="btn btn-sm btn-outline btn-id-del" data-idx="${idx}">✕</button>` : '<span class="small-text">—</span>'}
        </td>
      `;

      tbody.appendChild(tr);
    });

    tbody.querySelectorAll('.btn-id-plus').forEach(btn => {
      btn.addEventListener('click', e => {
        const idx = parseInt(e.target.dataset.idx, 10);
        if (state.idiomas[idx].grado < 5) {
          state.idiomas[idx].grado++;
          renderizarTablaIdiomas();
          recalcularTodo();
        }
      });
    });

    tbody.querySelectorAll('.btn-id-minus').forEach(btn => {
      btn.addEventListener('click', e => {
        const idx = parseInt(e.target.dataset.idx, 10);
        const min = state.idiomas[idx].min_grado || 0;
        if (state.idiomas[idx].grado > min) {
          state.idiomas[idx].grado--;
          renderizarTablaIdiomas();
          recalcularTodo();
        }
      });
    });

    tbody.querySelectorAll('.btn-id-del').forEach(btn => {
      btn.addEventListener('click', e => {
        const idx = parseInt(e.target.dataset.idx, 10);
        state.idiomas.splice(idx, 1);
        renderizarTablaIdiomas();
        recalcularTodo();
      });
    });

    actualizarIndicadoresIdiomas();
  }

  // =========================================================================
  // PASO 11: SORTILEGIOS (CGT-5 + CGT-4)
  // =========================================================================
  function initPaso7Sortilegios() {
    actualizarFormulaSortilegios();
    renderizarHistorialSortilegio();
    renderizarIntentosSortilegios();
    poblarListasSortilegiosCheckboxes();
  }

  function obtenerListasAccesiblesPersonaje() {
    const regla = REGLAS_MAGIA_PROFESION[state.profesion] || REGLAS_MAGIA_PROFESION["Guerrero"];
    const dominioActivo = state.dominio_magia || "Esencia";
    const res = [];

    // 1. Propias
    let propias = [];
    if (regla.listas_propias_prof === "Mago") {
      propias = ["Ley de la tierra", "Ley del hielo", "Ley de la luz", "Ley del fuego", "Puente sublime", "Ley del agua", "Cambios vitales", "Ley del viento"];
    } else if (regla.listas_propias_prof === "Animista") {
      propias = ["Dominio de las plantas", "Canalización directa", "Dominio de los animales", "Vías de los músculos y huesos", "Vías de la sangre", "Vías de los órganos", "Purificaciones", "Creaciones"];
    } else if (regla.listas_propias_prof === "Bardo") {
      propias = ["Canciones de control", "Conocimiento de los objetos", "Sabiduría", "Control del sonido"];
    } else if (regla.listas_propias_prof === "Montaraz") {
      propias = ["Dominio de las sendas", "Vías de movimiento", "Maneras de la naturaleza", "Vías de la naturaleza"];
    }

    propias.forEach(nombre => {
      res.push({
        nombre,
        tipo: `Propia de ${state.profesion}`,
        maxNivel: `Niv. 1-${regla.propias_max_nivel}`
      });
    });

    // 2. Abiertas
    const maxNivelAbiertas = regla.abiertas_max_nivel || 3;
    const abiertas = dominioActivo === "Esencia" ? [
      "Enaltecimiento físico", "Mano de la Esencia", "Ilusiones", "Vías de apertura",
      "Vías de los sortilegios", "Vías de la Esencia", "Dominio espiritual", "Percepciones de la Esencia"
    ] : [
      "Maestría en la detección", "Vías de la luz y del sonido", "Serenar espíritus", "Vías de la superficie",
      "Protecciones", "Defensa de sortilegios", "Movimiento de la naturaleza", "Conocimiento de la naturaleza"
    ];

    abiertas.forEach(nombre => {
      res.push({
        nombre,
        tipo: `Abierta de ${dominioActivo}`,
        maxNivel: `Hasta Niv. ${maxNivelAbiertas}`
      });
    });

    return { propias, abiertas, todas: res };
  }

  function sincronizarListasAprendidas() {
    const aprendidas = [];
    if (state.historial_sortilegio_extra && state.lista_sortilegio_historial) {
      if (!aprendidas.includes(state.lista_sortilegio_historial)) {
        aprendidas.push(state.lista_sortilegio_historial);
      }
    }
    (state.intentos_sortilegios || []).forEach(it => {
      if (it.prob >= 100) {
        it.exito = true;
        if (!aprendidas.includes(it.lista)) aprendidas.push(it.lista);
      } else if (it.exito === true) {
        if (!aprendidas.includes(it.lista)) aprendidas.push(it.lista);
      }
    });
    state.listas_sortilegios = aprendidas;
  }

  function actualizarFormulaSortilegios() {
    const probRaza = state.prob_sortilegios_raza || 0;
    const resSort = typeof calcularResumenPuntosCategoria === 'function'
      ? calcularResumenPuntosCategoria("sortilegios")
      : { totalDisponible: (state.puntos_desarrollo_profesion && state.puntos_desarrollo_profesion.sortilegios) || 0, base: 0, ganados: 0, enviados: 0 };
    const gradosProf = Math.max(0, resSort.totalDisponible);
    const probProf = gradosProf * 20;
    const probTotal = probRaza + probProf;
    state.sortilegio_prob_total = probTotal;

    // Limpiar intentos con listas que ya no sean accesibles si cambió profesión o dominio
    const { todas } = obtenerListasAccesiblesPersonaje();
    const nombresAccesibles = todas.map(t => t.nombre);
    if (state.intentos_sortilegios) {
      state.intentos_sortilegios = state.intentos_sortilegios.filter(it => nombresAccesibles.includes(it.lista));
    }

    const probAsignada = (state.intentos_sortilegios || []).reduce((acc, it) => acc + (it.prob || 0), 0);
    const probRestante = Math.max(0, probTotal - probAsignada);

    const elRaza = document.getElementById('sp-math-raza');
    const elProf = document.getElementById('sp-math-prof');
    const elTot = document.getElementById('sp-prob-total-disp');
    const elAsig = document.getElementById('sp-prob-asignada');
    const elRest = document.getElementById('sp-prob-restante');
    const badgeRest = document.getElementById('badge-sp-restante');
    const titleProf = document.getElementById('sp-prof-cat-title');

    if (elRaza) elRaza.textContent = `${probRaza}%`;
    if (elProf) {
      let profText = `${gradosProf} × 20% = ${probProf}%`;
      if (resSort.ganados > 0 || resSort.enviados > 0) {
        profText += ` (${resSort.base} base${resSort.ganados > 0 ? ` +${resSort.ganados} transf.` : ''}${resSort.enviados > 0 ? ` -${resSort.enviados} env.` : ''})`;
      }
      elProf.textContent = profText;
    }
    if (elTot) elTot.textContent = `${probTotal}%`;
    if (elAsig) elAsig.textContent = `${probAsignada}%`;
    if (elRest) elRest.textContent = `${probRestante}%`;

    const btnGoTrans = document.getElementById('btn-goto-transfers-from-spells');
    if (btnGoTrans && !btnGoTrans.dataset.bound) {
      btnGoTrans.dataset.bound = "1";
      btnGoTrans.addEventListener('click', () => {
        activarPaso(6);
        setTimeout(() => {
          const card = document.getElementById('pd-transfer-card');
          if (card) card.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      });
    }

    if (badgeRest) {
      if (probRestante > 0) {
        badgeRest.style.background = '#92e090';
        badgeRest.style.color = '#112e11';
      } else {
        badgeRest.style.background = '#e2e8f0';
        badgeRest.style.color = '#475569';
      }
    }

    if (titleProf) {
      titleProf.textContent = `${state.profesion} (${state.dominio_magia || 'Sin Dominio'})`;
    }

    sincronizarListasAprendidas();
    return { probTotal, probAsignada, probRestante };
  }

  function renderizarHistorialSortilegio() {
    const histCont = document.getElementById('sp-historial-section');
    if (!histCont) return;

    if (!state.historial_sortilegio_extra) {
      histCont.style.display = 'none';
      histCont.innerHTML = '';
      return;
    }

    histCont.style.display = 'block';
    const { todas } = obtenerListasAccesiblesPersonaje();
    if (!state.lista_sortilegio_historial && todas.length > 0) {
      state.lista_sortilegio_historial = todas[0].nombre;
    }

    histCont.innerHTML = `
      <div style="background: #fefce8; border: 1.5px solid #eab308; border-radius: 6px; padding: 12px 14px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
        <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;">
          <div>
            <span style="font-weight: 700; color: #854d0e; font-size: 13.5px;">✨ Capacidad Especial de Historial (71-75 — Eficacia con los sortilegios):</span>
            <p style="margin: 2px 0 0 0; font-size: 12.5px; color: #713f12;">Otorga 1 lista de sortilegios extra garantizada (100% directa, sin consumir tu reserva de probabilidad):</p>
          </div>
          <div>
            <select id="sel-spell-historial" style="padding: 6px 10px; font-weight: 600; font-size: 13px; border: 1.5px solid #ca8a04; border-radius: 4px; background: #fff;">
              ${todas.map(l => `<option value="${l.nombre}" ${state.lista_sortilegio_historial === l.nombre ? 'selected' : ''}>${l.nombre} (${l.tipo})</option>`).join('')}
            </select>
          </div>
        </div>
      </div>
    `;

    const sel = histCont.querySelector('#sel-spell-historial');
    if (sel) {
      sel.addEventListener('change', e => {
        state.lista_sortilegio_historial = e.target.value;
        sincronizarListasAprendidas();
        actualizarFormulaSortilegios();
        renderizarIntentosSortilegios();
        poblarListasSortilegiosCheckboxes();
        recalcularTodo();
      });
    }
  }

  function renderizarIntentosSortilegios() {
    const cont = document.getElementById('sp-attempts-container');
    const globalActions = document.getElementById('sp-global-actions');
    if (!cont) return;

    const { probTotal, probAsignada, probRestante } = actualizarFormulaSortilegios();
    cont.innerHTML = '';
    if (globalActions) globalActions.innerHTML = '';

    if (!state.intentos_sortilegios) state.intentos_sortilegios = [];

    // Botón global de tirar todas las pendientes si hay más de 1
    const pendientes = state.intentos_sortilegios.filter(it => it.prob < 100 && it.tirada === null);
    if (pendientes.length > 1 && globalActions) {
      globalActions.innerHTML = `
        <button id="btn-roll-all-spells" class="btn btn-sm btn-accent">${ICON_DICE_SVG} Tirar todas las pendientes (${pendientes.length})</button>
      `;
      const btnAll = document.getElementById('btn-roll-all-spells');
      if (btnAll) {
        btnAll.addEventListener('click', () => {
          pendientes.forEach(it => {
            const d = rollD100();
            it.tirada = d;
            it.exito = d <= it.prob;
          });
          sincronizarListasAprendidas();
          actualizarFormulaSortilegios();
          renderizarIntentosSortilegios();
          poblarListasSortilegiosCheckboxes();
          recalcularTodo();
        });
      }
    }

    if (state.intentos_sortilegios.length === 0) {
      cont.innerHTML = `
        <div class="empty-attempts-box" style="text-align: center; padding: 22px 16px; border: 1.5px dashed #d5c8b5; border-radius: 8px; background: rgba(255,255,255,0.45); color: #786650;">
          <div style="font-size: 15px; font-weight: 700; margin-bottom: 4px;">📖 Ninguna lista seleccionada para estudiar todavía</div>
          <span style="font-size: 13px; opacity: 0.9;">Haz clic en <strong>"+ Estudiar lista"</strong> en el catálogo inferior para seleccionar las listas que intentará aprender tu personaje y asignarles probabilidad.</span>
        </div>
      `;
      return;
    }

    const { todas } = obtenerListasAccesiblesPersonaje();

    state.intentos_sortilegios.forEach((it, idx) => {
      const card = document.createElement('div');
      const es100 = it.prob >= 100;
      const aprendida = es100 || it.exito === true;
      const fallida = !es100 && it.exito === false;
      card.className = `spell-attempt-card ${aprendida ? 'learned' : (fallida ? 'failed' : '')}`;

      const meta = todas.find(t => t.nombre === it.lista) || { tipo: 'Lista accesible', maxNivel: '' };

      let resolucionHtml = '';
      if (es100) {
        resolucionHtml = `
          <div class="spell-badge-auto">
            ✓ 100% Asegurada (Éxito automático)
          </div>
        `;
      } else if (it.tirada === null) {
        resolucionHtml = `
          <div class="spell-resolution-box">
            <button class="btn btn-sm btn-accent btn-roll-attempt" data-idx="${idx}">
              ${ICON_DICE_SVG} Tirar 1d100 (≤ ${it.prob}%)
            </button>
            <span class="small-text" style="color: #6b5a45;">Pendiente de tirada</span>
          </div>
        `;
      } else if (it.exito === true) {
        resolucionHtml = `
          <div class="spell-resolution-box">
            <div class="spell-badge-success">
              🎲 Tirada: <strong>${it.tirada}</strong> ≤ ${it.prob}% ➔ ¡Éxito! Aprendida
            </div>
            <button class="btn btn-sm btn-secondary btn-reroll-attempt" data-idx="${idx}" title="Repetir tirada de prueba">
              🔄 Repetir
            </button>
          </div>
        `;
      } else {
        resolucionHtml = `
          <div class="spell-resolution-box">
            <div class="spell-badge-failure">
              <strong>🎲 Tirada: ${it.tirada} > ${it.prob}% ➔ No aprendida</strong>
              <span>Puntos/probabilidad (${it.prob}%) conservados para el siguiente nivel</span>
            </div>
            <button class="btn btn-sm btn-secondary btn-reroll-attempt" data-idx="${idx}" title="Repetir tirada de prueba">
              🔄 Repetir
            </button>
          </div>
        `;
      }

      card.innerHTML = `
        <div class="spell-attempt-header">
          <div class="spell-attempt-title">
            <span>${aprendida ? '⭐' : (fallida ? '❌' : '📜')} ${it.lista}</span>
            <span class="spell-level-badge" style="font-size: 11px;">${meta.tipo} ${meta.maxNivel ? '• ' + meta.maxNivel : ''}</span>
          </div>
          <div>
            <button class="btn btn-sm btn-outline btn-remove-attempt" data-idx="${idx}" title="Quitar lista y liberar probabilidad">✕ Quitar</button>
          </div>
        </div>
        <div class="spell-attempt-body">
          <div class="spell-prob-control-group">
            <label class="small-text" style="font-weight: 600; color: #4a3828;">Probabilidad asignada:</label>
            <div class="spell-prob-inputs">
              <button class="btn btn-sm btn-secondary btn-step-prob" data-idx="${idx}" data-delta="-20" title="-20%">-20%</button>
              <button class="btn btn-sm btn-secondary btn-step-prob" data-idx="${idx}" data-delta="-10" title="-10%">-10%</button>
              <input type="number" min="1" max="100" class="spell-prob-val-input" value="${it.prob}" data-idx="${idx}">
              <span style="font-weight: bold; color: #4a3828;">%</span>
              <button class="btn btn-sm btn-secondary btn-step-prob" data-idx="${idx}" data-delta="10" title="+10%">+10%</button>
              <button class="btn btn-sm btn-secondary btn-step-prob" data-idx="${idx}" data-delta="20" title="+20%">+20%</button>
            </div>
            <div style="display: flex; gap: 4px; flex-wrap: wrap; margin-top: 4px;">
              <span class="small-text" style="font-size: 10.5px; opacity: 0.8; align-self: center;">Preajustes:</span>
              <button class="btn-prob-preset" data-idx="${idx}" data-val="100">100%</button>
              <button class="btn-prob-preset" data-idx="${idx}" data-val="80">80%</button>
              <button class="btn-prob-preset" data-idx="${idx}" data-val="60">60%</button>
              <button class="btn-prob-preset" data-idx="${idx}" data-val="50">50%</button>
              <button class="btn-prob-preset" data-idx="${idx}" data-val="40">40%</button>
              <button class="btn-prob-preset" data-idx="${idx}" data-val="20">20%</button>
              <button class="btn-prob-preset" data-idx="${idx}" data-val="max">Máx. posible</button>
            </div>
          </div>
          <div>
            ${resolucionHtml}
          </div>
        </div>
      `;

      cont.appendChild(card);
    });

    // Event listeners para controles en tarjetas
    cont.querySelectorAll('.btn-remove-attempt').forEach(btn => {
      btn.addEventListener('click', e => {
        const idx = parseInt(e.currentTarget.dataset.idx, 10);
        state.intentos_sortilegios.splice(idx, 1);
        sincronizarListasAprendidas();
        actualizarFormulaSortilegios();
        renderizarIntentosSortilegios();
        poblarListasSortilegiosCheckboxes();
        recalcularTodo();
      });
    });

    function actualizarProbIntento(idx, nuevoVal) {
      const it = state.intentos_sortilegios[idx];
      if (!it) return;
      const { probTotal } = actualizarFormulaSortilegios();
      const otros = state.intentos_sortilegios.filter((_, i) => i !== idx).reduce((sum, x) => sum + (x.prob || 0), 0);
      const maxPermitido = Math.max(1, Math.min(100, probTotal - otros));
      const valFinal = Math.max(1, Math.min(maxPermitido, nuevoVal));

      if (valFinal !== it.prob) {
        it.prob = valFinal;
        it.tirada = null;
        it.exito = null;
        sincronizarListasAprendidas();
        actualizarFormulaSortilegios();
        renderizarIntentosSortilegios();
        poblarListasSortilegiosCheckboxes();
        recalcularTodo();
      }
    }

    cont.querySelectorAll('.spell-prob-val-input').forEach(inp => {
      inp.addEventListener('change', e => {
        const idx = parseInt(e.target.dataset.idx, 10);
        const val = parseInt(e.target.value, 10) || 20;
        actualizarProbIntento(idx, val);
      });
    });

    cont.querySelectorAll('.btn-step-prob').forEach(btn => {
      btn.addEventListener('click', e => {
        const idx = parseInt(e.currentTarget.dataset.idx, 10);
        const delta = parseInt(e.currentTarget.dataset.delta, 10);
        const it = state.intentos_sortilegios[idx];
        if (it) {
          actualizarProbIntento(idx, it.prob + delta);
        }
      });
    });

    cont.querySelectorAll('.btn-prob-preset').forEach(btn => {
      btn.addEventListener('click', e => {
        const idx = parseInt(e.currentTarget.dataset.idx, 10);
        const valStr = e.currentTarget.dataset.val;
        if (valStr === 'max') {
          const { probTotal } = actualizarFormulaSortilegios();
          const otros = state.intentos_sortilegios.filter((_, i) => i !== idx).reduce((sum, x) => sum + (x.prob || 0), 0);
          const maxPermitido = Math.max(1, Math.min(100, probTotal - otros));
          actualizarProbIntento(idx, maxPermitido);
        } else {
          actualizarProbIntento(idx, parseInt(valStr, 10));
        }
      });
    });

    cont.querySelectorAll('.btn-roll-attempt, .btn-reroll-attempt').forEach(btn => {
      btn.addEventListener('click', e => {
        const idx = parseInt(e.currentTarget.dataset.idx, 10);
        const it = state.intentos_sortilegios[idx];
        if (it) {
          const d = rollD100();
          it.tirada = d;
          it.exito = d <= it.prob;
          sincronizarListasAprendidas();
          actualizarFormulaSortilegios();
          renderizarIntentosSortilegios();
          poblarListasSortilegiosCheckboxes();
          recalcularTodo();
        }
      });
    });
  }

  function poblarListasSortilegiosCheckboxes() {
    const cont = document.getElementById('spells-interactive-grid');
    if (!cont) return;
    cont.innerHTML = '';

    const regla = REGLAS_MAGIA_PROFESION[state.profesion] || REGLAS_MAGIA_PROFESION["Guerrero"];
    const dominioActivo = state.dominio_magia || "Esencia";
    const { probRestante } = actualizarFormulaSortilegios();

    // Helper para crear tarjeta de catálogo de sortilegio
    function crearItemCatalogo(nombre, badgeTexto, accesible = true) {
      const card = document.createElement('div');
      const intento = (state.intentos_sortilegios || []).find(it => it.lista === nombre);
      const esHistorial = state.historial_sortilegio_extra && state.lista_sortilegio_historial === nombre;
      const aprendida = esHistorial || (intento && (intento.prob >= 100 || intento.exito === true));
      const fallida = intento && intento.exito === false && intento.prob < 100;
      const enEstudio = intento && intento.tirada === null && intento.prob < 100;

      let cls = 'spell-card-catalog-item';
      if (aprendida) cls += ' is-learned';
      else if (fallida) cls += ' is-failed';
      else if (enEstudio) cls += ' in-attempt';
      if (!accesible) cls += ' disabled';
      card.className = cls;

      let estadoHtml = '';
      if (!accesible) {
        estadoHtml = `
          <div class="spell-cat-status">
            <span class="badge-tag" style="background:#fee2e2; color:#991b1b; font-weight:600; width: 100%;">No accesible</span>
          </div>
        `;
      } else if (esHistorial) {
        estadoHtml = `
          <div class="spell-cat-status">
            <span class="badge-tag" style="background:#fef3c7; color:#854d0e; font-weight:bold; width: 100%;">✨ Historial (100%)</span>
          </div>
        `;
      } else if (aprendida) {
        estadoHtml = `
          <div class="spell-cat-status">
            <span class="badge-tag" style="background:#dcfce7; color:#15803d; font-weight:bold;">✓ Aprendida (${intento ? intento.prob + '%' : '100%'})</span>
            ${intento ? `<button class="btn btn-sm btn-outline btn-cat-quitar" data-lista="${nombre}" title="Quitar lista">✕</button>` : ''}
          </div>
        `;
      } else if (enEstudio) {
        estadoHtml = `
          <div class="spell-cat-status">
            <span class="badge-tag" style="background:#fef3c7; color:#92400e; font-weight:bold;">⏳ En estudio (${intento.prob}%)</span>
            <button class="btn btn-sm btn-outline btn-cat-quitar" data-lista="${nombre}" title="Quitar lista">✕</button>
          </div>
        `;
      } else if (fallida) {
        estadoHtml = `
          <div class="spell-cat-status">
            <span class="badge-tag" style="background:#fee2e2; color:#991b1b; font-weight:bold;">❌ Fallo (${intento.prob}%)</span>
            <button class="btn btn-sm btn-outline btn-cat-quitar" data-lista="${nombre}" title="Quitar lista">✕</button>
          </div>
        `;
      } else {
        const puedeAnadir = probRestante > 0;
        estadoHtml = `
          <button class="btn btn-sm ${puedeAnadir ? 'btn-secondary' : 'btn-outline'} btn-cat-add" data-lista="${nombre}" ${puedeAnadir ? '' : 'disabled'} title="${puedeAnadir ? 'Añadir esta lista a tus intentos de estudio' : 'No queda probabilidad libre disponible'}">
            + Estudiar lista
          </button>
        `;
      }

      card.innerHTML = `
        <div class="spell-cat-header">
          <strong class="spell-cat-name">${nombre}</strong>
          <span class="spell-level-badge">${badgeTexto}</span>
        </div>
        <div class="spell-cat-action">
          ${estadoHtml}
        </div>
      `;

      return card;
    }

    // Banner informativo superior
    const bannerInfo = document.createElement('div');
    bannerInfo.style.cssText = "margin-bottom: 12px; padding: 10px 14px; background: rgba(198, 156, 58, 0.12); border-left: 3px solid var(--c-gold); border-radius: 0 4px 4px 0; font-size: 13.5px; line-height: 1.45;";
    bannerInfo.innerHTML = `
      <strong>Acceso a Sortilegios para ${state.profesion} (${dominioActivo}):</strong><br>
      ${regla.resumen_listas}.
    `;
    cont.appendChild(bannerInfo);

    // 1. Listas Propias de la Profesión
    if (regla.listas_propias_prof) {
      let listasPropias = [];
      if (regla.listas_propias_prof === "Mago") {
        listasPropias = ["Ley de la tierra", "Ley del hielo", "Ley de la luz", "Ley del fuego", "Puente sublime", "Ley del agua", "Cambios vitales", "Ley del viento"];
      } else if (regla.listas_propias_prof === "Animista") {
        listasPropias = ["Dominio de las plantas", "Canalización directa", "Dominio de los animales", "Vías de los músculos y huesos", "Vías de la sangre", "Vías de los órganos", "Purificaciones", "Creaciones"];
      } else if (regla.listas_propias_prof === "Bardo") {
        listasPropias = ["Canciones de control", "Conocimiento de los objetos", "Sabiduría", "Control del sonido"];
      } else if (regla.listas_propias_prof === "Montaraz") {
        listasPropias = ["Dominio de las sendas", "Vías de movimiento", "Maneras de la naturaleza", "Vías de la naturaleza"];
      }

      const groupBox = document.createElement('div');
      groupBox.className = 'spell-group-box';
      groupBox.innerHTML = `
        <div class="spell-group-header">
          <span>⭐ Listas Propias de ${state.profesion}</span>
          <span class="spell-level-badge" style="background:#fef3c7; color:#92400e; font-weight:bold;">Niv. 1 al ${regla.propias_max_nivel}</span>
        </div>
        <div class="spell-lists-grid"></div>
      `;
      const grid = groupBox.querySelector('.spell-lists-grid');
      listasPropias.forEach(nombre => {
        grid.appendChild(crearItemCatalogo(nombre, `Niv. 1-${regla.propias_max_nivel}`, true));
      });
      cont.appendChild(groupBox);
    }

    // 2. Listas Abiertas de su Dominio
    const maxNivelAbiertas = regla.abiertas_max_nivel;
    const listasAbiertas = dominioActivo === "Esencia" ? [
      "Enaltecimiento físico", "Mano de la Esencia", "Ilusiones", "Vías de apertura",
      "Vías de los sortilegios", "Vías de la Esencia", "Dominio espiritual", "Percepciones de la Esencia"
    ] : [
      "Maestría en la detección", "Vías de la luz y del sonido", "Serenar espíritus", "Vías de la superficie",
      "Protecciones", "Defensa de sortilegios", "Movimiento de la naturaleza", "Conocimiento de la naturaleza"
    ];

    const groupBoxAbiertas = document.createElement('div');
    groupBoxAbiertas.className = 'spell-group-box';
    groupBoxAbiertas.innerHTML = `
      <div class="spell-group-header">
        <span>✨ Listas Abiertas de ${dominioActivo}</span>
        <span class="spell-level-badge" style="background:#dbeafe; color:#1e40af; font-weight:bold;">Hasta Niv. ${maxNivelAbiertas}</span>
      </div>
      <div class="spell-lists-grid"></div>
    `;
    const gridAbiertas = groupBoxAbiertas.querySelector('.spell-lists-grid');
    listasAbiertas.forEach(nombre => {
      gridAbiertas.appendChild(crearItemCatalogo(nombre, `Hasta Niv. ${maxNivelAbiertas}`, true));
    });
    cont.appendChild(groupBoxAbiertas);

    // 3. Acordeón / Bloque de otras listas de MERP
    const listasOtras = (REGLAS_MERP.listasSortilegios || []).filter(nombre => {
      return !cont.querySelector(`[data-lista="${nombre}"]`);
    });

    if (listasOtras.length > 0) {
      const details = document.createElement('details');
      details.className = 'spell-group-box';
      details.style.opacity = '0.75';
      details.innerHTML = `
        <summary style="cursor:pointer; font-weight:600; font-size:13.5px; color:#6b5a45;">
          🔒 Ver otras listas de MERP no accesibles para ${state.profesion} (${listasOtras.length} listas)
        </summary>
        <div class="spell-lists-grid" style="margin-top: 10px;"></div>
      `;
      const gridOtras = details.querySelector('.spell-lists-grid');
      listasOtras.forEach(nombre => {
        gridOtras.appendChild(crearItemCatalogo(nombre, "No accesible", false));
      });
      cont.appendChild(details);
    }

    // Event listeners en el catálogo
    cont.querySelectorAll('.btn-cat-add').forEach(btn => {
      btn.addEventListener('click', e => {
        const nombre = e.currentTarget.dataset.lista;
        if (!state.intentos_sortilegios) state.intentos_sortilegios = [];
        const { probRestante } = actualizarFormulaSortilegios();
        if (probRestante <= 0) {
          alert('No queda probabilidad disponible. Reduce o elimina otra lista para asignar a esta.');
          return;
        }
        const asig = Math.min(100, probRestante);
        state.intentos_sortilegios.push({
          lista: nombre,
          prob: asig,
          tirada: null,
          exito: null
        });
        sincronizarListasAprendidas();
        actualizarFormulaSortilegios();
        renderizarIntentosSortilegios();
        poblarListasSortilegiosCheckboxes();
        recalcularTodo();
      });
    });

    cont.querySelectorAll('.btn-cat-quitar').forEach(btn => {
      btn.addEventListener('click', e => {
        const nombre = e.currentTarget.dataset.lista;
        state.intentos_sortilegios = (state.intentos_sortilegios || []).filter(it => it.lista !== nombre);
        sincronizarListasAprendidas();
        actualizarFormulaSortilegios();
        renderizarIntentosSortilegios();
        poblarListasSortilegiosCheckboxes();
        recalcularTodo();
      });
    });
  }

  // =========================================================================
  // PASO 12: ASIGNACIÓN FINAL DE PUNTOS DE DESARROLLO (CGT-4 Y BT-4)
  // Sección 3.6: Desarrollo de Habilidades en el Aprendizaje (Pág. 35)
  // =========================================================================
  const METADATA_CATEGORIAS_PD = {
    mm: { key: "mm", nombre: "Movimiento y Maniobra", abr: "M&M" },
    armas: { key: "armas", nombre: "Habilidades con Armas", abr: "Armas" },
    generales: { key: "generales", nombre: "Habilidades Generales", abr: "Generales" },
    subterfugio: { key: "subterfugio", nombre: "Habilidades de Subterfugio", abr: "Subterfugio" },
    magicas: { key: "magicas", nombre: "Habilidades Mágicas", abr: "Mágicas" },
    df: { key: "df", nombre: "Desarrollo Físico", abr: "D. Físico" },
    idiomas: { key: "idiomas", nombre: "Idiomas", abr: "Idiomas" },
    sortilegios: { key: "sortilegios", nombre: "Listas de Sortilegios", abr: "Sortilegios" },
    percepcion: { key: "percepcion", nombre: "Percepción", abr: "Percepción" }
  };

  const LIMITES_RANGOS_MAXIMOS = {
    sin_armadura: 2,
    cuero: 3,
    cuero_endurecido: 5,
    cota_de_malla: 7,
    coraza: 9
  };

  function esHabilidadMM(habId) {
    return ["sin_armadura", "cuero", "cuero_endurecido", "cota_de_malla", "coraza"].includes(habId);
  }

  function costePuntosParaGrados(habId, gDes) {
    if (gDes <= 0) return 0;
    if (esHabilidadMM(habId)) {
      return gDes; // 1 punto por cada grado en MM
    }
    // Habilidades estándar: 1 grado = 1 pt; 2 grados = 3 pts (1 + 2)
    if (gDes === 1) return 1;
    if (gDes === 2) return 3;
    return 3;
  }

  function obtenerRatioTransferencia(catDest) {
    if (catDest === "percepcion") return 1;
    const baseProf = (state.puntos_desarrollo_profesion && state.puntos_desarrollo_profesion[catDest]) || 0;
    return baseProf === 0 ? 4 : 2;
  }

  function calcularResumenPuntosCategoria(catKey) {
    const base = (catKey === "percepcion") ? 0 : ((state.puntos_desarrollo_profesion && state.puntos_desarrollo_profesion[catKey]) || 0);
    const trans = state.transferencias_desarrollo || [];

    const enviados = trans.filter(t => t.origen === catKey).reduce((acc, t) => acc + (t.puntos || 0), 0);
    const recibidosBrutos = trans.filter(t => t.destino === catKey).reduce((acc, t) => acc + (t.puntos || 0), 0);

    const ratio = obtenerRatioTransferencia(catKey);
    const ganados = Math.floor(recibidosBrutos / ratio);
    const fraccion = recibidosBrutos % ratio;

    const totalDisponible = Math.max(0, base - enviados + ganados);

    let gastadosDirectos = 0;
    if (catKey === "mm") {
      ["sin_armadura", "cuero", "cuero_endurecido", "cota_de_malla", "coraza"].forEach(hId => {
        gastadosDirectos += costePuntosParaGrados(hId, state.grados_desarrollo[hId] || 0);
      });
    } else if (catKey === "armas") {
      ["de_filo", "contundentes", "a_dos_manos", "arrojadizas", "proyectiles", "armas_de_asta"].forEach(hId => {
        gastadosDirectos += costePuntosParaGrados(hId, state.grados_desarrollo[hId] || 0);
      });
    } else if (catKey === "generales") {
      ["trepar", "montar", "nadar", "rastrear"].forEach(hId => {
        gastadosDirectos += costePuntosParaGrados(hId, state.grados_desarrollo[hId] || 0);
      });
    } else if (catKey === "subterfugio") {
      ["emboscar", "acechar_esconderse", "abrir_cerraduras", "desactivar_trampas"].forEach(hId => {
        gastadosDirectos += costePuntosParaGrados(hId, state.grados_desarrollo[hId] || 0);
      });
    } else if (catKey === "magicas") {
      ["leer_runas", "usar_objetos", "sortilegios_dirigidos"].forEach(hId => {
        gastadosDirectos += costePuntosParaGrados(hId, state.grados_desarrollo[hId] || 0);
      });
    } else if (catKey === "df") {
      gastadosDirectos = costePuntosParaGrados("desarrollo_fisico", state.grados_desarrollo["desarrollo_fisico"] || 0);
    } else if (catKey === "percepcion") {
      gastadosDirectos = costePuntosParaGrados("percepcion", state.grados_desarrollo["percepcion"] || 0);
    } else if (catKey === "idiomas") {
      const baseIdiomas = (state.grados_idiomas_adolescencia || 0) + (state.historial_puntos_idiomas || 0);
      const totalGastados = calcularPuntosIdiomasGastados();
      gastadosDirectos = Math.max(0, totalGastados - baseIdiomas);
    } else if (catKey === "sortilegios") {
      const probAsignada = (state.intentos_sortilegios || []).reduce((acc, it) => acc + (it.prob || 0), 0);
      const probRaza = state.prob_sortilegios_raza || 0;
      const probProfGastada = Math.max(0, probAsignada - probRaza);
      gastadosDirectos = Math.ceil(probProfGastada / 20);
    }

    const stackSec = (state.puntos_desarrollo_gastados && state.puntos_desarrollo_gastados.secundarias_stack) || [];
    const gastadosSecundarias = stackSec.filter(e => e.cat === catKey).length;

    const gastadosTotal = gastadosDirectos + gastadosSecundarias;
    const libres = Math.max(0, totalDisponible - gastadosTotal);

    return {
      catKey,
      base,
      enviados,
      recibidosBrutos,
      ratio,
      ganados,
      fraccion,
      totalDisponible,
      gastadosDirectos,
      gastadosSecundarias,
      gastadosTotal,
      libres
    };
  }

  function initPaso8Desarrollo() {
    renderizarHabilidadesInteractivas();
    setupTransferListenersOnce();
  }

  function obtenerLimiteRango(itemOrId) {
    if (!itemOrId) return undefined;
    if (typeof itemOrId === 'object') {
      if (itemOrId.rangoMaximo !== undefined) return itemOrId.rangoMaximo;
      if (itemOrId.id && LIMITES_RANGOS_MAXIMOS[itemOrId.id] !== undefined) return LIMITES_RANGOS_MAXIMOS[itemOrId.id];
      return undefined;
    }
    return LIMITES_RANGOS_MAXIMOS[itemOrId];
  }

  function obtenerNombreHabilidad(id) {
    for (const cat of (REGLAS_MERP.habilidadesRS1 || [])) {
      const it = (cat.items || []).find(x => x.id === id);
      if (it) return it.nombre;
    }
    return formatearNombreHab(id);
  }

  function renderizarHabilidadesInteractivas() {
    const cont = document.getElementById('skills-interactive-container');
    if (!cont) return;
    cont.innerHTML = '';
    const categorias = REGLAS_MERP.habilidadesRS1 || [];

    const badgeProf = document.getElementById('pd-profesion-badge');
    if (badgeProf) badgeProf.textContent = state.profesion;

    actualizarIndicadoresDesarrollo();
    renderizarPanelTransferencias();

    categorias.forEach(cat => {
      const card = document.createElement('div');
      card.className = 'pd-category-card';

      const catKey = mapearCategoriaKey(cat.categoria);
      const resCat = calcularResumenPuntosCategoria(catKey);

      let headerPointsHtml = `<span id="pd-header-pts-${catKey}" class="pd-points-left">Puntos libres: <strong>${resCat.libres}</strong> / ${resCat.totalDisponible}`;
      if (resCat.enviados > 0 || resCat.ganados > 0) {
        headerPointsHtml += ` <small style="font-weight: normal; color: #64748b;">(${resCat.base} base${resCat.ganados > 0 ? ` +${resCat.ganados} transf.` : ''}${resCat.enviados > 0 ? ` -${resCat.enviados} env.` : ''})</small>`;
      }
      headerPointsHtml += `</span>`;

      card.innerHTML = `
        <div class="pd-category-header">
          <span>${cat.categoria}</span>
          ${headerPointsHtml}
        </div>
        <table class="manual-table">
          <thead>
            <tr>
              <th>Habilidad</th>
              <th style="width: 85px; text-align: center;" title="Bono total de la característica asociada (Normal + Raza + Historial)">Bono Carac.</th>
              <th style="width: 120px; text-align: center;" title="Grados de la habilidad (la adolescencia establece el mínimo inicial; se aumentan con puntos de desarrollo)">Grados</th>
              <th style="width: 65px; text-align: center;" title="Grados adicionales por opciones de historial">Historial</th>
              <th style="width: 85px; text-align: center;" title="Total de grados acumulados (Grados + Historial)">Total Grados</th>
              <th style="width: 75px; text-align: center;" title="Bono por grados según la tabla BT-4 (+5 por grado hasta 10, luego +2 por grado)">Bono Grado</th>
              <th style="width: 75px; text-align: center;" title="Penalización fija por armadura o especial 1 (reflejado en ESP. 1 de RS-1)">Penal. / Esp.</th>
              <th style="width: 75px; text-align: center;" title="Bonificación por nivel de profesión según tabla BT-6 y equipo (reflejado en ESP. 2 de RS-1)">Bono Prof.</th>
              <th style="width: 80px; text-align: center;" title="Bono final total = Bono Carac. + Bono Grado + Penal./Esp. + Bono Prof.">Bono Total</th>
            </tr>
          </thead>
          <tbody id="tbody-cat-${catKey}"></tbody>
        </table>
      `;

      cont.appendChild(card);
      const tbody = card.querySelector(`#tbody-cat-${catKey}`);

      cat.items.forEach(item => {
        const tr = document.createElement('tr');
        const gAdol = state.grados_adolescencia[item.id] || 0;
        const gDes = state.grados_desarrollo[item.id] || 0;
        const gHist = state.historial_grados_primaria[item.id] || 0;
        const gTot = gAdol + gDes + gHist;
        const gradosHabilidad = gAdol + gDes;

        const maxRango = obtenerLimiteRango(item);
        const alcanzaMax = maxRango !== undefined && gTot >= maxRango;

        const caracKey = item.carac;
        const stat = caracKey ? state.caracteristicas[caracKey] : null;
        const bonoCarac = stat ? (stat.bono_total || 0) : 0;
        const caracObj = CARACS_KEYS.find(k => k.key === caracKey);
        const caracLabel = caracObj ? caracObj.label : (caracKey || '');
        const abr = item.abr;
        const tieneCarac = abr && abr !== '-';
        const baseVal = stat ? (stat.tirada_base !== undefined ? stat.tirada_base : stat.valor) : 50;
        const incH = stat ? (stat.inc_historial || 0) : 0;

        let caracCellHtml = '';
        if (tieneCarac && stat) {
          caracCellHtml = `
            <div class="carac-badge-interactive" id="disp-carac-badge-${item.id}" tabindex="0" role="button" aria-label="${caracLabel}: ${bonoCarac >= 0 ? '+' : ''}${bonoCarac} ${abr}" title="Pasa el ratón para ver el valor y desglose de ${caracLabel}">
              <span class="carac-badge-text"><strong>${bonoCarac >= 0 ? '+' : ''}${bonoCarac}</strong> <small>${abr}</small></span>
              <div class="carac-popover">
                <div class="popover-title"><strong>${caracLabel} (${abr})</strong>: Valor <strong>${stat.valor}</strong></div>
                <div class="popover-line">• Tirada base: ${baseVal}${incH > 0 ? ` (+${incH} Historial)` : ''}</div>
                <div class="popover-line">• Bono Normal (BT-1): ${stat.bono_normal >= 0 ? '+' : ''}${stat.bono_normal}</div>
                <div class="popover-line">• Mod. Raza (BT-3): ${stat.mod_raza >= 0 ? '+' : ''}${stat.mod_raza}</div>
                <div class="popover-footer">➔ Bono Total Característica: <strong>${bonoCarac >= 0 ? '+' : ''}${bonoCarac}</strong></div>
              </div>
            </div>
          `;
        } else {
          caracCellHtml = `<span class="small-text" style="color: #9ca3af;">—</span>`;
        }

        let totalGradosHtml = `<strong id="disp-gtot-${item.id}">${item.admiteGrados ? gTot : 'xx'}</strong>`;
        if (item.admiteGrados && maxRango !== undefined) {
          totalGradosHtml = `<strong id="disp-gtot-${item.id}" ${alcanzaMax ? 'style="color: #b91c1c;"' : ''}>${gTot} / ${maxRango}</strong>`;
        }

        const isMM = esHabilidadMM(item.id);
        const btnCat = item.id === 'percepcion' ? 'percepcion' : (item.id === 'desarrollo_fisico' ? 'df' : catKey);
        let disablePlus = false;
        let titlePlus = '';
        let nextCost = 1;

        if (isMM) {
          if (alcanzaMax) {
            disablePlus = true;
            titlePlus = `Límite máximo de ${maxRango} rangos alcanzado para esta armadura`;
          } else {
            const resMM = calcularResumenPuntosCategoria("mm");
            if (resMM.libres < 1) {
              disablePlus = true;
              titlePlus = "No quedan puntos libres en Movimiento y Maniobra (0 disponibles). Puedes transferir puntos hacia MM.";
            } else {
              titlePlus = "Añadir grado en Movimiento y Maniobra (cuesta 1 punto de desarrollo; sin límite de 2 grados según Sec. 3.6)";
            }
          }
        } else {
          if (gDes >= 2) {
            disablePlus = true;
            titlePlus = "Máximo de 2 grados alcanzado durante el aprendizaje (Sección 3.6, Pág. 35)";
          } else if (alcanzaMax) {
            disablePlus = true;
            titlePlus = `Límite máximo de ${maxRango} rangos alcanzado`;
          } else {
            nextCost = (gDes === 0 ? 1 : 2);
            if (item.id === "percepcion") {
              const resPerc = calcularResumenPuntosCategoria("percepcion");
              if (resPerc.libres < nextCost) {
                const origenCats = ["idiomas", "generales", "subterfugio", "mm", "armas", "magicas"];
                const tieneOrigen = origenCats.some(c => calcularResumenPuntosCategoria(c).libres >= nextCost);
                if (!tieneOrigen) {
                  disablePlus = true;
                  titlePlus = `Se necesitan ${nextCost} punto(s) para Percepción (este grado cuesta ${nextCost} pt(s) según Sec. 3.6). No quedan puntos libres para transferir.`;
                } else {
                  titlePlus = `Añadir grado a Percepción (cuesta ${nextCost} punto(s) según Sec. 3.6)`;
                }
              } else {
                titlePlus = `Añadir grado a Percepción (cuesta ${nextCost} punto(s) según Sec. 3.6)`;
              }
            } else {
              const targetCat = item.id === "desarrollo_fisico" ? "df" : catKey;
              const resTarget = calcularResumenPuntosCategoria(targetCat);
              if (resTarget.libres < nextCost) {
                disablePlus = true;
                titlePlus = `Se necesitan ${nextCost} punto(s) libres en ${targetCat.toUpperCase()} (disponibles: ${resTarget.libres}). El 2º grado cuesta 2 pts adicionales (total 3 pts según Sec. 3.6). Puedes transferir puntos.`;
              } else {
                titlePlus = `Añadir ${gDes === 0 ? '1er grado (cuesta 1 pt)' : '2º grado (cuesta 2 pts adicionales; total 3 pts según Sec. 3.6)'}`;
              }
            }
          }
        }

        const costeActual = costePuntosParaGrados(item.id, gDes);
        let desgloseGradosHtml = '';
        if (gDes > 0) {
          desgloseGradosHtml = `<small style="display: block; font-size: 10px; color: #15803d; font-weight: 600; margin-top: 1px;">+${gDes} des. (${costeActual} pt${costeActual > 1 ? 's' : ''})</small>`;
        }
        if (gAdol > 0) {
          desgloseGradosHtml += `<small style="display: block; font-size: 10px; color: #785834; margin-top: 1px;">(mín. ${gAdol} adol.)</small>`;
        }

        const gradosCellHtml = item.admiteGrados ? `
          <div style="display: inline-flex; align-items: center; justify-content: center; gap: 4px;">
            <button class="btn-point btn-des-minus" data-id="${item.id}" data-cat="${btnCat}" ${gDes <= 0 ? `disabled title="Mínimo de adolescencia: ${gAdol} (no se puede bajar)"` : ''}>-</button>
            <strong id="disp-grados-${item.id}" style="min-width: 22px; text-align: center;">${gradosHabilidad}</strong>
            <button class="btn-point btn-des-plus" data-id="${item.id}" data-cat="${btnCat}" ${disablePlus ? 'disabled' : ''} title="${titlePlus}">+</button>
          </div>
          ${desgloseGradosHtml}
        ` : '<span class="small-text" style="color: #9ca3af;">xx</span>';

        let itemTitleHtml = `<strong>${item.nombre}</strong>${maxRango !== undefined ? ` <small style="color: #6b7280; font-weight: normal;">(máx ${maxRango})</small>` : ''}`;
        if (item.id === "percepcion") {
          itemTitleHtml += ` <small style="display: block; font-size: 10px; color: #1e40af;">(Ratio 1:1 desde cualquier categoría; máx +2 grados)</small>`;
        } else if (isMM) {
          itemTitleHtml += ` <small style="display: block; font-size: 10px; color: #785834;">(Excepción Sec. 3.6: 1 pt = 1 grado; sin tope de 2 grados)</small>`;
        } else if (item.id === "desarrollo_fisico") {
          itemTitleHtml += ` <small style="display: block; font-size: 10px; color: #15803d;">(Exclusivo puntos DF: 1 grado = 1d10 PV; máx +2 grados)</small>`;
        } else if (item.id.startsWith("tr_")) {
          itemTitleHtml += ` <small style="display: block; font-size: 10px; color: #6b7280;">(Bono Carac. + Mod. Raza + Especiales)</small>`;
        }

        tr.innerHTML = `
          <td>${itemTitleHtml}</td>
          <td style="text-align: center;">${caracCellHtml}</td>
          <td style="text-align: center;">${gradosCellHtml}</td>
          <td style="text-align: center;">${gHist > 0 ? `+${gHist}` : '0'}</td>
          <td style="text-align: center;">${totalGradosHtml}</td>
          <td style="text-align: center;"><span id="disp-bgrado-${item.id}">+0</span></td>
          <td style="text-align: center;"><span id="disp-pesp-${item.id}">—</span></td>
          <td style="text-align: center;"><span id="disp-bprof-${item.id}">—</span></td>
          <td style="text-align: center;"><strong id="disp-btot-${item.id}" class="calc-highlight">+0</strong></td>
        `;

        if (tbody) tbody.appendChild(tr);
      });
    });

    cont.querySelectorAll('.btn-des-plus').forEach(btn => {
      btn.addEventListener('click', e => {
        const hId = e.currentTarget.dataset.id;
        const catKey = e.currentTarget.dataset.cat;
        asignarPuntoDesarrollo(hId, catKey, 1);
      });
    });

    cont.querySelectorAll('.btn-des-minus').forEach(btn => {
      btn.addEventListener('click', e => {
        const hId = e.currentTarget.dataset.id;
        const catKey = e.currentTarget.dataset.cat;
        asignarPuntoDesarrollo(hId, catKey, -1);
      });
    });

    actualizarTotalesHabilidades();
    renderizarWizardSecundarias();
  }

  function asignarPuntoDesarrollo(habId, catKey, delta) {
    const isMM = esHabilidadMM(habId);
    const gDes = state.grados_desarrollo[habId] || 0;

    if (delta > 0) {
      // 1. Validar restricción estricta de rangos máximos
      const maxRango = obtenerLimiteRango(habId);
      if (maxRango !== undefined) {
        const gAdol = state.grados_adolescencia[habId] || 0;
        const gHist = state.historial_grados_primaria[habId] || 0;
        const gTot = gAdol + gDes + gHist;
        if (gTot >= maxRango) {
          alert(`La habilidad "${obtenerNombreHabilidad(habId)}" no puede superar el límite máximo de ${maxRango} rangos (actualmente tiene ${gTot} sumando adolescencia, desarrollo e historial).`);
          return;
        }
      }

      // 2. Límites y Costes según Sección 3.6
      if (!isMM) {
        if (gDes >= 2) {
          alert(`No se puede aumentar más de dos grados una habilidad durante el aprendizaje (Sección 3.6, Pág. 35).`);
          return;
        }
        const coste = (gDes === 0 ? 1 : 2);

        if (habId === "percepcion") {
          const resPerc = calcularResumenPuntosCategoria("percepcion");
          if (resPerc.libres < coste) {
            // Auto-transferir 1:1 desde una categoría con puntos libres
            const origenCats = ["idiomas", "generales", "subterfugio", "mm", "armas", "magicas"];
            const catOrigen = origenCats.find(c => calcularResumenPuntosCategoria(c).libres >= coste);
            if (catOrigen) {
              if (!Array.isArray(state.transferencias_desarrollo)) state.transferencias_desarrollo = [];
              state.transferencias_desarrollo.push({
                id: 'tr-auto-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
                origen: catOrigen,
                destino: "percepcion",
                puntos: coste,
                auto: true
              });
            } else {
              alert(`No tienes suficientes puntos de desarrollo libres para Percepción (este grado cuesta ${coste} punto(s) según Sec. 3.6).\nPuedes transferir puntos de cualquier categoría a Percepción (ratio 1:1) en el panel de Transferencias.`);
              return;
            }
          }
          state.grados_desarrollo[habId] = gDes + 1;
        } else {
          const targetCat = habId === "desarrollo_fisico" ? "df" : catKey;
          const resCat = calcularResumenPuntosCategoria(targetCat);
          if (resCat.libres < coste) {
            alert(`No tienes suficientes puntos libres en la categoría ${targetCat.toUpperCase()}.\nEl ${gDes === 0 ? '1er' : '2º'} grado cuesta ${coste} punto(s) (disponibles: ${resCat.libres}).\nRecuerda que según la Sección 3.6, el 2º grado cuesta 2 puntos adicionales (3 en total). Puedes transferir puntos desde otra categoría.`);
            return;
          }
          state.grados_desarrollo[habId] = gDes + 1;
        }
      } else {
        // MM Excepción: 1 punto por grado, sin límite de 2 grados
        const resMM = calcularResumenPuntosCategoria("mm");
        if (resMM.libres < 1) {
          alert(`No quedan puntos libres en Movimiento y Maniobra (disponibles: ${resMM.libres}). Puedes transferir puntos hacia MM en el panel de Transferencias.`);
          return;
        }
        state.grados_desarrollo[habId] = gDes + 1;
      }
    } else {
      if (gDes <= 0) return;

      if (habId === "percepcion") {
        const costeDevuelto = gDes === 2 ? 2 : 1;
        state.grados_desarrollo[habId] = gDes - 1;

        // Limpiar auto-transferencias si procede
        const autoTransfers = (state.transferencias_desarrollo || []).filter(t => t.destino === "percepcion" && t.auto);
        if (autoTransfers.length > 0) {
          const lastAuto = autoTransfers[autoTransfers.length - 1];
          if (lastAuto.puntos === costeDevuelto) {
            state.transferencias_desarrollo = state.transferencias_desarrollo.filter(t => t.id !== lastAuto.id);
          }
        }
      } else {
        state.grados_desarrollo[habId] = gDes - 1;
      }
    }

    renderizarHabilidadesInteractivas();
    actualizarIndicadoresIdiomas();
    actualizarFormulaSortilegios();
    recalcularTodo();
  }

  function mapearCategoriaKey(catNombre) {
    const n = catNombre.toLowerCase();
    if (n.includes("movimiento")) return "mm";
    if (n.includes("armas")) return "armas";
    if (n.includes("generales")) return "generales";
    if (n.includes("subterfugio")) return "subterfugio";
    if (n.includes("magicas") || n.includes("mágicas")) return "magicas";
    return "df";
  }

  function actualizarIndicadoresDesarrollo() {
    const cont = document.getElementById('pd-indicators');
    if (!cont) return;
    cont.innerHTML = '';

    const cats = [
      { key: "mm", label: "M&M" },
      { key: "armas", label: "Armas" },
      { key: "generales", label: "Generales" },
      { key: "subterfugio", label: "Subterfugio" },
      { key: "magicas", label: "Mágicas" },
      { key: "df", label: "Desarrollo Físico" },
      { key: "percepcion", label: "Percepción" },
      { key: "idiomas", label: "Idiomas" },
      { key: "sortilegios", label: "Sortilegios" }
    ];

    cats.forEach(c => {
      const res = calcularResumenPuntosCategoria(c.key);
      const chip = document.createElement('div');
      chip.className = `pd-chip ${res.libres === 0 && res.totalDisponible > 0 ? 'completed' : ''}`;
      if (c.key === "percepcion") chip.style.borderColor = "#6366f1";
      if (c.key === "idiomas") chip.style.borderColor = "#0284c7";
      if (c.key === "sortilegios") chip.style.borderColor = "#8b5cf6";

      let transfDetail = '';
      if (res.ganados > 0) transfDetail += ` <small style="color: #15803d;">(+${res.ganados} transf.)</small>`;
      if (res.enviados > 0) transfDetail += ` <small style="color: #b91c1c;">(-${res.enviados} env.)</small>`;
      if (res.fraccion > 0) transfDetail += ` <small style="color: #d97706;" title="${res.fraccion}/${res.ratio} puntos transferidos hacia el siguiente punto de desarrollo">(${res.fraccion}/${res.ratio} acum.)</small>`;

      chip.innerHTML = `<span>${c.label}:</span> <strong>${res.libres} libres</strong> <small>(${res.gastadosTotal}/${res.totalDisponible})</small>${transfDetail}`;
      cont.appendChild(chip);

      const headerSpan = document.getElementById(`pd-header-pts-${c.key}`);
      if (headerSpan) {
        if (c.key === "df") {
          headerSpan.innerHTML = `Puntos libres de Desarrollo Físico: <strong>${res.libres}</strong> / ${res.totalDisponible}`;
        } else {
          headerSpan.innerHTML = `Puntos libres: <strong>${res.libres}</strong> / ${res.totalDisponible}`;
        }
      }
    });
  }

  // =========================================================================
  // SISTEMA DE TRANSFERENCIA DE PUNTOS DE DESARROLLO (Sección 3.6, Pág. 35)
  // =========================================================================
  function setupTransferListenersOnce() {
    const btnTrans = document.getElementById('btn-ejecutar-transferencia');
    const selOrig = document.getElementById('sel-trans-origen');
    const selDest = document.getElementById('sel-trans-destino');
    const inpPts = document.getElementById('input-trans-puntos');

    if (btnTrans && !btnTrans.dataset.bound) {
      btnTrans.dataset.bound = "1";
      btnTrans.addEventListener('click', ejecutarTransferencia);
    }
    if (selOrig && !selOrig.dataset.bound) {
      selOrig.dataset.bound = "1";
      selOrig.addEventListener('change', () => {
        renderizarPanelTransferencias(false);
      });
    }
    if (selDest && !selDest.dataset.bound) {
      selDest.dataset.bound = "1";
      selDest.addEventListener('change', actualizarPreviewTransferencia);
    }
    if (inpPts && !inpPts.dataset.bound) {
      inpPts.dataset.bound = "1";
      inpPts.addEventListener('input', actualizarPreviewTransferencia);
    }
  }

  function renderizarPanelTransferencias(resetDestino = true) {
    const selOrigen = document.getElementById('sel-trans-origen');
    const selDestino = document.getElementById('sel-trans-destino');
    const inputPts = document.getElementById('input-trans-puntos');
    const previewNote = document.getElementById('trans-preview-note');
    const listCont = document.getElementById('transferencias-activas-list');
    const btnTrans = document.getElementById('btn-ejecutar-transferencia');
    if (!selOrigen || !selDestino || !inputPts) return;

    setupTransferListenersOnce();

    const catsOrigen = ["mm", "armas", "generales", "subterfugio", "magicas", "df", "idiomas", "sortilegios"];
    const catsDestino = ["mm", "armas", "generales", "subterfugio", "magicas", "df", "idiomas", "sortilegios", "percepcion"];

    const currOrigen = selOrigen.value;
    const currDestino = selDestino.value;

    // Llenar orígenes (categorías con puntos libres > 0)
    selOrigen.innerHTML = '';
    let algunOrigen = false;
    catsOrigen.forEach(cKey => {
      const res = calcularResumenPuntosCategoria(cKey);
      const meta = METADATA_CATEGORIAS_PD[cKey] || { nombre: cKey };
      if (res.libres > 0) {
        algunOrigen = true;
        const opt = document.createElement('option');
        opt.value = cKey;
        opt.textContent = `${meta.nombre} (${res.libres} pt${res.libres > 1 ? 's' : ''} libre${res.libres > 1 ? 's' : ''})`;
        if (cKey === currOrigen) opt.selected = true;
        selOrigen.appendChild(opt);
      }
    });

    if (!algunOrigen) {
      selOrigen.innerHTML = '<option value="" disabled selected>No hay puntos libres para transferir</option>';
      inputPts.disabled = true;
      selDestino.disabled = true;
      if (btnTrans) btnTrans.disabled = true;
      if (previewNote) previewNote.textContent = 'Asigna o libera puntos en tus categorías para poder realizar transferencias.';
    } else {
      inputPts.disabled = false;
      selDestino.disabled = false;
      if (btnTrans) btnTrans.disabled = false;
    }

    const origenElegido = selOrigen.value;

    // Llenar destinos (todas excepto el origen elegido)
    selDestino.innerHTML = '';
    catsDestino.forEach(dKey => {
      if (dKey === origenElegido) return;
      const meta = METADATA_CATEGORIAS_PD[dKey] || { nombre: dKey };
      const ratio = obtenerRatioTransferencia(dKey);
      const opt = document.createElement('option');
      opt.value = dKey;
      const ratioText = ratio === 1 ? '1:1 (Percepción)' : (ratio === 4 ? '4:1 (Base 0)' : '2:1 (Base > 0)');
      opt.textContent = `${meta.nombre} [Ratio ${ratioText}]`;
      if (!resetDestino && dKey === currDestino) opt.selected = true;
      selDestino.appendChild(opt);
    });

    if (origenElegido) {
      const resOrigen = calcularResumenPuntosCategoria(origenElegido);
      inputPts.max = resOrigen.libres;
      if (parseInt(inputPts.value) > resOrigen.libres) inputPts.value = Math.max(1, resOrigen.libres);
      if (!inputPts.value || parseInt(inputPts.value) < 1) inputPts.value = 1;
    }

    actualizarPreviewTransferencia();

    // Renderizar lista de transferencias activas
    if (listCont) {
      const trans = state.transferencias_desarrollo || [];
      if (trans.length === 0) {
        listCont.innerHTML = '<span class="small-text" style="color: #888; font-style: italic;">No hay transferencias activas. Todas las categorías usan sus puntos base de profesión.</span>';
      } else {
        listCont.innerHTML = '';
        trans.forEach(t => {
          const metaOrig = METADATA_CATEGORIAS_PD[t.origen] || { nombre: t.origen };
          const metaDest = METADATA_CATEGORIAS_PD[t.destino] || { nombre: t.destino };
          const ratio = obtenerRatioTransferencia(t.destino);
          const itemDiv = document.createElement('div');
          itemDiv.className = 'transfer-active-item';
          itemDiv.innerHTML = `
            <div>
              <strong>${t.puntos} pt${t.puntos > 1 ? 's' : ''}</strong> de <span style="color: #4338ca; font-weight: 600;">${metaOrig.nombre}</span> ➔ <span style="color: #047857; font-weight: 600;">${metaDest.nombre}</span>
              <small style="color: #64748b; margin-left: 6px;">[Ratio ${ratio}:1${t.auto ? ' — auto Percepción' : ''}]</small>
            </div>
            <button class="btn btn-small btn-secondary btn-undo-transfer" data-id="${t.id}" title="Deshacer transferencia y recuperar puntos" style="padding: 2px 8px; font-size: 11px; color: #b91c1c; border-color: #fca5a5;">
              ✕ Deshacer
            </button>
          `;
          listCont.appendChild(itemDiv);
        });

        listCont.querySelectorAll('.btn-undo-transfer').forEach(btn => {
          btn.addEventListener('click', e => {
            const tId = e.currentTarget.dataset.id;
            deshacerTransferencia(tId);
          });
        });
      }
    }
  }

  function actualizarPreviewTransferencia() {
    const selOrigen = document.getElementById('sel-trans-origen');
    const selDestino = document.getElementById('sel-trans-destino');
    const inputPts = document.getElementById('input-trans-puntos');
    const previewNote = document.getElementById('trans-preview-note');
    if (!selOrigen || !selDestino || !inputPts || !previewNote) return;

    const oKey = selOrigen.value;
    const dKey = selDestino.value;
    const pts = parseInt(inputPts.value) || 0;
    if (!oKey || !dKey || pts <= 0) {
      previewNote.textContent = '';
      return;
    }

    const metaOrig = METADATA_CATEGORIAS_PD[oKey] || { nombre: oKey };
    const metaDest = METADATA_CATEGORIAS_PD[dKey] || { nombre: dKey };
    const ratio = obtenerRatioTransferencia(dKey);

    const recibidosPrevios = (state.transferencias_desarrollo || [])
      .filter(t => t.destino === dKey)
      .reduce((acc, t) => acc + (t.puntos || 0), 0);
    const nuevoTotalRecibido = recibidosPrevios + pts;
    const ganadosPrevios = Math.floor(recibidosPrevios / ratio);
    const nuevosGanados = Math.floor(nuevoTotalRecibido / ratio);
    const diffGanados = nuevosGanados - ganadosPrevios;
    const fraccion = nuevoTotalRecibido % ratio;

    let texto = `Transferir ${pts} punto(s) de ${metaOrig.nombre} a ${metaDest.nombre} (Ratio ${ratio}:1): `;
    if (diffGanados > 0) {
      texto += `¡Otorgará +${diffGanados} punto(s) de desarrollo directo(s) en ${metaDest.nombre}!`;
      if (fraccion > 0) {
        texto += ` (${fraccion}/${ratio} hacia el siguiente punto)`;
      }
    } else {
      texto += `Acumulará ${nuevoTotalRecibido}/${ratio} puntos transferidos hacia ${metaDest.nombre} (faltan ${ratio - fraccion} punto(s) para ganar +1 punto de desarrollo).`;
    }
    if (dKey === "sortilegios" && diffGanados > 0) {
      texto += ` (+${diffGanados * 20}% a la probabilidad de aprender sortilegios)`;
    }
    previewNote.textContent = texto;
  }

  function ejecutarTransferencia() {
    const selOrigen = document.getElementById('sel-trans-origen');
    const selDestino = document.getElementById('sel-trans-destino');
    const inputPts = document.getElementById('input-trans-puntos');
    if (!selOrigen || !selDestino || !inputPts) return;

    const oKey = selOrigen.value;
    const dKey = selDestino.value;
    const pts = parseInt(inputPts.value) || 0;

    if (!oKey || !dKey) {
      alert("Por favor selecciona una categoría de origen y una de destino.");
      return;
    }
    if (oKey === dKey) {
      alert("La categoría de origen y destino no pueden ser la misma.");
      return;
    }
    if (pts <= 0) {
      alert("Debes transferir al menos 1 punto.");
      return;
    }

    const resOrigen = calcularResumenPuntosCategoria(oKey);
    if (pts > resOrigen.libres) {
      alert(`Solo dispones de ${resOrigen.libres} punto(s) libre(s) en ${METADATA_CATEGORIAS_PD[oKey].nombre}.`);
      return;
    }

    if (!Array.isArray(state.transferencias_desarrollo)) {
      state.transferencias_desarrollo = [];
    }

    state.transferencias_desarrollo.push({
      id: 'tr-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      origen: oKey,
      destino: dKey,
      puntos: pts
    });

    renderizarHabilidadesInteractivas();
    actualizarIndicadoresDesarrollo();
    actualizarIndicadoresIdiomas();
    actualizarFormulaSortilegios();
    recalcularTodo();
  }

  function deshacerTransferencia(tId) {
    const trans = state.transferencias_desarrollo || [];
    const item = trans.find(t => t.id === tId);
    if (!item) return;

    const transSimuladas = trans.filter(t => t.id !== tId);
    const transOriginales = state.transferencias_desarrollo;
    state.transferencias_desarrollo = transSimuladas;
    const resDestSimulado = calcularResumenPuntosCategoria(item.destino);
    state.transferencias_desarrollo = transOriginales;

    if (resDestSimulado.totalDisponible < resDestSimulado.gastadosTotal) {
      const deficit = resDestSimulado.gastadosTotal - resDestSimulado.totalDisponible;
      const nomDest = (METADATA_CATEGORIAS_PD[item.destino] && METADATA_CATEGORIAS_PD[item.destino].nombre) || item.destino;
      alert(`No se puede deshacer esta transferencia porque ya has invertido los puntos obtenidos en habilidades de ${nomDest}.\nPor favor, reduce primero ${deficit} punto(s) en habilidades de esa categoría para poder deshacer la transferencia.`);
      return;
    }

    state.transferencias_desarrollo = trans.filter(t => t.id !== tId);

    renderizarHabilidadesInteractivas();
    actualizarIndicadoresDesarrollo();
    actualizarIndicadoresIdiomas();
    actualizarFormulaSortilegios();
    recalcularTodo();
  }

  function renderizarWizardSecundarias() {
    const cont = document.getElementById('secundarias-container');
    if (!cont) return;
    cont.innerHTML = '';

    const secundariasDisponibles = (REGLAS_MERP.habilidadesSecundarias || []).filter(s => {
      return !(state.habilidades_secundarias || []).some(existing => existing.id === s.id);
    });

    let addSectionHtml = `
      <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 12px; padding: 10px 14px; background: #fffdfa; border: 1px solid var(--c-sepia-border); border-radius: 6px;">
        <div style="display: flex; align-items: center; gap: 8px; flex-grow: 1;">
          <label for="sel-nueva-secundaria" style="font-weight: 600; font-size: 13px; color: var(--c-sepia-dark); white-space: nowrap;">Añadir otra Habilidad Secundaria:</label>
          <select id="sel-nueva-secundaria" class="form-control" style="max-width: 320px; font-size: 13px; padding: 4px 8px;">
            ${secundariasDisponibles.length > 0
        ? secundariasDisponibles.map(s => `<option value="${s.id}">${s.nombre} (${s.abr} - ${s.sufijo})</option>`).join('')
        : '<option disabled>Todas las habilidades secundarias han sido añadidas</option>'
      }
          </select>
          <button id="btn-add-secundaria" class="btn btn-secondary btn-small" ${secundariasDisponibles.length === 0 ? 'disabled' : ''} style="padding: 4px 12px; font-size: 12px; font-weight: 600;">
            + Añadir
          </button>
        </div>
        <div style="font-size: 11px; color: #785834; max-width: 440px; line-height: 1.4;">
          📖 Las habilidades secundarias se desarrollan con cualquier punto de desarrollo disponible (Generales, Armas, Subterfugio, MM, Sortilegios o Idiomas de profesión). Los sufijos (MM, PE, ME) determinan la tabla de tirada (BT-2, etc.) y bonificaciones aplicables.
        </div>
      </div>
    `;

    if (!state.habilidades_secundarias || state.habilidades_secundarias.length === 0) {
      cont.innerHTML = `
        ${addSectionHtml}
        <p class="small-text" style="color: #666; font-style: italic; padding: 12px; background: rgba(0,0,0,0.02); border-radius: 4px; text-align: center;">
          No tienes ninguna habilidad secundaria seleccionada aún. Puedes añadir una arriba o seleccionarla en las Opciones de Antecedentes / Historial (Paso 6: Grados no profesionales o Capacidad Especial +15).
        </p>
      `;
      setupAddSecundariaListener();
      return;
    }

    let tableHtml = `
      ${addSectionHtml}
      <table class="manual-table">
        <thead>
          <tr>
            <th>Habilidad Secundaria</th>
            <th style="width: 85px; text-align: center;" title="Bono total de la característica asociada (Normal + Raza + Historial)">Bono Carac.</th>
            <th style="width: 110px; text-align: center;" title="Grados totales de la habilidad (el historial establece el mínimo inicial no reducible; se incrementan asignando puntos de desarrollo)">Grados</th>
            <th style="width: 65px; text-align: center;" title="Grados otorgados por Opciones de Antecedentes / Historial (Paso 6)">Historial</th>
            <th style="width: 85px; text-align: center;" title="Total de grados acumulados (Historial + Desarrollo)">Total Grados</th>
            <th style="width: 75px; text-align: center;" title="Bono por grados según tabla BT-4 (+5 por grado hasta 10, luego +2 por grado)">Bono Grado</th>
            <th style="width: 75px; text-align: center;" title="Bonificación especial (p. ej. +15 por Capacidad Especial 51-55 de Historial) y objetos">Especial</th>
            <th style="width: 80px; text-align: center;" title="Bono final total = Bono Carac. + Bono Grado + Especial">Bono Total</th>
            <th style="width: 45px; text-align: center;">Acción</th>
          </tr>
        </thead>
        <tbody>
    `;

    state.habilidades_secundarias.forEach(s => {
      const gHist = s.grados_historial || 0;
      const gDes = s.grados_desarrollo || 0;
      const gTot = gHist + gDes;
      const bonoGrado = REGLAS_MERP.obtenerBonoGrado(gTot, true);
      const caracKey = s.carac;
      const stat = caracKey ? state.caracteristicas[caracKey] : null;
      const bonoCarac = stat ? (stat.bono_total || 0) : 0;
      const abr = s.abr || '';
      let espTotal = obtenerBonoRacialSecundaria(s.id) + (s.bono_esp || 0) + (s.bono_obj || 0);
      if (s.sufijo === "MM" && state.historial_bonos_habilidades && state.historial_bonos_habilidades['mm_todas']) {
        espTotal += state.historial_bonos_habilidades['mm_todas'];
      }
      const total = bonoGrado + bonoCarac + espTotal;

      const caracLabel = (CARACS_KEYS.find(k => k.key === caracKey) || {}).label || caracKey;
      const baseVal = stat ? (stat.tirada_base !== undefined ? stat.tirada_base : stat.valor) : 50;
      const incH = stat ? (stat.inc_historial || 0) : 0;

      let caracCellHtml = '';
      if (stat) {
        caracCellHtml = `
          <div class="carac-badge-interactive" tabindex="0" role="button" aria-label="${caracLabel}: ${bonoCarac >= 0 ? '+' : ''}${bonoCarac} ${abr}" title="Pasa el ratón para ver el valor y desglose de ${caracLabel}">
            <span class="carac-badge-text"><strong>${bonoCarac >= 0 ? '+' : ''}${bonoCarac}</strong> <small>${abr}</small></span>
            <div class="carac-popover">
              <div class="popover-title"><strong>${caracLabel} (${abr})</strong>: Valor <strong>${stat.valor}</strong></div>
              <div class="popover-line">• Tirada base: ${baseVal}${incH > 0 ? ` (+${incH} Historial)` : ''}</div>
              <div class="popover-line">• Bono Normal (BT-1): ${stat.bono_normal >= 0 ? '+' : ''}${stat.bono_normal}</div>
              <div class="popover-line">• Mod. Raza (BT-3): ${stat.mod_raza >= 0 ? '+' : ''}${stat.mod_raza}</div>
              <div class="popover-footer">➔ Bono Total Característica: <strong>${bonoCarac >= 0 ? '+' : ''}${bonoCarac}</strong></div>
            </div>
          </div>
        `;
      } else {
        caracCellHtml = `<span class="small-text" style="color: #9ca3af;">—</span>`;
      }

      let tipoBadge = `<span class="badge-tag" style="font-size: 10px; margin-left: 6px;">${s.sufijo || 'ME'}</span>`;
      let noteRacial = s.origen_racial ? `<span class="badge-tag" style="background: #fef3c7; color: #92400e; border-color: #f59e0b; font-size: 10px; margin-left: 4px;">🧬 Racial</span>` : '';
      let noteEsp = s.bono_esp > 0 ? `<span class="badge-tag" style="background: #e0f2fe; color: #0284c7; border-color: #7dd3fc; font-size: 10px; margin-left: 4px;">+${s.bono_esp} Historial</span>` : '';

      const canRemove = s.agregada_manualmente && gHist === 0 && gDes === 0 && (s.bono_esp || 0) === 0;

      const costeActual = costePuntosParaGrados(s.id, gDes);
      const siguienteCoste = gDes === 0 ? 1 : 2;
      const libresTotales = obtenerPuntosLibresParaSecundarias();

      let disablePlus = false;
      let titlePlus = '';
      if (gDes >= 2) {
        disablePlus = true;
        titlePlus = 'Máximo de 2 grados alcanzado durante el aprendizaje (Sección 3.6, Pág. 35)';
      } else if (libresTotales < siguienteCoste) {
        disablePlus = true;
        titlePlus = `Se necesitan ${siguienteCoste} punto(s) de desarrollo para este grado (disponibles: ${libresTotales}). El 2º grado cuesta 2 pts adicionales (total 3 pts según Sec. 3.6).`;
      } else {
        titlePlus = `Añadir ${gDes === 0 ? '1er grado (cuesta 1 pt)' : '2º grado (cuesta 2 pts adicionales; total 3 pts según Sec. 3.6)'}`;
      }

      let desgloseGradosHtml = '';
      if (gDes > 0) {
        desgloseGradosHtml = `<small style="display: block; font-size: 10px; color: #15803d; font-weight: 600; margin-top: 1px;">+${gDes} des. (${costeActual} pt${costeActual > 1 ? 's' : ''})</small>`;
      }
      if (gHist > 0) {
        desgloseGradosHtml += `<small style="display: block; font-size: 10px; color: #785834; margin-top: 1px;">(mín. ${gHist} hist.)</small>`;
      }

      const gradosCellHtml = `
        <div style="display: inline-flex; align-items: center; justify-content: center; gap: 4px;">
          <button class="btn-point btn-sec-minus" data-id="${s.id}" ${gDes <= 0 ? `disabled title="Mínimo de historial: ${gHist} (no se puede bajar)"` : ''}>-</button>
          <strong style="min-width: 22px; text-align: center;">${gTot}</strong>
          <button class="btn-point btn-sec-plus" data-id="${s.id}" ${disablePlus ? 'disabled' : ''} title="${titlePlus}">+</button>
        </div>
        ${desgloseGradosHtml}
      `;

      tableHtml += `
        <tr>
          <td>
            <strong>${s.nombre}</strong> ${tipoBadge} ${noteRacial} ${noteEsp}
            <small style="display: block; font-size: 11px; color: #6b7280;">${s.desc || ''}</small>
          </td>
          <td style="text-align: center;">${caracCellHtml}</td>
          <td style="text-align: center;">${gradosCellHtml}</td>
          <td style="text-align: center;">${gHist > 0 ? `+${gHist}` : '0'}</td>
          <td style="text-align: center;"><strong>${gTot}</strong></td>
          <td style="text-align: center;" title="Tabla BT-4: +5 por grado hasta 10 (+50), luego +2 por grado">${bonoGrado >= 0 ? '+' : ''}${bonoGrado}</td>
          <td style="text-align: center;">
            ${espTotal !== 0 ? `<span style="color: ${espTotal < 0 ? '#b91c1c' : '#15803d'}; font-weight: 600;">${espTotal >= 0 ? '+' : ''}${espTotal}</span>` : '<span style="color: #9ca3af;">—</span>'}
          </td>
          <td style="text-align: center;">
            <strong class="calc-highlight">${total >= 0 ? '+' : ''}${total} ${s.sufijo || ''}</strong>
          </td>
          <td style="text-align: center;">
            ${canRemove ? `<button class="btn-sec-remove" data-id="${s.id}" title="Eliminar de la lista" style="background: none; border: none; cursor: pointer; color: #b91c1c; font-size: 14px;">🗑️</button>` : '—'}
          </td>
        </tr>
      `;
    });

    tableHtml += `
        </tbody>
      </table>
    `;

    cont.innerHTML = tableHtml;
    setupAddSecundariaListener();

    cont.querySelectorAll('.btn-sec-plus').forEach(btn => {
      btn.addEventListener('click', e => {
        const sId = e.currentTarget.dataset.id;
        asignarPuntoDesarrolloSecundaria(sId, 1);
      });
    });

    cont.querySelectorAll('.btn-sec-minus').forEach(btn => {
      btn.addEventListener('click', e => {
        const sId = e.currentTarget.dataset.id;
        asignarPuntoDesarrolloSecundaria(sId, -1);
      });
    });

    cont.querySelectorAll('.btn-sec-remove').forEach(btn => {
      btn.addEventListener('click', e => {
        const sId = e.currentTarget.dataset.id;
        if (state.puntos_desarrollo_gastados && Array.isArray(state.puntos_desarrollo_gastados.secundarias_stack)) {
          const restantes = [];
          state.puntos_desarrollo_gastados.secundarias_stack.forEach(entry => {
            if (entry.secId === sId) {
              if (entry.cat !== "idiomas") {
                state.puntos_desarrollo_gastados[entry.cat] = Math.max(0, (state.puntos_desarrollo_gastados[entry.cat] || 0) - 1);
              }
            } else {
              restantes.push(entry);
            }
          });
          state.puntos_desarrollo_gastados.secundarias_stack = restantes;
        }
        state.habilidades_secundarias = (state.habilidades_secundarias || []).filter(x => x.id !== sId);
        actualizarIndicadoresDesarrollo();
        actualizarIndicadoresIdiomas();
        actualizarTotalesHabilidades();
        renderizarWizardSecundarias();
        renderizarHojaRS1();
      });
    });
  }

  function setupAddSecundariaListener() {
    const btnAdd = document.getElementById('btn-add-secundaria');
    const selAdd = document.getElementById('sel-nueva-secundaria');
    if (!btnAdd || !selAdd) return;

    btnAdd.addEventListener('click', () => {
      const hId = selAdd.value;
      if (!hId) return;
      const def = (REGLAS_MERP.habilidadesSecundarias || []).find(x => x.id === hId);
      if (!def) return;
      if (!Array.isArray(state.habilidades_secundarias)) state.habilidades_secundarias = [];
      if (state.habilidades_secundarias.some(x => x.id === hId)) {
        alert("Esa habilidad secundaria ya está en tu lista.");
        return;
      }
      state.habilidades_secundarias.push({
        id: def.id,
        nombre: def.nombre,
        carac: def.carac,
        abr: def.abr,
        sufijo: def.sufijo || "ME",
        desc: def.desc || "",
        categoria_pd: "generales",
        grados_historial: 0,
        grados_desarrollo: 0,
        bono_esp: 0,
        bono_obj: 0,
        agregada_manualmente: true
      });
      renderizarWizardSecundarias();
      renderizarHojaRS1();
    });
  }

  function obtenerPuntosLibresParaSecundarias() {
    const cats = ["generales", "subterfugio", "mm", "armas", "magicas", "idiomas"];
    return cats.reduce((sum, c) => {
      const res = typeof calcularResumenPuntosCategoria === 'function' ? calcularResumenPuntosCategoria(c) : null;
      return sum + (res ? res.libres : 0);
    }, 0);
  }

  function asignarPuntoDesarrolloSecundaria(secId, delta) {
    const sObj = (state.habilidades_secundarias || []).find(s => s.id === secId);
    if (!sObj) return;

    if (!state.puntos_desarrollo_gastados.secundarias_stack) {
      state.puntos_desarrollo_gastados.secundarias_stack = [];
    }

    const gDes = sObj.grados_desarrollo || 0;

    if (delta > 0) {
      if (gDes >= 2) {
        alert("No se puede aumentar más de dos grados una habilidad durante el aprendizaje (Sección 3.6, Pág. 35).");
        return;
      }
      const coste = (gDes === 0 ? 1 : 2);
      const libresTotales = obtenerPuntosLibresParaSecundarias();

      if (libresTotales < coste) {
        alert(`No quedan suficientes puntos de desarrollo libres para financiar "${sObj.nombre}".\nEl ${gDes === 0 ? '1er' : '2º'} grado cuesta ${coste} punto(s) (disponibles: ${libresTotales}).\nSe pueden usar puntos libres de Generales, Subterfugio, MM, Armas, Mágicas o Idiomas de profesión (o transferidos a esas categorías).\n(Recuerda que los puntos de Desarrollo Físico son exclusivos para Desarrollo Físico).`);
        return;
      }

      const primaryCats = ["generales", "subterfugio", "mm", "armas", "magicas", "idiomas"];
      for (let p = 0; p < coste; p++) {
        const catConPuntos = primaryCats.find(c => {
          const res = calcularResumenPuntosCategoria(c);
          return res && res.libres > 0;
        });
        if (catConPuntos) {
          state.puntos_desarrollo_gastados.secundarias_stack.push({ secId: secId, cat: catConPuntos });
        }
      }
      sObj.grados_desarrollo = gDes + 1;
    } else {
      if (gDes <= 0) return;
      const costeDevuelto = (gDes === 2 ? 2 : 1);

      for (let p = 0; p < costeDevuelto; p++) {
        const stack = state.puntos_desarrollo_gastados.secundarias_stack;
        let lastIdx = -1;
        for (let i = stack.length - 1; i >= 0; i--) {
          if (stack[i].secId === secId) {
            lastIdx = i;
            break;
          }
        }
        if (lastIdx !== -1) {
          stack.splice(lastIdx, 1);
        }
      }

      sObj.grados_desarrollo = Math.max(0, gDes - 1);
    }

    actualizarIndicadoresDesarrollo();
    actualizarIndicadoresIdiomas();
    actualizarTotalesHabilidades();
    renderizarWizardSecundarias();
    renderizarHojaRS1();
  }

  // =========================================================================
  // COMBATE, VIDA Y EQUIPO (BT-5)
  // =========================================================================
  function sincronizarTiradasPV(forzar = false) {
    const gDF = (state.grados_adolescencia.desarrollo_fisico || 0) +
      (state.grados_desarrollo.desarrollo_fisico || 0) +
      (state.historial_grados_primaria.desarrollo_fisico || 0);

    if (!Array.isArray(state.combate.tiradas_pv)) {
      state.combate.tiradas_pv = [];
    }

    if (forzar) {
      state.combate.tiradas_pv = [];
      for (let i = 0; i < gDF; i++) {
        state.combate.tiradas_pv.push(Math.floor(Math.random() * 10) + 1);
      }
    } else {
      while (state.combate.tiradas_pv.length < gDF) {
        state.combate.tiradas_pv.push(Math.floor(Math.random() * 10) + 1);
      }
      while (state.combate.tiradas_pv.length > gDF) {
        state.combate.tiradas_pv.pop();
      }
    }
  }

  function sincronizarDOMCombateYEquipo() {
    const elPeso = document.getElementById('input-peso-cargado');
    if (elPeso) elPeso.value = (state.combate && state.combate.peso_equipo !== undefined && state.combate.peso_equipo !== null) ? state.combate.peso_equipo : 0;

    const elArm = document.getElementById('eq-armadura-select');
    if (elArm) elArm.value = (state.equipo_protector && state.equipo_protector.armadura) || "Sin armadura";

    const elEsc = document.getElementById('eq-escudo-check');
    if (elEsc) elEsc.checked = !!(state.equipo_protector && state.equipo_protector.escudo);

    const elYel = document.getElementById('eq-yelmo-check');
    if (elYel) elYel.checked = !!(state.equipo_protector && state.equipo_protector.yelmo);

    const elBrz = document.getElementById('eq-brazales-check');
    if (elBrz) elBrz.checked = !!(state.equipo_protector && state.equipo_protector.brazales);

    const elGre = document.getElementById('eq-grebas-check');
    if (elGre) elGre.checked = !!(state.equipo_protector && state.equipo_protector.grebas);

    const elInv = document.getElementById('eq-inventario-text');
    if (elInv) elInv.value = state.equipo_texto || "";
  }

  // ---------------------------------------------------------------------------
  // EQUIPO INICIAL (Sección 3.71) Y TIENDA ST-4 / ST-5 (Págs. 36 y 185-187)
  // ---------------------------------------------------------------------------

  const ARMADURAS_META = [
    { id: "sin_armadura", label: "Sin armadura", carac: "agilidad", esp1: 0, precio: "0", precio_me: 0 },
    { id: "cuero", label: "Cuero", carac: "agilidad", esp1: -15, precio: "3mp", precio_me: 3000 },
    { id: "cuero_endurecido", label: "Cuero endurecido", carac: "agilidad", esp1: -30, precio: "10mp", precio_me: 10000 },
    { id: "cota_de_malla", label: "Cota de malla", carac: "fuerza", esp1: -45, precio: "35mp", precio_me: 35000 },
    { id: "coraza", label: "Coraza", carac: "fuerza", esp1: -60, precio: "50mp", precio_me: 50000 }
  ];

  const HAB_ARMAS_NOMBRES = {
    de_filo: "De filo",
    contundentes: "Contundentes",
    a_dos_manos: "A 2 manos",
    arrojadizas: "Arrojadizas",
    proyectiles: "Proyectiles",
    armas_de_asta: "Armas de asta"
  };

  /** Devuelve los datos de MM de una armadura y si cumple bonificación MM >= +10. */
  function calcularDatosArmaduraMM(armMeta) {
    const armId = armMeta.id;
    const gAdol = (state.grados_adolescencia && state.grados_adolescencia[armId]) || 0;
    const gDes = (state.grados_desarrollo && state.grados_desarrollo[armId]) || 0;
    const gHist = (state.historial_grados_primaria && state.historial_grados_primaria[armId]) || 0;
    const gTot = gAdol + gDes + gHist;

    const bonoGrado = REGLAS_MERP.obtenerBonoGradoBT4(gTot, true);
    const bonoCarac = (state.caracteristicas && state.caracteristicas[armMeta.carac] && state.caracteristicas[armMeta.carac].bono_total) || 0;
    const bProf = state.bonificaciones_profesion || {};
    const nivel = Math.max(1, (state.datos_generales && state.datos_generales.nivel) || 1);
    let esp2 = 0;
    if (bProf[armId]) esp2 += bProf[armId] * nivel;
    else if (bProf.mm) esp2 += bProf.mm * nivel;
    if (state.bonos_objeto && state.bonos_objeto[armId]) esp2 += state.bonos_objeto[armId];
    if (state.historial_bonos_habilidades) {
      if (state.historial_bonos_habilidades[armId]) esp2 += state.historial_bonos_habilidades[armId];
      if (state.historial_bonos_habilidades.mm_todas) esp2 += state.historial_bonos_habilidades.mm_todas;
    }

    const esp1Racial = obtenerBonoRacialHabilidad(armId, "mm", "MM");
    // El umbral >= +10 para recibir la armadura gratis (Sec. 3.71) no se pierde por llevar grebas (-5 MM)
    const bonoSinGrebas = bonoGrado + bonoCarac + armMeta.esp1 + esp1Racial + esp2;
    const penGrebas = (state.equipo_protector && state.equipo_protector.grebas) ? 5 : 0;
    const bonoTotalMM = bonoSinGrebas - penGrebas;
    const esGratis = armId === "sin_armadura" || bonoSinGrebas >= 10;

    return {
      id: armId,
      label: armMeta.label,
      precio: armMeta.precio,
      precio_me: armMeta.precio_me,
      gTot,
      bonoGrado,
      bonoSinGrebas,
      bonoTotalMM,
      bono: bonoTotalMM,
      esGratis
    };
  }

  /** Calcula qué armaduras (distintas de Sin armadura) son gratuitas (bonif. total MM ≥ +10). */
  function calcularArmadurasGratis() {
    return ARMADURAS_META
      .filter(a => a.id !== "sin_armadura")
      .map(a => calcularDatosArmaduraMM(a))
      .filter(d => d.esGratis);
  }

  /** Verifica si el personaje ha comprado una armadura concreta en la tienda ST-4. */
  function tieneArmaduraComprada(armaduraLabel) {
    return (state.equipo_comprado || []).some(
      it => it.armadura_nombre === armaduraLabel && (it.cantidad || 0) > 0
    );
  }

  /** Verifica si el personaje posee una pieza de equipo protector (Escudo, Yelmo, Brazales, Grebas) comprada en ST-4, por Historial o cargada. */
  function obtenerProtectorPoseido(tipo) {
    const PRECIOS_REF = {
      escudo: "55 mb",
      yelmo: "desde 25 mb",
      brazales: "desde 2 mp",
      grebas: "desde 2 mp"
    };
    const comprado = (state.equipo_comprado || []).find(
      it => (it.tipo_protector === tipo || (it.id && it.id.startsWith(tipo))) && (it.cantidad || 0) > 0
    );
    if (comprado) {
      return { disponible: true, etiqueta: `✓ Comprado (${comprado.nombre})`, item: comprado };
    }
    const regexMap = {
      escudo: /escudo/i,
      yelmo: /yelmo|casco/i,
      brazales: /brazal/i,
      grebas: /greba/i
    };
    const histObj = (state.elecciones_historial || []).find(s => {
      if (!s || s.tipo !== "objetos_especiales") return false;
      const sub = s.subtipo_obj || (s.rango === '61-89' ? 'sortilegios_diarios' : (s.arma_id_obj ? 'arma_magica' : 'bono_habilidad'));
      // Los objetos que lanzan sortilegios (p. ej. "Escudo" de Vías de la Esencia), armas mágicas o anillos/talismán NO son escudos/yelmos/grebas físicos
      if (sub === 'sortilegio_extra' || sub === 'sortilegios_diarios' || sub === 'arma_magica') return false;
      const nom = s.nombre_obj || "";
      if (/m[íi]stic|sortilegio|conjuro|hechizo|vara|varita|b[áa]culo|talism[áa]n|amuleto|anillo/i.test(nom)) return false;
      return regexMap[tipo] && regexMap[tipo].test(nom);
    });
    if (histObj) {
      return { disponible: true, etiqueta: `✓ Historial (${histObj.nombre_obj})`, item: null };
    }
    if (state.protectores_cargados_servidor && state.protectores_cargados_servidor[tipo]) {
      return { disponible: true, etiqueta: `✓ En ficha cargada`, item: null };
    }
    return {
      disponible: false,
      etiqueta: `🔒 No comprado en ST-4 (${PRECIOS_REF[tipo] || "ST-4"})`,
      item: null
    };
  }

  /** Obtiene el catálogo de armas de ST-4 y CST-1 (con fallback seguro si aún no cargó). */
  function obtenerCatalogoArmasST4() {
    if (REGLAS_MERP.tablaST4 && Array.isArray(REGLAS_MERP.tablaST4.armas) && REGLAS_MERP.tablaST4.armas.length > 0) {
      return REGLAS_MERP.tablaST4.armas;
    }
    return [
      { id: "espada_ancha", nombre: "Espada ancha", abrev: "ea", precio: "10mp", precio_me: 10000, peso: 2.0, tipo: "De filo", habilidades: ["de_filo"], pifia: 3, critico_principal: "TA", critico_secundario: "-", alcance: "-", mod_bo_general: 0, mod_bo_malla_coraza: 0, mod_bo_otras_armaduras: 0, mod_especial_texto: "Sin modificadores especiales por armadura" },
      { id: "espada_corta", nombre: "Espada corta", abrev: "ec", precio: "7mp", precio_me: 7000, peso: 1.5, tipo: "De filo / Arrojadiza", habilidades: ["de_filo", "arrojadizas"], pifia: 2, critico_principal: "TA", critico_secundario: "-", alcance: "1 m", mod_bo_general: 0, mod_bo_malla_coraza: -10, mod_bo_otras_armaduras: 10, mod_especial_texto: "-10 BO contra cota de malla/coraza; +10 BO contra las demás" },
      { id: "daga", nombre: "Daga", abrev: "da", precio: "3mp", precio_me: 3000, peso: 0.5, tipo: "De filo / Arrojadiza", habilidades: ["de_filo", "arrojadizas"], pifia: 1, critico_principal: "PE(C)", critico_secundario: "-", alcance: "5 m", mod_bo_general: 0, mod_bo_malla_coraza: -15, mod_bo_otras_armaduras: 0, mod_especial_texto: "-15 BO contra cota de malla/coraza" },
      { id: "hacha", nombre: "Hacha", abrev: "ha", precio: "5mp", precio_me: 5000, peso: 2.5, tipo: "De filo / Arrojadiza", habilidades: ["de_filo", "arrojadizas"], pifia: 4, critico_principal: "TA", critico_secundario: "-", alcance: "5 m", mod_bo_general: 0, mod_bo_malla_coraza: 5, mod_bo_otras_armaduras: 0, mod_especial_texto: "+5 BO contra cota de malla y coraza" },
      { id: "cimitarra", nombre: "Cimitarra", abrev: "ci", precio: "10mp", precio_me: 10000, peso: 2.0, tipo: "De filo", habilidades: ["de_filo"], pifia: 4, critico_principal: "TA", critico_secundario: "-", alcance: "-", mod_bo_general: 0, mod_bo_malla_coraza: -5, mod_bo_otras_armaduras: 5, mod_especial_texto: "-5 BO contra cota de malla/coraza; +5 BO contra las demás" },
      { id: "latigo", nombre: "Látigo", abrev: "lt", precio: "2mp", precio_me: 2000, peso: 1.5, tipo: "De filo", habilidades: ["de_filo"], pifia: 6, critico_principal: "PR(C)", critico_secundario: "TA(A)", alcance: "-", mod_bo_general: -10, mod_bo_malla_coraza: 0, mod_bo_otras_armaduras: 0, mod_especial_texto: "-10 BO; se puede usar a partir de 3 m de distancia" },
      { id: "maza", nombre: "Maza", abrev: "ma", precio: "6mp", precio_me: 6000, peso: 2.5, tipo: "Contundente / Arrojadiza", habilidades: ["contundentes", "arrojadizas"], pifia: 2, critico_principal: "AP", critico_secundario: "-", alcance: "1,5 m", mod_bo_general: 0, mod_bo_malla_coraza: 0, mod_bo_otras_armaduras: 0, mod_especial_texto: "Sin modificadores especiales por armadura" },
      { id: "martillo_guerra", nombre: "Martillo de guerra", abrev: "mt", precio: "15mp", precio_me: 15000, peso: 2.5, tipo: "Contundente / Arrojadiza", habilidades: ["contundentes", "arrojadizas"], pifia: 4, critico_principal: "AP", critico_secundario: "-", alcance: "3 m", mod_bo_general: 5, mod_bo_malla_coraza: 0, mod_bo_otras_armaduras: 0, mod_especial_texto: "+5 BO" },
      { id: "maza_guerra", nombre: "Maza de guerra", abrev: "mg", precio: "16mp", precio_me: 16000, peso: 2.5, tipo: "Contundente", habilidades: ["contundentes"], pifia: 8, critico_principal: "AP", critico_secundario: "PE(A)", alcance: "-", mod_bo_general: 10, mod_bo_malla_coraza: 0, mod_bo_otras_armaduras: 0, mod_especial_texto: "+10 BO; se recibe un crítico 'B' si hay pifia" },
      { id: "garrote", nombre: "Garrote", abrev: "ga", precio: "1mc", precio_me: 10, peso: 2.5, tipo: "Contundente / Arrojadiza", habilidades: ["contundentes", "arrojadizas"], pifia: 4, critico_principal: "AP(D)", critico_secundario: "-", alcance: "0,6 m", mod_bo_general: -10, mod_bo_malla_coraza: 0, mod_bo_otras_armaduras: 0, mod_especial_texto: "-10 BO" },
      { id: "red", nombre: "Red", abrev: "re", precio: "7mp", precio_me: 7000, peso: 1.5, tipo: "Contundente / Arrojadiza", habilidades: ["contundentes", "arrojadizas"], pifia: 6, critico_principal: "PR", critico_secundario: "-", alcance: "3 m", mod_bo_general: 0, mod_bo_malla_coraza: 0, mod_bo_otras_armaduras: 0, mod_especial_texto: "Se usa la tabla AT-6 (ataques medios)" },
      { id: "espadon", nombre: "Espadón (a 2 manos)", abrev: "e2", precio: "20mp", precio_me: 20000, peso: 4.0, tipo: "A 2 manos", habilidades: ["a_dos_manos"], pifia: 5, critico_principal: "TA", critico_secundario: "AP", alcance: "-", mod_bo_general: 0, mod_bo_malla_coraza: 0, mod_bo_otras_armaduras: 0, mod_especial_texto: "Sin modificadores especiales por armadura (no usable con escudo)" },
      { id: "hacha_combate", nombre: "Hacha de combate", abrev: "hc", precio: "13mp", precio_me: 13000, peso: 3.5, tipo: "A 2 manos", habilidades: ["a_dos_manos"], pifia: 5, critico_principal: "TA", critico_secundario: "AP", alcance: "-", mod_bo_general: 0, mod_bo_malla_coraza: 5, mod_bo_otras_armaduras: -5, mod_especial_texto: "+5 BO contra cota de malla/coraza; -5 BO contra las demás" },
      { id: "mayal", nombre: "Mayal", abrev: "my", precio: "19mp", precio_me: 19000, peso: 3.0, tipo: "A 2 manos", habilidades: ["a_dos_manos"], pifia: 8, critico_principal: "AP", critico_secundario: "PE", alcance: "-", mod_bo_general: 10, mod_bo_malla_coraza: 0, mod_bo_otras_armaduras: 0, mod_especial_texto: "+10 BO; se recibe un crítico 'C' si hay pifia" },
      { id: "baston", nombre: "Bastón", abrev: "ba", precio: "5mc", precio_me: 50, peso: 2.0, tipo: "A 2 manos", habilidades: ["a_dos_manos"], pifia: 3, critico_principal: "AP", critico_secundario: "-", alcance: "-", mod_bo_general: -10, mod_bo_malla_coraza: 0, mod_bo_otras_armaduras: 0, mod_especial_texto: "-10 BO (no se puede usar con escudo)" },
      { id: "lanza", nombre: "Lanza", abrev: "la", precio: "23mb", precio_me: 2300, peso: 2.5, tipo: "Arma de asta 1 mano / Arrojadiza", habilidades: ["armas_de_asta", "arrojadizas"], pifia: 5, critico_principal: "PE", critico_secundario: "TA(A)", alcance: "6 m", mod_bo_general: -5, mod_bo_malla_coraza: 0, mod_bo_otras_armaduras: 0, mod_especial_texto: "-5 BO, usable desde 1,5 m (con escudo: 1 mano; a 2 manos: +10 BO)" },
      { id: "jabalina", nombre: "Jabalina", abrev: "ja", precio: "3mp", precio_me: 3000, peso: 2.0, tipo: "Arma de asta 1 mano / Arrojadiza", habilidades: ["armas_de_asta", "arrojadizas"], pifia: 4, critico_principal: "PE", critico_secundario: "-", alcance: "9 m", mod_bo_general: -10, mod_bo_malla_coraza: 0, mod_bo_otras_armaduras: 0, mod_especial_texto: "-10 BO, usable desde 1,5 m (con escudo: 1 mano; a 2 manos: +10 BO)" },
      { id: "alabarda", nombre: "Alabarda", abrev: "ab", precio: "14mp", precio_me: 14000, peso: 3.5, tipo: "Arma de asta a 2 manos", habilidades: ["armas_de_asta"], pifia: 7, critico_principal: "TA", critico_secundario: "PE", alcance: "-", mod_bo_general: -5, mod_bo_malla_coraza: 0, mod_bo_otras_armaduras: 0, mod_especial_texto: "-5 BO (usa tabla a 2 manos); se puede usar a partir de 1,5 m de distancia" },
      { id: "lanza_caballeria", nombre: "Lanza de caballería", abrev: "lc", precio: "5mp", precio_me: 5000, peso: 5.0, tipo: "Arma de asta a 2 manos", habilidades: ["armas_de_asta"], pifia: 7, critico_principal: "PE", critico_secundario: "DE", alcance: "-", mod_bo_general: 15, mod_bo_malla_coraza: 0, mod_bo_otras_armaduras: 0, mod_especial_texto: "+15 BO (usa tabla a 2 manos); se recibe un crítico 'B' si hay pifia" },
      { id: "arco_compuesto", nombre: "Arco compuesto", abrev: "acp", precio: "17mp", precio_me: 17000, peso: 1.5, tipo: "Proyectiles", habilidades: ["proyectiles"], pifia: 4, critico_principal: "PE", critico_secundario: "-", alcance: "22,5 m*", mod_bo_general: 0, mod_bo_malla_coraza: 0, mod_bo_otras_armaduras: 0, mod_especial_texto: "Carga (1 asalto), o recarga (0 asaltos) con -25 a la BO" },
      { id: "arco_largo", nombre: "Arco largo", abrev: "al", precio: "10mp", precio_me: 10000, peso: 1.5, tipo: "Proyectiles", habilidades: ["proyectiles"], pifia: 5, critico_principal: "PE", critico_secundario: "-", alcance: "30 m*", mod_bo_general: 0, mod_bo_malla_coraza: 0, mod_bo_otras_armaduras: 0, mod_especial_texto: "Carga (1 asalto), o recarga (0 asaltos) con -35 a la BO" },
      { id: "arco_corto", nombre: "Arco corto", abrev: "ac", precio: "6mp", precio_me: 6000, peso: 1.0, tipo: "Proyectiles", habilidades: ["proyectiles"], pifia: 4, critico_principal: "PE", critico_secundario: "-", alcance: "18 m*", mod_bo_general: 0, mod_bo_malla_coraza: 0, mod_bo_otras_armaduras: 0, mod_especial_texto: "Carga (1 asalto), o recarga (0 asaltos) con -10 a la BO" },
      { id: "ballesta", nombre: "Ballesta", abrev: "bs", precio: "25mp", precio_me: 25000, peso: 4.0, tipo: "Proyectiles", habilidades: ["proyectiles"], pifia: 5, critico_principal: "PE", critico_secundario: "-", alcance: "27 m", mod_bo_general: 0, mod_bo_malla_coraza: 0, mod_bo_otras_armaduras: 0, mod_especial_texto: "Carga (2 asaltos); +20 BO hasta a 15 m de distancia" },
      { id: "honda", nombre: "Honda", abrev: "ho", precio: "9mb", precio_me: 900, peso: 0.5, tipo: "Proyectiles", habilidades: ["proyectiles"], pifia: 6, critico_principal: "AP(D)", critico_secundario: "-", alcance: "15 m*", mod_bo_general: 0, mod_bo_malla_coraza: 0, mod_bo_otras_armaduras: 0, mod_especial_texto: "Carga (1 asalto); puede usarse con escudo" },
      { id: "boleadoras", nombre: "Boleadoras", abrev: "bo", precio: "5mp", precio_me: 5000, peso: 1.5, tipo: "Proyectiles", habilidades: ["proyectiles"], pifia: 7, critico_principal: "PR", critico_secundario: "AP(A)", alcance: "12 m", mod_bo_general: -5, mod_bo_malla_coraza: 0, mod_bo_otras_armaduras: 0, mod_especial_texto: "-5 BO; se recibe un crítico 'B' si hay pifia" }
    ];
  }

  function obtenerGradosHabilidad(habId) {
    return ((state.grados_adolescencia && state.grados_adolescencia[habId]) || 0)
      + ((state.grados_desarrollo && state.grados_desarrollo[habId]) || 0)
      + ((state.historial_grados_primaria && state.historial_grados_primaria[habId]) || 0);
  }

  /** Calcula la Bonificación Ofensiva (BO) base del personaje en una habilidad de armas dada. */
  function calcularBOHabilidadArma(habId) {
    const gTot = obtenerGradosHabilidad(habId);
    const bonoGrado = REGLAS_MERP.obtenerBonoGradoBT4(gTot, true);
    const caracKey = (habId === "arrojadizas" || habId === "proyectiles") ? "agilidad" : "fuerza";
    const bonoCarac = (state.caracteristicas && state.caracteristicas[caracKey] && state.caracteristicas[caracKey].bono_total) || 0;
    const bProf = state.bonificaciones_profesion || {};
    const nivel = Math.max(1, (state.datos_generales && state.datos_generales.nivel) || 1);
    let esp2 = 0;
    if (bProf[habId]) esp2 += bProf[habId] * nivel;
    else if (bProf.armas) esp2 += bProf.armas * nivel;
    if (state.bonos_objeto && state.bonos_objeto[habId]) esp2 += state.bonos_objeto[habId];
    if (state.historial_bonos_habilidades) {
      if (state.historial_bonos_habilidades[habId]) esp2 += state.historial_bonos_habilidades[habId];
      if (state.historial_bonos_habilidades.bo_todas) esp2 += state.historial_bonos_habilidades.bo_todas;
    }
    if (state.equipo_protector && state.equipo_protector.brazales) esp2 -= 5;
    const esp1Racial = obtenerBonoRacialHabilidad(habId, "armas", "BO");
    const totalBO = bonoGrado + bonoCarac + esp1Racial + esp2;
    return { gTot, bonoGrado, bonoCarac, esp1: esp1Racial, esp2, totalBO };
  }

  function puedeElegirArmaInicial(armaObj) {
    if (!armaObj || !Array.isArray(armaObj.habilidades)) return false;
    return armaObj.habilidades.some(hId => obtenerGradosHabilidad(hId) >= 1);
  }

  function formatearMonedasME(totalMe) {
    const signo = totalMe < 0 ? "-" : "";
    let rem = Math.abs(Math.round(totalMe));
    if (rem === 0) return "0 me";
    const mo = Math.floor(rem / 10000); rem %= 10000;
    const mp = Math.floor(rem / 1000); rem %= 1000;
    const mb = Math.floor(rem / 100); rem %= 100;
    const mc = Math.floor(rem / 10); rem %= 10;
    const me = rem;
    const partes = [];
    if (mo > 0) partes.push(`${mo} mo`);
    if (mp > 0) partes.push(`${mp} mp`);
    if (mb > 0) partes.push(`${mb} mb`);
    if (mc > 0) partes.push(`${mc} mc`);
    if (me > 0) partes.push(`${me} me`);
    return signo + partes.join(", ");
  }

  function obtenerCatalogoTiendaPorCategoria(catFiltro) {
    const st4 = REGLAS_MERP.tablaST4 || {};
    const st5 = REGLAS_MERP.tablaST5 || [];
    const grupos = [];

    if (!catFiltro || catFiltro === "todas" || catFiltro === "equipo_protector") {
      const items = (st4.equipo_protector || []).map(x => Object.assign({}, x, { cat: "equipo_protector" }));
      if (items.length) grupos.push({ label: "🛡️ Equipo Protector (ST-4)", items });
    }
    if (!catFiltro || catFiltro === "todas" || catFiltro === "armas") {
      const items = obtenerCatalogoArmasST4().map(x => Object.assign({}, x, { cat: "armas", puesto_sin_peso: false }));
      if (items.length) grupos.push({ label: "⚔️ Armas (ST-4)", items });
    }
    if (!catFiltro || catFiltro === "todas" || catFiltro === "accesorios") {
      const items = (st4.accesorios || []).map(x => Object.assign({}, x, { cat: "accesorios" }));
      if (items.length) grupos.push({ label: "🎒 Accesorios, Ropa y Suministros (ST-4)", items });
    }
    if (!catFiltro || catFiltro === "todas" || catFiltro === "transporte") {
      const items = (st4.transporte || []).map(x => Object.assign({}, x, { cat: "transporte", puesto_sin_peso: true }));
      if (items.length) grupos.push({ label: "🐎 Transporte y Monturas (ST-4)", items });
    }
    if (!catFiltro || catFiltro === "todas" || catFiltro === "hierbas") {
      const items = st5.map(x => Object.assign({}, x, { cat: "hierbas", puesto_sin_peso: true, nota: `${x.forma} — ${x.efecto}` }));
      if (items.length) grupos.push({ label: "🌿 Hierbas (ST-5)", items });
    }
    return grupos;
  }

  /** Calcula el presupuesto inicial en monedas de estaño (me), lo gastado y el saldo restante. */
  function calcularPresupuestoYRestanteME() {
    const moBase = 2;
    const moExtra = state.dinero_mo_extra || 0;
    const moInicialTotal = moBase + moExtra;
    const presupuestoMe = moInicialTotal * 10000;
    let gastoMe = 0;
    (state.equipo_comprado || []).forEach(it => {
      const cant = Math.max(1, parseInt(it.cantidad, 10) || 1);
      gastoMe += (it.precio_me || 0) * cant;
    });
    const restanteMe = presupuestoMe - gastoMe;
    return { moBase, moExtra, moInicialTotal, presupuestoMe, gastoMe, restanteMe };
  }

  /** Actualiza el botón '+ Comprar' según si el artículo seleccionado y la cantidad caben en el saldo restante. */
  function actualizarEstadoBotonCompra() {
    const selItem = document.getElementById("eq-shop-item-select");
    const inpQty = document.getElementById("eq-shop-qty-input");
    const btnBuy = document.getElementById("btn-eq-shop-buy");
    if (!btnBuy || !selItem) return;

    const { restanteMe } = calcularPresupuestoYRestanteME();
    const cant = Math.max(1, parseInt(inpQty ? inpQty.value : "1", 10) || 1);

    if (!selItem.value) {
      btnBuy.disabled = true;
      btnBuy.textContent = "🔒 Sin saldo suficiente";
      btnBuy.style.opacity = "0.6";
      btnBuy.style.cursor = "not-allowed";
      return;
    }

    const [catKey, itemId] = selItem.value.split("::");
    const grupos = obtenerCatalogoTiendaPorCategoria(catKey);
    let found = null;
    grupos.forEach(g => {
      const m = g.items.find(x => x.id === itemId);
      if (m) found = m;
    });

    const costeTotalMe = found ? ((found.precio_me || 0) * cant) : Infinity;
    if (!found || costeTotalMe > restanteMe) {
      btnBuy.disabled = true;
      btnBuy.textContent = `🔒 Sin saldo (${formatearMonedasME(costeTotalMe)})`;
      btnBuy.style.opacity = "0.6";
      btnBuy.style.cursor = "not-allowed";
    } else {
      btnBuy.disabled = false;
      btnBuy.textContent = `+ Comprar (${formatearMonedasME(costeTotalMe)})`;
      btnBuy.style.opacity = "1";
      btnBuy.style.cursor = "pointer";
    }
  }

  function construirNotaArmaST4(arma) {
    if (!arma) return "";
    const critTxt = arma.critico_secundario && arma.critico_secundario !== "-"
      ? `${arma.critico_principal} / 2º: ${arma.critico_secundario}`
      : (arma.critico_principal || "-");
    const partes = [
      arma.tipo || "Arma",
      `Pifia: 1-${arma.pifia || 1}`,
      `Crít.: ${critTxt}`
    ];
    if (arma.alcance && arma.alcance !== "-") partes.push(`Alc.: ${arma.alcance}`);
    if (arma.mod_especial_texto) partes.push(arma.mod_especial_texto);
    return partes.join(" · ");
  }

  function describirBOArmaEnSelector(arma) {
    if (!arma) return "";
    const fmtBO = val => `${val >= 0 ? "+" : ""}${val}`;
    const habPrim = (arma.habilidades && arma.habilidades[0]) || "de_filo";
    const esArrojadiza = (arma.habilidades || []).includes("arrojadizas");
    const datosPrim = calcularBOHabilidadArma(habPrim);
    const datosArroj = esArrojadiza ? calcularBOHabilidadArma("arrojadizas") : null;
    const modGen = arma.mod_bo_general || 0;
    const boPrimEfectiva = datosPrim.totalBO + modGen;
    const boArrojEfectiva = datosArroj ? (datosArroj.totalBO + modGen) : null;
    const nomPrim = HAB_ARMAS_NOMBRES[habPrim] || habPrim;
    const extraArroj = datosArroj ? ` | Arrojadiza ${datosArroj.gTot} gr.: ${fmtBO(boArrojEfectiva)} BO` : "";
    return `${nomPrim} ${datosPrim.gTot} gr.: ${fmtBO(boPrimEfectiva)} BO${extraArroj}`;
  }

  function obtenerCapacidadTransporteKg(item) {
    if (!item) return 0;
    if (typeof item.capacidad_kg === "number" && item.capacidad_kg > 0) return item.capacidad_kg;
    const lista = (REGLAS_MERP.tablaST4 && REGLAS_MERP.tablaST4.transporte) || [];
    const def = lista.find(t => t.id === item.id);
    const texto = (def && def.nota) || item.nota || "";
    const m = texto.match(/Cap\.\s*(\d+(?:[.,]\d+)?)\s*kg/i);
    if (m) return parseFloat(m[1].replace(",", ".")) || 0;
    return item.cat === "transporte" ? 100 : 0;
  }

  function poblarSelectorTienda() {
    const selCat = document.getElementById("eq-shop-cat-select");
    const selItem = document.getElementById("eq-shop-item-select");
    if (!selItem) return;
    const catVal = selCat ? selCat.value : "todas";
    const prevVal = selItem.value;
    const grupos = obtenerCatalogoTiendaPorCategoria(catVal);
    const { restanteMe } = calcularPresupuestoYRestanteME();

    selItem.innerHTML = grupos.map(g => `
      <optgroup label="${g.label}">
        ${g.items.map(it => {
      const pesoTxt = it.cat === "transporte"
        ? `Cap. ${obtenerCapacidadTransporteKg(it)} kg`
        : (it.puesto_sin_peso ? `${it.peso} kg (0 kg puesto)` : `${it.peso} kg`);
      const extraArma = it.cat === "armas" ? ` — ${describirBOArmaEnSelector(it)}` : "";
      const asequible = (it.precio_me || 0) <= restanteMe;
      const disAttr = asequible ? "" : " disabled";
      const lockPrefix = asequible ? "" : "🔒 ";
      const lockSuffix = asequible ? "" : " — Sin saldo suficiente";
      return `<option value="${it.cat}::${it.id}"${disAttr}>${lockPrefix}${it.nombre} — ${it.precio} (${pesoTxt})${extraArma}${lockSuffix}</option>`;
    }).join("")}
      </optgroup>
    `).join("");

    const prevOption = prevVal ? Array.from(selItem.options).find(o => o.value === prevVal && !o.disabled) : null;
    if (prevOption) {
      selItem.value = prevVal;
    } else {
      const firstEnabled = Array.from(selItem.options).find(o => !o.disabled);
      selItem.value = firstEnabled ? firstEnabled.value : "";
    }
    actualizarEstadoBotonCompra();
  }

  /** Recalcula y muestra el panel de equipo inicial, armaduras gratuitas, tienda ST-4/ST-5 y peso cargado. */
  function actualizarEquipoInicial() {
    if (!state.armas_inicio) state.armas_inicio = { arma1: "", arma2: "" };
    if (!Array.isArray(state.equipo_comprado)) state.equipo_comprado = [];

    // 0. Garantizar que las compras nunca superen el presupuesto disponible (p.ej. si se quitó dinero extra del Historial)
    let { moBase, moExtra, moInicialTotal, presupuestoMe, gastoMe, restanteMe } = calcularPresupuestoYRestanteME();
    while (gastoMe > presupuestoMe && state.equipo_comprado.length > 0) {
      const last = state.equipo_comprado[state.equipo_comprado.length - 1];
      const precioUnit = last.precio_me || 0;
      const cant = Math.max(1, parseInt(last.cantidad, 10) || 1);
      if (cant > 1 && precioUnit > 0) {
        last.cantidad = cant - 1;
      } else {
        state.equipo_comprado.pop();
      }
      ({ moBase, moExtra, moInicialTotal, presupuestoMe, gastoMe, restanteMe } = calcularPresupuestoYRestanteME());
    }

    // 1. Armaduras gratuitas (Bonificación de MM >= +10) y Selector de Armadura
    const gratis = calcularArmadurasGratis();
    const banner = document.getElementById("eq-armadura-gratis-banner");
    const bannerN = document.getElementById("eq-armadura-no-gratis-banner");
    const textoEl = document.getElementById("eq-armadura-gratis-texto");
    const btnsEl = document.getElementById("eq-armadura-gratis-btns");
    const selArm = document.getElementById("eq-armadura-select");

    if (selArm) {
      const armActual = (state.equipo_protector && state.equipo_protector.armadura) || "Sin armadura";
      let armActualValida = false;

      selArm.innerHTML = ARMADURAS_META.map(meta => {
        const info = calcularDatosArmaduraMM(meta);
        const comprada = tieneArmaduraComprada(meta.label);
        const permitida = info.esGratis || comprada;
        if (meta.label === armActual && permitida) {
          armActualValida = true;
        }
        let textoOpt = meta.label;
        const bonoSigno = `${info.bonoTotalMM >= 0 ? '+' : ''}${info.bonoTotalMM}`;
        if (meta.id === "sin_armadura") {
          textoOpt = `Sin armadura (Gratis — ${info.gTot} gr., Bono MM ${bonoSigno})`;
        } else if (info.esGratis) {
          const notaGrebas = info.bonoSinGrebas !== info.bonoTotalMM
            ? `Bono MM ${bonoSigno} c/grebas (${info.bonoSinGrebas >= 0 ? '+' : ''}${info.bonoSinGrebas} base ≥ +10)`
            : `Bono MM ${bonoSigno} ≥ +10`;
          textoOpt = `${meta.label} — ✓ GRATIS (${info.gTot} gr., ${notaGrebas})`;
        } else if (comprada) {
          textoOpt = `${meta.label} — ✓ Comprada en ST-4 (${meta.precio}, Bono MM ${bonoSigno})`;
        } else {
          textoOpt = `${meta.label} — 🔒 Bono MM ${bonoSigno} < +10 (Requiere ≥ +10 o comprar por ${meta.precio})`;
        }
        const selectedAttr = (meta.label === armActual && permitida) ? " selected" : "";
        const disabledAttr = permitida ? "" : " disabled";
        return `<option value="${meta.label}"${selectedAttr}${disabledAttr}>${textoOpt}</option>`;
      }).join("");

      if (!armActualValida && !state.armadura_cargada_servidor) {
        state.equipo_protector.armadura = "Sin armadura";
        selArm.value = "Sin armadura";
      } else {
        selArm.value = state.equipo_protector.armadura || "Sin armadura";
      }
    }

    if (gratis.length > 0) {
      if (banner) banner.style.display = "";
      if (bannerN) bannerN.style.display = "none";
      if (textoEl) {
        textoEl.textContent = gratis.map(a => `${a.label} (${a.gTot} gr., Bono MM +${a.bono})`).join(" • ");
      }
      if (btnsEl) {
        btnsEl.innerHTML = gratis.map(a => {
          const activa = state.equipo_protector && state.equipo_protector.armadura === a.label;
          return `<button type="button" class="btn btn-sm ${activa ? 'btn-primary' : 'btn-secondary'} btn-equipar-arm-gratis" data-armadura="${a.label}" style="padding: 3px 9px; font-size: 11.5px;">
            ${activa ? `✓ ${a.label} equipada` : `🛡️ Equipar ${a.label} (Gratis)`}
          </button>`;
        }).join("");
        btnsEl.querySelectorAll(".btn-equipar-arm-gratis").forEach(btn => {
          btn.addEventListener("click", () => {
            state.equipo_protector.armadura = btn.dataset.armadura;
            state.armadura_manual_override = true;
            if (selArm) selArm.value = state.equipo_protector.armadura;
            recalcularTodo();
          });
        });
      }
    } else {
      if (banner) banner.style.display = "none";
      if (bannerN) bannerN.style.display = "";
      if (btnsEl) btnsEl.innerHTML = "";
    }

    // 1.b. Bloquear/Desbloquear Escudo, Yelmo, Brazales y Grebas según si se han comprado en ST-4
    ["escudo", "yelmo", "brazales", "grebas"].forEach(tipo => {
      const chk = document.getElementById(`eq-${tipo}-check`);
      const lbl = document.getElementById(`lbl-eq-${tipo}`);
      const stEl = document.getElementById(`eq-status-${tipo}`);
      const poseido = obtenerProtectorPoseido(tipo);

      if (!poseido.disponible) {
        if (state.equipo_protector) state.equipo_protector[tipo] = false;
        if (chk) {
          chk.checked = false;
          chk.disabled = true;
        }
        if (lbl) {
          lbl.style.opacity = "0.65";
          lbl.style.cursor = "not-allowed";
        }
        if (stEl) {
          stEl.textContent = poseido.etiqueta;
          stEl.style.color = "#92400e";
        }
      } else {
        if (chk) {
          chk.disabled = false;
          chk.checked = Boolean(state.equipo_protector && state.equipo_protector[tipo]);
        }
        if (lbl) {
          lbl.style.opacity = "1";
          lbl.style.cursor = "pointer";
        }
        if (stEl) {
          stEl.textContent = poseido.etiqueta;
          stEl.style.color = "#15803d";
        }
      }
    });

    // 2. Elección de las 2 Armas Normales Gratuitas (Tabla ST-4, requiere grado >= 1)
    const catalogoArmas = obtenerCatalogoArmasST4();
    const encontrarArma = (idOrSkill) => {
      if (!idOrSkill) return null;
      const porId = catalogoArmas.find(a => a.id === idOrSkill);
      if (porId) return porId;
      // Compatibilidad por si tenía guardado el id de una categoría (ej. 'de_filo')
      return catalogoArmas.find(a => Array.isArray(a.habilidades) && a.habilidades.includes(idOrSkill) && puedeElegirArmaInicial(a)) || null;
    };

    ["arma1", "arma2"].forEach(slotKey => {
      const armaObj = encontrarArma(state.armas_inicio[slotKey]);
      if (armaObj && puedeElegirArmaInicial(armaObj)) {
        state.armas_inicio[slotKey] = armaObj.id;
      } else if (state.armas_inicio[slotKey]) {
        state.armas_inicio[slotKey] = "";
      }
    });

    const fmtBO = (val) => `${val >= 0 ? '+' : ''}${val}`;

    const poblarSelectArma = (selId, valorActual) => {
      const sel = document.getElementById(selId);
      if (!sel) return;
      const habsOrden = ["de_filo", "contundentes", "a_dos_manos", "armas_de_asta", "proyectiles"];
      const vistas = new Set();
      let html = `<option value="">— Ninguna / Sin elegir —</option>`;

      habsOrden.forEach(habId => {
        const gHab = obtenerGradosHabilidad(habId);
        const gArroj = obtenerGradosHabilidad("arrojadizas");
        const armasGrupo = catalogoArmas.filter(a => {
          if (vistas.has(a.id)) return false;
          if (a.habilidades && a.habilidades[0] === habId) {
            vistas.add(a.id);
            return true;
          }
          return false;
        });
        if (!armasGrupo.length) return;

        const tieneArrojadizasEnGrupo = armasGrupo.some(a => (a.habilidades || []).includes("arrojadizas"));
        const subHeaderArroj = tieneArrojadizasEnGrupo ? ` | Arrojadizas: ${gArroj} gr.` : "";
        html += `<optgroup label="${HAB_ARMAS_NOMBRES[habId] || habId} (Tus grados: ${gHab}${subHeaderArroj})">`;
        armasGrupo.forEach(a => {
          const elegible = puedeElegirArmaInicial(a);
          const habPrim = (a.habilidades && a.habilidades[0]) || habId;
          const esArrojadiza = (a.habilidades || []).includes("arrojadizas");
          const datosPrim = calcularBOHabilidadArma(habPrim);
          const datosArroj = esArrojadiza ? calcularBOHabilidadArma("arrojadizas") : null;
          const modGen = a.mod_bo_general || 0;
          const boPrimEfectiva = datosPrim.totalBO + modGen;
          const boArrojEfectiva = datosArroj ? (datosArroj.totalBO + modGen) : null;

          const habReqTxt = (a.habilidades || []).map(h => HAB_ARMAS_NOMBRES[h] || h).join(" o ");
          const selAttr = a.id === valorActual && elegible ? " selected" : "";
          const disAttr = elegible ? "" : " disabled";

          let detalleGratis = "";
          if (elegible) {
            if (datosPrim.gTot >= 1 && datosArroj && datosArroj.gTot >= 1) {
              detalleGratis = `✓ Gratis (${HAB_ARMAS_NOMBRES[habPrim]} ${datosPrim.gTot} gr.: ${fmtBO(boPrimEfectiva)} BO | Arrojadiza ${datosArroj.gTot} gr.: ${fmtBO(boArrojEfectiva)} BO)`;
            } else if (datosPrim.gTot >= 1) {
              const extraArroj = datosArroj ? ` | Arrojadiza 0 gr.: ${fmtBO(boArrojEfectiva)} BO` : "";
              detalleGratis = `✓ Gratis por ${HAB_ARMAS_NOMBRES[habPrim]} (${datosPrim.gTot} gr.: ${fmtBO(boPrimEfectiva)} BO${extraArroj})`;
            } else if (datosArroj && datosArroj.gTot >= 1) {
              detalleGratis = `✓ Gratis por Arrojadizas (${datosArroj.gTot} gr., alc. ${a.alcance}: ${fmtBO(boArrojEfectiva)} BO | Cuerpo a cuerpo ${HAB_ARMAS_NOMBRES[habPrim]} 0 gr.: ${fmtBO(boPrimEfectiva)} BO)`;
            }
          }

          const labelOpt = elegible
            ? `${a.nombre} (${a.peso} kg) — ${detalleGratis}`
            : `🔒 ${a.nombre} (${a.peso} kg) — Requiere ≥ 1 grado en ${habReqTxt}`;
          html += `<option value="${a.id}"${selAttr}${disAttr}>${labelOpt}</option>`;
        });
        html += `</optgroup>`;
      });

      sel.innerHTML = html;
      sel.value = valorActual || "";
    };

    poblarSelectArma("eq-arma1-select", state.armas_inicio.arma1);
    poblarSelectArma("eq-arma2-select", state.armas_inicio.arma2);

    const arma1Obj = encontrarArma(state.armas_inicio.arma1);
    const arma2Obj = encontrarArma(state.armas_inicio.arma2);
    const pesoArmasInicio = (arma1Obj ? arma1Obj.peso : 0) + (arma2Obj ? arma2Obj.peso : 0);
    const badgePesoArmas = document.getElementById("eq-armas-inicio-peso-badge");
    if (badgePesoArmas) {
      badgePesoArmas.textContent = `Peso armas iniciales: ${pesoArmasInicio} kg`;
    }

    // 2.b. Renderizar Resumen de Ataque (BO según uso y modificadores CST-1 contra armaduras)
    const resumenArmasCont = document.getElementById("eq-armas-combate-resumen");
    if (resumenArmasCont) {
      const armasSeleccionadas = obtenerArmasPersonajeParaRS1(true);

      if (armasSeleccionadas.length === 0) {
        resumenArmasCont.innerHTML = `<div style="font-size: 12px; color: #785834; font-style: italic;">Selecciona tus armas iniciales arriba (o compra armas en la tienda ST-4) para ver sus Bonificaciones Ofensivas (BO) según modo de uso y sus modificadores contra cada tipo de armadura (Tabla CST-1, Pág. 168).</div>`;
      } else {
        const filasHtml = armasSeleccionadas.map(({ origen, arma, bonoMagico = 0, nombrePersonalizado = '' }) => {
          const habPrim = (arma.habilidades && arma.habilidades[0]) || "de_filo";
          const esArrojadiza = (arma.habilidades || []).includes("arrojadizas");
          const modGen = arma.mod_bo_general || 0;
          const modMalla = arma.mod_bo_malla_coraza || 0;
          const modOtras = arma.mod_bo_otras_armaduras || 0;
          const nomMostrar = nombrePersonalizado || arma.nombre;

          const renderModoUso = (habId, etiquetaModo) => {
            const d = calcularBOHabilidadArma(habId);
            const boBaseArma = d.totalBO + modGen + bonoMagico;
            const boVsOtras = boBaseArma + modOtras;
            const boVsMalla = boBaseArma + modMalla;
            const sinGradoWarn = d.gTot === 0 ? `<span style="color:#b91c1c; font-size:11px;">(0 gr. → penaliz. -25)</span>` : `<span style="color:#15803d; font-size:11px;">(${d.gTot} gr.)</span>`;
            const magPill = bonoMagico > 0 ? ` <span style="background:#fef3c7; color:#92400e; border:1px solid #f59e0b; border-radius:4px; padding:0 4px; font-size:10.5px; font-weight:600;">+${bonoMagico} arma mágica</span>` : '';

            let desgloseArmadura = `<strong>${fmtBO(boBaseArma)} BO</strong>${magPill}`;
            if (modMalla !== 0 || modOtras !== 0) {
              desgloseArmadura = `
                <span class="weapon-bo-pills">
                  <span>Base: <strong>${fmtBO(boBaseArma)} BO</strong>${magPill}</span>
                  <span class="weapon-armor-pill weapon-armor-pill-light">
                    vs Sin arm./Cuero: <strong>${fmtBO(boVsOtras)}</strong> (${fmtBO(modOtras)})
                  </span>
                  <span class="weapon-armor-pill weapon-armor-pill-heavy">
                    vs Malla/Coraza: <strong>${fmtBO(boVsMalla)}</strong> (${fmtBO(modMalla)})
                  </span>
                </span>
              `;
            }
            return `
              <div style="margin-bottom: 3px; line-height: 1.4;">
                <span style="font-weight: 600; color: #4a3520;">• ${etiquetaModo} (${HAB_ARMAS_NOMBRES[habId] || habId}):</span>
                ${sinGradoWarn} → ${desgloseArmadura}
              </div>
            `;
          };

          const etiquetaPrim = habId => habId === "proyectiles" ? `Disparo (${arma.alcance || '-'})` : "Cuerpo a cuerpo";
          let modosHtml = renderModoUso(habPrim, etiquetaPrim(habPrim));
          if (esArrojadiza) {
            modosHtml += renderModoUso("arrojadizas", `Lanzada / Arrojadiza (alcance ${arma.alcance || '-'})`);
          }

          const critTxt = arma.critico_secundario && arma.critico_secundario !== "-"
            ? `${arma.critico_principal} / 2º: ${arma.critico_secundario}`
            : (arma.critico_principal || "-");

          return `
            <tr style="border-bottom: 1px dashed #dccbb5;">
              <td style="padding: 6px;">
                <strong>${escapeHtmlSimple(nomMostrar)}</strong> <small style="color:#6b5744;">(${arma.peso} kg)</small>
                <div style="font-size: 11px; color: #785834;">${escapeHtmlSimple(origen)} • ${arma.tipo}</div>
              </td>
              <td style="padding: 6px;">${modosHtml}</td>
              <td style="padding: 6px; text-align: center; white-space: nowrap;">
                <div>Pifia: <strong>1-${arma.pifia || 1}</strong></div>
                <div style="font-size: 11px; color: #5c4328;">Crít.: <strong>${critTxt}</strong></div>
                <div style="font-size: 11px; color: #6b5744;">Alcance: <strong>${arma.alcance || "-"}</strong></div>
              </td>
              <td style="padding: 6px; font-size: 11.5px; color: #5c4328;">
                ${arma.mod_especial_texto || "Sin modificadores especiales"}
              </td>
            </tr>
          `;
        }).join("");

        resumenArmasCont.innerHTML = `
          <div style="background: #fffdf9; border: 1px solid #d6c4ac; border-radius: 5px; overflow-x: auto;">
            <div style="padding: 5px 8px; background: #f3eadc; border-bottom: 1px solid #d6c4ac; font-size: 12px; font-weight: 600; color: #4a3520;">
              ⚔️ Tabla CST-1 (Pág. 168) — Bonificaciones Ofensivas (BO) y Modificadores de Tus Armas (Iniciales y Compradas)
            </div>
            <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
              <thead>
                <tr style="border-bottom: 1px solid #e2d5c3; text-align: left; color: #5c4328; background: #faf6f0;">
                  <th style="padding: 5px 6px; width: 22%;">Arma</th>
                  <th style="padding: 5px 6px; width: 44%;">Bonificación Ofensiva (BO) según uso y armadura rival</th>
                  <th style="padding: 5px 6px; text-align: center; width: 12%;">Pifia / Crít.</th>
                  <th style="padding: 5px 6px; width: 22%;">Modificaciones Especiales (CST-1)</th>
                </tr>
              </thead>
              <tbody>${filasHtml}</tbody>
            </table>
          </div>
        `;
      }
    }

    // 3. Objetos especiales del Historial (CGT-2)
    const boxHistObj = document.getElementById("eq-historial-objetos-box");
    const listHistObj = document.getElementById("eq-historial-objetos-list");
    const objetosHistorial = (state.elecciones_historial || [])
      .filter(s => s.tipo === "objetos_especiales")
      .map(s => s.nombre_obj || "Objeto mágico especial");

    if (boxHistObj && listHistObj) {
      if (objetosHistorial.length > 0) {
        boxHistObj.style.display = "";
        listHistObj.textContent = objetosHistorial.join(" • ");
      } else {
        boxHistObj.style.display = "none";
        listHistObj.textContent = "";
      }
    }

    // 4. Monedero (2 mo base + Historial - Compras), Tienda y Tabla de Compras
    ({ moBase, moExtra, moInicialTotal, presupuestoMe, gastoMe, restanteMe } = calcularPresupuestoYRestanteME());
    let pesoCompradoTransportado = 0;

    (state.equipo_comprado || []).forEach(it => {
      const cant = Math.max(1, parseInt(it.cantidad, 10) || 1);
      if (!it.puesto) {
        pesoCompradoTransportado += (parseFloat(it.peso) || 0) * cant;
      }
    });

    // Actualizar opciones asequibles en la tienda según el saldo restante actual
    poblarSelectorTienda();

    if (!state.monedas_manual_override) {
      const remPos = Math.max(0, restanteMe);
      state.monedas.mo = Math.floor(remPos / 10000);
      state.monedas.mp = Math.floor((remPos % 10000) / 1000);
      state.monedas.mb = Math.floor((remPos % 1000) / 100);
      state.monedas.mc = Math.floor((remPos % 100) / 10);
      state.monedas.me = remPos % 10;
    }

    const elDinIni = document.getElementById("eq-dinero-inicial-disp");
    const elDinHist = document.getElementById("eq-dinero-hist-note");
    const elDinGas = document.getElementById("eq-dinero-gastado-disp");
    const elDinRes = document.getElementById("eq-dinero-restante-disp");
    const elPills = document.getElementById("eq-monedas-desglose-pills");

    if (elDinIni) elDinIni.textContent = `${moInicialTotal} mo`;
    if (elDinHist) elDinHist.textContent = moExtra > 0 ? `(2 mo base + ${moExtra} mo Historial)` : `(2 mo base)`;
    if (elDinGas) elDinGas.textContent = formatearMonedasME(gastoMe);
    if (elDinRes) {
      elDinRes.textContent = formatearMonedasME(restanteMe);
      elDinRes.style.color = restanteMe < 0 ? "#b91c1c" : "";
    }
    if (elPills) {
      const m = state.monedas || {};
      const badges = [
        { k: "MO", v: m.mo || 0, bg: "#fef3c7", bd: "#f59e0b", col: "#92400e" },
        { k: "MP", v: m.mp || 0, bg: "#f1f5f9", bd: "#94a3b8", col: "#334155" },
        { k: "MB", v: m.mb || 0, bg: "#ffedd5", bd: "#d97706", col: "#7c2d12" },
        { k: "MC", v: m.mc || 0, bg: "#fee2e2", bd: "#f87171", col: "#7f1d1d" },
        { k: "ME", v: m.me || 0, bg: "#f3f4f6", bd: "#9ca3af", col: "#374151" }
      ];
      elPills.innerHTML = badges.map(b =>
        `<span style="padding: 2px 7px; border-radius: 4px; background: ${b.bg}; border: 1px solid ${b.bd}; color: ${b.col}; font-weight: 600;">${b.v} ${b.k}</span>`
      ).join("");
    }

    // Renderizar tabla de artículos comprados
    const emptyEl = document.getElementById("eq-comprados-empty");
    const wrapEl = document.getElementById("eq-comprados-table-wrap");
    const tbodyEl = document.getElementById("eq-comprados-tbody");

    if (tbodyEl && emptyEl && wrapEl) {
      if (!state.equipo_comprado || state.equipo_comprado.length === 0) {
        emptyEl.style.display = "";
        wrapEl.style.display = "none";
        tbodyEl.innerHTML = "";
      } else {
        emptyEl.style.display = "none";
        wrapEl.style.display = "";
        tbodyEl.innerHTML = state.equipo_comprado.map((it, idx) => {
          const cant = Math.max(1, parseInt(it.cantidad, 10) || 1);
          const costeTotTxt = formatearMonedasME((it.precio_me || 0) * cant);
          const esTransporte = it.cat === "transporte";
          const pesoTot = Math.round(((parseFloat(it.peso) || 0) * cant) * 100) / 100;
          const capTot = esTransporte ? Math.round(obtenerCapacidadTransporteKg(it) * cant * 100) / 100 : 0;
          const pesoMostrado = esTransporte
            ? `<span style="color:#15803d;" title="Montura/transporte capaz de cargar equipo">Cap. ${capTot} kg</span>`
            : (it.puesto ? `<span style="color:#15803d;" title="Puesto o en montura: 0 kg para carga">0 kg <small>(puesto)</small></span>` : `<strong>${pesoTot} kg</strong>`);
          const armaRef = it.cat === "armas" ? catalogoArmas.find(a => a.id === it.id) : null;
          const notaMostrada = it.nota || (armaRef ? construirNotaArmaST4(armaRef) : "");
          const celdaCargaHtml = esTransporte
            ? `<span style="color:#15803d; font-size:11.5px; font-weight:600;" title="Lleva la carga del personaje">🐎 Montura/Transp.</span>`
            : `<label style="font-size: 11.5px; cursor: pointer; display: inline-flex; align-items: center; gap: 4px;">
                  <input type="checkbox" class="chk-eq-carga" data-idx="${idx}" ${!it.puesto ? "checked" : ""}>
                  <span>${!it.puesto ? "En carga" : "Puesto"}</span>
                </label>`;
          const puedeSumar = (it.precio_me || 0) <= restanteMe;
          const plusDisabledAttr = puedeSumar ? "" : ` disabled title="Sin saldo suficiente"`;
          const plusStyleExtra = puedeSumar ? "" : " opacity: 0.45; cursor: not-allowed;";
          return `
            <tr style="border-bottom: 1px dashed #e5d5c0;">
              <td style="padding: 5px 6px;">
                <strong>${it.nombre}</strong>
                ${notaMostrada ? `<div style="font-size: 11px; color: #785834;">${notaMostrada}</div>` : ""}
              </td>
              <td style="padding: 5px 6px; text-align: center;">
                <div style="display: inline-flex; align-items: center; gap: 4px;">
                  <button type="button" class="btn-Step btn-eq-qty-minus" data-idx="${idx}" style="width: 22px; height: 22px; line-height: 1;">−</button>
                  <strong style="min-width: 18px; text-align: center;">${cant}</strong>
                  <button type="button" class="btn-Step btn-eq-qty-plus" data-idx="${idx}"${plusDisabledAttr} style="width: 22px; height: 22px; line-height: 1;${plusStyleExtra}">+</button>
                </div>
              </td>
              <td style="padding: 5px 6px; text-align: right;">${costeTotTxt}</td>
              <td style="padding: 5px 6px; text-align: right;">${pesoMostrado}</td>
              <td style="padding: 5px 6px; text-align: center;">
                ${celdaCargaHtml}
              </td>
              <td style="padding: 5px 6px; text-align: center;">
                <button type="button" class="btn-eq-del" data-idx="${idx}" title="Eliminar" style="background: none; border: none; color: #b91c1c; font-weight: bold; cursor: pointer; font-size: 14px;">✕</button>
              </td>
            </tr>
          `;
        }).join("");

        tbodyEl.querySelectorAll(".btn-eq-qty-minus").forEach(btn => {
          btn.addEventListener("click", () => {
            const idx = parseInt(btn.dataset.idx, 10);
            if (!state.equipo_comprado[idx]) return;
            if (state.equipo_comprado[idx].cantidad > 1) {
              state.equipo_comprado[idx].cantidad -= 1;
            } else {
              state.equipo_comprado.splice(idx, 1);
            }
            state.peso_manual_override = false;
            state.inventario_manual_override = false;
            state.monedas_manual_override = false;
            recalcularTodo();
          });
        });

        tbodyEl.querySelectorAll(".btn-eq-qty-plus").forEach(btn => {
          btn.addEventListener("click", () => {
            const idx = parseInt(btn.dataset.idx, 10);
            const item = state.equipo_comprado[idx];
            if (!item) return;
            const { restanteMe: dispMe } = calcularPresupuestoYRestanteME();
            if ((item.precio_me || 0) > dispMe) return;
            item.cantidad = (item.cantidad || 1) + 1;
            state.peso_manual_override = false;
            state.inventario_manual_override = false;
            state.monedas_manual_override = false;
            recalcularTodo();
          });
        });

        tbodyEl.querySelectorAll(".chk-eq-carga").forEach(chk => {
          chk.addEventListener("change", () => {
            const idx = parseInt(chk.dataset.idx, 10);
            const item = state.equipo_comprado[idx];
            if (!item) return;
            item.puesto = !chk.checked;
            if (item.tipo_protector && ["yelmo", "brazales", "grebas"].includes(item.tipo_protector)) {
              state.equipo_protector[item.tipo_protector] = item.puesto;
              sincronizarDOMCombateYEquipo();
            }
            state.peso_manual_override = false;
            recalcularTodo();
          });
        });

        tbodyEl.querySelectorAll(".btn-eq-del").forEach(btn => {
          btn.addEventListener("click", () => {
            const idx = parseInt(btn.dataset.idx, 10);
            const removed = state.equipo_comprado.splice(idx, 1)[0];
            if (removed && removed.tipo_protector) {
              if (removed.tipo_protector === "escudo") state.equipo_protector.escudo = false;
              if (removed.tipo_protector === "yelmo") state.equipo_protector.yelmo = false;
              if (removed.tipo_protector === "brazales") state.equipo_protector.brazales = false;
              if (removed.tipo_protector === "grebas") state.equipo_protector.grebas = false;
              sincronizarDOMCombateYEquipo();
            }
            state.peso_manual_override = false;
            state.inventario_manual_override = false;
            state.monedas_manual_override = false;
            recalcularTodo();
          });
        });
      }
    }

    // 6. Calcular Peso Cargado Automático (con descarga en Montura/Transporte si existe) y Sincronizar Inventario
    const escudoCompradoEnLista = (state.equipo_comprado || []).some(it => it.id === "escudo" && !it.puesto);
    const pesoEscudoCheckbox = (state.equipo_protector && state.equipo_protector.escudo && !escudoCompradoEnLista) ? 7.5 : 0;
    const pesoEquipoBruto = Math.round((pesoArmasInicio + pesoEscudoCheckbox + pesoCompradoTransportado) * 100) / 100;

    const transportesComprados = (state.equipo_comprado || []).filter(it => it.cat === "transporte" && (it.cantidad || 1) > 0);
    const capacidadTotalTransporte = transportesComprados.reduce((acc, it) => {
      const cant = Math.max(1, parseInt(it.cantidad, 10) || 1);
      return acc + obtenerCapacidadTransporteKg(it) * cant;
    }, 0);
    const usarTransporteParaCarga = transportesComprados.length > 0 && state.carga_en_transporte !== false;
    const pesoEnTransporte = usarTransporteParaCarga ? Math.min(pesoEquipoBruto, capacidadTotalTransporte) : 0;
    const pesoTotalCalculado = Math.max(0, Math.round((pesoEquipoBruto - pesoEnTransporte) * 100) / 100);

    const elDesglosePeso = document.getElementById("eq-peso-desglose-texto");
    if (elDesglosePeso) {
      const baseDesglose = `Desglose automático (Pág. 36): Armas iniciales <strong>${pesoArmasInicio} kg</strong> + Escudo <strong>${escudoCompradoEnLista ? "incl." : `${pesoEscudoCheckbox} kg`}</strong> + Suministros transportados <strong>${Math.round(pesoCompradoTransportado * 100) / 100} kg</strong> = <strong>${pesoEquipoBruto} kg</strong> <em>(Armadura y ropa puesta = 0 kg)</em>.`;
      if (transportesComprados.length > 0) {
        const nombresTransp = transportesComprados.map(t => `${t.nombre}${(t.cantidad || 1) > 1 ? ` x${t.cantidad}` : ""}`).join(", ");
        const resumenTransp = usarTransporteParaCarga
          ? `Carga en montura/transporte (${nombresTransp}, cap. ${capacidadTotalTransporte} kg): <strong>−${Math.round(pesoEnTransporte * 100) / 100} kg</strong> → Peso sobre el personaje: <strong>${pesoTotalCalculado} kg</strong>.`
          : `Transporte disponible (${nombresTransp}, cap. ${capacidadTotalTransporte} kg) sin cargar equipo encima → Peso sobre el personaje: <strong>${pesoTotalCalculado} kg</strong>.`;
        elDesglosePeso.innerHTML = `${baseDesglose}
          <div style="margin-top: 5px; padding: 5px 8px; background: #ecfdf5; border: 1px solid #86efac; border-radius: 4px; color: #065f46;">
            <label style="display: flex; align-items: center; gap: 6px; cursor: pointer; font-weight: 600;">
              <input type="checkbox" id="chk-eq-carga-en-transporte" ${usarTransporteParaCarga ? "checked" : ""}>
              <span>🐎 Llevar la carga en montura/transporte (no cuenta para penalización por carga)</span>
            </label>
            <div style="margin-top: 2px; font-weight: 400;">${resumenTransp}</div>
          </div>`;
        const chkTransp = document.getElementById("chk-eq-carga-en-transporte");
        if (chkTransp) {
          chkTransp.addEventListener("change", e => {
            state.carga_en_transporte = Boolean(e.target.checked);
            state.peso_manual_override = false;
            recalcularTodo();
          });
        }
      } else {
        elDesglosePeso.innerHTML = baseDesglose;
      }
    }

    const haySeleccionEquipo = Boolean(arma1Obj || arma2Obj || (state.equipo_comprado && state.equipo_comprado.length > 0) || (state.equipo_protector && state.equipo_protector.escudo));
    if (!state.peso_manual_override && (haySeleccionEquipo || state.combate.peso_equipo === 0)) {
      state.combate.peso_equipo = pesoTotalCalculado;
      const elPesoInput = document.getElementById("input-peso-cargado");
      if (elPesoInput) elPesoInput.value = pesoTotalCalculado;
    }

    if (!state.inventario_manual_override && haySeleccionEquipo) {
      const lineasInv = [];
      objetosHistorial.forEach(o => lineasInv.push(`${o} (Historial)`));
      if (arma1Obj) lineasInv.push(`${arma1Obj.nombre} (${arma1Obj.peso} kg, arma inicial gratis)`);
      if (arma2Obj) lineasInv.push(`${arma2Obj.nombre} (${arma2Obj.peso} kg, arma inicial gratis)`);
      if (state.equipo_protector && state.equipo_protector.armadura && state.equipo_protector.armadura !== "Sin armadura") {
        lineasInv.push(`Armadura: ${state.equipo_protector.armadura} (puesta, 0 kg)`);
      }
      if (state.equipo_protector && state.equipo_protector.escudo && !escudoCompradoEnLista) {
        lineasInv.push(`Escudo (+25 BD, 7,5 kg)`);
      }
      (state.equipo_comprado || []).forEach(it => {
        const cant = Math.max(1, parseInt(it.cantidad, 10) || 1);
        const cantTxt = cant > 1 ? ` x${cant}` : "";
        if (it.cat === "transporte") {
          const capTotIt = Math.round(obtenerCapacidadTransporteKg(it) * cant * 100) / 100;
          lineasInv.push(`${it.nombre}${cantTxt} (montura/transporte, cap. ${capTotIt} kg)`);
        } else {
          const sufArma = it.cat === "armas" ? ", arma ST-4" : "";
          const pesoIt = it.puesto ? "puesto, 0 kg" : `${Math.round((parseFloat(it.peso) || 0) * cant * 100) / 100} kg`;
          lineasInv.push(`${it.nombre}${cantTxt} (${pesoIt}${sufArma})`);
        }
      });
      lineasInv.push(`Ropas, botas, capa, cinto y vainas (puestos, 0 kg)`);
      state.equipo_texto = lineasInv.join("\n");
      const elInvText = document.getElementById("eq-inventario-text");
      if (elInvText) elInvText.value = state.equipo_texto;
    }
  }

  function initPaso9Combate() {
    document.getElementById('btn-roll-pv-dice').addEventListener('click', () => {
      sincronizarTiradasPV(true);
      recalcularTodo();
    });

    document.getElementById('input-peso-cargado').addEventListener('input', e => {
      state.peso_manual_override = true;
      state.combate.peso_equipo = parseFloat(e.target.value) || 0;
      recalcularTodo();
    });

    document.getElementById('eq-armadura-select').addEventListener('change', e => {
      state.armadura_manual_override = true;
      state.equipo_protector.armadura = e.target.value;
      state.inventario_manual_override = false;
      recalcularTodo();
    });

    const selArma1 = document.getElementById('eq-arma1-select');
    if (selArma1) {
      selArma1.addEventListener('change', e => {
        if (!state.armas_inicio) state.armas_inicio = { arma1: "", arma2: "" };
        state.armas_inicio.arma1 = e.target.value;
        state.peso_manual_override = false;
        state.inventario_manual_override = false;
        recalcularTodo();
      });
    }

    const selArma2 = document.getElementById('eq-arma2-select');
    if (selArma2) {
      selArma2.addEventListener('change', e => {
        if (!state.armas_inicio) state.armas_inicio = { arma1: "", arma2: "" };
        state.armas_inicio.arma2 = e.target.value;
        state.peso_manual_override = false;
        state.inventario_manual_override = false;
        recalcularTodo();
      });
    }

    const selShopCat = document.getElementById('eq-shop-cat-select');
    if (selShopCat) {
      selShopCat.addEventListener('change', () => {
        poblarSelectorTienda();
      });
    }

    const selShopItem = document.getElementById('eq-shop-item-select');
    if (selShopItem) {
      selShopItem.addEventListener('change', () => {
        actualizarEstadoBotonCompra();
      });
    }

    const inpShopQty = document.getElementById('eq-shop-qty-input');
    if (inpShopQty) {
      inpShopQty.addEventListener('input', () => {
        actualizarEstadoBotonCompra();
      });
      inpShopQty.addEventListener('change', () => {
        actualizarEstadoBotonCompra();
      });
    }

    const btnShopBuy = document.getElementById('btn-eq-shop-buy');
    if (btnShopBuy) {
      btnShopBuy.addEventListener('click', () => {
        const selItem = document.getElementById('eq-shop-item-select');
        const inpQty = document.getElementById('eq-shop-qty-input');
        if (!selItem || !selItem.value) return;
        const [catKey, itemId] = selItem.value.split("::");
        const cant = Math.max(1, parseInt(inpQty ? inpQty.value : "1", 10) || 1);

        const grupos = obtenerCatalogoTiendaPorCategoria(catKey);
        let found = null;
        grupos.forEach(g => {
          const m = g.items.find(x => x.id === itemId);
          if (m) found = m;
        });
        if (!found) return;

        // No permitir comprar si el coste total supera el saldo restante
        const { restanteMe } = calcularPresupuestoYRestanteME();
        const costeTotalMe = (found.precio_me || 0) * cant;
        if (costeTotalMe > restanteMe) {
          actualizarEstadoBotonCompra();
          return;
        }

        if (!Array.isArray(state.equipo_comprado)) state.equipo_comprado = [];
        const existente = state.equipo_comprado.find(x => x.id === found.id && x.cat === found.cat);
        if (existente) {
          existente.cantidad = (existente.cantidad || 1) + cant;
        } else {
          const notaAuto = found.nota || (found.cat === "armas" ? construirNotaArmaST4(found) : "");
          state.equipo_comprado.push({
            id: found.id,
            cat: found.cat,
            nombre: found.nombre,
            precio: found.precio,
            precio_me: found.precio_me || 0,
            peso: found.peso || 0,
            cantidad: cant,
            puesto: Boolean(found.puesto_sin_peso),
            tipo_protector: found.tipo_protector || null,
            armadura_nombre: found.armadura_nombre || null,
            capacidad_kg: found.cat === "transporte" ? obtenerCapacidadTransporteKg(found) : null,
            nota: notaAuto
          });
          if (found.cat === "transporte") {
            state.carga_en_transporte = true;
          }
        }

        // Si compra una pieza de equipo protector, equiparla automáticamente
        if (found.tipo_protector === "escudo") state.equipo_protector.escudo = true;
        if (found.tipo_protector === "yelmo") state.equipo_protector.yelmo = true;
        if (found.tipo_protector === "brazales") state.equipo_protector.brazales = true;
        if (found.tipo_protector === "grebas") state.equipo_protector.grebas = true;
        if (found.tipo_protector === "armadura" && found.armadura_nombre) {
          state.equipo_protector.armadura = found.armadura_nombre;
          state.armadura_manual_override = true;
        }

        state.peso_manual_override = false;
        state.inventario_manual_override = false;
        state.monedas_manual_override = false;
        if (inpQty) inpQty.value = "1";
        sincronizarDOMCombateYEquipo();
        recalcularTodo();
      });
    }

    document.getElementById('eq-escudo-check').addEventListener('change', e => {
      state.equipo_protector.escudo = e.target.checked;
      state.peso_manual_override = false;
      state.inventario_manual_override = false;
      recalcularTodo();
    });

    document.getElementById('eq-yelmo-check').addEventListener('change', e => {
      state.equipo_protector.yelmo = e.target.checked;
      (state.equipo_comprado || []).forEach(it => {
        if (it.tipo_protector === "yelmo" || (it.id && it.id.startsWith("yelmo"))) {
          it.puesto = e.target.checked;
        }
      });
      state.peso_manual_override = false;
      recalcularTodo();
    });

    document.getElementById('eq-brazales-check').addEventListener('change', e => {
      state.equipo_protector.brazales = e.target.checked;
      (state.equipo_comprado || []).forEach(it => {
        if (it.tipo_protector === "brazales" || (it.id && it.id.startsWith("brazales"))) {
          it.puesto = e.target.checked;
        }
      });
      state.peso_manual_override = false;
      recalcularTodo();
    });

    document.getElementById('eq-grebas-check').addEventListener('change', e => {
      state.equipo_protector.grebas = e.target.checked;
      (state.equipo_comprado || []).forEach(it => {
        if (it.tipo_protector === "grebas" || (it.id && it.id.startsWith("grebas"))) {
          it.puesto = e.target.checked;
        }
      });
      state.peso_manual_override = false;
      recalcularTodo();
    });

    document.getElementById('eq-inventario-text').addEventListener('input', e => {
      state.inventario_manual_override = true;
      state.equipo_texto = e.target.value;
      recalcularTodo();
    });

    poblarSelectorTienda();
  }

  // =========================================================================
  // HOJA OFICIAL RS-1 (PÁG. 196) Y EXPORTACIÓN
  // =========================================================================
  function initPaso10RS1() {
    document.getElementById('btn-guardar-sheet').addEventListener('click', guardarPersonajeServidor);
    document.getElementById('btn-guardar-py').addEventListener('click', guardarPersonajeServidor);
    document.getElementById('btn-descargar-sheet').addEventListener('click', descargarPython);
    document.getElementById('btn-descargar-py').addEventListener('click', descargarPython);
    document.getElementById('btn-print-sheet').addEventListener('click', () => {
      renderizarHojaRS1();
      window.print();
    });
    document.getElementById('btn-imprimir-rs1').addEventListener('click', () => {
      renderizarHojaRS1();
      window.print();
    });

    const actualizarControlesModoRS1 = () => {
      const esPapel = state.rs1_modo === 'papel';
      const btnPdf = document.getElementById('btn-rs1-mode-pdf');
      const btnPapel = document.getElementById('btn-rs1-mode-papel');
      const optsPapel = document.getElementById('rs1-papel-opts');
      const hint = document.getElementById('rs1-mode-hint');
      const chkMarcar = document.getElementById('chk-rs1-marcar-grados');

      if (btnPdf) btnPdf.classList.toggle('active', !esPapel);
      if (btnPapel) btnPapel.classList.toggle('active', esPapel);
      if (optsPapel) optsPapel.style.display = esPapel ? 'inline-flex' : 'none';
      if (chkMarcar) chkMarcar.checked = state.rs1_marcar_grados_papel !== false;
      if (hint) {
        hint.innerHTML = esPapel
          ? '<strong>✏️ Modo Editable en Papel:</strong> Diseñado para imprimir en 2 páginas A4 y actualizar a lápiz en mesa: Nivel 1 completo, columna <strong>[NUEVO]</strong>, huecos <code>[ &nbsp; ]</code> y líneas para XP, PV/PP, armas, equipo y notas.'
          : '<strong>📄 Modo Completa (PDF / Móvil):</strong> Maquetación limpia con la estética del generador sin huecos vacíos ni casillas de papel. Legible en móvil y lista para guardar en PDF (máx. 2 páginas A4).';
      }
    };

    const btnModePdf = document.getElementById('btn-rs1-mode-pdf');
    const btnModePapel = document.getElementById('btn-rs1-mode-papel');
    const chkMarcarGrados = document.getElementById('chk-rs1-marcar-grados');

    if (btnModePdf) {
      btnModePdf.addEventListener('click', () => {
        state.rs1_modo = 'pdf';
        actualizarControlesModoRS1();
        renderizarHojaRS1();
      });
    }
    if (btnModePapel) {
      btnModePapel.addEventListener('click', () => {
        state.rs1_modo = 'papel';
        actualizarControlesModoRS1();
        renderizarHojaRS1();
      });
    }
    if (chkMarcarGrados) {
      chkMarcarGrados.addEventListener('change', e => {
        state.rs1_marcar_grados_papel = Boolean(e.target.checked);
        renderizarHojaRS1();
      });
    }
    actualizarControlesModoRS1();

    document.getElementById('btn-toggle-python-view').addEventListener('click', () => {
      const modal = document.getElementById('python-code-modal');
      const pre = document.getElementById('python-code-content');
      if (modal.style.display === 'none') {
        pre.textContent = generarCodigoPython();
        modal.style.display = 'block';
      } else {
        modal.style.display = 'none';
      }
    });

    document.getElementById('btn-close-python-view').addEventListener('click', () => {
      document.getElementById('python-code-modal').style.display = 'none';
    });

    const selGuardados = document.getElementById('select-guardados');
    if (selGuardados) {
      selGuardados.addEventListener('change', e => {
        if (e.target.value) {
          cargarPersonajeDesdeServidor(e.target.value);
        }
      });
    }

    const btnCargar = document.getElementById('btn-cargar-pj');
    if (btnCargar) {
      btnCargar.addEventListener('click', () => {
        const sel = document.getElementById('select-guardados');
        const arch = sel ? sel.value : "";
        if (arch) {
          cargarPersonajeDesdeServidor(arch);
        } else {
          alert("Selecciona un personaje guardado del desplegable para cargarlo.");
        }
      });
    }
  }

  // =========================================================================
  // CÁLCULO GENERAL Y RECALCULAR TODO
  // =========================================================================
  function recalcularTodo() {
    // 0. Recalcular efectos de historial (incrementos de características, grados, idiomas, dinero)
    recalcularHistorialEfectos();

    // 1. Calcular bonificaciones de características según BT-1 y BT-3
    CARACS_KEYS.forEach(c => {
      const stat = state.caracteristicas[c.key];
      const incHist = (state.historial_bonos_carac && state.historial_bonos_carac[c.key]) || 0;
      stat.inc_historial = incHist;
      if (stat.tirada_base === undefined) {
        stat.tirada_base = stat.valor !== undefined ? stat.valor : 50;
      }
      // Regla oficial CGT-2: el incremento aumenta directamente el valor de la característica
      // (única vía para alcanzar 101 o 102 en BT-1)
      stat.valor = stat.tirada_base + incHist;

      const bonoBT1 = REGLAS_MERP.obtenerBonoBT1(stat.valor);
      stat.bono_normal = bonoBT1.bono;

      // REGLAS MERP (Pág. 28, BT-1):
      // Solo Inteligencia (Esencia) o Intuición (Canalización) otorgan Puntos de Poder por nivel.
      // Fuerza, Agilidad, Constitución y Presencia NUNCA otorgan PP.
      if (c.key === 'inteligencia' || c.key === 'intuicion') {
        stat.pp = bonoBT1.pp;
      } else {
        stat.pp = 0;
      }

      stat.bono_total = stat.bono_normal + (stat.mod_raza || 0);

      const dBN = document.getElementById(`disp-bn-${c.key}`);
      const dBNNote = document.getElementById(`disp-bn-note-${c.key}`);
      const dMR = document.getElementById(`disp-mr-${c.key}`);
      const dBT = document.getElementById(`disp-bt-${c.key}`);

      if (dBN) dBN.textContent = `${stat.bono_normal >= 0 ? '+' : ''}${stat.bono_normal}`;
      if (dBNNote) {
        if (stat.inc_historial > 0) {
          dBNNote.textContent = `(por valor ${stat.valor})`;
          dBNNote.style.display = 'block';
        } else {
          dBNNote.textContent = '';
          dBNNote.style.display = 'none';
        }
      }
      if (dMR) dMR.textContent = `${stat.mod_raza >= 0 ? '+' : ''}${stat.mod_raza}`;
      if (dBT) dBT.textContent = `${stat.bono_total >= 0 ? '+' : ''}${stat.bono_total}`;

      const dArrow = document.getElementById(`disp-arrow-${c.key}`);
      if (dArrow) {
        dArrow.innerHTML = `➔ <strong>${stat.valor}</strong>`;
        dArrow.title = `Tirada ${stat.tirada_base} + ${stat.inc_historial} de Historial = Valor ${stat.valor}`;
      }
      const dPill = document.getElementById(`disp-pill-${c.key}`);
      if (dPill) {
        dPill.innerHTML = `✨ +${stat.inc_historial} Historial (Valor: <strong>${stat.valor}</strong>)`;
      }
    });

    actualizarBannerElfosPresencia();

    // Actualizar tarjeta dedicada de Puntos de Poder en Paso 4
    const s4DomBadge = document.getElementById('step4-pp-dominio-badge');
    const s4RectoraName = document.getElementById('step4-pp-rectora-name');
    const s4RectoraVal = document.getElementById('step4-pp-rectora-val');
    const s4RateDisp = document.getElementById('step4-pp-rate-disp');
    const s4NivelNum = document.getElementById('step4-pp-nivel-num');
    const s4TotalDisp = document.getElementById('step4-pp-total-disp');

    const domMagia = state.dominio_magia || "Canalización";
    const esEsencia = domMagia === "Esencia";
    const caracRectoraKey = esEsencia ? "inteligencia" : "intuicion";
    const statRectora = state.caracteristicas[caracRectoraKey] || { valor: 50, pp: 0 };
    const nivelPJ = state.datos_generales.nivel || 1;
    const ppTasa = statRectora.pp || 0;
    const ppTotalLvl = ppTasa * nivelPJ;

    if (s4DomBadge) s4DomBadge.textContent = domMagia;
    if (s4RectoraName) s4RectoraName.textContent = esEsencia ? "Inteligencia (INT)" : "Intuición (I)";
    if (s4RectoraVal) s4RectoraVal.textContent = `(Valor: ${statRectora.valor})`;
    if (s4RateDisp) s4RateDisp.textContent = `+${ppTasa} PP / nivel`;
    if (s4NivelNum) s4NivelNum.textContent = nivelPJ;
    if (s4TotalDisp) s4TotalDisp.textContent = `${ppTotalLvl} PP`;

    actualizarDominioMagiaUI();

    // Apariencia APA
    const bonoPre = state.caracteristicas.presencia.bono_total;
    const apVal = state.caracteristicas.apariencia.valor;
    const apTot = apVal + bonoPre;
    state.caracteristicas.apariencia.bono_presencia = bonoPre;
    state.caracteristicas.apariencia.total = apTot;

    const apBonoDisp = document.getElementById('ap-bono-pre-val');
    const apTotDisp = document.getElementById('ap-total-val');
    if (apBonoDisp) apBonoDisp.textContent = `${bonoPre >= 0 ? '+' : ''}${bonoPre}`;
    if (apTotDisp) apTotDisp.textContent = apTot;

    // 2. Puntos de Vida
    sincronizarTiradasPV(false);
    const gDF = (state.grados_adolescencia.desarrollo_fisico || 0) + (state.grados_desarrollo.desarrollo_fisico || 0) + (state.historial_grados_primaria.desarrollo_fisico || 0);
    const dfCount = document.getElementById('df-grados-count');
    if (dfCount) dfCount.textContent = `${gDF} (${gDF}d10)`;

    const sumaDados = (state.combate.tiradas_pv || []).reduce((a, b) => a + b, 0);
    const bonoResistencia = state.historial_resistencia_dolor ? (3 * (state.combate.tiradas_pv || []).length) : 0;
    const bonoDFExtra = (state.historial_bonos_habilidades && state.historial_bonos_habilidades.desarrollo_fisico) || 0;
    const bonoCON = state.caracteristicas.constitucion.bono_total;
    const baseVida = 5;
    const pvTotal = sumaDados + bonoResistencia + bonoDFExtra + bonoCON + baseVida;
    state.combate.puntos_vida = pvTotal;

    const elDadosSuma = document.getElementById('pv-dados-suma');
    const elResistSpan = document.getElementById('pv-resistencia-span');
    const elResistDisp = document.getElementById('pv-resistencia-disp');
    const elDfExtraSpan = document.getElementById('pv-dfextra-span');
    const elDfExtraDisp = document.getElementById('pv-dfextra-disp');
    const elBonoCON = document.getElementById('pv-bono-con-disp');
    const elFinalPV = document.getElementById('pv-final-total');

    if (elDadosSuma) elDadosSuma.textContent = sumaDados;
    if (elResistSpan) {
      elResistSpan.style.display = bonoResistencia > 0 ? 'inline' : 'none';
      if (elResistDisp) elResistDisp.textContent = `+${bonoResistencia}`;
    }
    if (elDfExtraSpan) {
      elDfExtraSpan.style.display = bonoDFExtra !== 0 ? 'inline' : 'none';
      if (elDfExtraDisp) elDfExtraDisp.textContent = `${bonoDFExtra >= 0 ? '+' : ''}${bonoDFExtra}`;
    }
    if (elBonoCON) elBonoCON.textContent = `${bonoCON >= 0 ? '+' : ''}${bonoCON}`;
    if (elFinalPV) elFinalPV.textContent = pvTotal;

    const pvDiceCont = document.getElementById('pv-dice-values');
    if (pvDiceCont) {
      pvDiceCont.innerHTML = (state.combate.tiradas_pv || []).map((d, idx) => `
        <span class="pv-die" title="Dado #${idx + 1}: ${d}${state.historial_resistencia_dolor ? ' (+3 Resistencia al dolor)' : ''}">
          ${d}${state.historial_resistencia_dolor ? '<small style="font-size:9px; color:#15803d; margin-left:1px;">+3</small>' : ''}
        </span>
      `).join('');
    }

    // 3. Puntos de Poder
    const caracPP = state.dominio_magia === "Esencia" ? "inteligencia" : "intuicion";
    const ppRate = state.caracteristicas[caracPP].pp || 0;
    const nivel = state.datos_generales.nivel || 1;
    const ppTotal = ppRate * nivel;
    state.combate.puntos_poder = ppTotal;

    const elDomName = document.getElementById('pp-dominio-name');
    const elNivelRate = document.getElementById('pp-nivel-rate');
    const elFinalPP = document.getElementById('pp-final-total');

    if (elDomName) elDomName.textContent = state.dominio_magia;
    if (elNivelRate) elNivelRate.textContent = ppRate;
    if (elFinalPP) elFinalPP.textContent = ppTotal;

    // 3.5. Equipo Inicial Gratuito (Sec. 3.71), Tienda ST-4/ST-5 y Monedero
    actualizarEquipoInicial();

    // 4. Carga y Penalizaciones (BT-5, con modificador climático Umli págs. 90-91)
    const pesoPJ = parseFloat(state.datos_generales.peso) || 75;
    const pesoEq = (state.combate && state.combate.peso_equipo !== undefined && state.combate.peso_equipo !== null) ? state.combate.peso_equipo : 0;
    const ap1Activo = obtenerApendice1Raza(state.raza);
    let penBT5 = REGLAS_MERP.obtenerPenalizacionCarga(pesoPJ, pesoEq);
    if (ap1Activo.efectos_luz_clima === "umli_temperatura" && penBT5 > 0) {
      if (state.clima_umli === "frio") {
        penBT5 = Math.floor(penBT5 / 2);
      } else if (state.clima_umli === "calor") {
        penBT5 = penBT5 * 2;
      }
    }
    state.combate.penalizacion_peso = penBT5;

    const fueBono = state.caracteristicas.fuerza.bono_total;
    let penCargaFinal = 0;
    if (penBT5 > 0) {
      // Sec. 3.72 y Tabla BT-5 (Pág. 37): FUE + (-penBT5), nunca puede ser mayor que 0
      penCargaFinal = Math.min(0, fueBono - penBT5);
    }
    state.combate.penalizacion_carga = penCargaFinal;

    const cFue = document.getElementById('carga-disp-fue');
    const cPen = document.getElementById('carga-disp-penal');
    const cTot = document.getElementById('carga-disp-tot');
    if (cFue) cFue.textContent = `${fueBono >= 0 ? '+' : ''}${fueBono}`;
    if (cPen) cPen.textContent = penBT5 > 0 ? `-${penBT5}` : "0";
    if (cTot) cTot.textContent = `${penCargaFinal}`;

    // 5. Bonificación Defensiva (BD)
    const bonoAGI = state.caracteristicas.agilidad.bono_total;
    const tieneEscudo = state.equipo_protector.escudo;
    const bonoEscudo = tieneEscudo ? 25 : 0;
    const bonoBdRacial = obtenerBonoRacialBD();
    const bonoBdObj = (state.bonos_objeto && state.bonos_objeto.bonificacion_defensiva) || 0;
    const bonoBdHist = (state.historial_bonos_habilidades && state.historial_bonos_habilidades.bonificacion_defensiva) || 0;
    const bdFinal = bonoAGI + bonoEscudo + bonoBdRacial + bonoBdObj + bonoBdHist;

    const elBdAgi = document.getElementById('bd-agi-disp');
    const elBdEsc = document.getElementById('bd-escudo-disp');
    const elBdRacWrap = document.getElementById('bd-racial-disp-wrap');
    const elBdRac = document.getElementById('bd-racial-disp');
    const elBdObjWrap = document.getElementById('bd-obj-disp-wrap');
    const elBdObj = document.getElementById('bd-obj-disp');
    const elBdTot = document.getElementById('bd-final-total');

    if (elBdAgi) elBdAgi.textContent = `${bonoAGI >= 0 ? '+' : ''}${bonoAGI}`;
    if (elBdEsc) elBdEsc.textContent = `${bonoEscudo >= 0 ? '+' : ''}${bonoEscudo}`;
    if (elBdRacWrap && elBdRac) {
      elBdRacWrap.style.display = bonoBdRacial !== 0 ? 'inline' : 'none';
      elBdRac.textContent = `${bonoBdRacial >= 0 ? '+' : ''}${bonoBdRacial}`;
    }
    if (elBdObjWrap && elBdObj) {
      elBdObjWrap.style.display = bonoBdObj !== 0 ? 'inline' : 'none';
      elBdObj.textContent = `${bonoBdObj >= 0 ? '+' : ''}${bonoBdObj}`;
    }
    if (elBdTot) elBdTot.textContent = `${bdFinal >= 0 ? '+' : ''}${bdFinal}`;

    // 6. Actualizar Modificadores Raciales en Combate, Habilidades, Sortilegios, RS-1 e Historia
    renderizarCajaCombateRacial();
    actualizarFormulaSortilegios();
    actualizarTotalesHabilidades();
    renderizarHojaRS1();
    actualizarResumenFactoresHistoria();
    syncModalHistoriaRS1();
  }

  function actualizarTotalesHabilidades() {
    sincronizarTiradasPV(false);
    const sumaDados = (state.combate.tiradas_pv || []).reduce((a, b) => a + b, 0);
    const bonoResistencia = state.historial_resistencia_dolor ? (3 * (state.combate.tiradas_pv || []).length) : 0;
    const bonoDFExtra = (state.historial_bonos_habilidades && state.historial_bonos_habilidades.desarrollo_fisico) || 0;
    const bonoCON = state.caracteristicas.constitucion.bono_total || 0;
    const baseVida = 5;
    const pvTotal = sumaDados + bonoResistencia + bonoDFExtra + bonoCON + baseVida;

    (REGLAS_MERP.habilidadesRS1 || []).forEach(cat => {
      const catKey = mapearCategoriaKey(cat.categoria);
      const bProf = state.bonificaciones_profesion || {};
      const nivel = Math.max(1, (state.datos_generales && state.datos_generales.nivel) || 1);

      cat.items.forEach(item => {
        const gAdol = state.grados_adolescencia[item.id] || 0;
        const gDes = state.grados_desarrollo[item.id] || 0;
        const gHist = state.historial_grados_primaria[item.id] || 0;
        const gTot = gAdol + gDes + gHist;

        let bonoGrado = REGLAS_MERP.obtenerBonoGrado(gTot, item.admiteGrados);
        const caracKey = item.carac;
        let bonoCarac = caracKey ? (state.caracteristicas[caracKey].bono_total || 0) : 0;

        let esp1 = calcularEsp1ItemHabilidad(item, catKey);
        let esp2 = 0;

        if (bProf[item.id]) esp2 += bProf[item.id] * nivel;
        else if (bProf[catKey]) esp2 += bProf[catKey] * nivel;

        if (state.bonos_objeto && state.bonos_objeto[item.id]) esp2 += state.bonos_objeto[item.id];

        if (state.historial_bonos_habilidades) {
          if (state.historial_bonos_habilidades[item.id]) esp2 += state.historial_bonos_habilidades[item.id];
          if ((catKey === "armas" || item.sufijo === "BO") && state.historial_bonos_habilidades['bo_todas']) esp2 += state.historial_bonos_habilidades['bo_todas'];
          if ((catKey === "mm" || item.sufijo === "MM") && state.historial_bonos_habilidades['mm_todas']) esp2 += state.historial_bonos_habilidades['mm_todas'];
        }

        if (item.id === "percepcion" && state.equipo_protector.yelmo) esp2 -= 5;
        if (catKey === "armas" && state.equipo_protector.brazales) esp2 -= 5;
        if (catKey === "mm" && state.equipo_protector.grebas) esp2 -= 5;

        let total = bonoGrado + bonoCarac + esp1 + esp2;
        if (item.id === "bonificacion_defensiva") {
          const objBd = (state.bonos_objeto && state.bonos_objeto.bonificacion_defensiva) || 0;
          esp2 = (state.equipo_protector.escudo ? 25 : 0) + ((state.historial_bonos_habilidades && state.historial_bonos_habilidades.bonificacion_defensiva) || 0);
          total = state.caracteristicas.agilidad.bono_total + esp1 + esp2 + objBd;
        } else if (item.id === "desarrollo_fisico") {
          bonoGrado = sumaDados + bonoResistencia;
          esp1 = baseVida;
          esp2 = bonoDFExtra;
          bonoCarac = bonoCON;
          total = pvTotal;
        } else if (item.id.startsWith("tr_")) {
          total = bonoCarac + esp1 + esp2;
        }

        const maxRango = obtenerLimiteRango(item);
        const alcanzaMax = maxRango !== undefined && gTot >= maxRango;

        const dTotG = document.getElementById(`disp-gtot-${item.id}`);
        const dBG = document.getElementById(`disp-bgrado-${item.id}`);
        const dPesp = document.getElementById(`disp-pesp-${item.id}`);
        const dBprof = document.getElementById(`disp-bprof-${item.id}`);
        const dBTot = document.getElementById(`disp-btot-${item.id}`);

        if (dTotG) {
          if (!item.admiteGrados) {
            dTotG.textContent = 'xx';
          } else if (maxRango !== undefined) {
            dTotG.textContent = `${gTot} / ${maxRango}`;
            dTotG.style.color = alcanzaMax ? '#b91c1c' : '';
          } else {
            dTotG.textContent = gTot;
            dTotG.style.color = '';
          }
        }

        if (dBG) {
          if (item.id === "desarrollo_fisico") {
            dBG.innerHTML = `<strong>${bonoGrado}</strong> <small style="color: #785834; font-size:11px;">(${gTot}d10${state.historial_resistencia_dolor ? '+3' : ''})</small>`;
          } else {
            dBG.textContent = item.admiteGrados ? `${bonoGrado >= 0 ? '+' : ''}${bonoGrado}` : 'xx';
          }
        }

        if (dPesp) {
          if (esp1 !== 0) {
            dPesp.innerHTML = `<span style="color: ${esp1 < 0 ? '#b91c1c' : '#15803d'}; font-weight: 600;">${esp1 >= 0 ? '+' : ''}${esp1}</span>`;
          } else {
            dPesp.innerHTML = `<span style="color: #9ca3af;">—</span>`;
          }
        }

        if (dBprof) {
          if (esp2 !== 0) {
            dBprof.innerHTML = `<span style="color: ${esp2 > 0 ? '#15803d' : '#b91c1c'}; font-weight: 600;">${esp2 >= 0 ? '+' : ''}${esp2}</span>`;
          } else {
            dBprof.innerHTML = `<span style="color: #9ca3af;">—</span>`;
          }
        }

        if (dBTot) {
          if (item.id === "desarrollo_fisico") {
            dBTot.innerHTML = `<strong class="calc-highlight" style="color: var(--c-burgundy);">${total} PV</strong>`;
          } else {
            dBTot.textContent = `${total >= 0 ? '+' : ''}${total}`;
          }
        }

        // Actualizar el valor del stepper integrado de grados (Adolescencia + Desarrollo)
        const dGrados = document.getElementById(`disp-grados-${item.id}`);
        if (dGrados) {
          dGrados.textContent = item.admiteGrados ? (gAdol + gDes) : 'xx';
        }

        // Controlar estado del botón minus (no puede bajar del mínimo fijado por adolescencia)
        const btnMinus = document.querySelector(`.btn-des-minus[data-id="${item.id}"]`);
        if (btnMinus) {
          btnMinus.disabled = gDes <= 0;
          if (gDes <= 0 && gAdol > 0) {
            btnMinus.title = `Mínimo fijado por adolescencia: ${gAdol} (no se puede bajar)`;
          } else {
            btnMinus.removeAttribute('title');
          }
        }

        // Controlar estado del botón plus si alcanzó el rango máximo
        if (maxRango !== undefined) {
          const btnPlus = document.querySelector(`.btn-des-plus[data-id="${item.id}"]`);
          if (btnPlus) {
            btnPlus.disabled = alcanzaMax;
            if (alcanzaMax) {
              btnPlus.title = `Límite máximo de ${maxRango} rangos alcanzado`;
            } else {
              btnPlus.removeAttribute('title');
            }
          }
        }

        const badgeEl = document.getElementById(`disp-carac-badge-${item.id}`);
        if (badgeEl && caracKey && state.caracteristicas[caracKey]) {
          const stat = state.caracteristicas[caracKey];
          const bText = badgeEl.querySelector('.carac-badge-text');
          const popover = badgeEl.querySelector('.carac-popover');
          const caracObj = CARACS_KEYS.find(k => k.key === caracKey);
          const caracLabel = caracObj ? caracObj.label : caracKey;
          const baseVal = stat.tirada_base !== undefined ? stat.tirada_base : stat.valor;
          const incH = stat.inc_historial || 0;

          if (bText) {
            bText.innerHTML = `<strong>${bonoCarac >= 0 ? '+' : ''}${bonoCarac}</strong> <small>${item.abr}</small>`;
          }
          if (popover) {
            popover.innerHTML = `
              <div class="popover-title"><strong>${caracLabel} (${item.abr})</strong>: Valor <strong>${stat.valor}</strong></div>
              <div class="popover-line">• Tirada base: ${baseVal}${incH > 0 ? ` (+${incH} Historial)` : ''}</div>
              <div class="popover-line">• Bono Normal (BT-1): ${stat.bono_normal >= 0 ? '+' : ''}${stat.bono_normal}</div>
              <div class="popover-line">• Mod. Raza (BT-3): ${stat.mod_raza >= 0 ? '+' : ''}${stat.mod_raza}</div>
              <div class="popover-footer">➔ Bono Total Característica: <strong>${bonoCarac >= 0 ? '+' : ''}${bonoCarac}</strong></div>
            `;
          }
        }
      });
    });
  }

  // =========================================================================
  // RENDERIZADO DE LA HOJA OFICIAL RS-1 (PÁG. 196) — ANVERSO Y REVERSO
  // =========================================================================
  function renderizarCasillasGradosRS1(max5, max2, grados, guideText, marcar) {
    const mkBoxes = (count, startIdx) => {
      let out = '<span class="rs1-box-group">';
      for (let i = 0; i < count; i++) {
        const filled = marcar && (startIdx + i) < grados;
        out += `<span class="rs1-rank-sq${filled ? ' marked' : ''}"></span>`;
      }
      out += '</span>';
      return out;
    };

    if (max2 === 0) {
      // Movimiento y Maniobra: 2, 3, 5, 7 o 9 casillas + texto guía oficial ("máximo número de grados")
      let boxesHtml = '';
      if (max5 <= 5) {
        boxesHtml = mkBoxes(max5, 0);
      } else {
        boxesHtml = mkBoxes(5, 0) + mkBoxes(max5 - 5, 5);
      }
      const extra = (marcar && grados > max5) ? `<span class="rs1-rank-extra">+${grados - max5}</span>` : '';
      return {
        isMM: true,
        colLeftHtml: `${boxesHtml}${extra}${guideText ? `<span class="rs1-mm-guide">${guideText}</span>` : ''}`
      };
    }

    const g5Html = mkBoxes(5, 0) + mkBoxes(5, 5);
    const g2Html = mkBoxes(5, 10) + ((marcar && grados > 15) ? `<span class="rs1-rank-extra">+${grados - 15}</span>` : '');
    return {
      isMM: false,
      g5Html,
      g2Html
    };
  }

  function obtenerArmasPersonajeParaRS1(etiquetasDetalladas = false) {
    const catalogoArmas = obtenerCatalogoArmasST4();
    const encontrar = id => catalogoArmas.find(a => a.id === id) || null;
    const lista = [];
    const a1 = state.armas_inicio && state.armas_inicio.arma1 ? encontrar(state.armas_inicio.arma1) : null;
    const a2 = state.armas_inicio && state.armas_inicio.arma2 ? encontrar(state.armas_inicio.arma2) : null;
    if (a1) lista.push({ origen: etiquetasDetalladas ? "Arma inicial #1 (Gratis)" : "Inicial #1", arma: a1, bonoMagico: 0, nombrePersonalizado: "" });
    if (a2) lista.push({ origen: etiquetasDetalladas ? "Arma inicial #2 (Gratis)" : "Inicial #2", arma: a2, bonoMagico: 0, nombrePersonalizado: "" });
    (state.equipo_comprado || []).forEach(it => {
      const obj = encontrar(it.id);
      if (obj && (it.cat === "armas" || !it.cat)) {
        lista.push({
          origen: etiquetasDetalladas ? `Comprada en ST-4 (x${it.cantidad || 1})` : `ST-4 (x${it.cantidad || 1})`,
          arma: obj,
          bonoMagico: 0,
          nombrePersonalizado: ""
        });
      }
    });
    (state.elecciones_historial || []).forEach(slot => {
      if (!slot || slot.tipo !== 'objetos_especiales') return;
      const sub = slot.subtipo_obj || (slot.rango === '61-89' ? 'sortilegios_diarios' : (slot.arma_id_obj ? 'arma_magica' : 'bono_habilidad'));
      if (sub !== 'arma_magica') return;
      const res = resolverArmaObjetoCGT2(slot);
      if (res && res.arma) {
        lista.push({
          origen: etiquetasDetalladas ? "Objeto especial (Historial CGT-2)" : "Historial (CGT-2)",
          arma: res.arma,
          bonoMagico: res.bono || 0,
          nombrePersonalizado: (slot.nombre_obj || "").trim()
        });
      }
    });
    return lista;
  }

  function renderizarHojaRS1() {
    const elNombre = document.getElementById('rs1-val-nombre');
    if (!elNombre) return;

    const esPapel = state.rs1_modo === 'papel';
    const marcarGrados = !esPapel || (state.rs1_marcar_grados_papel !== false);
    const fmtS = v => `${v >= 0 ? '+' : ''}${v}`;
    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    const frontPageEl = document.getElementById('printable-rs1-sheet');
    const backPageEl = document.getElementById('printable-rs1-back');
    [frontPageEl, backPageEl].forEach(pg => {
      if (pg && pg.classList) {
        pg.classList.toggle('rs1-mode-pdf', !esPapel);
        pg.classList.toggle('rs1-mode-papel', esPapel);
      }
    });

    const blankLine = '<span class="rs1-cell-line"></span>';

    // 1. Bloque superior izquierdo (Identidad + Profesión + Nivel)
    elNombre.textContent = state.datos_generales.nombre || "—";
    const subgrupoTxt = (state.raza === 'Haradrim' && typeof obtenerSubgrupoSeleccionado === 'function' && obtenerSubgrupoSeleccionado())
      ? ` (${obtenerSubgrupoSeleccionado()})`
      : '';
    setText('rs1-val-raza', `${state.raza || "—"}${subgrupoTxt}`);
    setText('rs1-val-estatura', state.datos_generales.estatura || "—");
    setText('rs1-val-peso', state.datos_generales.peso || "—");
    setText('rs1-val-pelo', state.datos_generales.pelo || "—");
    setText('rs1-val-ojos', state.datos_generales.ojos || "—");
    setText('rs1-val-actitud', state.datos_generales.actitud || "—");
    setText('rs1-val-especial', state.datos_generales.especial || "—");
    setText('rs1-val-profesion', state.profesion || "—");
    const elNivel = document.getElementById('rs1-val-nivel');
    if (elNivel) {
      const nv = String(state.datos_generales.nivel ?? 1);
      if (esPapel) elNivel.innerHTML = `${nv} <span class="rs1-edit-bracket">[ &nbsp;&nbsp; ]</span>`;
      else elNivel.textContent = nv;
    }

    // En modo PDF ocultamos rasgos físicos vacíos ("—") para no dejar líneas en blanco
    const bioPairs = [
      ['rs1-val-estatura', state.datos_generales.estatura],
      ['rs1-val-peso', state.datos_generales.peso],
      ['rs1-val-pelo', state.datos_generales.pelo],
      ['rs1-val-ojos', state.datos_generales.ojos],
      ['rs1-val-actitud', state.datos_generales.actitud],
      ['rs1-val-especial', state.datos_generales.especial]
    ];
    bioPairs.forEach(([id, rawVal]) => {
      const valEl = document.getElementById(id);
      const rowEl = valEl && valEl.closest ? valEl.closest('.rs1-bio-row') : null;
      if (rowEl && rowEl.style) {
        const vacio = !String(rawVal || '').trim();
        rowEl.style.display = (!esPapel && vacio) ? 'none' : '';
      }
    });

    // 2. Idiomas RS-1 (Modo PDF: solo idiomas conocidos; Modo Papel: 8 filas editables)
    const langsCont = document.getElementById('rs1-langs-list');
    if (langsCont) {
      langsCont.innerHTML = '';
      const listaIdiomasNorm = normalizarListaIdiomas(state.idiomas);
      if (!esPapel) {
        if (listaIdiomasNorm.length === 0) {
          const tr = document.createElement('tr');
          tr.className = 'rs1-lang-item';
          tr.innerHTML = '<td colspan="3" class="rs1-pdf-empty-cell">Sin idiomas registrados</td>';
          langsCont.appendChild(tr);
        } else {
          listaIdiomasNorm.forEach(([nomId, grId], i) => {
            const tr = document.createElement('tr');
            tr.className = 'rs1-lang-item';
            tr.innerHTML = `<td class="mini-num">${i + 1})</td><td class="mini-line">${escapeHtmlSimple(nomId)}</td><td class="mini-grade"><span class="rs1-pdf-pill">Gr. ${grId}</span></td>`;
            langsCont.appendChild(tr);
          });
        }
      } else {
        for (let i = 0; i < 8; i++) {
          const idPair = listaIdiomasNorm[i];
          const tr = document.createElement('tr');
          tr.className = 'rs1-lang-item';
          if (idPair) {
            const [nomId, grId] = idPair;
            tr.innerHTML = `<td class="mini-num">${i + 1})</td><td class="mini-line">${escapeHtmlSimple(nomId)}</td><td class="mini-grade">${grId}<span class="rs1-edit-bracket-sm">[ &nbsp; ]</span></td>`;
          } else {
            tr.innerHTML = `<td class="mini-num">${i + 1})</td><td class="mini-line"></td><td class="mini-grade"><span class="rs1-edit-bracket-sm">[ &nbsp; ]</span></td>`;
          }
          langsCont.appendChild(tr);
        }
      }
    }

    // 3. Listas de Sortilegios RS-1 (Modo PDF: solo aprendidas/intentadas; Modo Papel: 14 filas)
    const spellsCont = document.getElementById('rs1-spells-list');
    if (spellsCont) {
      spellsCont.innerHTML = '';
      const aprendidas = state.listas_sortilegios || [];
      const noAprendidas = (state.intentos_sortilegios || [])
        .filter(it => !aprendidas.includes(it.lista));

      const todasLineas = [
        ...aprendidas.map(nom => ({ nom, aprendida: true, mark: '(X)', prob: null })),
        ...noAprendidas.map(it => ({ nom: it.lista, aprendida: false, mark: `(${it.prob}%)`, prob: it.prob }))
      ];

      if (!esPapel) {
        if (todasLineas.length === 0) {
          const tr = document.createElement('tr');
          tr.className = 'rs1-spell-item';
          tr.innerHTML = '<td colspan="3" class="rs1-pdf-empty-cell">Sin listas mágicas aprendidas</td>';
          spellsCont.appendChild(tr);
        } else {
          todasLineas.forEach((it, i) => {
            const tr = document.createElement('tr');
            tr.className = 'rs1-spell-item';
            if (it.aprendida) {
              tr.innerHTML = `<td class="mini-num">${i + 1})</td><td class="mini-line">${escapeHtmlSimple(it.nom)}</td><td class="mini-prob" style="color: #15803d; font-weight: bold;">Aprend.</td>`;
            } else {
              tr.innerHTML = `<td class="mini-num">${i + 1})</td><td class="mini-line" style="color: #854d0e; font-style: italic;">${escapeHtmlSimple(it.nom)}</td><td class="mini-prob" style="color: #854d0e; font-weight: bold;">${it.prob}%</td>`;
            }
            spellsCont.appendChild(tr);
          });
        }
      } else {
        for (let i = 0; i < 14; i++) {
          const it = todasLineas[i];
          const tr = document.createElement('tr');
          tr.className = 'rs1-spell-item';
          if (it) {
            if (it.aprendida) {
              tr.innerHTML = `<td class="mini-num">${i + 1})</td><td class="mini-line">${escapeHtmlSimple(it.nom)}</td><td class="mini-prob"><span class="rs1-spell-paren">( X )</span></td>`;
            } else {
              tr.innerHTML = `<td class="mini-num">${i + 1})</td><td class="mini-line" style="font-style: italic;">${escapeHtmlSimple(it.nom)}</td><td class="mini-prob">${it.prob}% <span class="rs1-spell-paren">( &nbsp; )</span></td>`;
            }
          } else {
            tr.innerHTML = `<td class="mini-num">${i + 1})</td><td class="mini-line"></td><td class="mini-prob"><span class="rs1-spell-paren">( &nbsp; )</span></td>`;
          }
          spellsCont.appendChild(tr);
        }
      }
    }

    // 4. Tabla de Características RS-1 (siempre fija: Valor, Normal, Raza, Total)
    const caracsTbody = document.getElementById('rs1-caracs-tbody');
    if (caracsTbody) {
      caracsTbody.innerHTML = '';
      const restrElfoRS1 = (!state.omitir_restricciones_dj) ? obtenerRestriccionPresenciaRaza(state.raza) : null;
      CARACS_KEYS.forEach(c => {
        const s = state.caracteristicas[c.key];
        const tr = document.createElement('tr');
        const notaElfoRS1 = (c.key === 'presencia' && restrElfoRS1)
          ? ` <span style="font-size:0.8em;font-weight:400;color:#444;">(${restrElfoRS1.rs1Nota})</span>`
          : '';
        tr.innerHTML = `
          <td class="col-name">${c.label}${notaElfoRS1}</td>
          <td class="col-abr">${c.abr}</td>
          <td class="col-val">${s.valor}</td>
          <td class="col-bono">${fmtS(s.bono_normal)}</td>
          <td class="col-raza">${fmtS(s.mod_raza)}</td>
          <td class="col-tot"><strong>${fmtS(s.bono_total)}</strong></td>
        `;
        caracsTbody.appendChild(tr);
      });

      const ap = state.caracteristicas.apariencia;
      const trAp = document.createElement('tr');
      trAp.innerHTML = `
        <td class="col-name">Apariencia</td>
        <td class="col-abr">APA</td>
        <td class="col-val">${ap.valor}</td>
        <td class="col-bono">${fmtS(ap.bono_presencia)}</td>
        <td class="col-raza">—</td>
        <td class="col-tot"><strong>${ap.total}</strong></td>
      `;
      caracsTbody.appendChild(trAp);
    }

    // 5. Vitales RS-1 (Dominio, PP, PV, Experiencia, Penalización por Carga) + Protección integrada
    const sumaDados = (state.combate.tiradas_pv || []).reduce((a, b) => a + b, 0);
    const bonoResistencia = state.historial_resistencia_dolor ? (3 * (state.combate.tiradas_pv || []).length) : 0;
    const bonoDFExtra = (state.historial_bonos_habilidades && state.historial_bonos_habilidades.desarrollo_fisico) || 0;
    const bonoCON = state.caracteristicas.constitucion.bono_total || 0;
    const baseVida = 5;
    const pvTotal = sumaDados + bonoResistencia + bonoDFExtra + bonoCON + baseVida;
    const ppRate = state.caracteristicas[state.dominio_magia === 'Esencia' ? 'inteligencia' : 'intuicion'].pp || 0;
    const ppTotal = state.combate.puntos_poder || 0;
    const fueBono = state.caracteristicas.fuerza.bono_total || 0;
    const penBT5 = state.combate.penalizacion_peso || 0;
    const penCargaFinal = state.combate.penalizacion_carga || 0;
    const bdTotal = (state.caracteristicas.agilidad.bono_total || 0)
      + (state.equipo_protector.escudo ? 25 : 0)
      + obtenerBonoRacialBD()
      + ((state.bonos_objeto && state.bonos_objeto.bonificacion_defensiva) || 0)
      + ((state.historial_bonos_habilidades && state.historial_bonos_habilidades.bonificacion_defensiva) || 0);

    setText('rs1-val-dominio', state.dominio_magia || "—");
    const elPpLine = document.getElementById('rs1-val-pp-line');
    if (elPpLine) {
      elPpLine.innerHTML = esPapel
        ? `${ppTotal} (${ppRate}/niv) <span class="rs1-edit-bracket-sm">[ &nbsp; ]</span> &nbsp; <span style="font-weight:400;font-size:9px;">Act: _________</span>`
        : `${ppTotal} <span style="font-weight:400;color:#555;">(${ppRate} / nivel)</span>`;
    }
    const elPvLine = document.getElementById('rs1-val-pv-line');
    if (elPvLine) {
      elPvLine.innerHTML = esPapel
        ? `${pvTotal} PV <span class="rs1-edit-bracket-sm">[ &nbsp; ]</span> &nbsp; <span style="font-weight:400;font-size:9px;">Act: _______ · Her: _______</span>`
        : `${pvTotal} PV <span style="font-weight:400;color:#555;">(BD ${fmtS(bdTotal)})</span>`;
    }
    const elExp = document.getElementById('rs1-val-exp');
    if (elExp) {
      const xpTxt = (state.datos_generales.puntos_experiencia || 0).toLocaleString('es-ES');
      if (esPapel) elExp.innerHTML = `${xpTxt}<span class="rs1-edit-line-inline"></span>`;
      else elExp.textContent = xpTxt;
    }
    setText('rs1-val-carga-fue', fmtS(fueBono));
    setText('rs1-val-carga-pen', penBT5 > 0 ? `-${penBT5}` : "0");
    setText('rs1-val-carga', String(penCargaFinal));
    const elCargaEdit = document.getElementById('rs1-val-carga-edit');
    if (elCargaEdit) {
      elCargaEdit.innerHTML = esPapel ? '<span class="rs1-edit-bracket-sm">[ &nbsp; ]</span>' : '';
    }

    // Protección integrada en el bloque derecho medio (reemplaza el antiguo hueco/dibujo)
    const ep = state.equipo_protector || {};
    const midProtEl = document.getElementById('rs1-mid-protection');
    if (midProtEl) {
      const armTxt = (ep.armadura && ep.armadura !== 'Sin armadura') ? ep.armadura : 'Sin armadura';
      const protItems = [
        { lbl: 'Armadura', val: armTxt, wide: true },
        { lbl: 'Escudo', val: ep.escudo ? 'Sí (+25 BD)' : 'No' },
        { lbl: 'Yelmo', val: ep.yelmo ? 'Sí (-5 Perc)' : 'No' },
        { lbl: 'Brazales', val: ep.brazales ? 'Sí (-5 BO)' : 'No' },
        { lbl: 'Grebas', val: ep.grebas ? 'Sí (-5 MM)' : 'No' }
      ];
      midProtEl.innerHTML = `
        <div class="rs1-prot-grid ${esPapel ? 'papel' : 'pdf'}">
          ${protItems.map(p => `
            <div class="rs1-prot-chip ${p.wide ? 'wide' : ''}">
              <span class="prot-chip-lbl">${p.lbl}:</span>
              <span class="prot-chip-val">${escapeHtmlSimple(p.val)}${esPapel ? ' <span class="rs1-edit-bracket-sm">[ ]</span>' : ''}</span>
            </div>
          `).join('')}
        </div>
      `;
    }

    // Compatibilidad si quedan referencias auxiliares
    setText('rs1-val-pp-rate', String(ppRate));
    setText('rs1-val-pp-total', String(ppTotal));
    setText('rs1-val-pv', String(pvTotal));
    setText('rs1-val-bd', fmtS(bdTotal));

    // 6. Tabla Central de Habilidades
    // Modo PDF: maquetación limpia estilo generador (7 columnas, sin casillas vacías ni columnas en blanco, responsive móvil)
    // Modo Papel: formato clásico editable con casillas 5%/2%, columna Objeto abierta y columna [NUEVO]
    const skillsColgroup = document.getElementById('rs1-skills-colgroup');
    if (skillsColgroup) {
      skillsColgroup.innerHTML = esPapel
        ? `<col style="width:19.5%;"><col style="width:12.5%;"><col style="width:6.5%;"><col style="width:5.5%;"><col style="width:10%;"><col style="width:6%;"><col style="width:6%;"><col style="width:6%;"><col style="width:6%;"><col style="width:11.5%;"><col style="width:9.5%;">`
        : `<col style="width:26%;"><col style="width:24%;"><col style="width:7.5%;"><col style="width:11%;"><col style="width:7.5%;"><col style="width:11%;"><col style="width:13%;">`;
    }
    const skillsThead = document.getElementById('rs1-skills-thead');
    if (skillsThead) {
      skillsThead.innerHTML = esPapel
        ? `
          <tr class="rs1-tbl-group-head">
            <th colspan="3" class="grp-grados">GRADOS DE HABILIDAD</th>
            <th colspan="8" class="grp-bonos">BONIFICACIONES HABILIDADES</th>
          </tr>
          <tr class="rs1-tbl-col-head">
            <th class="col-hab">HABILIDADES</th>
            <th class="col-g5">GRADOS 5%</th>
            <th class="col-g2 col-divider">GRADOS 2%</th>
            <th class="col-num">Grado</th>
            <th class="col-carac">Carac.</th>
            <th class="col-num">Profesión</th>
            <th class="col-num">Objeto</th>
            <th class="col-num">Especial</th>
            <th class="col-num">Especial</th>
            <th class="col-total">Total</th>
            <th class="col-nuevo">[NUEVO]</th>
          </tr>
        `
        : `
          <tr class="rs1-tbl-col-head rs1-pdf-thead">
            <th class="col-hab">HABILIDADES</th>
            <th class="col-pdf-grados">Grados</th>
            <th class="col-num col-pdf-detail">Grado</th>
            <th class="col-carac col-pdf-detail">Carac.</th>
            <th class="col-num col-pdf-detail">Prof.</th>
            <th class="col-num col-pdf-detail">Obj. / Esp.</th>
            <th class="col-total">Total</th>
          </tr>
        `;
    }

    const skillsTbody = document.getElementById('rs1-skills-table-body');
    if (skillsTbody) {
      skillsTbody.innerHTML = '';

      const MM_GUIDE = {
        sin_armadura: '······ máximo',
        cuero: '······ número',
        cuero_endurecido: '······ de',
        cota_de_malla: '···· grados',
        coraza: '··'
      };
      const MM_PDF_MAX = {
        sin_armadura: 'máx. 2',
        cuero: 'máx. 3',
        cuero_endurecido: 'máx. 5',
        cota_de_malla: 'máx. 7',
        coraza: 'máx. 9'
      };

      const bProf = state.bonificaciones_profesion || {};
      const nivel = Math.max(1, (state.datos_generales && state.datos_generales.nivel) || 1);
      const razaBt3Key = resolverClaveBt3(state.raza);
      const trData = (REGLAS_MERP.tablaBT3 && REGLAS_MERP.tablaBT3[razaBt3Key] && REGLAS_MERP.tablaBT3[razaBt3Key].tr) || {};
      const trKeyMap = { tr_esencia: 'esencia', tr_canalizacion: 'canalizacion', tr_venenos: 'veneno', tr_enfermedad: 'enfermedad' };

      (REGLAS_MERP.habilidadesRS1 || []).forEach(cat => {
        const catRow = document.createElement('tr');
        catRow.className = 'rs1-category-row';
        catRow.innerHTML = esPapel
          ? `<td colspan="3" class="cat-left col-divider">${cat.categoria}</td><td colspan="8" class="cat-right-blank"></td>`
          : `<td colspan="7" class="cat-left">${cat.categoria}</td>`;
        skillsTbody.appendChild(catRow);

        const catKey = mapearCategoriaKey(cat.categoria);

        cat.items.forEach(item => {
          const gAdol = state.grados_adolescencia[item.id] || 0;
          const gDes = state.grados_desarrollo[item.id] || 0;
          const gHist = state.historial_grados_primaria[item.id] || 0;
          const gTot = gAdol + gDes + gHist;

          let bonoGrado = REGLAS_MERP.obtenerBonoGrado(gTot, item.admiteGrados);
          const caracKey = item.carac;
          let bonoCarac = caracKey ? (state.caracteristicas[caracKey].bono_total || 0) : 0;

          const profAplica = !(catKey === 'mm' || item.id === 'emboscar' || (!item.admiteGrados && item.id !== 'sortilegios_base'));
          let profVal = 0;
          if (profAplica) {
            if (bProf[item.id]) profVal += bProf[item.id] * nivel;
            else if (bProf[catKey]) profVal += bProf[catKey] * nivel;
          }

          const objAplica = item.id !== 'emboscar';
          const objVal = objAplica && state.bonos_objeto && state.bonos_objeto[item.id] ? state.bonos_objeto[item.id] : 0;

          const bonoRacial = obtenerBonoRacialHabilidad(item.id, catKey, item.sufijo);
          let trBase = 0;
          if (item.id.startsWith('tr_')) {
            const trK = trKeyMap[item.id];
            trBase = (trK && trData[trK] !== undefined) ? trData[trK] : 0;
          }

          let esp1 = bonoRacial + trBase;
          if (state.historial_bonos_habilidades) {
            if (state.historial_bonos_habilidades[item.id]) esp1 += state.historial_bonos_habilidades[item.id];
            if ((catKey === 'armas' || item.sufijo === 'BO') && state.historial_bonos_habilidades.bo_todas) esp1 += state.historial_bonos_habilidades.bo_todas;
            if ((catKey === 'mm' || item.sufijo === 'MM') && state.historial_bonos_habilidades.mm_todas) esp1 += state.historial_bonos_habilidades.mm_todas;
          }
          if (item.id === 'percepcion' && ep.yelmo) esp1 -= 5;
          if (catKey === 'armas' && ep.brazales) esp1 -= 5;
          if (catKey === 'mm' && ep.grebas) esp1 -= 5;

          const esp2Fijo = (item.esp1Fijo !== null && item.esp1Fijo !== undefined) ? item.esp1Fijo : null;

          let total = bonoGrado + bonoCarac + profVal + objVal + esp1 + (esp2Fijo || 0);
          if (item.id === 'bonificacion_defensiva') {
            esp1 = (ep.escudo ? 25 : 0) + obtenerBonoRacialBD() + ((state.historial_bonos_habilidades && state.historial_bonos_habilidades.bonificacion_defensiva) || 0);
            total = (state.caracteristicas.agilidad.bono_total || 0) + objVal + esp1;
          } else if (item.id === 'desarrollo_fisico') {
            bonoGrado = sumaDados + bonoResistencia;
            bonoCarac = bonoCON;
            esp1 = bonoDFExtra;
            total = pvTotal;
          } else if (item.id.startsWith('tr_')) {
            total = bonoCarac + objVal + esp1;
          }

          const cellGrado = !item.admiteGrados
            ? 'xx'
            : (item.id === 'desarrollo_fisico' ? `${bonoGrado}` : fmtS(bonoGrado));

          let cellCarac = '—';
          if (item.id === 'emboscar') cellCarac = 'xxx';
          else if (item.id === 'sortilegios_base') cellCarac = 'xxxx';
          else if (item.abr) cellCarac = `<span class="rs1-carac-abr">${item.abr}</span> ${fmtS(bonoCarac)}`;

          const cellProf = !profAplica ? 'xx' : (profVal !== 0 ? fmtS(profVal) : '0');
          const sufijo = item.id === 'desarrollo_fisico' ? 'PV' : (item.sufijo || '');
          const totalTxt = item.id === 'desarrollo_fisico' ? `${total}` : fmtS(total);

          const tr = document.createElement('tr');
          if (esPapel) {
            let leftCellsHtml = '';
            if (item.admiteGrados) {
              const boxes = renderizarCasillasGradosRS1(item.max5 ?? 10, item.max2 ?? 5, gTot, MM_GUIDE[item.id] || '', marcarGrados);
              if (boxes.isMM) {
                leftCellsHtml = `
                  <td class="td-hab-name">${item.nombre}</td>
                  <td colspan="2" class="rs1-boxes-cell col-divider">${boxes.colLeftHtml}</td>
                `;
              } else {
                leftCellsHtml = `
                  <td class="td-hab-name">${item.nombre}</td>
                  <td class="rs1-boxes-cell">${boxes.g5Html}</td>
                  <td class="rs1-boxes-cell col-divider">${boxes.g2Html}</td>
                `;
              }
            } else {
              leftCellsHtml = `<td colspan="3" class="td-hab-mid col-divider">${item.nombre}</td>`;
            }

            const cellObj = !objAplica ? 'xx' : (objVal !== 0 ? fmtS(objVal) : blankLine);
            const cellEsp1 = esp1 !== 0 ? fmtS(esp1) : blankLine;
            const cellEsp2 = esp2Fijo !== null ? fmtS(esp2Fijo) : '—';
            const cellTotal = `<span class="rs1-total-line">${totalTxt}</span><span class="rs1-total-suf">${sufijo}</span>`;

            tr.innerHTML = `
              ${leftCellsHtml}
              <td class="rs1-val-cell">${cellGrado}</td>
              <td class="rs1-carac-cell">${cellCarac}</td>
              <td class="rs1-val-cell">${cellProf}</td>
              <td class="rs1-val-cell">${cellObj}</td>
              <td class="rs1-val-cell">${cellEsp1}</td>
              <td class="rs1-val-cell">${cellEsp2}</td>
              <td class="rs1-total-cell">${cellTotal}</td>
              <td class="rs1-nuevo-cell">[ &nbsp;&nbsp; ]</td>
            `;
          } else {
            let gradosPdfHtml = '<span class="rs1-pdf-muted">—</span>';
            if (item.admiteGrados) {
              const boxes = renderizarCasillasGradosRS1(item.max5 ?? 10, item.max2 ?? 5, gTot, '', true);
              gradosPdfHtml = boxes.isMM
                ? `${boxes.colLeftHtml}${MM_PDF_MAX[item.id] ? ` <small class="rs1-pdf-muted">(${MM_PDF_MAX[item.id]})</small>` : ''}`
                : `<span class="rs1-pdf-boxes-wrap">${boxes.g5Html}<span class="rs1-pdf-box-gap"></span>${boxes.g2Html}</span>`;
            }

            const extraSum = objVal + esp1 + (esp2Fijo || 0);
            const extraPartes = [];
            if (objVal !== 0) extraPartes.push(`Obj ${fmtS(objVal)}`);
            if (esp1 !== 0) extraPartes.push(`Esp ${fmtS(esp1)}`);
            if (esp2Fijo !== null) extraPartes.push(`Arm ${fmtS(esp2Fijo)}`);
            const cellExtraPdf = extraPartes.length > 0
              ? `<span title="${extraPartes.join(' · ')}">${fmtS(extraSum)}</span>`
              : '<span class="rs1-pdf-muted">—</span>';

            const mobSubPartes = [];
            if (item.admiteGrados) mobSubPartes.push(`Gr ${cellGrado}`);
            if (item.abr) mobSubPartes.push(`${item.abr} ${fmtS(bonoCarac)}`);
            if (profAplica && profVal !== 0) mobSubPartes.push(`Prof ${fmtS(profVal)}`);
            if (extraSum !== 0) mobSubPartes.push(`Esp ${fmtS(extraSum)}`);

            tr.innerHTML = `
              <td class="td-hab-name">
                <div class="rs1-pdf-hab-title">${item.nombre}</div>
                <div class="rs1-pdf-mob-sub">${mobSubPartes.join(' · ') || 'Base'}</div>
              </td>
              <td class="col-pdf-grados rs1-boxes-cell">${gradosPdfHtml}</td>
              <td class="rs1-val-cell col-pdf-detail">${cellGrado}</td>
              <td class="rs1-carac-cell col-pdf-detail">${cellCarac}</td>
              <td class="rs1-val-cell col-pdf-detail">${cellProf}</td>
              <td class="rs1-val-cell col-pdf-detail">${cellExtraPdf}</td>
              <td class="rs1-total-cell"><span class="rs1-pdf-total-pill">${totalTxt} ${sufijo}</span></td>
            `;
          }
          skillsTbody.appendChild(tr);
        });
      });

      // 6.b. Habilidades Secundarias
      // En Modo PDF: muestra todas las secundarias reales del personaje (si no hay ninguna, no añade filas vacías).
      // En Modo Papel: hasta 5 en Pág. 1 (extras en Reverso) con mínimo 4 filas editables.
      const secList = state.habilidades_secundarias || [];
      if (esPapel || secList.length > 0) {
        const secCatRow = document.createElement('tr');
        secCatRow.className = 'rs1-category-row';
        secCatRow.innerHTML = esPapel
          ? `<td colspan="3" class="cat-left col-divider">HABILIDADES SECUNDARIAS</td><td colspan="8" class="cat-right-blank"></td>`
          : `<td colspan="7" class="cat-left">HABILIDADES SECUNDARIAS</td>`;
        skillsTbody.appendChild(secCatRow);
      }

      const secRowsCount = esPapel
        ? Math.max(4, Math.min(5, secList.length + 2))
        : secList.length;

      for (let idx = 0; idx < secRowsCount; idx++) {
        const s = secList[idx];
        const tr = document.createElement('tr');
        if (s) {
          const gTot = (s.grados_historial || 0) + (s.grados_desarrollo || 0);
          const bonoGrado = REGLAS_MERP.obtenerBonoGrado(gTot, true);
          const caracKey = s.carac;
          const bonoCarac = caracKey && state.caracteristicas[caracKey] ? (state.caracteristicas[caracKey].bono_total || 0) : 0;
          const esp1 = obtenerBonoRacialSecundaria(s.id) + (s.bono_esp || 0) + ((s.sufijo === 'MM' && state.historial_bonos_habilidades && state.historial_bonos_habilidades.mm_todas) || 0);
          const objSec = s.bono_obj || 0;
          const total = bonoGrado + bonoCarac + esp1 + objSec;

          if (esPapel) {
            const boxes = renderizarCasillasGradosRS1(10, 5, gTot, '', marcarGrados);
            tr.innerHTML = `
              <td class="td-hab-name"><span class="rs1-sec-name-line">${escapeHtmlSimple(s.nombre)}</span></td>
              <td class="rs1-boxes-cell">${boxes.g5Html}</td>
              <td class="rs1-boxes-cell col-divider">${boxes.g2Html}</td>
              <td class="rs1-val-cell">${fmtS(bonoGrado)}</td>
              <td class="rs1-carac-cell">${s.abr ? `<span class="rs1-carac-abr">${s.abr}</span> ${fmtS(bonoCarac)}` : '—'}</td>
              <td class="rs1-val-cell">xx</td>
              <td class="rs1-val-cell">${objSec !== 0 ? fmtS(objSec) : blankLine}</td>
              <td class="rs1-val-cell">${esp1 !== 0 ? fmtS(esp1) : blankLine}</td>
              <td class="rs1-val-cell">—</td>
              <td class="rs1-total-cell"><span class="rs1-total-line">${fmtS(total)}</span><span class="rs1-total-suf">${s.sufijo || ''}</span></td>
              <td class="rs1-nuevo-cell">[ &nbsp;&nbsp; ]</td>
            `;
          } else {
            const extraSec = objSec + esp1;
            const mobSec = [`Gr ${fmtS(bonoGrado)}`];
            if (s.abr) mobSec.push(`${s.abr} ${fmtS(bonoCarac)}`);
            if (extraSec !== 0) mobSec.push(`Esp ${fmtS(extraSec)}`);
            const boxesSec = renderizarCasillasGradosRS1(10, 5, gTot, '', true);

            tr.innerHTML = `
              <td class="td-hab-name">
                <div class="rs1-pdf-hab-title">${escapeHtmlSimple(s.nombre)}</div>
                <div class="rs1-pdf-mob-sub">${mobSec.join(' · ')}</div>
              </td>
              <td class="col-pdf-grados rs1-boxes-cell"><span class="rs1-pdf-boxes-wrap">${boxesSec.g5Html}<span class="rs1-pdf-box-gap"></span>${boxesSec.g2Html}</span></td>
              <td class="rs1-val-cell col-pdf-detail">${fmtS(bonoGrado)}</td>
              <td class="rs1-carac-cell col-pdf-detail">${s.abr ? `<span class="rs1-carac-abr">${s.abr}</span> ${fmtS(bonoCarac)}` : '—'}</td>
              <td class="rs1-val-cell col-pdf-detail">xx</td>
              <td class="rs1-val-cell col-pdf-detail">${extraSec !== 0 ? fmtS(extraSec) : '<span class="rs1-pdf-muted">—</span>'}</td>
              <td class="rs1-total-cell"><span class="rs1-pdf-total-pill">${fmtS(total)} ${s.sufijo || ''}</span></td>
            `;
          }
        } else {
          const boxes = renderizarCasillasGradosRS1(10, 5, 0, '', false);
          tr.innerHTML = `
            <td class="td-hab-name"><span class="rs1-sec-name-line"></span></td>
            <td class="rs1-boxes-cell">${boxes.g5Html}</td>
            <td class="rs1-boxes-cell col-divider">${boxes.g2Html}</td>
            <td class="rs1-val-cell">${blankLine}</td>
            <td class="rs1-carac-cell">${blankLine}</td>
            <td class="rs1-val-cell">xx</td>
            <td class="rs1-val-cell">${blankLine}</td>
            <td class="rs1-val-cell">${blankLine}</td>
            <td class="rs1-val-cell">—</td>
            <td class="rs1-total-cell"><span class="rs1-total-line"></span><span class="rs1-total-suf"></span></td>
            <td class="rs1-nuevo-cell">[ &nbsp;&nbsp; ]</td>
          `;
        }
        skillsTbody.appendChild(tr);
      }
    }

    // =========================================================================
    // 7. PÁGINA 2 (REVERSO): ARMAS, CONTROL EN PARTIDA, EQUIPO, DINERO E HISTORIAL
    // =========================================================================
    setText('rs1-back-nombre', state.datos_generales.nombre || "—");
    setText('rs1-back-raza', `${state.raza || "—"}${subgrupoTxt}`);
    setText('rs1-back-prof', state.profesion || "—");

    // 7.a. Tabla de Armas y BO (CST-1)
    const weaponsTbody = document.getElementById('rs1-back-weapons-tbody');
    if (weaponsTbody) {
      weaponsTbody.innerHTML = '';
      const armasPJ = obtenerArmasPersonajeParaRS1();
      const HAB_ARMAS_CORTO = {
        de_filo: "De filo",
        contundentes: "Contund.",
        a_dos_manos: "A 2 manos",
        arrojadizas: "Arrojad.",
        proyectiles: "Proyect.",
        armas_de_asta: "Asta"
      };

      const maxArmasRows = esPapel ? 6 : armasPJ.length;
      armasPJ.slice(0, esPapel ? maxArmasRows : armasPJ.length).forEach(({ origen, arma, bonoMagico = 0, nombrePersonalizado = '' }) => {
        const habPrim = (arma.habilidades && arma.habilidades[0]) || 'de_filo';
        const esArrojadiza = (arma.habilidades || []).includes('arrojadizas');
        const modGen = arma.mod_bo_general || 0;
        const dPrim = calcularBOHabilidadArma(habPrim);
        const boPrim = dPrim.totalBO + modGen + bonoMagico;
        const dArr = esArrojadiza ? calcularBOHabilidadArma('arrojadizas') : null;
        const boArr = dArr ? (dArr.totalBO + modGen + bonoMagico) : null;
        const critTxt = arma.critico_secundario && arma.critico_secundario !== '-'
          ? `${arma.critico_principal} / ${arma.critico_secundario}`
          : (arma.critico_principal || '-');

        const boPrimHtml = esPapel ? `${fmtS(boPrim)} <span class="rs1-edit-bracket-sm">[ &nbsp; ]</span>` : fmtS(boPrim);
        const boArrHtml = esArrojadiza
          ? (esPapel ? `${fmtS(boArr)} <span class="rs1-edit-bracket-sm">[ &nbsp; ]</span>` : fmtS(boArr))
          : '—';

        const nomArmaMostrar = nombrePersonalizado || arma.nombre;
        const modBaseTxt = arma.mod_especial_texto || 'Sin modif. especiales';
        const modMostrar = bonoMagico > 0
          ? `+${bonoMagico} BO mágico (solo esta arma)${modBaseTxt !== 'Sin modif. especiales' ? ` · ${modBaseTxt}` : ''}`
          : modBaseTxt;

        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td data-lbl="Arma"><strong>${escapeHtmlSimple(nomArmaMostrar)}</strong> <small style="color:#555;">(${arma.peso} kg, ${escapeHtmlSimple(origen)})</small></td>
          <td data-lbl="Habilidad">${HAB_ARMAS_CORTO[habPrim] || habPrim}${arma.alcance && arma.alcance !== '-' ? ` · Alc. ${arma.alcance}` : ''}</td>
          <td data-lbl="BO CaC/Disp." class="td-center">${boPrimHtml}</td>
          <td data-lbl="BO Arroj." class="td-center">${boArrHtml}</td>
          <td data-lbl="Pifia / Crít." class="td-center">1-${arma.pifia || 1} / ${critTxt}</td>
          <td data-lbl="Modif." style="font-size:8.5px;">${escapeHtmlSimple(modMostrar)}</td>
        `;
        weaponsTbody.appendChild(tr);
      });

      if (!esPapel && armasPJ.length === 0) {
        const tr = document.createElement('tr');
        tr.innerHTML = '<td colspan="6" class="rs1-pdf-empty-cell">Sin armas seleccionadas o compradas</td>';
        weaponsTbody.appendChild(tr);
      } else if (esPapel) {
        const filasBlancoArmas = Math.max(2, maxArmasRows - Math.min(armasPJ.length, maxArmasRows));
        for (let i = 0; i < filasBlancoArmas; i++) {
          const tr = document.createElement('tr');
          tr.innerHTML = '<td></td><td></td><td></td><td></td><td></td><td></td>';
          weaponsTbody.appendChild(tr);
        }
      }
    }

    // 7.b. Control en partida y Dinero
    const setTrack = (id, txt) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.innerHTML = esPapel ? `${txt} <span class="rs1-edit-bracket-sm">[ &nbsp; ]</span>` : txt;
    };
    setTrack('rs1-back-pv-max', String(pvTotal));
    setTrack('rs1-back-pp-max', `${ppTotal} (${ppRate}/n)`);
    setTrack('rs1-back-bd', fmtS(bdTotal));
    const pesoEq = (state.combate && state.combate.peso_equipo !== undefined && state.combate.peso_equipo !== null) ? state.combate.peso_equipo : 0;
    setTrack('rs1-back-peso-carga', `${pesoEq} kg (${penCargaFinal})`);

    const setMoneda = (id, val) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (esPapel) {
        el.innerHTML = `<span class="money-lvl1-tag">Inic: ${val ?? 0}</span>`;
      } else {
        el.textContent = String(val ?? 0);
      }
    };
    setMoneda('rs1-val-mm', state.monedas.mm ?? 0);
    setMoneda('rs1-val-mo', state.monedas.mo ?? 0);
    setMoneda('rs1-val-mp', state.monedas.mp ?? 0);
    setMoneda('rs1-val-mb', state.monedas.mb ?? 0);
    setMoneda('rs1-val-mc', state.monedas.mc ?? 0);
    setMoneda('rs1-val-me', state.monedas.me ?? 0);
    setMoneda('rs1-val-gemas', state.monedas.gemas ?? 0);

    // 7.c. Equipo y Suministros
    const eqMetaBase = `Armadura: ${(state.equipo_protector && state.equipo_protector.armadura) || 'Sin armadura'} • Escudo: ${(state.equipo_protector && state.equipo_protector.escudo) ? 'Sí (+25 BD)' : 'No'} • Yelmo: ${(state.equipo_protector && state.equipo_protector.yelmo) ? 'Sí (-5 Perc)' : 'No'} • Peso: ${pesoEq} kg`;
    setText('rs1-back-eq-meta', esPapel ? `${eqMetaBase} • Editables a lápiz` : eqMetaBase);

    const eqCont = document.getElementById('rs1-equipment-lines');
    if (eqCont) {
      const lines = (state.equipo_texto || "").split('\n').filter(l => l.trim());
      if (!esPapel) {
        if (lines.length === 0) {
          eqCont.innerHTML = '<div class="rs1-pdf-empty-cell" style="grid-column: 1 / -1;">Sin equipo adicional registrado</div>';
        } else {
          const rowsPerCol = Math.max(1, Math.ceil(lines.length / 2));
          const renderPdfCol = (slice) => {
            let rowsHtml = '';
            for (let i = 0; i < rowsPerCol; i++) {
              const it = slice[i] || '';
              rowsHtml += `<tr><td>${it ? `• ${escapeHtmlSimple(it)}` : '&nbsp;'}</td></tr>`;
            }
            return `
              <table class="rs1-eq-col-table">
                <colgroup><col style="width: 100%;"></colgroup>
                <thead><tr><th>Objeto / Suministro</th></tr></thead>
                <tbody>${rowsHtml}</tbody>
              </table>
            `;
          };
          eqCont.innerHTML = renderPdfCol(lines.slice(0, rowsPerCol)) + renderPdfCol(lines.slice(rowsPerCol));
        }
      } else {
        const slotsPerCol = 9;
        const renderColTable = (sliceStart) => {
          let rowsHtml = '';
          for (let i = 0; i < slotsPerCol; i++) {
            const itemTxt = lines[sliceStart + i] || '';
            rowsHtml += `<tr><td>${itemTxt ? `• ${escapeHtmlSimple(itemTxt)}` : '&nbsp;'}</td><td class="eq-w"></td></tr>`;
          }
          return `
            <table class="rs1-eq-col-table">
              <colgroup><col style="width: 82%;"><col style="width: 18%;"></colgroup>
              <thead><tr><th>Objeto / Suministro</th><th style="text-align:right;">Peso</th></tr></thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          `;
        };
        eqCont.innerHTML = renderColTable(0) + renderColTable(slotsPerCol);
      }
    }

    // 7.d. Historial y Apéndice 1 + Trasfondo en PDF
    const histCont = document.getElementById('rs1-history-summary-box');
    if (histCont) {
      const histSummary = [];
      state.elecciones_historial.forEach(e => {
        if (e.tipo === 'incremento_caracteristicas') {
          const CARAC_KEYS_LIST = ['fuerza', 'agilidad', 'constitucion', 'inteligencia', 'intuicion', 'presencia'];
          const esCaracVal = (k) => CARAC_KEYS_LIST.includes(k);
          if (!e.submodo || e.submodo === 'una_carac_2') {
            const c1 = esCaracVal(e.carac_1) ? e.carac_1 : (esCaracVal(e.hab) ? e.hab : 'fuerza');
            const abr = (REGLAS_MERP.ABREVIATURAS_CARACS && REGLAS_MERP.ABREVIATURAS_CARACS[c1]) || c1.toUpperCase();
            histSummary.push(`Incremento Carac: +2 a ${abr}`);
          } else {
            const c1Key = esCaracVal(e.carac_1) ? e.carac_1 : 'fuerza';
            const c2Key = esCaracVal(e.carac_2) ? e.carac_2 : 'agilidad';
            const c3Key = esCaracVal(e.carac_3) ? e.carac_3 : 'constitucion';
            const c1 = (REGLAS_MERP.ABREVIATURAS_CARACS && REGLAS_MERP.ABREVIATURAS_CARACS[c1Key]) || c1Key.toUpperCase();
            const c2 = (REGLAS_MERP.ABREVIATURAS_CARACS && REGLAS_MERP.ABREVIATURAS_CARACS[c2Key]) || c2Key.toUpperCase();
            const c3 = (REGLAS_MERP.ABREVIATURAS_CARACS && REGLAS_MERP.ABREVIATURAS_CARACS[c3Key]) || c3Key.toUpperCase();
            histSummary.push(`Incremento Carac: +1 a ${c1}, ${c2}, ${c3}`);
          }
        } else if (e.tipo === 'capacidades_especiales') {
          if (e.rango === '51-55') {
            const secObj = (REGLAS_MERP.habilidadesSecundarias || []).find(s => s.id === (e.hab_secundaria_esp || e.hab)) || { nombre: formatearNombreHab(e.hab_secundaria_esp || e.hab) };
            histSummary.push(`Cap. Especial: +15 especial a ${secObj.nombre}`);
          } else if (e.rango === '66-70') {
            const trNomMap = {
              'todas': 'todas las TR',
              'tr_esencia': 'TR Esencia',
              'tr_canalizacion': 'TR Canalización',
              'tr_venenos': 'TR Venenos',
              'tr_enfermedad': 'TR Enfermedad'
            };
            const trNom = trNomMap[e.tr_elegida] || 'todas las TR';
            histSummary.push(`Cap. Especial: +10 especial a ${trNom}`);
          } else if (e.rango === '01-50') {
            histSummary.push(`Cap. Especial: +5 especial a ${formatearNombreHab(e.hab_primaria_esp || 'habilidad primaria')}`);
          } else {
            histSummary.push(`Cap. Especial: ${e.detalle || e.rango}`);
          }
        } else if (e.tipo === 'objetos_especiales') histSummary.push(`Objeto: ${e.nombre_obj || 'Mágico'}`);
        else if (e.tipo === 'grados_no_profesionales') histSummary.push(`Grados: +${e.subopcion === 'secundaria' ? '5 sec' : '2 prim'} en ${formatearNombreHab(e.hab)}`);
        else if (e.tipo === 'idiomas') histSummary.push(`Idiomas: +5 grados aprendidos`);
        else if (e.tipo === 'opcion_monetaria') histSummary.push(`Dinero: +${e.mo || 10} mo`);
      });

      const ap1Rs1 = obtenerApendice1Raza(state.raza);
      const notasRacialesRs1 = [];
      if (ap1Rs1.resistencias && ap1Rs1.resistencias !== "Normal.") notasRacialesRs1.push(`Resist.: ${ap1Rs1.resistencias}`);
      if (ap1Rs1.capacidades_especiales && ap1Rs1.capacidades_especiales !== "Ninguna.") notasRacialesRs1.push(`Cap.: ${ap1Rs1.capacidades_especiales}`);
      if (ap1Rs1.miedos_incapacidades && ap1Rs1.miedos_incapacidades !== "Ninguno." && ap1Rs1.miedos_incapacidades !== "Ninguna.") notasRacialesRs1.push(`Miedos: ${ap1Rs1.miedos_incapacidades}`);
      if (ap1Rs1.bo_montado) notasRacialesRs1.push(`Montado: +${ap1Rs1.bo_montado} BO`);

      const secExtras = esPapel ? (state.habilidades_secundarias || []).slice(5) : [];
      const secExtraHtml = secExtras.length > 0
        ? `<div style="margin-top:3px;font-size:9.5px;"><strong>Secundarias adicionales:</strong> ${secExtras.map(s => `${s.nombre} (${(s.grados_historial || 0) + (s.grados_desarrollo || 0)} gr.)`).join(', ')}</div>`
        : '';

      const histBaseHtml = histSummary.length > 0 ? histSummary.map(h => `<div>• ${escapeHtmlSimple(h)}</div>`).join('') : '<div>• Historial estándar</div>';
      const racialHtml = notasRacialesRs1.length > 0
        ? `<hr style="border:none;border-top:1px dashed #999;margin:4px 0;"><div style="font-size: 9.5px;"><strong>Apéndice 1 (${state.raza}):</strong> ${escapeHtmlSimple(notasRacialesRs1.join(' · '))}</div>`
        : '';
      const histTxt = (state.historia_personaje || '').trim();
      let historiaRs1Html = '';
      if (state.historia_incluir_rs1 && histTxt && esPapel) {
        const parrafosPapel = histTxt
          .split(/\n+/)
          .filter(Boolean)
          .map(p => `<p>${escapeHtmlSimple(p)}</p>`)
          .join('');
        historiaRs1Html = `<div class="rs1-historia-extracto"><strong>Trasfondo:</strong> ${parrafosPapel}</div>`;
      }
      histCont.innerHTML = histBaseHtml + racialHtml + secExtraHtml + historiaRs1Html;
    }

    // Bloque de Historia / Trasfondo completo en Modo PDF (reemplaza Historial/Rasgos si hay historia generada para no recortarla)
    const histCard = document.getElementById('rs1-back-hist-card');
    const pdfStoryCard = document.getElementById('rs1-pdf-story-card');
    const pdfStoryBody = document.getElementById('rs1-pdf-story-body');
    const histTxt = (state.historia_personaje || '').trim();
    if (!esPapel && histTxt && pdfStoryCard && pdfStoryBody) {
      pdfStoryBody.innerHTML = histTxt
        .split(/\n+/)
        .filter(Boolean)
        .map(p => `<p>${escapeHtmlSimple(p)}</p>`)
        .join('');
      pdfStoryCard.style.display = 'block';
      if (histCard) histCard.style.display = 'none';
    } else {
      if (pdfStoryBody) pdfStoryBody.innerHTML = '';
      if (pdfStoryCard) pdfStoryCard.style.display = 'none';
      if (histCard) histCard.style.display = 'block';
    }
  }

  function formatearNombreHab(id) {
    if (!id) return "";
    const rs1 = (REGLAS_MERP && REGLAS_MERP.habilidadesRS1) || [];
    for (const cat of rs1) {
      const hit = (cat.items || []).find(it => it.id === id);
      if (hit && hit.nombre) return hit.nombre;
    }
    const secs = (REGLAS_MERP && REGLAS_MERP.habilidadesSecundarias) || [];
    const hitSec = secs.find(s => s.id === id);
    if (hitSec && hitSec.nombre) return hitSec.nombre;
    const NOMBRES_CANONICOS = {
      desarrollo_fisico: "Desarrollo físico",
      percepcion: "Percepción",
      liderazgo_influencia: "Liderazgo e influencia",
      bonificacion_defensiva: "Bonificación defensiva",
      sortilegios_base: "Sortilegios de base",
      sortilegios_dirigidos: "Sortilegios dirigidos",
      a_dos_manos: "A 2 manos",
      armas_de_asta: "Armas de asta",
      cota_de_malla: "Cota de malla",
      tr_esencia: "TR Esencia",
      tr_canalizacion: "TR Canalización",
      tr_venenos: "TR Venenos",
      tr_enfermedad: "TR Enfermedad"
    };
    if (NOMBRES_CANONICOS[id]) return NOMBRES_CANONICOS[id];
    return id.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  function escapeHtmlSimple(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function normalizarListaIdiomas(rawIdiomas) {
    if (Array.isArray(rawIdiomas)) {
      return rawIdiomas
        .filter(it => it && it.nombre && (Number(it.grado) || 0) > 0)
        .map(it => [String(it.nombre), Number(it.grado) || 0]);
    }
    if (rawIdiomas && typeof rawIdiomas === 'object') {
      return Object.entries(rawIdiomas)
        .filter(([, g]) => (Number(g) || 0) > 0)
        .map(([n, g]) => [String(n), Number(g) || 0]);
    }
    return [];
  }

  // =========================================================================
  // GENERADOR DE HISTORIA Y TRASFONDO DEL PERSONAJE
  // =========================================================================
  const CULTURA_ORIGEN_HISTORIA = {
    "Dúnedain": {
      h: "dúnadan", m: "dúnadan",
      tierras: [
        { id: "gondor", label: "Gondor (Minas Anor / Osgiliath)", texto: "los feudos antiguos de Gondor, entre las torres blancas de Minas Anor y las riberas de Osgiliath" },
        { id: "arnor", label: "Norte (tierras montaraces de Arnor)", texto: "las últimas tierras montaraces del Norte, bajo la memoria quebrada de Arthedain y Amon Sûl" },
        { id: "belfalas", label: "Belfalas y Dol Amroth", texto: "los señoríos costeros de Belfalas y Dol Amroth, donde aún resuena la sangre noble de Númenor" }
      ],
      linaje: "descendiente de los Fieles que escaparon de la Caída de Númenor junto a Elendil",
      linajes: [
        { id: "montaraz_norte", label: "Casa del Norte (herederos de Arnor)", desc: "descendiente de los Fieles del Norte que velaron por las ruinas de Arnor tras el linaje de Isildur" },
        { id: "noble_gondor", label: "Estirpe de Gondor (hijos de Anárion)", desc: "vástago de las casas fieles de Gondor que mantienen viva la guardia en el Sur" },
        { id: "belfalas", label: "Señores marinos de Belfalas", desc: "heredero de los Fieles asentados en las costas de Belfalas, entre antiguos cantares élficos y torres blancas" }
      ],
      costumbres: "honra las lenguas elevadas de Occidente, la reverencia silenciosa a Eru y a los Valar Manwë y Varda, y un deber austero hacia los reinos amenazados por la Sombra",
      capacidad_narrativa: "conserva la vitalidad dilatada y el porte regio de los Altos Hombres del Oeste",
      prejuicio_sg: "mira con recelo implacable a Corsarios, Númenóreanos Negros y servidores del Enemigo, y suele mantener la guardia frente a pueblos fronterizos",
      miedo_sg: "carga con la sombra de su propia mortalidad frente a la memoria casi inmutable de los Primeros Nacidos",
      gancho: [
        "velar por las fronteras olvidadas frente al avance silencioso de Mordor",
        "vigilar los pasos del septentrión ante los ecos inquietantes de Angmar",
        "custodiar reliquias e información vital antes de que caigan en manos enemigas"
      ]
    },
    "Campesinos": {
      h: "hombre del campo", m: "mujer del campo",
      tierras: [
        { id: "eriador", label: "Aldea rural de Eriador", texto: "una aldea sosegada de Eriador entre campos de centeno y setos antiguos" },
        { id: "bree", label: "Granja de Bree", texto: "una granja laboriosa en los alrededores de Bree" },
        { id: "anorien", label: "Valles de Anórien", texto: "los valles fértiles de Anórien, al abrigo de las Montañas Blancas" },
        { id: "lossarnach", label: "Huertos de Lossarnach", texto: "las tierras floridas y frutales de Lossarnach" },
        { id: "rhovanion", label: "Granja de Rhovanion", texto: "una granja apartada junto a los lindes de Rhovanion" }
      ],
      linaje: "hijo de familias labradoras acostumbradas al sudor estacional y al mutuo amparo",
      costumbres: "mide el mundo por cosechas, estaciones duras y la palabra dada ante el fuego del hogar, más amigo de la sencillez que de las pompas señoriales",
      capacidad_narrativa: "posee una resistencia práctica curtida en jornadas interminables al raso",
      prejuicio_sg: "desconfía por instinto de forasteros altivos, hechiceros errantes y partidas armadas sin estandarte conocido",
      miedo_sg: "",
      gancho: [
        "buscar un porvenir más allá de su comarca tras años de malas cosechas",
        "rehacer su vida lejos del humo de los saqueos que alcanzaron su valle",
        "proteger a los suyos respondiendo a peligros que ya llaman a las puertas de la aldea"
      ]
    },
    "Burgueses": {
      h: "burgués", m: "burguesa",
      tierras: [
        { id: "pelargir", label: "Pelargir (barrios gremiales)", texto: "los barrios gremiales y muelles de piedra de Pelargir" },
        { id: "minas_anor", label: "Minas Anor (niveles artesanos)", texto: "las avenidas escalonadas y talleres de Minas Anor" },
        { id: "bree_posada", label: "Bree (encrucijada mercantil)", texto: "las posadas bulliciosas y mercados de Bree" },
        { id: "tharbad", label: "Tharbad (puente y comercio)", texto: "la encrucijada mercantil de Tharbad, junto al viejo puente" },
        { id: "linhir", label: "Linhir (mercados del sur)", texto: "las riberas portuarias de Linhir y sus mercados del Anduin" }
      ],
      linaje: "criado entre oficios urbanos, cofradías, casas de comercio y murmuraciones de taberna",
      costumbres: "sabe leer gestos ajenos, ponderar acuerdos con rapidez y moverse entre nobles, guardias y pícaros sin perder el aplomo",
      capacidad_narrativa: "destaca por su desenvoltura social y agudeza para los asuntos de ciudad",
      prejuicio_sg: "mira con escepticismo a las gentes montaraces de costumbres ásperas y teme los disturbios que arruinan el comercio",
      miedo_sg: "",
      gancho: [
        "saldar una vieja deuda gremial buscando fortuna fuera de las murallas",
        "seguir el rastro de un encargo lucrativo lejos de las rutas acostumbradas",
        "demostrar que su temple vale tanto en camino abierto como bajo techo ciudadano"
      ]
    },
    "Rohirrim": {
      h: "rohir", m: "rohir",
      tierras: [
        { id: "calenardhon", label: "Calenardhon (pastizales abiertos)", texto: "los pastizales abiertos de Calenardhon, tierra de grandes caballadas" },
        { id: "eotheod", label: "Tierras de los Éothéod (Alto Anduin)", texto: "las riberas septentrionales del Anduin donde cabalgaron los antiguos Éothéod" },
        { id: "folde_oeste", label: "Marca de los valles verdes", texto: "las marcas fronterizas de los valles verdes bajo la estela de Eorl el Joven" }
      ],
      linaje: "miembro de los Eorlingas, devoto de Béma el Cazador —como llaman a Oromé— y heredero de los Hombres del Norte",
      costumbres: "aprendió a montar antes casi que a empuñar arma, cantando viejas gestas de corceles blancos, salas de madera labrada y juramentos sagrados",
      capacidad_narrativa: "entiende el temperamento de los caballos como pocos mortales y combate sobre la silla con soltura natural",
      prejuicio_sg: "arrastra un hondo encono contra los clanes dunlendinos de las colinas y odia sin reservas a orcos y huargos",
      miedo_sg: "siente hondo desasosiego cuando se ve obligado a internarse bajo tierra o lejos del cielo abierto",
      gancho: [
        "defender los vados y caballadas de su pueblo ante incursiones enemigas",
        "ganar renombre cantable junto a compañeros leales en las tierras abiertas"
      ]
    },
    "Beórnidas": {
      h: "beórnida", m: "beórnida",
      tierras: [
        { id: "alto_anduin", label: "Alto Anduin y lindes del Bosque", texto: "los calveros y praderas entre el Alto Anduin y los linderos del Bosque Negro" },
        { id: "carroca", label: "Cercanías de la Carroca", texto: "las cercanías de la Carroca y los pasos solitarios de las Montañas Nubladas" },
        { id: "colmenares", label: "Alquerías de los colmenares", texto: "las alquerías de madera rodeadas de colmenares junto al gran río" }
      ],
      linaje: "emparentado con las recias estirpes montañesas que rehúyen servidumbres y respetan el aliento salvaje del valle",
      costumbres: "lleva una existencia sobria junto a bestias y bosques, receloso de las multitudes y devoto de Oromé en el silencio del bosque",
      capacidad_narrativa: "posee una corpulencia formidable y una afinidad instintiva con osos, abejas y criaturas del bosque",
      prejuicio_sg: "odia a muerte a trasgos, orcos y huargos que infestan los pasos de montaña, y desconfía de desconocidos en sus linderos",
      miedo_sg: "",
      gancho: [
        "limpiar de trasgos y alimañas los vados del Anduin",
        "responder a un agravio antiguo cometido contra su clan",
        "escoltar viajeros dignos de confianza a través de los pasos montañosos"
      ]
    },
    "H. de los bosques": {
      h: "hombre de los bosques", m: "mujer de los bosques",
      tierras: [
        { id: "bosque_negro", label: "Claros del Bosque Negro", texto: "los claros escondidos del Bosque Negro y las riberas boscosas del Alto Anduin" },
        { id: "bosque_verde", label: "Empalizadas del Bosque Verde", texto: "las empalizadas de madera alzadas entre los ríos del Bosque Verde el Grande" },
        { id: "rhovanion_bosque", label: "Aldeas montaraces de Rhovanion", texto: "las aldeas montaraces de Rhovanion que resisten al avance sombrío de Dol Guldur" }
      ],
      linaje: "miembro de los montaraces del bosque, descendientes libres de los Hombres del Norte",
      costumbres: "camina bajo las copas centenarias con respeto hacia los árboles y veneración a Oromé el Cazador, encendiendo fuegos sin humo y compartiendo mesa austera",
      capacidad_narrativa: "lee el espesor del bosque con oído fino y paso leve, acostumbrado a vivir de la caza y la recolección",
      prejuicio_sg: "abomina de las arañas gigantes, orcos y servidores de la Sombra que envenenan el bosque, y recela de extraños ruidosos",
      miedo_sg: "",
      gancho: [
        "combatir la corrupción creciente que emana del sur del Bosque Negro",
        "rastrear partidas desaparecidas entre la espesura del valle",
        "abrir sendas seguras para las aldeas amenazadas del bosque"
      ]
    },
    "Dorwinrim": {
      h: "dorwinrim", m: "dorwinrim",
      tierras: [
        { id: "dorwinion", label: "Colinas y viñedos de Dorwinion", texto: "las colinas soleadas y viñedos de Dorwinion, a orillas del mar interior de Rhûn" },
        { id: "celduin", label: "Embarcaderos del Celduin", texto: "los embarcaderos fluviales del Celduin donde convergen barcazas de Esgaroth y del Este" },
        { id: "villas_rhun", label: "Villas lacustres de Rhûn", texto: "las villas mercantiles de vides doradas al abrigo de la brisa lacustre" }
      ],
      linaje: "fruto del encuentro entre los Hombres del Norte y viejos linajes meridionales amantes del comercio y la buena mesa",
      costumbres: "alterna hospitalidad generosa y gusto por el buen vino con una aguda cautela diplomática frente a vecinos belicosos",
      capacidad_narrativa: "mantiene un carácter firme e ingenioso, habituado a tratar con pueblos muy dispares",
      prejuicio_sg: "recela de las incursiones de los Aurigas y clanes orientales de las estepas",
      miedo_sg: "",
      gancho: [
        "abrir nuevas rutas mercantiles hacia el Oeste",
        "proteger los envíos y caravanas de vino de su clan",
        "desenredar intrigas de mercaderes y espías venidos de allende el mar de Rhûn"
      ]
    },
    "Lossoth": {
      h: "lossoth", m: "lossoth",
      tierras: [
        { id: "forochel_costa", label: "Costas heladas de Forochel", texto: "las costas heladas y bahías ventosas de Forochel, en el extremo norte de la Tierra Media" },
        { id: "cabo_hielos", label: "Campamentos del Cabo de Forochel", texto: "los campamentos de pieles y trineos de hueso junto a los hielos eternos del Cabo" },
        { id: "paramos_norte", label: "Páramos blancos septentrionales", texto: "los páramos blancos donde aún persiste la memoria fría de la caída de Arnor" }
      ],
      linaje: "descendiente de los Forodwaith, los Hombres de las Nieves adaptados al rigor ártico",
      costumbres: "sobrevive gracias a la paciencia silenciosa, al reparto comunitario del sustento y al dominio del hielo y el trineo",
      capacidad_narrativa: "soporta ventiscas y heladas capaces de quebrar a cualquier viajero del sur",
      prejuicio_sg: "guarda temor y desconfianza hacia las gentes meridionales, los metales extraños y los hechizos vinculados a Angmar",
      miedo_sg: "sufre incomodidad manifiesta bajo calores intensos o en ciudades cerradas y húmedas",
      gancho: [
        "descender hacia el sur empujado por la escasez de un invierno implacable",
        "seguir hacia el sur el presagio visto en las luces nocturnas del cielo",
        "hallar respuestas tras descubrir vestigios antiguos de reyes del Norte bajo la escarcha"
      ]
    },
    "Dunlendinos": {
      h: "dunlendino", m: "dunlendina",
      tierras: [
        { id: "tierras_brunas", label: "Colinas de las Tierras Brunas", texto: "las colinas brumosas de las Tierras Brunas, al oeste de las Montañas Nubladas" },
        { id: "ribera_isen", label: "Fortalezas de piedra junto al Isen", texto: "los clanes pastores y fortalezas de piedra seca junto al río Isen" },
        { id: "valles_altos", label: "Valles cerrados del oeste", texto: "los valles cerrados que aún recuerdan la llegada de los antepasados de Rohan" }
      ],
      linaje: "hijo de los Daen Coentis, los pueblos antiguos anteriores a la llegada de númenóreanos y rohirrim",
      costumbres: "atesora su lengua propia, los lazos de sangre del clan y un orgullo fogoso que tan pronto estalla en charla acalorada como en querella de armas",
      capacidad_narrativa: "posee un aguante montañés rudo y una tenacidad terca ante la privación",
      prejuicio_sg: "alimenta un rencor histórico contra los jinetes de Rohan y desconfía por principio de los dúnedain",
      miedo_sg: "guarda recelo supersticioso hacia la hechicería abierta y las ruinas embrujadas",
      gancho: [
        "hacer respetar el nombre de su clan frente a vecinos ambiciosos",
        "forjar renombre y alianzas provechosas lejos de sus colinas natales"
      ]
    },
    "Hombres del Este": {
      h: "oriental", m: "oriental",
      tierras: [
        { id: "estepas_rhun", label: "Estepas al este de Rhûn", texto: "las estepas barridas por el viento más allá del mar interior de Rhûn" },
        { id: "lindes_rhovanion", label: "Campamentos junto a Rhovanion", texto: "los campamentos de carromatos orientales alzados en la frontera de Rhovanion" },
        { id: "llanuras_aridas", label: "Llanuras de los jinetes nómadas", texto: "las fronteras áridas donde se miden los clanes nómadas a lomos de caballo" }
      ],
      linaje: "forjado entre confederaciones guerreras de las llanuras orientales",
      linajes: [
        { id: "auriga", label: "Aurigas (Pueblos de los Carros)", desc: "guerrero forjado entre los Aurigas, temidos conductores de carros de las estepas orientales", desc_f: "hija de los Aurigas, clanes famosos por sus carros de guerra en las estepas orientales" },
        { id: "balchoth", label: "Balchoth", desc: "miembro del clan Balchoth de las llanuras tendidas al este del Bosque Negro" },
        { id: "sagath", label: "Sagath", desc: "vástago de los jinetes Sagath de las estepas meridionales de Rhûn" }
      ],
      costumbres: "valora la templanza fría en combate, la pericia sobre carro o montura y un código marcial severo que desprecia la cobardía",
      capacidad_narrativa: "combate a caballo o sobre carro con frialdad temeraria y sabe domar bestias cerriles",
      prejuicio_sg: "guarda abierta hostilidad hacia los Dúnedain de Gondor y desprecia la vida muelle de Occidente",
      miedo_sg: "siente inquietud supersticiosa ante las tormentas oscuras y la tiniebla sin luna",
      gancho: [
        "probar su valía personal en tierras occidentales lejos de las rivalidades tribales",
        "cumplir un juramento de sangre lejos de su estepa natal",
        "buscar gloria y botín más allá de las fronteras de Gondor"
      ]
    },
    "Haradrim": {
      h: "haradrim", m: "haradrim",
      tierras: [
        { id: "harad_cercano", label: "Harad Cercano (oasis y dunas)", texto: "los oasis amurallados y dunas doradas del Harad Cercano" },
        { id: "lejano_harad", label: "Lejano Harad (selvas y llanuras)", texto: "las selvas cálidas y llanuras del Lejano Harad" },
        { id: "rutas_umbar", label: "Rutas caravanas hacia Umbar", texto: "las rutas de caravanas que enlazan el sur con Umbar y el curso bajo del Anduin" }
      ],
      linaje: "nacido bajo el sol implacable del Sur, entre estirpes orgullosas de guerreros, mercaderes y jinetes",
      costumbres: "viste telas vívidas y ligeras, observa un código exigente de honor personal y sabe orientarse entre espejismos y tormentas de arena",
      capacidad_narrativa: "tolera con naturalidad el calor abrasador y no se amilana ante el fulgor cegador del sol del mediodía",
      prejuicio_sg: "mira con recelo heredado a gondorianos, elfos y enanos, a quienes considera extraños o enemigos antiguos",
      miedo_sg: "resiste peor los inviernos crudos y las ventiscas del Norte",
      gancho: [
        "remontar los caminos del Anduin tras un exilio forzoso de su tierra",
        "recorrer las rutas costeras en pos de riquezas y nombre propio",
        "descifrar las oportunidades y amenazas que bullen en los reinos septentrionales"
      ]
    },
    "Corsarios": {
      h: "corsario", m: "corsaria",
      tierras: [
        { id: "umbar_muelles", label: "Umbar (muelles y astilleros)", texto: "los muelles fortificados y astilleros de Umbar" },
        { id: "calas_sur", label: "Ensenadas de las galeras del Sur", texto: "las ensenadas rocosas de la costa meridional, refugio de galeras ligeras" },
        { id: "harondor", label: "Puertos de Harondor y Belfalas", texto: "los puertos bulliciosos de Harondor y las aguas abiertas de la bahía de Belfalas" }
      ],
      linaje: "curtido entre marinos rebeldes y antiguos exiliados de sangre mezclada entre Gondor y Harad",
      costumbres: "lee las estrellas y las nubes como un libro abierto, acostumbrado a la disciplina ruda de cubierta y al lenguaje directo de los puertos",
      capacidad_narrativa: "nunca pierde el equilibrio ni el ánimo sobre cubierta y presiente los cambios de viento y marea",
      prejuicio_sg: "siente animadversión feroz hacia los Dúnedain de Gondor y mira por encima del hombro a los pueblos nórdicos",
      miedo_sg: "teme en silencio la fragilidad de la carne ante la enfermedad y la vejez",
      gancho: [
        "seguir el rastro de los tesoros costeros lejos de las purgas internas de la flota",
        "buscar fortuna por cuenta propia en tierra firme tras una traición naval"
      ]
    },
    "Variags": {
      h: "variag", m: "variag",
      tierras: [
        { id: "khand_mesetas", label: "Mesetas y fortalezas de Khand", texto: "las mesetas secas y fortalezas fronterizas de Khand" },
        { id: "campamentos_khand", label: "Frontera entre Mordor y Harad", texto: "los campamentos mercenarios entre Mordor y el Harad Cercano" },
        { id: "rutas_estepa", label: "Rutas áridas de Khand", texto: "las rutas áridas vigiladas por jinetes de camellos y caballos de estepa" }
      ],
      linaje: "criado en una sociedad austera y belicosa de mercenarios y caballería ligera",
      costumbres: "mide a cada individuo por su arrojo al primer choque y la eficacia de su acero, ajeno a escrúpulos sentimentales",
      capacidad_narrativa: "lucha con igual soltura a lomos de caballo o camello sin vacilar ante enemigos superiores",
      prejuicio_sg: "desconfía de todos por igual salvo de quienes cumplen su paga o demuestran fuerza superior",
      miedo_sg: "",
      gancho: [
        "vender su destreza al mejor postor lejos del yugo de los señores orientales",
        "romper viejas lealtades forzadas en busca de riqueza y mando propio"
      ]
    },
    "Núm. Negros": {
      h: "númenóreano negro", m: "númenóreana negra",
      tierras: [
        { id: "torres_umbar", label: "Torres oscuras de Umbar", texto: "las torres de piedra oscura de Umbar y los señoríos sombríos del Lejano Sur" },
        { id: "enclaves_rey", label: "Enclaves antiguos del Sur", texto: "los enclaves antiguos donde aún resuena el eco soberbio de la Última Númenor" },
        { id: "cortes_sur", label: "Cortes reservadas meridionales", texto: "las cortes reservadas donde se estudian artes prohibidas y linajes antiguos" }
      ],
      linaje: "vástago de los Hombres del Rey que renegaron de los Valar en los últimos días de Númenor",
      costumbres: "mantiene un porte arcaico e imponente, celoso de viejos manuscritos, ritos sombríos y una ambición fría que rara vez muestra sus cartas",
      capacidad_narrativa: "conserva parte de la talla imponente, longevidad y presencia dominante de los antiguos númenóreanos",
      prejuicio_sg: "profesa odio antiguo a los Dúnedain fieles y a los Elfos, y trata con altivez calculadora a pueblos menores",
      miedo_sg: "teme en lo hondo la muerte inevitable que arrebató la inmortalidad a su estirpe",
      gancho: [
        "reclamar saberes olvidados en tierras donde nadie conoce aún su verdadera estirpe",
        "forjar un destino propio al margen de los señores oscuros que exigen vasallaje ciego"
      ]
    },
    "Elfos Noldor": {
      h: "elfo noldo", m: "elfa noldo",
      tierras: [
        { id: "imladris", label: "Imladris (Rivendel)", texto: "las estancias apacibles de Imladris, el valle escondido de Elrond en Eriador" },
        { id: "mithlond_noldo", label: "Mithlond (Puertos Grises)", texto: "los Puertos Grises de Mithlond y los últimos refugios occidentales de Lindon" },
        { id: "eregion_memoria", label: "Lindon (memoria de Eregion)", texto: "las antiguas moradas élficas al oeste de las Montañas Azules, herederas del arte de Eregion" }
      ],
      linaje: "heredero de los Altos Elfos de la Casa de Finwë que regresaron de Valinor y levantaron reinos en Beleriand y Ost-in-Edhil",
      costumbres: "reverencia a Varda Elbereth y a Aulë el Hacedor; combina sed de saber, pasión por la artesanía sutil y una serenidad melancólica ante el lento ocaso de la Tercera Edad",
      capacidad_narrativa: "sus sentidos élficos perciben con nitidez leguas enteras bajo luna y estrellas, no conoce el sueño mortal sino un breve ensueño reparador, y sus manos despiertan con facilidad la virtud dormida en reliquias y artefactos",
      prejuicio_sg: "guarda un odio inmemorial hacia orcos, trolls y dragones desde las guerras de Beleriand, y observa con cauta distancia a los hombres ajenos al linaje de los Dúnedain",
      miedo_sg: "",
      gancho: [
        "preservar las obras antiguas de su pueblo antes de que partan los últimos navíos hacia el Oeste",
        "salir al encuentro de la Sombra que vuelve a agitarse en las tierras medias"
      ]
    },
    "Elfos Sindar": {
      h: "elfo sinda", m: "elfa sinda",
      tierras: [
        { id: "mithlond_sinda", label: "Mithlond y Lindon (Círdan)", texto: "los astilleros blancos y costas plateadas de Mithlond y Lindon, junto a Círdan" },
        { id: "lorien_sinda", label: "Lothlórien (mellyrn dorados)", texto: "los bosques dorados de Lothlórien bajo la luz de los mellyrn" },
        { id: "reino_bosque", label: "Reino del Bosque (norte de Rhovanion)", texto: "las salas cavernosas del Reino del Bosque al norte de Rhovanion" }
      ],
      linaje: "hijo de los Elfos Grises de Doriath y las Falas, que permanecieron en la Tierra Media bajo las estrellas por amor a sus aguas y bosques",
      linajes: [
        { id: "falathrim", label: "Falathrim (Elfos de los Puertos)", desc: "hijo de los Falathrim, los marinos grises de las Falas que construyen los navíos blancos de Lindon" },
        { id: "doriathrim", label: "Estirpe de Doriath", desc: "heredero de los Elfos Grises de la antigua Doriath que guardan la lengua y el canto de Thingol y Melian" },
        { id: "sindar_oriente", label: "Sindar de los grandes bosques", desc: "elfo sinda establecido entre los pueblos silvanos del este para guiar y custodiar sus arboledas", desc_f: "elfa sinda establecida entre los pueblos silvanos del este para guiar y custodiar sus arboledas" }
      ],
      costumbres: "venera a Elbereth y a Ulmo, Señor de las Aguas; viste grises y platas sobrios de factura exquisita y halla consuelo en el canto, la navegación y la añoranza serena del Mar",
      capacidad_narrativa: "mantiene visión penetrante bajo la luz estelar, oído agudísimo y un vínculo profundo con ríos, brisas marinas y navíos",
      prejuicio_sg: "mantiene trato cortés incluso con los enanos pese a viejas querellas, aunque aborrece sin tregua a orcos, huargos y dragones",
      miedo_sg: "",
      gancho: [
        "custodiar los senderos ocultos entre los reinos élficos ante presagios inquietantes",
        "recorrer por última vez los caminos de la Tierra Media antes de ceder al llamado de las gaviotas"
      ]
    },
    "Elfos Silvanos": {
      h: "elfo silvano", m: "elfa silvana",
      tierras: [
        { id: "lorien_silvano", label: "Lothlórien (copas y talan)", texto: "las copas elevadas y talan escondidos de Lothlórien" },
        { id: "bosque_negro_norte", label: "Norte del Bosque Negro", texto: "los sotos septentrionales del Bosque Verde —hoy llamado Bosque Negro—" },
        { id: "riberas_tawarwaith", label: "Arboledas de los Tawarwaith", texto: "las riberas boscosas donde aún resuenan antiguos cantares de los Tawarwaith" }
      ],
      linaje: "descendiente de los Tawarwaith que nunca cruzaron hacia Beleriand y ligaron su espíritu a las grandes arboledas",
      costumbres: "venera las estrellas de Varda y los cuernos de Oromé; ama la música ligera, la caza sigilosa entre el ramaje y las ropas de verde bosque y pardo que se funden con la fronda",
      capacidad_narrativa: "se desliza entre la maleza sin quebrar una rama, ve con claridad en la penumbra estelar y posee agilidad e ingenio chispeante",
      prejuicio_sg: "desconfía por instinto de los extraños que pisan sus bosques sin permiso y detesta a orcos, arañas y esbirros de Dol Guldur",
      miedo_sg: "",
      gancho: [
        "expulsar la ponzoña oscura que amenaza los árboles de su hogar",
        "dejar atrás por un tiempo la espesura movido por la curiosidad y los rumores del mundo mortal"
      ]
    },
    "Medio elfos": {
      h: "medio elfo", m: "medio elfa",
      tierras: [
        { id: "rivendel_me", label: "Rivendel (valle de Elrond)", texto: "el valle hospitalario de Rivendel, encrucijada de sabios élficos y viajeros del Norte" },
        { id: "dol_amroth_me", label: "Dol Amroth (torreones marinos)", texto: "los torreones marinos de Dol Amroth donde perduran antiguos ecos de Lorinand" },
        { id: "refugios_me", label: "Refugios fronterizos del Norte", texto: "los refugios fronterizos entre los reinos humanos y las casas de los Primeros Nacidos" }
      ],
      linaje: "portador de dos sangres y dos memorias, suspendido entre el destino fugaz de los Hombres y la larga vigilia de los Elfos",
      costumbres: "venera a Varda, Oromé y Ulmo; observa las pasiones breves de los mortales con una calma meditativa y rara vez juzga con ligereza",
      capacidad_narrativa: "heredó la vista clara bajo las estrellas y una resistencia natural frente a enfermedades y dolencias comunes",
      prejuicio_sg: "detesta por encima de todo a los orcos y a cuantos destruyen tanto obras élficas como hogares humanos",
      miedo_sg: "",
      gancho: [
        "hallar su propio sentido en la Tierra Media sin quedar atrapado entre la nostalgia élfica y la prisa humana",
        "tender puentes entre pueblos distantes cuando más arrecia el peligro común"
      ]
    },
    "Enanos": {
      h: "enano", m: "enana",
      tierras: [
        { id: "ered_luin", label: "Montañas Azules (Ered Luin)", texto: "las galerías labradas de las Montañas Azules (Ered Luin) al oeste de la Comarca" },
        { id: "colinas_hierro", label: "Colinas de Hierro", texto: "las forjas profundas de las Colinas de Hierro, al este de la Montaña Solitaria" },
        { id: "montanas_grises", label: "Montañas Grises (Ered Mithrin)", texto: "los salones antiguos excavados en las Montañas Grises antes del acoso de los dragones" },
        { id: "exilio_durin", label: "Tierras Brunas / exilio de Durin", texto: "los campamentos mineros del Pueblo de Durin tras los largos años de exilio" }
      ],
      linaje: "hijo de los Siete Padres moldeados por Aulë, a quien veneran como Mahal, guardián celoso del secreto idioma khuzdul",
      linajes: [
        { id: "barbiluengo", label: "Barbiluengos (Pueblo de Durin)", desc: "heredero del Pueblo de Durin el Inmortal —los Barbiluengos— moldeados por Aulë, a quien veneran como Mahal" },
        { id: "barba_fuego", label: "Barbas de Fuego", desc: "vástago de la casa de los Barbas de Fuego de las Montañas Azules, devoto de Mahal y celoso guardián del khuzdul" },
        { id: "hombros_anchos", label: "Hombros Anchos", desc: "descendiente de los Hombros Anchos de Ered Luin, curtido en la piedra viva y fiel a las leyes de Mahal" }
      ],
      costumbres: "honra el trabajo incansable en piedra y metal, la lealtad férrea hacia su linaje y una reserva imperturbable ante cualquier extraño",
      capacidad_narrativa: "resiste venenos, fatigas y penurias físicas mucho mejor que las razas altas y orienta su paso en la penumbra de las galerías",
      prejuicio_sg: "conserva un odio jurado contra trasgos, orcos y dragones, y trata con cautela distante a los elfos por agravios de eras pasadas",
      miedo_sg: "desconfía hondamente de las aguas profundas y de cualquier arte mágica ajena a la forja y las runas de piedra",
      gancho: [
        "recobrar reliquias perdidas de su casa y devolver brillo al nombre de sus mayores",
        "saldar un antiguo agravio contra las huestes oscuras de las montañas",
        "abrir nuevas vetas y rutas comerciales seguras a través de los pasos montañosos"
      ]
    },
    "Hobbits": {
      h: "hobbit", m: "hobbit",
      tierras: [
        { id: "hobbiton", label: "Hobbiton (la Comarca)", texto: "un acogedor smial excavado en la Colina de Hobbiton, en el corazón de la Comarca" },
        { id: "delagua", label: "Delagua (la Comarca)", texto: "una tranquila madriguera junto al estanque y el molino de Delagua, en la Comarca" },
        { id: "los_gamos", label: "Los Gamos (junto al Brandivino)", texto: "una gran hacienda familiar entre los setos de Los Gamos, junto al Bosque Viejo" },
        { id: "cuaderna_sur", label: "Valle Largo (Cuaderna del Sur)", texto: "una sosegada morada entre plantaciones de hierba para pipa en la Cuaderna del Sur" },
        { id: "bree_hobbit", label: "País de Bree", texto: "una cómoda casa a media altura en las laderas de Bree, donde conviven medianos y Gente Grande" },
        { id: "brandivino", label: "Riberas del Brandivino", texto: "las riberas apacibles del Brandivino entre huertos, muelles de barcazas y caminos de carro" }
      ],
      linaje: "descendiente de los medianos que hace siglos cruzaron las Montañas Nubladas hacia la paz de Eriador",
      linajes: [
        { id: "peloso", label: "Peloso", desc: "hobbit de la rama de los Pelosos —los más numerosos, de piel parda, pies ligeros y gran apego por los smials excavados en colinas—" },
        { id: "albo", label: "Albo", desc: "hobbit de la rama de los Albos —algo más esbeltos, de tez clara, curiosos hacia los bosques y más dados a las letras y los relatos antiguos—" },
        { id: "fuerte", label: "Fuerte", desc: "hobbit de la rama de los Fuertes —más recios y anchos de hombros, amigos de las riberas fluviales, las barcas y la tierra llana—" }
      ],
      costumbres: "adora la buena mesa, los regalos de cumpleaños, los árboles genealógicos y la hierba para pipa reposada, escondiendo bajo su aire pacífico un temple inesperado",
      capacidad_narrativa: "posee un paso prodigiosamente silencioso, mano certera para lanzar piedras o dardos y una entereza moral difícil de quebrar",
      prejuicio_sg: "mira con recelo cómico todo asunto de la Gente Grande, y más aún cualquier noticia sobre trasgos, lobos o magos entrometidos",
      miedo_sg: "rehúye por instinto los peligros espectrales y los lances innecesarios lejos de una buena despensa",
      gancho: [
        "honrar una vieja promesa que lo empujó más allá de las fronteras de la Comarca",
        "saldar una antigua deuda familiar lejos de la tranquilidad del hogar",
        "seguir una curiosidad irreprimible por ver qué hay más allá de las lindes de la Comarca",
        "descubrir hasta dónde llega el coraje oculto de un mediano cuando el ancho mundo llama a su puerta"
      ]
    },
    "Umli": {
      h: "umli", m: "umli",
      tierras: [
        { id: "montanas_grises_umli", label: "Montañas Grises y límite de Forochel", texto: "las estribaciones heladas cercanas a las Montañas Grises y el límite de Forochel" },
        { id: "valles_boreales", label: "Valles mineros del lejano Norte", texto: "los valles mineros del lejano norte donde apenas alcanzan las crónicas de Gondor" },
        { id: "rutas_boreales", label: "Rutas boreales de trueque", texto: "las rutas de trueque boreal entre cazadores de pieles y herreros norteños" }
      ],
      linaje: "de sangre mezclada entre antiguos enanos errantes y hombres recios del Septentrión, devoto de Mahal",
      costumbres: "mantiene una existencia austera y posesiva de sus herramientas, sobrio en el habla y habituado a trabajar hierro y piedra bajo ventiscas",
      capacidad_narrativa: "soporta fríos extremos con pasmosa naturalidad y apenas precisa unas horas de descanso al día",
      prejuicio_sg: "profesa aversión feroz hacia dragones blancos y huargos del Norte",
      miedo_sg: "sufre pesadez manifiesta bajo climas cálidos",
      gancho: [
        "bajar hacia las tierras templadas en busca de buenos metales y herrería",
        "indagar noticias ciertas sobre las antiguas ramas de su linaje mestizo",
        "ganarse un lugar propio donde nadie cuestione su origen mestizo"
      ]
    },
    "Woses": {
      h: "wose", m: "wose",
      tierras: [
        { id: "druadan", label: "Bosque de Drúadan (Anórien)", texto: "el corazón cerrado del bosque de Drúadan en Anórien" },
        { id: "druwaith_iaur", label: "Bosques de Druwaith Iaur", texto: "las espesuras antiguas del Druwaith Iaur más allá de las Montañas Blancas" },
        { id: "senderos_wose", label: "Senderos ocultos del bosque antiguo", texto: "los senderos ocultos que solo conocen los Hombres Salvajes del Bosque" }
      ],
      linaje: "miembro de los Drúedain, pueblo antiquísimo anterior a la llegada de los númenóreanos a la Tierra Media",
      costumbres: "talla figuras de piedra vigilantes en los lindes del bosque, guarda silencio elocuente y conoce hierbas, venenos y pasos secretos mejor que cualquier mapa",
      capacidad_narrativa: "se confunde con troncos y sombras vegetales y resiste venenos y toxinas con vigor ancestral",
      prejuicio_sg: "detesta a los orcos ('gorgûn') por encima de todo y recela de los caballeros y leñadores que talan los árboles antiguos",
      miedo_sg: "huye del estruendo cerrado de las ciudades de piedra",
      gancho: [
        "vigilar las incursiones enemigas que amenazan la paz de sus arboledas sagradas",
        "guiar de forma discreta a viajeros dignos que respetan la ley antigua del bosque"
      ]
    },
    "Medio orcos": {
      h: "medio orco", m: "medio orco",
      tierras: [
        { id: "isengard_arrabales", label: "Arrabales entre Isengard y Tierras Brunas", texto: "los arrabales sombríos entre Isengard, las Tierras Brunas y los caminos de Eriador" },
        { id: "pasos_fronterizos", label: "Pasos montañosos de contrabandistas", texto: "los pasos de montaña fronterizos donde operan bandas mixtas y contrabandistas" },
        { id: "posadas_turbias", label: "Posadas fronterizas de mala fama", texto: "las posadas turbias frecuentadas por espías y desertores" }
      ],
      linaje: "producto áspero del cruce entre sangre humana y orca, rechazado por unos y temido por otros",
      costumbres: "aprendió desde niño a responder al desprecio con cinismo, violencia medida y un instinto certero para detectar debilidades ajenas",
      capacidad_narrativa: "tolera la luz del día mucho mejor que un orco común conservando ojos agudos en la penumbra",
      prejuicio_sg: "desprecia la ingenuidad de campesinos y nobles y desconfía de sus propios congéneres",
      miedo_sg: "",
      gancho: [
        "imponer respeto a golpes de acero y astucia en un mundo que solo ofrece recelo",
        "sobrevivir por cuenta propia lejos de los látigos de señores que lo usan como carne de cañón"
      ]
    },
    "Orcos": {
      h: "orco", m: "orco",
      tierras: [
        { id: "gundabad", label: "Túneles de Gundabad y Montañas Nubladas", texto: "las cavernas húmedas bajo las Montañas Nubladas y los túneles de Gundabad" },
        { id: "ephel_duath", label: "Barrancos de Ephel Dúath (Mordor)", texto: "los barrancos cenicientos de las Ephel Dúath y las guaridas de Mordor" },
        { id: "madrigueras_dol_guldur", label: "Madrigueras cerca de Dol Guldur", texto: "las madrigueras excavadas en las colinas cercanas a Dol Guldur" }
      ],
      linaje: "criatura surgida de la burla y corrupción antigua, endurecida en manadas pendencieras",
      costumbres: "no conoce más ley que la fuerza bruta ni más consuelo que el saqueo nocturno, las riñas por chatarra y la astucia cruel para emboscar al descuidado",
      capacidad_narrativa: "ve en la oscuridad casi tan bien como a plena luz, resiste dolencias corrientes y marcha sin tregua durante noches enteras",
      prejuicio_sg: "odia a elfos, enanos y dúnedain con furor rabioso, aunque recela casi tanto de las tribus orcas vecinas",
      miedo_sg: "aborrece y teme la luz solar directa, que quema sus ojos y merma su brío",
      gancho: [
        "escapar de caudillos más crueles y labrarse botín propio en bandas errantes",
        "acechar caminos oscuros y ruinas olvidadas lejos de los bastiones vigilados"
      ]
    },
    "Uruk-hai": {
      h: "uruk-hai", m: "uruk-hai",
      tierras: [
        { id: "gorgoroth", label: "Barracones negros de Gorgoroth", texto: "los barracones negros y herrerías militares de Gorgoroth" },
        { id: "valles_ceniza", label: "Valles de ceniza en Mordor", texto: "los valles de ceniza y campamentos militares del interior de Mordor" },
        { id: "partidas_norte", label: "Partidas destacadas hacia el Norte", texto: "las partidas de élite destacadas en vanguardia hacia los pasos del Norte" }
      ],
      linaje: "perteneciente a la raza mayor de trasgos guerreros, más altos, recios y disciplinados que las chusmas menores",
      costumbres: "desprecia la cobardía de los snagas comunes, somete su furia a la disciplina de escuadra y soporta marchas forzadas a pleno día",
      capacidad_narrativa: "no cede ante la luz solar como los orcos menores y posee una resistencia corporal temible",
      prejuicio_sg: "odia por igual a los pueblos libres del Oeste y desprecia a las estirpes orcas débiles",
      miedo_sg: "",
      gancho: [
        "encabezar partidas de vanguardia y someter bandas dispersas bajo su mando",
        "abrirse paso a sangre y hierro más allá de los confines de su fortaleza natal"
      ]
    },
    "Medio trolls": {
      h: "medio troll", m: "medio troll",
      tierras: [
        { id: "harad_khand", label: "Guarniciones entre Lejano Harad y Khand", texto: "las guarniciones ásperas entre el Lejano Harad y Khand" },
        { id: "lindes_sur", label: "Lindes fronterizas del Sur", texto: "las lindes fronterizas del Sur donde impera la fuerza brutal" },
        { id: "campamentos_mercenarios", label: "Campamentos mercenarios del Sur", texto: "los campamentos mercenarios que buscan rompedores de filas colosales" }
      ],
      linaje: "fruto temible de linajes gigantescos del Sur endurecido entre combates y servidumbres sangrientas",
      costumbres: "impone silencio con su sola sombra y resuelve casi cualquier disputa mediante peso, disciplina dura y acero pesado",
      capacidad_narrativa: "goza de piel coriácea, zancada enorme y una tolerancia solar ajena a los trolls puros",
      prejuicio_sg: "mira con brutal indiferencia a cualquiera demasiado pequeño para hacerle frente",
      miedo_sg: "",
      gancho: [
        "cobrar tributo a punta de hierro como guardia temida en caravanas y fortalezas",
        "buscar adversarios y botín dignos de su fuerza colosal"
      ]
    },
    "Trolls": {
      h: "troll", m: "troll",
      tierras: [
        { id: "yermos_trolls", label: "Yermos de los Trolls (Montañas Nubladas)", texto: "las gargantas umbrías de las Montañas Nubladas y los Yermos de los Trolls" },
        { id: "tierras_asperas", label: "Cavernas de las Tierras Ásperas", texto: "las cavernas hondas de las Tierras Ásperas lejos del alba" },
        { id: "desfiladeros_humedos", label: "Desfiladeros umbríos", texto: "los desfiladeros húmedos donde aguardan emboscadas nocturnas" }
      ],
      linaje: "bestia colosal forjada antaño en la sombra a imitación burlona de los Ents",
      costumbres: "lento de pensamiento pero pavoroso en cuerpo a cuerpo, vive atento a llenar el vientre, acumular chatarra brillante y refugiarse antes del amanecer",
      capacidad_narrativa: "posee cuero pétreo natural y una fuerza capaz de hendir escudos y murallas",
      prejuicio_sg: "detesta todo cuanto porta luz, fuego y acero élfico o dúnadan",
      miedo_sg: "teme mortalmente el sol del mediodía, cuyo primer rayo amenaza con devolverlo a piedra inmóvil",
      gancho: [
        "merodear caminos montañosos al caer la noche tras el rastro de ganado y viajeros incautos",
        "servir de ariete viviente en incursiones nocturnas de señores oscuros"
      ]
    },
    "Olog-hai": {
      h: "olog-hai", m: "olog-hai",
      tierras: [
        { id: "udun_mordor", label: "Ciudadelas de Udûn (Mordor)", texto: "las ciudadelas negras de Mordor y los desfiladeros de Udûn" },
        { id: "bastiones_bosque", label: "Bastiones del sur del Bosque Negro", texto: "los bastiones sombríos en el sur del Bosque Negro" },
        { id: "tierras_ceniza", label: "Columnas de asalto de Mordor", texto: "las columnas pesadas de asalto desplegadas en tierras cubiertas de ceniza" }
      ],
      linaje: "raza astuta y endurecida de trolls de guerra, más ágil y disciplinada que los brutos de caverna",
      costumbres: "conserva un silencio feroz, obedece órdenes tácticas sin pánico y soporta la luz diurna mientras persista la voluntad que los guía",
      capacidad_narrativa: "aúna la mole implacable de los trolls con astucia táctica y piel acorazada",
      prejuicio_sg: "aborrece a los Pueblos Libres y aplasta sin piedad a los trasgos menores que estorban",
      miedo_sg: "",
      gancho: [
        "encabezar asaltos pesados allí donde las fortificaciones enemigas resisten",
        "custodiar pasos estratégicos bajo designios oscuros lejos de Mordor"
      ]
    }
  };

  const DESCRIPCIONES_PRIMARIAS_HISTORIA = {
    sin_armadura: "moverse con soltura sin el estorbo de las cotas",
    cuero: "desenvolverse cómodamente embutido en cuero ligero",
    cuero_endurecido: "maniobrar protegido con cuero endurecido",
    cota_malla: "soportar el peso de la malla en marcha y combate",
    coraza: "luchar enfundado en coraza pesada",
    de_filo: "manejar con destreza hojas de acero",
    contundentes: "descargar golpes certeros con armas contundentes",
    a_2_manos: "blandir grandes armas a dos manos",
    arrojadizas: "arrojar armas ligeras con tino mortal",
    proyectiles: "templar arcos y ballestas con ojo certero",
    armas_asta: "mantener a raya al enemigo con armas de asta",
    trepar: "escalar muros y riscos escarpados",
    montar: "gobernar la montura al galope",
    nadar: "vadear ríos bravos y aguas profundas",
    rastrear: "seguir huellas casi borradas sobre piedra o hierba",
    emboscar: "asestar golpes por sorpresa desde las sombras",
    acechar_esconderse: "deslizarse con sigilo sin ser visto ni oído",
    abrir_cerraduras: "forzar cerrojos y cerraduras delicadas",
    desactivar_trampas: "detectar y desarmar mecanismos ocultos",
    leer_runas: "descifrar runas antiguas y manuscritos arcanos",
    usar_objetos: "despertar el poder oculto en artefactos y talismanes",
    sortilegios_dirigidos: "proyectar sortilegios con pulso certero",
    percepcion: "advertir indicios sutiles que escapan a otros",
    desarrollo_fisico: "endurecer su cuerpo frente a heridas y fatigas",
    liderazgo_influencia: "persuadir, negociar e inspirar respeto entre ajenos",
    bonificacion_defensiva: "esquivar y desviar ataques con reflejos prestos"
  };

  const DESCRIPCIONES_SECUNDARIAS_HISTORIA = {
    acrobacia: "desarrolló agilidad acrobática para sortear obstáculos y caídas",
    acrobacias: "desarrolló agilidad acrobática para sortear obstáculos y caídas",
    actuar: "aprendió a fingir papeles y mover emociones ante un público",
    armeria: "conoce la forja y el temple de armas de guerra",
    baile: "reproduce danzas y movimientos rituales con pasmosa soltura",
    caligrafia: "traza manuscritos y sellos con pulso refinado",
    cambiar_forma: "cultivó el don ancestral de mudar su forma en oso",
    cantar: "mantiene vivos cantares y baladas antiguas con su voz",
    canteria: "interpreta vetas de roca, bóvedas y obra en piedra",
    carpinteria: "trabaja la madera con precisión práctica y artesanal",
    cavar: "domina la excavación de galerías, trincheras y túneles",
    cazar: "sabe seguir huellas, tender trampas y cobrar piezas en campo abierto",
    climatologia: "lee las nubes, vientos y señales del cielo para anticipar tormentas",
    cocinar: "sabe improvisar sustento y buen rancho incluso en ruta",
    comerciar: "domina el regateo, las tasas y el valor real de cada mercancía",
    conocimiento_cielos: "se orienta bajo las estrellas y mide los ciclos del firmamento",
    conocimiento_cuevas: "reconoce el trazado natural de grutas y pasos subterráneos",
    construir_trampas: "improvisa cepos y trampas ocultas con los recursos del terreno",
    contorsionismo: "aprendió a escurrirse por huecos imposibles y soltarse de ataduras",
    cordeleria: "domina nudos firmes, amarres y maniobras con cuerdas en altura",
    curar: "conoce emplastos, hierbas y cuidados para sanar heridas graves",
    curtido: "curte cueros y prepara arreos resistentes para la intemperie",
    dar_volteretas: "absorbe golpes y rodamientos bruscos con agilidad instintiva",
    diplomacia: "sabe negociar pactos y templar ánimos hostiles",
    esquiar: "se desliza con destreza sobre nieve y hielo en pasos invernales",
    forrajear: "encuentra agua, raíces y refugio donde otros solo ven yermo",
    hacer_flechas: "empluma y talla flechas equilibradas en campaña",
    heraldica: "reconoce blasones, linajes y emblemas de antiguos reinos",
    herreria: "pasó horas junto al yunque y la fragua dominando el hierro",
    jugar: "conoce los entresijos del azar y los lances de taberna",
    mana: "despliega notable maña manual, trucos visuales y escamoteos veloces",
    mando: "ejerce autoridad natural sobre compañeros y cuadrillas en peligro",
    meditacion: "acalla la mente en serenos trances meditativos",
    musica: "arranca melodías y conoce la escritura musical",
    navegar: "lee corrientes, estrellas y vientos para orientarse en el mar",
    oratoria: "mueve voluntades y serena o enciende los ánimos con su palabra",
    orfebreria: "posee vista y pulso delicado para gemas, filigranas y metales nobles",
    pastoreo: "guía y ampara rebaños y bestias mansas con voz firme",
    poesia: "compone versos y enigmas al modo de los antiguos cronistas",
    primeros_auxilios: "sabe restañar hemorragias y entablillar fracturas en pleno lance",
    remar: "bregó en botes y galeras manteniendo el ritmo bajo tormenta",
    senales: "transmite avisos a distancia por destellos, humos y toques",
    tactica: "evalúa el terreno y la disposición de fuerzas antes de entablar combate",
    tallar_madera: "talla madera y hueso con pulso paciente y detalle fino",
    timonear: "gobierna el timón entre bajíos, arrecifes y marejadas",
    tocar_instrumento: "arranca melodías memorables de un instrumento viajero",
    trabajar_cuero: "curte pieles y cose arreos y armaduras de cuero",
    zambullirse: "salta desde alturas al agua controlando la caída"
  };

  const NOMBRES_CARACS_HISTORIA = {
    fuerza: "Fuerza",
    agilidad: "Agilidad",
    constitucion: "Constitución",
    inteligencia: "Inteligencia",
    intuicion: "Intuición",
    presencia: "Presencia"
  };

  const CARAC_FORTALEZA_NARR = {
    fuerza: "una pujanza física formidable",
    agilidad: "una agilidad presta y unos reflejos afilados",
    constitucion: "un aguante incansable",
    inteligencia: "una lucidez penetrante y gran memoria",
    intuicion: "un instinto certero y honda sensibilidad",
    presencia: "una presencia magnética que impone respeto sin alzar la voz"
  };

  const CARAC_DEBILIDAD_NARR = {
    fuerza: "una menor pujanza física",
    agilidad: "cierta pesadez en los movimientos rápidos",
    constitucion: "una complexión menos sufrida ante el desgaste prolongado",
    inteligencia: "escaso apego a las sutilezas eruditas",
    intuicion: "cierta dificultad para leer presagios o segundas intenciones",
    presencia: "un trato discreto al que cuesta imponerse en una sala"
  };

  function yEs(siguienteTexto) {
    const s = String(siguienteTexto || '').trim().replace(/^["«(¿¡]+/, '').toLowerCase();
    // En español se usa "e" ante sonido /i/ inicial ("i-" o "hi-" no seguida de diptongo "ie"/"ia"/"io")
    if (/^(i|í|hi(?![aeo]))/i.test(s)) return ' e ';
    return ' y ';
  }

  function unirListaEs(arr) {
    const clean = (arr || []).filter(Boolean);
    if (clean.length === 0) return "";
    if (clean.length === 1) return clean[0];
    if (clean.length === 2) return `${clean[0]}${yEs(clean[1])}${clean[1]}`;
    const last = clean[clean.length - 1];
    return `${clean.slice(0, -1).join(', ')}${yEs(last)}${last}`;
  }

  function obtenerSexoSeleccionado() {
    const sel = document.getElementById('ap1-sexo-select');
    return (sel && sel.value === 'M') ? 'M' : 'H';
  }

  function obtenerSubgrupoSeleccionado() {
    const sel = document.getElementById('ap1-subgrupo-select');
    return (sel && sel.value) ? sel.value : '';
  }

  function resolverNombreArma(armaIdOrName) {
    if (!armaIdOrName) return "";
    const cat = obtenerCatalogoArmasST4();
    const enc = cat.find(a => a.id === armaIdOrName || a.nombre === armaIdOrName);
    return enc ? enc.nombre : String(armaIdOrName);
  }

  function limpiarNombreIdiomaNarrativo(nombre) {
    return String(nombre || '')
      .replace(/\s*\([^)]*\)/g, '')
      .trim();
  }

  function limpiarNombreObjetoNarrativo(nombre) {
    let s = String(nombre || '').trim();
    if (!s) return '';
    if (/saco de dormir.*manta/i.test(s)) return 'una manta de lana';
    if (/yesca\s+y\s+pedernal/i.test(s)) return 'yesca y pedernal';
    if (/^gran pan\b/i.test(s)) return 'gran pan';
    if (/pan de viaje|lembas/i.test(s)) return /lembas/i.test(s) && !/pan de viaje/i.test(s) ? 'pan élfico lembas' : 'pan de viaje';
    s = s.replace(/\s*\([^)]*\)/g, '').replace(/\s*\/.*$/, '').trim();
    const low = s.toLowerCase();
    if (!low) return '';
    if (/^(un|una|unos|unas)\s+/i.test(low)) return low;
    const esHierbaST5 = (REGLAS_MERP.tablaST5 || []).some(h => {
      const nH = String(h.nombre || '').replace(/\s*\([^)]*\)/g, '').trim().toLowerCase();
      return nH && (nH === low || low.startsWith(nH));
    });
    if (esHierbaST5 || /^(mirenna|athelas|ul-naur|arlan|miruvor|jojoba|jojojopo|regglen|delrean|suranie|kelventari|rewk|vinuk|witan|thurl)$/i.test(low)) {
      return `una dosis de ${low}`;
    }
    if (/^(escarpias|estacas)\b/i.test(low)) return `unas ${low}`;
    if (/^(pantalones|pivotes|brazales)\b/i.test(low)) return `unos ${low}`;
    if (/^(boleadoras|provisiones|raciones|ropas|herramientas|flechas|alforjas|botas|grebas|pieles|hierbas|vendas|virotes|saetas|monedas)/i.test(low)) {
      return low;
    }
    if (/^(aceite|agua|sal|tinta|vino|cerveza|aguardiente)/i.test(low)) {
      return `un frasco de ${low}`;
    }
    if (/^(caballo|poni|poney|corcel|mulo|asno|barco|bote|carromato|carro|arco|escudo|yelmo|laúd|cuchillo|puñal|bastón|frasco|equipo|saco|farol|candil|espejo|pedernal|odre|carcaj|sombrero|cinturón|cinto|zurrón|martillo|pico|catalejo|garfio|anillo|broche|amuleto|medallón|talismán|brazalete|cuerno|silbato|pergamino|libro|diario|tintero|estuche|ganzúa|petate|sobretodo|juego)/i.test(low)) {
      if (low === 'ganzúa') return 'un juego de ganzúas';
      return `un ${low}`;
    }
    if (/^hacha/i.test(low)) return `un ${low}`;
    return `una ${low}`;
  }

  function limpiarNombreArmaNarrativo(nombre) {
    const low = String(nombre || '').trim().toLowerCase();
    if (!low) return '';
    if (/^(boleadoras)/i.test(low)) return low;
    if (/^(arco|mandoble|martillo|mayal|flagelo|tridente|bastón|puñal|cuchillo|virote|garrote|látigo)/i.test(low)) return `un ${low}`;
    return `una ${low}`;
  }

  function elegirOrigenMonetarioCGT2(slot, varIdx = 0) {
    const origenes = [
      'fruto de una herencia familiar',
      'reunida tras años de paciente ahorro',
      'recibida como pago por un antiguo servicio',
      'procedente de la dote de partida de los suyos'
    ];
    const seed = (Number(varIdx) || 0) + (Number(slot?.mo) || 0);
    return origenes[Math.abs(seed) % origenes.length];
  }

  function describirEleccionHistorial(slot, modoNarrativo = true, varIdx = 0) {
    if (!slot || !slot.tipo) return null;
    if (slot.tipo === 'grados_no_profesionales') {
      const habNom = formatearNombreHab(slot.hab || 'habilidad');
      if (!modoNarrativo) {
        return slot.subopcion === 'secundaria'
          ? `aprendió con tesón ${habNom} (+5 grados en habilidad secundaria)`
          : `dedicó tiempo de juventud a perfeccionar ${habNom} (+2 grados fuera de profesión)`;
      }
      return slot.subopcion === 'secundaria'
        ? `cultivó desde joven el oficio de ${habNom.toLowerCase()} al margen de sus deberes habituales`
        : `dedicó años de mocedad a adiestrarse en ${habNom.toLowerCase()} fuera de su disciplina principal`;
    }
    if (slot.tipo === 'incremento_caracteristicas') {
      if (!slot.submodo || slot.submodo === 'una_carac_2') {
        const key = slot.carac_1 || slot.hab || 'fuerza';
        if (!modoNarrativo) {
          return `su naturaleza se vio marcada por una cualidad sobresaliente en ${NOMBRES_CARACS_HISTORIA[key] || key} (+2)`;
        }
        return `destacó ya desde temprano por ${CARAC_FORTALEZA_NARR[key] || ('su ' + (NOMBRES_CARACS_HISTORIA[key] || key))}`;
      }
      const keys = [slot.carac_1 || 'fuerza', slot.carac_2 || 'agilidad', slot.carac_3 || 'constitucion'];
      if (!modoNarrativo) {
        return `cultivó un desarrollo equilibrado en ${unirListaEs(keys.map(k => NOMBRES_CARACS_HISTORIA[k] || k))} (+1 a cada una)`;
      }
      return `forjó un temple equilibrado entre ${unirListaEs(keys.map(k => (NOMBRES_CARACS_HISTORIA[k] || k).toLowerCase()))}`;
    }
    if (slot.tipo === 'idiomas') {
      return modoNarrativo
        ? `convivió desde joven con viajeros de lenguas dispares y aprendió a hacerse entender en varias hablas`
        : `tuvo ocasión de convivir con gentes diversas y asimilar varios idiomas (+5 grados de idioma)`;
    }
    if (slot.tipo === 'capacidades_especiales') {
      if (slot.rango === '51-55') {
        const sec = (REGLAS_MERP.habilidadesSecundarias || []).find(s => s.id === (slot.hab_secundaria_esp || slot.hab));
        const nomSec = (sec ? sec.nombre : formatearNombreHab(slot.hab_secundaria_esp || slot.hab)).toLowerCase();
        return modoNarrativo
          ? `mostró una destreza asombrosa y casi innata en ${nomSec}`
          : `destacó de forma extraordinaria en ${sec ? sec.nombre : formatearNombreHab(slot.hab_secundaria_esp || slot.hab)} (+15)`;
      }
      if (slot.rango === '66-70') {
        const trMap = {
          todas: 'toda clase de peligros y sortilegios',
          tr_esencia: 'las artes de la Esencia',
          tr_canalizacion: 'los poderes de Canalización',
          tr_venenos: 'venenos y ponzoñas',
          tr_enfermedad: 'fiebres y pestes'
        };
        return modoNarrativo
          ? `desarrolló una entereza sorprendente frente a ${trMap[slot.tr_elegida] || 'la adversidad'}`
          : `forjó una temple inusual frente a ${trMap[slot.tr_elegida] || 'adversidades'} (+10 TR)`;
      }
      if (slot.rango === '01-50') {
        const nomPrim = formatearNombreHab(slot.hab_primaria_esp || 'una habilidad primaria').toLowerCase();
        return modoNarrativo
          ? `recibió un talento natural poco común en ${nomPrim}`
          : `recibió un don innato en ${formatearNombreHab(slot.hab_primaria_esp || 'una habilidad primaria')} (+5)`;
      }
      const tit = slot.titulo_corto || TITULOS_CORTOS_CAPACIDADES[slot.rango] || slot.detalle || slot.capacidad || 'capacidad especial singular';
      if (!modoNarrativo) {
        return `posee una aptitud poco común: ${tit.replace(/\.$/, '')}`;
      }
      const titLimpio = tit.replace(/\s*\([^)]*\)/g, '').replace(/\.$/, '').trim();
      if (/muy observador/i.test(titLimpio)) return 'posee una mirada penetrante a la que rara vez escapa un detalle o una huella';
      if (/empat[íi]a.*animal/i.test(titLimpio)) return 'mantiene un vínculo singular con un leal compañero animal que lo sigue desde joven';
      if (/resistencia al dolor/i.test(titLimpio)) return 'soporta golpes y heridas graves con un estoicismo asombroso';
      if (/o[íi]do.*agudo/i.test(titLimpio)) return 'goza de un oído tan fino que percibe pasos en el silencio más denso';
      return `conserva una aptitud poco común: ${titLimpio.charAt(0).toLowerCase() + titLimpio.slice(1)}`;
    }
    if (slot.tipo === 'objetos_especiales') {
      const sub = slot.subtipo_obj || (slot.rango === '61-89' ? 'sortilegios_diarios' : 'bono_habilidad');
      const rawNom = (slot.nombre_obj || '').trim() || sugerirNombreObjetoPorRango(slot.rango, sub, slot.target_obj, slot.obj_sortilegio);
      if (!modoNarrativo) {
        const extra = (sub === 'sortilegio_extra' && slot.obj_sortilegio && !rawNom.includes(slot.obj_sortilegio))
          ? ` — ${slot.obj_sortilegio}`
          : '';
        return `guarda como reliquia ligada a su pasado: ${rawNom}${extra}`;
      }
      const nomNarr = rawNom.replace(/\s*\([^)]*\)/g, '').trim() || 'una reliquia singular';
      const nomConArt = /^(un|una|unos|unas|el|la|los|las)\s+/i.test(nomNarr)
        ? nomNarr.charAt(0).toLowerCase() + nomNarr.slice(1)
        : limpiarNombreObjetoNarrativo(nomNarr);
      if (sub === 'arma_magica') {
        const res = resolverArmaObjetoCGT2(slot);
        const esArr = res && res.arma && (res.arma.habilidades || []).includes('arrojadizas');
        const habPrim = (res && res.arma && res.arma.habilidades && res.arma.habilidades[0]) || 'de_filo';
        if (esArr) {
          return `guarda como tesoro ligado a su pasado ${nomConArt}, arma equilibrada tanto para el combate directo como para lanzarse`;
        }
        if (habPrim === 'proyectiles') {
          return `guarda como tesoro ligado a su pasado ${nomConArt}, arma de tiro de factura magistral y alcance certero`;
        }
        return `guarda como tesoro ligado a su pasado ${nomConArt}, arma forjada con temple extraordinario que solo responde en su mano`;
      }
      if (sub === 'sortilegio_extra') {
        const veces = slot.rango === '90-00' ? 'dos sortilegios diarios adicionales' : 'un sortilegio diario adicional';
        const detSpell = (slot.obj_sortilegio || '').trim();
        return `guarda como tesoro ligado a su pasado ${nomConArt}, una reliquia capaz de liberar ${veces}${detSpell ? ` (${detSpell})` : ''} sin agotar sus Puntos de Poder`;
      }
      if (sub === 'sortilegios_diarios') {
        const det = (slot.obj_sortilegio || 'sortilegios diarios').trim();
        return `conserva desde su juventud ${nomConArt}, objeto encantado que encierra conjuros prestos para la jornada (${det})`;
      }
      if (sub === 'utilidad_dj') {
        return `lleva consigo desde antiguo ${nomConArt}, pieza prodigiosa que le ha ahorrado más de un apuro en el camino`;
      }
      const tgt = slot.target_obj || 'de_filo';
      const bono = obtenerBonoNumericoObjetoCGT2(slot);
      if (tgt && tgt !== '__otro__' && bono > 0) {
        if (tgt === 'bonificacion_defensiva') {
          return `guarda como tesoro ligado a su pasado ${nomConArt}, amuleto de sutil hechura que desvía golpes en combate`;
        }
        if (tgt.startsWith('tr_')) {
          const nomTR = formatearNombreHab(tgt).replace(/^TR\s+/i, '');
          return `guarda como tesoro ligado a su pasado ${nomConArt}, talismán que fortalece su temple frente a ${nomTR.toLowerCase()}`;
        }
        const frasesTarget = {
          de_filo: 'destreza con armas de filo',
          contundentes: 'destreza con armas contundentes',
          a_dos_manos: 'destreza con armas a dos manos',
          arrojadizas: 'puntería con armas arrojadizas',
          proyectiles: 'puntería con arcos y proyectiles',
          armas_de_asta: 'destreza con armas de asta',
          sin_armadura: 'soltura al moverse sin armadura',
          cuero: 'soltura al moverse con cuero ligero',
          cuero_endurecido: 'soltura al moverse con cuero endurecido',
          cota_malla: 'soltura al maniobrar con cota de malla',
          coraza: 'soltura al maniobrar con coraza'
        };
        const sufijoDestreza = frasesTarget[tgt]
          ? `realza su ${frasesTarget[tgt]}`
          : `realza su pericia en ${formatearNombreHab(tgt).toLowerCase()}`;
        return `guarda como tesoro ligado a su pasado ${nomConArt}, pieza de factura excepcional que ${sufijoDestreza}`;
      }
      return `guarda como tesoro ligado a su pasado ${nomConArt}`;
    }
    if (slot.tipo === 'opcion_monetaria') {
      const mo = slot.mo || 10;
      const origen = elegirOrigenMonetarioCGT2(slot, varIdx);
      return modoNarrativo
        ? `partió con una bolsa bien provista ${origen}`
        : `partió con una bolsa de ${mo} monedas de oro (${origen})`;
    }
    return null;
  }

  function obtenerCulturaRaza(raza = state.raza) {
    const raw = String(raza || '').trim();
    if (CULTURA_ORIGEN_HISTORIA[raw]) return CULTURA_ORIGEN_HISTORIA[raw];
    const key = obtenerClaveTablaHistoriaRaza(raw);
    return CULTURA_ORIGEN_HISTORIA[key] || {
      h: (raw || 'viajero').toLowerCase(),
      m: (raw || 'viajera').toLowerCase(),
      tierras: ["tierras fronterizas de la Tierra Media"],
      linaje: "forjado por los avatares de la Tercera Edad",
      costumbres: "sigue los usos antiguos de su tierra",
      capacidad_narrativa: "",
      prejuicio_sg: "",
      miedo_sg: "",
      gancho: ["emprender camino ante tiempos inciertos"]
    };
  }

  function analizarPerfilPersonajeHistoria() {
    const dg = state.datos_generales || {};
    const ap1 = obtenerApendice1Raza(state.raza) || {};
    const sexo = obtenerSexoSeleccionado();
    const esMujer = sexo === 'M';
    const subgrupo = obtenerSubgrupoSeleccionado();
    const culturaBase = obtenerCulturaRaza(state.raza);

    const cultura = Object.assign({}, culturaBase);
    if (state.raza === 'Haradrim' && subgrupo) {
      cultura.tierras = subgrupo === 'Sur'
        ? [{ id: "lejano_harad", label: "Lejano Harad (selvas y llanuras)", texto: "las selvas cálidas y llanuras del Lejano Harad" }]
        : [{ id: "harad_cercano", label: "Harad Cercano (oasis y costa)", texto: "los desiertos, oasis amurallados y rutas costeras de Harad Cercano" }];
    }

    const gentilicio = esMujer ? cultura.m : cultura.h;
    const nombre = (dg.nombre || '').trim();
    const nivel = dg.nivel || 1;
    const xp = dg.puntos_experiencia || 0;

    // Características destacadas y debilidades (guiadas por el Bono Total = BT-1 + BT-3)
    const caracsRanked = CARACS_KEYS.map(c => {
      const obj = state.caracteristicas[c.key] || {};
      const val = obj.valor !== undefined ? obj.valor : (obj.tirada_base || 50);
      const bono = obj.bono_total !== undefined
        ? obj.bono_total
        : ((REGLAS_MERP.obtenerBonoBT1 ? REGLAS_MERP.obtenerBonoBT1(val).bono : 0) + (obj.mod_raza || 0));
      return { key: c.key, abr: c.abr, label: c.label, valor: val, bono };
    }).sort((a, b) => (b.bono - a.bono) || (b.valor - a.valor));

    const topCaracs = caracsRanked.filter((c, i) => i === 0 || (c.bono >= 10 && i < 2));
    const topKeys = new Set(topCaracs.map(c => c.key));
    const lowCaracs = caracsRanked.filter(c => !topKeys.has(c.key) && c.bono < 0).slice(-2);
    // Apariencia (APA) solo posee valor (sin columna de bono total racial)
    const apaVal = (state.caracteristicas.apariencia && state.caracteristicas.apariencia.valor) || 50;

    // Habilidades primarias acumuladas
    const mapaHabs = {};
    (REGLAS_MERP.habilidadesRS1 || []).forEach(cat => {
      (cat.items || []).forEach(item => {
        const gA = state.grados_adolescencia[item.id] || 0;
        const gD = state.grados_desarrollo[item.id] || 0;
        const gH = state.historial_grados_primaria[item.id] || 0;
        const total = gA + gD + gH;
        if (total > 0) {
          mapaHabs[item.id] = {
            id: item.id,
            nombre: item.nombre,
            categoria: cat.categoria,
            gA, gD, gH, total
          };
        }
      });
    });

    const habsOrdenadas = Object.values(mapaHabs).sort((a, b) => (b.total - a.total) || (b.gD - a.gD));
    const topHabs = habsOrdenadas.slice(0, 4);
    const totalGrados = habsOrdenadas.reduce((acc, h) => acc + h.total, 0);

    // Secundarias
    const secundarias = (state.habilidades_secundarias || [])
      .map(s => {
        const total = (s.grados_historial !== undefined || s.grados_desarrollo !== undefined)
          ? ((s.grados_historial || 0) + (s.grados_desarrollo || 0))
          : (s.grados || 0);
        return {
          id: s.id,
          nombre: s.nombre || formatearNombreHab(s.id),
          total
        };
      })
      .filter(s => s.total > 0);

    const transferencias = (state.transferencias_desarrollo || []).map(tr => ({
      origen: tr.origen || tr.desde || '',
      destino: tr.destino || tr.hacia || '',
      puntos: tr.puntos || tr.cantidad || 1
    }));

    const razaNorm = typeof normalizarNombreRaza === 'function' ? normalizarNombreRaza(state.raza) : state.raza;
    const razaObj = (REGLAS_MERP.razas && (REGLAS_MERP.razas[state.raza] || REGLAS_MERP.razas[razaNorm])) || {};
    const idiomasInicioRaza = {};
    Object.entries(razaObj.idiomas_inicio || razaObj.idiomas || {}).forEach(([k, v]) => {
      idiomasInicioRaza[String(k).toLowerCase()] = Number(v) || 0;
      idiomasInicioRaza[limpiarNombreIdiomaNarrativo(k).toLowerCase()] = Number(v) || 0;
    });
    const idiomasRawMap = {};
    if (Array.isArray(state.idiomas)) {
      state.idiomas.forEach(it => {
        if (it && it.nombre) idiomasRawMap[String(it.nombre).toLowerCase()] = it;
      });
    } else if (state.idiomas && typeof state.idiomas === 'object') {
      Object.entries(state.idiomas).forEach(([k, v]) => {
        idiomasRawMap[String(k).toLowerCase()] = typeof v === 'object' ? v : { nombre: k, grado: Number(v) || 0 };
      });
    }

    const idiomasOrdenados = normalizarListaIdiomas(state.idiomas)
      .sort((a, b) => b[1] - a[1]);
    const idiomasConOrigen = idiomasOrdenados.map(([n, g]) => {
      const raw = idiomasRawMap[String(n).toLowerCase()] || {};
      const nombreNarr = limpiarNombreIdiomaNarrativo(n);
      const minRaza = idiomasInicioRaza[String(n).toLowerCase()] ?? idiomasInicioRaza[nombreNarr.toLowerCase()] ?? 0;
      const minGrado = raw.min_grado !== undefined ? (Number(raw.min_grado) || 0) : minRaza;
      const esNativo = minGrado > 0 || Boolean(raw.materna);
      return {
        nombre: n,
        nombreNarr,
        grado: Number(g) || 0,
        minGrado,
        esNativo,
        mejorado: esNativo && Number(g) > minGrado,
        aprendido: !esNativo
      };
    });

    const idiomasNativos = idiomasOrdenados.filter(([, g]) => g >= 4).map(([n, g]) => `${n} (gr. ${g})`);
    const idiomasAprendidos = idiomasOrdenados.filter(([, g]) => g < 4).map(([n, g]) => `${n} (gr. ${g})`);
    const idiomasDominadosNombres = idiomasOrdenados.filter(([, g]) => g >= 4).map(([n]) => limpiarNombreIdiomaNarrativo(n));
    const idiomasBasicosNombres = idiomasOrdenados.filter(([, g]) => g < 4).map(([n]) => limpiarNombreIdiomaNarrativo(n));

    const listasSort = (state.listas_sortilegios || []).slice();
    const intentosSort = (state.intentos_sortilegios || []).slice();

    const historialSlots = (state.elecciones_historial || []).filter(sl => sl && sl.tipo);
    const historialDetalles = historialSlots
      .map(sl => describirEleccionHistorial(sl, false, 0))
      .filter(Boolean);
    const historialDetallesNarr = historialSlots
      .map(sl => describirEleccionHistorial(sl, true, 0))
      .filter(Boolean);

    const profProhibidas = ap1.profesiones_prohibidas || [];
    const profRaras = ap1.profesiones_raras || [];
    const omitioRestriccion = Boolean(
      state.omitir_restricciones_dj && (profProhibidas.includes(state.profesion) || profRaras.includes(state.profesion))
    );
    const esProfesionRara = !state.omitir_restricciones_dj && profRaras.includes(state.profesion);

    const notasRaciales = [];
    if (ap1.prejuicios && !/ningun/i.test(ap1.prejuicios)) notasRaciales.push({ tipo: 'prejuicio', texto: ap1.prejuicios });
    if (ap1.miedos_incapacidades && !/^ningun/i.test(ap1.miedos_incapacidades)) notasRaciales.push({ tipo: 'miedo', texto: ap1.miedos_incapacidades });
    if (ap1.capacidades_especiales && !/^ningun/i.test(ap1.capacidades_especiales)) notasRaciales.push({ tipo: 'capacidad', texto: ap1.capacidades_especiales });
    if (state.raza === 'Beórnidas' && state.beornida_cambiante) {
      notasRaciales.push({ tipo: 'cambiante', texto: 'Posee el linaje cambiante de los osos (puede adoptar forma de oso)' });
    }
    if (state.raza === 'Umli') {
      const descClima = state.clima_umli === 'frio' ? 'habituado al frío extremo' : (state.clima_umli === 'calido' ? 'afectado por climas cálidos' : 'en clima templado');
      notasRaciales.push({ tipo: 'clima', texto: `Sensibilidad térmica umli: ${descClima}` });
    }
    if (['Orcos', 'Uruk-hai', 'Trolls', 'Olog-hai'].includes(state.raza)) {
      notasRaciales.push({
        tipo: 'luz',
        texto: state.luz_entorno === 'luz_directa' ? 'sufre bajo la luz solar directa' : 'prospera protegido en la penumbra o la noche'
      });
    }

    const armasNombres = [state.armas_inicio?.arma1, state.armas_inicio?.arma2]
      .map(resolverNombreArma)
      .filter(Boolean);
    const ep = state.equipo_protector || {};
    const armadura = ep.armadura && !/sin armadura/i.test(ep.armadura) ? ep.armadura : "sin armadura";
    const protectores = ['escudo', 'yelmo', 'brazales', 'grebas'].filter(p => Boolean(ep[p]));
    const protectoresSet = new Set(protectores.map(p => p.toLowerCase()));
    const equipoVistos = new Set();
    const equipoCompradoNombres = (state.equipo_comprado || [])
      .filter(it => {
        if (!it) return false;
        const tp = String(it.tipo_protector || '').toLowerCase();
        if (tp && protectoresSet.has(tp)) return false;
        if (it.categoria === 'armaduras' && armadura !== 'sin armadura') return false;
        const nom = String(it.nombre || it.item || '').trim().toLowerCase();
        if (!nom) return false;
        if (protectoresSet.has(nom)) return false;
        if (protectoresSet.has('escudo') && /^escudo\b/.test(nom)) return false;
        if (protectoresSet.has('yelmo') && /^yelmo\b/.test(nom)) return false;
        if (protectoresSet.has('brazales') && /^brazal/.test(nom)) return false;
        if (protectoresSet.has('grebas') && /^greba/.test(nom)) return false;
        if (equipoVistos.has(nom)) return false;
        equipoVistos.add(nom);
        return true;
      })
      .map(it => it.nombre || it.item || '')
      .slice(0, 6);

    const mon = state.monedas || {};
    const partesMon = [];
    if (mon.mm > 0) partesMon.push(`${mon.mm} mm`);
    if (mon.mo > 0) partesMon.push(`${mon.mo} mo`);
    if (mon.mp > 0) partesMon.push(`${mon.mp} mp`);
    if (mon.mb > 0) partesMon.push(`${mon.mb} mb`);
    if (mon.mc > 0) partesMon.push(`${mon.mc} mc`);
    if (mon.gemas > 0) partesMon.push(`${mon.gemas} gemas`);
    const monedasTexto = partesMon.length > 0 ? partesMon.join(', ') : 'apenas unas monedas gastadas';

    const totalCobreEquiv = (mon.mm || 0) * 100000 + (mon.mo || 0) * 1000 + (mon.mp || 0) * 100 + (mon.mb || 0) * 10 + (mon.mc || 0) + (mon.me || 0);
    let riquezaNarr = 'con apenas unas monedas contadas en la bolsa';
    if (mon.gemas > 0 || totalCobreEquiv >= 15000) {
      riquezaNarr = 'con una bolsa bien provista de oro y piezas de valor';
    } else if (totalCobreEquiv >= 2500) {
      riquezaNarr = 'con algunas monedas de plata y oro suficientes para sostener la ruta';
    } else if (totalCobreEquiv >= 500) {
      riquezaNarr = 'con unas cuantas piezas de plata y cobre en el cinto';
    }

    const fisico = {
      estatura: (dg.estatura || '').trim(),
      peso: (dg.peso || '').trim(),
      pelo: (dg.pelo || '').trim(),
      ojos: (dg.ojos || '').trim(),
      actitud: (dg.actitud || '').trim(),
      especial: (dg.especial || '').trim()
    };

    const fmtBonoCarac = b => `${b >= 0 ? '+' : ''}${b}`;
    const factoresBadges = [
      `Raza: ${state.raza}${subgrupo ? ` (${subgrupo})` : ''}`,
      `Profesión: ${state.profesion}${omitioRestriccion ? ' (excepción DJ)' : ''}`,
      `Caracs. top (total): ${topCaracs.map(c => `${c.abr} ${fmtBonoCarac(c.bono)}`).join(', ')}`,
      `Habs.: ${totalGrados} gr. (${topHabs.slice(0, 2).map(h => h.nombre).join(', ') || 'base'})`,
      `Secundarias: ${secundarias.length}`,
      `Historial: ${historialDetalles.length} opciones`,
      `Idiomas: ${idiomasOrdenados.length}`,
      `Sortilegios: ${listasSort.length} listas`,
      `Armas/Equipo: ${armasNombres.length} armas, ${armadura}`
    ];

    return {
      nombre,
      esMujer,
      raza: state.raza,
      gentilicio,
      cultura,
      ap1,
      subgrupo,
      profesion: state.profesion,
      dominio: state.dominio_magia || 'Canalización',
      omitioRestriccion,
      esProfesionRara,
      nivel,
      xp,
      fisico,
      apaVal,
      caracsRanked,
      topCaracs,
      lowCaracs,
      topHabs,
      totalGrados,
      transferencias,
      secundarias,
      idiomasNativos,
      idiomasAprendidos,
      idiomasDominadosNombres,
      idiomasBasicosNombres,
      idiomasConOrigen,
      listasSort,
      intentosSort,
      historialSlots,
      historialDetalles,
      historialDetallesNarr,
      armasNombres,
      armadura,
      protectores,
      equipoCompradoNombres,
      equipoTextoManual: (state.equipo_texto || '').trim(),
      monedasTexto,
      riquezaNarr,
      notasRaciales,
      factoresBadges
    };
  }

  function esRangoNumericoTexto(txt) {
    return /\d\s*[-–]\s*\d/.test(String(txt || ''));
  }

  function esMultiOpcionTexto(txt) {
    return /\s+o\s+/i.test(String(txt || '')) || /\(\s*a veces\s+/i.test(String(txt || ''));
  }

  function validarCamposParaHistoria() {
    const dg = state.datos_generales || {};
    const ap1 = obtenerApendice1Raza(state.raza) || {};
    const faltantes = [];
    const nombre = (dg.nombre || '').trim();
    const estatura = (dg.estatura || '').trim();
    const peso = (dg.peso || '').trim();
    const pelo = (dg.pelo || '').trim();
    const ojos = (dg.ojos || '').trim();
    const actitud = (dg.actitud || '').trim();

    if (!nombre) faltantes.push('Nombre');
    if (!estatura) faltantes.push('Estatura');
    else if (esRangoNumericoTexto(estatura)) faltantes.push(`Estatura concreta (sustituir el rango "${estatura}")`);
    if (peso && esRangoNumericoTexto(peso)) faltantes.push(`Peso concreto (sustituir el rango "${peso}")`);
    if ((ap1.pelo_tipico || '').trim() && !pelo) faltantes.push('Pelo');
    else if (pelo && esMultiOpcionTexto(pelo)) faltantes.push(`Color de pelo concreto (elegir entre "${pelo}")`);
    if ((ap1.ojos_tipicos || '').trim() && !ojos) faltantes.push('Ojos');
    else if (ojos && esMultiOpcionTexto(ojos)) faltantes.push(`Color de ojos concreto (elegir entre "${ojos}")`);
    if (!actitud) faltantes.push('Actitud');

    return { listaCompleta: faltantes.length === 0, faltantes };
  }

  function formatearActitudNarrativa(rawAct, esMujer) {
    const t = String(rawAct || '').trim().replace(/\.$/, '');
    if (!t) return '';
    // Singularizar y ajustar género siempre que aparezcan plurales terminados en -s (excepto singular cortés)
    const tienePlural = /\b(?!cort[eé]s\b)\w+(?:ones|anes|ores|ces|les|os|as|tes|es)\b/i.test(t);
    const items = (tienePlural || esMujer)
      ? parsearOpcionesActitud(t, esMujer ? 'M' : 'H').map(p => p.toLowerCase())
      : [t.charAt(0).toLowerCase() + t.slice(1)];
    if (items.length === 1) {
      if (/^porte noble$/i.test(items[0])) return 'un porte noble y distinguido';
      return items[0];
    }
    const sinPorte = items.filter(x => !/^porte noble$/i.test(x));
    const listaStr = unirListaEs(sinPorte);
    if (sinPorte.length < items.length) {
      return `un porte noble, a la vez ${listaStr}`;
    }
    return listaStr;
  }

  function describirAspecto(perfil, modoTecnico = false) {
    const f = perfil.fisico;
    const piezas = [];
    const est = f.estatura && !esRangoNumericoTexto(f.estatura) ? f.estatura : '';
    let pes = f.peso && !esRangoNumericoTexto(f.peso) ? f.peso : '';
    if (pes && /^\d+(?:[.,]\d+)?$/.test(pes)) {
      pes = `${pes} kg`;
    }
    const pel = f.pelo && !esMultiOpcionTexto(f.pelo) ? f.pelo : '';
    const ojs = f.ojos && !esMultiOpcionTexto(f.ojos) ? f.ojos : '';

    if (est && pes) piezas.push(`mide ${est} y ronda los ${pes}`);
    else if (est) piezas.push(`alcanza una estatura de ${est}`);
    else if (pes) piezas.push(`ronda los ${pes}`);

    if (pel && ojs) piezas.push(`luce cabello ${pel.toLowerCase()} y ojos ${ojs.toLowerCase()}`);
    else if (pel) piezas.push(`lleva el cabello ${pel.toLowerCase()}`);
    else if (ojs) piezas.push(`destaca por sus ojos ${ojs.toLowerCase()}`);

    const claveRaza = obtenerClaveTablaHistoriaRaza(perfil.raza);
    const esElfo = ['Elfos Noldor', 'Elfos Sindar', 'Elfos Silvanos', 'Medio elfos'].includes(claveRaza);
    if (perfil.apaVal >= 85) {
      piezas.push(modoTecnico ? "posee un porte llamativo y noble (APA alta)" : "posee una prestancia noble que atrae las miradas");
    } else if (perfil.apaVal <= 20) {
      if (esElfo) {
        piezas.push(modoTecnico
          ? "pese a su linaje élfico, luce facciones muy castigadas o cicatrices marcadas (APA muy baja)"
          : "pese a la legendaria hermosura de los Primeros Nacidos, antiguas cicatrices y penurias oscurecieron sus facciones hasta darle un aspecto severo e inquietante");
      } else {
        piezas.push("muestra un semblante severo y marcado por duras cicatrices");
      }
    } else if (perfil.apaVal <= 35) {
      piezas.push(esElfo
        ? "lejos de la gracia luminosa habitual en su pueblo, muestra un semblante duro y marcado por las penurias"
        : "muestra un semblante duro y marcado por las penurias");
    }

    if (f.especial && !/^ningun/i.test(f.especial)) {
      piezas.push(`como rasgo inconfundible, ${f.especial.replace(/\.$/, '').charAt(0).toLowerCase() + f.especial.replace(/\.$/, '').slice(1)}`);
    }
    return piezas;
  }

  function describirSecundariasNarrativo(perfil, incluirGrados = false) {
    if (perfil.secundarias.length === 0) return "";
    const frases = perfil.secundarias.slice(0, 4).map(s => {
      const base = DESCRIPCIONES_SECUNDARIAS_HISTORIA[s.id];
      if (incluirGrados) return base ? `${base} (${s.nombre}, ${s.total} gr.)` : `cultivó ${s.nombre} (${s.total} gr.)`;
      return base ? base : `cultivó con provecho el arte de ${s.nombre.toLowerCase()}`;
    });
    return unirListaEs(frases);
  }

  function describirMagiaNarrativo(perfil, primeraPersona) {
    const lanzaMagia = perfil.listasSort.length > 0 || ['Mago', 'Animista', 'Bardo', 'Montaraz', 'Explorador'].includes(perfil.profesion);
    if (!lanzaMagia && perfil.intentosSort.length === 0) return "";

    if (perfil.listasSort.length > 0) {
      const listasTxt = unirListaEs(perfil.listasSort.map(l => `${l}`));
      return primeraPersona
        ? `Me guío por los hilos de la ${perfil.dominio} y he llegado a dominar los secretos de ${listasTxt}.`
        : `Canaliza sus sortilegios a través de la ${perfil.dominio}, habiendo dominado los secretos de ${listasTxt}.`;
    }
    if (perfil.intentosSort.length > 0) {
      return primeraPersona
        ? `Aunque he estudiado las primeras fórmulas de la ${perfil.dominio}, sus conjuros aún se me resisten en los albores de mi camino.`
        : `Ha estudiado los rudimentos de la ${perfil.dominio}, aunque sus primeros intentos arcanos aún aguardan madurez.`;
    }
    if (['Mago', 'Animista', 'Bardo'].includes(perfil.profesion)) {
      return primeraPersona
        ? `Mi formación en la ${perfil.dominio} aguarda aún el despertar de su primera lista de sortilegios.`
        : `Se instruye en el dominio de la ${perfil.dominio}, aún en el umbral de sus primeros conjuros.`;
    }
    return "";
  }

  function elegirDeLista(lista, varIdx) {
    if (Array.isArray(lista)) {
      const item = lista[varIdx % lista.length];
      if (!item) return '';
      return typeof item === 'object' ? (item.texto || item.desc || item.label || '') : String(item);
    }
    if (lista && typeof lista === 'object') return lista.texto || lista.desc || lista.label || '';
    return String(lista || '');
  }

  function resolverOrigenCultura(perfil, varIdx) {
    const lista = Array.isArray(perfil.cultura?.tierras) ? perfil.cultura.tierras : [];
    if (lista.length === 0) return 'tierras fronterizas de la Tierra Media';
    const selId = state.historia_origen || '';
    if (selId) {
      const encontrado = lista.find(item => typeof item === 'object' && (item.id === selId || item.label === selId));
      if (encontrado) return encontrado.texto || encontrado.label || '';
    }
    return elegirDeLista(lista, varIdx);
  }

  function adaptarLinajeGenero(linajeStr, esMujer) {
    const s = String(linajeStr || '').trim();
    if (!s || !esMujer) return s;
    return s
      .replace(/^criado\b/i, 'criada')
      .replace(/^hijo\b/i, 'hija')
      .replace(/^heredero\b/i, 'heredera')
      .replace(/^nacido\b/i, 'nacida')
      .replace(/^curtido\b/i, 'curtida')
      .replace(/^forjado\b/i, 'forjada')
      .replace(/^portador\b/i, 'portadora')
      .replace(/^emparentado\b/i, 'emparentada')
      .replace(/^guerrero\b/i, 'guerrera')
      .replace(/^vástago\b/i, 'descendiente')
      .replace(/\bendurecido\b/i, 'endurecida')
      .replace(/\bsuspendido\b/i, 'suspendida')
      .replace(/\brechazado por unos y temido por otros\b/i, 'rechazada por unos y temida por otros');
  }

  function resolverLinajeCultura(perfil, varIdx) {
    const linajes = Array.isArray(perfil.cultura?.linajes) ? perfil.cultura.linajes : null;
    if (linajes && linajes.length > 0) {
      const selId = state.historia_estirpe || '';
      const elegido = selId
        ? (linajes.find(item => item.id === selId || item.label === selId) || linajes[varIdx % linajes.length])
        : linajes[varIdx % linajes.length];
      if (elegido) {
        if (perfil.esMujer && elegido.desc_f) return elegido.desc_f;
        return adaptarLinajeGenero(elegido.desc || elegido.label || '', perfil.esMujer);
      }
    }
    if (perfil.esMujer && perfil.cultura?.linaje_f) return perfil.cultura.linaje_f;
    return adaptarLinajeGenero(perfil.cultura?.linaje || '', perfil.esMujer);
  }

  function actualizarSelectoresCulturaHistoria() {
    const selOrigen = document.getElementById('select-historia-origen');
    const wrapEstirpe = document.getElementById('wrap-historia-estirpe');
    const selEstirpe = document.getElementById('select-historia-estirpe');
    const cultura = obtenerCulturaRaza(state.raza) || {};

    if (selOrigen) {
      let tierras = Array.isArray(cultura.tierras) ? cultura.tierras : [];
      const subgrupo = obtenerSubgrupoSeleccionado();
      if (state.raza === 'Haradrim' && subgrupo) {
        tierras = subgrupo === 'Sur'
          ? [{ id: "lejano_harad", label: "Lejano Harad (selvas y llanuras)" }]
          : [{ id: "harad_cercano", label: "Harad Cercano (oasis y costa)" }];
      }
      const prevVal = state.historia_origen || '';
      selOrigen.innerHTML = '<option value="">Según variante (rotativo)</option>'
        + tierras.map(t => {
          const id = typeof t === 'object' ? (t.id || t.label) : String(t);
          const lbl = typeof t === 'object' ? (t.label || t.texto) : String(t);
          return `<option value="${escapeHtmlSimple(id)}">${escapeHtmlSimple(lbl)}</option>`;
        }).join('');
      const sigueValido = prevVal && tierras.some(t => (typeof t === 'object' ? (t.id === prevVal || t.label === prevVal) : t === prevVal));
      selOrigen.value = sigueValido ? prevVal : '';
      if (!sigueValido) state.historia_origen = '';
    }

    if (selEstirpe && wrapEstirpe) {
      const linajes = Array.isArray(cultura.linajes) ? cultura.linajes : [];
      if (linajes.length > 0) {
        const prevEst = state.historia_estirpe || '';
        selEstirpe.innerHTML = '<option value="">Según variante (rotativo)</option>'
          + linajes.map(l => `<option value="${escapeHtmlSimple(l.id)}">${escapeHtmlSimple(l.label)}</option>`).join('');
        const estValido = prevEst && linajes.some(l => l.id === prevEst || l.label === prevEst);
        selEstirpe.value = estValido ? prevEst : '';
        if (!estValido) state.historia_estirpe = '';
        wrapEstirpe.style.display = 'inline-flex';
      } else {
        selEstirpe.innerHTML = '<option value="">Según variante (rotativo)</option>';
        selEstirpe.value = '';
        state.historia_estirpe = '';
        wrapEstirpe.style.display = 'none';
      }
    }
  }

  function describirEtapaCamino(nivel, primeraPersona, esMujer = false) {
    if (nivel <= 1) {
      return primeraPersona
        ? 'En estos albores de mi andadura lejos de los refugios conocidos'
        : 'En los albores de su andadura más allá de los refugios conocidos';
    }
    const curt = esMujer ? 'Curtida' : 'Curtido';
    const vet = esMujer ? 'Veterana' : 'Veterano';
    if (nivel <= 3) {
      return primeraPersona
        ? `${curt} ya tras mis primeras jornadas de camino y peligro`
        : `${curt} ya tras sus primeras jornadas de viaje y peligro`;
    }
    return primeraPersona
      ? `${vet} ya de largas travesías y lances arduos`
      : `${vet} de largas travesías y lances arduos`;
  }

  function nombreProfesionArticulo(profesion, esMujer = false, modo = 'del') {
    const tabla = {
      Guerrero: { m: 'guerrero', f: 'guerrera' },
      Explorador: { m: 'explorador', f: 'exploradora' },
      Montaraz: { m: 'montaraz', f: 'montaraz' },
      Bardo: { m: 'bardo', f: 'barda' },
      Mago: { m: 'mago', f: 'maga' },
      Animista: { m: 'animista', f: 'animista' }
    };
    const key = String(profesion || '').trim();
    const pair = tabla[key] || { m: key.toLowerCase(), f: key.toLowerCase() };
    const sust = esMujer ? pair.f : pair.m;
    if (modo === 'bare') return sust;
    if (modo === 'un') return esMujer ? `una ${sust}` : `un ${sust}`;
    return esMujer ? `de la ${sust}` : `del ${sust}`;
  }

  function explicarContrasteVocacion(perfil, primeraPersona = false) {
    const afinidades = {
      Guerrero: { cp: 'fuerza', esperadas: ['fuerza', 'constitucion', 'agilidad'] },
      Explorador: { cp: 'agilidad', esperadas: ['agilidad', 'constitucion', 'intuicion', 'fuerza'] },
      Montaraz: { cp: 'constitucion', esperadas: ['constitucion', 'agilidad', 'intuicion', 'fuerza'] },
      Bardo: { cp: 'presencia', esperadas: ['presencia', 'inteligencia'] },
      Mago: { cp: 'inteligencia', esperadas: ['inteligencia', 'presencia'] },
      Animista: { cp: 'intuicion', esperadas: ['intuicion', 'presencia', 'constitucion'] }
    };
    const cfg = afinidades[perfil.profesion];
    if (!cfg || !perfil.topCaracs || perfil.topCaracs.length === 0) return '';

    const top = perfil.topCaracs[0];
    const cpObj = (perfil.caracsRanked || []).find(c => c.key === cfg.cp);
    const hayDesajustePrincipal = !cfg.esperadas.includes(top.key);
    const cpMuyBaja = cpObj && cpObj.bono <= 0 && (top.bono - cpObj.bono) >= 10;
    if (!hayDesajustePrincipal && !cpMuyBaja) return '';

    const esFisicoTop = ['fuerza', 'agilidad', 'constitucion'].includes(top.key);
    const esMentalTop = ['inteligencia', 'intuicion', 'presencia'].includes(top.key);

    if (perfil.profesion === 'Bardo' && esFisicoTop) {
      return primeraPersona
        ? 'Aunque muchos esperaban que me alistara entre escudos y lanzas por mi temple físico, preferí el arpa, la memoria y los cantos antiguos para que las gestas de mi pueblo no se perdieran en el silencio.'
        : 'Aunque por su temple físico cualquiera le habría augurado filas de escudos y lanzas, escogió el arpa y las crónicas antiguas para guardar viva la memoria de los suyos sin renunciar al acero en el camino.';
    }
    if ((perfil.profesion === 'Mago' || perfil.profesion === 'Animista') && esFisicoTop) {
      return primeraPersona
        ? 'Pese a que mi vigor parecía llamarme a oficios de espada y marcha, un encuentro decisivo y la disciplina de mis maestros me inclinaron hacia el estudio de lo arcano.'
        : 'Aunque su vigor natural parecía destinarlo a las armas, la huella de un maestro y una obstinada vocación de estudio lo inclinaron hacia los saberes arcanos.';
    }
    if (['Guerrero', 'Montaraz', 'Explorador'].includes(perfil.profesion) && esMentalTop) {
      return primeraPersona
        ? 'No me llevó a este oficio la fuerza bruta, sino el deber y el ingenio en un tiempo en que la pluma o la elocuencia ya no bastaban para defender los caminos.'
        : 'No eligió este camino por mera pujanza física, sino movido por la necesidad de los tiempos, supliendo con táctica, temple y lectura del terreno lo que otros confían al músculo.';
    }
    if (perfil.profesion === 'Guerrero' && top.key === 'agilidad') {
      return primeraPersona
        ? 'Suplí la falta de gran corpulencia haciendo de la agilidad, el paso ligero y la rapidez de reflejos mi verdadera escuela de armas.'
        : 'Más allá de la fuerza bruta, hizo de la agilidad, la rapidez de reflejos y la esgrima ágil su verdadera escuela de combate.';
    }
    return primeraPersona
      ? 'No fue el camino más previsible para mis dones naturales, pero la experiencia temprana terminó moldeando esa elección.'
      : 'No era la vocación más obvia para su complexión natural, pero las circunstancias de su juventud terminaron sellando esa senda.';
  }

  function explicarMotivoIdiomaAprendido(langItem, perfil) {
    const low = String(langItem.nombreNarr || langItem.nombre || '').toLowerCase();
    const tieneHistIdiomas = (perfil.historialSlots || []).some(sl => sl.tipo === 'idiomas');
    if (tieneHistIdiomas) return 'conviviendo con viajeros y mensajeros desde joven';
    if (/silvano|beththeur/i.test(low)) {
      if (perfil.profesion === 'Bardo') return 'al recoger viejos cantares de los bosques y de los elfos errantes';
      if (perfil.profesion === 'Montaraz' || perfil.profesion === 'Explorador') return 'en tratos con montaraces y gentes de las espesuras';
      return 'durante tratos con caminantes y guardianes de los lindes boscosos';
    }
    if (/sindarin|quenya/i.test(low)) {
      if (perfil.topHabs.some(h => h.id === 'leer_runas')) return 'a fuerza de estudiar pergaminos, runas y crónicas antiguas';
      return 'por enseñanza de sabios y custodios de antiguas tradiciones';
    }
    if (/khuzdul|enano/i.test(low)) return 'junto a herreros y mercaderes enanos de los pasos montañosos';
    if (/roh[íi]rrico|norte[ñn]o/i.test(low)) return 'en los caminos del norte y las posadas fronterizas';
    if (/haradaico|adunaico|oriental/i.test(low)) return 'siguiendo rutas de caravanas y viejas rutas comerciales';
    if (/negra|[óo]rco|olog/i.test(low)) return 'tras escuchar a los servidores de la Sombra en tierras en disputa';
    return 'por necesidad de sus viajes y curiosidad hacia otras gentes';
  }

  function describirIdiomasNarrativo(perfil, primeraPersona = false) {
    const lista = perfil.idiomasConOrigen || [];
    if (lista.length === 0) return '';

    const nativos = lista.filter(i => i.esNativo && i.grado >= 4);
    const nativosBasicos = lista.filter(i => i.esNativo && i.grado < 4);
    const nativosMejorados = lista.filter(i => i.mejorado);
    const aprendidos = lista.filter(i => i.aprendido);

    const partes = [];
    if (nativos.length > 0 || nativosBasicos.length > 0) {
      const nombresNat = [...nativos, ...nativosBasicos].slice(0, 4).map(i => i.nombreNarr);
      if (nativosMejorados.length > 0) {
        const nomMej = unirListaEs(nativosMejorados.slice(0, 3).map(i => i.nombreNarr));
        partes.push(primeraPersona
          ? `De cuna hablo ${unirListaEs(nombresNat)}, y me esmeré especialmente en pulir ${nomMej} hasta dominarlo con elegancia`
          : `Por cuna conoce ${unirListaEs(nombresNat)}, habiendo pulido con esmero ${nomMej} más allá de lo habitual`);
      } else {
        partes.push(primeraPersona
          ? `De cuna me expreso en ${unirListaEs(nombresNat)}`
          : `Por cuna se expresa en ${unirListaEs(nombresNat)}`);
      }
    }

    if (aprendidos.length > 0) {
      const principalesApr = aprendidos.slice(0, 2);
      const nomApr = unirListaEs(aprendidos.slice(0, 3).map(i => i.nombreNarr));
      const motivo = explicarMotivoIdiomaAprendido(principalesApr[0], perfil);
      if (partes.length > 0) {
        partes.push(primeraPersona
          ? `y además aprendí ${nomApr} ${motivo}`
          : `y además asimiló ${nomApr} ${motivo}`);
      } else {
        partes.push(primeraPersona
          ? `Aprendí a hacerme entender en ${nomApr} ${motivo}`
          : `Aprendió a hacerse entender en ${nomApr} ${motivo}`);
      }
    }

    if (partes.length === 0) return '';
    return ` ${partes.join(', ')}.`;
  }

  function formatearProtectoresNarrativo(protectores) {
    const arts = {
      escudo: 'un escudo',
      yelmo: 'un yelmo',
      brazales: 'unos brazales',
      grebas: 'unas grebas'
    };
    return (protectores || []).map(p => arts[p] || p);
  }

  function construirHistoriaCronica(perfil, varIdx) {
    const nom = perfil.nombre || (perfil.esMujer ? "Una viajera sin nombre" : "Un viajero sin nombre");
    const artGent = perfil.esMujer ? `una ${perfil.gentilicio}` : `un ${perfil.gentilicio}`;
    const tierraElegida = resolverOrigenCultura(perfil, varIdx);
    const ganchoElegido = elegirDeLista(perfil.cultura.gancho, varIdx);
    const linajeElegido = resolverLinajeCultura(perfil, varIdx);
    const linajeTxt = linajeElegido ? `, ${linajeElegido}` : '';

    const aperturas = [
      `${perfil.esMujer ? 'Nacida' : 'Nacido'} en ${tierraElegida}, ${nom} es ${artGent}${linajeTxt}; fiel a los suyos, ${perfil.cultura.costumbres}.`,
      `En las crónicas errantes de la Tercera Edad figura ${nom}, ${artGent} ${perfil.esMujer ? 'oriunda' : 'oriundo'} de ${tierraElegida}. Como ${linajeElegido || 'descendiente de su pueblo'}, ${perfil.cultura.costumbres}.`,
      `Lejos del bullicio de los reinos mortales más jóvenes, la senda de ${nom} se forjó en ${tierraElegida}: ${artGent}${linajeTxt}; como tal, ${perfil.cultura.costumbres}.`
    ];
    let p1 = aperturas[varIdx % aperturas.length];

    const asp = describirAspecto(perfil, false);
    if (asp.length > 0) {
      p1 += ` Quienes se cruzan con ${perfil.esMujer ? 'ella' : 'él'} reparan al punto en que ${unirListaEs(asp)}.`;
    }
    if (perfil.fisico.actitud) {
      const actNarr = formatearActitudNarrativa(perfil.fisico.actitud, perfil.esMujer);
      if (actNarr) {
        p1 += /^un\s+/i.test(actNarr)
          ? ` En el trato cercano muestra ${actNarr}.`
          : ` En el trato cercano se muestra ${actNarr}.`;
      }
    }

    // Párrafo 2: Vocación, dotes según Bono Total, destrezas, magia e idiomas (sin volcado numérico mecánico)
    const fortalezasNarr = unirListaEs(perfil.topCaracs.map(c => CARAC_FORTALEZA_NARR[c.key] || c.label.toLowerCase()));
    const debilidadesNarr = perfil.lowCaracs.length > 0
      ? `, si bien acusa ${unirListaEs(perfil.lowCaracs.map(c => CARAC_DEBILIDAD_NARR[c.key] || c.label.toLowerCase()))}`
      : '';

    const profGen = nombreProfesionArticulo(perfil.profesion, perfil.esMujer, 'del');
    let vocacionTxt = `${nom} abrazó la senda ${profGen}`;
    if (perfil.omitioRestriccion) {
      vocacionTxt += ` —una vocación insólita entre los de su sangre—`;
    } else if (perfil.esProfesionRara) {
      vocacionTxt += ` —oficio poco frecuente entre su pueblo—`;
    }
    vocacionTxt += `, apoyándose sobre todo en ${fortalezasNarr}${debilidadesNarr}.`;
    const contrasteTxt = explicarContrasteVocacion(perfil, false);
    if (contrasteTxt) vocacionTxt += ` ${contrasteTxt}`;

    const habsFrases = perfil.topHabs.map(h => DESCRIPCIONES_PRIMARIAS_HISTORIA[h.id] || h.nombre.toLowerCase());
    const habsTxt = habsFrases.length > 0
      ? ` Su adiestramiento se dejó sentir especialmente en la pericia para ${unirListaEs(habsFrases)}.`
      : '';
    const transfTxt = perfil.transferencias.length > 0
      ? ` Lejos de ceñirse a una instrucción rígida, orientó parte de su aprendizaje hacia saberes poco frecuentes en su oficio.`
      : '';
    const secTxt = describirSecundariasNarrativo(perfil, false);
    const secFull = secTxt ? ` Fuera del combate y los menesteres propios de su vocación, ${secTxt}.` : '';
    const magiaTxt = describirMagiaNarrativo(perfil, false);
    const idiomasTxt = describirIdiomasNarrativo(perfil, false);

    const p2 = `${vocacionTxt}${habsTxt}${transfTxt}${secFull}${magiaTxt ? ' ' + magiaTxt : ''}${idiomasTxt}`.trim();

    // Párrafo 3: Historial, dones de sangre y temores/prejuicios culturales (redacción singular natural)
    const piezasHist = [];
    const histDetallesVar = (perfil.historialSlots || [])
      .map(sl => describirEleccionHistorial(sl, true, varIdx))
      .filter(Boolean);
    const detallesP3Raw = histDetallesVar.length > 0 ? histDetallesVar : perfil.historialDetallesNarr;
    const detallesP3 = Array.from(new Set(detallesP3Raw));
    if (detallesP3.length > 0) {
      piezasHist.push(`Su pasado dejó huellas decisivas: ${unirListaEs(detallesP3)}.`);
    }
    if (perfil.cultura.capacidad_narrativa) {
      piezasHist.push(capitalizarInicio(perfil.cultura.capacidad_narrativa) + '.');
    }
    if (state.raza === 'Beórnidas' && state.beornida_cambiante) {
      piezasHist.push('Corre además por sus venas el don antiguo de mudar de forma en gran oso bajo la luna del valle.');
    }
    if (state.raza === 'Umli') {
      const climaU = state.clima_umli === 'frio' ? 'soportando con brío los hielos del norte' : (state.clima_umli === 'calido' ? 'acusando el bochorno de los climas cálidos' : 'en tierras templadas');
      piezasHist.push(`Su temperamento umli acusa la huella térmica de su linaje, ${climaU}.`);
    }
    if (['Orcos', 'Uruk-hai', 'Trolls', 'Olog-hai'].includes(state.raza)) {
      piezasHist.push(state.luz_entorno === 'luz_directa' ? 'Resiente con amargura la crudeza de la luz solar directa.' : `Se mueve con mayor soltura ${perfil.esMujer ? 'protegida' : 'protegido'} por la penumbra y la noche.`);
    }
    if (perfil.cultura.prejuicio_sg) {
      piezasHist.push(capitalizarInicio(perfil.cultura.prejuicio_sg) + '.');
    }
    if (perfil.cultura.miedo_sg) {
      piezasHist.push(capitalizarInicio(perfil.cultura.miedo_sg) + '.');
    }
    const p3 = piezasHist.join(' ');

    // Párrafo 4: Partida y propósito en la Tierra Media
    const armasNarr = perfil.armasNombres.map(limpiarNombreArmaNarrativo).filter(Boolean);
    const armasTxt = armasNarr.length > 0 ? unirListaEs(armasNarr) : "armamento ligero";
    const protNarr = formatearProtectoresNarrativo(perfil.protectores);
    const protTxt = protNarr.length > 0 ? ` junto con ${unirListaEs(protNarr)}` : '';
    const vestida = perfil.esMujer ? 'vestida' : 'vestido';
    const armaduraTxt = perfil.armadura === 'sin armadura' ? 'ropas de viaje sin armadura pesada' : `${vestida} con ${perfil.armadura.toLowerCase()}`;
    const eqNarr = perfil.equipoCompradoNombres.map(limpiarNombreObjetoNarrativo).filter(Boolean);
    const eqExtra = eqNarr.length > 0 ? `; además lleva ${unirListaEs(eqNarr)}` : '';
    const etapaTxt = describirEtapaCamino(perfil.nivel, false, perfil.esMujer);
    const armada = perfil.esMujer ? 'armada' : 'armado';
    const movida = perfil.esMujer ? 'movida' : 'movido';
    const dispuesta = perfil.esMujer ? 'dispuesta' : 'dispuesto';
    const resuelta = perfil.esMujer ? 'resuelta' : 'resuelto';

    const ganchos = [
      `${etapaTxt}, emprende el camino ${armada} con ${armasTxt}, ${armaduraTxt}${protTxt}${eqExtra}, ${perfil.riquezaNarr}, ${movida} por el propósito de ${ganchoElegido}.`,
      `Ya ${dispuesta} para la travesía, ${nom} ciñe ${armasTxt} sobre ${armaduraTxt}${protTxt}${eqExtra} y parte ${perfil.riquezaNarr}; su mirada está puesta en ${ganchoElegido}.`,
      `Cuando deja atrás los linderos conocidos, ${etapaTxt.toLowerCase()}, porta ${armasTxt} y ${armaduraTxt}${protTxt}${eqExtra}, ${perfil.riquezaNarr}, ${resuelta} a ${ganchoElegido}.`
    ];
    const p4 = ganchos[varIdx % ganchos.length];

    return [p1, p2, p3, p4].filter(Boolean).join('\n\n');
  }

  function construirHistoriaPrimeraPersona(perfil, varIdx) {
    const nom = perfil.nombre || "Sin nombre";
    const artGent = perfil.esMujer ? `una ${perfil.gentilicio}` : `un ${perfil.gentilicio}`;
    const tierraElegida = resolverOrigenCultura(perfil, varIdx);
    const ganchoElegido = elegirDeLista(perfil.cultura.gancho, varIdx);
    const linajeElegido = resolverLinajeCultura(perfil, varIdx);
    const linajeDesc = linajeElegido ? ` Como ${linajeElegido}, aprendí pronto nuestra herencia:` : '';

    const salida = perfil.esMujer ? 'salida' : 'salido';
    const inicios = [
      `Me llaman ${nom}. Soy ${artGent} de ${tierraElegida}.${linajeDesc} En nuestra tierra uno aprende que ${perfil.cultura.costumbres}.`,
      `Si alguien pregunta por mí en las posadas del camino, di que soy ${nom}, ${artGent} ${salida} de ${tierraElegida}.${linajeDesc} Allí ${perfil.cultura.costumbres}.`,
      `Vengo de ${tierraElegida}. Me llaman ${nom}, y sé bien lo que pesa el nombre de mi pueblo:${linajeDesc} entre los míos se dice que ${perfil.cultura.costumbres}.`
    ];
    let p1 = inicios[varIdx % inicios.length];
    const asp = describirAspecto(perfil, false);
    if (asp.length > 0) {
      p1 += ` Quien me ve por primera vez advierte que ${unirListaEs(asp)}.`;
    }
    if (perfil.fisico.actitud) {
      const actNarr = formatearActitudNarrativa(perfil.fisico.actitud, perfil.esMujer);
      if (actNarr) {
        p1 += /^un\s+/i.test(actNarr)
          ? ` En mi trato suelo mostrar ${actNarr}.`
          : ` Mi trato suele dejar traslucir un ánimo ${actNarr}.`;
      }
    }

    const fortalezasNarr = unirListaEs(perfil.topCaracs.map(c => CARAC_FORTALEZA_NARR[c.key] || c.label.toLowerCase()));
    const profGen = nombreProfesionArticulo(perfil.profesion, perfil.esMujer, 'del');
    let p2 = `Abracé la senda ${profGen}`;
    if (perfil.omitioRestriccion) p2 += ` —contra todo cuanto mi sangre esperaba de mí—`;
    p2 += `, apoyándome sobre todo en ${fortalezasNarr}`;
    if (perfil.lowCaracs.length > 0) {
      p2 += `, aunque reconozco que acuso ${unirListaEs(perfil.lowCaracs.map(c => CARAC_DEBILIDAD_NARR[c.key] || c.label.toLowerCase()))}`;
    }
    p2 += `.`;
    const contrasteTxt = explicarContrasteVocacion(perfil, true);
    if (contrasteTxt) p2 += ` ${contrasteTxt}`;

    const habsFrases = perfil.topHabs.map(h => DESCRIPCIONES_PRIMARIAS_HISTORIA[h.id] || h.nombre.toLowerCase());
    if (habsFrases.length > 0) {
      p2 += ` Con los años me volqué en ${unirListaEs(habsFrases)}.`;
    }
    if (perfil.transferencias.length > 0) {
      p2 += ` No dudé en apartarme de la enseñanza ortodoxa para aprender también oficios ajenos a mi primera vocación.`;
    }
    const secTxt = describirSecundariasNarrativo(perfil, false);
    if (secTxt) p2 += ` Fuera de ello, ${secTxt}.`;
    const magiaTxt = describirMagiaNarrativo(perfil, true);
    if (magiaTxt) p2 += ` ${magiaTxt}`;
    p2 += describirIdiomasNarrativo(perfil, true);

    const p3Partes = [];
    const histDetallesVar = (perfil.historialSlots || [])
      .map(sl => describirEleccionHistorial(sl, true, varIdx))
      .filter(Boolean);
    const detallesP3Raw = histDetallesVar.length > 0 ? histDetallesVar : perfil.historialDetallesNarr;
    const detallesP3 = Array.from(new Set(detallesP3Raw));
    if (detallesP3.length > 0) {
      p3Partes.push(`Mi propia vida dejó marcas claras: ${unirListaEs(detallesP3)}.`);
    }
    if (perfil.cultura.prejuicio_sg) {
      p3Partes.push(`No oculto la herencia de recelos de mi gente: ${perfil.cultura.prejuicio_sg.charAt(0).toLowerCase() + perfil.cultura.prejuicio_sg.slice(1)}.`);
    }
    if (perfil.cultura.miedo_sg) {
      p3Partes.push(`Y aunque pocas veces lo confiese en voz alta, ${perfil.cultura.miedo_sg.charAt(0).toLowerCase() + perfil.cultura.miedo_sg.slice(1)}.`);
    }
    const p3 = p3Partes.join(' ');

    const armasNarr = perfil.armasNombres.map(limpiarNombreArmaNarrativo).filter(Boolean);
    const armasTxt = armasNarr.length > 0 ? unirListaEs(armasNarr) : "mis manos y poco más";
    const armaduraTxt = perfil.armadura === 'sin armadura' ? 'ropas ligeras de viaje' : perfil.armadura.toLowerCase();
    const protNarr = formatearProtectoresNarrativo(perfil.protectores);
    const protTxt = protNarr.length > 0 ? ` más ${unirListaEs(protNarr)}` : '';
    const eqNarr = perfil.equipoCompradoNombres.map(limpiarNombreObjetoNarrativo).filter(Boolean);
    const eqExtra = eqNarr.length > 0 ? `, junto con ${unirListaEs(eqNarr)}` : '';
    const etapaTxt = describirEtapaCamino(perfil.nivel, true, perfil.esMujer);
    const dispuesta = perfil.esMujer ? 'dispuesta' : 'dispuesto';
    const p4 = `${etapaTxt}, parto con ${armasTxt}, ${armaduraTxt}${protTxt}${eqExtra}, y ${perfil.riquezaNarr}. Salgo al ancho mundo ${dispuesta} a ${ganchoElegido}.`;

    return [p1, p2, p3, p4].filter(Boolean).join('\n\n');
  }

  function construirHistoriaFichaDJ(perfil, varIdx) {
    const nom = perfil.nombre || "(Sin nombre)";
    const asp = describirAspecto(perfil, true);
    const idiomasArr = [...perfil.idiomasNativos, ...perfil.idiomasAprendidos];
    const armasTxt = perfil.armasNombres.length > 0 ? unirListaEs(perfil.armasNombres) : "Ninguna seleccionada";
    const protTxt = perfil.protectores.length > 0 ? ` + ${unirListaEs(perfil.protectores)}` : '';
    const histDetallesVar = (perfil.historialSlots || [])
      .map(sl => describirEleccionHistorial(sl, false, varIdx))
      .filter(Boolean);
    const histLista = histDetallesVar.length > 0 ? histDetallesVar : perfil.historialDetalles;
    const tierraElegida = resolverOrigenCultura(perfil, varIdx);
    const linajeElegido = resolverLinajeCultura(perfil, varIdx);
    const ganchoElegido = elegirDeLista(perfil.cultura.gancho, varIdx);
    const ganchosDJ = [
      ganchoElegido,
      perfil.omitioRestriccion ? `Justificar en campaña cómo ${nom} rompió los tabúes de ${perfil.raza} para ser ${perfil.profesion}` : ganchoElegido,
      histLista.length > 0 ? `Usar los lazos de historial (${histLista[0]}) como detonante de misión` : ganchoElegido
    ];

    const fmtBonoDJ = c => `${c.bono >= 0 ? '+' : ''}${c.bono}`;
    const bloques = [
      `• ORIGEN Y CULTURA: ${nom} (${perfil.esMujer ? 'Mujer' : 'Varón'}, ${perfil.raza}${perfil.subgrupo ? ' - ' + perfil.subgrupo : ''}) | Nivel ${perfil.nivel} (${perfil.xp} PE). Procede de ${tierraElegida}.${linajeElegido ? ` Estirpe: ${linajeElegido}.` : ''} Rasgo cultural: ${perfil.cultura.costumbres}.`,
      `• SEMBLANTE Y CARÁCTER: ${asp.length > 0 ? asp.join('; ') : 'Apariencia estándar de su pueblo'}${perfil.fisico.actitud ? `. Actitud: ${perfil.fisico.actitud}` : ''}. Puntos fuertes: ${perfil.topCaracs.map(c => `${c.abr} ${fmtBonoDJ(c)}`).join(', ')}${perfil.lowCaracs.length > 0 ? ` | Debilidades: ${perfil.lowCaracs.map(c => `${c.abr} ${fmtBonoDJ(c)}`).join(', ')}` : ''}.`,
      `• FORJA Y DESTREZAS: Profesión ${perfil.profesion}${perfil.omitioRestriccion ? ' [Excepción DJ sobre restricción racial]' : ''}. Total ${perfil.totalGrados} gr. primarios; destacan ${unirListaEs(perfil.topHabs.map(h => `${h.nombre} (${h.total})`)) || 'habilidades base'}${perfil.transferencias.length > 0 ? ` (${perfil.transferencias.length} transferencias)` : ''}. Secundarias: ${perfil.secundarias.length > 0 ? perfil.secundarias.map(s => `${s.nombre} (${s.total})`).join(', ') : 'ninguna'}. Idiomas: ${idiomasArr.join(', ') || 'básicos'}.${perfil.listasSort.length > 0 ? ` Magia (${perfil.dominio}): ${perfil.listasSort.join(', ')}.` : ''}`,
      `• HISTORIAL Y RASGOS DE RAZA: ${histLista.length > 0 ? histLista.join('; ') : 'Sin opciones especiales elegidas'}.${perfil.notasRaciales.length > 0 ? ' Notas Ap.1: ' + perfil.notasRaciales.map(n => n.texto).join(' | ') : ''}`,
      `• EQUIPO Y BOLSA: Armas: ${armasTxt}. Defensa: ${perfil.armadura}${protTxt}.${perfil.equipoCompradoNombres.length > 0 ? ` Suministros: ${perfil.equipoCompradoNombres.join(', ')}.` : ''} Riqueza: ${perfil.monedasTexto}.`,
      `• GANCHO PARA EL DJ: ${ganchosDJ[varIdx % ganchosDJ.length]}.`
    ];
    return bloques.join('\n');
  }

  function generarHistoriaPersonaje(estilo = state.historia_estilo, variante = state.historia_variante) {
    const perfil = analizarPerfilPersonajeHistoria();
    const est = ['cronica', 'primera_persona', 'ficha_dj'].includes(estilo) ? estilo : 'cronica';
    const varNum = Number(variante) || 0;

    if (est === 'primera_persona') return construirHistoriaPrimeraPersona(perfil, varNum);
    if (est === 'ficha_dj') return construirHistoriaFichaDJ(perfil, varNum);
    return construirHistoriaCronica(perfil, varNum);
  }

  function generarExtractoHistoriaRS1() {
    const txt = (state.historia_personaje || '').trim();
    if (!txt) return "";
    const limpio = txt.replace(/\s+/g, ' ');
    if (limpio.length <= 190) return limpio;
    const corte = limpio.slice(0, 187);
    const ultimoEspacio = corte.lastIndexOf(' ');
    return (ultimoEspacio > 110 ? corte.slice(0, ultimoEspacio) : corte) + '…';
  }

  function actualizarResumenFactoresHistoria() {
    const cont = document.getElementById('historia-factores-badges');
    if (cont) {
      const perfil = analizarPerfilPersonajeHistoria();
      cont.innerHTML = perfil.factoresBadges
        .map(b => `<span class="badge-chip">${escapeHtmlSimple(b)}</span>`)
        .join('');
    }
    const banner = document.getElementById('historia-campos-pendientes-banner');
    if (banner) {
      const val = validarCamposParaHistoria();
      if (!val.listaCompleta) {
        banner.style.display = 'block';
        banner.innerHTML = `⏳ <strong>Espera a completar/concretar estos datos de Identidad (arriba)</strong> para una historia definitiva: ${val.faltantes.map(f => escapeHtmlSimple(f)).join(' · ')}.`;
      } else {
        banner.style.display = 'none';
        banner.innerHTML = '';
      }
    }
  }

  function syncModalHistoriaRS1() {
    const body = document.getElementById('rs1-historia-modal-body');
    if (!body) return;
    const texto = (state.historia_personaje || '').trim();
    if (!texto) {
      body.innerHTML = '<div style="color:#666;font-style:italic;">Aún no hay una historia generada. Pulsa "✨ Generar / Actualizar desde ficha" o ve al Paso 10 (Identidad e Historia) para redactar o personalizar el trasfondo.</div>';
      return;
    }
    const parrafos = texto.split(/\n+/).filter(Boolean).map(p => `<p style="margin:0 0 8px 0;">${escapeHtmlSimple(p)}</p>`).join('');
    body.innerHTML = parrafos;
  }

  let historiaSnapshotAntesDeEdicion = false;

  function actualizarBotonDeshacerHistoria() {
    const btn = document.getElementById('btn-deshacer-historia');
    if (!btn) return;
    const total = Array.isArray(state.historia_versiones) ? state.historia_versiones.length : 0;
    btn.style.display = total > 0 ? 'inline-flex' : 'none';
    if (total > 0) {
      btn.title = `Recuperar la versión anterior (${total} guardada${total === 1 ? '' : 's'} en esta sesión)`;
    }
  }

  function guardarSnapshotHistoriaSiProcede(nuevoTexto) {
    const anterior = (state.historia_personaje || '').trim();
    if (!anterior || anterior === (nuevoTexto || '').trim()) return;
    if (!Array.isArray(state.historia_versiones)) state.historia_versiones = [];
    const ult = state.historia_versiones[state.historia_versiones.length - 1];
    if (ult && ult.texto === state.historia_personaje) return;
    state.historia_versiones.push({
      texto: state.historia_personaje,
      estilo: state.historia_estilo || 'cronica',
      variante: Number(state.historia_variante) || 0
    });
    if (state.historia_versiones.length > 20) state.historia_versiones.shift();
  }

  function recuperarHistoriaAnterior() {
    if (!Array.isArray(state.historia_versiones) || state.historia_versiones.length === 0) return false;
    const prev = state.historia_versiones.pop();
    state.historia_personaje = prev.texto || '';
    historiaSnapshotAntesDeEdicion = false;
    if (prev.estilo) {
      state.historia_estilo = prev.estilo;
      const selEstilo = document.getElementById('select-historia-estilo');
      if (selEstilo) selEstilo.value = prev.estilo;
    }
    if (prev.variante !== undefined) {
      state.historia_variante = Number(prev.variante) || 0;
    }
    const txtArea = document.getElementById('historia-personaje-text');
    if (txtArea) txtArea.value = state.historia_personaje;
    const msg = document.getElementById('historia-status-msg');
    if (msg) {
      msg.style.color = '#15803d';
      const rest = state.historia_versiones.length;
      msg.textContent = rest > 0
        ? `Versión anterior recuperada (quedan ${rest} más en el historial de esta sesión).`
        : `Versión anterior recuperada.`;
    }
    actualizarBotonDeshacerHistoria();
    syncModalHistoriaRS1();
    if (state.historia_incluir_rs1) renderizarHojaRS1();
    return true;
  }

  function aplicarHistoriaGenerada(esVariante = false) {
    const prevVar = Number(state.historia_variante) || 0;
    const nuevaVar = esVariante ? (prevVar + 1) % 3 : prevVar;
    const texto = generarHistoriaPersonaje(state.historia_estilo, nuevaVar);
    guardarSnapshotHistoriaSiProcede(texto);
    state.historia_variante = nuevaVar;
    state.historia_personaje = texto;
    historiaSnapshotAntesDeEdicion = true;

    const txtArea = document.getElementById('historia-personaje-text');
    if (txtArea) txtArea.value = texto;

    const msg = document.getElementById('historia-status-msg');
    if (msg) {
      const valCampos = validarCamposParaHistoria();
      if (!valCampos.listaCompleta) {
        msg.style.color = '#b45309';
        msg.textContent = `⚠️ Borrador generado omitiendo datos sin concretar (${valCampos.faltantes.join(', ')}). Complétalos en Identidad (arriba) y vuelve a pulsar Generar.`;
      } else {
        msg.style.color = '#15803d';
        msg.textContent = esVariante
          ? `Variante ${state.historia_variante + 1}/3 generada (${state.historia_estilo}). Puedes editarla libremente.`
          : `Historia generada con todos los datos actuales de la ficha.`;
      }
    }

    actualizarBotonDeshacerHistoria();
    actualizarResumenFactoresHistoria();
    syncModalHistoriaRS1();
    if (state.historia_incluir_rs1) renderizarHojaRS1();
    return texto;
  }

  function initGeneradorHistoria() {
    const selEstilo = document.getElementById('select-historia-estilo');
    const selOrigen = document.getElementById('select-historia-origen');
    const selEstirpe = document.getElementById('select-historia-estirpe');
    const btnGenerar = document.getElementById('btn-generar-historia');
    const btnVariante = document.getElementById('btn-variante-historia');
    const btnDeshacer = document.getElementById('btn-deshacer-historia');
    const btnCopiar = document.getElementById('btn-copiar-historia');
    const txtArea = document.getElementById('historia-personaje-text');
    const chkRs1 = document.getElementById('chk-historia-en-rs1');
    const msg = document.getElementById('historia-status-msg');

    const btnToggleModal = document.getElementById('btn-toggle-historia-view');
    const modal = document.getElementById('rs1-historia-modal');
    const btnModalGenerar = document.getElementById('btn-rs1-generar-historia');
    const btnCloseModal = document.getElementById('btn-close-historia-view');

    if (selEstilo) {
      selEstilo.value = state.historia_estilo || 'cronica';
      selEstilo.addEventListener('change', e => {
        state.historia_estilo = e.target.value || 'cronica';
        if ((state.historia_personaje || '').trim() || validarCamposParaHistoria().listaCompleta) {
          aplicarHistoriaGenerada(false);
        }
      });
    }

    actualizarSelectoresCulturaHistoria();
    if (selOrigen) {
      selOrigen.addEventListener('change', e => {
        state.historia_origen = e.target.value || '';
        if ((state.historia_personaje || '').trim()) {
          aplicarHistoriaGenerada(false);
        }
      });
    }
    if (selEstirpe) {
      selEstirpe.addEventListener('change', e => {
        state.historia_estirpe = e.target.value || '';
        if ((state.historia_personaje || '').trim()) {
          aplicarHistoriaGenerada(false);
        }
      });
    }

    if (btnGenerar) {
      btnGenerar.addEventListener('click', () => aplicarHistoriaGenerada(false));
    }

    if (btnVariante) {
      btnVariante.addEventListener('click', () => aplicarHistoriaGenerada(true));
    }

    if (btnDeshacer) {
      btnDeshacer.addEventListener('click', () => recuperarHistoriaAnterior());
      actualizarBotonDeshacerHistoria();
    }

    if (btnCopiar) {
      btnCopiar.addEventListener('click', async () => {
        const texto = (txtArea ? txtArea.value : state.historia_personaje) || '';
        if (!texto.trim()) {
          if (msg) msg.textContent = "Primero genera o escribe una historia para copiar.";
          return;
        }
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(texto);
          }
          if (msg) msg.textContent = "Historia copiada al portapapeles.";
        } catch (err) {
          if (msg) msg.textContent = "No se pudo copiar automáticamente; selecciona el texto manualmente.";
        }
      });
    }

    if (txtArea) {
      txtArea.value = state.historia_personaje || '';
      txtArea.addEventListener('input', e => {
        if (historiaSnapshotAntesDeEdicion) {
          guardarSnapshotHistoriaSiProcede(e.target.value);
          historiaSnapshotAntesDeEdicion = false;
          actualizarBotonDeshacerHistoria();
        }
        state.historia_personaje = e.target.value;
        syncModalHistoriaRS1();
        if (state.historia_incluir_rs1) renderizarHojaRS1();
      });
    }

    if (chkRs1) {
      chkRs1.checked = Boolean(state.historia_incluir_rs1);
      chkRs1.addEventListener('change', e => {
        state.historia_incluir_rs1 = Boolean(e.target.checked);
        renderizarHojaRS1();
      });
    }

    if (btnToggleModal && modal) {
      btnToggleModal.addEventListener('click', () => {
        const abrir = modal.style.display === 'none' || !modal.style.display;
        if (abrir) {
          if (!(state.historia_personaje || '').trim()) {
            aplicarHistoriaGenerada(false);
          } else {
            syncModalHistoriaRS1();
          }
          modal.style.display = 'block';
        } else {
          modal.style.display = 'none';
        }
      });
    }

    if (btnModalGenerar) {
      btnModalGenerar.addEventListener('click', () => aplicarHistoriaGenerada(false));
    }

    if (btnCloseModal && modal) {
      btnCloseModal.addEventListener('click', () => {
        modal.style.display = 'none';
      });
    }

    actualizarResumenFactoresHistoria();
    syncModalHistoriaRS1();
  }

  // Exposición controlada para pruebas automatizadas
  if (typeof window !== 'undefined') {
    window.__MERP_HISTORIA = {
      analizarPerfilPersonajeHistoria,
      validarCamposParaHistoria,
      generarHistoriaPersonaje,
      generarExtractoHistoriaRS1,
      aplicarHistoriaGenerada,
      recalcularHistorialEfectos,
      recalcularTodo,
      describirEleccionHistorial,
      actualizarSelectoresCulturaHistoria,
      estimarPesoAcordeRaza,
      generarNombreAcordeRaza,
      sortearNombreAcordeRaza,
      getState: () => state
    };
  }

  // =========================================================================
  // PERSISTENCIA Y NUEVO PERSONAJE
  // =========================================================================
  function nuevoPersonaje() {
    state.datos_generales = {
      nombre: "",
      raza: "Campesinos",
      profesion: "Guerrero",
      nivel: 1,
      puntos_experiencia: 10000,
      estatura: "",
      peso: "75 kg",
      pelo: "",
      ojos: "",
      actitud: "",
      especial: ""
    };
    state.raza = "Campesinos";
    state.profesion = "Guerrero";
    state.dominio_magia = "Canalización";

    CARACS_KEYS.forEach(c => {
      state.caracteristicas[c.key] = { valor: 50, tirada_base: 50, inc_historial: 0, bono_normal: 0, mod_raza: 0, bono_total: 0, cp_sustituido_90: false };
    });
    state.caracteristicas.apariencia = { valor: 50, bono_presencia: 0, total: 50 };

    state.grados_adolescencia = {};
    state.grados_desarrollo = {};
    state.transferencias_desarrollo = [];
    state.historial_grados_primaria = {};
    state.habilidades_secundarias = [];
    state.elecciones_historial = [];
    state.puntos_desarrollo_gastados = { mm: 0, armas: 0, generales: 0, subterfugio: 0, magicas: 0, df: 0, idiomas_profesion_en_percepcion: 0, percepcion_stack: [], percepcion_origen: {}, secundarias_stack: [] };
    state.historial_bonos_habilidades = {};
    state.historial_resistencia_dolor = false;
    state.listas_sortilegios = [];
    state.intentos_sortilegios = [];
    state.lista_sortilegio_historial = null;
    state.sortilegio_prob_total = 0;
    state.combate = {
      puntos_vida: 0,
      tiradas_pv: [],
      puntos_poder: 0,
      peso_equipo: 0,
      penalizacion_peso: 0,
      penalizacion_carga: 0
    };
    state.equipo_protector = {
      armadura: "Sin armadura",
      escudo: false,
      yelmo: false,
      brazales: false,
      grebas: false
    };
    state.monedas = { me: 0, mc: 0, mb: 0, mp: 0, mo: 2, mm: 0, gemas: 0 };
    state.equipo_texto = "";
    state.armas_inicio = { arma1: "", arma2: "" };
    state.equipo_comprado = [];
    state.carga_en_transporte = true;
    state.peso_manual_override = false;
    state.inventario_manual_override = false;
    state.monedas_manual_override = false;
    state.armadura_manual_override = false;
    state.beornida_cambiante = false;
    state.omitir_restricciones_dj = false;
    state.clima_umli = "templado";
    state.luz_entorno = "oscuridad";
    state.historia_personaje = "";
    state.historia_estilo = "cronica";
    state.historia_origen = "";
    state.historia_estirpe = "";
    state.historia_variante = 0;
    state.historia_incluir_rs1 = false;
    state.historia_versiones = [];
    actualizarSelectoresCulturaHistoria();
    state.armadura_cargada_servidor = false;
    state.protectores_cargados_servidor = { escudo: false, yelmo: false, brazales: false, grebas: false };
    state.bonos_objeto = {};
    state.bonos_objeto_manual = {};
    actualizarBotonDeshacerHistoria();
    sincronizarTiradasPV(true);

    // Actualizar inputs del DOM
    document.getElementById('pj-nombre').value = "";
    document.getElementById('pj-estatura').value = "";
    document.getElementById('pj-peso').value = "75 kg";
    document.getElementById('pj-pelo').value = "";
    document.getElementById('pj-ojos').value = "";
    document.getElementById('pj-actitud').value = "";
    document.getElementById('pj-especial').value = "";
    const inpNivel = document.getElementById('pj-nivel');
    if (inpNivel) inpNivel.value = "1";
    const inpExp = document.getElementById('pj-exp');
    if (inpExp) inpExp.value = "10000";
    document.getElementById('select-raza').value = "Campesinos";

    // Reiniciar Apariencia (APA) en DOM
    const inpAp = document.getElementById('input-ap-val');
    if (inpAp) inpAp.value = "50";

    const selGuard = document.getElementById('select-guardados');
    if (selGuard) selGuard.value = "";
    const bCGT3 = document.getElementById('cgt3-roll-display');
    if (bCGT3) bCGT3.style.display = 'none';
    const selHistEst = document.getElementById('select-historia-estilo');
    if (selHistEst) selHistEst.value = "cronica";
    const txtHist = document.getElementById('historia-personaje-text');
    if (txtHist) txtHist.value = "";
    const chkHistRs1 = document.getElementById('chk-historia-en-rs1');
    if (chkHistRs1) chkHistRs1.checked = false;
    const msgHist = document.getElementById('historia-status-msg');
    if (msgHist) msgHist.textContent = "";
    const modHist = document.getElementById('rs1-historia-modal');
    if (modHist) modHist.style.display = 'none';

    state.tiradas_disponibles = [];
    state.asignacion_dados = { fuerza: null, agilidad: null, constitucion: null, inteligencia: null, intuicion: null, presencia: null };
    renderizarPoolDados();
    renderizarPoolDadosMini();

    aplicarRaza("Campesinos", false);
    aplicarProfesion("Guerrero");
    sincronizarDOMCombateYEquipo();
    renderizarTablaIdiomas();
    renderizarInputsCaracteristicas();
    renderizarHabilidadesInteractivas();
    renderizarWizardSecundarias();
    inicializarRanurasHistorial();
    activarPaso(1);
    recalcularTodo();
  }

  function generarCodigoPython() {
    const s = state;
    // Compilar grados de habilidad combinados
    const gradosTot = {};
    (REGLAS_MERP.habilidadesRS1 || []).forEach(cat => {
      cat.items.forEach(item => {
        const gA = s.grados_adolescencia[item.id] || 0;
        const gD = s.grados_desarrollo[item.id] || 0;
        const gH = s.historial_grados_primaria[item.id] || 0;
        const t = gA + gD + gH;
        if (t > 0) gradosTot[item.id] = t;
      });
    });

    const nomVar = (s.datos_generales.nombre || "personaje").toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '') || "personaje";

    return `# ${nomVar}.py
# Hoja de Personaje oficial de El Señor de los Anillos (MERP / Joc Internacional)
# Generado para: ${s.datos_generales.nombre} (${s.raza} ${s.profesion}, Nivel ${s.datos_generales.nivel})

${nomVar} = {
    "datos_generales": {
        "nombre": "${s.datos_generales.nombre}",
        "raza": "${s.raza}",
        "profesion": "${s.profesion}",
        "nivel": ${s.datos_generales.nivel},
        "puntos_experiencia": ${s.datos_generales.puntos_experiencia},
        "estatura": "${s.datos_generales.estatura}",
        "peso": "${s.datos_generales.peso}",
        "pelo": "${s.datos_generales.pelo}",
        "ojos": "${s.datos_generales.ojos}",
        "actitud": "${s.datos_generales.actitud}",
        "especial": "${s.datos_generales.especial}"
    },
    "caracteristicas": {
        "fuerza": ${JSON.stringify(s.caracteristicas.fuerza)},
        "agilidad": ${JSON.stringify(s.caracteristicas.agilidad)},
        "constitucion": ${JSON.stringify(s.caracteristicas.constitucion)},
        "inteligencia": ${JSON.stringify(s.caracteristicas.inteligencia)},
        "intuicion": ${JSON.stringify(s.caracteristicas.intuicion)},
        "presencia": ${JSON.stringify(s.caracteristicas.presencia)},
        "apariencia": ${JSON.stringify(s.caracteristicas.apariencia)}
    },
    "tiradas_disponibles": ${JSON.stringify(s.tiradas_disponibles)},
    "asignacion_dados": ${JSON.stringify(s.asignacion_dados)},
    "combate": {
        "dominio": "${s.dominio_magia}",
        "puntos_vida": ${s.combate.puntos_vida},
        "tiradas_pv": ${JSON.stringify(s.combate.tiradas_pv || [])},
        "puntos_poder": ${s.combate.puntos_poder},
        "peso_equipo": ${s.combate.peso_equipo},
        "penalizacion_carga": ${s.combate.penalizacion_carga},
        "equipo_protector": ${JSON.stringify(s.equipo_protector)}
    },
    "bonos_objeto": ${JSON.stringify(s.bonos_objeto || {})},
    "bonos_objeto_manual": ${JSON.stringify(s.bonos_objeto_manual || {})},
    "monedas": ${JSON.stringify(s.monedas || { mc: 0, mb: 0, mp: 0, mo: 0, mm: 0, gemas: 0 })},
    "idiomas": ${JSON.stringify(s.idiomas)},
    "listas_sortilegios": ${JSON.stringify(s.listas_sortilegios)},
    "intentos_sortilegios": ${JSON.stringify(s.intentos_sortilegios || [])},
    "lista_sortilegio_historial": ${JSON.stringify(s.lista_sortilegio_historial || null)},
    "grados_habilidad": ${JSON.stringify(gradosTot, null, 8)},
    "grados_adolescencia": ${JSON.stringify(s.grados_adolescencia)},
    "grados_desarrollo": ${JSON.stringify(s.grados_desarrollo)},
    "transferencias_desarrollo": ${JSON.stringify(s.transferencias_desarrollo || [])},
    "habilidades_secundarias": ${JSON.stringify(s.habilidades_secundarias)},
    "elecciones_historial": ${JSON.stringify(s.elecciones_historial)},
    "armas_inicio": ${JSON.stringify(s.armas_inicio || { arma1: "", arma2: "" })},
    "equipo_comprado": ${JSON.stringify(s.equipo_comprado || [])},
    "equipo_texto": ${JSON.stringify(s.equipo_texto)},
    "historia_estilo": ${JSON.stringify(s.historia_estilo || "cronica")},
    "historia_origen": ${JSON.stringify(s.historia_origen || "")},
    "historia_estirpe": ${JSON.stringify(s.historia_estirpe || "")},
    "historia_personaje": ${JSON.stringify(s.historia_personaje || "")},
    "apendice1_opciones": {
        "beornida_cambiante": ${s.beornida_cambiante ? 'True' : 'False'},
        "omitir_restricciones_dj": ${s.omitir_restricciones_dj ? 'True' : 'False'},
        "clima_umli": ${JSON.stringify(s.clima_umli || "templado")},
        "luz_entorno": ${JSON.stringify(s.luz_entorno || "oscuridad")}
    }
}
`;
  }

  async function guardarPersonajeServidor() {
    try {
      const resp = await fetch('/api/personajes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ personaje: state })
      });
      if (resp.ok) {
        const res = await resp.json();
        alert(`¡Personaje guardado con éxito como ${res.archivo} en la carpeta personajes/!`);
        cargarListaGuardados();
      } else {
        alert("Error guardando el personaje en el servidor.");
      }
    } catch (e) {
      alert("Error de conexión al guardar personaje: " + e);
    }
  }

  function descargarPython() {
    const code = generarCodigoPython();
    const blob = new Blob([code], { type: 'text/x-python' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const nomArch = (state.datos_generales.nombre || "personaje").toLowerCase().replace(/\s+/g, '_') + '.py';
    a.href = url;
    a.download = nomArch;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function cargarListaGuardados() {
    try {
      const resp = await fetch('/api/personajes');
      if (resp.ok) {
        const data = await resp.json();
        const sel = document.getElementById('select-guardados');
        if (!sel) return;
        const actualVal = sel.value;
        sel.innerHTML = '<option value="">-- Cargar guardado --</option>';
        (data.personajes || []).forEach(p => {
          const opt = document.createElement('option');
          opt.value = p.archivo;
          const display = p.nombre ? `${p.nombre} (${p.archivo})` : p.archivo;
          opt.textContent = display;
          if (actualVal && actualVal === p.archivo) {
            opt.selected = true;
          }
          sel.appendChild(opt);
        });
      }
    } catch (e) {
      console.warn("No se pudo obtener lista de personajes:", e);
    }
  }

  async function cargarPersonajeDesdeServidor(nombreArch) {
    try {
      const resp = await fetch(`/api/personajes/${nombreArch}`);
      if (resp.ok) {
        const data = await resp.json();
        const pj = data.personaje;
        if (!pj) return;

        if (pj.datos_generales) Object.assign(state.datos_generales, pj.datos_generales);
        if (pj.caracteristicas) Object.assign(state.caracteristicas, pj.caracteristicas);
        if (pj.raza) state.raza = pj.raza;
        else if (pj.datos_generales && pj.datos_generales.raza) state.raza = pj.datos_generales.raza;

        if (pj.profesion) state.profesion = pj.profesion;
        else if (pj.datos_generales && pj.datos_generales.profesion) state.profesion = pj.datos_generales.profesion;

        // Manejo robusto de idiomas (dict o array, en datos_generales o en raíz)
        const rawIdiomas = pj.idiomas || (pj.datos_generales && pj.datos_generales.idiomas);
        if (rawIdiomas) {
          if (Array.isArray(rawIdiomas)) {
            state.idiomas = rawIdiomas.map(i => ({
              nombre: i.nombre,
              grado: i.grado || 1,
              min_grado: i.min_grado !== undefined ? i.min_grado : i.grado,
              materna: i.materna || false
            }));
          } else if (typeof rawIdiomas === 'object') {
            state.idiomas = Object.entries(rawIdiomas).map(([nombre, grado]) => ({
              nombre,
              grado: typeof grado === 'number' ? grado : 1,
              min_grado: typeof grado === 'number' ? grado : 1,
              materna: nombre.toLowerCase().includes("oestron")
            }));
          }
        }

        if (pj.listas_sortilegios) state.listas_sortilegios = pj.listas_sortilegios;
        if (pj.intentos_sortilegios) state.intentos_sortilegios = pj.intentos_sortilegios;
        if (pj.lista_sortilegio_historial) state.lista_sortilegio_historial = pj.lista_sortilegio_historial;
        if (pj.habilidades_secundarias && Array.isArray(pj.habilidades_secundarias)) {
          state.habilidades_secundarias = pj.habilidades_secundarias.map(s => {
            if (typeof s === 'string') {
              const def = (REGLAS_MERP.habilidadesSecundarias || []).find(x => x.id === s) || { id: s, nombre: formatearNombreHab(s), carac: 'intuicion', abr: 'I', sufijo: 'ME' };
              return {
                id: def.id,
                nombre: def.nombre,
                carac: def.carac,
                abr: def.abr,
                sufijo: def.sufijo || 'ME',
                desc: def.desc || '',
                categoria_pd: def.sufijo === 'MM' ? 'mm' : (def.sufijo === 'PE' ? 'subterfugio' : 'generales'),
                grados_historial: 5,
                grados_desarrollo: 0,
                bono_esp: 0,
                bono_obj: 0,
                agregada_manualmente: false
              };
            }
            if (s && typeof s === 'object') {
              const def = (REGLAS_MERP.habilidadesSecundarias || []).find(x => x.id === s.id) || {};
              return Object.assign({
                id: s.id || (s.nombre ? s.nombre.toLowerCase().replace(/\s+/g, '_') : 'secundaria'),
                nombre: s.nombre || (def.nombre || 'Secundaria'),
                carac: s.carac || def.carac || 'intuicion',
                abr: s.abr || def.abr || 'I',
                sufijo: s.sufijo || def.sufijo || 'ME',
                desc: s.desc || def.desc || '',
                categoria_pd: def.sufijo === 'MM' ? 'mm' : (def.sufijo === 'PE' ? 'subterfugio' : 'generales'),
                grados_historial: s.grados_historial !== undefined ? s.grados_historial : (s.grados || 0),
                grados_desarrollo: s.grados_desarrollo || 0,
                bono_esp: s.bono_esp || 0,
                bono_obj: s.bono_obj || s.obj || 0,
                agregada_manualmente: s.agregada_manualmente || false
              }, s);
            }
            return s;
          });
        }
        if (pj.elecciones_historial) state.elecciones_historial = pj.elecciones_historial;

        if (pj.grados_adolescencia) state.grados_adolescencia = pj.grados_adolescencia;
        if (pj.grados_desarrollo) state.grados_desarrollo = pj.grados_desarrollo;
        if (pj.transferencias_desarrollo && Array.isArray(pj.transferencias_desarrollo)) {
          state.transferencias_desarrollo = pj.transferencias_desarrollo;
        } else {
          state.transferencias_desarrollo = [];
        }

        // Si viene con grados_habilidad consolidados
        if (pj.grados_habilidad && typeof pj.grados_habilidad === 'object') {
          Object.entries(pj.grados_habilidad).forEach(([hId, val]) => {
            const num = parseInt(val, 10) || 0;
            const adol = state.grados_adolescencia[hId] || 0;
            if (num > adol) {
              state.grados_desarrollo[hId] = num - adol;
            }
          });
        }

        state.armas_inicio = (pj.armas_inicio && typeof pj.armas_inicio === 'object')
          ? { arma1: pj.armas_inicio.arma1 || "", arma2: pj.armas_inicio.arma2 || "" }
          : { arma1: "", arma2: "" };
        state.equipo_comprado = Array.isArray(pj.equipo_comprado) ? pj.equipo_comprado : [];
        const tieneComprasNuevoSistema = state.equipo_comprado.length > 0 || Boolean(state.armas_inicio.arma1 || state.armas_inicio.arma2);

        if (pj.monedas && typeof pj.monedas === 'object') {
          state.monedas = Object.assign({ me: 0, mc: 0, mb: 0, mp: 0, mo: 0, mm: 0, gemas: 0 }, pj.monedas);
          state.monedas_manual_override = !tieneComprasNuevoSistema;
        } else if (nombreArch.includes('varak')) {
          state.monedas = { me: 0, mc: 0, mb: 0, mp: 15, mo: 0, mm: 0, gemas: 2 };
          state.monedas_manual_override = true;
        } else {
          state.monedas = { me: 0, mc: 0, mb: 0, mp: 0, mo: 2, mm: 0, gemas: 0 };
          state.monedas_manual_override = false;
        }

        state.historia_versiones = [];
        actualizarBotonDeshacerHistoria();

        if (pj.bonos_objeto_manual && typeof pj.bonos_objeto_manual === 'object') {
          state.bonos_objeto_manual = Object.assign({}, pj.bonos_objeto_manual);
        } else if (pj.bonos_objeto && typeof pj.bonos_objeto === 'object') {
          state.bonos_objeto_manual = Object.assign({}, pj.bonos_objeto);
        } else {
          state.bonos_objeto_manual = {};
        }

        if (pj.bonos_objeto && typeof pj.bonos_objeto === 'object') {
          state.bonos_objeto = Object.assign({}, pj.bonos_objeto);
        } else {
          state.bonos_objeto = {};
        }

        if (pj.equipo_texto) {
          state.equipo_texto = pj.equipo_texto;
          state.inventario_manual_override = !tieneComprasNuevoSistema;
        } else if (Array.isArray(pj.equipo)) {
          state.equipo_texto = pj.equipo.join('\n');
          state.inventario_manual_override = true;
        } else {
          state.equipo_texto = "";
          state.inventario_manual_override = false;
        }

        if (pj.combate) {
          if (pj.combate.dominio) state.dominio_magia = pj.combate.dominio;
          if (pj.combate.puntos_vida) state.combate.puntos_vida = pj.combate.puntos_vida;
          if (Array.isArray(pj.combate.tiradas_pv)) state.combate.tiradas_pv = pj.combate.tiradas_pv;
          if (pj.combate.puntos_poder !== undefined) state.combate.puntos_poder = pj.combate.puntos_poder;
          if (pj.combate.peso_equipo !== undefined) {
            state.combate.peso_equipo = parseFloat(pj.combate.peso_equipo) || 0;
            state.peso_manual_override = !tieneComprasNuevoSistema;
          }
          if (pj.combate.equipo_protector) {
            const ep = pj.combate.equipo_protector;
            state.equipo_protector.armadura = ep.armadura || "Sin armadura";
            state.equipo_protector.escudo = typeof ep.escudo === 'boolean' ? ep.escudo : Boolean(ep.escudo && ep.escudo !== "No" && ep.escudo !== "");
            state.equipo_protector.yelmo = typeof ep.yelmo === 'boolean' ? ep.yelmo : Boolean(ep.yelmo && ep.yelmo !== "No" && ep.yelmo !== "");
            state.equipo_protector.brazales = typeof ep.brazales === 'boolean' ? ep.brazales : Boolean(ep.brazales && ep.brazales !== "No" && ep.brazales !== "");
            state.equipo_protector.grebas = typeof ep.grebas === 'boolean' ? ep.grebas : Boolean(ep.grebas && ep.grebas !== "No" && ep.grebas !== "");
            state.armadura_cargada_servidor = Boolean(ep.armadura && ep.armadura !== "Sin armadura");
            state.armadura_manual_override = state.armadura_cargada_servidor;
            state.protectores_cargados_servidor = {
              escudo: state.equipo_protector.escudo,
              yelmo: state.equipo_protector.yelmo,
              brazales: state.equipo_protector.brazales,
              grebas: state.equipo_protector.grebas
            };
          }
        }
        sincronizarDOMCombateYEquipo();

        // Actualizar inputs del DOM
        document.getElementById('pj-nombre').value = state.datos_generales.nombre || "";
        document.getElementById('pj-estatura').value = state.datos_generales.estatura || "";
        document.getElementById('pj-peso').value = state.datos_generales.peso || "75 kg";
        document.getElementById('pj-pelo').value = state.datos_generales.pelo || "";
        document.getElementById('pj-ojos').value = state.datos_generales.ojos || "";
        document.getElementById('pj-actitud').value = state.datos_generales.actitud || "";
        document.getElementById('pj-especial').value = state.datos_generales.especial || "";
        const inpNivel = document.getElementById('pj-nivel');
        if (inpNivel) inpNivel.value = state.datos_generales.nivel || 1;
        const inpExp = document.getElementById('pj-exp');
        const xpVal = (state.datos_generales.puntos_experiencia !== undefined && state.datos_generales.puntos_experiencia !== null)
          ? state.datos_generales.puntos_experiencia
          : 10000;
        state.datos_generales.puntos_experiencia = xpVal;
        if (inpExp) inpExp.value = xpVal;
        document.getElementById('select-raza').value = state.raza || "Campesinos";

        // Apariencia (APA) en DOM
        const inpAp = document.getElementById('input-ap-val');
        if (inpAp) {
          const apVal = (state.caracteristicas.apariencia && state.caracteristicas.apariencia.valor) || 50;
          inpAp.value = apVal;
        }

        if (pj.tiradas_disponibles && Array.isArray(pj.tiradas_disponibles)) {
          state.tiradas_disponibles = pj.tiradas_disponibles;
          if (pj.asignacion_dados && typeof pj.asignacion_dados === 'object') {
            state.asignacion_dados = Object.assign({}, pj.asignacion_dados);
          }
        } else if (nombreArch.includes('varak')) {
          state.tiradas_disponibles = [98, 91, 28, 44, 85, 63];
          state.asignacion_dados = { fuerza: 0, agilidad: 1, constitucion: 2, inteligencia: 3, intuicion: 4, presencia: 5 };
        } else {
          state.tiradas_disponibles = CARACS_KEYS.map(c => (state.caracteristicas[c.key] && state.caracteristicas[c.key].valor) || 50);
          state.asignacion_dados = {};
          CARACS_KEYS.forEach((c, idx) => { state.asignacion_dados[c.key] = idx; });
        }

        const ap1Ops = (pj.apendice1_opciones && typeof pj.apendice1_opciones === 'object') ? pj.apendice1_opciones : {};
        state.beornida_cambiante = Boolean(ap1Ops.beornida_cambiante !== undefined ? ap1Ops.beornida_cambiante : pj.beornida_cambiante);
        state.omitir_restricciones_dj = Boolean(ap1Ops.omitir_restricciones_dj !== undefined ? ap1Ops.omitir_restricciones_dj : pj.omitir_restricciones_dj);
        state.clima_umli = ap1Ops.clima_umli || pj.clima_umli || "templado";
        state.luz_entorno = ap1Ops.luz_entorno || pj.luz_entorno || "oscuridad";

        state.historia_estilo = pj.historia_estilo || "cronica";
        state.historia_origen = pj.historia_origen || "";
        state.historia_estirpe = pj.historia_estirpe || "";
        state.historia_personaje = typeof pj.historia_personaje === 'string' ? pj.historia_personaje : "";
        state.historia_variante = 0;
        const selHistEst = document.getElementById('select-historia-estilo');
        if (selHistEst) selHistEst.value = state.historia_estilo;
        const txtHist = document.getElementById('historia-personaje-text');
        if (txtHist) txtHist.value = state.historia_personaje;
        const msgHist = document.getElementById('historia-status-msg');
        if (msgHist) msgHist.textContent = state.historia_personaje ? "Historia cargada desde el archivo del personaje." : "";

        renderizarPoolDados();
        renderizarPoolDadosMini();

        aplicarRaza(state.raza, false);
        actualizarSelectoresCulturaHistoria();
        aplicarProfesion(state.profesion);
        renderizarTablaIdiomas();
        renderizarInputsCaracteristicas();
        renderizarHabilidadesInteractivas();
        renderizarWizardSecundarias();
        inicializarRanurasHistorial();
        recalcularTodo();

        const selG = document.getElementById('select-guardados');
        if (selG) selG.value = nombreArch;

        alert(`¡Personaje ${state.datos_generales.nombre || nombreArch} cargado con éxito!`);
      }
    } catch (e) {
      alert("Error al cargar personaje: " + e);
    }
  }

  // =========================================================================
  // EJECUTAR INICIALIZACIÓN
  // =========================================================================
  init();

});

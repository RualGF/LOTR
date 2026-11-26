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

REGLAS_MERP.historiaData = (() => {
  const NOMBRES_RAZAS_HISTORIA = {
    "Dúnedain": { h: ["Alcarin", "Berenor", "Calenorn", "Dírion", "Elenorn", "Faramond", "Hirilorn", "Taranor"], m: ["Aelindel", "Calenwen", "Elenril", "Gwendil", "Lírilwen", "Nínriel", "Súlwen"] },
    "Campesinos": { h: ["Bramwell", "Corbin", "Garrick", "Halbert", "Merek", "Oswin", "Tavin"], m: ["Alda", "Brenna", "Celia", "Maren", "Nora", "Sibyl", "Tamsin"] },
    "Burgueses": { h: ["Anselm", "Cedric", "Corwin", "Gideon", "Hadrian", "Marlowe", "Tarin"], m: ["Beatriz", "Claribel", "Isolda", "Livia", "Marga", "Mirabel", "Sabina"] },
    "Rohirrim": { h: ["Aldhelm", "Beorhtric", "Céolric", "Eadwine", "Folcwine", "Gárwald", "Léofstan", "Wulfric"], m: ["Aelfwyn", "Brithwen", "Céolhild", "Eadgifu", "Fréahild", "Gárwyn", "Léofwen", "Wulfhild"] },
    "Beórnidas": { h: ["Arnulf", "Bjornulf", "Egilmar", "Haldor", "Hrothgar", "Sigfast", "Thorben", "Vikar"], m: ["Astrid", "Brynja", "Freydis", "Gudrun", "Ingrid", "Ragna", "Sigrid", "Thyra"] },
    "H. de los bosques": { h: ["Alaric", "Arngrim", "Berthold", "Garth", "Kaelen", "Osgar", "Wulfstan"], m: ["Brynna", "Elswyth", "Gwenna", "Hilda", "Maia", "Silvia", "Ysolde"] },
    "Dorwinrim": { h: ["Caledor", "Doron", "Kaeldor", "Maelor", "Orindor", "Targon", "Valdor"], m: ["Celesta", "Doreth", "Irielle", "Lyrana", "Marisela", "Súlina", "Valeria"] },
    "Lossoth": { h: ["Ahti", "Ilmar", "Kalli", "Mikko", "Olli", "Tapio", "Väinö"], m: ["Aino", "Ilona", "Katri", "Lumi", "Meri", "Sirkka", "Tuuli"] },
    "Dunlendinos": { h: ["Bran", "Cadfan", "Caradoc", "Gethin", "Madoc", "Rhodri", "Tudor"], m: ["Anwen", "Brynwen", "Ceridwen", "Elen", "Gwenllian", "Mair", "Morwenna"] },
    "Hombres del Este": { h: ["Bargan", "Kaldor", "Karghun", "Mardok", "Sargan", "Tarkor", "Vorgath"], m: ["Kira", "Nadia", "Sora", "Talia", "Vespera", "Zara", "Zoya"] },
    "Haradrim": { h: ["Farid", "Hakim", "Karim", "Malik", "Rashid", "Tariq", "Zahir"], m: ["Layla", "Nadia", "Samira", "Soraya", "Yasmin", "Zafira", "Zahara"] },
    "Corsarios": { h: ["Balthor", "Drakko", "Korsar", "Malakor", "Navar", "Torrek", "Vardek"], m: ["Corina", "Maris", "Nerea", "Selene", "Sirena", "Thalassa", "Valeria"] },
    "Variags": { h: ["Batu", "Dragan", "Khandor", "Korshak", "Orkhan", "Tarkun", "Vorok"], m: ["Ayla", "Darya", "Meral", "Sura", "Tamina", "Yara", "Zarina"] },
    "Núm. Negros": { h: ["Adûnaphôr", "Balkhor", "Kalimaz", "Malazôr", "Saphazîr", "Tarkazîr", "Zimrakhôr"], m: ["Adûnîl", "Balkharis", "Kalimêl", "Nûmazil", "Sapharîs", "Vanyaris", "Zimrabel"] },
    "Elfos Noldor": { h: ["Alcarion", "Calenfin", "Elenion", "Fingalor", "Laurendil", "Nolofinion", "Valandor"], m: ["Alcalin", "Caleniel", "Eleniel", "Lauriwen", "Nolwen", "Teleriwen", "Vanyawen"] },
    "Elfos Sindar": { h: ["Aelindor", "Caladorn", "Dúnhir", "Faelorn", "Galdoril", "Lírdon", "Thalindor"], m: ["Aelwen", "Caladwen", "Faelwen", "Glóriel", "Líriel", "Nínwen", "Thalwen"] },
    "Elfos Silvanos": { h: ["Aravel", "Berenil", "Faelar", "Galanor", "Laerorn", "Mepandir", "Tawaril"], m: ["Aranel", "Faelin", "Galanwen", "Laeriel", "Líriel", "Tawarwen", "Thalioniel"] },
    "Medio elfos": { h: ["Aelinor", "Calandil", "Elenor", "Faelion", "Gilnor", "Halion", "Thalendil"], m: ["Aelindel", "Calawen", "Elenwen", "Galadwen", "Gilwen", "Lírendel", "Thalindel"] },
    "Enanos": { h: ["Balgor", "Bróin", "Dólar", "Fárin", "Kórin", "Rórin", "Thóril", "Vórin"], m: ["Bryn", "Dóra", "Fára", "Hilda", "Kíla", "Nóra", "Runa", "Thora"] },
    "Hobbits": { h: ["Bram", "Ferdo", "Gordo", "Hob", "Jago", "Milo", "Poldo", "Tobin"], m: ["Alba", "Betsy", "Clavel", "Margarita", "Melba", "Nora", "Rosa", "Salvia"] },
    "Umli": { h: ["Bardin", "Hakon", "Keld", "Snorri", "Torgrim", "Ulmor", "Varg"], m: ["Astrid", "Bera", "Freja", "Greta", "Ragnhild", "Signe", "Skadi"] },
    "Woses": { h: ["Bûr-ka", "Drûg", "Krag", "Mog", "Thok", "Urk-ba", "Zûk"], m: ["Bûra", "Drûna", "Kira", "Moga", "Shala", "Tala", "Zûra"] },
    "Medio orcos": { h: ["Boz", "Darg", "Gash", "Krag", "Skar", "Vorg", "Zog"], m: ["Bura", "Darga", "Kraga", "Naza", "Skara", "Vorga", "Zoga"] },
    "Orcos": { h: ["Bagronk", "Durgash", "Gorgûl", "Krazak", "Morgash", "Skarzak", "Urgûl"], m: ["Barga", "Durga", "Kruga", "Morgra", "Skara", "Urzha", "Zarga"] },
    "Uruk-hai": { h: ["Broggash", "Drakûl", "Gorgûk", "Kargûl", "Lorgash", "Morgûk", "Thrakûl"], m: ["Broga", "Draka", "Karga", "Lorga", "Morga", "Thraka", "Urzha"] },
    "Medio trolls": { h: ["Brak", "Gorgor", "Kragor", "Morg", "Skar", "Thok"], m: ["Braka", "Gorga", "Kragra", "Morga", "Skara", "Thoka"] },
    "Trolls": { h: ["Brog", "Grondor", "Krug", "Morgor", "Roggor", "Thrag"], m: ["Broga", "Gorga", "Kruga", "Morga", "Roga", "Thraga"] },
    "Olog-hai": { h: ["Brogûn", "Gorgûn", "Kharg", "Morgûn", "Thragûn", "Zorgûn"], m: ["Broga", "Gorgûna", "Kharga", "Morgûna", "Thraga", "Zorga"] }
  };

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
        { id: "sindar_oriente", label: "Sindar de los grandes bosques", desc: "uno de los Sindar establecidos entre los pueblos silvanos del este para guiar y custodiar sus arboledas", desc_f: "una de las Sindar establecidas entre los pueblos silvanos del este para guiar y custodiar sus arboledas" }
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
        { id: "peloso", label: "Peloso", desc: "miembro de la rama de los Pelosos —los más numerosos, de piel parda, pies ligeros y gran apego por los smials excavados en colinas—" },
        { id: "albo", label: "Albo", desc: "miembro de la rama de los Albos —algo más esbeltos, de tez clara, curiosos hacia los bosques y más dados a las letras y los relatos antiguos—" },
        { id: "fuerte", label: "Fuerte", desc: "miembro de la rama de los Fuertes —más recios y anchos de hombros, amigos de las riberas fluviales, las barcas y la tierra llana—" }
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

  return {
    NOMBRES_RAZAS_HISTORIA,
    CULTURA_ORIGEN_HISTORIA,
    DESCRIPCIONES_PRIMARIAS_HISTORIA,
    DESCRIPCIONES_SECUNDARIAS_HISTORIA,
    NOMBRES_CARACS_HISTORIA,
    CARAC_FORTALEZA_NARR,
    CARAC_DEBILIDAD_NARR
  };
})();

REGLAS_MERP.historiaLib = (() => {
  const {
    CARAC_FORTALEZA_NARR,
    CARAC_DEBILIDAD_NARR,
    DESCRIPCIONES_PRIMARIAS_HISTORIA,
    DESCRIPCIONES_SECUNDARIAS_HISTORIA
  } = REGLAS_MERP.historiaData;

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

  function contraerPreposicionesEs(texto) {
    return String(texto || '')
      .replace(/\ba el\b/g, 'al')
      .replace(/\bA el\b/g, 'Al')
      .replace(/\bde el\b/g, 'del')
      .replace(/\bDe el\b/g, 'Del');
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

  const TONOS_HISTORIA_LABELS = {
    equilibrado: 'Clásico / Equilibrado',
    epico: 'Épico / Solemne',
    sobrio: 'Sobrio / Sombrío',
    picaresco: 'Picaresco / Aventurero'
  };

  function normalizarTonoHistoria(tono) {
    return ['equilibrado', 'epico', 'sobrio', 'picaresco'].includes(tono) ? tono : 'equilibrado';
  }

  function construirSinergiasNarrativas(perfil, primeraPersona, varIdx, tono, ctx) {
    const hilos = [];
    const slotArma = (perfil.historialSlots || []).find(sl => sl && sl.tipo === 'objetos_especiales' && (sl.subtipo_obj === 'arma_magica' || (sl.subtipo_obj === 'bono_habilidad' && /filo|contund|asta|proyectil|arrojad/i.test(sl.target_obj || ''))));
    const tieneObjSpell = (perfil.historialSlots || []).some(sl => sl && sl.tipo === 'objetos_especiales' && (sl.subtipo_obj === 'sortilegio_extra' || sl.subtipo_obj === 'sortilegios_diarios'));

    if (slotArma && ['Guerrero', 'Explorador', 'Montaraz', 'Bardo'].includes(perfil.profesion)) {
      const rawArma = (slotArma.nombre_obj || '').replace(/\s*\([^)]*\)/g, '').trim();
      const limpiarObj = ctx && typeof ctx.limpiarNombreObjetoNarrativo === 'function' ? ctx.limpiarNombreObjetoNarrativo : (x => x);
      const nomArma = rawArma
        ? (/^(un|una|unos|unas)\s+/i.test(rawArma) ? rawArma.charAt(0).toLowerCase() + rawArma.slice(1) : limpiarObj(rawArma))
        : 'un arma singular';
      if (perfil.raza === 'Hobbits') {
        hilos.push(primeraPersona
          ? `Pese a mi estatura apacible de hobbit, ${nomArma} que llevo conmigo —forjada en otros tiempos— se volvió compañera inseparable de mi oficio.`
          : `Pese al aire apacible de los suyos, ciñe ${nomArma}: no es común ver semejante arma en manos de un hobbit, pero la necesidad y el adiestramiento acabaron volviéndola prolongación de su brazo.`);
      } else {
        hilos.push(primeraPersona
          ? `Esa reliquia (${nomArma}) que guardo de años atrás no es mero adorno: en más de una escaramuza ha inclinado la balanza de mi oficio.`
          : `El arma singular que conserva de su pasado (${nomArma}) no es simple reliquia de vitrina, sino herramienta probada que sostiene su oficio en combate.`);
      }
    } else if (tieneObjSpell && ['Mago', 'Animista', 'Bardo', 'Montaraz'].includes(perfil.profesion)) {
      hilos.push(primeraPersona
        ? 'El talismán heredado dialoga con mi propio arte mágico y me da respiro cuando los sortilegios comunes consumen mis fuerzas.'
        : 'Ese objeto imbuido de poder enlaza de forma natural con su dominio mágico, ofreciéndole un respaldo precioso cuando el agotamiento acecha.');
    }

    const langsApr = (perfil.idiomasConOrigen || []).filter(i => i.aprendido).map(i => (i.nombreNarr || i.nombre || '').toLowerCase());
    if (langsApr.some(l => /negra|[óo]rco|olog/.test(l)) && !['Orcos', 'Uruk-hai', 'Trolls', 'Olog-hai', 'Hombres de Dun'].includes(perfil.raza)) {
      hilos.push(primeraPersona
        ? 'Aprendí a descifrar las hablas ásperas del Enemigo para anticipar emboscadas en tierra de nadie antes de que suenen los cuernos.'
        : 'Su dominio de la lengua de los siervos de la Sombra responde a largos años vigilando pasos fronterizos e interrogando incursiones.');
    } else if (/hobbits|campesinos|bosque/i.test(perfil.raza) && langsApr.some(l => /sindarin|quenya/.test(l))) {
      hilos.push(primeraPersona
        ? 'Escuchar las lenguas antiguas élficas me abrió horizontes mucho mayores que las lindes de mi tierra natal.'
        : 'El trato temprano con viajeros versados en las lenguas élficas terminó ensanchando su mundo más allá de su comarca natal.');
    }

    if (hilos.length === 0) {
      if (perfil.raza === 'Enanos' && (perfil.profesion === 'Bardo' || perfil.profesion === 'Mago')) {
        hilos.push(primeraPersona
          ? 'Entre los míos pocos abrazan este arte, pero la memoria grabada en piedra y runa pesa tanto como el filo del hacha.'
          : 'Su vocación une la tenacidad propia de los enanos con una memoria paciente de cantos, runas y viejos relatos de la montaña.');
      } else if (perfil.raza === 'Dúnedain' && perfil.profesion === 'Montaraz') {
        hilos.push(primeraPersona
          ? 'Llevo en silencio la carga de vigilar senderos olvidados mientras los reinos de antaño permanecen en ruinas.'
          : 'Encarna sin estridencias la vigilia silenciosa de los Dúnedain del Norte sobre caminos que ya pocos recuerdan.');
      } else if (tono === 'picaresco' && (perfil.secundarias || []).some(s => /acrobacia|ma[ñn]a|engañ|juego|sigilo/i.test(s.nombre || ''))) {
        hilos.push(primeraPersona
          ? 'Más de un apuro en posadas y caminos se resuelve antes con ingenio rápido y mano suelta que con grandes discursos.'
          : 'Sabe salir de apuros en caminos y tabernas combinando oficio, ingenio rápido y una buena dosis de picaresca.');
      }
    }

    if (hilos.length === 0) return '';
    return hilos[varIdx % hilos.length];
  }

  function ordenarParrafosHistoria(p1, p2, p3, p4, varIdx, tono) {
    const modo = varIdx % 3;
    let lista;
    if (modo === 1 && p3) {
      lista = [p1, p3, p2, p4];
    } else if (modo === 2) {
      lista = [p1, p4, p2, p3];
    } else if (tono === 'picaresco' && varIdx >= 3) {
      lista = [p1, p4, p3, p2];
    } else {
      lista = [p1, p2, p3, p4];
    }
    return lista.filter(Boolean).join('\n\n');
  }

  function construirHistoriaCronica(perfil, varIdx, tonoInput, ctx) {
    const { state, resolverOrigenCultura, resolverLinajeCultura, describirAspecto, formatearActitudNarrativa, describirEleccionHistorial, limpiarNombreArmaNarrativo, limpiarNombreObjetoNarrativo, capitalizarInicio } = ctx;
    const tono = normalizarTonoHistoria(tonoInput);
    const nom = perfil.nombre || (perfil.esMujer ? "Una viajera sin nombre" : "Un viajero sin nombre");
    const artGent = perfil.esMujer ? `una ${perfil.gentilicio}` : `un ${perfil.gentilicio}`;
    const tierraElegida = resolverOrigenCultura(perfil, varIdx);
    const ganchoElegido = elegirDeLista(perfil.cultura.gancho, varIdx);
    const linajeElegido = resolverLinajeCultura(perfil, varIdx);
    const linajeTxt = linajeElegido ? `, ${linajeElegido}` : '';

    const aperturasPorTono = {
      equilibrado: [
        `${perfil.esMujer ? 'Nacida' : 'Nacido'} en ${tierraElegida}, ${nom} es ${artGent}${linajeTxt}; fiel a los suyos, ${perfil.cultura.costumbres}.`,
        `En las crónicas errantes de la Tercera Edad figura ${nom}, ${artGent} ${perfil.esMujer ? 'oriunda' : 'oriundo'} de ${tierraElegida}. Como ${linajeElegido || 'descendiente de su pueblo'}, ${perfil.cultura.costumbres}.`,
        `Lejos del bullicio de los reinos mortales más jóvenes, la senda de ${nom} se forjó en ${tierraElegida}: ${artGent}${linajeTxt}; como tal, ${perfil.cultura.costumbres}.`
      ],
      epico: [
        `Bajo la larga memoria de los Días Antiguos alzó su nombre ${nom}, ${artGent} de ${tierraElegida}${linajeTxt}; en su estirpe, ${perfil.cultura.costumbres}.`,
        `Desde ${tierraElegida} llega la gesta aún abierta de ${nom}, ${artGent}${linajeTxt}, en quien perdura un pueblo donde ${perfil.cultura.costumbres}.`,
        `Cuando la Sombra volvía a removerse en el Este, ${nom} creció en ${tierraElegida} como ${artGent}${linajeTxt}; fiel a ese legado, ${perfil.cultura.costumbres}.`
      ],
      sobrio: [
        `De ${tierraElegida} procede ${nom}, ${artGent}${linajeTxt}, ${perfil.esMujer ? 'curtida' : 'curtido'} en años poco dados a la indulgencia; entre los suyos, ${perfil.cultura.costumbres}.`,
        `Pocas canciones recuerdan el nombre de ${nom} en ${tierraElegida}, donde nació ${artGent}${linajeTxt}; allí la costumbre dicta que ${perfil.cultura.costumbres}.`,
        `Con pies firmes sobre la tierra fría de ${tierraElegida} se formó ${nom}, ${artGent}${linajeTxt}; sin alardes, ${perfil.cultura.costumbres}.`
      ],
      picaresco: [
        `Si preguntas por ${nom} en las posadas cercanas a ${tierraElegida}, te dirán que es ${artGent} con más camino que sosiego${linajeTxt}; no en vano, ${perfil.cultura.costumbres}.`,
        `Entre posadas, cruces y atajos de ${tierraElegida} empezó a sonar el nombre de ${nom}, ${artGent}${linajeTxt}; de su gente heredó que ${perfil.cultura.costumbres}.`,
        `No todo hijo de ${tierraElegida} se conforma con quedarse junto al hogar: ${nom}, ${artGent}${linajeTxt}, aprendió pronto que ${perfil.cultura.costumbres}.`
      ]
    };
    const listaAperturas = aperturasPorTono[tono] || aperturasPorTono.equilibrado;
    let p1 = listaAperturas[varIdx % listaAperturas.length];

    const asp = describirAspecto(perfil, false);
    if (asp.length > 0) {
      const enlAspecto = [
        `Quienes se cruzan con ${perfil.esMujer ? 'ella' : 'él'} reparan al punto en que ${unirListaEs(asp)}.`,
        `A primera vista destaca porque ${unirListaEs(asp)}.`,
        `Su estampa resulta fácil de recordar: ${unirListaEs(asp)}.`
      ];
      p1 += ` ${enlAspecto[varIdx % enlAspecto.length]}`;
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
    const arranquesVoc = [
      `${nom} abrazó la senda ${profGen}`,
      `Pronto eligió la senda ${profGen}`,
      `El paso de los años llevó a ${nom} a la senda ${profGen}`
    ];
    let vocacionTxt = arranquesVoc[varIdx % arranquesVoc.length];
    if (perfil.omitioRestriccion) {
      vocacionTxt += ` —una vocación insólita entre los de su sangre—`;
    } else if (perfil.esProfesionRara) {
      vocacionTxt += ` —oficio poco frecuente entre su pueblo—`;
    }
    vocacionTxt += `, apoyándose sobre todo en ${fortalezasNarr}${debilidadesNarr}.`;
    const contrasteTxt = explicarContrasteVocacion(perfil, false);
    if (contrasteTxt) vocacionTxt += ` ${contrasteTxt}`;

    const habsFrases = perfil.topHabs.map(h => DESCRIPCIONES_PRIMARIAS_HISTORIA[h.id] || h.nombre.toLowerCase());
    const enlHabs = [
      `Su adiestramiento se dejó sentir especialmente en la pericia para`,
      `La práctica constante curtió su pulso para`,
      `Destaca por su soltura para`
    ];
    const habsTxt = habsFrases.length > 0
      ? ` ${enlHabs[varIdx % enlHabs.length]} ${unirListaEs(habsFrases)}.`
      : '';
    const destinosTransf = Array.from(new Set((perfil.transferencias || []).map(tr => tr.destinoNarr).filter(Boolean)));
    const transfTxt = perfil.transferencias.length > 0
      ? (destinosTransf.length > 0
        ? ` Lejos de ceñirse a una instrucción rígida, orientó parte de su aprendizaje hacia saberes poco frecuentes en su oficio, reforzando especialmente ${unirListaEs(destinosTransf)}.`
        : ` Lejos de ceñirse a una instrucción rígida, orientó parte de su aprendizaje hacia saberes poco frecuentes en su oficio.`)
      : '';
    const secTxt = describirSecundariasNarrativo(perfil, false);
    const secFull = secTxt ? ` Fuera del combate y los menesteres propios de su vocación, ${secTxt}.` : '';
    const magiaTxt = describirMagiaNarrativo(perfil, false);
    const idiomasTxt = describirIdiomasNarrativo(perfil, false);
    const sinergiaTxt = construirSinergiasNarrativas(perfil, false, varIdx, tono, ctx);

    const p2 = `${vocacionTxt}${habsTxt}${transfTxt}${secFull}${magiaTxt ? ' ' + magiaTxt : ''}${idiomasTxt}${sinergiaTxt ? ' ' + sinergiaTxt : ''}`.trim();

    // Párrafo 3: Historial, dones de sangre y temores/prejuicios culturales (redacción singular natural)
    const piezasHist = [];
    const histDetallesVar = (perfil.historialSlots || [])
      .map(sl => describirEleccionHistorial(sl, true, varIdx))
      .filter(Boolean);
    const detallesP3Raw = histDetallesVar.length > 0 ? histDetallesVar : perfil.historialDetallesNarr;
    const detallesP3 = Array.from(new Set(detallesP3Raw));
    if (detallesP3.length > 0) {
      const enlPasado = [
        `Su pasado dejó huellas decisivas:`,
        `De su juventud conserva rasgos y recuerdos determinantes:`,
        `Años atrás quedaron grabadas en su historia varias marcas claras:`
      ];
      piezasHist.push(`${enlPasado[varIdx % enlPasado.length]} ${unirListaEs(detallesP3)}.`);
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
    let p4 = ganchos[varIdx % ganchos.length];
    if (tono === 'epico') {
      p4 += ' Sabe que cada legua más allá de las fronteras pondrá a prueba su temple.';
    } else if (tono === 'sobrio') {
      p4 += ' No espera gloria fácil, sino sobrevivir a lo que aguarda tras la próxima loma.';
    } else if (tono === 'picaresco') {
      p4 += ' Con suerte y buen paso, espera regresar con historias mejores que sus monedas.';
    }

    return ordenarParrafosHistoria(p1, p2, p3, p4, varIdx, tono);
  }

  function construirHistoriaPrimeraPersona(perfil, varIdx, tonoInput, ctx) {
    const { resolverOrigenCultura, resolverLinajeCultura, describirAspecto, formatearActitudNarrativa, describirEleccionHistorial, limpiarNombreArmaNarrativo, limpiarNombreObjetoNarrativo } = ctx;
    const tono = normalizarTonoHistoria(tonoInput);
    const nom = perfil.nombre || "Sin nombre";
    const artGent = perfil.esMujer ? `una ${perfil.gentilicio}` : `un ${perfil.gentilicio}`;
    const tierraElegida = resolverOrigenCultura(perfil, varIdx);
    const ganchoElegido = elegirDeLista(perfil.cultura.gancho, varIdx);
    const linajeElegido = resolverLinajeCultura(perfil, varIdx);
    const linajeDesc = linajeElegido ? ` Como ${linajeElegido}, aprendí pronto nuestra herencia:` : '';

    const salida = perfil.esMujer ? 'salida' : 'salido';
    const iniciosBase = [
      `Me llaman ${nom}. Soy ${artGent} de ${tierraElegida}.${linajeDesc} En nuestra tierra uno aprende que ${perfil.cultura.costumbres}.`,
      `Si alguien pregunta por mí en las posadas del camino, di que soy ${nom}, ${artGent} ${salida} de ${tierraElegida}.${linajeDesc} Allí ${perfil.cultura.costumbres}.`,
      `Vengo de ${tierraElegida}. Me llaman ${nom}, y sé bien lo que pesa el nombre de mi pueblo:${linajeDesc} entre los míos se dice que ${perfil.cultura.costumbres}.`
    ];
    let p1 = iniciosBase[varIdx % iniciosBase.length];
    if (tono === 'epico') {
      p1 = `Llevo el nombre de ${nom}, ${artGent} de ${tierraElegida}.${linajeDesc} En la memoria de mi gente perdura que ${perfil.cultura.costumbres}.`;
    } else if (tono === 'sobrio' && varIdx % 2 === 1) {
      p1 = `Pocas veces cuento de dónde vengo, pero nací en ${tierraElegida}; me llamo ${nom}, ${artGent}.${linajeDesc} Allí aprendí pronto que ${perfil.cultura.costumbres}.`;
    } else if (tono === 'picaresco' && varIdx % 2 === 1) {
      p1 = `Apunta bien este nombre: ${nom}, ${artGent} con origen en ${tierraElegida}.${linajeDesc} Por allá solemos decir que ${perfil.cultura.costumbres}.`;
    }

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
      const destinosTransf = Array.from(new Set(perfil.transferencias.map(tr => tr.destinoNarr).filter(Boolean)));
      p2 += destinosTransf.length > 0
        ? ` No dudé en apartarme de la enseñanza ortodoxa para aprender también disciplinas ajenas a mi primera vocación, volcándome en ${unirListaEs(destinosTransf)}.`
        : ` No dudé en apartarme de la enseñanza ortodoxa para aprender también oficios ajenos a mi primera vocación.`;
    }
    const secTxt = describirSecundariasNarrativo(perfil, false);
    if (secTxt) p2 += ` Fuera de ello, ${secTxt}.`;
    const magiaTxt = describirMagiaNarrativo(perfil, true);
    if (magiaTxt) p2 += ` ${magiaTxt}`;
    p2 += describirIdiomasNarrativo(perfil, true);
    const sinergiaTxt = construirSinergiasNarrativas(perfil, true, varIdx, tono, ctx);
    if (sinergiaTxt) p2 += ` ${sinergiaTxt}`;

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
    const protTxt = protNarr.length > 0 ? ` junto con ${unirListaEs(protNarr)}` : '';
    const eqNarr = perfil.equipoCompradoNombres.map(limpiarNombreObjetoNarrativo).filter(Boolean);
    const eqExtra = eqNarr.length > 0 ? `, junto con ${unirListaEs(eqNarr)}` : '';
    const etapaTxt = describirEtapaCamino(perfil.nivel, true, perfil.esMujer);
    const dispuesta = perfil.esMujer ? 'dispuesta' : 'dispuesto';
    const p4 = `${etapaTxt}, parto con ${armasTxt}, ${armaduraTxt}${protTxt}${eqExtra}, y ${perfil.riquezaNarr}. Salgo al ancho mundo ${dispuesta} a ${ganchoElegido}.`;

    return ordenarParrafosHistoria(p1, p2, p3, p4, varIdx, tono);
  }

  function construirHistoriaFichaDJ(perfil, varIdx, ctx) {
    const { resolverOrigenCultura, resolverLinajeCultura, describirAspecto, describirEleccionHistorial } = ctx;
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
      `• HISTORIAL Y RASGOS DE RAZA: ${histLista.length > 0 ? histLista.join('; ') : 'Sin opciones especiales elegidas'}.${perfil.notasRaciales.length > 0 ? ' Rasgos raciales: ' + perfil.notasRaciales.map(n => n.texto).join(' | ') : ''}`,
      `• EQUIPO Y BOLSA: Armas: ${armasTxt}. Defensa: ${perfil.armadura}${protTxt}.${perfil.equipoCompradoNombres.length > 0 ? ` Suministros: ${perfil.equipoCompradoNombres.join(', ')}.` : ''} Riqueza: ${perfil.monedasTexto}.`,
      `• GANCHO PARA EL DJ: ${ganchosDJ[varIdx % ganchosDJ.length]}.`
    ];
    return bloques.join('\n');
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

  function construirPromptHistoriaIA(perfil, tonoInput, estiloInput, ctx) {
    const { state, resolverOrigenCultura, resolverLinajeCultura, describirAspecto, limpiarNombreArmaNarrativo, limpiarNombreObjetoNarrativo } = ctx;
    const est = ['cronica', 'primera_persona', 'ficha_dj'].includes(estiloInput) ? estiloInput : 'cronica';
    const tono = normalizarTonoHistoria(tonoInput);
    const varIdx = Number(state.historia_variante) || 0;
    const estiloDesc = est === 'primera_persona'
      ? 'Relato literario en primera persona ("yo"), con voz propia del personaje.'
      : (est === 'ficha_dj'
        ? 'Ficha narrativa y ganchos dramáticos de campaña para el Director de Juego, manteniendo rigor.'
        : 'Crónica literaria en tercera persona, fluida y evocadora.');

    const asp = describirAspecto(perfil, false);
    const nom = perfil.nombre || (perfil.esMujer ? '(Viajera por bautizar)' : '(Viajero por bautizar)');
    const tierraElegida = resolverOrigenCultura(perfil, varIdx);
    const linajeElegido = resolverLinajeCultura(perfil, varIdx);
    const ganchoElegido = elegirDeLista(perfil.cultura.gancho, varIdx);
    const fortalezas = perfil.topCaracs.map(c => CARAC_FORTALEZA_NARR[c.key] || c.label.toLowerCase());
    const debilidades = perfil.lowCaracs.map(c => CARAC_DEBILIDAD_NARR[c.key] || c.label.toLowerCase());
    const habs = perfil.topHabs.map(h => DESCRIPCIONES_PRIMARIAS_HISTORIA[h.id] || h.nombre.toLowerCase());
    const secs = perfil.secundarias.map(s => DESCRIPCIONES_SECUNDARIAS_HISTORIA[s.id] || s.nombre.toLowerCase());
    const idiomas = (perfil.idiomasConOrigen || []).map(i => {
      if (i.mejorado) return `${i.nombreNarr} (materno, pulido con esmero)`;
      if (i.esNativo) return `${i.nombreNarr} (materno)`;
      return `${i.nombreNarr} (aprendido)`;
    });
    const antecedentes = Array.from(new Set(perfil.historialDetallesNarr.length > 0 ? perfil.historialDetallesNarr : perfil.historialDetalles));
    const armas = perfil.armasNombres.map(limpiarNombreArmaNarrativo).filter(Boolean);
    const prot = formatearProtectoresNarrativo(perfil.protectores);
    const eqExtra = perfil.equipoCompradoNombres.map(limpiarNombreObjetoNarrativo).filter(Boolean);

    const lineas = [
      'Actúa como un escritor especializado en la Tierra Media (Tercera Edad) y redacta el trasfondo de mi personaje de rol en español natural y literario.',
      '',
      'REGLAS ESTRICTAS (NO ALUCINAR NI INVENTAR MECÁNICAS):',
      '1. Respeta al 100 % los hechos de la ficha de abajo. NO cambies ni inventes raza, linaje, profesión, sexo, armas, armadura, idiomas, sortilegios, dinero ni objetos mágicos.',
      '2. NO menciones reglas de juego, tablas, números mecánicos, bonificaciones, grados ni puntos de experiencia.',
      '3. Entrelaza de forma orgánica los contrastes y combinaciones (por ejemplo: por qué abrazó esa profesión frente a sus puntos fuertes/débiles, cómo consiguió su arma o reliquia especial, o por qué aprendió idiomas ajenos a su pueblo).',
      `4. Formato requerido: ${estiloDesc}`,
      `5. Tono deseado: ${TONOS_HISTORIA_LABELS[tono] || TONOS_HISTORIA_LABELS.equilibrado}. Extensión aproximada: 3 a 4 párrafos con ritmo variado.`,
      '',
      'DATOS EXACTOS DEL PERSONAJE:',
      `- Nombre: ${nom}`,
      `- Género y pueblo: ${perfil.esMujer ? 'Mujer' : 'Varón'}, ${perfil.raza}${perfil.subgrupo ? ` (${perfil.subgrupo})` : ''}`,
      `- Origen concreto: ${tierraElegida}${linajeElegido ? ` | Estirpe/rama: ${linajeElegido}` : ''}`,
      `- Rasgo cultural de su pueblo: ${perfil.cultura.costumbres}`,
      `- Momento de trayectoria: ${describirEtapaCamino(perfil.nivel, false, perfil.esMujer)}`,
      `- Aspecto físico: ${asp.length > 0 ? asp.join(', ') : 'Acorde con su pueblo'}${perfil.fisico.actitud ? ` | Actitud: ${perfil.fisico.actitud}` : ''}`,
      `- Profesión / vocación: ${perfil.profesion}${perfil.omitioRestriccion ? ' (vocación insólita/prohibida en su pueblo, justifícala)' : (perfil.esProfesionRara ? ' (oficio poco frecuente en su pueblo)' : '')}`,
      `- Puntos fuertes naturales: ${fortalezas.length > 0 ? fortalezas.join('; ') : 'Equilibrados'}`,
      `- Puntos débiles / carencias: ${debilidades.length > 0 ? debilidades.join('; ') : 'Ninguno acusado'}`,
      `- Destrezas destacadas: ${habs.length > 0 ? habs.join('; ') : 'Formación básica'}`,
      `- Saberes secundarios / aficiones: ${secs.length > 0 ? secs.join('; ') : 'Ninguna destacada'}`,
      `- Aprendizaje fuera de su oficio: ${perfil.transferencias.length > 0 ? (() => { const d = Array.from(new Set(perfil.transferencias.map(tr => tr.destinoNarr).filter(Boolean))); return d.length > 0 ? `Sí, cultivó pericias ajenas a su rutina habitual (especialmente ${unirListaEs(d)})` : 'Sí, cultivó pericias ajenas a la rutina habitual de su profesión'; })() : 'No'}`,
      `- Magia: ${perfil.listasSort.length > 0 ? `Domina ${perfil.listasSort.join(', ')} (canalización de ${perfil.dominio})` : 'Sin sortilegios conocidos'}`,
      `- Idiomas: ${idiomas.length > 0 ? idiomas.join(', ') : 'Solo lengua común'}`,
      `- Hechos de pasado / objetos del historial: ${antecedentes.length > 0 ? antecedentes.join('; ') : 'Sin sucesos extraordinarios previos'}`,
      `- Rasgos de linaje, miedos y recelos: ${perfil.notasRaciales.length > 0 ? perfil.notasRaciales.map(n => n.texto).join(' | ') : 'Ninguno especial'}`,
      `- Armas, defensa y equipo inicial: Armas: ${armas.join(', ') || 'ninguna'}; Defensa: ${perfil.armadura}${prot.length > 0 ? ` + ${prot.join(', ')}` : ''}${eqExtra.length > 0 ? `; Suministros: ${eqExtra.join(', ')}` : ''}; Bolsa: ${perfil.riquezaNarr}`,
      `- Semilla / motivación sugerida: ${ganchoElegido}`
    ];

    return lineas.join('\n');
  }

  return {
    yEs,
    unirListaEs,
    elegirDeLista,
    adaptarLinajeGenero,
    describirEtapaCamino,
    nombreProfesionArticulo,
    explicarContrasteVocacion,
    describirSecundariasNarrativo,
    describirMagiaNarrativo,
    describirIdiomasNarrativo,
    construirPromptHistoriaIA,
    contraerPreposicionesEs,
    formatearProtectoresNarrativo,
    TONOS_HISTORIA_LABELS,
    normalizarTonoHistoria,
    construirSinergiasNarrativas,
    ordenarParrafosHistoria,
    construirHistoriaCronica,
    construirHistoriaPrimeraPersona,
    construirHistoriaFichaDJ
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = REGLAS_MERP;
}

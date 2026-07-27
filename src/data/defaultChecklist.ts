import { InspectionItem, InspectionMetadata } from '../types/inspection';

export const DEFAULT_METADATA: InspectionMetadata = {
  id: 'INS-' + Date.now(),
  establecimiento: '',
  piso: '',
  administrador: '',
  inspector: '',
  fecha: new Date().toISOString().split('T')[0],
  hora: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
  codigoDocumento: 'WORQ-CHK-001',
  versionDoc: '01'
};

export const DEFAULT_CHECKLIST_ITEMS: InspectionItem[] = [
  // --- CATEGORÍA 1: ACCESOS, RECEPCIÓN E INGRESOS ---
  {
    id: 1,
    category: 'Accesos y Recepción',
    description: 'Puertas de ingreso principal limpias y en buen estado'
  },
  {
    id: 2,
    category: 'Accesos y Recepción',
    description: 'Los seguros magnéticos estén ajustados'
  },
  {
    id: 3,
    category: 'Accesos y Recepción',
    description: 'Bisagras de puertas aceitadas en todo el piso'
  },
  {
    id: 4,
    category: 'Accesos y Recepción',
    description: 'Lectores de tarjetas funcionando al 100%'
  },
  {
    id: 5,
    category: 'Accesos y Recepción',
    description: 'Biométrico en óptimas condiciones y sistema depurado'
  },
  {
    id: 6,
    category: 'Accesos y Recepción',
    description: 'Pasillos internos del piso se encuentran libres para circulación, limpios y ordenados, sin polvo ni paredes manchadas'
  },
  {
    id: 7,
    category: 'Accesos y Recepción',
    description: 'Counter de recepción en buen estado y ordenado (escritorio, pulido de cerámica, cajoneras y cerrajería)'
  },
  {
    id: 8,
    category: 'Accesos y Recepción',
    description: 'Verificación de que el Rack esté funcionando en óptimas condiciones'
  },
  {
    id: 9,
    category: 'Accesos y Recepción',
    description: 'Copias de llaves correctamente etiquetadas'
  },
  {
    id: 10,
    category: 'Accesos y Recepción',
    description: 'Luces de recepción en buen estado'
  },
  {
    id: 11,
    category: 'Accesos y Recepción',
    description: 'Letreros led de recepción en óptimas condiciones'
  },

  // --- CATEGORÍA 2: ILUMINACIÓN Y CONEXIONES ELÉCTRICAS ---
  {
    id: 12,
    category: 'Iluminación y Electricidad',
    description: 'Cero luces quemadas en salas de reuniones'
  },
  {
    id: 13,
    category: 'Iluminación y Electricidad',
    description: 'Cero luces quemadas en áreas coworking'
  },
  {
    id: 14,
    category: 'Iluminación y Electricidad',
    description: 'Conexiones eléctricas en buen estado en oficinas'
  },
  {
    id: 15,
    category: 'Iluminación y Electricidad',
    description: 'Conexiones eléctricas en buen estado en áreas generales'
  },
  {
    id: 16,
    category: 'Iluminación y Electricidad',
    description: 'Conexiones eléctricas en buen estado en salas de reuniones'
  },

  // --- CATEGORÍA 3: PASILLOS, PAREDES, TUMBADOS Y ESTRUCTURAS ---
  {
    id: 17,
    category: 'Estructuras y Paredes',
    description: 'Paredes de pasillos en buen estado: sin manchas, polvo o golpes'
  },
  {
    id: 18,
    category: 'Estructuras y Paredes',
    description: 'Tumbado en general de pasillos en buenas condiciones'
  },
  {
    id: 19,
    category: 'Estructuras y Paredes',
    description: 'Tumbado en general de áreas coworking en buenas condiciones'
  },
  {
    id: 20,
    category: 'Estructuras y Paredes',
    description: 'Tumbado en general de oficinas en buenas condiciones'
  },
  {
    id: 21,
    category: 'Estructuras y Paredes',
    description: 'Piso en general en buen estado sin manchas ni polvo'
  },
  {
    id: 22,
    category: 'Estructuras y Paredes',
    description: 'Juntas sin polvo ni suciedad'
  },
  {
    id: 23,
    category: 'Estructuras y Paredes',
    description: 'Amenities del piso en buen estado (jardineras verticales, floreros)'
  },
  {
    id: 24,
    category: 'Estructuras y Paredes',
    description: 'Jardineras internas en buen estado'
  },

  // --- CATEGORÍA 4: CLIMATIZACIÓN, REDES Y SERVICIOS TÉCNICOS ---
  {
    id: 25,
    category: 'Sistemas y Climatización',
    description: 'Sistema de climatización funcional al 100%'
  },
  {
    id: 26,
    category: 'Sistemas y Climatización',
    description: 'Sistema de internet funcional al 100%'
  },

  // --- CATEGORÍA 5: SALAS DE REUNIONES, COWORKING Y MOBILIARIO ---
  {
    id: 27,
    category: 'Mobiliario y Salas',
    description: 'Basureros en general de áreas coworking se encuentran limpios y en buen estado'
  },
  {
    id: 28,
    category: 'Mobiliario y Salas',
    description: 'Basureros en general de oficinas se encuentran limpios y en buen estado'
  },
  {
    id: 29,
    category: 'Mobiliario y Salas',
    description: 'Basureros en general de salas de reuniones se encuentran limpios y en buen estado'
  },
  {
    id: 30,
    category: 'Mobiliario y Salas',
    description: 'Basureros en general de salas de cafetería se encuentran limpios y en buen estado'
  },
  {
    id: 31,
    category: 'Mobiliario y Salas',
    description: 'Muebles y alfombras libres de polvo y suciedad'
  },
  {
    id: 32,
    category: 'Mobiliario y Salas',
    description: 'Salas de reuniones en óptimas condiciones'
  },
  {
    id: 33,
    category: 'Mobiliario y Salas',
    description: 'Mobiliario ergonómico en óptimas condiciones en oficinas (ruedas limpias de impurezas, bases)'
  },
  {
    id: 34,
    category: 'Mobiliario y Salas',
    description: 'Mobiliario ergonómico en óptimas condiciones en salas de reuniones (ruedas limpias, bases)'
  },
  {
    id: 35,
    category: 'Mobiliario y Salas',
    description: 'Mobiliario ergonómico en óptimas condiciones en áreas coworking (ruedas limpias, bases)'
  },
  {
    id: 36,
    category: 'Mobiliario y Salas',
    description: 'Salas de reuniones con insumos completos y en buenas condiciones (marcadores, borrador, control)'
  },

  // --- CATEGORÍA 6: SEGURIDAD OCUPACIONAL (SSI/SSO) Y EMERGENCIAS ---
  {
    id: 37,
    category: 'Seguridad y Emergencia',
    description: 'Extintores con recarga vigente, ubicados correctamente y libres de suciedad u obstáculos'
  },
  {
    id: 38,
    category: 'Seguridad y Emergencia',
    description: 'Salidas de emergencia debidamente señalizadas y sin obstáculos para libre circulación'
  },
  {
    id: 39,
    category: 'Seguridad y Emergencia',
    description: 'Correcta ubicación de botiquín, camilla y medicación sin vencimiento'
  },
  {
    id: 40,
    category: 'Seguridad y Emergencia',
    description: 'Planos de evacuación en un lugar visible'
  },
  {
    id: 41,
    category: 'Seguridad y Emergencia',
    description: 'Letreros Led funcionales al 100% en áreas coworking'
  },
  {
    id: 42,
    category: 'Seguridad y Emergencia',
    description: 'Señaléticas de SSI / SSO visible y en óptimas condiciones'
  },
  {
    id: 43,
    category: 'Seguridad y Emergencia',
    description: 'Puertas secundarias, vidrios, ventanales y marcos limpios sin manchas'
  },

  // --- CATEGORÍA 7: CAFETERÍA Y ALIMENTOS ---
  {
    id: 44,
    category: 'Cafetería',
    description: 'Limpieza y orden en cafetería'
  },
  {
    id: 45,
    category: 'Cafetería',
    description: 'Equipos eléctricos de cafetería en óptimas condiciones (cafetera, microondas, refrigeradora, dispensador o purificador de agua)'
  },
  {
    id: 46,
    category: 'Cafetería',
    description: 'Refrigeradora sin moho, ni comida guardada mayor a 1 semana'
  },
  {
    id: 47,
    category: 'Cafetería',
    description: 'Insumos de cafetería abastecidos para la operación (Café, Leche, agua detox, servilletas)'
  },
  {
    id: 48,
    category: 'Cafetería',
    description: 'Orden, limpieza y etiquetado en anaqueles altos y bajos de cafetería, orden de vajilla y menaje'
  },

  // --- CATEGORÍA 8: BAÑOS Y SERVICIOS SANITARIOS ---
  {
    id: 49,
    category: 'Baños y Sanitarios',
    description: 'Baterías sanitarias y urinarios en óptimas condiciones sin goteras, filtraciones ni mal olor'
  },
  {
    id: 50,
    category: 'Baños y Sanitarios',
    description: 'Secador de manos funcional al 100%, libre de polvo y sin manchas'
  },
  {
    id: 51,
    category: 'Baños y Sanitarios',
    description: 'Checklist de desinfección de baños al día'
  },
  {
    id: 52,
    category: 'Baños y Sanitarios',
    description: 'Baño cuenta con ambiental / sistema de aromatización funcional'
  },
  {
    id: 53,
    category: 'Baños y Sanitarios',
    description: 'Basureros de baños limpios sin acumulación de residuos'
  },
  {
    id: 54,
    category: 'Baños y Sanitarios',
    description: 'Tumbados y rejillas de baño libres de polvo y moho'
  },
  {
    id: 55,
    category: 'Baños y Sanitarios',
    description: 'Espejos limpios, sin manchas ni despostillados'
  }
];

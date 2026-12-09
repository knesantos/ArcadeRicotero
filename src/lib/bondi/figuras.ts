/**
 * Los muñecos de "Último bondi a Finisterre", dibujados como texto (`D-94`).
 *
 * Es el método de `D-44`: el pixel lo dibuja el hilo principal **como código**. Cada cuadro es
 * una grilla donde cada caracter nombra una tinta de `tintas.ts`, y el `.` es transparente. No
 * hay PNG: la isla arma cada cuadro en memoria al arrancar, con las tintas que la hoja tenga
 * ese día. Un renglón más corto que la figura se completa con transparente; uno más largo, o
 * un caracter sin tinta, lo acusa `figuras.test.ts`.
 *
 * Todas miran a la derecha, salvo la rata, el perro y la paloma, que nacen caminando a la
 * izquierda. El dibujo las espeja cuando hace falta.
 */

import type { Tinta } from './tintas.ts';

export interface Figura {
  readonly ancho: number;
  readonly alto: number;
  readonly tintas: Readonly<Record<string, Tinta>>;
  readonly cuadros: readonly (readonly string[])[];
}

// ---- El Zumba --------------------------------------------------------------------------

const TINTAS_ZUMBA: Readonly<Record<string, Tinta>> = {
  K: 'tinta',
  H: 'pelo',
  h: 'pelo-luz',
  S: 'piel',
  s: 'piel-sombra',
  J: 'jean',
  j: 'jean-luz',
  d: 'jean-sombra',
  R: 'rojo',
  O: 'muro-3',
  o: 'muro-luz',
  W: 'blanco',
  w: 'gris',
};

const CABEZA = [
  '......KKKKK.....',
  '....KKHHHHHKK...',
  '...KHHHhhhHHHK..',
  '...KHHHHHHHHHK..',
  '...KHHHSSSSSSK..',
  '...KHHSSKSSKSK..',
  '...KHHSSSSSSSK..',
  '...KHHsSSSSSK...',
  '...KHHKsSSSK....',
];

const CABEZA_GOLPE = [
  '......KKKKK.....',
  '....KKHHHHHKK...',
  '...KHHHhhhHHHK..',
  '...KHHHHHHHHHK..',
  '...KHHHSSSSSSK..',
  '...KHHSKKSKKSK..',
  '...KHHSSSSSSSK..',
  '...KHHsSKKKSK...',
  '...KHHKsSSSK....',
];

const TORSO_QUIETO = [
  '...KHKJJRRJK....',
  '...KKJJJRRJJK...',
  '...KJjJJRRJjJK..',
  '...KJKJJRRJKJK..',
  '...KJKdJRRdKJK..',
  '...KSKdJJJdKSK..',
];

const TORSO_BRAZOS = [
  '...KHKJJRRJK....',
  '...KKJJJRRJJK...',
  '..KJJjJJRRJJjK..',
  '.KJJKJJJRRJKJJK.',
  '.KSK.KdJRRdK.KSK',
  '..K..KdJJJdK..K.',
];

const TORSO_ARRIBA = [
  '.KSKHKJJRRJKKSK.',
  '.KJKKJJJRRJJKJK.',
  '.KJJJjJJRRJjJJK.',
  '..KKKJJJRRJJKK..',
  '.....KdJRRdK....',
  '.....KdJJJdK....',
];

const PIERNAS_QUIETO = [
  '.....KOOOOOK....',
  '.....KOOOOOK....',
  '.....KOoKOoK....',
  '.....KOoKOoK....',
  '.....KOOKOOK....',
  '.....KOOKOOK....',
  '.....KOOKOOK....',
  '.....KWWKWWWK...',
  '.....KKKKKKKK...',
];

const PIERNAS_ZANCADA = [
  '.....KOOOOOK....',
  '....KOOOOOOK....',
  '...KOOOKKOOOK...',
  '..KOOOK..KOOOK..',
  '..KOOK....KOOK..',
  '.KWWK......KOOK.',
  '.KWWK......KWWWK',
  '..KK........KKKK',
  '................',
];

const PIERNAS_PASO = [
  '.....KOOOOOK....',
  '.....KOOOOOK....',
  '.....KOOOOOK....',
  '......KOOOKK....',
  '......KOOKOOK...',
  '......KOOKKWWK..',
  '......KOOK.KK...',
  '.....KWWWK......',
  '.....KKKKK......',
];

const PIERNAS_ZANCADA_2 = [
  '.....KOOOOOK....',
  '....KOOOOOOK....',
  '...KOOOKKOOOK...',
  '..KOOK...KOOOK..',
  '.KWWK.....KOOK..',
  '.KWK......KOOK..',
  '..K.......KWWWK.',
  '..........KKKKK.',
  '................',
];

const PIERNAS_SALTO = [
  '.....KOOOOOK....',
  '....KOOOOOOOK...',
  '...KOOOKKOOOOK..',
  '...KOOK..KKOOK..',
  '..KWWK....KWWK..',
  '..KWWK....KWWWK.',
  '...KK......KKK..',
  '................',
  '................',
];

const PIERNAS_CAE = [
  '.....KOOOOOK....',
  '.....KOOOOOK....',
  '.....KOoKOoK....',
  '....KOOK.KOOK...',
  '....KOOK.KOOK...',
  '...KWWK...KWWK..',
  '...KWWK...KWWWK.',
  '....KK.....KKK..',
  '................',
];

const COLGADO_1 = [
  '................',
  '..........KK.KK.',
  '.........KSK.KSK',
  '.......KKKJKKJK.',
  '.....KKHHHKJJK..',
  '....KHHHhhHKJK..',
  '....KHHHHHHHK...',
  '....KHHSSSSSK...',
  '....KHSSKSSKK...',
  '....KHSSSSSSK...',
  '....KHHsSSSK....',
  '...KKHKJRRJK....',
  '..KJJKJJRRJK....',
  '.KJJJJJJRRJK....',
  '.KdJJJJJJJK.....',
  '.KOOOOOOKK......',
  'KOOOKOOOK.......',
  'KOOKKOOK........',
  'KWWKKOOK........',
  'KWWKKWWK........',
  '.KK.KWWK........',
  '.....KK.........',
  '................',
  '................',
];

const COLGADO_2 = [
  '................',
  '..........KK.KK.',
  '.........KSK.KSK',
  '.......KKKJKKJK.',
  '.....KKHHHKJJK..',
  '....KHHHhhHKJK..',
  '....KHHHHHHHK...',
  '....KHHSSSSSK...',
  '....KHSSKSSKK...',
  '....KHSSSSSSK...',
  '....KHHsSSSK....',
  '...KKHKJRRJK....',
  '..KJJKJJRRJK....',
  '.KJJJJJJRRJK....',
  'KdJJJJJJJJK.....',
  'KOOOOOOOKK......',
  'KOOKKOOOOK......',
  'KWWK.KOOOK......',
  'KWWK.KOOK.......',
  '.KK.KWWWK.......',
  '....KWWK........',
  '.....KK.........',
  '................',
  '................',
];

/** El orden de los cuadros del Zumba. */
export const CUADRO_ZUMBA = {
  quieto: 0,
  corre: [1, 2, 3, 2],
  salta: 4,
  cae: 5,
  golpe: 6,
  colgado: [7, 8],
  festeja: 9,
} as const;

export const ZUMBA: Figura = {
  ancho: 16,
  alto: 24,
  tintas: TINTAS_ZUMBA,
  cuadros: [
    [...CABEZA, ...TORSO_QUIETO, ...PIERNAS_QUIETO],
    [...CABEZA, ...TORSO_BRAZOS, ...PIERNAS_ZANCADA],
    [...CABEZA, ...TORSO_QUIETO, ...PIERNAS_PASO],
    [...CABEZA, ...TORSO_BRAZOS, ...PIERNAS_ZANCADA_2],
    [...CABEZA, ...TORSO_ARRIBA, ...PIERNAS_SALTO],
    [...CABEZA, ...TORSO_BRAZOS, ...PIERNAS_CAE],
    [...CABEZA_GOLPE, ...TORSO_ARRIBA, ...PIERNAS_CAE],
    COLGADO_1,
    COLGADO_2,
    [...CABEZA, ...TORSO_ARRIBA, ...PIERNAS_QUIETO],
  ],
};

// ---- Los bichos de la vereda -----------------------------------------------------------

export const RATA: Figura = {
  ancho: 14,
  alto: 8,
  tintas: { K: 'tinta', G: 'rata', g: 'rata-luz', P: 'rosa', E: 'blanco' },
  cuadros: [
    [
      '..............',
      '...KKK........',
      '..KGGGKKKK....',
      '.KGEGGGGGGKK..',
      'KPGGGgGGGGGGK.',
      '.KKGGGGGGGGGKP',
      '...KGKKKKGKK.P',
      '...KK....KK.PP',
    ],
    [
      '..............',
      '...KKK........',
      '..KGGGKKKK....',
      '.KGEGGGGGGKK..',
      'KPGGGgGGGGGGKP',
      '.KKGGGGGGGGGKP',
      '..KGKK..KKGK.P',
      '..KK......KK..',
    ],
  ],
};

const PERRO_ARRIBA = [
  '....................',
  '..KK................',
  '.KDDK.KK............',
  '.KDDDKDDK.........KK',
  'KDEDDDDDK........KDK',
  'KNDDDDDDKKKKKKKKKDK.',
  'KTDDDDDDDDDDDDDDDDK.',
  '.KKDDDDDDDDDDDDDDDK.',
  '...KDDDDDDDDDDDDDdK.',
];

export const PERRO: Figura = {
  ancho: 20,
  alto: 14,
  tintas: { K: 'tinta', D: 'perro', d: 'perro-sombra', E: 'blanco', N: 'tinta', T: 'rosa' },
  cuadros: [
    [...PERRO_ARRIBA, '...KDDdKKKKKKKDDdK..', '...KDdK......KDdK...', '...KDdK......KDdK...', '...KDdK......KDdK...', '...KKKK......KKKK...'],
    [...PERRO_ARRIBA, '...KDDdKKKKKKKDDdK..', '..KDdKDK....KDdKDK..', '.KDdK.KDK..KDdK.KDK.', '.KDK...KDK.KDK...KDK', '.KK.....KK.KK.....KK'],
    // Sentado: le rebotaron en el lomo y se queda un rato mirando.
    [
      '....................',
      '....................',
      '..KK................',
      '.KDDK.KK............',
      '.KDDDKDDK...........',
      'KDEDDDDDK...........',
      'KNDDDDDDKKKK........',
      'KTDDDDDDDDDDKK......',
      '.KKDDDDDDDDDDDK.....',
      '...KDDDDDDDDDDDK....',
      '...KDDdDDDDDDDDK....',
      '...KDdKDDDDDDDDKKK..',
      '...KDdKDDDDDDDDDDDK.',
      '...KKKKKKKKKKKKKKK..',
    ],
  ],
};

export const PALOMA: Figura = {
  ancho: 14,
  alto: 10,
  tintas: { K: 'tinta', G: 'paloma', g: 'paloma-sombra', E: 'blanco', B: 'sodio', V: 'violeta-luz' },
  cuadros: [
    [
      '......KK......',
      '.....KGGK.KK..',
      '..KK.KGGGKGGK.',
      '.KGGKKGGGGGGK.',
      'BKEGGGGGGGGK..',
      '.KGVGGGGGGGGKK',
      '..KGGGGGGGGGGK',
      '...KKGGGGgKKK.',
      '.....KKKKK....',
      '..............',
    ],
    [
      '..............',
      '..............',
      '..KK..........',
      '.KGGKKKKKK....',
      'BKEGGGGGGGKK..',
      '.KGVGGGGGGGGKK',
      '..KGGGgggGGGGK',
      '...KGGGgggKKK.',
      '....KGGgK.....',
      '.....KKK......',
    ],
  ],
};

export const MACETA: Figura = {
  ancho: 10,
  alto: 10,
  tintas: { K: 'tinta', T: 'ladrillo-luz', t: 'ladrillo', L: 'hoja-luz', l: 'hoja', F: 'rojo-luz' },
  cuadros: [
    ['...lL.F...', '..LlLLlF..', '.lLLlLLl..', '..lLLlL...', 'KKKKKKKKKK', 'KTTTTTTTtK', '.KTTTTTtK.', '.KTTTTTtK.', '..KTTTtK..', '..KKKKKK..'],
  ],
};

export const VIDRIOS: Figura = {
  ancho: 14,
  alto: 6,
  tintas: { K: 'tinta', B: 'botella', b: 'botella-luz', W: 'blanco' },
  cuadros: [['....b.........', '...KbK...W.K..', '.K.KBK..KbK.b.', 'KbKKBbK.KBKKBK', 'KBbKBBKKBBbKBK', 'KKKKKKKKKKKKKK']],
};

// ---- Lo que se junta -------------------------------------------------------------------

export const BIRRA: Figura = {
  ancho: 8,
  alto: 12,
  tintas: { K: 'tinta', B: 'botella', b: 'botella-luz', E: 'espuma', A: 'ambar-luz' },
  cuadros: [
    ['...KK...', '..KAAK..', '..KbBK..', '..KbBK..', '.KbBBBK.', '.KbBBBK.', '.KEEEEK.', '.KEAAEK.', '.KEEEEK.', '.KbBBBK.', '.KbBBBK.', '..KKKK..'],
  ],
};

export const FASO: Figura = {
  ancho: 12,
  alto: 8,
  tintas: { K: 'tinta', W: 'blanco', w: 'gris', F: 'fuego', f: 'fuego-luz', H: 'humo' },
  cuadros: [
    ['..........H.', '.........H..', '..........H.', '....KKKKKK.H', '.KKKWWWWWKK.', 'KwWWWWWWWFfK', '.KKKWWWWWKK.', '....KKKKKK..'],
    ['.........H..', '..........H.', '.........H..', '....KKKKKKH.', '.KKKWWWWWKK.', 'KwWWWWWWWfFK', '.KKKWWWWWKK.', '....KKKKKK..'],
  ],
};

export const GUALICHO: Figura = {
  ancho: 10,
  alto: 12,
  tintas: { K: 'tinta', V: 'violeta', v: 'violeta-luz', A: 'amarillo', R: 'rojo' },
  cuadros: [
    [
      '....R.....',
      '...KAK....',
      '..KAAAK...',
      '...KAK.R..',
      '..KVVVKK..',
      '.KVvVVVVK.',
      'KVvVVVVVVK',
      'KVVVVVVVVK',
      'KVVVVAVVVK',
      'KVVVVVVVK.',
      '.KVVVVVK..',
      '..KKKKK...',
    ],
  ],
};

/** Dos palos: del 1 al 3 son corazones, el 4 y el 5 son picas. Tres y dos: un full. */
export const NAIPE: Figura = {
  ancho: 10,
  alto: 13,
  tintas: { K: 'tinta', W: 'blanco', R: 'rojo', N: 'tinta' },
  cuadros: [
    [
      '.KKKKKKKK.',
      'KWWWWWWWWK',
      'KWRWWWWWWK',
      'KWWWWWWWWK',
      'KWWRRWRRWK',
      'KWWRRRRRWK',
      'KWWRRRRRWK',
      'KWWWRRRWWK',
      'KWWWWRWWWK',
      'KWWWWWWWWK',
      'KWWWWWWRWK',
      'KWWWWWWWWK',
      '.KKKKKKKK.',
    ],
    [
      '.KKKKKKKK.',
      'KWWWWWWWWK',
      'KWNWWWWWWK',
      'KWWWWNWWWK',
      'KWWWNNNWWK',
      'KWWNNNNNWK',
      'KWWNNNNNWK',
      'KWWWWNWWWK',
      'KWWWNNNWWK',
      'KWWWWWWWWK',
      'KWWWWWWNWK',
      'KWWWWWWWWK',
      '.KKKKKKKK.',
    ],
  ],
};

// ---- El amor, el linyera y el fuego ----------------------------------------------------

export const CORAZON: Figura = {
  ancho: 14,
  alto: 12,
  tintas: { K: 'tinta', R: 'rosa', r: 'rosa-luz', D: 'rojo' },
  cuadros: [
    [
      '..KKK....KKK..',
      '.KRRRK..KRRRK.',
      'KRrrRRKKRRRRRK',
      'KRrRRRRRRRRRRK',
      'KRRRRRRRRRRRRK',
      'KRRRRRRRRRRRDK',
      '.KRRRRRRRRRDK.',
      '..KRRRRRRRDK..',
      '...KRRRRRDK...',
      '....KRRRDK....',
      '.....KRDK.....',
      '......KK......',
    ],
  ],
};

export const LINYERA: Figura = {
  ancho: 28,
  alto: 22,
  tintas: {
    K: 'tinta',
    Z: 'frazada',
    z: 'madera',
    S: 'piel',
    s: 'piel-sombra',
    G: 'rojo',
    g: 'rojo-sombra',
    B: 'gris',
    T: 'persiana',
    t: 'persiana-sombra',
    b: 'botella-luz',
    W: 'gris',
  },
  cuadros: [
    [
      '............................',
      '....................KKKK....',
      '...................KGGGGK...',
      '..................KGGGGGGK..',
      '..................KgGGGGgK..',
      '..................KSSKSSKK..',
      '..................KSSSSSsK..',
      'KKKKKKKKKK........KBBBBBBK..',
      'KTTTTTTTtK.......KKBBBBBKK..',
      'KttttttttK......KZZKBBBKZZK.',
      'KTTTTTTTtK.....KZZZZKKKZZZZK',
      'KTTTTTTTtK....KZZZZZZZZZZZZK',
      'KttttttttK....KZZZZZZZZZZZzK',
      'KTTTTTTTtK...KZZZZZSSZZZZZzK',
      'KTTTTTTTtK...KZZZZKbbKZZZZzK',
      'KTTTTTTTtK...KZZZZKbbKZZZzzK',
      'KttttttttK...KZZZZZKKZZZZzzK',
      'KTTTTTTTtK..KZZZZZZZZZZZZzzK',
      'KTTTTTTTtK.KZZZZZZZZZZZZzzzK',
      'KTTTTTTTtK.KZZZZZZZZZZZZzzK.',
      'KKKKKKKKKK.KWWKKKKKKKKKWWK..',
      '...........KKKK.......KKKK..',
    ],
    // Con el fueguito prendido levanta la birra: ahí vuelve el Zumba.
    [
      '............................',
      '....................KKKK....',
      '...................KGGGGK...',
      '..................KGGGGGGK..',
      '..................KgGGGGgK..',
      '..............KK..KSSKSSKK..',
      '.............KbbK.KSSSSSsK..',
      'KKKKKKKKKK...KbbK.KBBBBBBK..',
      'KTTTTTTTtK...KSSK.KKBBBBKK..',
      'KttttttttK...KZZK.KZKBBKZZK.',
      'KTTTTTTTtK...KZZKKZZZKKZZZZK',
      'KTTTTTTTtK...KZZZZZZZZZZZZZK',
      'KttttttttK....KZZZZZZZZZZZzK',
      'KTTTTTTTtK....KZZZZZZZZZZZzK',
      'KTTTTTTTtK...KZZZZZZZZZZZZzK',
      'KTTTTTTTtK...KZZZZZZZZZZZzzK',
      'KttttttttK...KZZZZZZZZZZZzzK',
      'KTTTTTTTtK..KZZZZZZZZZZZZzzK',
      'KTTTTTTTtK.KZZZZZZZZZZZZzzzK',
      'KTTTTTTTtK.KZZZZZZZZZZZZzzK.',
      'KKKKKKKKKK.KWWKKKKKKKKKWWK..',
      '...........KKKK.......KKKK..',
    ],
  ],
};

export const FUEGO: Figura = {
  ancho: 10,
  alto: 8,
  tintas: { F: 'fuego', f: 'fuego-luz', R: 'rojo' },
  cuadros: [
    ['....f.....', '...fFf....', '..fFFf.f..', '..FfFFf...', '.fFFFfFR..', '.FFfFFFf..', 'RFFFfFFFR.', '.RFFFFFR..'],
    ['.....f....', '..f.fF....', '..FffFf...', '.fFFfFFf..', '.FFfFFfF..', 'RFFFFfFFR.', '.FFfFFFF..', '.RFFFFFR..'],
    // Las brasas: el fueguito antes de que el Zumba pase.
    ['..........', '..........', '..........', '..........', '....f.....', '...fFf....', '..RFfFR...', '.RRFFFRR..'],
  ],
};

// ---- La letra de los carteles ----------------------------------------------------------

/**
 * Una letra de 3 × 5 para los carteles de adentro del tubo. Es dibujo, no tipografía: adentro
 * del área no entra ninguna fuente (`D-41`). Cada glifo son cinco renglones de tres bits.
 */
export const LETRA: Readonly<Record<string, readonly number[]>> = {
  A: [2, 5, 7, 5, 5],
  B: [6, 5, 6, 5, 6],
  C: [3, 4, 4, 4, 3],
  D: [6, 5, 5, 5, 6],
  E: [7, 4, 6, 4, 7],
  F: [7, 4, 6, 4, 4],
  G: [3, 4, 5, 5, 3],
  H: [5, 5, 7, 5, 5],
  I: [7, 2, 2, 2, 7],
  J: [1, 1, 1, 5, 2],
  K: [5, 5, 6, 5, 5],
  L: [4, 4, 4, 4, 7],
  M: [5, 7, 7, 5, 5],
  N: [6, 5, 5, 5, 5],
  O: [2, 5, 5, 5, 2],
  P: [6, 5, 6, 4, 4],
  Q: [2, 5, 5, 6, 3],
  R: [6, 5, 6, 5, 5],
  S: [3, 4, 2, 1, 6],
  T: [7, 2, 2, 2, 2],
  U: [5, 5, 5, 5, 7],
  V: [5, 5, 5, 5, 2],
  W: [5, 5, 7, 7, 5],
  X: [5, 5, 2, 5, 5],
  Y: [5, 5, 2, 2, 2],
  Z: [7, 1, 2, 4, 7],
  '0': [7, 5, 5, 5, 7],
  '1': [2, 6, 2, 2, 7],
  '2': [6, 1, 2, 4, 7],
  '3': [6, 1, 2, 1, 6],
  '4': [5, 5, 7, 1, 1],
  '5': [7, 4, 6, 1, 6],
  '6': [3, 4, 7, 5, 7],
  '7': [7, 1, 2, 2, 2],
  '8': [7, 5, 7, 5, 7],
  '9': [7, 5, 7, 1, 6],
  '+': [0, 2, 7, 2, 0],
  '-': [0, 0, 7, 0, 0],
  '!': [2, 2, 2, 0, 2],
};

/** Las vocales con tilde: la misma letra con un punto arriba. `D-17` no negocia la tilde. */
export const CON_TILDE: Readonly<Record<string, string>> = { Á: 'A', É: 'E', Í: 'I', Ó: 'O', Ú: 'U' };

/** El ancho en píxeles de un texto escrito con `LETRA`: tres por letra y uno de aire. */
export function anchoDeTexto(texto: string): number {
  return texto.length * 4 - 1;
}

// ---- La gente de las cinemáticas (`T-540`) ---------------------------------------------

/** La del beso nuevo, de frente: parada y dando un paso. Viste de celeste, lo contrario del rosa del amor. */
export const NUEVA: Figura = {
  ancho: 16,
  alto: 24,
  tintas: { K: 'tinta', A: 'ambar', a: 'ambar-luz', S: 'piel', s: 'piel-sombra', C: 'celeste', c: 'jean-luz', W: 'blanco', V: 'violeta' },
  cuadros: [
    [
      '......KKKKK.....',
      '....KKAAAAAKK...',
      '...KAAAaaaAAAK..',
      '...KAAAAAAAAAK..',
      '...KAASSSSSAAK..',
      '...KASSKSSKSAK..',
      '...KASSSSSSSAK..',
      '...KAAsSSSSAAK..',
      '...KAAKsSSKAAK..',
      '...KAKCCWWCKAK..',
      '...KKCCCWWCCKK..',
      '...KCcCCWWCcCK..',
      '...KCKCCWWCKCK..',
      '...KCKCCCCCKCK..',
      '...KSKVVVVVKSK..',
      '....KVVVVVVVK...',
      '....KVVVVVVVK...',
      '.....KSSKSSK....',
      '.....KSSKSSK....',
      '.....KSSKSSK....',
      '.....KSsKSsK....',
      '.....KSSKSSK....',
      '.....KWWKWWK....',
      '.....KKKKKKK....',
    ],
    [
      '......KKKKK.....',
      '....KKAAAAAKK...',
      '...KAAAaaaAAAK..',
      '...KAAAAAAAAAK..',
      '...KAASSSSSAAK..',
      '...KASSKSSKSAK..',
      '...KASSSSSSSAK..',
      '...KAAsSSSSAAK..',
      '...KAAKsSSKAAK..',
      '...KAKCCWWCKAK..',
      '...KKCCCWWCCKK..',
      '...KCcCCWWCcCK..',
      '...KCKCCWWCKCK..',
      '...KCKCCCCCKCK..',
      '...KSKVVVVVKSK..',
      '....KVVVVVVVK...',
      '....KVVVVVVVK...',
      '.....KSSKSSK....',
      '....KSSK.KSSK...',
      '....KSSK.KSSK...',
      '...KSsK...KSsK..',
      '...KSSK...KSSK..',
      '...KWWK...KWWK..',
      '...KKKK...KKKK..',
    ],
  ],
};

/** El Zumba sentado, visto de atrás: mirando la tele o mirando el mar. */
export const ESPALDA_ZUMBA: Figura = {
  ancho: 14,
  alto: 16,
  tintas: { K: 'tinta', H: 'pelo', h: 'pelo-luz', S: 'piel', J: 'jean', j: 'jean-luz', d: 'jean-sombra' },
  cuadros: [
    [
      '....KKKKKK....',
      '...KHHHHHHK...',
      '..KHHhhhHHHK..',
      '..KHHHHHHHHK..',
      '..KHHHHHHHHK..',
      '..KHHHHHHHHK..',
      '...KHHHHHHK...',
      '....KSSSSK....',
      '..KKKJJJJKKK..',
      '.KJJJJJJJJJJK.',
      'KJJjJJJJJJjJJK',
      'KJJjJJJJJJjJJK',
      'KJJjJJddJJjJJK',
      'KJJjJJddJJjJJK',
      'KJJjJJJJJJjJJK',
      'KJJjJJJJJJjJJK',
    ],
  ],
};

/** Ella, la del amor del que raja, de atrás: el pelo largo y el rosa del corazón que lo corre. */
export const ESPALDA_ROSA: Figura = {
  ancho: 14,
  alto: 16,
  tintas: { K: 'tinta', N: 'noche-3', n: 'noche-4', R: 'rosa', r: 'rosa-luz' },
  cuadros: [
    [
      '....KKKKKK....',
      '...KNNNNNNK...',
      '..KNNnnnNNNK..',
      '..KNNNNNNNNK..',
      '..KNNNNNNNNK..',
      '..KNNNNNNNNK..',
      '..KNNNNNNNNK..',
      '..KNNNNNNNNK..',
      '.KKNNNNNNNNKK.',
      'KRRNNNNNNNNRRK',
      'KRRKNNNNNNKRRK',
      'KRRRKNNNNKRRRK',
      'KRRRRKKKKRRRRK',
      'KRRRRRRRRRRRRK',
      'KRRrRRRRRRrRRK',
      'KRRrRRRRRRrRRK',
    ],
  ],
};

/** La del beso nuevo, de atrás: derecha, y con la cabeza apoyada en el hombro de él. */
export const ESPALDA_NUEVA: Figura = {
  ancho: 14,
  alto: 16,
  tintas: { K: 'tinta', A: 'ambar', a: 'ambar-luz', S: 'piel', C: 'celeste', c: 'jean-luz' },
  cuadros: [
    [
      '....KKKKKK....',
      '...KAAAAAAK...',
      '..KAAaaaAAAK..',
      '..KAAAAAAAAK..',
      '..KAAAAAAAAK..',
      '..KAAAAAAAAK..',
      '..KAAAAAAAAK..',
      '...KKSSSSKK...',
      '..KKKCCCCKKK..',
      '.KCCCCCCCCCCK.',
      'KCCcCCCCCCcCCK',
      'KCCcCCCCCCcCCK',
      'KCCcCCCCCCcCCK',
      'KCCcCCCCCCcCCK',
      'KCCcCCCCCCcCCK',
      'KCCcCCCCCCcCCK',
    ],
    [
      '..KKKKKK......',
      '.KAAAAAAK.....',
      'KAAaaaAAAK....',
      'KAAAAAAAAK....',
      'KAAAAAAAAK....',
      'KAAAAAAAAK....',
      'KAAAAAAAAK....',
      '.KKSSSSKK.....',
      '..KKKCCCCKKK..',
      '.KCCCCCCCCCCK.',
      'KCCcCCCCCCcCCK',
      'KCCcCCCCCCcCCK',
      'KCCcCCCCCCcCCK',
      'KCCcCCCCCCcCCK',
      'KCCcCCCCCCcCCK',
      'KCCcCCCCCCcCCK',
    ],
  ],
};

/** La mano abierta. Se pinta agrandada: es el único primer plano del juego. */
export const MANO: Figura = {
  ancho: 24,
  alto: 16,
  tintas: { K: 'tinta', S: 'piel', s: 'piel-sombra', J: 'jean' },
  cuadros: [
    [
      '......KK.KK.KK.KK.......',
      '.....KSSKSSKSSKSSK......',
      '.....KSSKSSKSSKSSK......',
      '.....KSSKSSKSSKSSK......',
      '.....KSSKSSKSSKSSK.KK...',
      '.....KSSKSSKSSKSSKKSSK..',
      '.....KSSSSSSSSSSSKSSSK..',
      '.....KSSSSSSSSSSSSSSK...',
      '.....KSSSSSSSSSSSSSK....',
      '.....KSsSSSSSSSSSSK.....',
      '.....KSSsSSSSSSSSK......',
      '......KSSssSSSSSK.......',
      '......KSSSSSSSSSK.......',
      '.......KSSSSSSSK........',
      '.......KJJJJJJJK........',
      '.......KJJJJJJJK........',
    ],
  ],
};

/** Todas las figuras, para el test y para la hoja de muestra. */
export const FIGURAS: Readonly<Record<string, Figura>> = {
  zumba: ZUMBA,
  rata: RATA,
  perro: PERRO,
  paloma: PALOMA,
  maceta: MACETA,
  vidrios: VIDRIOS,
  birra: BIRRA,
  faso: FASO,
  gualicho: GUALICHO,
  naipe: NAIPE,
  corazon: CORAZON,
  linyera: LINYERA,
  fuego: FUEGO,
  nueva: NUEVA,
  espaldaZumba: ESPALDA_ZUMBA,
  espaldaRosa: ESPALDA_ROSA,
  espaldaNueva: ESPALDA_NUEVA,
  mano: MANO,
};

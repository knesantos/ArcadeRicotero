/**
 * Los muñecos de "Alien Duce invaders" (`D-96`, `UX-41` §4), dibujados como texto.
 *
 * Es el método de `D-44` y de `D-94`: el pixel lo dibuja el hilo principal **como código**.
 * Cada cuadro es una grilla donde cada caracter nombra una tinta de `bondi/tintas.ts` y el
 * `.` es transparente. Este juego **no suma tintas**: viste el mismo disco que el plataformas
 * del bondi y usa sus `--bn-*` (`UX-41` §5), así que no hay un hex nuevo ni un paso nuevo por
 * el lienzo.
 *
 * Las medidas las fija `UX-41` §4: celda de 16 × 16, figura de 14 × 12 (entre 12 × 12 y
 * 14 × 14), contorno de 1 px en `tinta`, dos cuadros de marcha por especie. Los 17 bichos son
 * los del bestiario que salen de temas de *Último bondi* (`D-96` punto 1); el dibujo del
 * bestiario es la referencia y acá se redibujan por silueta, que es lo que se lee a ese tamaño.
 *
 * La explosión no se dibuja a mano: `estallido()` la saca de la silueta de cada bicho (llena de
 * un tono claro, más cuatro rayitas), que es lo que pide `UX-41` §4 para marcar un impacto sin
 * depender del color.
 */

import type { Figura } from '../bondi/figuras.ts';
import type { Tinta } from '../bondi/tintas.ts';

export type { Figura };

/** Una sola leyenda para todo el juego: la misma letra es la misma tinta en cada muñeco. */
export const LEYENDA: Readonly<Record<string, Tinta>> = {
  K: 'tinta',
  W: 'blanco',
  w: 'gris',
  g: 'gris-sombra',
  C: 'chapa',
  c: 'chapa-luz',
  d: 'chapa-sombra',
  Y: 'amarillo',
  y: 'amarillo-sombra',
  R: 'rojo',
  r: 'rojo-sombra',
  L: 'rojo-luz',
  I: 'interior',
  S: 'piel',
  s: 'piel-sombra',
  H: 'pelo',
  h: 'pelo-luz',
  J: 'jean',
  j: 'jean-luz',
  B: 'celeste',
  V: 'violeta',
  v: 'violeta-luz',
  G: 'hoja',
  E: 'hoja-luz',
  O: 'botella',
  o: 'botella-luz',
  P: 'rosa',
  p: 'rosa-luz',
  M: 'madera',
  m: 'madera-luz',
  N: 'perro',
  n: 'perro-sombra',
  A: 'ambar',
  a: 'ambar-luz',
  F: 'fuego',
  f: 'fuego-luz',
  U: 'humo',
  Q: 'cal',
  X: 'rata',
  x: 'rata-luz',
};

export const ANCHO_BICHO = 14;
export const ALTO_BICHO = 12;

function bicho(a: readonly string[], b: readonly string[]): Figura {
  return { ancho: ANCHO_BICHO, alto: ALTO_BICHO, tintas: LEYENDA, cuadros: [a, b] };
}

// ---- La nave: el casco remachado de la tapa, con el ojo de buey ------------------------

export const NAVE: Figura = {
  ancho: 16,
  alto: 12,
  tintas: LEYENDA,
  cuadros: [
    [
      '.......KK.......',
      '......KcdK......',
      '.....KKCdKK.....',
      '...KKcCCCCdKK...',
      '..KcCCKKKKCCdK..',
      '.KcCCKIIIdKCCdK.',
      '.KcCKIWIIIdKCdK.',
      'KcCCKIIIIIdKCCdK',
      'KRRRRKIIIdKRRRRK',
      'KCdCdCKKKKCdCdCK',
      '.KKKfKdCCdKfKKK.',
      '....FK.KK.KF....',
    ],
    [
      '.......KK.......',
      '......KcdK......',
      '.....KKCdKK.....',
      '...KKcCCCCdKK...',
      '..KcCCKKKKCCdK..',
      '.KcCCKIIIdKCCdK.',
      '.KcCKIWIIIdKCdK.',
      'KcCCKIIIIIdKCCdK',
      'KRRRRKIIIdKRRRRK',
      'KCdCdCKKKKCdCdCK',
      '.KKKFKdCCdKFKKK.',
      '...ffK.KK.Kff...',
    ],
  ],
};

// ---- Oleada 1: «Alien Duce» --------------------------------------------------------------

export const ALIEN_DUCE = bicho(
  [
    '..YY......YY..',
    '...E......E...',
    '....E....E....',
    '...KKKKKKKK...',
    '..KEEEEEEEEK..',
    '..KKKKEEKKKK..',
    '..KEKKEEKKEK..',
    '...KEEKKEEK...',
    '..KVVKKKKVVK..',
    '.KVVYVVVVYVVK.',
    '.KVKVVVVVVKVK.',
    '.KK.KK..KK.KK.',
  ],
  [
    '.YY........YY.',
    '..E........E..',
    '...E......E...',
    '...KKKKKKKK...',
    '..KEEEEEEEEK..',
    '..KKKKEEKKKK..',
    '..KEKKEEKKEK..',
    '...KEKKKKEK...',
    '..KVVKKKKVVK..',
    'KVVVYVVVVYVVVK',
    'KK.KVVVVVVK.KK',
    '...KK....KK...',
  ],
);

export const PORCO_REX = bicho(
  [
    '...KK.KK.KK...',
    '...KCCCCCCK...',
    '...KCdCCdCK...',
    '.KPKPPPPPPKPK.',
    '.KKPPPPPPPPKK.',
    '..KKKKPPKKKK..',
    '..KPKKPPKKPK..',
    '..KPKppppKPK..',
    '..KPKrpprKPK..',
    '...KPKKKKPK...',
    '..KPPK..KPPK..',
    '..KKK....KKK..',
  ],
  [
    '...KK.KK.KK...',
    '...KCCCCCCK...',
    '...KCdCCdCK...',
    '.KPKPPPPPPKPK.',
    '.KKPPPPPPPPKK.',
    '..KKKKPPKKKK..',
    '..KPKKPPKKPK..',
    '..KPKppppKPK..',
    '..KPKrpprKPK..',
    '...KPKKKKPK...',
    '.KPPK....KPPK.',
    '.KKK......KKK.',
  ],
);

export const GAVILAN = bicho(
  [
    'KK..........KK',
    'KMK........KMK',
    'KMMK..KK..KMMK',
    '.KMmK.KYK.KmMK',
    '.KMmMKMMKKMmMK',
    '..KMmMMMMMMmK.',
    '...KMMMMMMMK..',
    '....KMWWMK....',
    '....KMWWMK....',
    '.....KMMK.....',
    '....KMKKMK....',
    '....KK..KK....',
  ],
  [
    '..............',
    '......KK......',
    '......KYK.....',
    '.....KMMK.....',
    '..KKKMMMMKKK..',
    '.KMmMMMMMMmMK.',
    'KMmMMMWWMMMmMK',
    'KMmK.KWWK.KmMK',
    'KMK..KMMK..KMK',
    'KK...KMMK...KK',
    '....KMKKMK....',
    '....KK..KK....',
  ],
);

// ---- Oleada 2: «Estás frito angelito» --------------------------------------------------

export const ANGELITO_FRITO = bicho(
  [
    '...YYYYY......',
    '..Y.....Y.....',
    '...YYYYYKK....',
    'K...KHKHKHK..K',
    'QK.KSSSSSSK.KQ',
    'QQKKSKSSKSKKQQ',
    'KQQKSSKKSSKQQK',
    '.KQKKSSSSKKQK.',
    '..KUKWWWWKUK..',
    '...KWWWWWWK...',
    '...KWWWWWWK...',
    '....KK..KK....',
  ],
  [
    '....YYYYY.....',
    '...Y.....Y....',
    '....YYYYYK....',
    '....KHKHKHK...',
    '.K.KSSSSSSK.K.',
    'KQKKSKSSKSKKQK',
    'QQQKSSKKSSKQQQ',
    'QQKKKSSSSKKKQQ',
    'KK.KKWWWWKK.KK',
    '...KWWWWWWK...',
    '..UKWWWWWWKU..',
    '....KK..KK....',
  ],
);

export const BUITRE = bicho(
  [
    '.....KKKK.....',
    '....KSSSSK....',
    '....KSKSSK....',
    '....KSSYYYK...',
    '.....KSSK.....',
    '..KKKWWWWKKK..',
    '.KXXXKWWKXXXK.',
    'KXxXXXKKXXXxXK',
    'KXxXXXXXXXXxXK',
    '.KXXXXXXXXXXK.',
    '..KKXXXXXXKK..',
    '....KY..YK....',
  ],
  [
    '.....KKKK.....',
    '....KSSSSK....',
    '....KSKSSK....',
    '...KYYYSSK....',
    '.....KSSK.....',
    '..KKKWWWWKKK..',
    '.KXXXKWWKXXXK.',
    'KXxXXXKKXXXxXK',
    'KXxXXXXXXXXxXK',
    '.KXXXXXXXXXXK.',
    '..KKXXXXXXKK..',
    '...KY....YK...',
  ],
);

export const CAMELLO = bicho(
  [
    '.KKK..........',
    'KNNNK..KKK....',
    'KNKNK.KNNNK...',
    '.KNNK.KNNNNK..',
    '..KNKKNNNNNNK.',
    '..KNNNNNNNNNK.',
    '..KNnRNNNNNNKK',
    '..KNnRnNNNNNKn',
    '...KNNNNNNNK.K',
    '...KNK.KNK.KK.',
    '...KNK..KNK...',
    '...KK...KK....',
  ],
  [
    '.KKK..........',
    'KNNNK..KKK....',
    'KNKNK.KNNNK...',
    '.KNNK.KNNNNK..',
    '..KNKKNNNNNNK.',
    '..KNNNNNNNNNK.',
    '..KNnRNNNNNNKK',
    '..KNnRnNNNNNK.',
    '...KNNNNNNNK.K',
    '..KNK..KNK..Kn',
    '..KNK...KNK...',
    '..KK.....KK...',
  ],
);

// ---- Oleada 3: «El árbol del gran bonete» ----------------------------------------------

export const SENOR_DE_LOS_CIELOS = bicho(
  [
    '..YYYYYY...KK.',
    '.Y......Y.KcK.',
    '..YYYYYY.KcK..',
    '...KHHHHKcK...',
    '...KSSSSKK....',
    '...KSKKSKS....',
    '...KSSSSKSK...',
    '..KQWWWWQK....',
    '.KQWWWWWWQK...',
    '.KWWWWWWWWK...',
    'KQWWWWWWWWQK..',
    'KKKKKKKKKKKK..',
  ],
  [
    '..YYYYYY......',
    '.Y......Y.....',
    '..YYYYYY......',
    '...KHHHHK.....',
    '...KSSSSK..KK.',
    '...KSKKSK.KcK.',
    '...KSSSSKKcK..',
    '..KQWWWWQScK..',
    '.KQWWWWWWKK...',
    '.KWWWWWWWWK...',
    'KQWWWWWWWWQK..',
    'KKKKKKKKKKKK..',
  ],
);

export const BICHO_DEL_BONETE = bicho(
  [
    '.KKK....KKK...',
    'KMmMK..KMmMK..',
    'KMMMKKKKMMMK..',
    '.KKMMMMMMKK...',
    '..KMSKMKSMK...',
    '..KMSSSSSMK...',
    '..KMSKKKSMK.KK',
    '.KMKMMMMMKMKRK',
    'KMKKRRRRKKMKRK',
    'KK.KRLRRK.KMK.',
    '...KMKKMK..K..',
    '...KK..KK.....',
  ],
  [
    '.KKK....KKK...',
    'KMmMK..KMmMK..',
    'KMMMKKKKMMMK..',
    '.KKMMMMMMKK...',
    '..KMSKMKSMK...',
    '..KMSSSSSMK...',
    '..KMSKKKSMK...',
    '.KMKMMMMMKMK..',
    'KMKKRRRRKKMK.K',
    'KK.KRLRRK.KMKR',
    '..KMK..KMK..K.',
    '..KK....KK....',
  ],
);

export const JOCKER = bicho(
  [
    'Y.....Y.....Y.',
    'KK...KRK...KK.',
    'KRK.KRVRK.KVK.',
    '.KRKRVVVRKVK..',
    '..KRRRVVVVK...',
    '..KWWWKRRRK...',
    '..KWKWKRKRK...',
    '..KWWWKRRRK...',
    '...KWKKKRK....',
    '..KHHKYKHHK...',
    '.KHHHHHHHHHK..',
    '.KKK..KK..KKK.',
  ],
  [
    '.Y....Y....Y..',
    '.KK..KRK..KK..',
    '.KRKKRVRKKVK..',
    '..KRKVVVRKVK..',
    '..KRRRVVVVK...',
    '..KWWWKRRRK...',
    '..KWKWKRKRK...',
    '..KWWWKRRRK...',
    '...KWKKKRK....',
    '..KHHKYKHHK...',
    '.KHHHHHHHHHK..',
    '..KKK.KK.KKK..',
  ],
);

// ---- Oleada 4: «Drogocop» ---------------------------------------------------------------

export const DROGOCOP = bicho(
  [
    '....KKKKKK....',
    '...KJJJJJJK...',
    '..KJjJJJJJJK..',
    '..KKKKKKKKKK..',
    '..KBBBBBBBBK..',
    '..KKKKKKKKKK..',
    '...KSSSSSSK...',
    '..KJJKKKKJJKK.',
    '.KJJJYJJJJJKBK',
    '.KJKJJJJJJKKBK',
    '.KK.KJJKJJK.KK',
    '....KK..KK....',
  ],
  [
    '....KKKKKK....',
    '...KJJJJJJK...',
    '..KJjJJJJJJK..',
    '..KKKKKKKKKK..',
    '..KBBBBBBBBK..',
    '..KKKKKKKKKK..',
    '...KSSSSSSK...',
    '..KJJKKKKJJK..',
    '.KJJJYJJJJJKKK',
    '.KJKJJJJJJKKBK',
    '.KK.KJJKJJK.KK',
    '...KK....KK...',
  ],
);

/** La fila de arriba de una oleada de un solo bicho lleva un rasgo más (`UX-41` §4). */
export const DROGOCOP_SIRENA = bicho(
  [
    '.....KRRK.....',
    '....KKKKKK....',
    '...KJJJJJJK...',
    '..KKKKKKKKKK..',
    '..KBBBBBBBBK..',
    '..KKKKKKKKKK..',
    '...KSSSSSSK...',
    '..KJJKKKKJJKK.',
    '.KJJJYJJJJJKBK',
    '.KJKJJJJJJKKBK',
    '.KK.KJJKJJK.KK',
    '....KK..KK....',
  ],
  [
    '.....KBBK.....',
    '....KKKKKK....',
    '...KJJJJJJK...',
    '..KKKKKKKKKK..',
    '..KBBBBBBBBK..',
    '..KKKKKKKKKK..',
    '...KSSSSSSK...',
    '..KJJKKKKJJK..',
    '.KJJJYJJJJJKKK',
    '.KJKJJJJJJKKBK',
    '.KK.KJJKJJK.KK',
    '...KK....KK...',
  ],
);

// ---- Oleada 5: «La pequeña novia del carioca» --------------------------------------------

export const NOVIA = bicho(
  [
    '....KKKKKP....',
    '...KHHHHKPp...',
    '..KHHSSSHKP...',
    '..KHSKSKSHK...',
    '..KHSSSSSHK...',
    '..KHKSSSKHK...',
    '...KKWWWKK....',
    '..KWWWPWWWK...',
    '..KWWWWWWWK...',
    '.KWWwWWWwWWK..',
    'KWWwWWwWWwWWK.',
    'KKKKKKKKKKKKK.',
  ],
  [
    '....KKKKKP....',
    '...KHHHHKPp...',
    '..KHHSSSHKP...',
    '..KHSKSKSHK...',
    '..KHSSSSSHK...',
    '..KHKSSSKHK...',
    '...KKWWWKK....',
    '..KWWWPWWWK...',
    '..KWWWWWWWK...',
    '..KWwWWWwWWK..',
    '.KWwWWwWWwWWK.',
    '.KKKKKKKKKKKK.',
  ],
);

export const NOVIA_FLOR = bicho(
  [
    '...PpP.KKKPp..',
    '...pPpKHHHKP..',
    '....PKHHSSHKP.',
    '..KHHSKSKSHK..',
    '..KHHSSSSSHK..',
    '..KHHKSSSKHK..',
    '...KKKWWWKK...',
    '..KWWWPWWWK...',
    '..KWWWWWWWK...',
    '.KWWwWWWwWWK..',
    'KWWwWWwWWwWWK.',
    'KKKKKKKKKKKKK.',
  ],
  [
    '...PpP.KKKPp..',
    '...pPpKHHHKP..',
    '....PKHHSSHKP.',
    '..KHHSKSKSHK..',
    '..KHHSSSSSHK..',
    '..KHHKSSSKHK..',
    '...KKKWWWKK...',
    '..KWWWPWWWK...',
    '..KWWWWWWWK...',
    '..KWwWWWwWWK..',
    '.KWwWWwWWwWWK.',
    '.KKKKKKKKKKKK.',
  ],
);

// ---- Oleada 6: «Las increíbles andanzas del Capitán Buscapina en Cybersiberia» -----------

export const BUSCAPINA = bicho(
  [
    '...KKKKKKK....',
    '..KWWWWWWWK...',
    '..KHHHYHHHK...',
    '.KKKKKKKKKKK..',
    '...KBSSSSBK...',
    '...KBSSSSBK...',
    '..KBSSSSSSBK..',
    '.KBSKSSSSKSBK.',
    '.KBK.SSSS.KBK.',
    '..K..KSSK..K..',
    '....KBKKBK....',
    '....KK..KK....',
  ],
  [
    '...KKKKKKK....',
    '..KWWWWWWWK...',
    '..KHHHYHHHK...',
    '.KKKKKKKKKKK..',
    '...KBSSSSBK...',
    '...KBSSSSBK...',
    '..KBSSSSSSBK..',
    '.KBSKSSSSKSBK.',
    '.KBK.SSSS.KBK.',
    '..K..KSSK..K..',
    '...KBK..KBK...',
    '...KK....KK...',
  ],
);

export const GARUFA = bicho(
  [
    '..K.Y.Y.Y.K...',
    '..KYYYYYYYK...',
    '..KYyYYyYYK...',
    '..KSSSSSSSK...',
    '..KSKSSSKSK...',
    '..KSSSKSSSK...',
    '.KRKHWWWHKRK..',
    'KRRKHPRPHKRRK.',
    'KRRKHRRRHKRRK.',
    'KRRKHHHHHKRRK.',
    'KRRRKHKHKRRRK.',
    'KKKKKK.KKKKKK.',
  ],
  [
    '...KY.Y.Y.K...',
    '..KYYYYYYYK...',
    '..KYyYYyYYK...',
    '..KSSSSSSSK...',
    '..KSKSSSKSK...',
    '..KSSSKSSSK...',
    '.KRKHWWWHKRK..',
    'KRRKHPLPHKRRK.',
    'KRRKHRRRHKRRK.',
    'KRRKHHHHHKRRK.',
    'KRRRKHKHKRRRK.',
    'KKKKKK.KKKKKK.',
  ],
);

export const WALTER = bicho(
  [
    '.....KKKK.....',
    '....KHHHHK....',
    '....KSKKSK....',
    '.KK.KSSSSK.KK.',
    'KSSKKJJJJKKSSK',
    'KRKKJJYYJJKKRK',
    'KRRKJJJJJJKRRK',
    'KRRRKJJJJKRRRK',
    'KRRRKJJJJKRRRK',
    'KRRRRKJJKRRRRK',
    'KRRRRKJKJKRRRK',
    'KKKKKKKKKKKKKK',
  ],
  [
    '.....KKKK.....',
    '....KHHHHK....',
    '....KSKKSK....',
    '....KSSSSK....',
    '.KKKKJJJJKKKK.',
    'KSRKJJYYJJKRSK',
    'KRRKJJJJJJKRRK',
    'KRRRKJJJJKRRRK',
    'KRRRKJJJJKRRRK',
    'KRRRRKJJKRRRRK',
    'KRRRRKJKJKRRRK',
    '.KKKKKKKKKKKK.',
  ],
);

export const COMBOMAN = bicho(
  [
    '....KKKKKK....',
    '...KJJJJJJK...',
    '..KJKKJJKKJK..',
    '..KJKWJJWKJK..',
    '..KJJJJJJJJK..',
    '..KSSSKKSSSK..',
    '.KJJJJJJJJK...',
    '.KJjJJYJJK....',
    '.KJJJJJJJK.K..',
    '.KJJJJJJJJKJK.',
    '..KJJKKJJJJK..',
    '..KKK..KKKK...',
  ],
  [
    '....KKKKKK....',
    '...KJJJJJJK...',
    '..KJKKJJKKJK..',
    '..KJKWJJWKJK..',
    '..KJJJJJJJJK..',
    '..KSSSKKSSSK..',
    '.KJJJJJJJJK...',
    '.KJjJJYJJK....',
    '.KJJJJJJJK....',
    '.KJJJJJJJJK.K.',
    '..KJJKKJJJJKJK',
    '...KKK.KKKK.K.',
  ],
);

export const SAPITO = bicho(
  [
    '....K.Y.K.....',
    '....KYYYK.....',
    '...KKyYyKK....',
    '..KEEKEEKEEK..',
    '.KEKWKEEKWKEK.',
    '.KEKKKEEKKKEK.',
    'KEEEEEEEEEEEEK',
    'KEGKKKKKKKKGEK',
    'KEGGGpppGGGGEK',
    '.KGGpPpPpGGGK.',
    'KEEK.KKKK.KEEK',
    'KKKK......KKKK',
  ],
  [
    '....K.Y.K.....',
    '....KYYYK.....',
    '...KKyYyKK....',
    '..KEEKEEKEEK..',
    '.KEKWKEEKWKEK.',
    '.KEKKKEEKKKEK.',
    'KEEEEEEEEEEEEK',
    'KEGKKKKKKKKGEK',
    'KEGGGpppGGGGEK',
    '.KGGpPpPpGGGK.',
    '.KEEKKKKKKEEK.',
    '.KKKK....KKKK.',
  ],
);

// ---- Oleada 7: «Gualicho» ---------------------------------------------------------------

/**
 * El Zumba colgado del estribo del último bondi (`D-94`). El bestiario lo dibuja como la
 * máquina misma; acá va el bondi de frente y él colgado al costado, con las piernas al aire.
 */
export const ZUMBA = bicho(
  [
    '.KKKKKKKK.....',
    'KYYYYYYYYK.KK.',
    'KYKKKKKKYKKHHK',
    'KYKBBBBKYKKSSK',
    'KYKBWBBKYKSJJK',
    'KYKKKKKKYKKJRK',
    'KYYYYYYYYKKJJK',
    'KyYYYYYYyK.KJK',
    'KWKYYYYKWK.KJK',
    'KyyyyyyyyK.KJK',
    'KKKKKKKKKK..KK',
    '.KK....KK.....',
  ],
  [
    '.KKKKKKKK.....',
    'KYYYYYYYYK.KK.',
    'KYKKKKKKYKKHHK',
    'KYKBBBBKYKKSSK',
    'KYKBWBBKYKSJJK',
    'KYKKKKKKYKKJRK',
    'KYYYYYYYYKKJJK',
    'KyYYYYYYyKKJK.',
    'KWKYYYYKWKKJK.',
    'KyyyyyyyyKKJK.',
    'KKKKKKKKKKKK..',
    '.KK....KK.....',
  ],
);

/** La fila de arriba: las luces del techo prendidas de violeta, el color del gualicho. */
export const ZUMBA_GUALICHO = bicho(
  [
    'VKvKVKvKV.....',
    'KYYYYYYYYK.KK.',
    'KYKKKKKKYKKHHK',
    'KYKBBBBKYKKSSK',
    'KYKBWBBKYKSJJK',
    'KYKKKKKKYKKJRK',
    'KYYYYYYYYKKJJK',
    'KyYYYYYYyK.KJK',
    'KWKYYYYKWK.KJK',
    'KyyyyyyyyK.KJK',
    'KKKKKKKKKK..KK',
    '.KK....KK.....',
  ],
  [
    'VKvKVKvKV.....',
    'KYYYYYYYYK.KK.',
    'KYKKKKKKYKKHHK',
    'KYKBBBBKYKKSSK',
    'KYKBWBBKYKSJJK',
    'KYKKKKKKYKKJRK',
    'KYYYYYYYYKKJJK',
    'KyYYYYYYyKKJK.',
    'KWKYYYYKWKKJK.',
    'KyyyyyyyyKKJK.',
    'KKKKKKKKKKKK..',
    '.KK....KK.....',
  ],
);

// ---- El jefe: el último bondi, con el Zumba colgado del estribo ------------------------

/** El bondi grande, de costado y yendo a la derecha; para la izquierda se espeja. Dos cuadros: andan las ruedas. */
export const BONDI_JEFE: Figura = {
  ancho: 64,
  alto: 28,
  tintas: LEYENDA,
  cuadros: [
    [
      '......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......',
      '......KyyyyKyyyyKyyyyKyyyyKyyyyKyyyyKyyyyKyyyyKyyyyKyyyyKK......',
      '......KyyyyKyyyyKyyyyKyyyyKyyyyKyyyyKyyyyKyyyyKyyyyKyyyyKK......',
      '..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..',
      '.KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK.',
      '.KYYYYKKKKKKKKKKKKKKKKYYYYYYYYYYYYYYYYYYYYKKKKKKKKKKKKKKKKYYYYK.',
      '.KYYKKKAAAAAAAAAAAAAAKKKKKKKKKKKKKKKKKKKKKKAAAAAAAAAAAAAAKKKYYK.',
      '.KYYKWKAAAAAAAAAAAAAAKKWWBBBBBBKWWBBBBBBKWKAAAAAAAAAAAAAAKKKYYK.',
      '.KYYKWKIIIIIIKKIIIIIIKKWBBBBBBBKWBBBBBBBKWKIIIIIIKKIIIIIIKKKYYK.',
      '.KYYKBKIIIIIIKKIIIIIIKKBBBBBBBBKBBBBBBBBKBKIIIIIIKKIIIIIIKKKYYK.',
      '.KYYKBKIIIIIIKKIIIIIIKKBBBBBBBBKBBBBBBBBKBKIIIIIIKKIIIIIIKKKYYK.',
      '.KYYKBKIIIIIIKKIIIIIIKKBBBBBBBBKBBBBBBBBKBKIIIIIIKKIIIIIIKKKYYK.',
      '.KYYKjKIIIIIIKKIIIIIIKKjjjjjjjjKjjjjjjjjKjKIIIIIIKKIIIIIIKKKYYK.',
      '.KYYKKKIIIIIIKKIIIIIIKKKKKKKKKKKKKKKKKKKKKKIIIIIIKKIIIIIIKKKYYK.',
      '.KYYYYKIIIIIIKKIIIIIIKYYYYYYYYYYYYYYYYYYYYKIIIIIIKKIIIIIIKYYYYK.',
      '.KRRRRKIIIIIIKKIIIIIIKRRRRRRRRRRRRRRRRRRRRKIIIIIIKKIIIIIIKRRRRK.',
      '.KRRRRKIIIIIIKKIIIIIIKRRRRRRRRRRRRRRRRRRRRKIIIIIIKKIIIIIIKRRRRK.',
      '.KRRrrKIIIIIIKKIIIIIIKrrrrrrrrrrrrrrrrrrrrKIIIIIIKKIIIIIIKrKKKK.',
      '.KLRYYKIIIIIIKKIIIIIIKYKKKKKKKKYYYKKKKKKKKKIIIIIIKKIIIIIIKYKWWK.',
      '.KRRYYKIIIIIIKKIIIIIIKYKKKKKKKKYYYKKKKKKKKKIIIIIIKKIIIIIIKYKKKK.',
      '.KyyyyKIIIIIIKKIIIIIIKKKgggggKKyyKKgggggKKKIIIIIIKKIIIIIIKyyyww.',
      '.KyyyyKddddddddddddddKKKgCCKgKKyyKKgCCKgKKKddddddddddddddKyyyww.',
      '..KKKKKKKKKKKKKKKKKKKKKKgKCCgKKKKKKgKCCgKKKKKKKKKKKKKKKKKKKKKKK.',
      '......................KKgggggKK..KKgggggKK......................',
      '......................KKKKKKKKK..KKKKKKKKK......................',
      '.......................KKKKKKK....KKKKKKK.......................',
      '................................................................',
      '................................................................',
    ],
    [
      '......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......',
      '......KyyyyKyyyyKyyyyKyyyyKyyyyKyyyyKyyyyKyyyyKyyyyKyyyyKK......',
      '......KyyyyKyyyyKyyyyKyyyyKyyyyKyyyyKyyyyKyyyyKyyyyKyyyyKK......',
      '..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..',
      '.KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK.',
      '.KYYYYKKKKKKKKKKKKKKKKYYYYYYYYYYYYYYYYYYYYKKKKKKKKKKKKKKKKYYYYK.',
      '.KYYKKKAAAAAAAAAAAAAAKKKKKKKKKKKKKKKKKKKKKKAAAAAAAAAAAAAAKKKYYK.',
      '.KYYKWKAAAAAAAAAAAAAAKKWWBBBBBBKWWBBBBBBKWKAAAAAAAAAAAAAAKKKYYK.',
      '.KYYKWKIIIIIIKKIIIIIIKKWBBBBBBBKWBBBBBBBKWKIIIIIIKKIIIIIIKKKYYK.',
      '.KYYKBKIIIIIIKKIIIIIIKKBBBBBBBBKBBBBBBBBKBKIIIIIIKKIIIIIIKKKYYK.',
      '.KYYKBKIIIIIIKKIIIIIIKKBBBBBBBBKBBBBBBBBKBKIIIIIIKKIIIIIIKKKYYK.',
      '.KYYKBKIIIIIIKKIIIIIIKKBBBBBBBBKBBBBBBBBKBKIIIIIIKKIIIIIIKKKYYK.',
      '.KYYKjKIIIIIIKKIIIIIIKKjjjjjjjjKjjjjjjjjKjKIIIIIIKKIIIIIIKKKYYK.',
      '.KYYKKKIIIIIIKKIIIIIIKKKKKKKKKKKKKKKKKKKKKKIIIIIIKKIIIIIIKKKYYK.',
      '.KYYYYKIIIIIIKKIIIIIIKYYYYYYYYYYYYYYYYYYYYKIIIIIIKKIIIIIIKYYYYK.',
      '.KRRRRKIIIIIIKKIIIIIIKRRRRRRRRRRRRRRRRRRRRKIIIIIIKKIIIIIIKRRRRK.',
      '.KRRRRKIIIIIIKKIIIIIIKRRRRRRRRRRRRRRRRRRRRKIIIIIIKKIIIIIIKRRRRK.',
      '.KRRrrKIIIIIIKKIIIIIIKrrrrrrrrrrrrrrrrrrrrKIIIIIIKKIIIIIIKrKKKK.',
      '.KLRYYKIIIIIIKKIIIIIIKYKKKKKKKKYYYKKKKKKKKKIIIIIIKKIIIIIIKYKWWK.',
      '.KRRYYKIIIIIIKKIIIIIIKYKKKKKKKKYYYKKKKKKKKKIIIIIIKKIIIIIIKYKKKK.',
      '.KyyyyKIIIIIIKKIIIIIIKKKgggggKKyyKKgggggKKKIIIIIIKKIIIIIIKyyyww.',
      '.KyyyyKddddddddddddddKKKgKCCgKKyyKKgKCCgKKKddddddddddddddKyyyww.',
      '..KKKKKKKKKKKKKKKKKKKKKKgCCKgKKKKKKgCCKgKKKKKKKKKKKKKKKKKKKKKKK.',
      '......................KKgggggKK..KKgggggKK......................',
      '......................KKKKKKKKK..KKKKKKKKK......................',
      '.......................KKKKKKK....KKKKKKK.......................',
      '................................................................',
      '................................................................',
    ],
  ],
};

/** El mismo, con las luces del techo prendidas de violeta: está por atacar. */
export const BONDI_JEFE_LUCES: Figura = {
  ancho: 64,
  alto: 28,
  tintas: LEYENDA,
  cuadros: [
    [
      '......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......',
      '......KVVVVKvvvvKVVVVKvvvvKVVVVKvvvvKVVVVKvvvvKVVVVKvvvvKK......',
      '......KVVVVKvvvvKVVVVKvvvvKVVVVKvvvvKVVVVKvvvvKVVVVKvvvvKK......',
      '..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..',
      '.KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK.',
      '.KYYYYKKKKKKKKKKKKKKKKYYYYYYYYYYYYYYYYYYYYKKKKKKKKKKKKKKKKYYYYK.',
      '.KYYKKKAAAAAAAAAAAAAAKKKKKKKKKKKKKKKKKKKKKKAAAAAAAAAAAAAAKKKYYK.',
      '.KYYKWKAAAAAAAAAAAAAAKKWWBBBBBBKWWBBBBBBKWKAAAAAAAAAAAAAAKKKYYK.',
      '.KYYKWKIIIIIIKKIIIIIIKKWBBBBBBBKWBBBBBBBKWKIIIIIIKKIIIIIIKKKYYK.',
      '.KYYKBKIIIIIIKKIIIIIIKKBBBBBBBBKBBBBBBBBKBKIIIIIIKKIIIIIIKKKYYK.',
      '.KYYKBKIIIIIIKKIIIIIIKKBBBBBBBBKBBBBBBBBKBKIIIIIIKKIIIIIIKKKYYK.',
      '.KYYKBKIIIIIIKKIIIIIIKKBBBBBBBBKBBBBBBBBKBKIIIIIIKKIIIIIIKKKYYK.',
      '.KYYKjKIIIIIIKKIIIIIIKKjjjjjjjjKjjjjjjjjKjKIIIIIIKKIIIIIIKKKYYK.',
      '.KYYKKKIIIIIIKKIIIIIIKKKKKKKKKKKKKKKKKKKKKKIIIIIIKKIIIIIIKKKYYK.',
      '.KYYYYKIIIIIIKKIIIIIIKYYYYYYYYYYYYYYYYYYYYKIIIIIIKKIIIIIIKYYYYK.',
      '.KRRRRKIIIIIIKKIIIIIIKRRRRRRRRRRRRRRRRRRRRKIIIIIIKKIIIIIIKRRRRK.',
      '.KRRRRKIIIIIIKKIIIIIIKRRRRRRRRRRRRRRRRRRRRKIIIIIIKKIIIIIIKRRRRK.',
      '.KRRrrKIIIIIIKKIIIIIIKrrrrrrrrrrrrrrrrrrrrKIIIIIIKKIIIIIIKrKKKK.',
      '.KLRYYKIIIIIIKKIIIIIIKYKKKKKKKKYYYKKKKKKKKKIIIIIIKKIIIIIIKYKWWK.',
      '.KRRYYKIIIIIIKKIIIIIIKYKKKKKKKKYYYKKKKKKKKKIIIIIIKKIIIIIIKYKKKK.',
      '.KyyyyKIIIIIIKKIIIIIIKKKgggggKKyyKKgggggKKKIIIIIIKKIIIIIIKyyyww.',
      '.KyyyyKddddddddddddddKKKgCCKgKKyyKKgCCKgKKKddddddddddddddKyyyww.',
      '..KKKKKKKKKKKKKKKKKKKKKKgKCCgKKKKKKgKCCgKKKKKKKKKKKKKKKKKKKKKKK.',
      '......................KKgggggKK..KKgggggKK......................',
      '......................KKKKKKKKK..KKKKKKKKK......................',
      '.......................KKKKKKK....KKKKKKK.......................',
      '................................................................',
      '................................................................',
    ],
    [
      '......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......',
      '......KvvvvKVVVVKvvvvKVVVVKvvvvKVVVVKvvvvKVVVVKvvvvKVVVVKK......',
      '......KvvvvKVVVVKvvvvKVVVVKvvvvKVVVVKvvvvKVVVVKvvvvKVVVVKK......',
      '..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..',
      '.KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK.',
      '.KYYYYKKKKKKKKKKKKKKKKYYYYYYYYYYYYYYYYYYYYKKKKKKKKKKKKKKKKYYYYK.',
      '.KYYKKKAAAAAAAAAAAAAAKKKKKKKKKKKKKKKKKKKKKKAAAAAAAAAAAAAAKKKYYK.',
      '.KYYKWKAAAAAAAAAAAAAAKKWWBBBBBBKWWBBBBBBKWKAAAAAAAAAAAAAAKKKYYK.',
      '.KYYKWKIIIIIIKKIIIIIIKKWBBBBBBBKWBBBBBBBKWKIIIIIIKKIIIIIIKKKYYK.',
      '.KYYKBKIIIIIIKKIIIIIIKKBBBBBBBBKBBBBBBBBKBKIIIIIIKKIIIIIIKKKYYK.',
      '.KYYKBKIIIIIIKKIIIIIIKKBBBBBBBBKBBBBBBBBKBKIIIIIIKKIIIIIIKKKYYK.',
      '.KYYKBKIIIIIIKKIIIIIIKKBBBBBBBBKBBBBBBBBKBKIIIIIIKKIIIIIIKKKYYK.',
      '.KYYKjKIIIIIIKKIIIIIIKKjjjjjjjjKjjjjjjjjKjKIIIIIIKKIIIIIIKKKYYK.',
      '.KYYKKKIIIIIIKKIIIIIIKKKKKKKKKKKKKKKKKKKKKKIIIIIIKKIIIIIIKKKYYK.',
      '.KYYYYKIIIIIIKKIIIIIIKYYYYYYYYYYYYYYYYYYYYKIIIIIIKKIIIIIIKYYYYK.',
      '.KRRRRKIIIIIIKKIIIIIIKRRRRRRRRRRRRRRRRRRRRKIIIIIIKKIIIIIIKRRRRK.',
      '.KRRRRKIIIIIIKKIIIIIIKRRRRRRRRRRRRRRRRRRRRKIIIIIIKKIIIIIIKRRRRK.',
      '.KRRrrKIIIIIIKKIIIIIIKrrrrrrrrrrrrrrrrrrrrKIIIIIIKKIIIIIIKrKKKK.',
      '.KLRYYKIIIIIIKKIIIIIIKYKKKKKKKKYYYKKKKKKKKKIIIIIIKKIIIIIIKYKWWK.',
      '.KRRYYKIIIIIIKKIIIIIIKYKKKKKKKKYYYKKKKKKKKKIIIIIIKKIIIIIIKYKKKK.',
      '.KyyyyKIIIIIIKKIIIIIIKKKgggggKKyyKKgggggKKKIIIIIIKKIIIIIIKyyyww.',
      '.KyyyyKddddddddddddddKKKgKCCgKKyyKKgKCCgKKKddddddddddddddKyyyww.',
      '..KKKKKKKKKKKKKKKKKKKKKKgCCKgKKKKKKgCCKgKKKKKKKKKKKKKKKKKKKKKKK.',
      '......................KKgggggKK..KKgggggKK......................',
      '......................KKKKKKKKK..KKKKKKKKK......................',
      '.......................KKKKKKK....KKKKKKK.......................',
      '................................................................',
      '................................................................',
    ],
  ],
};

/** El Zumba grande: las manos en el estribo y las piernas al aire. Es lo que hay que tocar. */
export const ZUMBA_JEFE: Figura = {
  ancho: 14,
  alto: 24,
  tintas: LEYENDA,
  cuadros: [
    [
      '..KK......KK..',
      '.KSSK....KSSK.',
      '.KSSK....KSSK.',
      '.KJJKKKKKKJJK.',
      '.KJjKHHHHKjJK.',
      '.KJjHHHHHHjJK.',
      '..KJHSSSSHJK..',
      '..KJKSKSKKJK..',
      '...KKSSSSKK...',
      '...KJKSSKJK...',
      '...KJJRRJJK...',
      '...KJjRRjJK...',
      '...KJjRRjJK...',
      '...KJJRRJJK...',
      '...KKKKKKKK...',
      '...KjjKKjjK...',
      '...KjjKKjjK...',
      '..KjjK..KjjK..',
      '..KjjK..KjjK..',
      '.KjjK....KjjK.',
      '.KjjK....KjjK.',
      'KWWWK....KWWWK',
      'KKKKK....KKKKK',
      '..............',
    ],
    [
      '..KK......KK..',
      '.KSSK....KSSK.',
      '.KSSK....KSSK.',
      '.KJJKKKKKKJJK.',
      '.KJjKHHHHKjJK.',
      '.KJjHHHHHHjJK.',
      '..KJHSSSSHJK..',
      '..KJKSKSKKJK..',
      '...KKSSSSKK...',
      '...KJKSSKJK...',
      '...KJJRRJJK...',
      '...KJjRRjJK...',
      '...KJjRRjJK...',
      '...KJJRRJJK...',
      '...KKKKKKKK...',
      '...KjjKKjjK...',
      '...KjjKKjjK...',
      '...KjjKKjjK...',
      '...KjjKKjjK...',
      '...KjjK.KjjK..',
      '...KjjK.KjjK..',
      '..KWWWK.KWWWK.',
      '..KKKKK.KKKKK.',
      '..............',
    ],
  ],
};

// ---- La vereda y el cielo: la parada, y el último bondi que pasa de lejos -----------------

/** La parada: techo, vidrio, banco y dos postes. Se rompe de a pedazos de 2 × 2 (`mundo.ts`). */
export const PARADA: Figura = {
  ancho: 20,
  alto: 12,
  tintas: LEYENDA,
  cuadros: [
    [
      '.KKKKKKKKKKKKKKKKKK.',
      'KYYYYYYYYYYYYYYYYYYK',
      'KyyyyyyyyyyyyyyyyyyK',
      'KKKKKKKKKKKKKKKKKKKK',
      'KCKBBWBBBKKBBBWBBKCK',
      'KCKBWBBBBKKBBWBBBKCK',
      'KdKBBBBBBKKBBBBBBKdK',
      'KdKKKKKKKKKKKKKKKKdK',
      'KdKmmmmmmmmmmmmmmKdK',
      'KdKKKKKKKKKKKKKKKKdK',
      'KdK..............KdK',
      'KKK..............KKK',
    ],
  ],
};

/** El bondi del jefe visto de lejos, yendo a la derecha: solo le giran las ruedas. */
export const BONDI_PASA: Figura = {
  ancho: 28,
  alto: 11,
  tintas: LEYENDA,
  cuadros: [
    [
      '..KKKKKKKKKKKKKKKKKKKKKKKK..',
      '.KaaaaaaaaaaaaaaaaaaaaaaaaK.',
      'KYKKKKKKKKKKKKKKKKKKKKKKKKYK',
      'KYKIIKIIKIIKIIKIIKIIKBBBBKYK',
      'KYKIIKIIKIIKIIKIIKIIKWBBBKYK',
      'KYKKKKKKKKKKKKKKKKKKKKKKKKYK',
      'KRRRRRRRRRRRRRRRRRRRRRRRRRWK',
      'KrrrrrrrrrrrrrrrrrrrrrrrrrrK',
      'KddddddddddddddddddddddddddK',
      '...KwgwK............KwgwK...',
      '....KKKK............KKKK....',
    ],
    [
      '..KKKKKKKKKKKKKKKKKKKKKKKK..',
      '.KaaaaaaaaaaaaaaaaaaaaaaaaK.',
      'KYKKKKKKKKKKKKKKKKKKKKKKKKYK',
      'KYKIIKIIKIIKIIKIIKIIKBBBBKYK',
      'KYKIIKIIKIIKIIKIIKIIKWBBBKYK',
      'KYKKKKKKKKKKKKKKKKKKKKKKKKYK',
      'KRRRRRRRRRRRRRRRRRRRRRRRRRWK',
      'KrrrrrrrrrrrrrrrrrrrrrrrrrrK',
      'KddddddddddddddddddddddddddK',
      '...KgwgK............KgwgK...',
      '....KKKK............KKKK....',
    ],
  ],
};

/** La misma figura mirando para el otro lado. */
export function espejo(f: Figura): Figura {
  return { ...f, cuadros: f.cuadros.map((c) => c.map((fila) => [...fila].reverse().join(''))) };
}

// ---- Los tiros ---------------------------------------------------------------------------

/** El de la nave: un trazo recto de 2 × 5 (`UX-41` §4), con contorno. */
export const TIRO_NAVE: Figura = {
  ancho: 4,
  alto: 7,
  tintas: LEYENDA,
  cuadros: [['.KK.', 'KfYK', 'KfYK', 'KYyK', 'KYyK', 'KyyK', '.KK.']],
};

/** El de los invasores zigzaguea: dos cuadros que se espejan. */
export const TIRO_BICHO: Figura = {
  ancho: 5,
  alto: 8,
  tintas: LEYENDA,
  cuadros: [
    ['.KK..', 'KvVK.', '.KvVK', '..KVK', '.KvVK', 'KvVK.', 'KVK..', '.K...'],
    ['..KK.', '.KVvK', 'KVvK.', 'KVK..', 'KVvK.', '.KVvK', '..KVK', '...K.'],
  ],
};

/** La bala de la ráfaga de Drogocop: corta, cuadrada y roja, para que no se confunda con la tuya. */
export const TIRO_RAFAGA: Figura = {
  ancho: 4,
  alto: 6,
  tintas: LEYENDA,
  cuadros: [['KKKK', 'KRRK', 'KLLK', 'KLLK', 'KWWK', '.KK.']],
};

/** El corazón de la pequeña novia, que baja meciéndose. */
export const TIRO_CORAZON: Figura = {
  ancho: 7,
  alto: 7,
  tintas: LEYENDA,
  cuadros: [['.KK.KK.', 'KpPKPPK', 'KpPPPPK', 'KPPPPPK', '.KPPPK.', '..KPK..', '...K...']],
};

// ---- Qué figura tiene cada bicho --------------------------------------------------------

/**
 * Las figuras por nombre, como las pide `src/data/invaders.json` en cada fila de una oleada. El
 * nombre es el `id` del bicho en el bestiario; la variante de la fila de arriba de una oleada de
 * un solo bicho (`UX-41` §4) lleva `:arriba`.
 */
export const FIGURAS: Readonly<Record<string, Figura>> = {
  'el-alien-duce': ALIEN_DUCE,
  'porco-rex': PORCO_REX,
  'el-gavilan': GAVILAN,
  'el-angelito-frito': ANGELITO_FRITO,
  'los-buitres-de-la-tele': BUITRE,
  'los-camellos-prestigiosos': CAMELLO,
  'el-senor-de-los-cielos': SENOR_DE_LOS_CIELOS,
  'el-bicho-del-gran-bonete': BICHO_DEL_BONETE,
  'el-jocker-burlon': JOCKER,
  drogocop: DROGOCOP,
  'drogocop:arriba': DROGOCOP_SIRENA,
  'la-pequena-novia-del-carioca': NOVIA,
  'la-pequena-novia-del-carioca:arriba': NOVIA_FLOR,
  'el-capitan-buscapina': BUSCAPINA,
  'el-rey-garufa': GARUFA,
  'super-walter': WALTER,
  comboman: COMBOMAN,
  'la-princesita-sapito': SAPITO,
  'el-zumba': ZUMBA,
  'el-zumba:arriba': ZUMBA_GUALICHO,
};

/** El bicho del bestiario que dibuja una figura: el nombre sin la variante. */
export function bichoDe(figura: string): string {
  return figura.split(':')[0]!;
}

// ---- La explosión, sacada de la silueta --------------------------------------------------

/**
 * Los dos cuadros de explosión de una figura (`UX-41` §4): la silueta llena de `blanco` con
 * contorno, y después la misma más chica con cuatro rayitas. Se marca por forma, no por color.
 */
export function estallido(figura: Figura): Figura {
  const base = figura.cuadros[0];
  const { ancho, alto } = figura;
  const lleno = (x: number, y: number): boolean =>
    y >= 0 && y < alto && x >= 0 && x < ancho && (base[y]?.[x] ?? '.') !== '.';

  const cuadro1: string[] = [];
  for (let y = 0; y < alto; y++) {
    let fila = '';
    for (let x = 0; x < ancho; x++) {
      if (!lleno(x, y)) fila += '.';
      else {
        const borde = !lleno(x - 1, y) || !lleno(x + 1, y) || !lleno(x, y - 1) || !lleno(x, y + 1);
        fila += borde ? 'K' : 'W';
      }
    }
    cuadro1.push(fila);
  }

  // El segundo: un rombo chico al centro y cuatro rayitas en diagonal.
  const cx = Math.floor(ancho / 2);
  const cy = Math.floor(alto / 2);
  const cuadro2: string[][] = Array.from({ length: alto }, () => Array(ancho).fill('.'));
  const poner = (x: number, y: number, c: string): void => {
    if (y >= 0 && y < alto && x >= 0 && x < ancho) cuadro2[y][x] = c;
  };
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const d = Math.abs(dx) + Math.abs(dy);
      if (d <= 1) poner(cx + dx, cy + dy, 'W');
      else if (d === 2) poner(cx + dx, cy + dy, 'K');
    }
  }
  for (const [sx, sy] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ] as const) {
    poner(cx + sx * 4, cy + sy * 4, 'W');
    poner(cx + sx * 5, cy + sy * 5, 'W');
  }

  return { ancho, alto, tintas: LEYENDA, cuadros: [cuadro1, cuadro2.map((f) => f.join(''))] };
}

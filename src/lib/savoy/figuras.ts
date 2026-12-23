/**
 * Las figuras de "Un pacman en el Savoy" (`D-112`): cada muñeco es una grilla de letras, y cada
 * letra una tinta de `tintas.ts`. Ni un color acá.
 *
 * **Qué sale de la letra y de la tapa:** el pac-man, los ojos de vidrio, el mono, el rayo que es
 * un cuchillo, el grito que es un ladrido, el sermón y la risa rubia son de *Un Pacman en el
 * Savoy*. La gorra ocre es la del hombre de la tapa de *¡Bang! ¡Bang!… Estás liquidado*.
 * **Qué es invento:** que el mono sea el botones, que el sermón use birrete y que la risa lleve
 * peluca.
 */

import type { Tinta } from './tintas.ts';

export interface Figura {
  readonly ancho: number;
  readonly alto: number;
  readonly tintas: Readonly<Record<string, Tinta>>;
  readonly cuadros: readonly (readonly string[])[];
}

const figura = (tintas: Readonly<Record<string, Tinta>>, ...cuadros: (readonly string[])[]): Figura => ({
  ancho: cuadros[0]![0]!.length,
  alto: cuadros[0]!.length,
  tintas,
  cuadros,
});

/** Pone una grilla encima de otra: lo que en la de arriba es punto, deja ver la de abajo. */
function encima(abajo: readonly string[], arriba: readonly string[]): string[] {
  return abajo.map((renglon, y) => [...renglon].map((ch, x) => (arriba[y]?.[x] ?? '.') === '.' ? ch : arriba[y]![x]!).join(''));
}
const espejo = (g: readonly string[]): string[] => g.map((r) => [...r].reverse().join(''));
/** Un cuarto de vuelta para la izquierda: lo que miraba a la derecha mira para arriba. */
const girar = (g: readonly string[]): string[] =>
  Array.from({ length: g[0]!.length }, (_, y) => g.map((r) => r[r.length - 1 - y]!).join(''));

// ---- El pac-man ----------------------------------------------------------------------------

const TINTAS_PAC = {
  A: 'pac', a: 'pac-sombra', G: 'gorra', g: 'gorra-luz', s: 'gorra-sombra', V: 'vidrio', I: 'iris', N: 'negro',
} as const;

/** La gorra sola: es lo que queda en el piso cuando te agarran. */
const GORRA = [
  '................',
  '....ggGGGG......',
  '..ggGGGGGGGG....',
  '.gGGGGGGGGGGs...',
  '.GGGGGGGGGGsssss',
  '.ssssssssss.ssss',
];

/** La cabeza redonda con la boca abierta tantos grados para cada lado, mirando a la derecha. */
function cabeza(boca: number): string[] {
  const R = 7.4;
  const grilla = Array.from({ length: 16 }, (_, y) =>
    Array.from({ length: 16 }, (_, x) => {
      const dx = x - 7.5;
      const dy = y - 8;
      if (dx * dx + dy * dy > R * R) return '.';
      const angulo = (Math.atan2(Math.abs(dy), dx + 2) * 180) / Math.PI;
      if (angulo < boca) return '.';
      return dx * dx + (dy + 1.6) ** 2 > R * R - 6 ? 'a' : 'A';
    }).join(''),
  );
  const cara = encima(grilla, GORRA);
  // El ojo de vidrio, si la boca no se lo comió.
  if (boca > 100) return cara;
  const x = boca > 40 ? 7 : 8;
  const ojo = ['VVV', 'VIN', 'VVV'];
  return cara.map((r, y) => (y >= 6 && y < 9 ? r.slice(0, x) + ojo[y - 6]! + r.slice(x + 3) : r));
}

const BOCAS = [0, 24, 46].map(cabeza);
const DERECHA = BOCAS;
const IZQUIERDA = BOCAS.map(espejo);
/** Por dirección (arriba, izquierda, abajo, derecha), los tres cuadros de la mordida. */
export const PAC: readonly Figura[] = [
  figura(TINTAS_PAC, ...DERECHA.map(girar)),
  figura(TINTAS_PAC, ...IZQUIERDA),
  figura(TINTAS_PAC, ...IZQUIERDA.map(girar)),
  figura(TINTAS_PAC, ...DERECHA),
];

/** Se da vuelta como un guante: la boca se abre hasta que no queda nada más que la gorra. */
export const PAC_MUERE: Figura = figura(
  TINTAS_PAC,
  ...[46, 70, 95, 120, 145, 168].map((b) => girar(cabeza(b)).map((r) => r)),
);
export const GORRA_SOLA: Figura = figura(TINTAS_PAC, GORRA);

// ---- Las supersticiones ---------------------------------------------------------------------

/** El cuerpo de sábana de siempre, con cuatro renglones de aire arriba para lo que lleva puesto. */
const AIRE = Array.from({ length: 4 }, () => '................');
const CUERPO = [
  '.....BBBBBB.....',
  '...BBBBBBBBBB...',
  '..BBBBBBBBBBBS..',
  '..BBBBBBBBBBBS..',
  '.BBBBBBBBBBBBBS.',
  '.BBBBBBBBBBBBBS.',
  '.BBBBBBBBBBBBBS.',
  '.BBBBBBBBBBBBBS.',
  '.BBBBBBBBBBBBBS.',
  '.BBBBBBBBBBBBBS.',
  '.BBBBBBBBBBBBBS.',
  '.BBBBBBBBBBBBBS.',
];
const PIES = [
  ['.BB.BBB..BBB.BS.', '.B...BB..BB...S.'],
  ['.BBBB.BBBB.BBBS.', '..BB...BB...BS..'],
];
const SABANA = PIES.map((pies) => [...AIRE, ...CUERPO, ...pies]);

/** El Sermón: birrete de cardenal con borla y una cruz de oro. */
const SERMON = [
  '.......OO.......',
  '....RRRRRRRR....',
  '....RrRRrRRr....',
  '....RrRRrRRr....',
  '...RRRRRRRRRR...',
  '...rrrrrrrrrr...',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '.......OO.......',
  '......OOOO......',
  '.......OO.......',
  '.......OO.......',
];
/** El Ladrido: orejas caídas, hocico y la lengua afuera. */
const LADRIDO = [
  '................',
  '................',
  '..EE........EE..',
  '.EEEE......EEEE.',
  'EEEEE......EEEEE',
  'EEEE........EEEE',
  'EEE..........EEE',
  'EEE..........EEE',
  'EEE..........EEE',
  'EE............EE',
  'EE............EE',
  '................',
  '.....WWNNWW.....',
  '....WWWNNWWW....',
  '.....WNWWNW.....',
  '......WLLW......',
  '.......LL.......',
];
/** El Rayo: *"y mi cuchillo es un rayo cruel"*. La cresta es las dos cosas. */
const RAYO = [
  '.........WY.....',
  '........WY......',
  '.......WY.......',
  '......WYYYY.....',
  '........WY......',
  '.......WY.......',
  '.......Y........',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '...NNNNNNNNNN...',
  '...WNWNWNWNWN...',
  '...NNNNNNNNNN...',
];
/** La Risa rubia: la peluca es más grande que ella. */
const RISA = [
  '....AAAAAAAA....',
  '..AAAAaAAAAAAA..',
  '.AAAaAAAAAaAAAA.',
  'AAAAAAaAAAAAaAAA',
  'AAaAAAAAAAAAAAaA',
  'AAAAA.AAAA.AAAAA',
  'AAA....AA....AAA',
  'AAa..........aAA',
  'AA............AA',
  'AAA..........AAA',
  'aAA..........AAa',
  '.AA..........AA.',
  '................',
  '...CCCCCCCCCC...',
  '...CWWWWWWWWC...',
  '....CCCCCCCC....',
];

const ROPA = {
  sermon: { capa: SERMON, tintas: { B: 'sermon', S: 'sermon-sombra', R: 'sermon-sombra', r: 'rojo-sombra', O: 'oro' } },
  ladrido: { capa: LADRIDO, tintas: { B: 'ladrido', S: 'ladrido-sombra', E: 'ladrido-sombra', W: 'blanco', N: 'negro', L: 'rojo' } },
  rayo: { capa: RAYO, tintas: { B: 'rayo', S: 'rayo-sombra', W: 'blanco', Y: 'gris', N: 'negro' } },
  risa: { capa: RISA, tintas: { B: 'risa', S: 'risa-sombra', A: 'rubia', a: 'rubia-sombra', C: 'rojo-sombra', W: 'blanco' } },
} as const satisfies Record<string, { capa: readonly string[]; tintas: Record<string, Tinta> }>;
export type Quien = keyof typeof ROPA;
export const QUIENES = Object.keys(ROPA) as Quien[];

export const SUPERS = Object.fromEntries(
  QUIENES.map((q) => [q, figura(ROPA[q].tintas, ...SABANA.map((s) => encima(s, ROPA[q].capa)))]),
) as Readonly<Record<Quien, Figura>>;

const CARA_DE_SUSTO = [
  ...Array.from({ length: 8 }, () => '................'),
  '................',
  '....FF....FF....',
  '....FF....FF....',
  '................',
  '................',
  '...F..FF..FF....',
  '..F.FF..FF..F...',
];
/** Con hambre se ponen todas del mismo color, pero cada una sigue llevando lo suyo en la cabeza. */
const asustar = (q: Quien, claro: boolean): Figura => {
  const puesto = ROPA[q].capa.map((r, y) => (y < 11 ? r.replace(/[^.]/g, 'S') : '................'));
  return figura(
    claro ? { B: 'susto-claro', S: 'gris', F: 'rojo' } : { B: 'susto', S: 'susto-sombra', F: 'susto-cara' },
    ...SABANA.map((s) => encima(encima(s, puesto), CARA_DE_SUSTO)),
  );
};
export const ASUSTADAS = Object.fromEntries(QUIENES.map((q) => [q, [asustar(q, false), asustar(q, true)]])) as unknown as Readonly<
  Record<Quien, readonly [Figura, Figura]>
>;

/** Los ojos, que dicen para dónde va. Comida, es lo único que queda: un buen par de ojos de vidrio. */
const mirar = (px: number, py: number): string[] => {
  const g = Array.from({ length: 18 }, () => Array.from({ length: 16 }, () => '.'));
  for (const x0 of [3, 9]) {
    for (let y = 0; y < 5; y++) for (let x = 0; x < 4; x++) if (!((x === 0 || x === 3) && (y === 0 || y === 4))) g[7 + y]![x0 + x] = 'V';
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) g[7 + py + y]![x0 + px + x] = x + y === 0 ? 'I' : 'N';
  }
  return g.map((r) => r.join(''));
};
export const OJOS: Figura = figura({ V: 'vidrio', I: 'iris', N: 'negro' }, mirar(1, 0), mirar(0, 1), mirar(1, 3), mirar(2, 1));

// ---- El mono -------------------------------------------------------------------------------

const MONO_ALTO = [
  '.....RRRRRR.....',
  '.....RRRRRR.....',
  '.....OOOOOO.....',
  '...MMMMMMMMMM...',
  '..MMCCCMMCCCMM..',
  'CCMCCCCCCCCCCMCC',
  'CCMCNNCCCCNNCMCC',
  '..MCNNCCCCNNCM..',
  '..MCCCCNNCCCCM..',
  '...MCNCCCCNCM...',
  '....MCNNNNCM....',
  '....RRROORRR....',
  '..MRRRROORRRRM..',
  '..CRRRROORRRRC..',
];
export const MONO: Figura = figura(
  { R: 'rojo', O: 'oro', M: 'mono', C: 'mono-cara', N: 'negro' },
  [...MONO_ALTO, '....MM....MM....', '....MM....MM....'],
  [...MONO_ALTO, '...MMM....MMM...', '...MM......MM...'],
);

// ---- El ojo de vidrio y los regalos -----------------------------------------------------------

export const OJO_DE_VIDRIO: Figura = figura(
  { V: 'vidrio', v: 'gris', I: 'iris', i: 'iris-luz', N: 'negro' },
  [
    '..VVVVV..',
    '.VVVVVVV.',
    'VVVIIIVVV',
    'VVIiNNIVV',
    'VVINNNIVV',
    'VVINNNIVv',
    'VVVIIIVvv',
    '.VVVVVvv.',
    '..vvvvv..',
  ],
  [
    '.........',
    '..VVVVV..',
    '.VVIIIVV.',
    '.VIiNNIV.',
    '.VINNNIV.',
    '.VINNNIv.',
    '.VVIIIvv.',
    '..vvvvv..',
    '.........',
  ],
);

const COSAS = {
  R: 'rojo', r: 'rojo-sombra', O: 'oro', o: 'oro-sombra', W: 'blanco', w: 'gris', N: 'negro', M: 'madera-luz', m: 'madera', L: 'azul', V: 'violeta', P: 'ricota', p: 'ricota-sombra',
} as const;

/** Uno por piso: el que toca en ese piso se lo olvidó en el pasillo. */
export const REGALOS: Readonly<Record<string, Figura>> = {
  entrada: figura(COSAS, [
    '................',
    '................',
    '..........PPP...',
    '.......PPPPPPP..',
    '....PPPPRRPPPP..',
    '.PPPPRRRRRPPPPP.',
    '.PPRRRRPPPPPpPP.',
    '..PPPPPPRRRPpPPP',
    '..PPPRRRRRPPPpPP',
    '...PPRRPPPPPPpPP',
    '...PPPPPPNPNPPpp',
    '...PPPNPNPPPPp..',
    '....PPPPPPp.....',
    '....PPPpp.......',
    '.....pp.........',
    '................',
  ]),
  tambor: figura(COSAS, [
    '..M..........M..',
    '...M........M...',
    '....M......M....',
    '.....M....M.....',
    '..wwwwMwwMwwww..',
    '.wWWWWWMMWWWWWw.',
    '.OwwwwwwwwwwwwO.',
    '.OOOOOOOOOOOOOO.',
    '.RWRRRRWRRRRWRR.',
    '.RRWRRWRWRRWRWr.',
    '.RRRWWRRRWWRRRr.',
    '.RRWRRWRWRRWRWr.',
    '.RWRRRRWRRRRWrr.',
    '.oooooooooooooo.',
    '..rrrrrrrrrrrr..',
    '................',
  ]),
  bajo: figura(COSAS, [
    '.............NN.',
    '............NwN.',
    '...........NwNN.',
    '..........mm.N..',
    '.........mm.....',
    '........mm......',
    '.......mm.......',
    '..L...mm........',
    '.LLL.mm.........',
    '.LLLmmL.........',
    '..LLmLLL........',
    '..LwwLL.........',
    '.LLLwwL.........',
    '.LLLLLLL........',
    '..LLLLL.........',
    '...LLL..........',
  ]),
  guitarra: figura(COSAS, [
    '.............OO.',
    '............ONO.',
    '...........MONN.',
    '..........MM....',
    '.........MM.....',
    '........MM......',
    '..RR...MM.......',
    '.RRRR.MM........',
    '.RRRRMM.RR......',
    '.RRRMMRRRR......',
    '.RRWWRRRRr......',
    '.RRRWWRRr.......',
    '.RRRRRRR........',
    '.RRRRRRRr.......',
    '..RRRRRr........',
    '...rrrr.........',
  ]),
  saxo: figura(COSAS, [
    '..NN............',
    '.N.OO...........',
    '.....OO.........',
    '.....OO.........',
    '.....OoO...OOO..',
    '.....OO...OOOOO.',
    '.....OoO..OoooO.',
    '.....OO....OOO..',
    '.....OoO...OO...',
    '.....OO....OO...',
    '.....OoO..OOO...',
    '.....OOO..OO....',
    '......OOOOOo....',
    '......oOOOo.....',
    '.......ooo......',
    '................',
  ]),
  pincel: figura(COSAS, [
    '................',
    '.............VV.',
    '............VVV.',
    '...........wVV..',
    '..........ww....',
    '.........MM.....',
    '........MM......',
    '..PPPPPMMPP.....',
    '.PPRRPMMPPPP....',
    'PPPRRMMPPLLPP...',
    'PPPPPMPPPLLPP...',
    'PPOOPPPPPPPPp...',
    '.POOPPNNPPPp....',
    '..PPPPNNPpp.....',
    '...ppppppp......',
    '................',
  ]),
  anteojos: figura(COSAS, [
    '................',
    '................',
    '..ww........ww..',
    '.w............w.',
    '.w............w.',
    'wwwwwwwwwwwwwwww',
    'wNNNNNwwwwNNNNNw',
    'wNWWNNNwwNWWNNNw',
    'wNWNNNNwwNWNNNNw',
    'wNNNNNNwwNNNNNNw',
    'wNNNNNw..wNNNNNw',
    '.wNNNw....wNNNw.',
    '..www......www..',
    '................',
    '................',
    '................',
  ]),
};

/** Los números de 3 × 5 de los puntos que saltan. */
export const NUMEROS: Readonly<Record<string, readonly number[]>> = {
  '0': [7, 5, 5, 5, 7], '1': [2, 6, 2, 2, 7], '2': [7, 1, 7, 4, 7], '3': [7, 1, 3, 1, 7], '4': [5, 5, 7, 1, 1],
  '5': [7, 4, 7, 1, 7], '6': [7, 4, 7, 5, 7], '7': [7, 1, 1, 2, 2], '8': [7, 5, 7, 5, 7], '9': [7, 5, 7, 1, 7],
};

/** Todo junto, para auditarlo. */
export const TODAS: Readonly<Record<string, Figura>> = {
  ...Object.fromEntries(PAC.map((f, i) => [`pac-${i}`, f])),
  pacMuere: PAC_MUERE,
  gorra: GORRA_SOLA,
  ...SUPERS,
  ...Object.fromEntries(QUIENES.flatMap((q) => ASUSTADAS[q].map((f, i) => [`${q}-susto-${i}`, f]))),
  ojos: OJOS,
  mono: MONO,
  ojoDeVidrio: OJO_DE_VIDRIO,
  ...REGALOS,
};

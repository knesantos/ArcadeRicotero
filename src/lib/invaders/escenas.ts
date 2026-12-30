/**
 * Los paisajes de "Alien Duce invaders" (`D-96`, enmienda del 2026-12-19): uno por oleada, y
 * cada uno sale de su tema. La noche del último bondi avanza de una oleada a la otra: arranca
 * en una ciudad con las teles prendidas y termina cuando amanece.
 *
 * - `teles`: los edificios con la tele encendida («Alien Duce dice desde la TV»).
 * - `antenas`: los techos con antenas («Hay buitres en la tele»).
 * - `arbol`: el árbol del gran bonete, en una loma.
 * - `bloques`: los monoblocks con las luces del patrullero de Drogocop.
 * - `mar`: el agua y la barca que pasa («La barca pasó»).
 * - `nieve`: Cybersiberia.
 * - `alba`: la última, con el Zumba y el cielo que aclara.
 *
 * Cada paisaje tiene dos partes: lo **quieto**, que se pinta una sola vez (`pintarEscena`), y lo
 * **vivo**, que va arriba en cada cuadro (`pintarVivo`): una tele que titila, la barca, la
 * nieve. Con movimiento reducido lo vivo queda en una pose fija. Nada destella más de tres veces
 * por segundo (`UX-41` §4).
 *
 * **Lo que se juega manda:** el cielo donde bajan los bichos es siempre oscuro, y lo claro
 * queda abajo, pegado al horizonte. Tinta plana en bandas, sin degradé, y solo tintas `--bn-*`.
 */

import { azar, type Pincel } from '../bondi/pintor.ts';
import type { Paleta, Tinta } from '../bondi/tintas.ts';
import { ALTO, ANCHO, VEREDA, type Escena } from './mundo.ts';

type Trazo = (tinta: Tinta, x: number, y: number, w: number, h: number) => void;

export function trazo(pincel: Pincel, paleta: Paleta): Trazo {
  return (tinta, x, y, w, h) => {
    pincel.fillStyle = paleta[tinta];
    pincel.fillRect(Math.round(x), Math.round(y), w, h);
  };
}

interface Paisaje {
  /** Las bandas del cielo, de arriba abajo: la tinta y desde qué altura. */
  readonly cielo: readonly (readonly [Tinta, number])[];
  readonly estrellas: number;
  /** Dónde está la luna; baja de oleada en oleada, y en la última ya no está. */
  readonly luna: readonly [number, number] | null;
  readonly lejos: (t: Trazo) => void;
  readonly vivo?: (t: Trazo, cuadro: number) => void;
}

const NOCHE: Paisaje['cielo'] = [
  ['noche-1', 0],
  ['noche-2', 64],
  ['noche-3', 116],
  ['noche-4', 150],
];

/** Una fila de edificios: la misma semilla da siempre los mismos. Devuelve dónde quedó cada uno. */
function edificios(
  t: Trazo,
  op: { semilla: number; tinta: Tinta; ancho: readonly [number, number]; alto: readonly [number, number]; ventana: Tinta; prendidas: number },
): { x: number; y: number; w: number }[] {
  const techos: { x: number; y: number; w: number }[] = [];
  for (let x = 0, i = 0; x < ANCHO; i++) {
    const w = op.ancho[0] + Math.floor(azar(i, op.semilla) * (op.ancho[1] - op.ancho[0]));
    const h = op.alto[0] + Math.floor(azar(i, op.semilla + 1) * (op.alto[1] - op.alto[0]));
    t(op.tinta, x, VEREDA - h, w, h);
    for (let wy = VEREDA - h + 3; wy < VEREDA - 3; wy += 5) {
      for (let wx = x + 2; wx < x + w - 2; wx += 4) if (azar(wx * 7 + wy, i) < op.prendidas) t(op.ventana, wx, wy, 1, 2);
    }
    techos.push({ x, y: VEREDA - h, w });
    x += w;
  }
  return techos;
}

/** Una antena de techo: el palo y las varillas, cada vez más cortas. */
function antena(t: Trazo, x: number, y: number, alto: number): void {
  t('lejos-2', x, y - alto, 1, alto);
  for (let i = 0; i < 3; i++) t('lejos-2', x - 3 + i, y - alto + 1 + i * 2, 7 - i * 2, 1);
}

/** Las teles prendidas de la primera: dónde está cada pantalla. */
const TELES: readonly (readonly [number, number])[] = [
  [14, 161],
  [52, 166],
  [91, 163],
  [133, 166],
];

/** Los copos: cada uno con su columna, su altura de arranque y su paso. */
const COPOS = Array.from({ length: 34 }, (_, i) => ({
  x: Math.floor(azar(i, 61) * ANCHO),
  y: Math.floor(azar(i, 62) * VEREDA),
  vel: 0.18 + azar(i, 63) * 0.22,
}));

function pino(t: Trazo, x: number, alto: number): void {
  t('tronco', x, VEREDA - 4, 1, 4);
  for (let i = 0; i < alto; i++) {
    const w = 1 + 2 * Math.floor((i % 4) / 2 + i / 4);
    t('hoja-sombra', x - Math.floor(w / 2), VEREDA - 4 - alto + i, w, 1);
  }
  t('niebla', x, VEREDA - 4 - alto, 1, 2);
}

const PAISAJES: Readonly<Record<Escena, Paisaje>> = {
  teles: {
    cielo: NOCHE,
    estrellas: 46,
    luna: [132, 12],
    lejos: (t) => {
      edificios(t, { semilla: 21, tinta: 'lejos-1', ancho: [10, 26], alto: [12, 28], ventana: 'ventana', prendidas: 0.1 });
      for (const [x, y] of TELES) {
        t('tinta', x - 1, y - 1, 6, 5);
        t('ventana-fria', x, y, 4, 3);
      }
    },
    // Cada tele cambia de plano cuando quiere, nunca todas juntas.
    vivo: (t, cuadro) => {
      TELES.forEach(([x, y], i) => {
        const plano = Math.floor((cuadro + i * 37) / 48) % 3;
        if (plano === 1) t('mar-luz', x, y, 4, 3);
        else if (plano === 2) t('celeste', x + 1, y + 1, 2, 2);
      });
    },
  },
  antenas: {
    cielo: NOCHE,
    estrellas: 40,
    luna: [112, 18],
    lejos: (t) => {
      const techos = edificios(t, { semilla: 31, tinta: 'lejos-1', ancho: [16, 30], alto: [10, 20], ventana: 'ventana', prendidas: 0.06 });
      techos.forEach((e, i) => {
        antena(t, e.x + 4 + (i % 3) * 3, e.y, 9 + (i % 2) * 4);
        if (i % 2 === 0) antena(t, e.x + e.w - 4, e.y, 7);
      });
    },
  },
  arbol: {
    cielo: [
      ['noche-1', 0],
      ['noche-2', 56],
      ['noche-3', 108],
      ['niebla', 158],
    ],
    estrellas: 34,
    luna: [86, 26],
    lejos: (t) => {
      // La loma, en escalones.
      for (let i = 0; i < 7; i++) t('hoja-sombra', i * 7 - 4, VEREDA - 3 - i * 2, ANCHO - i * 14 + 8, 3 + i * 2);
      // El tronco y la copa, redonda y enorme, con algún fruto.
      t('tronco', 76, 132, 8, 32);
      t('tronco', 72, 160, 16, 4);
      t('tronco', 70, 136, 7, 2);
      t('tronco', 84, 132, 8, 2);
      const copa: readonly [number, number, number, number][] = [
        [58, 112, 44, 20],
        [64, 106, 32, 30],
        [52, 118, 56, 10],
      ];
      for (const [x, y, w, h] of copa) t('hoja-sombra', x, y, w, h);
      for (let i = 0; i < 46; i++) {
        const x = 56 + Math.floor(azar(i, 71) * 46);
        const y = 110 + Math.floor(azar(i, 72) * 18);
        t('hoja', x, y, 2, 1);
      }
      for (const [x, y] of [
        [62, 122],
        [74, 114],
        [88, 120],
        [98, 124],
      ] as const) {
        t('rojo-sombra', x, y, 2, 2);
      }
    },
    // Dos hojas que se sueltan y bajan hamacándose.
    vivo: (t, cuadro) => {
      for (let i = 0; i < 2; i++) {
        const v = (cuadro * 0.2 + i * 31) % 62;
        if (v < 44) t('hoja-luz', 66 + i * 22 + Math.round(Math.sin(v * 0.35) * 3), 128 + v, 2, 1);
      }
    },
  },
  bloques: {
    cielo: NOCHE,
    estrellas: 22,
    luna: [58, 34],
    lejos: (t) => {
      edificios(t, { semilla: 81, tinta: 'lejos-2', ancho: [8, 14], alto: [22, 46], ventana: 'ventana', prendidas: 0.05 });
      edificios(t, { semilla: 84, tinta: 'lejos-1', ancho: [18, 30], alto: [14, 34], ventana: 'ventana', prendidas: 0.3 });
      // El patrullero, parado contra el cordón.
      t('tinta', 119, 168, 18, 6);
      t('asfalto-luz', 120, 169, 16, 3);
      t('tinta', 123, 164, 10, 5);
      t('ventana-fria', 124, 165, 3, 3);
      t('ventana-fria', 129, 165, 3, 3);
      t('gris-sombra', 122, 173, 3, 3);
      t('gris-sombra', 131, 173, 3, 3);
      t('rojo', 125, 162, 3, 2);
      t('jean-sombra', 128, 162, 3, 2);
    },
    // La sirena: una luz y la otra, una vez por segundo.
    vivo: (t, cuadro) => {
      const roja = Math.floor(cuadro / 30) % 2 === 0;
      t(roja ? 'rojo-luz' : 'rojo-sombra', 125, 162, 3, 2);
      t(roja ? 'jean-sombra' : 'jean-luz', 128, 162, 3, 2);
    },
  },
  mar: {
    cielo: [
      ['noche-1', 0],
      ['noche-2', 58],
      ['noche-3', 108],
      ['niebla', 142],
      ['mar-sombra', 152],
    ],
    estrellas: 44,
    luna: [30, 44],
    lejos: (t) => {
      t('mar', 0, 160, ANCHO, VEREDA - 160);
      for (let i = 0; i < 22; i++) t(i % 2 ? 'mar' : 'mar-sombra', Math.floor(azar(i, 91) * ANCHO), 153 + Math.floor(azar(i, 92) * 21), 7, 1);
      // La luna en el agua.
      for (let i = 0; i < 6; i++) t('luna-sombra', 31 + (i % 2) * 2 - Math.floor(i / 2), 154 + i * 3, 6, 1);
    },
    // La barca pasa despacio, de punta a punta, con su farol.
    vivo: (t, cuadro) => {
      const x = Math.floor((cuadro * 0.09 + 96) % (ANCHO + 30)) - 22;
      const y = 148 + (Math.floor(cuadro / 40) % 2);
      t('tinta', x, y + 4, 20, 2);
      t('tinta', x + 2, y + 6, 16, 2);
      t('madera-luz', x + 1, y + 4, 18, 1);
      t('tinta', x + 9, y - 7, 1, 11);
      t('cal', x + 10, y - 6, 2, 8);
      t('cal', x + 12, y - 3, 2, 5);
      t('sodio', x + 2, y + 1, 2, 2);
    },
  },
  nieve: {
    cielo: [
      ['noche-1', 0],
      ['noche-2', 52],
      ['noche-3', 100],
      ['niebla', 148],
    ],
    estrellas: 18,
    luna: [18, 62],
    lejos: (t) => {
      // Las montañas, con la punta nevada.
      for (const [cx, alto] of [
        [26, 30],
        [72, 40],
        [122, 34],
        [154, 24],
      ] as const) {
        for (let i = 0; i < alto; i++) {
          const medio = Math.floor(i * 0.9);
          t(i < alto * 0.3 ? 'humo' : 'nube', cx - medio, VEREDA - alto + i, medio * 2 + 1, 1);
        }
      }
      t('humo', 0, VEREDA - 5, ANCHO, 5);
      t('lluvia', 0, VEREDA - 2, ANCHO, 2);
      for (const [x, alto] of [
        [8, 12],
        [17, 9],
        [49, 11],
        [100, 13],
        [109, 9],
        [146, 12],
      ] as const) {
        pino(t, x, alto);
      }
    },
    // Nieva de fondo: copos de un pixel y apagados, para que no se confundan con un tiro.
    vivo: (t, cuadro) => {
      for (const c of COPOS) {
        const y = (c.y + cuadro * c.vel) % (VEREDA - 6);
        t('muro-luz', (c.x + Math.round(Math.sin(y * 0.06) * 3) + ANCHO) % ANCHO, y, 1, 1);
      }
    },
  },
  alba: {
    cielo: [
      ['noche-1', 0],
      ['alba-1', 60],
      ['alba-2', 140],
      ['alba-3', 158],
      ['alba-4', 168],
    ],
    estrellas: 16,
    luna: null,
    lejos: (t) => {
      // El sol que asoma y el fin del mundo: el faro, y nada más.
      t('sol', 68, 170, 24, 6);
      t('sol', 71, 167, 18, 3);
      t('sol', 75, 165, 10, 2);
      t('sol-luz', 75, 169, 10, 7);
      for (let i = 0; i < 6; i++) t('lejos-1', 104 + i * 7, 173 - i * 3, ANCHO, VEREDA - 173 + i * 3);
      t('lejos-1', 143, 134, 7, 26);
      t('cal', 144, 136, 5, 4);
      t('rojo-sombra', 144, 142, 5, 4);
      t('cal', 144, 146, 5, 4);
      t('rojo-sombra', 144, 150, 5, 4);
      t('lejos-1', 142, 130, 9, 4);
      t('interior', 145, 131, 3, 2);
    },
    // La luz del faro, que todavía está prendida.
    vivo: (t, cuadro) => {
      const fase = Math.floor(cuadro / 30) % 6;
      if (fase === 0) t('interior', 118, 131, 24, 1);
      else if (fase === 1) t('interior', 130, 131, 12, 2);
      else if (fase === 3) t('interior', 151, 131, 9, 2);
      else if (fase > 3) t('amarillo-sombra', 145, 131, 3, 2);
    },
  },
};

export const ESCENAS = Object.keys(PAISAJES) as Escena[];

/** Lo quieto del paisaje y la vereda, que es la misma en todas. */
export function pintarEscena(pincel: Pincel, paleta: Paleta, escena: Escena): void {
  const t = trazo(pincel, paleta);
  const p = PAISAJES[escena];
  p.cielo.forEach(([tinta, desde], i) => t(tinta, 0, desde, ANCHO, (p.cielo[i + 1]?.[1] ?? VEREDA) - desde));
  // Las estrellas, más arriba que abajo.
  for (let i = 0; i < p.estrellas; i++) {
    const x = Math.floor(azar(i, 11) * ANCHO);
    const y = Math.floor(azar(i, 12) ** 1.6 * 130);
    t('estrella', x, y, 1, 1);
    if (azar(i, 13) < 0.12) t('estrella', x + 1, y, 1, 1);
  }
  if (p.luna) {
    const [x, y] = p.luna;
    t('luna', x, y, 8, 8);
    t('luna', x - 1, y + 2, 10, 4);
    t('luna-sombra', x + 4, y + 1, 3, 2);
  }
  p.lejos(t);
  // La vereda: el cordón, las baldosas y sus juntas.
  t('cordon', 0, VEREDA, ANCHO, 2);
  t('baldosa', 0, VEREDA + 2, ANCHO, ALTO - VEREDA - 2);
  t('baldosa-luz', 0, VEREDA + 2, ANCHO, 1);
  for (let jy = VEREDA + 9; jy < ALTO; jy += 9) t('junta', 0, jy, ANCHO, 1);
  for (let fila = 0, jy = VEREDA + 2; jy < ALTO; fila++, jy += 9) {
    for (let jx = fila % 2 === 0 ? 0 : 9; jx < ANCHO; jx += 18) t('junta', jx, jy, 1, 8);
  }
}

/** Lo que se mueve en el paisaje. Con `quieto`, siempre la misma pose. */
export function pintarVivo(pincel: Pincel, paleta: Paleta, escena: Escena, cuadro: number, quieto: boolean): void {
  PAISAJES[escena].vivo?.(trazo(pincel, paleta), quieto ? 0 : cuadro);
}

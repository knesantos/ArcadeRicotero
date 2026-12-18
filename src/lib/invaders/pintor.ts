/**
 * El pintor de "Alien Duce invaders" (`D-96`, `UX-41` §4 y §5): lo que se ve adentro del área.
 *
 * Pinta con el mismo pincel recortado que el plataformas (`bondi/pintor.ts`): `fillRect` y
 * `drawImage`, y ningún color que no sea una tinta `--bn-*` de la paleta. Así
 * `pintor.test.ts` puede pintar una partida entera con un pincel de mentira y comprobar que
 * no se cuela un color de afuera.
 *
 * **Adentro del área no hay texto** (`UX-41` §2): lo que se lee va en HTML, encima.
 *
 * El cielo es tinta plana en bandas, sin degradé (`diseno-marca.md`); abajo, una línea de
 * edificios lejos y la vereda, que es donde se apagan los tiros.
 */

import { azar, type Fabrica, type Hoja, type Pincel } from '../bondi/pintor.ts';
import type { Paleta, Tinta } from '../bondi/tintas.ts';
import { FIGURAS, NAVE, TIRO_BICHO, TIRO_NAVE, estallido, type Figura } from './figuras.ts';
import {
  ALTO,
  ANCHO,
  ANCHO_NAVE,
  ESPERA,
  NAVE_Y,
  VEREDA,
  figuraDe,
  posicionDe,
  type Mundo,
} from './mundo.ts';

export type { Fabrica, Hoja, Pincel };

export interface Estampa {
  readonly ancho: number;
  readonly alto: number;
  readonly cuadros: readonly Hoja[];
}

/** Arma los cuadros de una figura una sola vez, con las tintas que tenga la hoja ese día. */
export function estampar(figura: Figura, paleta: Paleta, fabrica: Fabrica): Estampa {
  const cuadros = figura.cuadros.map((cuadro) => {
    const hoja = fabrica(figura.ancho, figura.alto);
    for (let y = 0; y < figura.alto; y++) {
      for (let x = 0; x < figura.ancho; x++) {
        const tinta = figura.tintas[cuadro[y]?.[x] ?? '.'];
        if (!tinta) continue;
        hoja.pincel.fillStyle = paleta[tinta];
        hoja.pincel.fillRect(x, y, 1, 1);
      }
    }
    return hoja;
  });
  return { ancho: figura.ancho, alto: figura.alto, cuadros };
}

export interface Taller {
  readonly paleta: Paleta;
  readonly bichos: Readonly<Record<string, Estampa>>;
  readonly estallidos: Readonly<Record<string, Estampa>>;
  readonly nave: Estampa;
  readonly naveRota: Estampa;
  readonly tiro: Estampa;
  readonly tiroBicho: Estampa;
  /** El fondo entero (cielo, lejos y vereda), pintado una vez. */
  readonly fondo: Hoja;
}

export function armarTaller(paleta: Paleta, fabrica: Fabrica): Taller {
  const bichos: Record<string, Estampa> = {};
  const estallidos: Record<string, Estampa> = {};
  for (const [nombre, figura] of Object.entries(FIGURAS)) {
    bichos[nombre] = estampar(figura, paleta, fabrica);
    estallidos[nombre] = estampar(estallido(figura), paleta, fabrica);
  }
  const fondo = fabrica(ANCHO, ALTO);
  pintarFondo(fondo.pincel, paleta);
  return {
    paleta,
    bichos,
    estallidos,
    nave: estampar(NAVE, paleta, fabrica),
    naveRota: estampar(estallido(NAVE), paleta, fabrica),
    tiro: estampar(TIRO_NAVE, paleta, fabrica),
    tiroBicho: estampar(TIRO_BICHO, paleta, fabrica),
    fondo,
  };
}

// ---- El fondo ------------------------------------------------------------------------------

function trazo(pincel: Pincel, paleta: Paleta) {
  return (tinta: Tinta, x: number, y: number, w: number, h: number): void => {
    pincel.fillStyle = paleta[tinta];
    pincel.fillRect(Math.round(x), Math.round(y), w, h);
  };
}

/** Las bandas del cielo: de arriba abajo, cada vez menos noche. Tinta plana, sin fundido. */
const BANDAS: readonly [Tinta, number][] = [
  ['noche-1', 0],
  ['noche-2', 64],
  ['noche-3', 116],
  ['noche-4', 150],
];

export function pintarFondo(pincel: Pincel, paleta: Paleta): void {
  const t = trazo(pincel, paleta);
  BANDAS.forEach(([tinta, desde], i) => t(tinta, 0, desde, ANCHO, (BANDAS[i + 1]?.[1] ?? VEREDA) - desde));
  // Las estrellas: siempre las mismas, más arriba que abajo.
  for (let i = 0; i < 46; i++) {
    const x = Math.floor(azar(i, 11) * ANCHO);
    const y = Math.floor(azar(i, 12) ** 1.6 * 140);
    t('estrella', x, y, 1, 1);
    if (azar(i, 13) < 0.12) t('estrella', x + 1, y, 1, 1);
  }
  // La luna, chica, arriba a la derecha.
  t('luna', 132, 12, 8, 8);
  t('luna', 131, 14, 10, 4);
  t('luna-sombra', 136, 13, 3, 2);
  // La ciudad lejos, con alguna ventana prendida.
  let x = 0;
  let i = 0;
  while (x < ANCHO) {
    const w = 10 + Math.floor(azar(i, 21) * 16);
    const h = 8 + Math.floor(azar(i, 22) * 18);
    t('lejos-1', x, VEREDA - h, w, h);
    for (let wy = VEREDA - h + 3; wy < VEREDA - 3; wy += 5) {
      for (let wx = x + 2; wx < x + w - 2; wx += 4) if (azar(wx * 7 + wy, i) < 0.12) t('ventana', wx, wy, 1, 2);
    }
    x += w;
    i++;
  }
  // La vereda: el cordón, las baldosas y sus juntas.
  t('cordon', 0, VEREDA, ANCHO, 2);
  t('baldosa', 0, VEREDA + 2, ANCHO, ALTO - VEREDA - 2);
  t('baldosa-luz', 0, VEREDA + 2, ANCHO, 1);
  for (let jy = VEREDA + 9; jy < ALTO; jy += 9) t('junta', 0, jy, ANCHO, 1);
  for (let fila = 0, jy = VEREDA + 2; jy < ALTO; fila++, jy += 9) {
    for (let jx = fila % 2 === 0 ? 0 : 9; jx < ANCHO; jx += 18) t('junta', jx, jy, 1, 8);
  }
}

// ---- Un cuadro -----------------------------------------------------------------------------

export interface Opciones {
  /** Con movimiento reducido: la nave en gracia no parpadea, lleva un contorno claro fijo. */
  readonly quieto: boolean;
}

function poner(pincel: Pincel, e: Estampa, cuadro: number, x: number, y: number): void {
  pincel.drawImage(e.cuadros[cuadro % e.cuadros.length]!.lienzo, Math.round(x), Math.round(y));
}

export function pintarCuadro(pincel: Pincel, taller: Taller, m: Mundo, op: Opciones): void {
  const t = trazo(pincel, taller.paleta);
  pincel.drawImage(taller.fondo.lienzo, 0, 0);

  // La formación: cada fila con el cuadro de marcha desfasado del de la fila de al lado.
  const paso = m.formacion.pasos;
  for (const b of m.bichos) {
    if (!b.vivo) continue;
    const e = taller.bichos[figuraDe(m, b)];
    if (!e) continue;
    const p = posicionDe(m, b);
    poner(pincel, e, b.pica ? Math.floor(m.cuadro / 8) : paso + b.fila, p.x, p.y);
  }
  for (const est of m.estallidos) {
    const e = taller.estallidos[est.figura];
    if (e) poner(pincel, e, est.edad < ESPERA.estallido / 2 ? 0 : 1, est.x, est.y);
  }

  // Los tiros de los bichos, distintos por forma (`UX-41` §4).
  for (const tb of m.tirosBichos) {
    if (tb.clase === 'recto') {
      t('tinta', tb.x - 2, tb.y, 4, 8);
      t('violeta-luz', tb.x - 1, tb.y + 1, 2, 6);
    } else if (tb.clase === 'lento') {
      t('tinta', tb.x - 2, tb.y, 5, 5);
      t('violeta', tb.x - 1, tb.y + 1, 3, 3);
      t('violeta-luz', tb.x - 1, tb.y + 1, 1, 1);
    } else {
      poner(pincel, taller.tiroBicho, Math.floor(tb.y / 6), tb.x - 2, tb.y);
    }
  }
  if (m.tiro) poner(pincel, taller.tiro, 0, m.tiro.x - 1, m.tiro.y - 1);

  // La nave: rota mientras dura el golpe, y en gracia parpadea (o, quieta, lleva contorno).
  const nx = m.nave.x;
  if (m.fase === 'golpeado') {
    poner(pincel, taller.naveRota, m.espera > ESPERA.golpe / 2 ? 0 : 1, nx, NAVE_Y);
  } else if (m.fase !== 'terminado' || m.motivo !== 'naves') {
    const enGracia = m.nave.gracia > 0;
    if (enGracia && op.quieto) {
      t('blanco', nx - 1, NAVE_Y - 1, ANCHO_NAVE + 2, 1);
      t('blanco', nx - 1, NAVE_Y + 12, ANCHO_NAVE + 2, 1);
      t('blanco', nx - 1, NAVE_Y, 1, 12);
      t('blanco', nx + ANCHO_NAVE, NAVE_Y, 1, 12);
    }
    // Un cuadro sí y uno no, de a 10: tres parpadeos por segundo, no más (`UX-41` §4).
    if (!enGracia || op.quieto || Math.floor(m.nave.gracia / 10) % 2 === 0) {
      poner(pincel, taller.nave, Math.floor(m.cuadro / 6), nx, NAVE_Y);
    }
  }
}

/** Pinta la nave suelta en una hoja chica: la estampa de la tira y las vidas del marcador. */
export function pintarNaveSuelta(pincel: Pincel, taller: Taller): void {
  pincel.clearRect(0, 0, taller.nave.ancho, taller.nave.alto);
  poner(pincel, taller.nave, 0, 0, 0);
}

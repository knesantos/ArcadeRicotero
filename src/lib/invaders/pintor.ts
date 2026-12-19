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
 * El fondo es de `escenas.ts`: un paisaje por oleada, en tinta plana.
 */

import type { Fabrica, Hoja, Pincel } from '../bondi/pintor.ts';
import type { Paleta, Tinta } from '../bondi/tintas.ts';
import { ESCENAS, pintarEscena, pintarVivo, trazo } from './escenas.ts';
import { FIGURAS, NAVE, TIRO_BICHO, TIRO_CORAZON, TIRO_NAVE, TIRO_RAFAGA, estallido, type Figura } from './figuras.ts';
import {
  ALTO,
  ALTO_BICHO,
  ANCHO,
  ANCHO_BICHO,
  ANCHO_NAVE,
  ESPERA,
  NAVE_Y,
  faltaParaEntrar,
  figuraDe,
  multiplicador,
  oleadaDe,
  posicionDe,
  type Escena,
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
  readonly tiroRafaga: Estampa;
  readonly tiroCorazon: Estampa;
  /** El fondo quieto de cada paisaje (cielo, lejos y vereda), pintado una vez. */
  readonly fondos: Readonly<Record<Escena, Hoja>>;
}

export function armarTaller(paleta: Paleta, fabrica: Fabrica): Taller {
  const bichos: Record<string, Estampa> = {};
  const estallidos: Record<string, Estampa> = {};
  for (const [nombre, figura] of Object.entries(FIGURAS)) {
    bichos[nombre] = estampar(figura, paleta, fabrica);
    estallidos[nombre] = estampar(estallido(figura), paleta, fabrica);
  }
  const fondos = {} as Record<Escena, Hoja>;
  for (const escena of ESCENAS) {
    fondos[escena] = fabrica(ANCHO, ALTO);
    pintarEscena(fondos[escena].pincel, paleta, escena);
  }
  return {
    paleta,
    bichos,
    estallidos,
    nave: estampar(NAVE, paleta, fabrica),
    naveRota: estampar(estallido(NAVE), paleta, fabrica),
    tiro: estampar(TIRO_NAVE, paleta, fabrica),
    tiroBicho: estampar(TIRO_BICHO, paleta, fabrica),
    tiroRafaga: estampar(TIRO_RAFAGA, paleta, fabrica),
    tiroCorazon: estampar(TIRO_CORAZON, paleta, fabrica),
    fondos,
  };
}

// ---- Un cuadro -----------------------------------------------------------------------------

export interface Opciones {
  /**
   * Con movimiento reducido: la nave en gracia no parpadea, lleva un contorno claro fijo; la
   * formación aparece en su lugar en vez de entrar, no hay chispas y el paisaje no se mueve.
   */
  readonly quieto: boolean;
}

function poner(pincel: Pincel, e: Estampa, cuadro: number, x: number, y: number): void {
  pincel.drawImage(e.cuadros[cuadro % e.cuadros.length]!.lienzo, Math.round(x), Math.round(y));
}

const CHISPAS: readonly Tinta[] = ['sodio-luz', 'fuego-luz', 'fuego', 'amarillo'];

/** Las chispas de un bicho que cae: salen del medio y se apagan. Con más racha, más chispas. */
function pintarChispas(t: (tinta: Tinta, x: number, y: number, w: number, h: number) => void, m: Mundo): void {
  for (const e of m.estallidos) {
    const cuantas = 2 + e.por * 2;
    const lejos = 3 + e.edad * 0.9;
    for (let i = 0; i < cuantas; i++) {
      const angulo = (i / cuantas) * Math.PI * 2 + e.x * 0.3;
      const x = e.x + ANCHO_BICHO / 2 + Math.cos(angulo) * lejos;
      const y = e.y + ALTO_BICHO / 2 + Math.sin(angulo) * lejos + e.edad * e.edad * 0.03;
      const lado = e.edad < ESPERA.estallido / 2 ? 2 : 1;
      t(CHISPAS[i % CHISPAS.length]!, x, y, lado, lado);
    }
  }
}

export function pintarCuadro(pincel: Pincel, taller: Taller, m: Mundo, op: Opciones): void {
  const t = trazo(pincel, taller.paleta);
  const { escena } = oleadaDe(m);
  pincel.drawImage(taller.fondos[escena].lienzo, 0, 0);
  pintarVivo(pincel, taller.paleta, escena, m.cuadro, op.quieto);

  // La formación: cada fila con el cuadro de marcha desfasado del de la fila de al lado.
  const paso = m.formacion.pasos;
  for (const b of m.bichos) {
    if (!b.vivo) continue;
    const e = taller.bichos[figuraDe(m, b)];
    if (!e) continue;
    const p = posicionDe(m, b);
    poner(pincel, e, b.pica ? Math.floor(m.cuadro / 8) : paso + b.fila, p.x + (op.quieto ? 0 : faltaParaEntrar(m, b.fila)), p.y);
  }
  for (const est of m.estallidos) {
    const e = taller.estallidos[est.figura];
    if (e) poner(pincel, e, est.edad < ESPERA.estallido / 2 ? 0 : 1, est.x, est.y);
  }
  if (!op.quieto) pintarChispas(t, m);

  // Los tiros de los bichos, distintos por forma (`UX-41` §4).
  for (const tb of m.tirosBichos) {
    if (tb.clase === 'recto') {
      t('tinta', tb.x - 2, tb.y, 4, 8);
      t('violeta-luz', tb.x - 1, tb.y + 1, 2, 6);
    } else if (tb.clase === 'lento') {
      t('tinta', tb.x - 2, tb.y, 5, 5);
      t('violeta', tb.x - 1, tb.y + 1, 3, 3);
      t('violeta-luz', tb.x - 1, tb.y + 1, 1, 1);
    } else if (tb.clase === 'rafaga') {
      poner(pincel, taller.tiroRafaga, 0, tb.x - 2, tb.y);
    } else if (tb.clase === 'mecido') {
      poner(pincel, taller.tiroCorazon, 0, tb.x - 3, tb.y);
    } else {
      poner(pincel, taller.tiroBicho, Math.floor(tb.y / 6), tb.x - 2, tb.y);
    }
  }
  if (m.tiro) {
    // La estela dice por cuánto vale el tiro: un tramo más por cada escalón de la racha.
    const por = multiplicador(m.racha);
    for (let i = 1; i < por; i++) t(i === 1 ? 'fuego-luz' : i === 2 ? 'fuego' : 'rojo', m.tiro.x, m.tiro.y + 2 + i * 4, 2, 3);
    poner(pincel, taller.tiro, 0, m.tiro.x - 1, m.tiro.y - 1);
  }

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

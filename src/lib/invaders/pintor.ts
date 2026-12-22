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
import { BONDI_JEFE, BONDI_JEFE_LUCES, BONDI_PASA, FIGURAS, NAVE, PARADA, TIRO_BICHO, TIRO_CORAZON, TIRO_NAVE, TIRO_RAFAGA, ZUMBA_JEFE, espejo, estallido, type Figura } from './figuras.ts';
import {
  ALTO,
  ALTO_BICHO,
  ALTO_PARADA,
  ALTO_ZUMBA,
  ANCHO,
  ANCHO_BICHO,
  ANCHO_JEFE,
  ANCHO_NAVE,
  ANCHO_PARADA,
  ANCHO_PASA,
  AVISO_JEFE,
  DESTELLO,
  ESPERA,
  NAVE_Y,
  PARADA_Y,
  PASA_Y,
  PEDAZO,
  SE_FUE,
  VEREDA,
  faltaParaElJefe,
  faltaParaEntrar,
  figuraDe,
  multiplicador,
  oleadaDe,
  posicionDe,
  posicionDelZumba,
  tramoDelJefe,
  type Escena,
  type Jefe,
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
  /** El bondi del jefe, yendo a la derecha y a la izquierda; con las luces, está por atacar. */
  readonly bondi: { readonly derecha: Estampa; readonly izquierda: Estampa };
  readonly bondiLuces: { readonly derecha: Estampa; readonly izquierda: Estampa };
  readonly zumba: Estampa;
  readonly zumbaTocado: Estampa;
  /** Los pedazos de la parada, en el orden en que los guarda el mundo. */
  readonly parada: readonly Estampa[];
  readonly pasa: { readonly derecha: Estampa; readonly izquierda: Estampa };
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
  const deLosDosLados = (f: Figura) => ({
    derecha: estampar(f, paleta, fabrica),
    izquierda: estampar(espejo(f), paleta, fabrica),
  });
  const parada: Estampa[] = [];
  for (let y = 0; y < PARADA.alto; y += PEDAZO) {
    for (let x = 0; x < PARADA.ancho; x += PEDAZO) {
      const cuadros = [PARADA.cuadros[0]!.slice(y, y + PEDAZO).map((f) => f.slice(x, x + PEDAZO))] as const;
      parada.push(estampar({ ancho: PEDAZO, alto: PEDAZO, tintas: PARADA.tintas, cuadros }, paleta, fabrica));
    }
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
    bondi: deLosDosLados(BONDI_JEFE),
    bondiLuces: deLosDosLados(BONDI_JEFE_LUCES),
    zumba: estampar(ZUMBA_JEFE, paleta, fabrica),
    zumbaTocado: estampar(estallido(ZUMBA_JEFE), paleta, fabrica),
    parada,
    pasa: deLosDosLados(BONDI_PASA),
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

type Trazo = (tinta: Tinta, x: number, y: number, w: number, h: number) => void;

/** Las dos ventanillas del medio: se rompe una por tramo. Desde la cola del bondi, de 8 de ancho. */
const ROTAS = [32, 23] as const;

/** Lo que le queda: una barra por tramo, arriba de todo. */
function pintarVida(t: Trazo, m: Mundo, j: Jefe): void {
  const { vida, tramos } = m.curva.jefe;
  const porTramo = vida / tramos.length;
  const ancho = 26;
  const x0 = Math.round((ANCHO - tramos.length * (ancho + 2)) / 2);
  for (let i = 0; i < tramos.length; i++) {
    const x = x0 + i * (ancho + 2);
    const queda = Math.max(0, Math.min(1, (j.vida - i * porTramo) / porTramo));
    t('tinta', x - 1, 5, ancho + 2, 6);
    t('gris-sombra', x, 6, ancho, 4);
    if (queda > 0) {
      t('rojo', x, 6, Math.ceil(ancho * queda), 4);
      t('rojo-luz', x, 6, Math.ceil(ancho * queda), 1);
    }
  }
}

/**
 * El jefe: el último bondi y el Zumba que cuelga. Con las luces violetas del techo avisa que
 * ataca; cada tramo le rompe ventanillas y le saca humo. Al caer, el Zumba se suelta y queda
 * parado en la vereda.
 */
function pintarJefe(pincel: Pincel, taller: Taller, t: Trazo, m: Mundo, j: Jefe, quieto: boolean): void {
  const cayo = m.fase === 'cierre' || m.fase === 'ganado';
  const x = Math.round(j.x) + (quieto ? 0 : faltaParaElJefe(m));
  const y = Math.round(j.y);
  const lado = j.dir > 0 ? 'derecha' : 'izquierda';
  const tramo = cayo ? m.curva.jefe.tramos.length - 1 : tramoDelJefe(m);

  if (!cayo || (m.fase === 'cierre' && m.espera > SE_FUE)) {
    // El humo sale de la cola y sube; quieto, son dos bocanadas fijas.
    for (let i = 0; i < tramo * 3; i++) {
      const edad = quieto ? 8 + i * 6 : (m.cuadro + i * 11) % 33;
      const cola = j.dir > 0 ? x + 3 - edad * 0.4 : x + ANCHO_JEFE - 5 + edad * 0.4;
      t(i % 2 === 0 ? 'humo' : 'gris-sombra', cola, y + 2 - edad * 0.5, edad < 16 ? 3 : 2, edad < 16 ? 3 : 2);
    }
    const avisa = m.fase === 'jugando' && j.ataqueReloj <= AVISO_JEFE;
    poner(pincel, (avisa ? taller.bondiLuces : taller.bondi)[lado], quieto ? 0 : Math.floor(m.cuadro / 6), x, y);
    for (const desde of ROTAS.slice(0, tramo)) {
      const v = j.dir > 0 ? desde : ANCHO_JEFE - desde - 8;
      t('tinta', x + v, y + 7, 8, 6);
      t('celeste', x + v, y + 7, 2, 2);
      t('celeste', x + v + 6, y + 11, 2, 2);
    }
  }

  const z = posicionDelZumba(j);
  if (cayo) {
    const cae = ESPERA.cierre - (m.fase === 'ganado' ? 0 : m.espera);
    poner(pincel, taller.zumba, 0, z.x, Math.min(VEREDA - ALTO_ZUMBA, z.y + cae * cae * 0.03));
    return;
  }
  // Quieto, el golpe se lee en la barra: nada destella.
  const claro = !quieto && j.tocado > DESTELLO - 5;
  const e = claro ? taller.zumbaTocado : taller.zumba;
  poner(pincel, e, claro || quieto ? 0 : Math.floor(m.cuadro / 14), z.x + x - Math.round(j.x), z.y);
  if (m.fase !== 'entrando') pintarVida(t, m, j);
}

export function pintarCuadro(pincel: Pincel, taller: Taller, m: Mundo, op: Opciones): void {
  const t = trazo(pincel, taller.paleta);
  const { escena } = oleadaDe(m);
  pincel.drawImage(taller.fondos[escena].lienzo, 0, 0);
  pintarVivo(pincel, taller.paleta, escena, m.cuadro, op.quieto);

  if (m.pasa) {
    const p = m.pasa;
    // Ya le diste: se va echando humo por la cola.
    for (let i = 0; p.huye && i < 4; i++) {
      const cola = p.dir > 0 ? p.x - 4 - i * 5 : p.x + ANCHO_PASA + 1 + i * 5;
      t(i % 2 === 0 ? 'humo' : 'gris-sombra', cola, PASA_Y + 5 - i, i < 2 ? 3 : 2, i < 2 ? 3 : 2);
    }
    poner(pincel, taller.pasa[p.dir > 0 ? 'derecha' : 'izquierda'], op.quieto ? 0 : Math.floor(m.cuadro / 6), p.x, PASA_Y);
  }
  for (const parada of m.paradas) {
    const porFila = ANCHO_PARADA / PEDAZO;
    // Los postes llegan a la vereda por atrás de la nave: ahí no paran balas, son dibujo.
    for (const [i, donde] of [[-porFila, 1], [-1, ANCHO_PARADA - 2]] as const) {
      if (parada.pedazos.at(i)) t('gris-sombra', parada.x + donde, PARADA_Y + ALTO_PARADA, 1, VEREDA - PARADA_Y - ALTO_PARADA);
    }
    parada.pedazos.forEach((entero, i) => {
      if (entero) poner(pincel, taller.parada[i]!, 0, parada.x + (i % porFila) * PEDAZO, PARADA_Y + Math.floor(i / porFila) * PEDAZO);
    });
  }

  if (m.jefe) pintarJefe(pincel, taller, t, m, m.jefe, op.quieto);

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
    if (op.quieto && m.fase === 'cierre') break;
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

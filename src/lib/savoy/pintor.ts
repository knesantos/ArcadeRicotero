/**
 * El pintor de "Un pacman en el Savoy" (`D-119`): lo que se ve adentro del tubo.
 *
 * No decide nada: lee el mundo y lo dibuja, con `fillRect` y `drawImage` y ninguna tinta que no
 * sea `--sv-*`. Lo que se lee va en HTML, encima; acá adentro solo hay números, los de los puntos
 * que saltan.
 *
 * El laberinto se pinta una vez por piso, en una hoja aparte. La pared es angosta (dos píxeles
 * menos por lado que su celda) para que entren figuras más grandes que el pasillo.
 */

import type { Fabrica, Hoja, Pincel } from '../bondi/pintor.ts';
import {
  ASUSTADAS, GORRA_SOLA, MONO, NUMEROS, OJOS, OJO_DE_VIDRIO, PAC, PAC_MUERE, QUIENES, REGALOS, SUPERS, type Figura, type Quien,
} from './figuras.ts';
import { ESPERA, pisoDe, type Movil, type Mundo } from './mundo.ts';
import { ALTO, ANCHO, CELDA, COLS, EJE, FILAS, FILA_REGALO, armarPlano, centro, indice, type Plano } from './plano.ts';
import { pintarPersona } from './personas.ts';
import type { IdPiso, Paleta, Tinta } from './tintas.ts';

export type { Fabrica, Hoja, Pincel };
export type Trazo = (tinta: Tinta, x: number, y: number, w: number, h: number) => void;

export const trazoEn = (p: Pincel, paleta: Paleta): Trazo => (tinta, x, y, w, h) => {
  p.fillStyle = paleta[tinta];
  p.fillRect(Math.round(x), Math.round(y), w, h);
};

/** Un número entre 0 y 1 que sale de dos enteros, siempre el mismo. */
export function ruido(a: number, b: number): number {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function estampar(f: Figura, paleta: Paleta, fabrica: Fabrica): readonly Hoja[] {
  return f.cuadros.map((cuadro) => {
    const hoja = fabrica(f.ancho, f.alto);
    const t = trazoEn(hoja.pincel, paleta);
    cuadro.forEach((renglon, y) => {
      for (let x = 0; x < f.ancho; x++) {
        const tinta = f.tintas[renglon[x]!];
        if (tinta) t(tinta, x, y, 1, 1);
      }
    });
    return hoja;
  });
}

type Hojas = readonly Hoja[];
export interface Taller {
  readonly paleta: Paleta;
  readonly fabrica: Fabrica;
  readonly pac: readonly Hojas[];
  readonly pacMuere: Hojas;
  readonly gorra: Hojas;
  readonly supers: Readonly<Record<Quien, Hojas>>;
  readonly asustadas: Readonly<Record<Quien, readonly Hojas[]>>;
  readonly ojos: Hojas;
  readonly mono: Hojas;
  readonly ojoDeVidrio: Hojas;
  readonly regalos: Readonly<Record<string, Hojas>>;
  /** Los pisos ya pintados: el de siempre y el del destello. Se llenan a medida que se entra. */
  readonly pisos: Map<string, Hoja>;
}

export function armarTaller(paleta: Paleta, fabrica: Fabrica): Taller {
  const e = (f: Figura): Hojas => estampar(f, paleta, fabrica);
  return {
    paleta,
    fabrica,
    pac: PAC.map(e),
    pacMuere: e(PAC_MUERE),
    gorra: e(GORRA_SOLA),
    supers: Object.fromEntries(QUIENES.map((q) => [q, e(SUPERS[q])])) as Record<Quien, Hojas>,
    asustadas: Object.fromEntries(QUIENES.map((q) => [q, ASUSTADAS[q].map(e)])) as unknown as Record<Quien, Hojas[]>,
    ojos: e(OJOS),
    mono: e(MONO),
    ojoDeVidrio: e(OJO_DE_VIDRIO),
    regalos: Object.fromEntries(Object.entries(REGALOS).map(([k, f]) => [k, e(f)])),
    pisos: new Map(),
  };
}

// ---- El laberinto ----------------------------------------------------------------------------

/** Cuánto se mete el pasillo en la pared. */
const METE = 2;

/** Un adorno de 6 de alto por piso, para el lomo de las paredes: lo que hay colgado ahí. */
const ADORNOS: Readonly<Record<IdPiso, { readonly tintas: Readonly<Record<string, Tinta>>; readonly dibujo: readonly string[] }>> = {
  // Las llaves de las piezas.
  hall: { tintas: { O: 'oro', o: 'oro-sombra' }, dibujo: ['.OO........', 'O..OOOOOOO.', 'O..O...O.O.', '.OO....o.o.'] },
  // Una corchea.
  salon: { tintas: { O: 'borde-salon', o: 'oro-sombra' }, dibujo: ['..OOOO.', '..O..O.', '.oO.oO.', '.oo.oo.'] },
  // Un sartén.
  cocina: { tintas: { G: 'gris', g: 'gris-sombra', M: 'madera-luz' }, dibujo: ['GGGGG.....', 'GgggGMMMMM', 'GgggG.....', '.GGG......'] },
  // Los palos de la baraja.
  casino: { tintas: { R: 'rojo', N: 'blanco' }, dibujo: ['R.R...N..', 'RRR..NNN.', '.R...NNN.', '......N..'] },
  // Una cama con su almohada.
  habitaciones: { tintas: { W: 'blanco', V: 'borde-habitaciones', M: 'madera-luz' }, dibujo: ['M.........', 'MWWVVVVVV.', 'MWWVVVVVVM', 'M........M'] },
  // Un cuadro como el de la tapa: el marco colorado y adentro la noche.
  galeria: { tintas: { R: 'rojo', N: 'noche', L: 'luna', M: 'oro' }, dibujo: ['RRRRRRRR', 'RNNNNLNR', 'RNMNNNNR', 'RRRRRRRR'] },
  // La ropa tendida.
  azotea: { tintas: { G: 'gris', W: 'blanco', V: 'ladrido', L: 'rayo' }, dibujo: ['GGGGGGGGGGG', '.WWW.VV.LL.', '.WWW.VV.LL.', '..W...V.L..'] },
};

function pintarPiso(t: Trazo, plano: Plano, id: IdPiso, destello: boolean): void {
  const deTinta = (cual: 'papel' | 'mota' | 'borde' | 'suelo' | 'raya'): Tinta => `${cual}-${id}`;
  const abierta = new Uint8Array(ANCHO * ALTO);
  for (let f = 0; f < FILAS; f++) {
    for (let c = 0; c < COLS; c++) {
      if (plano.terreno[indice(c, f)] === 'pared') continue;
      const puerta = plano.terreno[indice(c, f)] === 'puerta';
      const my = puerta ? 0 : METE;
      for (let y = Math.max(0, f * CELDA - my); y < Math.min(ALTO, (f + 1) * CELDA + my); y++) {
        for (let x = Math.max(0, c * CELDA - METE); x < Math.min(ANCHO, (c + 1) * CELDA + METE); x++) abierta[y * ANCHO + x] = 1;
      }
    }
  }
  const libre = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < ANCHO && y < ALTO && abierta[y * ANCHO + x] === 1;

  t(deTinta('suelo'), 0, 0, ANCHO, ALTO);
  for (let y = 0; y < ALTO; y++) {
    for (let x = 0; x < ANCHO; x++) {
      if (libre(x, y)) {
        // El suelo: baldosas en la cocina y la azotea, alfombra en lo demás.
        const c = Math.floor(x / CELDA);
        const f = Math.floor(y / CELDA);
        const raya = id === 'cocina' || id === 'azotea' ? (c + f) % 2 === 0 : (x + y) % 6 === 0;
        if (raya) t(deTinta('raya'), x, y, 1, 1);
        continue;
      }
      const cruz = Number(libre(x - 1, y)) + Number(libre(x + 1, y)) + Number(libre(x, y - 1)) + Number(libre(x, y + 1));
      const punta = libre(x - 1, y - 1) || libre(x + 1, y - 1) || libre(x - 1, y + 1) || libre(x + 1, y + 1);
      // La esquina de afuera se redondea; la moldura va pegada al pasillo.
      if (cruz >= 2) continue;
      if (cruz === 1 || punta) {
        t(destello ? 'blanco' : deTinta('borde'), x, y, 1, 1);
        continue;
      }
      t(deTinta(ruido(x, y) < 0.17 ? 'mota' : 'papel'), x, y, 1, 1);
    }
  }

  // Los adornos: en el lomo de las paredes acostadas, uno cada tanto y nunca pegados.
  const adorno = ADORNOS[id];
  const ancho = adorno.dibujo[0]!.length;
  const alto = adorno.dibujo.length;
  const espacio = (x0: number, y0: number): boolean => {
    for (let y = y0 - 1; y <= y0 + alto; y++) for (let x = x0 - 2; x <= x0 + ancho + 1; x++) if (x < 0 || x >= ANCHO || libre(x, y)) return false;
    return true;
  };
  for (let f = 1; f < FILAS - 1; f++) {
    let desde = -1;
    for (let c = 0; c <= COLS; c++) {
      const pared = c < COLS && plano.terreno[indice(c, f)] === 'pared';
      if (pared && desde < 0) desde = c;
      if (pared || desde < 0) continue;
      const medio = ((desde + c) * CELDA) / 2;
      const x0 = Math.round(medio - ancho / 2);
      const y0 = Math.round(f * CELDA + CELDA / 2 - alto / 2);
      if (c - desde >= 2 && c - desde < COLS && espacio(x0, y0)) {
        adorno.dibujo.forEach((r, y) => [...r].forEach((ch, x) => adorno.tintas[ch] && t(adorno.tintas[ch], x0 + x, y0 + y, 1, 1)));
      }
      desde = -1;
    }
  }

  // El ascensor: la jaula, con su luz prendida.
  const x = (EJE - 1) * CELDA - METE;
  const y = 9 * CELDA - METE;
  t('noche', x, y, CELDA * 3 + METE * 2, CELDA + METE * 2);
  for (let i = 4; i < CELDA * 3 + METE * 2; i += 8) t('gris-sombra', x + i, y, 1, CELDA + METE * 2);
  t('oro', EJE * CELDA + 3, y, 6, 1);
}

function pisoPintado(taller: Taller, id: IdPiso, mitades: readonly string[], destello: boolean): Hoja {
  const clave = destello ? `${id}!` : id;
  let hoja = taller.pisos.get(clave);
  if (!hoja) {
    hoja = taller.fabrica(ANCHO, ALTO);
    pintarPiso(trazoEn(hoja.pincel, taller.paleta), armarPlano(mitades), id, destello);
    taller.pisos.set(clave, hoja);
  }
  return hoja;
}

// ---- Un cuadro ---------------------------------------------------------------------------------

export interface Opciones {
  /** Con movimiento reducido: nada late, nada titila, no llueve. Lo que se juega se mueve igual. */
  readonly quieto: boolean;
}

/** Pinta centrado, y otra vez del otro lado si está saliendo por la boca. */
function poner(p: Pincel, hoja: Hoja, q: { x: number; y: number }, dy = 0): void {
  const x = Math.round(q.x - hoja.ancho / 2);
  const y = Math.round(q.y - hoja.alto / 2 + dy);
  p.drawImage(hoja.lienzo, x, y);
  if (x < 0) p.drawImage(hoja.lienzo, x + ANCHO, y);
  else if (x + hoja.ancho > ANCHO) p.drawImage(hoja.lienzo, x - ANCHO, y);
}

/** Escribe un número centrado, con su borde oscuro para que se lea sobre cualquier cosa. */
export function numero(t: Trazo, n: number, x: number, y: number, tinta: Tinta): void {
  const texto = String(n);
  const x0 = Math.round(x - (texto.length * 4 - 1) / 2);
  for (const [dx, dy, cual] of [[-1, 0, 'negro'], [1, 0, 'negro'], [0, -1, 'negro'], [0, 1, 'negro'], [0, 0, tinta]] as const) {
    [...texto].forEach((ch, i) =>
      NUMEROS[ch]!.forEach((bits, f) => {
        for (let b = 0; b < 3; b++) if (bits & (4 >> b)) t(cual, x0 + i * 4 + b + dx, Math.round(y) - 2 + f + dy, 1, 1);
      }),
    );
  }
}

export function pintarCuadro(p: Pincel, taller: Taller, m: Mundo, { quieto }: Opciones): void {
  const t = trazoEn(p, taller.paleta);
  const piso = pisoDe(m);
  p.globalAlpha = 1;
  if (m.fase === 'ascensor' || m.fase === 'ganado') {
    if (m.piso + 1 >= m.hotel.pisos.length) pintarFinal(p, t, m, quieto);
    else pintarAscensor(t, m, piso.quien, quieto);
    return;
  }

  const destello = m.fase === 'limpio' && !quieto && Math.floor(m.espera / 12) % 2 === 1;
  p.drawImage(pisoPintado(taller, piso.id as IdPiso, piso.plano, destello).lienzo, 0, 0);
  if (piso.id === 'azotea' && !quieto) llover(t, m.cuadro);

  // Los redonditos de ricota y los ojos de vidrio.
  const late = quieto ? 0 : Math.floor(m.cuadro / 14) % 2;
  m.comida.forEach((que, n) => {
    if (que === 'nada') return;
    const x = centro(n % COLS);
    const y = centro(Math.floor(n / COLS));
    if (que === 'ojo') return poner(p, taller.ojoDeVidrio[late]!, { x, y });
    t('ricota', x - 1, y - 1, 3, 2);
    t('ricota-sombra', x - 1, y + 1, 3, 1);
  });

  // La puerta del ascensor: una reja dorada. Se corre cuando pasa una.
  const pasa = m.supers.some((s) => (s.estado === 'saliendo' || s.estado === 'entrando') && Math.abs(s.y - centro(8)) < 13);
  if (!pasa) for (let i = 0; i < 16; i += 3) t(i % 2 ? 'oro-sombra' : 'oro', EJE * CELDA - 2 + i, 8 * CELDA + 4, 1, 5);
  t('oro', EJE * CELDA - 2, 8 * CELDA + 3, 16, 1);
  t('oro-sombra', EJE * CELDA - 2, 8 * CELDA + 9, 16, 1);

  const regalo = { x: centro(EJE), y: centro(FILA_REGALO) };
  // Se está por ir: titila. Quieto, se queda firme hasta el final.
  if (m.regalo > 0 && (quieto || m.regalo > 120 || Math.floor(m.regalo / 8) % 2 === 0)) poner(p, taller.regalos[piso.regalo.figura]![0]!, regalo);
  if (m.cobrado > 0) numero(t, piso.regalo.valor, regalo.x, regalo.y, 'rubia');

  if (m.mono) {
    const salta = quieto ? 0 : -Math.abs(Math.round(Math.sin(m.cuadro / 5) * 2));
    poner(p, taller.mono[Math.floor(m.cuadro / 8) % 2]!, m.mono, salta);
  }

  if (m.fase === 'muere') {
    pintarMuerte(p, taller, m);
    return;
  }
  if (m.fase !== 'mordida') pintarPac(p, taller, m);
  if (m.fase !== 'limpio') for (const s of m.supers) pintarSuper(p, taller, m, s, quieto);
  if (m.mordida) numero(t, m.mordida.valor, m.mordida.x, m.mordida.y, 'rayo');
}

function pintarPac(p: Pincel, taller: Taller, m: Mundo): void {
  const cuadros = taller.pac[m.pac.dir]!;
  const boca = m.pac.quieto || m.fase !== 'jugando' ? 1 : [0, 1, 2, 1][Math.floor(m.cuadro / 3) % 4]!;
  // Después de que el mono paga, un rato no te toca nadie: se ve en que titila.
  if (m.gracia > 0 && Math.floor(m.gracia / 6) % 2 === 1) p.globalAlpha = 0.45;
  poner(p, cuadros[boca]!, m.pac);
  p.globalAlpha = 1;
}

function pintarSuper(p: Pincel, taller: Taller, m: Mundo, s: Mundo['supers'][number], quieto: boolean): void {
  const pies = Math.floor(m.cuadro / 9) % 2;
  // En el ascensor esperan flotando.
  const flota = s.estado === 'casa' && !quieto ? Math.round(Math.sin(m.cuadro / 12 + QUIENES.indexOf(s.quien) * 2)) : 0;
  const donde: Movil = s;
  if (s.estado !== 'ojos' && s.estado !== 'entrando') {
    if (s.asustada) {
      const avisa = m.hambre < 120 && Math.floor(m.hambre / (quieto ? 30 : 12)) % 2 === 1;
      poner(p, taller.asustadas[s.quien][avisa ? 1 : 0]![pies]!, donde, flota - 2);
      return;
    }
    poner(p, taller.supers[s.quien][pies]!, donde, flota - 2);
  }
  poner(p, taller.ojos[s.dir]!, donde, flota - 2);
}

function pintarMuerte(p: Pincel, taller: Taller, m: Mundo): void {
  const van = ESPERA.muere - m.espera;
  if (van < 18) {
    pintarPac(p, taller, m);
    for (const s of m.supers) pintarSuper(p, taller, m, s, true);
    return;
  }
  const n = Math.floor((van - 18) / 8);
  if (n < taller.pacMuere.length) poner(p, taller.pacMuere[n]!, m.pac);
  // Lo último que queda es la gorra, que cae despacito.
  else poner(p, taller.gorra[0]!, m.pac, Math.min(5, (van - 66) / 3));
}

/** La tormenta de la azotea: pocas gotas, finas y siempre para el mismo lado. */
function llover(t: Trazo, cuadro: number): void {
  for (let i = 0; i < 26; i++) {
    const y = (ruido(i, 3) * ALTO + cuadro * (2.2 + ruido(i, 5))) % ALTO;
    const x = (ruido(i, 9) * ANCHO + ANCHO - y / 4) % ANCHO;
    t('lluvia', x, y, 1, 3);
  }
}

// ---- El viaje en ascensor ------------------------------------------------------------------------

/** Se abren las puertas del ascensor y ahí está el del piso, tocando. */
function pintarAscensor(t: Trazo, m: Mundo, quien: string, quieto: boolean): void {
  const id = pisoDe(m).id as IdPiso;
  const van = ESPERA.ascensor - m.espera;
  t(`papel-${id}`, 0, 0, ANCHO, ALTO);
  for (let i = 0; i < 700; i++) t(`mota-${id}`, ruido(i, 1) * ANCHO, ruido(i, 2) * 214, 1, 1);
  // El zócalo y la alfombra.
  t(`borde-${id}`, 0, 212, ANCHO, 2);
  t(`suelo-${id}`, 0, 214, ANCHO, ALTO - 214);
  for (let x = 0; x < ANCHO; x += 12) t(`raya-${id}`, x, 214, 6, ALTO - 214);

  // El cuadrante: una lamparita por piso y prendidas las que ya se subieron.
  const pisos = m.hotel.pisos.length;
  t('oro-sombra', 52, 12, 124, 18);
  t('noche', 54, 14, 120, 14);
  for (let i = 0; i < pisos; i++) {
    const prendida = i <= m.piso || (i === m.piso + 1 && (quieto || Math.floor(van / 16) % 2 === 0));
    t(prendida ? 'oro' : 'gris-sombra', 60 + i * 16, 18, 8, 6);
  }

  // El marco y lo de adentro.
  t(`borde-${id}`, 40, 40, 148, 174);
  t('negro', 44, 44, 140, 170);
  t('madera', 48, 48, 132, 166);
  for (let x = 56; x < 180; x += 16) t('madera-luz', x, 48, 1, 134);
  t('madera-luz', 48, 180, 132, 3);
  t('gris-sombra', 48, 196, 132, 18);
  t('luna', 96, 48, 36, 4);

  const paso = quieto ? 0 : Math.floor(van / 12) % 2;
  pintarPersona((tinta, x, y, w, h) => t(tinta, 66 + x * 4, 52 + y * 4, w * 4, h * 4), quien, paso);

  // Las puertas se corren al llegar y se cierran al irse. Quieto, ya están abiertas.
  const abre = quieto ? 1 : Math.min(1, Math.max(0, (van - 14) / 26)) * Math.min(1, Math.max(0, m.espera / 22));
  const hoja = Math.round(70 * (1 - abre));
  for (const [x, w] of [[44, hoja], [184 - hoja, hoja]] as const) {
    if (w <= 0) continue;
    t('gris', x, 44, w, 170);
    for (let i = 6; i < w; i += 10) t('gris-sombra', x + i, 44, 2, 170);
  }
  if (hoja > 0) {
    t('oro', 44 + hoja - 2, 120, 2, 18);
    t('oro', 184 - hoja, 120, 2, 18);
  }
}

/** Después de la azotea no hay más pisos: están los siete arriba, tocando de noche. */
function pintarFinal(p: Pincel, t: Trazo, m: Mundo, quieto: boolean): void {
  t('noche', 0, 0, ANCHO, ALTO);
  for (let i = 0; i < 90; i++) t(i % 7 === 0 ? 'luna' : 'mota-azotea', ruido(i, 4) * ANCHO, ruido(i, 6) * 98, 1, 1);
  for (let dy = -13; dy <= 13; dy++) {
    const a = Math.round(Math.sqrt(169 - dy * dy));
    t('luna', 188 - a, 30 + dy, a * 2, 1);
  }
  // Un pac-man en la luna, por si quedaba alguna duda.
  for (let i = 0; i < 12; i++) t('noche', 189 + i, 30 - Math.floor(i * 0.7), 1, 1 + 2 * Math.floor(i * 0.7));
  t('mota-azotea', 0, 98, ANCHO, 3);
  for (let x = 4; x < ANCHO; x += 14) t('papel-azotea', x, 84, 2, 14);
  t('papel-azotea', 0, 82, ANCHO, 2);
  t('papel-azotea', 0, 101, ANCHO, ALTO - 101);
  for (let i = 0; i < 260; i++) t('mota-azotea', ruido(i, 11) * ANCHO, 102 + ruido(i, 12) * 150, 2, 1);
  const paso = (i: number): number => (quieto ? 0 : Math.floor((m.cuadro + i * 5) / 12) % 2);
  m.hotel.pisos.forEach((piso, i) => {
    const atras = i < 4;
    const x = atras ? 8 + i * 54 : 26 + (i - 4) * 62;
    const y = atras ? 58 : 128;
    pintarPersona((tinta, a, b, w, h) => t(tinta, x + a * 2, y + b * 2, w * 2, h * 2), piso.quien, paso(i));
  });
  p.globalAlpha = 1;
}

/** Un pac-man suelto, para las vidas del marcador. */
export function pintarVida(p: Pincel, taller: Taller): void {
  p.clearRect(0, 0, 16, 16);
  p.drawImage(taller.pac[3]![1]!.lienzo, 0, 0);
}


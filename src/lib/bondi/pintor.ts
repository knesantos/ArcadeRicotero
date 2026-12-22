/**
 * El pintor de "Último bondi a Finisterre" (`D-94`): todo lo que se ve adentro del tubo.
 *
 * **No decide nada.** Lee el mundo (`mundo.ts`) y lo dibuja: el cielo, los edificios del fondo,
 * las fachadas, la vereda, los bichos, el bondi, la lluvia. Si este archivo se equivoca, la
 * partida se ve mal pero se juega igual.
 *
 * Tres reglas, las tres de `D-41` y de `.claude/rules/diseno-marca.md`:
 *
 * 1. **Ni un hex.** Cada color es un nombre de `tintas.ts`, que es un `--bn-*` de `tokens.css`.
 *    `pintor.test.ts` pinta todo contra un pincel de mentira y falla si aparece otra cosa.
 * 2. **Ni una fuente.** Lo que se lee adentro del área (el cartel del kiosco, el destino del
 *    bondi, los puntos que saltan) es dibujo: la letra de 3 × 5 de `figuras.ts`. Y las palabras
 *    no viven acá: llegan de `copy.ts`, que es donde `voz.test.ts` las audita.
 * 3. **Ni un `document`.** La hoja en blanco la fabrica la isla y la pasa (`Fabrica`); acá solo
 *    se llenan rectángulos. Por eso se puede pintar en Node.
 *
 * Lo quieto (cielo, fondo, cuadra) se pinta una vez por nivel en hojas aparte y después se
 * copia; lo que se mueve se pinta en cada cuadro.
 */

import {
  ALTO,
  ALTO_ZUMBA,
  ANCHO_ZUMBA,
  FILAS,
  LARGO_BONDI,
  TILE,
  cajaDe,
  faseDelRayo,
  vientoEn,
  pielDe,
  type Bicho,
  type Clima,
  type Mundo,
  type Nivel,
} from './mundo.ts';
import { CON_TILDE, CUADRO_ZUMBA, FIGURAS, LETRA, anchoDeTexto, type Figura } from './figuras.ts';
import type { Paleta, Tinta } from './tintas.ts';

// ---- Con qué se pinta ------------------------------------------------------------------

/** Lo único que este archivo le pide a un contexto de canvas. */
export type Pincel = Pick<CanvasRenderingContext2D, 'fillStyle' | 'globalAlpha' | 'fillRect' | 'clearRect' | 'drawImage'>;

/** Una hoja ya pintada, o por pintar: su canvas y su pincel. */
export interface Hoja {
  readonly lienzo: CanvasImageSource;
  readonly pincel: Pincel;
  readonly ancho: number;
  readonly alto: number;
}

export type Fabrica = (ancho: number, alto: number) => Hoja;

/** Las palabras de los carteles. Las trae la isla desde `copy.ts`. */
export interface Carteles {
  readonly kiosco: string;
  readonly bar: string;
  readonly verduleria: string;
  readonly obra: string;
  readonly bondi: string;
  readonly destino: string;
}

export type Trazo = (tinta: Tinta, x: number, y: number, w: number, h: number) => void;

export interface Obra {
  readonly t: Trazo;
  readonly pincel: Pincel;
  readonly paleta: Paleta;
  readonly carteles: Carteles;
}

export function obraEn(pincel: Pincel, paleta: Paleta, carteles: Carteles, corrimiento = 0): Obra {
  const t: Trazo = (tinta, x, y, w, h) => {
    pincel.fillStyle = paleta[tinta];
    pincel.fillRect(Math.round(x) - corrimiento, Math.round(y), w, h);
  };
  return { t, pincel, paleta, carteles };
}

/** Un número entre 0 y 1 que sale de dos enteros, siempre el mismo. Acá no hay azar de verdad. */
export function azar(a: number, b = 0): number {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function disco(t: Trazo, tinta: Tinta, cx: number, cy: number, r: number): void {
  for (let dy = -r; dy <= r; dy++) {
    const a = Math.round(Math.sqrt(r * r - dy * dy));
    t(tinta, cx - a, cy + dy, a * 2 + 1, 1);
  }
}

/** Escribe con la letra de 3 × 5. `escala` 2 la dobla, para los carteles grandes. */
export function escribir(t: Trazo, texto: string, x: number, y: number, tinta: Tinta, escala = 1): void {
  let cx = x;
  for (const crudo of texto.toUpperCase()) {
    const sinTilde = CON_TILDE[crudo];
    const glifo = LETRA[sinTilde ?? crudo];
    if (glifo) {
      for (let f = 0; f < 5; f++) {
        for (let b = 0; b < 3; b++) if (glifo[f]! & (4 >> b)) t(tinta, cx + b * escala, y + f * escala, escala, escala);
      }
      if (sinTilde) t(tinta, cx + escala, y - 2 * escala, escala, escala);
    }
    cx += 4 * escala;
  }
}

function anchoEscrito(texto: string, escala = 1): number {
  return anchoDeTexto(texto) * escala;
}

// ---- Las estampas: los muñecos ya armados ----------------------------------------------

export interface Estampa {
  readonly ancho: number;
  readonly alto: number;
  readonly cuadros: readonly Hoja[];
  readonly espejo: readonly Hoja[];
}

function estampar(figura: Figura, paleta: Paleta, fabrica: Fabrica): Estampa {
  const armar = (cuadro: readonly string[], espejado: boolean): Hoja => {
    const hoja = fabrica(figura.ancho, figura.alto);
    for (let y = 0; y < figura.alto; y++) {
      const renglon = cuadro[y] ?? '';
      for (let x = 0; x < figura.ancho; x++) {
        const ch = renglon[x] ?? '.';
        if (ch === '.') continue;
        const tinta = figura.tintas[ch];
        if (!tinta) continue;
        hoja.pincel.fillStyle = paleta[tinta];
        hoja.pincel.fillRect(espejado ? figura.ancho - 1 - x : x, y, 1, 1);
      }
    }
    return hoja;
  };
  return {
    ancho: figura.ancho,
    alto: figura.alto,
    cuadros: figura.cuadros.map((c) => armar(c, false)),
    espejo: figura.cuadros.map((c) => armar(c, true)),
  };
}

// ---- El taller: lo que se arma una sola vez --------------------------------------------

export interface Taller {
  readonly paleta: Paleta;
  readonly fabrica: Fabrica;
  readonly carteles: Carteles;
  readonly estampas: Readonly<Record<string, Estampa>>;
  readonly bondi: Hoja;
}

export function armarTaller(paleta: Paleta, fabrica: Fabrica, carteles: Carteles): Taller {
  const estampas: Record<string, Estampa> = {};
  for (const [nombre, figura] of Object.entries(FIGURAS)) estampas[nombre] = estampar(figura, paleta, fabrica);
  return { paleta, fabrica, carteles, estampas, bondi: armarBondi(paleta, fabrica, carteles) };
}

// ---- El cielo --------------------------------------------------------------------------

/** Llueve en dos de los siete climas. En los otros el cielo está abierto. */
function llueve(clima: Clima): boolean {
  return clima === 'chaparron' || clima === 'tormenta';
}

/** Los dos climas con el sol asomando: el último barrio y la costanera. */
function aclara(clima: Clima): boolean {
  return clima === 'amanecer' || clima === 'viento';
}

export function pintarCielo(o: Obra, ancho: number, clima: Clima): void {
  const { t } = o;
  const bandas: readonly (readonly [Tinta, number])[] =
    aclara(clima)
      ? [
          ['alba-1', 0],
          ['alba-2', 40],
          ['alba-3', 78],
          ['alba-4', 110],
        ]
      : [
          ['noche-1', 0],
          ['noche-2', 42],
          ['noche-3', 86],
          ['noche-4', 122],
        ];
  for (const [tinta, y] of bandas) t(tinta, 0, y, ancho, ALTO - y);
  // Entre banda y banda, una trama: el cielo baja en escalones de imprenta, no en degradé.
  for (let i = 1; i < bandas.length; i++) {
    const [tinta, borde] = bandas[i]!;
    for (let y = borde - 8; y < borde; y++) {
      const cerca = y >= borde - 3;
      for (let x = (y % 2) * 2; x < ancho; x += cerca ? 2 : 4) t(tinta, x + (cerca ? y % 2 : 0), y, 1, 1);
    }
  }

  const cuantas: Readonly<Record<Clima, number>> = {
    noche: 0.5,
    chaparron: 0.12,
    tormenta: 0,
    // Sin una luz prendida en el barrio, es la única vez que se ven todas.
    apagon: 0.9,
    madrugada: 0.3,
    amanecer: 0.1,
    viento: 0.06,
  };
  const estrellas = Math.round(ancho * cuantas[clima]);
  // Al amanecer quedan las de arriba, las últimas en apagarse.
  const hasta = aclara(clima) ? 34 : 112;
  for (let i = 0; i < estrellas; i++) {
    const x = Math.floor(azar(i, 11) * ancho);
    const y = Math.floor(azar(i, 12) * hasta);
    const r = azar(i, 13);
    t(r > 0.7 ? 'estrella' : aclara(clima) ? 'alba-2' : 'noche-4', x, y, 1, 1);
    if (r > 0.94) {
      t('estrella', x - 1, y, 3, 1);
      t('estrella', x, y - 1, 1, 3);
    }
  }

  if (aclara(clima)) {
    // El sol todavía no salió: asoma atrás de los edificios y raya el cielo de al lado.
    const cx = Math.floor(ancho * 0.66);
    const cy = 126;
    for (let y = cy - 30; y < cy; y += 3) {
      const medio = Math.round(Math.sqrt(Math.max(0, 34 * 34 - (cy - y) * (cy - y))));
      for (let x = cx - medio - 22; x < cx + medio + 22; x += 4) t('alba-4', x + ((y / 3) % 2) * 2, y, 2, 1);
    }
    disco(t, 'sol', cx, cy, 19);
    disco(t, 'sol-luz', cx, cy, 12);
    // Dos nubes largas, de las que quedan después de una tormenta, con la panza encendida.
    for (let i = 0; i < 4; i++) {
      const x = Math.floor(azar(i, 41) * ancho) - 20;
      const y = 52 + i * 11;
      const largo = 34 + Math.floor(azar(i, 42) * 40);
      t('alba-2', x, y, largo, 3);
      t('alba-2', x + 6, y - 2, largo - 16, 2);
      t('alba-4', x + 3, y + 3, largo - 8, 1);
    }
  } else if (clima !== 'tormenta' && clima !== 'apagon') {
    const baja = clima === 'madrugada';
    const cx = Math.floor(ancho * (baja ? 0.2 : 0.74));
    const cy = clima === 'noche' ? 30 : baja ? 58 : 36;
    // El halo, en trama.
    for (let a = 0; a < 48; a++) {
      const ang = (a / 48) * Math.PI * 2;
      t('noche-3', cx + Math.round(Math.cos(ang) * 15), cy + Math.round(Math.sin(ang) * 15), 1, 1);
      if (a % 2 === 0) t('noche-3', cx + Math.round(Math.cos(ang) * 18), cy + Math.round(Math.sin(ang) * 18), 1, 1);
    }
    disco(t, 'luna', cx, cy, 10);
    disco(t, 'luna-sombra', cx - 4, cy - 3, 2);
    disco(t, 'luna-sombra', cx + 3, cy + 4, 2);
    t('luna-sombra', cx + 4, cy - 5, 2, 2);
    t('luna-sombra', cx - 5, cy + 4, 2, 1);
  }

  if (clima === 'madrugada') {
    // Después de la tormenta, la niebla se queda a la altura de las terrazas: rayas ralas.
    for (let y = 92; y < 132; y += 2) {
      const densidad = y < 104 ? 9 : y < 118 ? 6 : 4;
      for (let x = Math.floor(azar(y, 51) * densidad); x < ancho; x += densidad + Math.floor(azar(x, y) * 5)) {
        t('niebla', x, y, 3 + Math.floor(azar(x + 7, y) * 6), 1);
      }
    }
  }

  if (llueve(clima)) {
    // El techo de nubes: una panza por cada tanto, con el borde de abajo a los tumbos.
    const techo = clima === 'tormenta' ? 30 : 14;
    t('nube', 0, 0, ancho, techo);
    for (let x = -8; x < ancho + 12; x += 11) {
      const r = 6 + Math.floor(azar(x, 21) * 6);
      disco(t, 'nube', x, techo - 2 + Math.floor(azar(x, 22) * 5), r);
    }
    for (let x = 0; x < ancho; x += 23) {
      const y = techo + 3 + Math.floor(azar(x, 23) * 5);
      t('nube-luz', x + 2, y, 9 + Math.floor(azar(x, 24) * 8), 1);
      t('nube-luz', x + 5, y - 5, 5, 1);
    }
    if (clima === 'chaparron') {
      for (let i = 0; i < 3; i++) {
        const x = Math.floor(azar(i, 31) * ancho);
        const y = 44 + i * 13;
        t('nube', x, y + 3, 44, 5);
        disco(t, 'nube', x + 10, y + 3, 5);
        disco(t, 'nube', x + 24, y + 1, 7);
        disco(t, 'nube', x + 36, y + 4, 4);
        t('nube-luz', x + 6, y + 7, 26, 1);
      }
    }
  }
}

// ---- Los edificios del fondo -----------------------------------------------------------

/** El ancho de la tira del fondo: se repite, así que el último edificio cierra justo. */
const ANCHO_LEJOS = 256;

/** La costanera no tiene edificios atrás: tiene el mar, y el murallón que lo ataja. */
function pintarMarDeLejos(o: Obra, capa: 0 | 1): void {
  const { t } = o;
  if (capa === 0) {
    t('mar', 0, 112, ANCHO_LEJOS, ALTO - 112);
    t('alba-4', 0, 112, ANCHO_LEJOS, 1);
    for (let y = 115; y < 140; y += 5) t('mar-sombra', 0, y, ANCHO_LEJOS, 2);
    for (let i = 0; i < 34; i++) t(i % 4 === 0 ? 'sol-luz' : 'mar-luz', Math.floor(azar(i, 81) * (ANCHO_LEJOS - 5)), 114 + Math.floor(azar(i, 82) * 22), 2 + (i % 3), 1);
    return;
  }
  t('tinta', 0, 131, ANCHO_LEJOS, 1);
  t('revoque-luz', 0, 132, ANCHO_LEJOS, 2);
  t('revoque', 0, 134, ANCHO_LEJOS, ALTO - 134);
  for (let x = 12; x < ANCHO_LEJOS; x += 32) t('revoque-sombra', x, 134, 1, 10);
}

function pintarLejos(o: Obra, capa: 0 | 1, clima: Clima): void {
  if (clima === 'viento') return pintarMarDeLejos(o, capa);
  const { t } = o;
  const base = capa === 0 ? 134 : 152;
  const tinta: Tinta = capa === 0 ? 'lejos-1' : 'lejos-2';
  let x = 0;
  let i = 0;
  while (x < ANCHO_LEJOS) {
    const w = Math.min(ANCHO_LEJOS - x, 15 + Math.floor(azar(i, capa * 7 + 1) * 24));
    const h = (capa === 0 ? 44 : 22) + Math.floor(azar(i, capa * 7 + 2) * (capa === 0 ? 52 : 36));
    const y = base - h;
    t(tinta, x, y, w, ALTO - y);
    for (let wy = y + 4; wy < base - 5; wy += 7) {
      for (let wx = x + 3; wx < x + w - 3; wx += 5) {
        const r = azar(wx * 31 + wy, i + capa * 100);
        if (r < 0.1 && clima !== 'apagon') t(r < 0.02 ? 'ventana-fria' : capa === 0 ? 'ambar' : 'ventana', wx, wy, 2, 2);
      }
    }
    const r = azar(i, 9 + capa);
    if (r > 0.62 && w > 17) {
      // El tanque de agua.
      t(tinta, x + 4, y - 6, 7, 6);
      t(tinta, x + 5, y - 8, 5, 2);
    } else if (r < 0.2) {
      t(tinta, x + w - 5, y - 13, 1, 13);
      t(tinta, x + w - 7, y - 10, 5, 1);
    }
    x += w;
    i++;
  }
}

// ---- Las fachadas ----------------------------------------------------------------------

/** Dónde pisa la gente: la y de la vereda. Las fachadas bajan hasta acá. */
const SUELO = (FILAS - 2) * TILE;

const ANCHO_FACHADA: Readonly<Record<string, number>> = {
  casa: 128,
  kiosco: 96,
  persiana: 112,
  edificio: 144,
  bar: 128,
  baldio: 112,
  verduleria: 112,
  obra: 128,
  // Nada: el cielo abierto que se ve desde una terraza, o el mar desde la costanera.
  cielo: 128,
};

function ventana(o: Obra, x: number, y: number, w: number, h: number, prendida: boolean, reja: boolean): void {
  const { t } = o;
  t('tinta', x - 1, y - 1, w + 2, h + 2);
  if (prendida) {
    t('ambar', x, y, w, h);
    t('ventana', x + 2, y + 2, w - 4, h - 4);
    // La cortina.
    t('ambar-luz', x + 2, y + 2, Math.floor(w / 3), h - 4);
  } else {
    t('noche-2', x, y, w, h);
    t('noche-3', x + 2, y + 2, 3, h - 6);
  }
  t('tinta', x + Math.floor(w / 2), y, 1, h);
  if (reja) {
    for (let rx = x + 3; rx < x + w; rx += 4) t('tinta', rx, y, 1, h);
    t('tinta', x, y + Math.floor(h / 3), w, 1);
    t('tinta', x, y + Math.floor((h * 2) / 3), w, 1);
  }
  t('muro-luz', x - 2, y + h + 1, w + 4, 2);
}

function casa(o: Obra, x: number, s: number): void {
  const { t } = o;
  const w = 128;
  const y = SUELO - 86;
  t('muro-2', x, y, w, 86);
  // La cornisa y la balaustrada de la terraza.
  for (let i = 5; i < w - 4; i += 6) t('muro-3', x + i, y - 8, 2, 8);
  t('muro-3', x + 2, y - 10, w - 4, 2);
  t('muro-luz', x + 2, y - 10, w - 4, 1);
  t('muro-3', x, y, w, 4);
  t('muro-luz', x, y, w, 1);
  t('muro-1', x, y + 4, w, 1);
  // El zócalo.
  t('muro-1', x, SUELO - 13, w, 13);
  t('muro-3', x, SUELO - 14, w, 1);
  // La puerta, de dos hojas, con banderola.
  const px = x + 12;
  t('tinta', px - 1, SUELO - 51, 24, 51);
  t('madera', px, SUELO - 50, 22, 50);
  t(azar(s, 3) > 0.5 ? 'ambar' : 'noche-2', px + 2, SUELO - 48, 18, 7);
  t('tinta', px + 10, SUELO - 48, 2, 7);
  for (const hx of [px + 2, px + 12]) {
    t('madera-luz', hx, SUELO - 38, 8, 14);
    t('madera-luz', hx, SUELO - 20, 8, 16);
    t('madera', hx + 2, SUELO - 36, 4, 10);
  }
  t('tinta', px + 10, SUELO - 40, 2, 40);
  t('ambar-luz', px + 8, SUELO - 22, 1, 3);
  // El escalón de mármol.
  t('cordon', px - 3, SUELO - 2, 28, 2);
  // Dos ventanas con reja.
  ventana(o, x + 50, SUELO - 62, 26, 36, azar(s, 1) > 0.5, true);
  ventana(o, x + 90, SUELO - 62, 26, 36, azar(s, 2) > 0.62, true);
  // La chapa del número.
  t('blanco', px + 26, SUELO - 44, 7, 5);
  t('jean', px + 27, SUELO - 43, 5, 3);
}

function kiosco(o: Obra, x: number, s: number): void {
  const { t } = o;
  const w = 96;
  const y = SUELO - 72;
  t('muro-2', x, y, w, 72);
  t('muro-3', x, y, w, 2);
  t('muro-1', x, SUELO - 10, w, 10);
  // El cartel.
  t('tinta', x + 5, y + 5, w - 10, 16);
  t('rojo', x + 6, y + 6, w - 12, 14);
  t('rojo-sombra', x + 6, y + 18, w - 12, 2);
  const palabra = o.carteles.kiosco;
  escribir(t, palabra, x + Math.floor((w - anchoEscrito(palabra, 2)) / 2), y + 8, 'blanco', 2);
  // La ventana prendida, con la mercadería y la reja.
  const vx = x + 12;
  const vy = y + 26;
  t('tinta', vx - 1, vy - 1, 74, 30);
  t('interior', vx, vy, 72, 28);
  const golosinas: readonly Tinta[] = ['rojo', 'celeste', 'amarillo', 'hoja-luz', 'rosa', 'blanco', 'violeta'];
  for (let fila = 0; fila < 3; fila++) {
    t('madera-luz', vx, vy + 8 + fila * 8, 46, 1);
    for (let i = 0; i < 11; i++) {
      const r = azar(s * 13 + fila, i);
      if (r < 0.14) continue;
      t(golosinas[Math.floor(r * golosinas.length)]!, vx + 2 + i * 4, vy + 4 + fila * 8, 3, 4);
    }
  }
  // El kiosquero, atrás de la reja.
  t('piel-sombra', vx + 54, vy + 7, 8, 8);
  t('pelo', vx + 54, vy + 5, 8, 3);
  t('jean-sombra', vx + 50, vy + 15, 16, 13);
  for (let rx = vx + 5; rx < vx + 72; rx += 6) t('tinta', rx, vy, 1, 28);
  t('tinta', vx, vy + 14, 72, 1);
  t('madera-luz', vx - 3, vy + 28, 78, 3);
  t('madera', vx - 3, vy + 31, 78, 1);
  // Un afiche abajo del mostrador.
  t('blanco', x + 18, SUELO - 22, 12, 9);
  t('rojo', x + 20, SUELO - 20, 8, 2);
  t('tinta', x + 20, SUELO - 17, 6, 1);
  t('amarillo', x + 60, SUELO - 24, 16, 11);
  t('tinta', x + 62, SUELO - 22, 12, 1);
  t('tinta', x + 62, SUELO - 19, 9, 1);
  t('tinta', x + 62, SUELO - 16, 11, 1);
}

function persianaDeLocal(o: Obra, x: number, s: number): void {
  const { t } = o;
  const w = 112;
  const y = SUELO - 80;
  t('muro-2', x, y, w, 80);
  t('muro-3', x, y, w, 3);
  t('muro-luz', x, y, w, 1);
  // El cartel viejo, despintado.
  t('muro-1', x + 8, y + 7, w - 16, 12);
  for (let i = 0; i < 9; i++) if (azar(s, i) > 0.4) t('muro-3', x + 14 + i * 9, y + 10, 6, 6);
  // La cortina metálica.
  const px = x + 10;
  const py = y + 24;
  t('tinta', px - 1, py - 1, 76, SUELO - py + 1);
  t('persiana', px, py, 74, SUELO - py);
  for (let ly = py + 2; ly < SUELO; ly += 3) t('persiana-sombra', px, ly, 74, 1);
  for (let ly = py; ly < SUELO; ly += 9) t('persiana-luz', px, ly, 74, 1);
  t('tinta', px + 36, SUELO - 6, 3, 4);
  // Una pintada, en dos trazos.
  const pintada: readonly (readonly [number, number, number, number])[] = [
    [8, 14, 2, 16],
    [8, 14, 10, 2],
    [16, 14, 2, 8],
    [8, 21, 10, 2],
    [22, 18, 2, 12],
    [22, 28, 8, 2],
    [34, 14, 2, 16],
    [34, 14, 9, 2],
    [34, 28, 9, 2],
    [41, 14, 2, 16],
    [48, 20, 12, 2],
    [52, 16, 2, 10],
  ];
  const color: Tinta = azar(s, 77) > 0.5 ? 'violeta-luz' : 'celeste';
  for (const [dx, dy, pw, ph] of pintada) t(color, px + dx, py + dy, pw, ph);
  // La puertita del costado.
  t('tinta', x + 90, SUELO - 45, 16, 45);
  t('persiana-sombra', x + 91, SUELO - 44, 14, 44);
  t('persiana', x + 93, SUELO - 40, 10, 14);
  t('persiana', x + 93, SUELO - 22, 10, 18);
  t('muro-1', x, SUELO - 8, 10, 8);
}

function edificio(o: Obra, x: number, s: number): void {
  const { t } = o;
  const w = 144;
  t('muro-1', x, 0, w, SUELO);
  t('muro-2', x, 0, 5, SUELO);
  t('muro-2', x + w - 5, 0, 5, SUELO);
  // Los pisos, de la planta baja para arriba.
  for (let piso = 0; piso < 5; piso++) {
    const y = SUELO - 76 - piso * 30;
    t('muro-2', x + 5, y + 22, w - 10, 2);
    for (let i = 0; i < 3; i++) {
      const vx = x + 14 + i * 44;
      const r = azar(s * 7 + piso, i);
      const tinta: Tinta = r > 0.72 ? 'ventana' : r > 0.62 ? 'ventana-fria' : 'noche-2';
      t('tinta', vx - 1, y - 1, 30, 20);
      t(tinta, vx, y, 28, 18);
      if (tinta === 'ventana') t('ambar', vx, y, 28, 5);
      if (tinta === 'noche-2') t('noche-3', vx + 2, y + 2, 4, 12);
      t('tinta', vx + 13, y, 2, 18);
      // La persiana a medio bajar.
      if (r < 0.3) {
        t('persiana-sombra', vx, y, 28, 9);
        for (let ly = y + 2; ly < y + 9; ly += 3) t('tinta', vx, ly, 28, 1);
      }
      // El balcón con su baranda.
      t('muro-3', vx - 4, y + 19, 36, 3);
      for (let bx = vx - 3; bx < vx + 32; bx += 3) t('muro-3', bx, y + 12, 1, 7);
      t('muro-luz', vx - 4, y + 11, 36, 1);
    }
  }
  // La entrada: puerta de vidrio, con la luz del palier.
  t('muro-2', x + 5, SUELO - 46, w - 10, 3);
  const px = x + 54;
  t('tinta', px - 1, SUELO - 41, 38, 41);
  t('interior', px, SUELO - 40, 36, 40);
  t('ambar-luz', px, SUELO - 40, 36, 6);
  t('tinta', px + 17, SUELO - 40, 2, 40);
  t('chapa-sombra', px + 13, SUELO - 22, 2, 8);
  t('chapa-sombra', px + 21, SUELO - 22, 2, 8);
  // Una planta en el palier.
  disco(t, 'hoja', px + 28, SUELO - 14, 4);
  t('ladrillo', px + 26, SUELO - 9, 5, 9);
  // El portero eléctrico.
  t('chapa-sombra', px - 10, SUELO - 30, 6, 12);
  for (let i = 0; i < 5; i++) t('chapa-luz', px - 9, SUELO - 29 + i * 2, 1, 1);
  t('muro-2', x + 5, SUELO - 10, 48, 10);
  t('muro-2', x + 91, SUELO - 10, 48, 10);
}

function bar(o: Obra, x: number, s: number): void {
  const { t } = o;
  const w = 128;
  const y = SUELO - 82;
  t('ladrillo-sombra', x, y, w, 82);
  for (let fy = y + 2, n = 0; fy < SUELO - 2; fy += 4, n++) {
    for (let fx = x + (n % 2) * 4 - 4; fx < x + w; fx += 8) {
      if (azar(fx, fy) < 0.22) continue;
      const ix = Math.max(fx, x);
      const fw = Math.min(fx + 7, x + w) - ix;
      if (fw > 0) t('ladrillo', ix, fy, fw, 3);
    }
  }
  t('tinta', x, y, w, 3);
  t('madera', x, y + 3, w, 2);
  // El cartel, con sus lamparitas.
  const palabra = o.carteles.bar;
  const cw = anchoEscrito(palabra, 2) + 16;
  const cx = x + Math.floor((w - cw) / 2);
  t('tinta', cx - 1, y + 8, cw + 2, 18);
  t('madera', cx, y + 9, cw, 16);
  escribir(t, palabra, cx + 8, y + 12, 'sodio-luz', 2);
  for (let lx = cx + 2; lx < cx + cw; lx += 6) t(azar(lx, s) > 0.2 ? 'sodio' : 'madera-luz', lx, y + 27, 2, 2);
  // Dos vidrieras prendidas, con gente adentro.
  for (const vx of [x + 8, x + 84]) {
    const vy = y + 36;
    t('tinta', vx - 1, vy - 1, 38, 32);
    t('ambar', vx, vy, 36, 30);
    t('ambar-luz', vx, vy, 36, 4);
    // Las cabezas, a contraluz.
    const gente = 1 + Math.floor(azar(vx, s) * 2.4);
    for (let g = 0; g < gente; g++) {
      const gx = vx + 5 + g * 12;
      disco(t, 'madera', gx + 3, vy + 14, 3);
      t('madera', gx - 1, vy + 18, 9, 12);
    }
    t('madera', vx, vy + 24, 36, 2);
    t('tinta', vx + 18, vy, 1, 30);
    t('madera', vx - 2, vy + 30, 40, 3);
  }
  // La puerta vaivén.
  const px = x + 52;
  t('tinta', px - 1, SUELO - 45, 26, 45);
  t('madera', px, SUELO - 44, 24, 44);
  t('ambar', px + 3, SUELO - 40, 7, 16);
  t('ambar', px + 14, SUELO - 40, 7, 16);
  t('tinta', px + 11, SUELO - 44, 2, 44);
  t('ambar-luz', px + 9, SUELO - 20, 1, 4);
  t('ambar-luz', px + 14, SUELO - 20, 1, 4);
}

function baldio(o: Obra, x: number, s: number, w = 112): void {
  const { t } = o;
  // Atrás, un árbol que se asoma.
  if (w >= 64) {
    disco(t, 'hoja-sombra', x + Math.floor(w * 0.6), SUELO - 62, 15);
    disco(t, 'hoja-sombra', x + Math.floor(w * 0.6) + 14, SUELO - 54, 11);
    disco(t, 'hoja', x + Math.floor(w * 0.6) - 5, SUELO - 67, 6);
  }
  // La tapia, con el borde de arriba roto.
  for (let dx = 0; dx < w; dx += 8) {
    const alto = 42 + Math.floor(azar(s * 5 + dx, 1) * 7);
    const ancho = Math.min(8, w - dx);
    t('ladrillo-sombra', x + dx, SUELO - alto, ancho, alto);
    t('hoja-luz', x + dx + Math.floor(azar(dx, s) * 5), SUELO - alto - 2, 1, 2);
    t('hoja', x + dx + 2 + Math.floor(azar(dx, s + 1) * 4), SUELO - alto - 1, 2, 1);
  }
  for (let fy = SUELO - 40, n = 0; fy < SUELO - 2; fy += 4, n++) {
    for (let fx = (n % 2) * 4; fx < w - 6; fx += 8) if (azar(x + fx, fy) < 0.5) t('ladrillo', x + fx, fy, 7, 3);
  }
  // Revoque que quedó, y los afiches pegados encima.
  t('revoque-sombra', x + 4, SUELO - 30, Math.min(30, w - 8), 22);
  if (w >= 64) {
    const afiches: readonly (readonly [number, Tinta, Tinta])[] = [
      [10, 'blanco', 'rojo'],
      [28, 'amarillo', 'tinta'],
      [46, 'blanco', 'jean'],
      [64, 'rojo-luz', 'tinta'],
    ];
    for (const [dx, papel, tintaDelAfiche] of afiches) {
      if (dx + 18 > w) continue;
      const y = SUELO - 36 + Math.floor(azar(s, dx) * 6);
      t(papel, x + dx, y, 16, 22);
      t(tintaDelAfiche, x + dx + 2, y + 2, 12, 7);
      for (let ly = y + 11; ly < y + 20; ly += 3) t(tintaDelAfiche, x + dx + 2, ly, 6 + Math.floor(azar(dx, ly) * 7), 1);
      // La punta despegada.
      t('ladrillo-sombra', x + dx + 13, y, 3, 2);
    }
  }
}

function verduleria(o: Obra, x: number, s: number): void {
  const { t } = o;
  const w = 112;
  const y = SUELO - 72;
  t('muro-2', x, y, w, 72);
  t('muro-3', x, y, w, 2);
  // El cartel pintado.
  t('tinta', x + 3, y + 5, w - 6, 16);
  t('hoja', x + 4, y + 6, w - 8, 14);
  t('hoja-luz', x + 4, y + 6, w - 8, 1);
  const palabra = o.carteles.verduleria;
  escribir(t, palabra, x + Math.floor((w - anchoEscrito(palabra, 2)) / 2), y + 9, 'blanco', 2);
  // El local abierto: adentro está oscuro, con una lamparita.
  const vx = x + 8;
  const vy = y + 25;
  t('tinta', vx - 1, vy - 1, 98, SUELO - vy + 1);
  t('noche-1', vx, vy, 96, SUELO - vy);
  t('muro-1', vx + 4, vy + 12, 88, 1);
  t('muro-1', vx + 4, vy + 22, 88, 1);
  t('gris-sombra', vx + 48, vy, 1, 8);
  t('ventana', vx + 47, vy + 8, 3, 3);
  t('ambar', vx + 44, vy + 11, 9, 1);
  // Los cajones a la calle, con la fruta arriba.
  const frutas: readonly Tinta[] = ['rojo', 'amarillo', 'hoja-luz', 'ambar', 'rojo-luz'];
  for (let i = 0; i < 4; i++) {
    const cx = vx + 3 + i * 23;
    const fruta = frutas[Math.floor(azar(s, i) * frutas.length)]!;
    for (let f = 0; f < 5; f++) disco(t, fruta, cx + 3 + f * 4, SUELO - 17 - (f % 2), 2);
    t('tinta', cx - 1, SUELO - 15, 23, 15);
    t('madera', cx, SUELO - 14, 21, 14);
    t('madera-luz', cx, SUELO - 12, 21, 3);
    t('madera-luz', cx, SUELO - 6, 21, 3);
    t('tinta', cx + 10, SUELO - 14, 1, 14);
  }
  // La balanza.
  t('chapa-sombra', vx + 80, vy + 30, 8, 2);
  t('chapa-luz', vx + 82, vy + 24, 4, 6);
}

function obraEnConstruccion(o: Obra, x: number, s: number): void {
  const { t } = o;
  const w = 128;
  // El esqueleto de hormigón, contra el cielo.
  for (const cx of [x + 8, x + 60, x + 112]) t('muro-1', cx, 0, 7, SUELO);
  for (let y = SUELO - 92; y > -6; y -= 36) {
    t('muro-1', x + 2, y, w - 4, 5);
    t('muro-2', x + 2, y, w - 4, 1);
  }
  // El andamio.
  for (const ax of [x + 30, x + 90]) t('gris-sombra', ax, 20, 1, SUELO - 20);
  for (let y = SUELO - 70; y > 20; y -= 24) t('gris-sombra', x + 26, y, 70, 1);
  t('madera', x + 28, SUELO - 72, 64, 2);
  // Una lamparita de obra.
  t('sodio-luz', x + 63, SUELO - 86, 2, 2);
  // El cerco de chapa acanalada.
  const cy = SUELO - 54;
  t('persiana-sombra', x, cy, w, 54);
  for (let cx = x; cx < x + w; cx += 4) t('persiana', cx, cy + (azar(cx, s) > 0.8 ? 2 : 0), 2, 54);
  t('persiana-luz', x, cy, w, 1);
  t('tinta', x, SUELO - 1, w, 1);
  // El cartel de obra.
  const palabra = o.carteles.obra;
  const cw = anchoEscrito(palabra, 2) + 10;
  const kx = x + 16;
  t('tinta', kx - 1, cy + 9, cw + 2, 20);
  t('amarillo', kx, cy + 10, cw, 18);
  escribir(t, palabra, kx + 5, cy + 14, 'tinta', 2);
  // La franja de peligro.
  for (let fx = x + 70; fx < x + 122; fx += 8) {
    t('amarillo', fx, cy + 20, 4, 5);
    t('tinta', fx + 4, cy + 20, 4, 5);
  }
}

interface Fachada {
  readonly tipo: string;
  readonly x: number;
  readonly ancho: number;
  readonly semilla: number;
}

/** Hasta dónde llega la vereda: la x donde empieza el asfalto. De ahí en más no hay cuadra. */
function finDeLaVereda(n: Nivel): number {
  for (let c = 0; c < n.columnas; c++) if (pielDe(n, c, FILAS - 2) === '%') return c * TILE;
  return n.columnas * TILE;
}

function repartirFachadas(n: Nivel): Fachada[] {
  const fin = finDeLaVereda(n);
  const fachadas: Fachada[] = [];
  let x = 0;
  let i = 0;
  while (x < fin) {
    const tipo = n.fachadas[i % n.fachadas.length] ?? 'baldio';
    const ancho = ANCHO_FACHADA[tipo] ?? 112;
    if (x + ancho > fin) {
      // Lo que sobra hasta la esquina se cierra con una tapia.
      fachadas.push({ tipo: 'baldio', x, ancho: fin - x, semilla: i });
      break;
    }
    fachadas.push({ tipo, x, ancho, semilla: i + n.columnas });
    x += ancho;
    i++;
  }
  return fachadas;
}

function pintarFachada(o: Obra, f: Fachada): void {
  switch (f.tipo) {
    case 'casa':
      return casa(o, f.x, f.semilla);
    case 'kiosco':
      return kiosco(o, f.x, f.semilla);
    case 'persiana':
      return persianaDeLocal(o, f.x, f.semilla);
    case 'edificio':
      return edificio(o, f.x, f.semilla);
    case 'bar':
      return bar(o, f.x, f.semilla);
    case 'verduleria':
      return verduleria(o, f.x, f.semilla);
    case 'obra':
      return obraEnConstruccion(o, f.x, f.semilla);
    case 'cielo':
      return;
    default:
      return baldio(o, f.x, f.semilla, f.ancho);
  }
}

// ---- La vereda y lo que se pisa --------------------------------------------------------

const FIRMES = '#~%';

function largoDeLaTira(n: Nivel, col: number, fila: number, ch: string): number {
  let largo = 0;
  while (pielDe(n, col + largo, fila) === ch) largo++;
  return largo;
}

function pintarPiso(o: Obra, n: Nivel, col: number, fila: number, ch: string): void {
  const { t } = o;
  const x = col * TILE;
  const y = fila * TILE;
  const arriba = FIRMES.includes(pielDe(n, col, fila - 1));
  if (ch === '%') {
    t('asfalto', x, y, TILE, TILE);
    if (!arriba) {
      t('asfalto-luz', x, y, TILE, 1);
      // La línea de la calle, a rayas.
      if (col % 3 !== 0) t('amarillo-sombra', x, y + 10, TILE, 2);
    }
    for (let i = 0; i < 5; i++) t('asfalto-luz', x + Math.floor(azar(col * 9 + i, fila) * 15), y + 2 + Math.floor(azar(col * 9 + i, fila + 5) * 13), 2, 1);
    return;
  }
  if (arriba) {
    // El contrapiso: lo que hay abajo de la baldosa.
    t('junta', x, y, TILE, TILE);
    for (let i = 0; i < 4; i++) t('baldosa-sombra', x + Math.floor(azar(col * 7 + i, 3) * 14), y + 2 + Math.floor(azar(col * 7 + i, 4) * 12), 2, 1);
    t('tinta', x, y + TILE - 2, TILE, 2);
  } else {
    // La baldosa de canto y el cordón de granito.
    t('baldosa-sombra', x, y, TILE, TILE);
    t('baldosa', x, y, TILE, 4);
    t('baldosa-luz', x, y, TILE, 1);
    for (let jx = x + 7; jx < x + TILE; jx += 8) t('junta', jx, y + 1, 1, 3);
    t('junta', x, y + 4, TILE, 1);
    t('cordon', x, y + 5, TILE, 1);
    t('junta', x + ((col % 2) * 8 + 3), y + 6, 1, 10);
    t('junta', x, y + 11, TILE, 1);
    if (ch === '~') {
      // El charco: el cielo de la noche en el piso, con el farol adentro.
      t('noche-3', x, y, TILE, 3);
      t('lluvia', x, y, TILE, 1);
      const brillo = Math.floor(azar(col, 91) * 11);
      t('sodio-luz', x + brillo, y + 1, 3, 1);
      t('estrella', x + ((brillo + 7) % 13), y + 2, 2, 1);
    }
    // El cordón pintado de amarillo, llegando a la parada.
    if (pielDe(n, col + 1, fila) === '%' || pielDe(n, col + 2, fila) === '%') {
      t('amarillo', x, y + 5, TILE, 6);
      t('amarillo-sombra', x, y + 9, TILE, 2);
    }
  }
  // Los bordes de un pozo.
  if (!FIRMES.includes(pielDe(n, col - 1, fila)) && col > 0) t('tinta', x, y, 1, TILE);
  if (!FIRMES.includes(pielDe(n, col + 1, fila)) && col < n.columnas - 1) t('tinta', x + TILE - 1, y, 1, TILE);
}

function pintarPozo(o: Obra, n: Nivel, col: number): void {
  const { t } = o;
  // Entre terraza y terraza no hay obra: hay un pasillo, y se ve oscuro hasta abajo.
  const x = col * TILE;
  t('tinta', x, SUELO, TILE, ALTO - SUELO);
  t('noche-1', x, SUELO + 6, TILE, 10);
  // Caños que cruzan, allá abajo.
  if (col % 2 === 0) t('persiana-sombra', x, SUELO + 20, TILE, 2);
  // El caballete de obra en cada orilla.
  const orillaIzq = FIRMES.includes(pielDe(n, col - 1, FILAS - 2));
  const orillaDer = FIRMES.includes(pielDe(n, col + 1, FILAS - 2));
  for (const [hay, cx] of [
    [orillaIzq, x - 9],
    [orillaDer, x + TILE + 1],
  ] as const) {
    if (!hay) continue;
    t('tinta', cx, SUELO - 12, 8, 6);
    t('amarillo', cx + 1, SUELO - 11, 6, 4);
    t('tinta', cx + 3, SUELO - 11, 2, 4);
    t('gris-sombra', cx + 1, SUELO - 6, 1, 6);
    t('gris-sombra', cx + 6, SUELO - 6, 1, 6);
  }
}

function pintarCajon(o: Obra, x: number, y: number): void {
  const { t } = o;
  t('tinta', x, y, TILE, TILE);
  t('madera', x + 1, y + 1, 14, 14);
  for (const ly of [2, 7, 12]) t('madera-luz', x + 1, y + ly, 14, 3);
  t('madera', x + 1, y + 1, 2, 14);
  t('madera', x + 13, y + 1, 2, 14);
  t('tinta', x + 2, y + 3, 1, 1);
  t('tinta', x + 13, y + 3, 1, 1);
  t('tinta', x + 2, y + 13, 1, 1);
  t('tinta', x + 13, y + 13, 1, 1);
}

function pintarVolquete(o: Obra, x: number, y: number, w: number, h: number): void {
  const { t } = o;
  // Los escombros que asoman.
  for (let i = 0; i < w - 10; i += 5) {
    const alto = 1 + Math.floor(azar(x + i, 41) * 4);
    t(azar(x + i, 42) > 0.5 ? 'revoque-sombra' : 'gris-sombra', x + 5 + i, y - alto, 4, alto);
  }
  t('madera', x + w - 20, y - 6, 2, 6);
  t('tinta', x, y, w, h);
  t('amarillo-sombra', x + 1, y + 1, w - 2, h - 2);
  t('amarillo', x + 1, y + 1, w - 2, 4);
  t('tinta', x + 1, y + 5, w - 2, 1);
  for (let rx = x + 9; rx < x + w - 4; rx += 10) t('amarillo', rx, y + 7, 2, h - 12);
  // Las franjas de las puntas.
  for (const fx of [x + 1, x + w - 6]) {
    for (let fy = y + 7; fy < y + h - 4; fy += 4) {
      t('blanco', fx, fy, 5, 2);
      t('rojo', fx, fy + 2, 5, 2);
    }
  }
  t('tinta', x + 1, y + h - 4, w - 2, 3);
  // Las patas.
  t('asfalto', x + 3, y + h - 1, 5, 1);
  t('asfalto', x + w - 8, y + h - 1, 5, 1);
}

function pintarAuto(o: Obra, x: number, y: number, w: number, semilla: number): void {
  const { t } = o;
  const colores: readonly (readonly [Tinta, Tinta, Tinta])[] = [
    ['rojo', 'rojo-luz', 'rojo-sombra'],
    ['jean', 'jean-luz', 'jean-sombra'],
    ['revoque', 'revoque-luz', 'revoque-sombra'],
    ['hoja-luz', 'yerba', 'hoja'],
  ];
  const [color, luz, sombra] = colores[Math.floor(azar(semilla, 51) * colores.length)]!;
  // El techo: son las dos baldosas de arriba, y se pisa.
  const tx = x + TILE;
  const tw = w - TILE * 2;
  t('tinta', tx - 1, y, tw + 2, TILE + 1);
  t(color, tx, y + 1, tw, TILE);
  t(luz, tx + 1, y + 1, tw - 2, 2);
  t('noche-2', tx + 2, y + 5, Math.floor(tw / 2) - 3, 10);
  t('noche-2', tx + Math.floor(tw / 2) + 1, y + 5, Math.floor(tw / 2) - 3, 10);
  t('ventana-fria', tx + 3, y + 6, 2, 5);
  t('ventana-fria', tx + Math.floor(tw / 2) + 2, y + 6, 2, 5);
  // Los parantes inclinados.
  t('tinta', tx - 3, y + 8, 3, 9);
  t(color, tx - 2, y + 10, 2, 7);
  t('tinta', tx + tw, y + 8, 3, 9);
  t(color, tx + tw, y + 10, 2, 7);
  // El cuerpo.
  const by = y + TILE;
  t('tinta', x, by, w, 13);
  t(color, x + 1, by + 1, w - 2, 11);
  t(luz, x + 1, by + 1, w - 2, 2);
  t(sombra, x + 1, by + 8, w - 2, 4);
  t('tinta', x + Math.floor(w / 2), by + 2, 1, 9);
  t('chapa-luz', x + Math.floor(w / 2) - 5, by + 5, 3, 1);
  t('chapa-luz', x + Math.floor(w / 2) + 4, by + 5, 3, 1);
  // Las luces y los paragolpes.
  t('rojo', x + 1, by + 3, 2, 3);
  t('sodio-luz', x + w - 3, by + 3, 2, 3);
  t('chapa-luz', x - 1, by + 9, 4, 2);
  t('chapa-luz', x + w - 3, by + 9, 4, 2);
  // Las ruedas.
  for (const rx of [x + 12, x + w - 13]) {
    disco(t, 'tinta', rx, by + 11, 5);
    disco(t, 'gris-sombra', rx, by + 11, 2);
  }
}

function pintarToldo(o: Obra, x: number, y: number, largo: number, semilla: number): void {
  const { t } = o;
  const colores: readonly Tinta[] = ['rojo', 'hoja-luz', 'celeste', 'amarillo'];
  const color = colores[Math.floor(azar(semilla, 61) * colores.length)]!;
  const w = largo * TILE;
  // Los brazos que lo sostienen contra la pared.
  t('gris-sombra', x + 1, y + 4, 1, 12);
  t('gris-sombra', x + w - 2, y + 4, 1, 12);
  t('tinta', x, y, w, 8);
  for (let fx = 0; fx < w; fx += 4) {
    const tinta: Tinta = Math.floor(fx / 4) % 2 === 0 ? color : 'blanco';
    t(tinta, x + fx, y + 1, 4, 6);
    // El volado, con las ondas.
    t(tinta, x + fx, y + 8, 4, 3);
    t(tinta, x + fx + 1, y + 11, 2, 1);
  }
  t('blanco', x + 1, y + 1, w - 2, 1);
  t('tinta', x, y + 7, w, 1);
}

function pintarBalcon(o: Obra, x: number, y: number, largo: number): void {
  const { t } = o;
  const w = largo * TILE;
  // La puerta-ventana de atrás, con la persiana.
  const px = x + Math.floor(w / 2) - 8;
  t('tinta', px - 1, y - 29, 18, 29);
  t('persiana-sombra', px, y - 28, 16, 28);
  for (let ly = y - 26; ly < y; ly += 3) t('persiana', px, ly, 16, 1);
  t('tinta', px + 7, y - 28, 2, 28);
  // La baranda.
  for (let bx = x + 1; bx < x + w; bx += 3) t('gris-sombra', bx, y - 11, 1, 11);
  t('gris', x, y - 12, w, 1);
  t('gris-sombra', x, y - 6, w, 1);
  // La losa y las ménsulas.
  t('tinta', x - 1, y, w + 2, 6);
  t('revoque', x, y, w, 5);
  t('revoque-luz', x, y, w, 1);
  t('revoque-sombra', x, y + 4, w, 1);
  for (const mx of [x + 2, x + w - 6]) {
    t('revoque-sombra', mx, y + 6, 4, 3);
    t('revoque-sombra', mx + 1, y + 9, 2, 2);
  }
}

function pintarRefugio(o: Obra, x: number, y: number, largo: number): void {
  const { t } = o;
  const w = largo * TILE;
  // El fondo de vidrio, en trama, con una publicidad.
  for (let vy = y + 8; vy < SUELO - 12; vy += 2) {
    for (let vx = x + 5 + (Math.floor(vy / 2) % 2) * 2; vx < x + w - 5; vx += 4) t('noche-4', vx, vy, 1, 1);
  }
  const ax = x + Math.floor(w / 2) - 9;
  t('tinta', ax - 1, y + 11, 20, 26);
  t('blanco', ax, y + 12, 18, 24);
  t('rojo', ax + 2, y + 14, 14, 9);
  t('amarillo', ax + 5, y + 16, 8, 5);
  t('tinta', ax + 2, y + 26, 12, 1);
  t('tinta', ax + 2, y + 29, 9, 1);
  t('tinta', ax + 2, y + 32, 13, 1);
  // Los parantes y el banco.
  for (const px of [x + 2, x + w - 4]) {
    t('gris-sombra', px, y + 5, 2, SUELO - y - 5);
    t('gris', px, y + 5, 1, SUELO - y - 5);
  }
  t('tinta', x + 6, SUELO - 12, w - 12, 4);
  t('madera-luz', x + 7, SUELO - 11, w - 14, 2);
  t('gris-sombra', x + 9, SUELO - 8, 1, 8);
  t('gris-sombra', x + w - 10, SUELO - 8, 1, 8);
  // El techo: de acá para arriba se pisa.
  t('tinta', x - 2, y, w + 4, 6);
  t('chapa', x - 1, y, w + 2, 4);
  t('chapa-luz', x - 1, y, w + 2, 1);
  t('chapa-sombra', x - 1, y + 4, w + 2, 1);
  for (let rx = x + 3; rx < x + w; rx += 6) t('chapa-sombra', rx, y + 2, 1, 1);
}

function pintarAire(o: Obra, x: number, y: number): void {
  const { t } = o;
  t('tinta', x, y, TILE, 12);
  t('gris', x + 1, y + 1, 14, 10);
  t('blanco', x + 1, y + 1, 14, 1);
  for (let ly = y + 3; ly < y + 10; ly += 2) t('gris-sombra', x + 2, ly, 7, 1);
  disco(t, 'gris-sombra', x + 12, y + 6, 2);
  t('tinta', x + 12, y + 6, 1, 1);
  // La ménsula y la gotera.
  t('gris-sombra', x + 2, y + 12, 1, 3);
  t('gris-sombra', x + 13, y + 12, 1, 3);
  t('lluvia', x + 7, y + 14, 1, 2);
}

function pintarCornisa(o: Obra, x: number, y: number, largo: number): void {
  const { t } = o;
  const w = largo * TILE;
  t('tinta', x - 1, y, w + 2, 6);
  t('revoque', x, y, w, 5);
  t('revoque-luz', x, y, w, 2);
  t('revoque-sombra', x, y + 4, w, 1);
  t('tinta', x + 2, y + 6, w - 4, 3);
  t('revoque-sombra', x + 3, y + 6, w - 6, 2);
  for (let dx = x + 4; dx < x + w - 4; dx += 4) t('revoque', dx, y + 6, 2, 2);
}

/** Un cuerpo de casa visto de canto: la membrana arriba, el ladrillo de la medianera abajo. */
function pintarTerraza(o: Obra, n: Nivel, col: number, fila: number): void {
  const { t } = o;
  const x = col * TILE;
  const y = fila * TILE;
  t('ladrillo-sombra', x, y, TILE, TILE);
  for (let i = 0; i < 4; i++) {
    for (let fx = (i % 2) * 4 - 4; fx < TILE; fx += 8) {
      if (azar(x + fx, y + i) < 0.42) continue;
      const ix = Math.max(0, fx);
      t('ladrillo', x + ix, y + i * 4, Math.min(TILE, fx + 7) - ix, 3);
    }
  }
  // Una ventanita de baño, cada tanto.
  if (azar(col, fila * 3) > 0.93 && pielDe(n, col, fila - 1) === 'L') {
    t('tinta', x + 3, y + 3, 10, 9);
    t('ambar', x + 4, y + 4, 8, 7);
    t('tinta', x + 7, y + 4, 1, 7);
  }
  if (pielDe(n, col - 1, fila) !== 'L') t('tinta', x, y, 1, TILE);
  if (pielDe(n, col + 1, fila) !== 'L') t('tinta', x + TILE - 1, y, 1, TILE);
  if (pielDe(n, col, fila - 1) === 'L') return;
  t('tinta', x, y, TILE, 6);
  t('chapa', x, y, TILE, 4);
  t('chapa-luz', x, y, TILE, 1);
  if (col % 2 === 0) t('chapa-sombra', x, y + 1, 1, 3);
}

/** El tanque de agua, de fibrocemento, sobre sus dos patas de ladrillo. */
function pintarTanque(o: Obra, x: number, y: number, w: number, h: number): void {
  const { t } = o;
  t('tinta', x, y, w, h);
  t('gris-sombra', x + 1, y + 1, w - 2, h - 6);
  t('gris', x + 2, y + 1, w - 10, h - 6);
  t('blanco', x + 4, y + 4, 2, h - 12);
  t('tinta', x, y + 4, w, 1);
  t('gris', x + 1, y + 1, w - 2, 3);
  t('blanco', x + 1, y + 1, w - 2, 1);
  for (const px of [x + 3, x + w - 9]) t('ladrillo', px, y + h - 5, 6, 5);
}

/** La soga con la ropa: rebota como un toldo. La sábana es la que devuelve. */
function pintarSoga(o: Obra, x: number, y: number, largo: number, semilla: number): void {
  const { t } = o;
  const w = largo * TILE;
  t('tinta', x - 2, y - 4, 2, 10);
  t('tinta', x + w, y - 4, 2, 10);
  t('blanco', x - 1, y, w + 2, 1);
  t('tinta', x, y + 1, w, 1);
  const ropa: readonly Tinta[] = ['blanco', 'celeste', 'rojo', 'cal', 'amarillo', 'jean-luz'];
  for (let i = 0; i < largo; i++) {
    const px = x + i * TILE + 1;
    const color = ropa[Math.floor(azar(semilla, i + 70) * ropa.length)]!;
    const alto = 9 + Math.floor(azar(semilla + i, 71) * 5);
    t('tinta', px, y + 1, 14, alto + 1);
    t(color, px + 1, y + 2, 12, alto - 1);
    // Una remera de cada dos: se le van las mangas.
    if (i % 2 === 1) {
      t('tinta', px, y + 6, 3, alto - 4);
      t('tinta', px + 11, y + 6, 3, alto - 4);
    }
    t('madera-luz', px + 2, y - 1, 1, 3);
    t('madera-luz', px + 11, y - 1, 1, 3);
  }
}

// ---- Lo que adorna la cuadra -----------------------------------------------------------

function pintarFarol(o: Obra, cx: number, base: number, prendido: boolean): void {
  const { t, pincel } = o;
  const alto = 92;
  const y = base - alto;
  // El cono de luz, en tres escalones.
  const lx = cx + 11;
  for (let paso = 0; prendido && paso < 3; paso++) {
    pincel.globalAlpha = 0.07;
    for (let dy = 6; dy < alto; dy += 2) {
      const medio = 3 + Math.floor((dy * (10 + paso * 9)) / alto);
      t('sodio', lx - medio, y + dy, medio * 2, 2);
    }
  }
  pincel.globalAlpha = 0.22;
  if (prendido) t('sodio-luz', lx - 26, base, 52, 2);
  pincel.globalAlpha = 1;
  // El poste.
  t('tinta', cx - 2, base - 8, 5, 8);
  t('gris-sombra', cx - 1, base - 7, 3, 7);
  t('gris-sombra', cx - 1, y + 2, 2, alto - 2);
  t('gris', cx - 1, y + 2, 1, alto - 2);
  // El brazo y la pantalla.
  t('gris-sombra', cx - 1, y, 11, 2);
  t('gris', cx - 1, y, 11, 1);
  t('tinta', cx + 6, y + 1, 11, 4);
  t('chapa-sombra', cx + 7, y + 1, 9, 2);
  t(prendido ? 'sodio-luz' : 'gris-sombra', cx + 8, y + 3, 7, 2);
  t(prendido ? 'sodio' : 'tinta', cx + 7, y + 5, 9, 1);
}

/** La antena de la tele, torcida por el viento de la semana pasada. */
function pintarAntena(o: Obra, cx: number, base: number): void {
  const { t } = o;
  t('gris-sombra', cx, base - 40, 1, 40);
  t('gris', cx - 9, base - 38, 19, 1);
  for (const [dx, medio] of [[-8, 5], [-3, 4], [2, 3], [7, 2]] as const) t('gris', cx + dx, base - 38 - medio, 1, medio * 2 + 1);
  t('gris-sombra', cx - 3, base - 1, 7, 1);
}

function pintarArbol(o: Obra, cx: number, base: number): void {
  const { t } = o;
  // El cantero.
  t('madera', cx - 8, base - 1, 17, 2);
  t('junta', cx - 9, base - 1, 1, 2);
  t('junta', cx + 9, base - 1, 1, 2);
  // El tronco, pintado a la cal hasta la cintura.
  t('tinta', cx - 3, base - 58, 7, 58);
  t('tronco', cx - 2, base - 58, 5, 58);
  t('cal', cx - 2, base - 22, 5, 21);
  t('revoque-sombra', cx + 1, base - 22, 2, 21);
  t('tronco', cx + 3, base - 50, 6, 2);
  t('tronco', cx - 8, base - 44, 6, 2);
  // La copa.
  const manchas: readonly (readonly [number, number, number, Tinta])[] = [
    [0, -74, 17, 'hoja-sombra'],
    [-15, -62, 11, 'hoja-sombra'],
    [15, -64, 12, 'hoja-sombra'],
    [-4, -86, 10, 'hoja-sombra'],
    [-2, -76, 13, 'hoja'],
    [11, -68, 8, 'hoja'],
    [-13, -65, 7, 'hoja'],
    [-6, -84, 6, 'hoja-luz'],
    [6, -78, 4, 'hoja-luz'],
    [-14, -68, 3, 'hoja-luz'],
  ];
  for (const [dx, dy, r, tinta] of manchas) disco(t, tinta, cx + dx, base + dy, r);
}

function pintarTacho(o: Obra, cx: number, base: number): void {
  const { t } = o;
  t('gris-sombra', cx - 1, base - 6, 2, 6);
  t('tinta', cx - 6, base - 20, 12, 15);
  t('hoja-luz', cx - 5, base - 19, 10, 13);
  t('yerba', cx - 5, base - 19, 10, 2);
  t('hoja', cx - 5, base - 9, 10, 3);
  for (let rx = cx - 3; rx < cx + 5; rx += 3) t('hoja', rx, base - 16, 1, 7);
  // Lo que no entró.
  t('blanco', cx + 7, base - 2, 3, 2);
  t('ambar', cx - 9, base - 1, 2, 1);
}

function pintarCabina(o: Obra, cx: number, base: number): void {
  const { t } = o;
  t('tinta', cx - 9, base - 40, 18, 40);
  t('jean', cx - 8, base - 39, 16, 39);
  t('jean-luz', cx - 8, base - 39, 16, 7);
  t('blanco', cx - 5, base - 37, 10, 3);
  t('noche-2', cx - 6, base - 30, 12, 20);
  t('ventana-fria', cx - 5, base - 29, 2, 9);
  // El teléfono.
  t('gris', cx - 1, base - 26, 5, 9);
  t('tinta', cx, base - 24, 3, 3);
  t('tinta', cx + 4, base - 25, 1, 10);
  t('jean-sombra', cx - 8, base - 8, 16, 8);
}

function pintarPoste(o: Obra, cx: number, base: number, final: boolean): void {
  const { t } = o;
  const alto = final ? 54 : 44;
  t('tinta', cx - 2, base - 4, 5, 4);
  t('gris-sombra', cx - 1, base - alto, 2, alto);
  t('gris', cx - 1, base - alto, 1, alto);
  const y = base - alto - 2;
  if (final) {
    // La parada del final: el cartel grande, con el bondi dibujado.
    t('tinta', cx - 10, y, 20, 18);
    t('amarillo', cx - 9, y + 1, 18, 16);
    t('tinta', cx - 6, y + 5, 12, 6);
    t('interior', cx - 5, y + 6, 3, 2);
    t('interior', cx - 1, y + 6, 3, 2);
    t('interior', cx + 3, y + 6, 2, 2);
    t('tinta', cx - 5, y + 11, 3, 2);
    t('tinta', cx + 2, y + 11, 3, 2);
    t('amarillo-sombra', cx - 9, y + 15, 18, 2);
  } else {
    t('tinta', cx - 6, y, 12, 14);
    t('celeste', cx - 5, y + 1, 10, 12);
    t('blanco', cx - 5, y + 5, 10, 3);
    t('tinta', cx - 3, y + 10, 6, 1);
  }
}

// ---- Un tramo de la cuadra -------------------------------------------------------------

/** El ancho de cada hoja de cuadra. El nivel entero no entra en un canvas de teléfono viejo. */
export const ANCHO_TRAMO = 256;

/** La paleta de un barrio sin luz: las mismas fachadas, con cada tinta de lamparita apagada. */
function sinLuz(paleta: Paleta): Paleta {
  return {
    ...paleta,
    ambar: paleta['noche-2'],
    'ambar-luz': paleta['noche-3'],
    ventana: paleta['noche-3'],
    'ventana-fria': paleta['noche-3'],
    interior: paleta['noche-2'],
    sodio: paleta['gris-sombra'],
    'sodio-luz': paleta['gris-sombra'],
  };
}

function pintarTramo(o: Obra, n: Nivel, fachadas: readonly Fachada[], indice: number): void {
  const x0 = indice * ANCHO_TRAMO;
  const x1 = x0 + ANCHO_TRAMO;
  const deFachada = n.clima === 'apagon' ? obraEn(o.pincel, sinLuz(o.paleta), o.carteles, x0) : o;
  for (const f of fachadas) if (f.x < x1 + 24 && f.x + f.ancho > x0 - 24) pintarFachada(deFachada, f);

  const c0 = Math.floor(x0 / TILE) - 7;
  const c1 = Math.floor(x1 / TILE) + 1;
  const pisos = [FILAS - 2, FILAS - 1];

  for (let col = Math.max(0, c0); col <= Math.min(n.columnas - 1, c1); col++) {
    if (!FIRMES.includes(pielDe(n, col, FILAS - 2))) pintarPozo(o, n, col);
  }
  for (let col = Math.max(0, c0); col <= Math.min(n.columnas - 1, c1); col++) {
    for (const fila of pisos) {
      const ch = pielDe(n, col, fila);
      if (FIRMES.includes(ch)) pintarPiso(o, n, col, fila, ch);
    }
  }

  // Lo que se pisa por arriba: de atrás para adelante.
  // (Las terrazas bajan hasta el borde de la pantalla: por eso acá van todas las filas.)
  for (let fila = 0; fila < FILAS; fila++) {
    for (let col = Math.max(0, c0); col <= Math.min(n.columnas - 1, c1); col++) {
      const ch = pielDe(n, col, fila);
      const x = col * TILE;
      const y = fila * TILE;
      const primero = pielDe(n, col - 1, fila) !== ch;
      if (ch === 'X') pintarCajon(o, x, y);
      else if (ch === 'A') pintarAire(o, x, y);
      else if (ch === 'L') pintarTerraza(o, n, col, fila);
      else if (ch === 'S' && primero) pintarSoga(o, x, y, largoDeLaTira(n, col, fila, 'S'), col);
      else if (ch === 'Q' && primero && pielDe(n, col, fila - 1) !== 'Q') {
        let alto = 0;
        while (pielDe(n, col, fila + alto) === 'Q') alto++;
        pintarTanque(o, x, y, largoDeLaTira(n, col, fila, 'Q') * TILE, alto * TILE);
      }
      else if (ch === 'T' && primero) pintarToldo(o, x, y, largoDeLaTira(n, col, fila, 'T'), col);
      else if (ch === 'B' && primero) pintarBalcon(o, x, y, largoDeLaTira(n, col, fila, 'B'));
      else if (ch === 'P' && primero) pintarRefugio(o, x, y, largoDeLaTira(n, col, fila, 'P'));
      else if (ch === '=' && primero) pintarCornisa(o, x, y, largoDeLaTira(n, col, fila, '='));
      else if (ch === 'V' && primero && pielDe(n, col, fila - 1) !== 'V') {
        let alto = 0;
        while (pielDe(n, col, fila + alto) === 'V') alto++;
        pintarVolquete(o, x, y, largoDeLaTira(n, col, fila, 'V') * TILE, alto * TILE);
      } else if (ch === 'U' && primero && pielDe(n, col, fila + 1) !== 'U') {
        // El auto se dibuja entero desde su rueda de atrás: la fila de abajo manda.
        pintarAuto(o, x, y - TILE, largoDeLaTira(n, col, fila, 'U') * TILE, col);
      }
    }
  }

  for (const d of n.decorados) {
    if (d.cx < x0 - 48 || d.cx > x1 + 48) continue;
    if (d.tipo === 'farol') pintarFarol(o, d.cx, d.base, n.clima !== 'apagon');
    else if (d.tipo === 'antena') pintarAntena(o, d.cx, d.base);
    else if (d.tipo === 'arbol') pintarArbol(o, d.cx, d.base);
    else if (d.tipo === 'tacho') pintarTacho(o, d.cx, d.base);
    else if (d.tipo === 'cabina') pintarCabina(o, d.cx, d.base);
    else pintarPoste(o, d.cx, d.base, d.tipo === 'parada');
  }
}

// ---- El bondi --------------------------------------------------------------------------

/** Cuánto le sobra a la hoja del bondi: a la izquierda (el pasamanos) y arriba (el cartel). */
export const BONDI_IZQ = 8;
export const BONDI_ARRIBA = 6;
const BONDI_ALTO_HOJA = 54;

function armarBondi(paleta: Paleta, fabrica: Fabrica, carteles: Carteles): Hoja {
  const hoja = fabrica(BONDI_IZQ + LARGO_BONDI + 8, BONDI_ALTO_HOJA);
  const { t } = obraEn(hoja.pincel, paleta, carteles);
  const x = BONDI_IZQ;
  const y = BONDI_ARRIBA;
  const w = LARGO_BONDI;

  // La carrocería: chapa, con la trompa redondeada.
  t('tinta', x + 2, y, w - 6, 40);
  t('tinta', x, y + 3, w, 37);
  t('tinta', x + w - 4, y + 2, 3, 38);
  t('chapa', x + 1, y + 4, w - 2, 34);
  t('chapa', x + 3, y + 1, w - 8, 4);
  t('chapa-luz', x + 3, y + 1, w - 9, 2);
  // El techo, con las costillas.
  for (let rx = x + 10; rx < x + w - 8; rx += 14) t('chapa-sombra', rx, y + 1, 1, 3);
  t('chapa-sombra', x + 1, y + 5, w - 2, 1);

  // Los ojos de buey, prendidos.
  for (const cx of [x + 16, x + 35, x + 54, x + 73]) {
    disco(t, 'tinta', cx, y + 15, 8);
    disco(t, 'chapa-luz', cx, y + 15, 7);
    disco(t, 'tinta', cx, y + 15, 6);
    disco(t, 'interior', cx, y + 15, 5);
    t('blanco', cx - 3, y + 11, 2, 2);
    // Los remaches del aro.
    for (let a = 0; a < 8; a++) {
      const ang = (a / 8) * Math.PI * 2 + 0.4;
      t('chapa-sombra', cx + Math.round(Math.cos(ang) * 7), y + 15 + Math.round(Math.sin(ang) * 7), 1, 1);
    }
  }
  // Los que viajan.
  for (const [cx, pelo] of [
    [x + 16, 'pelo'],
    [x + 54, 'madera'],
    [x + 73, 'pelo-luz'],
  ] as const) {
    disco(t, pelo, cx + 1, y + 16, 2);
    t(pelo, cx - 2, y + 18, 6, 3);
  }

  // La puerta plegadiza, cerrada.
  const px = x + 85;
  t('tinta', px - 1, y + 7, 13, 32);
  t('chapa-sombra', px, y + 8, 11, 30);
  t('interior', px + 1, y + 10, 4, 12);
  t('interior', px + 6, y + 10, 4, 12);
  t('tinta', px + 5, y + 8, 1, 30);
  t('chapa', px + 1, y + 25, 4, 11);
  t('chapa', px + 6, y + 25, 4, 11);

  // La ventanilla del chofer y el parabrisas.
  const vx = x + 100;
  t('tinta', vx - 1, y + 7, 18, 17);
  t('interior', vx, y + 8, 16, 15);
  t('ambar-luz', vx, y + 8, 16, 2);
  // El chofer y el volante.
  disco(t, 'pelo', vx + 6, y + 14, 3);
  t('piel-sombra', vx + 7, y + 14, 3, 3);
  t('jean-sombra', vx + 2, y + 18, 9, 5);
  t('tinta', vx + 12, y + 17, 1, 6);
  t('tinta', vx + 11, y + 16, 3, 1);
  t('celeste', x + w - 3, y + 8, 2, 14);

  // La franja, con el nombre del ramal.
  t('tinta', x + 1, y + 25, 83, 1);
  t('rojo', x + 1, y + 26, 83, 9);
  t('rojo-sombra', x + 1, y + 34, 83, 1);
  t('rojo', x + 97, y + 26, w - 99, 9);
  t('tinta', x + 97, y + 25, w - 99, 1);
  const nombre = carteles.bondi;
  escribir(t, nombre, x + 1 + Math.max(2, Math.floor((83 - anchoEscrito(nombre)) / 2)), y + 28, 'blanco');
  // El fileteado: dos volutas, una en cada punta de la franja.
  for (const fx of [x + 3, x + 78]) {
    t('amarillo', fx, y + 27, 3, 1);
    t('amarillo', fx, y + 33, 3, 1);
  }

  // La chapa de abajo, remachada.
  t('chapa-sombra', x + 1, y + 36, w - 2, 2);
  for (let rx = x + 4; rx < x + w - 3; rx += 5) t('chapa-luz', rx, y + 36, 1, 1);
  t('tinta', x + 1, y + 38, w - 2, 2);

  // Los pasos de rueda.
  for (const rx of [x + 24, x + 96]) {
    disco(t, 'tinta', rx, y + 38, 9);
    t('tinta', rx - 9, y + 38, 19, 4);
  }

  // Atrás: el paragolpes, la luz, y el pasamanos de donde se cuelga.
  t('rojo', x + 1, y + 28, 2, 4);
  t('tinta', x - 4, y + 34, 5, 5);
  t('chapa-luz', x - 3, y + 35, 4, 3);
  t('tinta', x - 3, y + 2, 3, 34);
  t('chapa-luz', x - 2, y + 3, 1, 32);
  t('tinta', x - 2, y + 5, 3, 2);
  t('tinta', x - 2, y + 30, 3, 2);
  // El estribo.
  t('tinta', x - 7, y + 39, 9, 3);
  t('chapa-sombra', x - 6, y + 39, 7, 2);

  // Adelante: el paragolpes y el faro.
  t('tinta', x + w - 2, y + 33, 6, 6);
  t('chapa-luz', x + w - 2, y + 34, 5, 4);
  t('tinta', x + w - 4, y + 26, 4, 6);
  t('sodio-luz', x + w - 3, y + 27, 3, 4);

  // El cartel de destino, prendido, arriba de la trompa.
  const destino = carteles.destino;
  const dw = anchoEscrito(destino) + 6;
  const dx = x + w - 6 - dw;
  t('tinta', dx - 1, y - 6, dw + 2, 9);
  t('interior', dx, y - 5, dw, 7);
  escribir(t, destino, dx + 3, y - 4, 'tinta');

  return hoja;
}

export function pintarRueda(t: Trazo, cx: number, cy: number, giro: number): void {
  disco(t, 'tinta', cx, cy, 6);
  disco(t, 'asfalto-luz', cx, cy, 5);
  disco(t, 'tinta', cx, cy, 4);
  disco(t, 'chapa-sombra', cx, cy, 2);
  // Un bulón que da vueltas: es lo único que dice que la rueda gira.
  t('chapa-luz', cx + Math.round(Math.cos(giro) * 3), cy + Math.round(Math.sin(giro) * 3), 1, 1);
  t('chapa-luz', cx - Math.round(Math.cos(giro) * 3), cy - Math.round(Math.sin(giro) * 3), 1, 1);
}

function pintarBondi(o: Obra, taller: Taller, m: Mundo, cam: number): void {
  const { t, pincel } = o;
  const b = m.bondi;
  const x = Math.round(b.x) - cam;
  if (x > 520 || x + LARGO_BONDI < -40) return;
  const piso = m.nivel.pisoBondi;
  const tiembla = (b.estado === 'arranca' || (b.estado === 'rueda' && b.vx < 40)) && m.cuadro % 4 < 2 ? 1 : 0;
  const y = piso - 52 - tiembla;
  pincel.drawImage(taller.bondi.lienzo, x - BONDI_IZQ, y);
  const yy = y + BONDI_ARRIBA;
  if (b.estado === 'espera') {
    // La puerta abierta: se ve la luz de adentro y el escalón.
    t('interior', x + 85, yy + 8, 11, 30);
    t('ambar-luz', x + 85, yy + 8, 11, 3);
    t('chapa-sombra', x + 85, yy + 8, 2, 30);
    t('chapa-sombra', x + 94, yy + 8, 2, 30);
    t('ambar', x + 87, yy + 33, 7, 2);
  }
  const giro = b.x / 6;
  pintarRueda(t, x + 24, piso - 7, giro);
  pintarRueda(t, x + 96, piso - 7, giro);
  if (b.estado !== 'espera') {
    // El faro, que alumbra el asfalto que le queda.
    pincel.globalAlpha = 0.16;
    for (let paso = 0; paso < 3; paso++) t('sodio-luz', x + LARGO_BONDI + 2, piso - 24 + paso * 3, 26 + paso * 14, 20 - paso * 4);
    pincel.globalAlpha = 1;
  }
}

// ---- La escena: lo quieto de un nivel, ya pintado --------------------------------------

export interface Escena {
  readonly nivel: Nivel;
  readonly ancho: number;
  readonly cielo: Hoja;
  readonly lejos: readonly [Hoja, Hoja];
  readonly fachadas: readonly Fachada[];
  /** Las hojas de cuadra, que se pintan la primera vez que entran en pantalla. */
  readonly tramos: (Hoja | undefined)[];
}

export function armarEscena(taller: Taller, nivel: Nivel, ancho: number): Escena {
  const { paleta, fabrica, carteles } = taller;
  const cielo = fabrica(ancho, ALTO);
  pintarCielo(obraEn(cielo.pincel, paleta, carteles), ancho, nivel.clima);
  const lejos = [0, 1].map((capa) => {
    const hoja = fabrica(ANCHO_LEJOS, ALTO);
    pintarLejos(obraEn(hoja.pincel, paleta, carteles), capa as 0 | 1, nivel.clima);
    return hoja;
  }) as [Hoja, Hoja];
  return { nivel, ancho, cielo, lejos, fachadas: repartirFachadas(nivel), tramos: [] };
}

function tramoDe(taller: Taller, escena: Escena, indice: number): Hoja | undefined {
  if (indice < 0 || indice * ANCHO_TRAMO >= escena.nivel.columnas * TILE) return undefined;
  let hoja = escena.tramos[indice];
  if (!hoja) {
    hoja = taller.fabrica(ANCHO_TRAMO, ALTO);
    pintarTramo(obraEn(hoja.pincel, taller.paleta, taller.carteles, indice * ANCHO_TRAMO), escena.nivel, escena.fachadas, indice);
    escena.tramos[indice] = hoja;
  }
  return hoja;
}

/** Pinta todos los tramos de una vez. Lo usa el test; la isla los deja venir de a uno. */
export function pintarTodaLaCuadra(taller: Taller, escena: Escena): number {
  const cuantos = Math.ceil((escena.nivel.columnas * TILE) / ANCHO_TRAMO);
  for (let i = 0; i < cuantos; i++) tramoDe(taller, escena, i);
  return cuantos;
}

// ---- La cámara -------------------------------------------------------------------------

/** Dónde tiene que estar el borde izquierdo de la pantalla para este cuadro. */
export function camaraDe(m: Mundo, ancho: number, anterior: number | null): number {
  const tope = Math.max(0, m.nivel.columnas * TILE - ancho);
  const z = m.zumba;
  // El Zumba va en el tercio de atrás: lo que importa está adelante.
  const quiere = Math.min(tope, Math.max(0, z.x + ANCHO_ZUMBA / 2 - ancho * 0.38));
  if (anterior === null || Math.abs(quiere - anterior) > ancho) return quiere;
  if (m.fase === 'golpeado') return anterior;
  return anterior + (quiere - anterior) * 0.14;
}

// ---- Lo que se mueve -------------------------------------------------------------------

/** Una chispa: polvo, humo, una gota, o los puntos que saltan. La mueve la isla. */
export interface Chispa {
  x: number;
  y: number;
  vx: number;
  vy: number;
  vida: number;
  tinta: Tinta;
  tam: number;
  texto?: string;
}

export interface Extras {
  /** De 0 a 1: el fogonazo del rayo sobre toda la pantalla. */
  readonly destello: number;
  readonly chispas: readonly Chispa[];
  /** Con movimiento reducido no hay lluvia, ni fogonazo, ni meneo. */
  readonly quieto: boolean;
}

export function sello(pincel: Pincel, estampa: Estampa, cuadro: number, x: number, y: number, espejado = false): void {
  const hoja = (espejado ? estampa.espejo : estampa.cuadros)[cuadro] ?? estampa.cuadros[0]!;
  pincel.drawImage(hoja.lienzo, Math.round(x), Math.round(y));
}

function pintarBicho(o: Obra, taller: Taller, m: Mundo, b: Bicho, cam: number, quieto: boolean): void {
  const { t, pincel } = o;
  const e = taller.estampas;
  const [w, h] = cajaDe(b.tipo);
  const x = b.x - cam;
  const c = m.cuadro;
  const flota = quieto ? 0 : Math.round(Math.sin(c * 0.09 + b.x0) * 1.6);
  switch (b.tipo) {
    case 'birra':
      sello(pincel, e.birra!, 0, x, b.y + flota);
      break;
    case 'faso':
      sello(pincel, e.faso!, quieto ? 0 : Math.floor(c / 14) % 2, x, b.y + flota);
      break;
    case 'gualicho': {
      sello(pincel, e.gualicho!, 0, x, b.y + flota);
      if (!quieto && c % 24 < 12) {
        t('violeta-luz', x - 3, b.y + 2 + flota, 1, 1);
        t('amarillo', x + w + 2, b.y + 6 + flota, 1, 1);
      } else {
        t('violeta-luz', x + w + 1, b.y + flota, 1, 1);
        t('amarillo', x - 2, b.y + 8 + flota, 1, 1);
      }
      break;
    }
    case 'naipe': {
      sello(pincel, e.naipe!, b.dato < 3 ? 0 : 1, x, b.y + flota);
      // El brillo que lo cruza: se ve de lejos.
      const brillo = quieto ? -1 : (c + Math.round(b.x0)) % 70;
      if (brillo >= 0 && brillo < 10) t('estrella', x + brillo, b.y + flota + 1 + Math.floor(brillo / 2), 1, 2);
      break;
    }
    case 'rata':
      sello(pincel, e.rata!, Math.floor(c / 8) % 2, x, b.y - 1, b.vx > 0);
      break;
    case 'perro':
      sello(pincel, e.perro!, b.estado === 1 ? 2 : Math.floor(c / 7) % 2, x - 1, b.y - 2, b.vx > 0);
      break;
    case 'paloma':
      sello(pincel, e.paloma!, Math.floor(c / 9) % 2, x - 1, b.y - 1, b.vx > 0);
      break;
    case 'maceta':
      sello(pincel, e.maceta!, 0, x + (b.estado === 1 && c % 4 < 2 ? 1 : 0), b.y);
      break;
    case 'vidrios':
      sello(pincel, e.vidrios!, 0, x - 1, b.y - 2);
      break;
    case 'linyera': {
      sello(pincel, e.linyera!, b.estado, x, b.y + h - 22);
      // El fueguito sale del tacho: brasas hasta que el Zumba pasa.
      const llama = b.estado === 0 ? 2 : quieto ? 0 : Math.floor(c / 6) % 2;
      sello(pincel, e.fuego!, llama, x, b.y - 1);
      if (b.estado === 1) {
        pincel.globalAlpha = 0.1;
        t('fuego-luz', x - 14, b.y - 12, 38, 34);
        t('fuego-luz', x - 6, b.y - 6, 22, 26);
        pincel.globalAlpha = 1;
      }
      break;
    }
    case 'rayo': {
      const fase = faseDelRayo(b, c);
      if (fase === 0) break;
      const col = Math.floor((b.x + w / 2) / TILE);
      let fila = 0;
      while (fila < FILAS && !'#~%XVULQ'.includes(pielDe(m.nivel, col, fila))) fila++;
      const piso = fila * TILE;
      const cx = Math.round(b.x + w / 2) - cam;
      if (fase === 1) {
        // El aviso: la nube se prende y el piso chisporrotea.
        if (quieto || c % 8 < 5) {
          t('rayo', cx - 5, 26, 10, 2);
          t('rayo', cx - 2, 29, 4, 1);
          t('rayo', cx - 1, piso - 1, 2, 1);
          t('rayo', cx - 5 + (c % 3) * 4, piso - 3, 1, 1);
          for (let y = 34; y < piso - 4; y += 9) t('rayo', cx, y, 1, 2);
        }
      } else {
        // El rayo: un zigzag de arriba hasta lo primero firme.
        const ciclo = Math.floor(c / 4);
        let rx = cx;
        for (let y = 0; y < piso; y += 8) {
          const paso = Math.round((azar(ciclo, y + col) - 0.5) * 9);
          t('rayo', Math.min(rx, rx + paso) - 1, y, Math.abs(paso) + 3, 2);
          t('rayo', rx + paso - 1, y, 3, Math.min(8, piso - y));
          t('blanco', rx + paso, y, 1, Math.min(8, piso - y));
          rx += paso;
          if (Math.abs(rx - cx) > 5) rx = cx;
        }
        t('rayo', cx - 7, piso - 2, 14, 2);
        t('blanco', cx - 3, piso - 4, 6, 2);
      }
      break;
    }
  }
}

function pintarZumba(o: Obra, taller: Taller, m: Mundo, cam: number, quieto: boolean): void {
  const { t, pincel } = o;
  const z = m.zumba;
  const c = m.cuadro;
  if (m.fase === 'jugando' && z.intocable > 0 && c % 6 < 3) return;
  let cuadro: number = CUADRO_ZUMBA.quieto;
  if (m.fase === 'golpeado') cuadro = CUADRO_ZUMBA.golpe;
  else if (m.fase === 'colgado' || m.fase === 'pasado') {
    if (m.enTecho) cuadro = !quieto && c % 40 < 20 ? CUADRO_ZUMBA.festeja : CUADRO_ZUMBA.quieto;
    else cuadro = CUADRO_ZUMBA.colgado[quieto ? 0 : Math.floor(c / 14) % 2]!;
  } else if (!z.enPiso) cuadro = z.vy < 0 ? CUADRO_ZUMBA.salta : CUADRO_ZUMBA.cae;
  else if (Math.abs(z.vx) > 10) cuadro = CUADRO_ZUMBA.corre[Math.floor(Math.abs(z.x) / 7) % 4]!;
  const x = Math.round(z.x) - 3 - cam;
  const y = Math.round(z.y) - 4;

  if (z.gualicho > 0 && (z.gualicho > 90 || c % 8 < 4)) {
    // El gualicho apretado en las manos: seis chispas que le dan vueltas.
    for (let k = 0; k < 6; k++) {
      const ang = c * 0.16 + k * 1.047;
      const px = x + 8 + Math.round(Math.cos(ang) * 11);
      const py = y + 12 + Math.round(Math.sin(ang) * 14);
      t(k % 2 === 0 ? 'violeta-luz' : 'amarillo', px, py, k % 2 === 0 ? 2 : 1, k % 2 === 0 ? 2 : 1);
    }
  }
  sello(pincel, taller.estampas.zumba!, cuadro, x, y, z.mira === -1);
  if (z.flota > 0 && (z.flota > 90 || c % 8 < 4)) {
    // El faso: la nubecita que lo sostiene.
    const meneo = quieto ? 0 : Math.round(Math.sin(c * 0.2) * 1.5);
    t('humo', x + 2 + meneo, y + 25, 5, 2);
    t('humo', x + 9 - meneo, y + 26, 5, 2);
    t('yerba', x + 6, y + 24, 3, 1);
  }
}

function pintarLluvia(o: Obra, clima: Clima, ancho: number, cuadro: number, cam: number): void {
  const { t, pincel } = o;
  const gotas = Math.round(ancho * (clima === 'tormenta' ? 0.42 : 0.26));
  const viento = clima === 'tormenta' ? 3 : 1;
  pincel.globalAlpha = 0.55;
  for (let i = 0; i < gotas; i++) {
    const vel = 4 + Math.floor(azar(i, 71) * 3);
    const y = (Math.floor(azar(i, 72) * ALTO) + cuadro * vel) % ALTO;
    const x0 = Math.floor(azar(i, 73) * (ancho + 60)) - cuadro * viento - cam * 0.5;
    const x = ((Math.floor(x0) % (ancho + 60)) + (ancho + 60)) % (ancho + 60) - 30;
    t('lluvia', x, y, 1, 3);
    t('lluvia', x - (viento > 1 ? 1 : 0), y + 3, 1, 2);
  }
  pincel.globalAlpha = 1;
}

/** Cada luz que queda en el apagón: dónde está y hasta dónde llega. */
interface Luz {
  readonly x: number;
  readonly y: number;
  readonly r: number;
}

/**
 * El apagón: todo oscuro menos lo que está cerca del Zumba, de un fueguito o del bondi.
 *
 * No hay ni un degradado: son dos capas de tinta plana con alfa, recortadas en renglones de
 * cuatro pixeles, así que el borde de la luz baja en dos escalones. Lo de afuera no desaparece:
 * queda en silueta, que es lo que deja saltar un pozo sin adivinar.
 */
function pintarOscuridad(o: Obra, m: Mundo, ancho: number, cam: number, quieto: boolean): void {
  const { t, pincel } = o;
  const z = m.zumba;
  const tiembla = quieto ? 0 : Math.floor(m.cuadro / 9) % 3 === 0 ? 2 : 0;
  const luces: Luz[] = [{ x: z.x + ANCHO_ZUMBA / 2 - cam, y: z.y + 8, r: z.gualicho > 0 ? 74 : 54 }];
  for (const b of m.bichos) if (b.tipo === 'linyera') luces.push({ x: b.x + 8 - cam, y: b.y + 4, r: (b.estado === 1 ? 46 : 26) + tiembla });
  const piso = m.nivel.pisoBondi;
  luces.push({ x: m.bondi.x + 34 - cam, y: piso - 30, r: 46 }, { x: m.bondi.x + 92 - cam, y: piso - 30, r: 52 });
  for (const [suma, alfa] of [[0, 0.46], [16, 0.62]] as const) {
    pincel.globalAlpha = alfa;
    for (let y = 0; y < ALTO; y += 4) {
      const claros: [number, number][] = [];
      for (const l of luces) {
        const dy = y + 2 - l.y;
        const r = l.r + suma;
        if (Math.abs(dy) >= r) continue;
        const medio = Math.round(Math.sqrt(r * r - dy * dy) / 2) * 2;
        if (l.x + medio > 0 && l.x - medio < ancho) claros.push([Math.round(l.x) - medio, Math.round(l.x) + medio]);
      }
      claros.sort((a, b) => a[0] - b[0]);
      let x = 0;
      for (const [desde, hasta] of claros) {
        if (desde > x) t('noche-1', x, y, desde - x, 4);
        x = Math.max(x, hasta);
      }
      if (x < ancho) t('noche-1', x, y, ancho - x, 4);
    }
  }
  pincel.globalAlpha = 1;
  // Lo que se ve igual en lo oscuro: los ojos de los bichos, el filo del vidrio y los naipes.
  for (const b of m.bichos) {
    if (!b.vivo || b.x - cam < -20 || b.x - cam > ancho + 20) continue;
    const [w] = cajaDe(b.tipo);
    const x = b.x - cam;
    if (b.tipo === 'rata' || b.tipo === 'perro') {
      const cara = b.vx > 0 ? x + w - 3 : x + 1;
      const alto = b.tipo === 'rata' ? 1 : 2;
      t(b.tipo === 'rata' ? 'rojo-luz' : 'amarillo', cara, b.y + alto, 1, 1);
      t(b.tipo === 'rata' ? 'rojo-luz' : 'amarillo', cara + 2, b.y + alto, 1, 1);
    } else if (b.tipo === 'vidrios') {
      t('ventana-fria', x + 2, b.y, 1, 1);
      t('blanco', x + 7, b.y - 1, 1, 1);
    } else if (b.tipo === 'naipe') {
      t('estrella', x + 4, b.y + 2, 2, 7);
      t('estrella', x + 1, b.y + 5, 8, 1);
    } else if (b.tipo === 'birra' || b.tipo === 'faso' || b.tipo === 'gualicho') {
      t(b.tipo === 'gualicho' ? 'violeta-luz' : 'ambar-luz', x + Math.floor(w / 2), b.y + 3, 1, 2);
    }
  }
}

/** El viento de la costanera: primero pasan dos papeles, después la ráfaga raya el aire. */
function pintarViento(o: Obra, m: Mundo, ancho: number, cam: number): void {
  const { t, pincel } = o;
  const { fase, sentido } = vientoEn(m.nivel.clima, m.cuadro);
  if (fase === 0) return;
  const largo = ancho + 80;
  const vuelta = (x: number): number => (((Math.floor(x) % largo) + largo) % largo) - 40;
  const vel = fase === 1 ? 1.6 : 4.6;
  if (fase === 2) {
    pincel.globalAlpha = 0.5;
    const rayas = Math.round(ancho / 14);
    for (let i = 0; i < rayas; i++) {
      const x = vuelta(azar(i, 61) * largo + sentido * m.cuadro * (vel + azar(i, 63) * 2) - cam * 0.6);
      t('blanco', x, 14 + Math.floor(azar(i, 62) * 124), 10 + Math.floor(azar(i, 64) * 16), 1);
    }
    pincel.globalAlpha = 1;
  }
  const papeles = fase === 1 ? 4 : 9;
  for (let i = 0; i < papeles; i++) {
    const x = vuelta(azar(i, 65) * largo + sentido * m.cuadro * (vel + azar(i, 66)) - cam * 0.8);
    const y = 40 + Math.floor(azar(i, 67) * 92) + Math.round(Math.sin(m.cuadro * 0.13 + i * 2) * 5);
    const parado = Math.floor(m.cuadro / 5 + i) % 2 === 0;
    t('tinta', x - 1, y - 1, parado ? 4 : 6, parado ? 6 : 4);
    t(i % 3 === 0 ? 'hoja-luz' : 'blanco', x, y, parado ? 2 : 4, parado ? 4 : 2);
  }
}

/** Pinta un cuadro entero. `camX` es el borde izquierdo de la pantalla, en px del nivel. */
export function pintarCuadro(pincel: Pincel, taller: Taller, escena: Escena, m: Mundo, camX: number, extras: Extras): void {
  const o = obraEn(pincel, taller.paleta, taller.carteles);
  const { t } = o;
  const ancho = escena.ancho;
  const cam = Math.round(camX);
  const e = taller.estampas;

  pincel.globalAlpha = 1;
  pincel.drawImage(escena.cielo.lienzo, 0, 0);
  for (const capa of [0, 1] as const) {
    const corrido = Math.floor(cam * (capa === 0 ? 0.1 : 0.26)) % ANCHO_LEJOS;
    for (let x = -corrido; x < ancho; x += ANCHO_LEJOS) pincel.drawImage(escena.lejos[capa].lienzo, x, 0);
  }

  const i0 = Math.floor(cam / ANCHO_TRAMO);
  const i1 = Math.floor((cam + ancho - 1) / ANCHO_TRAMO);
  for (let i = i0; i <= i1; i++) {
    const hoja = tramoDe(taller, escena, i);
    if (hoja) pincel.drawImage(hoja.lienzo, i * ANCHO_TRAMO - cam, 0);
  }

  // Primero lo que no muerde, después lo que sí, después el bondi y el Zumba.
  const visibles = m.bichos.filter((b) => b.vivo && b.x - cam > -60 && b.x - cam < ancho + 60);
  for (const b of visibles) if (b.tipo === 'linyera' || b.tipo === 'vidrios') pintarBicho(o, taller, m, b, cam, extras.quieto);
  for (const b of visibles) if (b.tipo !== 'linyera' && b.tipo !== 'vidrios' && b.tipo !== 'rayo') pintarBicho(o, taller, m, b, cam, extras.quieto);
  pintarBondi(o, taller, m, cam);
  pintarZumba(o, taller, m, cam, extras.quieto);

  if (m.amor.activo) {
    // El amor: late, y deja una estela.
    const late = !extras.quieto && m.cuadro % 30 < 8 ? 1 : 0;
    const ax = Math.round(m.amor.x) - cam;
    const ay = Math.round(m.amor.y);
    t('rosa', ax - 6, ay + 5, 2, 2);
    t('rosa-luz', ax - 11, ay + 3, 1, 1);
    sello(pincel, e.corazon!, 0, ax, ay - late);
  }

  for (const b of visibles) if (b.tipo === 'rayo') pintarBicho(o, taller, m, b, cam, extras.quieto);

  if (m.nivel.clima === 'apagon') pintarOscuridad(o, m, ancho, cam, extras.quieto);
  if (m.nivel.clima === 'viento') pintarViento(o, m, ancho, cam);

  for (const ch of extras.chispas) {
    const x = Math.round(ch.x) - cam;
    if (ch.texto) {
      escribir(t, ch.texto, x + 1, Math.round(ch.y) + 1, 'tinta');
      escribir(t, ch.texto, x, Math.round(ch.y), ch.tinta);
    } else t(ch.tinta, x, ch.y, ch.tam, ch.tam);
  }

  if (llueve(m.nivel.clima) && !extras.quieto) pintarLluvia(o, m.nivel.clima, ancho, m.cuadro, cam);

  if (extras.destello > 0 && !extras.quieto) {
    pincel.globalAlpha = Math.min(0.5, extras.destello * 0.5);
    t('rayo', 0, 0, ancho, ALTO);
    pincel.globalAlpha = 1;
  }
}

/** Cuánto mide el Zumba dibujado, para que la isla sepa dónde salpicar. */
export const PIES_DEL_ZUMBA = ALTO_ZUMBA;

/**
 * El mundo de "Un pacman en el Savoy" (`IDEA-07`, `D-112`): las reglas, sin pantalla ni sonido.
 *
 * Es el fichín de siempre —comer el laberinto entero con cuatro que te corren, y darlos vuelta
 * cuando te comés la pastilla grande—, contado con la letra de *Un Pacman en el Savoy*:
 *
 * - Los puntos son **redonditos de ricota**.
 * - La pastilla es un **ojo de vidrio**: *"Un buen par de ojos de vidrio, y tu mirada tiende a
 *   mejorar"*. Mientras dura, el pac-man tiene **hambre** (*"y todo el hambre del nuevo pac-man"*).
 * - Los cuatro que corren son **las nuevas supersticiones**: el Sermón, el Ladrido, el Rayo y la
 *   Risa rubia. Cada una persigue a su manera, con la cabeza de los cuatro del original.
 * - El **mono**, que *"es de él"*: pasa una vez por piso, y si lo agarrás te sigue y se come el
 *   próximo golpe por vos. Es lo único que el original no tenía.
 *
 * Todo es puro y a paso fijo (60 por segundo): misma semilla y mismo mando, misma partida. Así
 * la juega el piloto en los tests.
 */

import {
  ANCHO, CELDA, COLS, EJE, FILA_ADENTRO, FILA_AFUERA, FILA_REGALO, FILAS,
  armarPlano, celdaDe, centro, indice, seCamina, type Comida, type Plano,
} from './plano.ts';

export const DIRS = [
  { x: 0, y: -1 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 1, y: 0 },
] as const;
/** 0 arriba, 1 izquierda, 2 abajo, 3 derecha: en ese orden se desempata, como en el original. */
export type Dir = 0 | 1 | 2 | 3;
export const alReves = (d: Dir): Dir => ((d + 2) % 4) as Dir;

export const QUIENES = ['sermon', 'ladrido', 'rayo', 'risa'] as const;
export type Quien = (typeof QUIENES)[number];

export interface Piso {
  readonly id: string;
  readonly quien: string;
  readonly regalo: { readonly figura: string; readonly valor: number };
  /** Píxeles por paso. */
  readonly pacman: number;
  readonly fantasma: number;
  readonly asustado: number;
  readonly boca: number;
  /** Cuántos pasos dura el hambre. Con `azar`, a veces dura más y a veces menos. */
  readonly hambre: number;
  readonly azar: boolean;
  /** Con cuántos redonditos en el piso el Sermón se apura. */
  readonly apuro: number;
  /** Pasos de cada turno: se dispersan, persiguen, se dispersan… Después del último, persiguen. */
  readonly turnos: readonly number[];
  /** A los cuántos pasos sale cada una del ascensor. */
  readonly salen: readonly number[];
  readonly plano: readonly string[];
}

export interface Hotel {
  readonly vidas: number;
  readonly fichaExtra: number;
  readonly pisos: readonly Piso[];
}

export type Fase = 'lista' | 'jugando' | 'mordida' | 'muere' | 'limpio' | 'ascensor' | 'terminado' | 'ganado';

export type Evento =
  | 'redondito' | 'ojo' | 'come' | 'regalo' | 'asomaRegalo' | 'asomaMono' | 'mono' | 'monoPaga'
  | 'golpe' | 'ficha' | 'limpio' | 'ascensor' | 'piso' | 'fin' | 'ganado' | 'seVaElHambre';

export interface Movil {
  x: number;
  y: number;
  dir: Dir;
}

export interface Superst extends Movil {
  readonly quien: Quien;
  estado: 'casa' | 'saliendo' | 'calle' | 'ojos' | 'entrando';
  asustada: boolean;
  /** Pasos que faltan para que salga del ascensor. */
  falta: number;
  darVuelta: boolean;
}

export interface Mono extends Movil {
  /** Suelto por el piso, o atrás tuyo. */
  sigue: boolean;
  resto: number;
}

export interface Mundo {
  readonly hotel: Hotel;
  piso: number;
  plano: Plano;
  comida: Comida[];
  quedan: number;
  puntos: number;
  vidas: number;
  fichaDada: boolean;
  fase: Fase;
  /** Pasos que le quedan a la fase, cuando es de las que se terminan solas. */
  espera: number;
  /** Pasos jugados del piso, desde el último arranque. */
  reloj: number;
  /** Pasos desde que nació el mundo: para animar. */
  cuadro: number;
  pac: Movil & { quiere: Dir; quieto: boolean };
  supers: Superst[];
  turno: number;
  restoTurno: number;
  hambre: number;
  /** Lo que duraba el hambre cuando arrancó. */
  hambreTotal: number;
  /** Cuántas van con este ojo. */
  seguidas: number;
  mordida: { x: number; y: number; valor: number; quien: Quien } | null;
  regalo: number;
  regalosDados: number;
  /** Un cartelito de puntos donde estaba el regalo. */
  cobrado: number;
  mono: Mono | null;
  monoDado: boolean;
  /** Pasos en que nadie te toca, después de que el mono pagó. */
  gracia: number;
  estela: { x: number; y: number; dir: Dir }[];
  comidas: number;
  redonditos: number;
  semilla: number;
}

/** Cuánto dura cada cosa que se mira y no se juega, en pasos. */
export const ESPERA = {
  lista: 132,
  listaCorta: 80,
  mordida: 36,
  muere: 96,
  limpio: 84,
  ascensor: 280,
  regalo: 570,
  mono: 1100,
  gracia: 90,
} as const;

export const VALE = { redondito: 10, ojo: 50, come: 200, mono: 500 } as const;
const PASO_OJOS = 2.8;
const TOCA = 8;
/** Hasta cuántos píxeles antes o después de la esquina se puede doblar. Perdona al pulgar. */
export const PERDON = 4;

/** El azar del mundo: siempre el mismo con la misma semilla. */
function azar(m: Mundo): number {
  m.semilla = (Math.imul(m.semilla, 1103515245) + 12345) & 0x7fffffff;
  return (m.semilla >>> 8) / 0x800000;
}

export const pisoDe = (m: Mundo): Piso => m.hotel.pisos[m.piso]!;

export function crearMundo(hotel: Hotel, semilla: number, piso = 0): Mundo {
  const plano = armarPlano(hotel.pisos[piso]!.plano);
  const m: Mundo = {
    hotel, piso, plano, comida: [], quedan: 0, puntos: 0, vidas: hotel.vidas, fichaDada: false,
    fase: 'lista', espera: ESPERA.lista, reloj: 0, cuadro: 0,
    pac: { x: 0, y: 0, dir: 1, quiere: 1, quieto: true },
    supers: [], turno: 0, restoTurno: 0, hambre: 0, hambreTotal: 1, seguidas: 0, mordida: null,
    regalo: 0, regalosDados: 0, cobrado: 0, mono: null, monoDado: false, gracia: 0, estela: [],
    comidas: 0, redonditos: 0, semilla: semilla | 1,
  };
  entrarAlPiso(m, piso);
  return m;
}

export function entrarAlPiso(m: Mundo, piso: number): void {
  m.piso = piso;
  m.plano = armarPlano(pisoDe(m).plano);
  m.comida = [...m.plano.comida];
  m.quedan = m.plano.total;
  m.regalosDados = 0;
  m.cobrado = 0;
  m.monoDado = false;
  acomodar(m, ESPERA.lista);
}

/** Cada uno a su lugar, con el piso como está. */
function acomodar(m: Mundo, espera: number): void {
  const piso = pisoDe(m);
  m.fase = 'lista';
  m.espera = espera;
  m.reloj = 0;
  m.pac = { x: centro(m.plano.arranque.c), y: centro(m.plano.arranque.f), dir: 1, quiere: 1, quieto: true };
  m.supers = QUIENES.map((quien, i): Superst => ({
    quien,
    x: i === 0 ? centro(EJE) : centro(EJE + [0, 0, -1, 1][i]!),
    y: centro(i === 0 ? FILA_AFUERA : FILA_ADENTRO),
    dir: 1,
    estado: i === 0 ? 'calle' : 'casa',
    asustada: false,
    falta: piso.salen[i] ?? 0,
    darVuelta: false,
  }));
  m.turno = 0;
  m.restoTurno = piso.turnos[0] ?? 0;
  m.hambre = 0;
  m.seguidas = 0;
  m.mordida = null;
  m.regalo = 0;
  m.mono = null;
  m.gracia = 0;
  m.estela = [];
}

/** Si ahora toca perseguir o irse cada una a su rincón. */
export const persiguen = (m: Mundo): boolean => m.turno % 2 === 1 || m.turno >= pisoDe(m).turnos.length;

// ---- Caminar por los pasillos --------------------------------------------------------------

/** Da la vuelta por la boca: el que sale por un costado entra por el otro. */
function envolver(q: Movil): void {
  if (q.x < -CELDA / 2) q.x += ANCHO;
  else if (q.x >= ANCHO + CELDA / 2) q.x -= ANCHO;
}

/**
 * Camina `v` píxeles, parando en cada centro de celda para que `elegir` diga para dónde sigue.
 * `null` es quedarse. Devuelve si se movió.
 */
function caminar(q: Movil, v: number, elegir: (c: number, f: number) => Dir | null): boolean {
  let resta = v;
  let movio = false;
  for (let i = 0; i < 8 && resta > 1e-6; i++) {
    const c = celdaDe(q.x);
    const f = celdaDe(q.y);
    const dx = centro(c) - q.x;
    const dy = centro(f) - q.y;
    const d = DIRS[q.dir];
    // Lo que falta hasta el próximo centro, para el lado que camina.
    let falta = dx * d.x + dy * d.y;
    if (Math.abs(falta) < 1e-6) {
      q.x = centro(c);
      q.y = centro(f);
      const dir = elegir(c, f);
      if (dir === null) return movio;
      q.dir = dir;
      falta = CELDA;
    } else if (falta < 0) falta += CELDA;
    const paso = Math.min(resta, falta);
    q.x += DIRS[q.dir].x * paso;
    q.y += DIRS[q.dir].y * paso;
    resta -= paso;
    movio = true;
    envolver(q);
  }
  return movio;
}

const hayPaso = (m: Mundo, c: number, f: number, d: Dir): boolean => seCamina(m.plano, c + DIRS[d].x, f + DIRS[d].y);

function moverPac(m: Mundo): void {
  const p = m.pac;
  if (p.quiere !== p.dir) {
    if (p.quiere === alReves(p.dir)) p.dir = p.quiere;
    else {
      // Doblar un poco antes o un poco después de la esquina también vale.
      const c = celdaDe(p.x);
      const f = celdaDe(p.y);
      const lejos = Math.abs(p.x - centro(c)) + Math.abs(p.y - centro(f));
      if (lejos <= PERDON && lejos > 0 && c >= 0 && c < COLS && hayPaso(m, c, f, p.quiere)) {
        p.x = centro(c);
        p.y = centro(f);
      }
    }
  }
  const hay = m.comida[indice(celdaDe(p.x), celdaDe(p.y))] === 'redondito';
  // Masticando va un pelo más lento, como en el original: por eso te alcanzan si vas comiendo.
  const v = pisoDe(m).pacman * (m.hambre > 0 ? 1.1 : 1) * (hay ? 0.92 : 1);
  p.quieto = !caminar(p, v, (c, f) => (hayPaso(m, c, f, p.quiere) ? p.quiere : hayPaso(m, c, f, p.dir) ? p.dir : null));
}

// ---- Las supersticiones ---------------------------------------------------------------------

const RINCON: Readonly<Record<Quien, readonly [number, number]>> = {
  sermon: [COLS - 2, -1],
  ladrido: [1, -1],
  rayo: [COLS - 1, FILAS],
  risa: [0, FILAS],
};

/** Adónde va cada una. Es la cabeza de los cuatro del original, en su medida. */
export function blancoDe(m: Mundo, s: Superst): readonly [number, number] {
  if (s.estado === 'ojos') return [EJE, FILA_AFUERA];
  const pc = celdaDe(m.pac.x);
  const pf = celdaDe(m.pac.y);
  const d = DIRS[m.pac.dir];
  const apurado = s.quien === 'sermon' && m.quedan <= pisoDe(m).apuro;
  if (!persiguen(m) && !apurado) return RINCON[s.quien];
  switch (s.quien) {
    // El Sermón va derecho a vos: no te larga.
    case 'sermon':
      return [pc, pf];
    // El Ladrido te sale al cruce: cuatro celdas adelante.
    case 'ladrido':
      return [pc + d.x * 4, pf + d.y * 4];
    // El Rayo cae del otro lado: se apoya en el Sermón para encerrarte.
    case 'rayo': {
      const guia = m.supers[0]!;
      const ac = pc + d.x * 2;
      const af = pf + d.y * 2;
      return [ac * 2 - celdaDe(guia.x), af * 2 - celdaDe(guia.y)];
    }
    // La Risa rubia se te viene encima y, cuando está cerca, se va riéndose.
    case 'risa': {
      const lejos = Math.hypot(pc - celdaDe(s.x), pf - celdaDe(s.y));
      return lejos > 6 ? [pc, pf] : RINCON.risa;
    }
  }
}

function elegirPara(m: Mundo, s: Superst, c: number, f: number): Dir | null {
  const libres = ([0, 1, 2, 3] as const).filter((d) => d !== alReves(s.dir) && hayPaso(m, c, f, d));
  if (libres.length === 0) return hayPaso(m, c, f, alReves(s.dir)) ? alReves(s.dir) : null;
  if (s.asustada && s.estado === 'calle') return libres[Math.floor(azar(m) * libres.length)]!;
  const [bc, bf] = blancoDe(m, s);
  let mejor = libres[0]!;
  let menos = Infinity;
  for (const d of libres) {
    const lejos = (c + DIRS[d].x - bc) ** 2 + (f + DIRS[d].y - bf) ** 2;
    if (lejos < menos) {
      menos = lejos;
      mejor = d;
    }
  }
  return mejor;
}

function moverSuper(m: Mundo, s: Superst): void {
  const piso = pisoDe(m);
  const puerta = centro(EJE);
  const acercar = (desde: number, hasta: number, v: number): number =>
    Math.abs(hasta - desde) <= v ? hasta : desde + Math.sign(hasta - desde) * v;

  switch (s.estado) {
    case 'casa':
      if (--s.falta <= 0) s.estado = 'saliendo';
      return;
    case 'saliendo':
      if (s.x !== puerta) {
        s.dir = s.x < puerta ? 3 : 1;
        s.x = acercar(s.x, puerta, 0.6);
      } else {
        s.dir = 0;
        s.y = acercar(s.y, centro(FILA_AFUERA), 0.6);
        if (s.y === centro(FILA_AFUERA)) {
          s.estado = 'calle';
          s.dir = 1;
        }
      }
      return;
    case 'entrando':
      s.dir = 2;
      s.y = acercar(s.y, centro(FILA_ADENTRO), 1.4);
      if (s.y === centro(FILA_ADENTRO)) s.estado = 'saliendo';
      return;
    case 'ojos':
      caminar(s, PASO_OJOS, (c, f) => {
        if (c === EJE && f === FILA_AFUERA) {
          s.estado = 'entrando';
          return null;
        }
        return elegirPara(m, s, c, f);
      });
      return;
    case 'calle': {
      if (s.darVuelta) {
        s.darVuelta = false;
        s.dir = alReves(s.dir);
      }
      const enBoca = m.plano.terreno[indice(celdaDe(s.x), celdaDe(s.y))] === 'boca';
      let v = s.asustada ? piso.asustado : piso.fantasma;
      // El Sermón, cuando queda poco para comer, te corre más rápido que vos.
      if (!s.asustada && s.quien === 'sermon' && m.quedan <= piso.apuro) v = piso.pacman * (m.quedan <= piso.apuro / 2 ? 1.05 : 1);
      if (enBoca) v = Math.min(v, piso.boca);
      caminar(s, v, (c, f) => elegirPara(m, s, c, f));
    }
  }
}

// ---- El mono --------------------------------------------------------------------------------

/** A cuántos pasos tuyos camina el mono cuando te sigue. */
const ATRAS = 11;

function moverMono(m: Mundo, eventos: Evento[]): void {
  const mono = m.mono;
  if (!mono) return;
  if (mono.sigue) {
    const donde = m.estela[Math.max(0, m.estela.length - ATRAS)];
    if (donde) Object.assign(mono, donde);
    return;
  }
  caminar(mono, 0.8, (c, f) => {
    const libres = ([0, 1, 2, 3] as const).filter((d) => d !== alReves(mono.dir) && hayPaso(m, c, f, d));
    return libres.length ? libres[Math.floor(azar(m) * libres.length)]! : alReves(mono.dir);
  });
  if (--mono.resto <= 0) {
    m.mono = null;
    return;
  }
  if (distancia(mono, m.pac) < TOCA) {
    mono.sigue = true;
    sumar(m, VALE.mono, eventos);
    eventos.push('mono');
  }
}

// ---- Comer, morir, subir -------------------------------------------------------------------

export function distancia(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

function sumar(m: Mundo, n: number, eventos: Evento[]): void {
  m.puntos += n;
  if (!m.fichaDada && m.puntos >= m.hotel.fichaExtra) {
    m.fichaDada = true;
    m.vidas++;
    eventos.push('ficha');
  }
}

function comer(m: Mundo, eventos: Evento[]): void {
  const c = celdaDe(m.pac.x);
  const f = celdaDe(m.pac.y);
  const n = indice(c, f);
  const que = m.comida[n];
  if (que && que !== 'nada' && distancia(m.pac, { x: centro(c), y: centro(f) }) <= PERDON) {
    m.comida[n] = 'nada';
    m.quedan--;
    m.redonditos++;
    sumar(m, VALE[que], eventos);
    eventos.push(que);
    if (que === 'ojo') darHambre(m);
    const comido = m.plano.total - m.quedan;
    if (m.regalosDados < 2 && comido >= Math.floor((m.plano.total * (m.regalosDados + 1)) / 3)) {
      m.regalosDados++;
      m.regalo = ESPERA.regalo;
      eventos.push('asomaRegalo');
    }
    if (!m.monoDado && comido >= Math.floor(m.plano.total / 2)) {
      m.monoDado = true;
      // Entra por la boca más lejana a vos: por ahí nunca aparece encima.
      const bocas = m.plano.terreno.flatMap((t, i) => (t === 'boca' && (i % COLS === 0 || i % COLS === COLS - 1) ? [i] : []));
      const lejos = (i: number): number => distancia({ x: centro(i % COLS), y: centro(Math.floor(i / COLS)) }, m.pac);
      const boca = bocas.sort((a, b) => lejos(b) - lejos(a))[0]!;
      m.mono = { x: centro(boca % COLS), y: centro(Math.floor(boca / COLS)), dir: boca % COLS === 0 ? 3 : 1, sigue: false, resto: ESPERA.mono };
      eventos.push('asomaMono');
    }
  }
  if (m.regalo > 0) {
    m.regalo--;
    if (distancia(m.pac, { x: centro(EJE), y: centro(FILA_REGALO) }) < TOCA) {
      m.regalo = 0;
      m.cobrado = 90;
      sumar(m, pisoDe(m).regalo.valor, eventos);
      eventos.push('regalo');
    }
  }
}

function darHambre(m: Mundo): void {
  const piso = pisoDe(m);
  // En el casino, a veces gana y a veces pierde: dura entre la mitad y una vez y media.
  m.hambre = Math.round(piso.hambre * (piso.azar ? 0.5 + azar(m) : 1));
  m.hambreTotal = m.hambre;
  m.seguidas = 0;
  for (const s of m.supers) {
    if (s.estado === 'ojos' || s.estado === 'entrando') continue;
    s.asustada = true;
    if (s.estado === 'calle') s.darVuelta = true;
  }
}

function chocar(m: Mundo, eventos: Evento[]): void {
  for (const s of m.supers) {
    if (s.estado !== 'calle' || distancia(s, m.pac) >= TOCA) continue;
    if (s.asustada) {
      const valor = VALE.come * 2 ** m.seguidas;
      m.seguidas++;
      m.comidas++;
      s.asustada = false;
      s.estado = 'ojos';
      m.mordida = { x: s.x, y: s.y, valor, quien: s.quien };
      m.fase = 'mordida';
      m.espera = ESPERA.mordida;
      sumar(m, valor, eventos);
      eventos.push('come');
      return;
    }
    if (m.gracia > 0) continue;
    if (m.mono?.sigue) {
      // El mono es de él: se le cuelga a la superstición y se van los dos al ascensor.
      m.mono = null;
      s.estado = 'ojos';
      m.gracia = ESPERA.gracia;
      eventos.push('monoPaga');
      return;
    }
    m.vidas--;
    m.fase = 'muere';
    m.espera = ESPERA.muere;
    eventos.push('golpe');
    return;
  }
}

/** Un paso del mundo. `quiere` es para dónde apunta el mando; `null`, lo último que pidió. */
export function avanzar(m: Mundo, quiere: Dir | null): Evento[] {
  const eventos: Evento[] = [];
  m.cuadro++;
  if (m.fase === 'terminado' || m.fase === 'ganado') return eventos;
  if (quiere !== null) m.pac.quiere = quiere;

  if (m.fase !== 'jugando') {
    if (m.fase === 'mordida') for (const s of m.supers) if (s.estado === 'ojos' || s.estado === 'entrando') moverSuper(m, s);
    if (--m.espera > 0) return eventos;
    switch (m.fase) {
      case 'lista':
      case 'mordida':
        m.fase = 'jugando';
        m.mordida = null;
        break;
      case 'muere':
        if (m.vidas > 0) acomodar(m, ESPERA.listaCorta);
        else {
          m.fase = 'terminado';
          eventos.push('fin');
        }
        break;
      case 'limpio':
        m.fase = 'ascensor';
        m.espera = ESPERA.ascensor;
        eventos.push('ascensor');
        break;
      case 'ascensor':
        if (m.piso + 1 < m.hotel.pisos.length) {
          entrarAlPiso(m, m.piso + 1);
          eventos.push('piso');
        } else {
          m.fase = 'ganado';
          eventos.push('ganado');
        }
        break;
    }
    return eventos;
  }

  m.reloj++;
  if (m.cobrado > 0) m.cobrado--;
  if (m.gracia > 0) m.gracia--;
  if (m.hambre > 0) {
    if (--m.hambre === 0) {
      for (const s of m.supers) s.asustada = false;
      eventos.push('seVaElHambre');
    }
  } else if (m.turno < pisoDe(m).turnos.length && --m.restoTurno <= 0) {
    // Mientras dura el hambre, el reloj de los turnos espera.
    m.turno++;
    m.restoTurno = pisoDe(m).turnos[m.turno] ?? 0;
    for (const s of m.supers) if (s.estado === 'calle') s.darVuelta = true;
  }

  moverPac(m);
  m.estela.push({ x: m.pac.x, y: m.pac.y, dir: m.pac.dir });
  if (m.estela.length > ATRAS) m.estela.shift();
  comer(m, eventos);
  if (m.quedan === 0) {
    m.fase = 'limpio';
    m.espera = ESPERA.limpio;
    m.hambre = 0;
    m.mono = null;
    m.regalo = 0;
    eventos.push('limpio');
    return eventos;
  }
  // Se mira antes y después de que caminen: así dos que se cruzan de frente no se atraviesan.
  chocar(m, eventos);
  if (m.fase !== 'jugando') return eventos;
  for (const s of m.supers) moverSuper(m, s);
  moverMono(m, eventos);
  chocar(m, eventos);
  return eventos;
}

/** Saltea lo que se mira: la tarjeta del ascensor. */
export function apurar(m: Mundo): void {
  if (m.fase === 'ascensor') m.espera = Math.min(m.espera, 1);
}

export const PASO = 1 / 60;

/** Juega `dt` segundos de a pasos fijos. Lo que no llega a un paso queda para la próxima. */
export function jugarTiempo(m: Mundo, quiere: Dir | null, sobra: number, dt: number): { sobra: number; eventos: Evento[] } {
  let resto = sobra + dt;
  const eventos: Evento[] = [];
  while (resto >= PASO) {
    resto -= PASO;
    eventos.push(...avanzar(m, quiere));
  }
  return { sobra: resto, eventos };
}

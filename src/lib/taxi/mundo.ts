/**
 * El mundo de "Toxi Taxi" (`D-95`): todas las reglas, y ninguna pantalla.
 *
 * Un taxi anda por las calles de una grilla, de noche. **Hay varios pasajes esperando a la vez**,
 * cada uno en un lugar y con su viaje: el taxi elige a cuál levanta, lo lleva, cobra, y cada
 * viaje cobrado le suma segundos a un reloj que no para. Cuando el reloj se acaba, se acabó la
 * noche. Elegir es el juego: el que va lejos paga más y suma más segundos, pero el que espera se
 * cansa y se va.
 *
 * Cuatro cosas salen de la letra de «Toxi-Taxi»:
 *
 * - **La sombra va atrás.** Otro taxi, oscuro, repite el camino del tuyo unos metros más atrás.
 *   Mientras andás no te alcanza; si frenás contra una pared, si te frenan las moscas o si volvés
 *   sobre tus pasos, sí. Te saca segundos del reloj y te corta la racha.
 * - **Las moscas.** Enjambres que pasean por las calles. Adentro de uno el taxi anda a menos de
 *   la mitad.
 * - **El toque.** Un bocinazo espanta las moscas de alrededor, corre los autos al cordón y deja
 *   quieta a la sombra un rato. Se llevan pocos, y cada viaje cobrado devuelve uno.
 * - **Cada noche se ve menos.** Cada tres viajes se hace más de noche: la luz se achica (eso lo
 *   pinta `pintor.ts` con `radioDeLuz()`), la sombra viene más pegada y hay más moscas.
 *
 * **El tránsito** es de la ciudad y no de la letra: autos y colectivos que van por su mano. El que
 * se topa con uno pierde velocidad un rato, y ahí la sombra se acerca. El topado se corre al
 * cordón solo: nadie traba una calle para siempre. Cada noche hay uno más.
 *
 * **Las obras** (`T-551`): desde la tercera noche, cada noche cortan una calle más, hasta cuatro.
 * La segunda ya oscurece: dos cambios juntos eran mucho.
 * Así el camino que te sabías deja de servir. Van a mitad de cuadra, lejos de las puertas y del taxi,
 * y nunca dejan a nadie encerrado: la ciudad del mundo se cambia por otra con esa baldosa cortada, y
 * todo lo que pregunta por las calles (el taxi, el tránsito, las moscas, el piloto) la respeta solo.
 *
 * Y **la fiera**: uno de cada cinco pasajes que aparecen es ella. Paga el triple, espera poco, y
 * con ella arriba el taxi anda más rápido. No sube ni baja nunca en el zoológico, que es de donde
 * se fue.
 *
 * **La racha**: cada viaje cobrado sin que te alcance la sombra hace valer más el siguiente.
 *
 * **Todo es determinista.** El tiempo avanza de a pasos fijos (`PASOS_POR_SEG`), las posiciones
 * son pixeles enteros y el azar sale de una semilla. La misma semilla y el mismo mando dan la
 * misma partida: por eso `piloto.ts` puede jugarla sola en los tests.
 */

import { DIRS, DX, DY, LADO, VIAJE_MINIMO, conObra, cuadras, esCalle, opuesta, puedeIrObra, type Ciudad, type Dir } from './ciudad.ts';

export const PASOS_POR_SEG = 60;

/** Pixeles por paso. */
export const VEL = 1.1;
export const VEL_FIERA = 1.4;
/** La sombra anda apenas menos que el taxi: andando parejo, la distancia se recupera despacio. */
export const VEL_SOMBRA = 1.05;
export const VEL_MOSCAS = 0.2;
/** Lo que queda de la velocidad adentro de un enjambre. */
export const FRENO_MOSCAS = 0.45;

export const RELOJ_INICIAL_SEG = 60;
export const RELOJ_TOPE_SEG = 99;
/** Los segundos que saca la sombra cuando alcanza. */
export const CASTIGO_SEG = 8;
/** Después de que alcanza, la sombra tarda esto en volver a ponerse atrás. */
export const GRACIA_PASOS = 150;

export const VIAJES_POR_NOCHE = 3;
/** Cuántos pasajes esperan a la vez, y cuánto tarda en aparecer otro cuando falta uno. */
export const ESPERAN = 3;
export const RELEVO_PASOS = 90;
/** Cuánto espera un pasaje antes de irse. La fiera, menos. */
export const PACIENCIA_SEG = 24;
export const PACIENCIA_FIERA_SEG = 16;
/** Con cuánto le queda, el que espera se pone nervioso (el pintor lo hace titilar). */
export const APURO_SEG = 6;
/** Uno de cada tantos pasajes que aparecen es la fiera. */
export const CADA_CUANTO_FIERA = 5;
/** De cuántas maneras viste el pasaje. Es dibujo, pero se sortea acá para que la partida sea una sola. */
export const PINTAS = 4;
export const TOQUES_INICIALES = 3;
export const TOQUES_TOPE = 5;
/** Cuánto se queda quieta la sombra con un toque. */
export const QUIETA_PASOS = 100;
/** Cuánto dura espantado un enjambre, y hasta dónde llega el bocinazo. */
export const ESPANTO_PASOS = 300;
export const RADIO_TOQUE = 76;
/** A qué distancia frena un enjambre, y a cuál toca la sombra (en pixeles, por las calles). */
export const RADIO_MOSCAS = 14;
export const RADIO_SOMBRA = 8;

/** El tránsito: cuántos andan la primera noche, cuántos a lo sumo, y uno de cada tantos es colectivo. */
export const AUTOS_INICIALES = 3;
export const AUTOS_TOPE = 8;
export const CADA_CUANTO_COLECTIVO = 3;
export const VEL_AUTO = 0.5;
/** Cuánto se corre del medio un auto: en su mano, y arrimado al cordón. */
export const MANO_PX = 4;
export const CORDON_PX = 8;
/** A qué distancia se topa el taxi, cuánto dura frenado y cuánto le queda de velocidad. */
export const RADIO_TOPE = 11;
export const TOPE_PASOS = 30;
export const TOPE_COLECTIVO_PASOS = 46;
export const FRENO_TOPE = 0.3;
/** Cuánto se queda arrimado al cordón el topado, o el que oyó la bocina. Ahí no topa a nadie. */
export const ARRIMADO_PASOS = 170;
/** A cuánto del de adelante espera un auto, para no subírsele encima. */
const FILA_PX = 20;
/** Cuánto espera como mucho: pasado eso pasa igual (tres largos de fila), y nadie cede para siempre. */
const ESPERA_PASOS = 90;
/** Las obras: cuántas a lo sumo, y a cuántas baldosas del taxi como mínimo. */
export const OBRAS_TOPE = 4;
const OBRA_LEJOS = 5;

export const TARIFA_POR_CUADRA = 10;
export const VECES_LA_FIERA = 3;
/** La racha: cuánto suma cada viaje seguido sin que alcance la sombra, y hasta cuántos cuentan. */
export const RACHA_SUMA = 0.2;
export const RACHA_TOPE = 5;
export const MOSCAS_TOPE = 7;
/** Lo más cerca del taxi que puede aparecer un pasaje, en baldosas. */
const ORIGEN_MINIMO = 5;
/** Desde cuántas cuadras un viaje paga dos monedas, y desde cuántas tres (`pagaDe`). */
const VIAJE_MEDIO = 16;
const VIAJE_LARGO = 24;

/** Los segundos que suma un viaje cobrado: más el que fue lejos, y cada noche menos. */
export const bono = (noche: number, cuadrasDelViaje: number = VIAJE_MINIMO): number =>
  Math.max(1, 5 - noche) + Math.round(cuadrasDelViaje * 0.14);
/** A cuántos pixeles de camino viene la sombra: cada noche, más pegada. */
export const largoDeSombra = (noche: number): number => Math.max(56, 104 - 8 * noche);
/**
 * El radio de lo que se ve alrededor del taxi, en pixeles. La primera noche se ve la ciudad
 * entera: con el taxi contra un borde, media pantalla negra parecía un juego roto, y el que
 * recién llega todavía está aprendiendo para dónde queda cada cosa. Desde la segunda, cada noche menos.
 */
export const LUZ_ENTERA = 530;
export const radioDeLuz = (noche: number): number => (noche <= 1 ? LUZ_ENTERA : Math.max(46, 150 - 16 * (noche - 2)));
/** Por cuánto se multiplica lo cobrado con esa racha encima. */
export const vecesDeRacha = (racha: number): number => 1 + RACHA_SUMA * Math.min(RACHA_TOPE, Math.max(0, racha));

export type Evento =
  | 'sube'
  | 'fiera'
  | 'cobra'
  | 'propina'
  | 'sombra'
  | 'moscas'
  | 'topa'
  | 'toque'
  | 'sinToques'
  | 'noche'
  | 'obra'
  | 'choque'
  | 'seFue'
  | 'fin';

/** Lo que pide el que maneja en un paso: para dónde quiere doblar y si toca bocina. */
export interface Mando {
  dir: Dir | null;
  toque: boolean;
}
export const MANDO_SUELTO: Readonly<Mando> = { dir: null, toque: false };

/** Alguien que espera un taxi: dónde está, adónde va y cuánto aguanta. */
export interface Pasaje {
  origen: number;
  destino: number;
  fiera: boolean;
  /** Pasos que le quedan antes de irse. */
  paciencia: number;
  pinta: number;
}

export interface Enjambre {
  x: number;
  y: number;
  dir: Dir;
  acum: number;
  /** Pasos que le quedan espantado. Espantado no frena. */
  espantado: number;
}

export interface Auto {
  /** Va por el medio de la calle; de qué lado se lo ve lo dicen `ladoX` y `ladoY`. */
  x: number;
  y: number;
  dir: Dir;
  acum: number;
  colectivo: boolean;
  pinta: number;
  /** Pasos que le quedan arrimado al cordón. */
  arrimado: number;
  /** Pasos que lleva esperando a otro auto. */
  espera: number;
  /** Cuánto está corrido del medio: a su derecha, y de a poco cuando dobla. */
  ladoX: number;
  ladoY: number;
}

export interface Sombra {
  /** Por dónde pasó el taxi, pixel por pixel: `x, y, x, y…`. */
  rastro: number[];
  /** A cuántos pixeles de camino está del taxi. */
  atras: number;
  /** Recién sale cuando el taxi ya le sacó el largo entero. */
  despierta: boolean;
  quieta: number;
  acum: number;
  x: number;
  y: number;
}

/** Lo último que se cobró, para decirlo y para dibujarlo. */
export interface Cobro {
  tarifa: number;
  propina: number;
  /** Lo que sumó la racha. */
  racha: number;
  segundos: number;
}

export interface Mundo {
  /** La de esta noche: con las obras que haya. */
  ciudad: Ciudad;
  semilla: number;
  pasos: number;
  /** El centro del taxi, en pixeles. */
  x: number;
  y: number;
  dir: Dir;
  quiere: Dir | null;
  andando: boolean;
  acum: number;
  /** El reloj corre desde la primera vez que el taxi se mueve. */
  arranco: boolean;
  /** Lo que queda del reloj, en pasos. */
  reloj: number;
  terminado: boolean;
  guita: number;
  viajes: number;
  noche: number;
  toques: number;
  fase: 'busca' | 'lleva';
  /** Los que esperan. Con alguien arriba siguen esperando, y cansándose. */
  esperan: Pasaje[];
  /** Pasos que faltan para que aparezca otro, cuando falta alguno. */
  relevo: number;
  nacidos: number;
  /** El viaje en curso (valen con `fase === 'lleva'`). */
  origen: number;
  destino: number;
  fiera: boolean;
  pinta: number;
  pasosDelViaje: number;
  cobro: Cobro;
  /** Viajes cobrados seguidos sin que alcance la sombra. */
  racha: number;
  mejorRacha: number;
  propinas: number;
  seFueron: number;
  sombra: Sombra;
  gracia: number;
  alcanzadas: number;
  moscas: Enjambre[];
  autos: Auto[];
  /** Pasos que le quedan al taxi frenado por el que se topó. */
  frenado: number;
  topadas: number;
  enMoscas: boolean;
  /** Lo que pasó en el último paso. Se vacía al empezar el siguiente. */
  eventos: Evento[];
}

const centro = (baldosa: number): number => baldosa * LADO + LADO / 2;
const centrado = (px: number): boolean => (px - LADO / 2) % LADO === 0;
const baldosa = (px: number): number => (px - LADO / 2) / LADO;

/** Un número entre 0 y 1, de la semilla del mundo (mulberry32). */
function azar(m: Mundo): number {
  m.semilla = (m.semilla + 0x6d2b79f5) | 0;
  let t = m.semilla;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function elegir<T>(m: Mundo, lista: readonly T[]): T {
  return lista[Math.floor(azar(m) * lista.length)]!;
}

function libreHacia(m: Mundo, x: number, y: number, d: Dir): boolean {
  return esCalle(m.ciudad, baldosa(x) + DX[d], baldosa(y) + DY[d]);
}

/** La baldosa donde está el taxi, como índice del mapa. */
export function baldosaDelTaxi(m: Mundo): number {
  return Math.floor(m.y / LADO) * m.ciudad.ancho + Math.floor(m.x / LADO);
}

/** Lo que vale un viaje, sin propina ni racha. */
export function tarifaDe(c: Ciudad, p: Pick<Pasaje, 'origen' | 'destino' | 'fiera'>): number {
  return cuadras(c, p.origen, p.destino) * TARIFA_POR_CUADRA * (p.fiera ? VECES_LA_FIERA : 1);
}

/** Cuánto paga, de un vistazo: una, dos o tres monedas. La fiera, siempre tres. */
export function pagaDe(c: Ciudad, p: Pick<Pasaje, 'origen' | 'destino' | 'fiera'>): 1 | 2 | 3 {
  if (p.fiera) return 3;
  const largo = cuadras(c, p.origen, p.destino);
  return largo >= VIAJE_LARGO ? 3 : largo >= VIAJE_MEDIO ? 2 : 1;
}

/** En cuántos pasos hay que llegar para cobrar propina: el viaje derecho, con algo de aire. */
export function parDe(c: Ciudad, p: Pick<Pasaje, 'origen' | 'destino'>): number {
  return Math.round(((cuadras(c, p.origen, p.destino) * LADO) / VEL) * 1.2) + PASOS_POR_SEG / 2;
}

/** El viaje que se está haciendo, con el pasaje arriba. */
export function viajeEnCurso(m: Mundo): Pick<Pasaje, 'origen' | 'destino' | 'fiera'> {
  return { origen: m.origen, destino: m.destino, fiera: m.fiera };
}

/** Cuánto le queda al pasaje de arriba para dejar propina: de 1 (recién subió) a 0 (ya no deja). */
export function ganasDePropina(m: Mundo): number {
  if (m.fase !== 'lleva') return 0;
  return Math.max(0, 1 - m.pasosDelViaje / parDe(m.ciudad, viajeEnCurso(m)));
}

/** Aparece alguien más a esperar, en una parada libre y lejos del taxi. */
function sumarPasaje(m: Mundo): void {
  const c = m.ciudad;
  const aca = baldosaDelTaxi(m);
  const fiera = (m.nacidos + 1) % CADA_CUANTO_FIERA === 0;
  const sirve = (i: number): boolean => !fiera || i !== c.jaula;
  const tomadas = new Set(m.esperan.map((p) => p.origen));
  const libres = c.paradas.map((_, i) => i).filter((i) => !tomadas.has(i) && sirve(i) && c.campos[i]![aca]! > 0);
  let origenes = libres.filter((i) => c.campos[i]![aca]! >= ORIGEN_MINIMO);
  if (origenes.length === 0) origenes = libres;
  if (origenes.length === 0) return;
  const origen = elegir(m, origenes);

  const otras = c.paradas.map((_, i) => i).filter((i) => i !== origen && sirve(i));
  let destinos = otras.filter((i) => cuadras(c, origen, i) >= VIAJE_MINIMO);
  if (destinos.length === 0) destinos = otras;
  const destino = elegir(m, destinos);

  m.nacidos++;
  m.esperan.push({
    origen,
    destino,
    fiera,
    paciencia: (fiera ? PACIENCIA_FIERA_SEG : PACIENCIA_SEG) * PASOS_POR_SEG,
    pinta: m.nacidos % PINTAS,
  });
}

/** Un enjambre nuevo, en una calle lejos del taxi. */
function sumarMoscas(m: Mundo): void {
  const c = m.ciudad;
  const tx = Math.floor(m.x / LADO);
  const ty = Math.floor(m.y / LADO);
  let lejos = c.calles.filter((b) => Math.abs((b % c.ancho) - tx) + Math.abs(Math.floor(b / c.ancho) - ty) >= 8);
  if (lejos.length === 0) lejos = [...c.calles];
  const b = elegir(m, lejos);
  const bx = b % c.ancho;
  const by = Math.floor(b / c.ancho);
  const salidas = DIRS.filter((d) => esCalle(c, bx + DX[d], by + DY[d]));
  m.moscas.push({ x: centro(bx), y: centro(by), dir: elegir(m, salidas.length > 0 ? salidas : DIRS), acum: 0, espantado: 0 });
}

/** Para qué lado queda la derecha del que va para `d`, corrido `cuanto`. */
const derechaDe = (d: Dir, cuanto: number): { x: number; y: number } => ({ x: -DY[d] * cuanto, y: DX[d] * cuanto });

/** Un auto nuevo, en una calle lejos del taxi y de los otros. */
/** Corta una calle más. Si no hay dónde, no corta nada. */
function sumarObra(m: Mundo): void {
  const c = m.ciudad;
  const tx = Math.floor(m.x / LADO);
  const ty = Math.floor(m.y / LADO);
  const ocupada = (bx: number, by: number): boolean =>
    [...m.autos, ...m.moscas].some((a) => Math.abs(Math.floor(a.x / LADO) - bx) + Math.abs(Math.floor(a.y / LADO) - by) <= 1);
  const cerca = c.calles.filter((b) => {
    const bx = b % c.ancho;
    const by = (b - bx) / c.ancho;
    return Math.abs(bx - tx) + Math.abs(by - ty) >= OBRA_LEJOS && !ocupada(bx, by);
  });
  // Una vez por noche: alcanza con mirarlas todas.
  const sirven = cerca.filter((b) => puedeIrObra(c, b));
  if (sirven.length === 0) return;
  m.ciudad = conObra(c, elegir(m, sirven));
  m.eventos.push('obra');
}

function sumarAuto(m: Mundo): void {
  const c = m.ciudad;
  const lejosDe = (b: number, x: number, y: number): number => Math.abs(centro(b % c.ancho) - x) + Math.abs(centro(Math.floor(b / c.ancho)) - y);
  let libres = c.calles.filter((b) => lejosDe(b, m.x, m.y) >= 8 * LADO && m.autos.every((a) => lejosDe(b, a.x, a.y) >= 4 * LADO));
  if (libres.length === 0) libres = [...c.calles];
  const b = elegir(m, libres);
  const bx = b % c.ancho;
  const by = Math.floor(b / c.ancho);
  const dir = elegir(m, DIRS.filter((d) => esCalle(c, bx + DX[d], by + DY[d])));
  const lado = derechaDe(dir, MANO_PX);
  const n = m.autos.length;
  m.autos.push({ x: centro(bx), y: centro(by), dir, acum: 0, colectivo: n % CADA_CUANTO_COLECTIVO === 1, pinta: n % PINTAS, arrimado: 0, espera: 0, ladoX: lado.x, ladoY: lado.y });
}

export function crearMundo(ciudad: Ciudad, semilla = 1): Mundo {
  const parada = ciudad.paradas[ciudad.arranque]!;
  const x = centro(parada.px);
  const y = centro(parada.py);
  const m: Mundo = {
    ciudad,
    semilla: semilla | 0,
    pasos: 0,
    x,
    y,
    dir: 1,
    quiere: null,
    andando: false,
    acum: 0,
    arranco: false,
    reloj: RELOJ_INICIAL_SEG * PASOS_POR_SEG,
    terminado: false,
    guita: 0,
    viajes: 0,
    noche: 1,
    toques: TOQUES_INICIALES,
    fase: 'busca',
    esperan: [],
    relevo: RELEVO_PASOS,
    nacidos: 0,
    origen: 0,
    destino: 0,
    fiera: false,
    pinta: 0,
    pasosDelViaje: 0,
    cobro: { tarifa: 0, propina: 0, racha: 0, segundos: 0 },
    racha: 0,
    mejorRacha: 0,
    propinas: 0,
    seFueron: 0,
    sombra: { rastro: [x, y], atras: 0, despierta: false, quieta: 0, acum: 0, x, y },
    gracia: 0,
    alcanzadas: 0,
    moscas: [],
    autos: [],
    frenado: 0,
    topadas: 0,
    enMoscas: false,
    eventos: [],
  };
  for (let i = 0; i < ESPERAN; i++) sumarPasaje(m);
  for (let i = 0; i < 3; i++) sumarMoscas(m);
  for (let i = 0; i < AUTOS_INICIALES; i++) sumarAuto(m);
  return m;
}

/** Las paradas adonde tiene sentido ir ahora: las de los que esperan, o la del destino. */
export function metas(m: Mundo): number[] {
  return m.fase === 'lleva' ? [m.destino] : m.esperan.map((p) => p.origen);
}

/** Con la fiera arriba, el taxi anda más. */
export function llevaALaFiera(m: Mundo): boolean {
  return m.fase === 'lleva' && m.fiera;
}

export function segundosQueQuedan(m: Mundo): number {
  return Math.ceil(m.reloj / PASOS_POR_SEG);
}

function cobrar(m: Mundo): void {
  const viaje = viajeEnCurso(m);
  const tarifa = tarifaDe(m.ciudad, viaje);
  const propina = m.pasosDelViaje <= parDe(m.ciudad, viaje) ? Math.round(tarifa / 2) : 0;
  const total = Math.round((tarifa + propina) * vecesDeRacha(m.racha));
  const segundos = bono(m.noche, cuadras(m.ciudad, m.origen, m.destino));
  m.cobro = { tarifa, propina, racha: total - tarifa - propina, segundos };
  m.guita += total;
  m.viajes++;
  m.racha++;
  m.mejorRacha = Math.max(m.mejorRacha, m.racha);
  if (propina > 0) m.propinas++;
  m.reloj = Math.min(RELOJ_TOPE_SEG * PASOS_POR_SEG, m.reloj + segundos * PASOS_POR_SEG);
  m.toques = Math.min(TOQUES_TOPE, m.toques + 1);
  m.eventos.push(propina > 0 ? 'propina' : 'cobra');
  if (m.viajes % VIAJES_POR_NOCHE === 0) {
    m.noche++;
    m.eventos.push('noche');
    if (m.moscas.length < MOSCAS_TOPE) sumarMoscas(m);
    if (m.autos.length < AUTOS_TOPE) sumarAuto(m);
    if (m.ciudad.obras.length < Math.min(OBRAS_TOPE, m.noche - 2)) sumarObra(m);
  }
  m.fase = 'busca';
  m.pasosDelViaje = 0;
}

/** El taxi quedó justo en el centro de una baldosa: ¿baja alguien acá?, ¿sube alguien? */
function llegar(m: Mundo): void {
  const c = m.ciudad;
  const bx = baldosa(m.x);
  const by = baldosa(m.y);
  const estaEn = (parada: number): boolean => c.paradas[parada]!.px === bx && c.paradas[parada]!.py === by;
  if (m.fase === 'lleva') {
    if (!estaEn(m.destino)) return;
    cobrar(m);
  }
  // Recién cobrado también: si en esa misma parada espera otro, sube de una.
  const i = m.esperan.findIndex((p) => estaEn(p.origen));
  if (i < 0) return;
  const [sube] = m.esperan.splice(i, 1) as [Pasaje];
  m.fase = 'lleva';
  m.origen = sube.origen;
  m.destino = sube.destino;
  m.fiera = sube.fiera;
  m.pinta = sube.pinta;
  m.pasosDelViaje = 0;
  m.eventos.push(sube.fiera ? 'fiera' : 'sube');
}

function moverTaxi(m: Mundo): void {
  if (!m.andando) {
    if (m.quiere === null || !libreHacia(m, m.x, m.y, m.quiere)) return;
    m.dir = m.quiere;
    m.andando = true;
    m.arranco = true;
  }
  // La marcha atrás es volver sobre tus pasos: se puede en cualquier punto de la cuadra.
  if (m.quiere !== null && m.quiere === opuesta(m.dir)) m.dir = m.quiere;

  // Los frenos no se suman: adentro de las moscas y recién topado, manda el peor.
  const freno = Math.min(m.enMoscas ? FRENO_MOSCAS : 1, m.frenado > 0 ? FRENO_TOPE : 1);
  m.acum += (llevaALaFiera(m) ? VEL_FIERA : VEL) * freno;
  while (m.acum >= 1 && m.andando && !m.terminado) {
    m.acum -= 1;
    if (centrado(m.x) && centrado(m.y)) {
      if (m.quiere !== null && m.quiere !== m.dir && libreHacia(m, m.x, m.y, m.quiere)) m.dir = m.quiere;
      if (!libreHacia(m, m.x, m.y, m.dir)) {
        m.andando = false;
        m.acum = 0;
        m.eventos.push('choque');
        break;
      }
    }
    m.x += DX[m.dir];
    m.y += DY[m.dir];
    m.sombra.rastro.push(m.x, m.y);
    m.sombra.atras++;
    if (centrado(m.x) && centrado(m.y)) llegar(m);
  }
}

function moverSombra(m: Mundo): void {
  const s = m.sombra;
  const largo = largoDeSombra(m.noche);
  if (!s.despierta && s.atras >= largo) s.despierta = true;
  if (s.atras > largo) s.atras = largo;
  if (s.despierta) {
    if (s.quieta > 0) {
      s.quieta--;
    } else {
      s.acum += VEL_SOMBRA;
      while (s.acum >= 1) {
        s.acum -= 1;
        if (s.atras > 0) s.atras--;
      }
    }
  }
  // Del rastro no hace falta más que el largo de la sombra.
  const tope = (largo + 2) * 2;
  if (s.rastro.length > tope) s.rastro.splice(0, s.rastro.length - tope);
  const i = Math.max(0, s.rastro.length / 2 - 1 - s.atras);
  s.x = s.rastro[i * 2]!;
  s.y = s.rastro[i * 2 + 1]!;

  if (s.despierta && m.gracia === 0 && Math.abs(s.x - m.x) + Math.abs(s.y - m.y) < RADIO_SOMBRA) {
    m.eventos.push('sombra');
    m.alcanzadas++;
    m.racha = 0;
    m.reloj = Math.max(0, m.reloj - CASTIGO_SEG * PASOS_POR_SEG);
    m.gracia = GRACIA_PASOS;
    s.despierta = false;
    s.atras = 0;
    s.quieta = 0;
    s.acum = 0;
    s.rastro = [m.x, m.y];
    s.x = m.x;
    s.y = m.y;
  }
}

function moverMoscas(m: Mundo): void {
  const c = m.ciudad;
  let adentro = false;
  for (const e of m.moscas) {
    if (e.espantado > 0) e.espantado--;
    e.acum += VEL_MOSCAS;
    while (e.acum >= 1) {
      e.acum -= 1;
      if (centrado(e.x) && centrado(e.y)) {
        const bx = baldosa(e.x);
        const by = baldosa(e.y);
        const salidas = DIRS.filter((d) => d !== opuesta(e.dir) && esCalle(c, bx + DX[d], by + DY[d]));
        e.dir = salidas.length > 0 ? elegir(m, salidas) : opuesta(e.dir);
      }
      e.x += DX[e.dir];
      e.y += DY[e.dir];
    }
    if (e.espantado === 0 && Math.abs(e.x - m.x) + Math.abs(e.y - m.y) < RADIO_MOSCAS) adentro = true;
  }
  if (adentro && !m.enMoscas) m.eventos.push('moscas');
  m.enMoscas = adentro;
}

/** ¿Hay otro adelante, en la misma calle y para el mismo lado, al que se le subiría encima? */
function tieneAdelante(m: Mundo, a: Auto): boolean {
  return m.autos.some((o) => {
    if (o === a || o.dir !== a.dir) return false;
    const largo = (o.x - a.x) * DX[a.dir] + (o.y - a.y) * DY[a.dir];
    const ancho = Math.abs((o.x - a.x) * DY[a.dir]) + Math.abs((o.y - a.y) * DX[a.dir]);
    return ancho === 0 && largo > 0 && largo < FILA_PX;
  });
}

/** En el cruce cede el que llegó después a la ciudad: con un orden fijo, dos no se ceden entre sí. */
function cedeElPaso(m: Mundo, a: Auto, i: number): boolean {
  return m.autos.some((o, j) => {
    if (j >= i || o.arrimado > 0 || o.dir % 2 === a.dir % 2) return false;
    const dx = o.x - a.x;
    const dy = o.y - a.y;
    return dx * DX[a.dir] + dy * DY[a.dir] > 0 && Math.abs(dx) + Math.abs(dy) < FILA_PX;
  });
}

function moverAutos(m: Mundo): void {
  const c = m.ciudad;
  if (m.frenado > 0) m.frenado--;
  m.autos.forEach((a, i) => {
    if (a.arrimado > 0) a.arrimado--;
    else if (a.espera < ESPERA_PASOS && (tieneAdelante(m, a) || cedeElPaso(m, a, i))) a.espera++;
    else {
      a.acum += VEL_AUTO;
      if (a.espera === ESPERA_PASOS) a.espera += 3 * FILA_PX;
      else if (a.espera === ESPERA_PASOS + 1) a.espera = 0;
      else if (a.espera > 0) a.espera--;
    }
    while (a.acum >= 1) {
      a.acum -= 1;
      if (centrado(a.x) && centrado(a.y)) {
        const bx = baldosa(a.x);
        const by = baldosa(a.y);
        const salidas = DIRS.filter((d) => d !== opuesta(a.dir) && esCalle(c, bx + DX[d], by + DY[d]));
        a.dir = salidas.length > 0 ? elegir(m, salidas) : opuesta(a.dir);
      }
      a.x += DX[a.dir];
      a.y += DY[a.dir];
    }
    const lado = derechaDe(a.dir, a.arrimado > 12 ? CORDON_PX : MANO_PX);
    a.ladoX += Math.max(-0.5, Math.min(0.5, lado.x - a.ladoX));
    a.ladoY += Math.max(-0.5, Math.min(0.5, lado.y - a.ladoY));
    // Parado no topa a nadie: si uno te viene de frente mientras pensás, se corre solo.
    if (a.arrimado === 0 && Math.abs(a.x - m.x) + Math.abs(a.y - m.y) < RADIO_TOPE) {
      a.arrimado = ARRIMADO_PASOS;
      if (!m.andando) return;
      m.frenado = a.colectivo ? TOPE_COLECTIVO_PASOS : TOPE_PASOS;
      m.topadas++;
      m.eventos.push('topa');
    }
  });
}

/** Los que esperan se cansan, y cuando falta alguno aparece otro. */
function pasarLaEspera(m: Mundo): void {
  for (let i = m.esperan.length - 1; i >= 0; i--) {
    const p = m.esperan[i]!;
    p.paciencia--;
    if (p.paciencia > 0) continue;
    m.esperan.splice(i, 1);
    m.seFueron++;
    m.eventos.push('seFue');
  }
  if (m.esperan.length >= ESPERAN) {
    m.relevo = RELEVO_PASOS;
    return;
  }
  m.relevo--;
  if (m.relevo > 0) return;
  sumarPasaje(m);
  m.relevo = RELEVO_PASOS;
}

function tocarBocina(m: Mundo): void {
  if (m.toques <= 0) {
    m.eventos.push('sinToques');
    return;
  }
  m.toques--;
  m.eventos.push('toque');
  m.sombra.quieta = QUIETA_PASOS;
  for (const e of m.moscas) {
    if (Math.hypot(e.x - m.x, e.y - m.y) <= RADIO_TOQUE) e.espantado = ESPANTO_PASOS;
  }
  for (const a of m.autos) {
    if (Math.hypot(a.x - m.x, a.y - m.y) <= RADIO_TOQUE) a.arrimado = ARRIMADO_PASOS;
  }
}

/** Un paso del mundo: un sesentavo de segundo. */
export function avanzar(m: Mundo, mando: Readonly<Mando>): void {
  m.eventos.length = 0;
  if (m.terminado) return;
  m.pasos++;
  if (mando.dir !== null) m.quiere = mando.dir;
  if (mando.toque) tocarBocina(m);
  moverTaxi(m);
  moverSombra(m);
  moverMoscas(m);
  moverAutos(m);
  if (m.gracia > 0) m.gracia--;
  if (!m.arranco) return;
  if (m.fase === 'lleva') m.pasosDelViaje++;
  pasarLaEspera(m);
  m.reloj--;
  if (m.reloj <= 0) {
    m.reloj = 0;
    m.terminado = true;
    m.eventos.push('fin');
  }
}

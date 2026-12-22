/**
 * El piloto: una máquina que juega "Alien Duce invaders" (`BR-45`, `US-13` criterio 9).
 *
 * Existe para contestar en el build lo que mirando la curva no se contesta: **¿las siete
 * oleadas y el jefe se pueden limpiar?** No llega al teléfono de nadie: lo usan los tests. Juega con las
 * tres entradas de la gente —izquierda, derecha, disparo— y nunca con el dedo (`hacia`).
 *
 * ## Cómo juega
 *
 * Elige un bicho para bajar (el que tiene más a mano, adelantándose al paso de la formación),
 * va abajo suyo y tira cuando lo tiene encima. Antes de cada movida la **ensaya**: clona el
 * mundo, la juega unos cuadros con cada una de las tres opciones y descarta las que terminan
 * con la nave rota. Como el mundo es puro y tiene la semilla adentro, lo que ve en el ensayo es
 * lo que va a pasar.
 *
 * Que limpie las siete prueba que se puede. Que pierda no prueba que no: es un jugador torpe.
 */

import {
  ALTO_BICHO,
  ANCHO_BICHO,
  ANCHO_NAVE,
  ANCHO_ZUMBA,
  ALTO_ZUMBA,
  NAVE_Y,
  VEL_TIRO,
  avanzar,
  clonar,
  posicionDe,
  posicionDelZumba,
  tramoDelJefe,
  type Mando,
  type Mundo,
} from './mundo.ts';

const QUIETO: Mando = { izquierda: false, derecha: false, disparo: false, hacia: null };
const A_LA_IZQUIERDA: Mando = { ...QUIETO, izquierda: true };
const A_LA_DERECHA: Mando = { ...QUIETO, derecha: true };

/** Cuántos cuadros mira para adelante cada ensayo. */
const ENSAYO = 34;

function centroNave(m: Mundo): number {
  return m.nave.x + ANCHO_NAVE / 2;
}

/** Dónde conviene pararse: abajo del bicho que el tiro alcanza antes. */
function blanco(m: Mundo): number | null {
  let mejor: { x: number; costo: number } | null = null;
  const yo = centroNave(m);
  for (const b of m.bichos) {
    if (!b.vivo) continue;
    const p = posicionDe(m, b);
    // Lo tapa otro de la misma columna: no se le llega.
    if (!b.pica && m.bichos.some((o) => o.vivo && !o.pica && o.col === b.col && o.fila > b.fila)) continue;
    const vuelo = Math.max(0, (NAVE_Y - (p.y + ALTO_BICHO)) / VEL_TIRO);
    // La formación se corre de a poco: el adelanto es chico, y en una picada va para abajo.
    const adelanto = b.pica ? 0 : m.formacion.dir * Math.min(6, vuelo * 0.1);
    const x = p.x + ANCHO_BICHO / 2 + adelanto;
    const costo = Math.abs(x - yo) - (b.pica ? 60 : 0) - p.y * 0.3;
    if (!mejor || costo < mejor.costo) mejor = { x, costo };
  }
  if (!mejor && m.jefe) {
    // Al jefe se le tira al Zumba, adelantándose a lo que anda el bondi mientras vuela el tiro.
    const z = posicionDelZumba(m.jefe);
    const vuelo = (NAVE_Y - (z.y + ALTO_ZUMBA)) / VEL_TIRO;
    return z.x + ANCHO_ZUMBA / 2 + m.jefe.dir * m.curva.jefe.tramos[tramoDelJefe(m)]!.velocidad * vuelo;
  }
  return mejor ? mejor.x : null;
}

/** Si con esta movida, sostenida un rato, la nave sale entera. */
function aguanta(m: Mundo, mando: Mando): boolean {
  if (m.nave.gracia > ENSAYO) return true;
  const copia = clonar(m);
  const vidas = copia.vidas;
  for (let i = 0; i < ENSAYO; i++) {
    avanzar(copia, i < 10 ? mando : QUIETO);
    if (copia.vidas < vidas) return false;
    if (copia.fase !== 'jugando') return copia.fase !== 'golpeado';
  }
  // Y que después de quedarse quieto no lo agarren sin salida.
  return true;
}

/** La movida de este cuadro. */
export function decidir(m: Mundo): Mando {
  const objetivo = blanco(m);
  const yo = centroNave(m);
  let quiere: Mando = QUIETO;
  if (objetivo !== null) {
    if (objetivo < yo - 1.5) quiere = A_LA_IZQUIERDA;
    else if (objetivo > yo + 1.5) quiere = A_LA_DERECHA;
  }
  const opciones = [quiere, QUIETO, A_LA_IZQUIERDA, A_LA_DERECHA].filter((o, i, todas) => todas.indexOf(o) === i);
  const segura = opciones.find((o) => aguanta(m, o)) ?? quiere;
  const alineado = objetivo !== null && Math.abs(objetivo - yo) <= 5;
  return { ...segura, disparo: alineado };
}

export interface Corrida {
  /** Las teclas de cada cuadro, para volver a mirarla en la isla. */
  readonly traza: readonly Mando[];
  readonly cuadros: number;
  /** Cuántos cuadros duró cada oleada, desde que apareció hasta que se limpió. La octava es el jefe. */
  readonly porOleada: readonly number[];
}

/** Juega hasta que el mundo termina (o hasta el tope de cuadros), con la cabeza que le den. */
export function pilotear(m: Mundo, cabeza: (m: Mundo) => Mando = decidir, tope = 60 * 60 * 6): Corrida {
  const traza: Mando[] = [];
  const porOleada: number[] = [];
  let desde = 0;
  let oleada = m.indice;
  while (m.fase !== 'terminado' && m.fase !== 'ganado' && traza.length < tope) {
    const mando = m.fase === 'jugando' ? cabeza(m) : QUIETO;
    traza.push(mando);
    avanzar(m, mando);
    if (m.eventos.includes('limpia') || m.eventos.includes('derrumbe')) porOleada.push(traza.length - desde);
    if (m.eventos.includes('jefe')) desde = traza.length;
    if (m.indice !== oleada) {
      oleada = m.indice;
      desde = traza.length;
    }
  }
  return { traza, cuadros: traza.length, porOleada };
}

/**
 * El jugador de poca puntería del criterio 9: va de una punta a la otra tirando sin parar y
 * no esquiva nada. Pierde las tres naves, y en qué oleada lo dice el test.
 */
export function torpe(m: Mundo): Mando {
  const vuelta = Math.floor(m.cuadro / 150) % 2 === 0;
  return { ...QUIETO, izquierda: vuelta, derecha: !vuelta, disparo: true };
}

/** El que apunta bien y no esquiva: para medir cuánto aprieta cada oleada. */
export function sinEsquivar(m: Mundo): Mando {
  const objetivo = blanco(m);
  const yo = centroNave(m);
  if (objetivo === null) return QUIETO;
  return {
    izquierda: objetivo < yo - 1.5,
    derecha: objetivo > yo + 1.5,
    disparo: Math.abs(objetivo - yo) <= 5,
    hacia: null,
  };
}

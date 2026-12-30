/**
 * El piloto de "Toxi Taxi" (`D-95`): el que juega la partida sola en los tests.
 *
 * No es un jugador perfecto ni pretende serlo. Sin nadie arriba, elige de los que esperan al que
 * más rinde (lo que paga contra lo que hay que andar) y al que llega antes de que se canse; con
 * alguien arriba, va al destino. En cada esquina dobla para donde eso queda más cerca **sin
 * volver sobre sus pasos**, esquiva la calle donde tiene un auto cerca si hay otra parecida, y toca
 * bocina cuando tiene un enjambre encima, un auto adelante o la sombra muy pegada.
 * Alcanza para contestar lo que importa: que la partida se puede jugar, que se cobra, y que el
 * reloj siempre termina.
 *
 * Mira el mundo y devuelve un mando. No lo toca.
 */

import { DIRS, DX, DY, LADO, cuadras, esCalle, opuesta, type Dir } from './ciudad.ts';
import { RADIO_MOSCAS, VEL, avanzar, baldosaDelTaxi, tarifaDe, type Mando, type Mundo } from './mundo.ts';

const baldosa = (px: number): number => Math.floor(px / LADO);

/** A qué parada va el piloto ahora, o `-1` si no hay nadie a quien ir a buscar. */
export function metaDelPiloto(m: Mundo): number {
  if (m.fase === 'lleva') return m.destino;
  const c = m.ciudad;
  const aca = baldosaDelTaxi(m);
  let mejor = -1;
  let rinde = -1;
  for (const p of m.esperan) {
    const hasta = c.campos[p.origen]![aca]!;
    if (hasta < 0) continue;
    // Si no llega antes de que se canse, no vale la pena salir.
    if ((hasta * LADO) / VEL > p.paciencia) continue;
    const valor = tarifaDe(c, p) / (hasta + cuadras(c, p.origen, p.destino) + 4);
    if (valor > rinde) {
      rinde = valor;
      mejor = p.origen;
    }
  }
  // Nadie alcanzable: se arrima al que tenga más cerca, que alguno va a aparecer.
  if (mejor < 0 && m.esperan.length > 0) {
    mejor = m.esperan.reduce((a, b) => (c.campos[a.origen]![aca]! <= c.campos[b.origen]![aca]! ? a : b)).origen;
  }
  return mejor;
}

/** ¿Hay un auto en la calle que sale para `d`, a menos de `hasta` pixeles del taxi? */
function autoPara(m: Mundo, d: Dir, hasta: number): boolean {
  return m.autos.some((a) => {
    if (a.arrimado > 0) return false;
    const largo = (a.x - m.x) * DX[d] + (a.y - m.y) * DY[d];
    const ancho = Math.abs((a.x - m.x) * DY[d]) + Math.abs((a.y - m.y) * DX[d]);
    return ancho < LADO && largo > 0 && largo < hasta;
  });
}

/** Qué haría el piloto en este paso. */
export function mandoDelPiloto(m: Mundo): Mando {
  const c = m.ciudad;
  const meta = metaDelPiloto(m);
  const campo = meta >= 0 ? c.campos[meta]! : null;
  const bx = baldosa(m.x);
  const by = baldosa(m.y);
  let mejor: Dir | null = null;
  let menos = Infinity;
  for (const d of DIRS) {
    if (m.andando && d === opuesta(m.dir)) continue;
    const nx = bx + DX[d];
    const ny = by + DY[d];
    if (!esCalle(c, nx, ny)) continue;
    // A igual distancia, seguir derecho: doblar de más no suma. Sin meta, seguir andando.
    const falta = (campo ? campo[ny * c.ancho + nx]! : 0) - (d === m.dir ? 0.5 : 0) + (autoPara(m, d, 3 * LADO) ? 5 : 0);
    if (falta < menos) {
      menos = falta;
      mejor = d;
    }
  }
  const moscasEncima = m.moscas.some((e) => e.espantado === 0 && Math.abs(e.x - m.x) + Math.abs(e.y - m.y) < RADIO_MOSCAS + 10);
  const sombraPegada = m.sombra.despierta && m.sombra.quieta === 0 && m.sombra.atras < 30;
  return { dir: mejor, toque: m.toques > 0 && (moscasEncima || sombraPegada || (m.toques > 1 && autoPara(m, m.dir, 22))) };
}

export interface Corrida {
  readonly pasos: number;
  readonly termino: boolean;
}

/** Juega con el piloto hasta que se acaba el reloj, o hasta `tope` pasos. */
export function pilotear(m: Mundo, tope: number): Corrida {
  let pasos = 0;
  while (!m.terminado && pasos < tope) {
    avanzar(m, mandoDelPiloto(m));
    pasos++;
  }
  return { pasos, termino: m.terminado };
}

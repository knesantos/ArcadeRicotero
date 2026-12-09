/**
 * El piloto: una máquina que juega "Último bondi a Finisterre" (`D-94`).
 *
 * Existe para contestar en el build la única pregunta que mirando un mapa no se contesta:
 * **¿este nivel se puede pasar?** No es un rival ni un modo de juego, y no llega al teléfono
 * de nadie: lo usan los tests.
 *
 * ## Cómo juega
 *
 * No sabe nada de plataformas. Cada tantos cuadros clona el mundo (`clonar()`), prueba cada
 * tecla posible un ratito, sigue un poco más con una costumbre tonta —correr para el lado de
 * la meta y saltar cuando se traba—, y se queda con la que lo dejó mejor parado. Como el mundo
 * es puro y no tiene azar, lo que el piloto ve en el ensayo es exactamente lo que va a pasar.
 *
 * Que pase un nivel prueba que se puede. Que no lo pase no prueba que no: es un jugador torpe.
 */

import { AIRE, ALTO_ZUMBA, ANCHO_ZUMBA, SOLIDO, TILE, avanzar, celda, clonar, type Mando, type Mundo } from './mundo.ts';

const OPCIONES: readonly Mando[] = [
  { izquierda: false, derecha: true, salto: false },
  { izquierda: false, derecha: true, salto: true },
  { izquierda: false, derecha: false, salto: false },
  { izquierda: false, derecha: false, salto: true },
  { izquierda: true, derecha: false, salto: false },
  { izquierda: true, derecha: false, salto: true },
];

export interface Meta {
  /** Hacia dónde tira: el bondi (`null`) o un punto del nivel. */
  readonly punto: { readonly x: number; readonly y: number } | null;
}

/** Qué tan bien quedó un ensayo: más es mejor. */
function nota(antes: Mundo, m: Mundo, meta: Meta): number {
  let n = 0;
  if (m.fase === 'colgado' || m.fase === 'pasado') n += 1_000_000;
  if (m.vidas < antes.vidas || m.fase === 'golpeado' || m.fase === 'terminado') n -= 500_000;
  if (meta.punto) {
    const dx = m.zumba.x + ANCHO_ZUMBA / 2 - meta.punto.x;
    const dy = m.zumba.y + ALTO_ZUMBA / 2 - meta.punto.y;
    n -= Math.abs(dx) + Math.abs(dy) * 2;
    n += (m.naipes.filter(Boolean).length - antes.naipes.filter(Boolean).length) * 100_000;
  } else {
    n += m.zumba.x;
  }
  return n;
}

/** La costumbre con la que sigue cada ensayo: para el lado de la meta, y salta si no avanza. */
function costumbre(m: Mundo, haciaLaDerecha: boolean, meta: Meta): Mando {
  const z = m.zumba;
  let izquierda = !haciaLaDerecha;
  let derecha = haciaLaDerecha;
  let quiereSubir = false;
  if (meta.punto) {
    // Con un punto de meta no pasa de largo: se planta abajo y salta.
    const dx = meta.punto.x - (z.x + ANCHO_ZUMBA / 2);
    izquierda = dx < -3;
    derecha = dx > 3;
    quiereSubir = Math.abs(dx) < 22 && meta.punto.y < z.y;
  }
  const lado = derecha ? 1 : izquierda ? -1 : 0;
  // En el aire sostiene el salto mientras sube: es el salto largo, que es el que cruza pozos.
  if (!z.enPiso) return { izquierda, derecha, salto: z.vy < 0 };
  if (lado === 0) return { izquierda, derecha, salto: quiereSubir };
  const frente = lado > 0 ? z.x + ANCHO_ZUMBA : z.x;
  const filaPies = Math.floor((z.y + ALTO_ZUMBA - 1) / TILE);
  const colAdelante = Math.floor((frente + lado * 7) / TILE);
  const pozo = celda(m.nivel, colAdelante, filaPies + 1) === AIRE;
  const pared = celda(m.nivel, Math.floor((frente + lado * 4) / TILE), filaPies) === SOLIDO;
  const trabado = Math.abs(z.vx) < 20;
  let bichoCerca = false;
  for (const b of m.bichos) {
    if (!b.vivo || (b.tipo !== 'rata' && b.tipo !== 'perro' && b.tipo !== 'vidrios')) continue;
    const d = (b.x - frente) * lado;
    if (d > -4 && d < 30 && Math.abs(b.y - z.y) < 28) bichoCerca = true;
  }
  return { izquierda, derecha, salto: pozo || pared || trabado || bichoCerca || quiereSubir };
}

/** Hasta cuántos cuadros adelante una muerte ensayada se toma en serio. */
const MUERTE_QUE_CUENTA = 45;

export interface Corrida {
  readonly mundo: Mundo;
  readonly cuadros: number;
  /** La tecla de cada cuadro: la partida entera, para volver a jugarla. */
  readonly traza: Mando[];
}

/**
 * Juega hasta que `listo(mundo)` sea verdad, se acaben las vidas o pase el tope de cuadros.
 * `sostiene` es cada cuántos cuadros vuelve a decidir, y `mira` cuántos cuadros ensaya.
 */
export function pilotear(
  inicial: Mundo,
  meta: Meta,
  listo: (m: Mundo) => boolean,
  tope = 60 * 150,
  sostiene = 5,
  mira = 75,
): Corrida {
  const m = clonar(inicial);
  const traza: Mando[] = [];
  let cuadros = 0;
  while (cuadros < tope && !listo(m) && m.fase !== 'terminado' && m.fase !== 'pasado') {
    let mejor = OPCIONES[0]!;
    let mejorNota = -Infinity;
    if (m.fase === 'jugando') {
      const haciaLaDerecha = meta.punto ? meta.punto.x >= m.zumba.x : true;
      for (const opcion of OPCIONES) {
        // Dos largos de sostener la tecla: saltar corto y saltar largo son jugadas distintas.
        for (const largo of [sostiene, sostiene * 4]) {
          const e = clonar(m);
          let peor = Infinity;
          let cumbre = -Infinity;
          let final = nota(m, e, meta);
          let murioEn = -1;
          for (let i = 0; i < mira; i++) {
            avanzar(e, i < largo ? opcion : costumbre(e, haciaLaDerecha, meta));
            if (e.fase === 'golpeado' || e.fase === 'terminado') {
              murioEn = i;
              break;
            }
            if (i % 5 === 4 || e.fase !== 'jugando') {
              final = nota(m, e, meta);
              peor = Math.min(peor, final);
              cumbre = Math.max(cumbre, final);
            }
            if (e.fase !== 'jugando') break;
          }
          // Una muerte lejana no cuenta: de acá a que llegue se vuelve a decidir nueve veces. Si
          // contara, el piloto se quedaría parado para siempre antes de cada pozo con vidrios.
          const muerteCierta = murioEn >= 0 && murioEn < MUERTE_QUE_CUENTA;
          // Hacia el bondi cuenta dónde termina, y el peor momento solo desempata para abajo.
          // Hacia un naipe alcanza con haberlo rozado: cuenta lo más cerca que pasó.
          const rozando = meta.punto !== null;
          let n = rozando ? Math.max(cumbre, final) : final + Math.min(0, peor - final) * 0.25;
          if (muerteCierta) n = -500_000 + murioEn * 100;
          if (n > mejorNota) {
            mejorNota = n;
            mejor = opcion;
          }
        }
      }
    }
    for (let i = 0; i < sostiene && cuadros < tope; i++) {
      avanzar(m, mejor);
      traza.push(mejor);
      cuadros++;
      if (m.fase !== 'jugando') break;
    }
  }
  return { mundo: m, cuadros, traza };
}

/**
 * Va por un punto del nivel (un naipe). Si `correHasta` viene, primero corre hacia el bondi
 * hasta pasar esa x —que es lo que mejor sabe hacer— y recién ahí tuerce hacia el punto.
 */
export function pilotearHasta(
  inicial: Mundo,
  punto: { readonly x: number; readonly y: number },
  listo: (m: Mundo) => boolean,
  correHasta: number | null = null,
  tope = 60 * 90,
): Corrida {
  let m = inicial;
  const traza: Mando[] = [];
  if (correHasta !== null) {
    const tramo = pilotear(m, { punto: null }, (w) => w.zumba.enPiso && w.zumba.x >= correHasta, tope);
    traza.push(...tramo.traza);
    m = tramo.mundo;
  }
  const ultimo = pilotear(m, { punto }, listo, Math.max(600, tope - traza.length), 5, 100);
  traza.push(...ultimo.traza);
  return { mundo: ultimo.mundo, cuadros: traza.length, traza };
}

/**
 * El piloto del Savoy: juega solo, para los tests y para mirar el juego sin jugarlo.
 *
 * Busca el camino más corto a lo próximo que se come, esquivando por donde andan las
 * supersticiones. Con hambre, las va a buscar. No es un gran jugador ni tiene que serlo: alcanza
 * para saber que cada piso se puede limpiar con las reglas de verdad.
 */

import { COLS, FILAS, celdaDe, indice, seCamina } from './plano.ts';
import { DIRS, type Dir, type Mundo } from './mundo.ts';

/** Pasos de pasillo desde una celda a todas las demás. */
function mapaDesde(m: Mundo, focos: readonly number[]): Int16Array {
  const d = new Int16Array(COLS * FILAS).fill(999);
  const cola = [...focos];
  for (const n of focos) d[n] = 0;
  for (let i = 0; i < cola.length; i++) {
    const n = cola[i]!;
    for (const { x, y } of DIRS) {
      const c = (n % COLS) + x;
      const f = Math.floor(n / COLS) + y;
      if (!seCamina(m.plano, c, f)) continue;
      const v = indice(c, f);
      if (d[v]! <= d[n]! + 1) continue;
      d[v] = d[n]! + 1;
      cola.push(v);
    }
  }
  return d;
}

export function pilotear(m: Mundo): Dir | null {
  if (m.fase !== 'jugando') return null;
  const c = celdaDe(m.pac.x);
  const f = celdaDe(m.pac.y);
  // Recién entró a una celda con algo: primero termina de llegar al medio y se lo come.
  if (m.comida[indice(c, f)] !== 'nada' && !m.pac.quieto) return null;
  const donde = (q: { x: number; y: number }): number => indice(celdaDe(q.x), celdaDe(q.y));
  const calle = m.supers.filter((s) => s.estado === 'calle');
  const bravas = mapaDesde(m, calle.filter((s) => !s.asustada).map(donde));
  const presas = m.hambre > 90 ? calle.filter((s) => s.asustada).map(donde) : [];

  // Dijkstra corto: cada celda cuesta uno, más el susto de tener a una cerca.
  const costo = new Float64Array(COLS * FILAS).fill(Infinity);
  const primero = new Int8Array(COLS * FILAS).fill(-1);
  const desde = indice(c, f);
  costo[desde] = 0;
  const abiertas = new Set([desde]);
  let mejor: Dir | null = null;
  while (abiertas.size) {
    let n = -1;
    for (const a of abiertas) if (n < 0 || costo[a]! < costo[n]!) n = a;
    abiertas.delete(n);
    if (n !== desde && (m.comida[n] !== 'nada' || presas.includes(n))) {
      mejor = primero[n] as Dir;
      break;
    }
    for (const d of [0, 1, 2, 3] as const) {
      const vc = (n % COLS) + DIRS[d].x;
      const vf = Math.floor(n / COLS) + DIRS[d].y;
      if (!seCamina(m.plano, vc, vf)) continue;
      const v = indice(vc, vf);
      const cerca = bravas[v]!;
      const total = costo[n]! + 1 + (cerca <= 1 ? 400 : cerca <= 3 ? 80 : cerca <= 5 ? 12 : 0);
      if (total >= costo[v]!) continue;
      costo[v] = total;
      primero[v] = n === desde ? d : primero[n]!;
      abiertas.add(v);
    }
  }
  return mejor;
}

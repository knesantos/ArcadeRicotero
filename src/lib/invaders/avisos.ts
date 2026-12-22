/**
 * Qué se avisa en un cuadro (`UX-41` §4). Hay un solo cartel, así que sale uno solo: si dos cosas
 * pasan juntas gana la más urgente, y la otra no se da por dicha (`FIND-183`).
 */

import { AVISOS } from './copy.ts';
import type { Evento, Mundo } from './mundo.ts';

/** Las reglas que se explican una vez por partida, y si ya se dijeron. */
export interface Dichos {
  racha: boolean;
  chapa: boolean;
  abolla: boolean;
}

export const nadaDicho = (): Dichos => ({ racha: false, chapa: false, abolla: false });

/** El aviso de este cuadro, o nada. Anota en `dichos` solo lo que de verdad sale. */
export function avisoDelCuadro(
  eventos: readonly Evento[],
  m: Pick<Mundo, 'vidas' | 'jefe'>,
  dichos: Dichos,
): string | null {
  if (eventos.includes('invasion')) return m.jefe ? AVISOS.bajoElJefe : AVISOS.bajaron;
  if (eventos.includes('golpe') && m.vidas > 0) return AVISOS.tocaron(m.vidas);
  for (const regla of ['racha', 'chapa', 'abolla'] as const) {
    if (eventos.includes(regla) && !dichos[regla]) {
      dichos[regla] = true;
      return AVISOS[regla];
    }
  }
  return null;
}

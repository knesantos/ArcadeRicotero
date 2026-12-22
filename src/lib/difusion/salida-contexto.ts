/**
 * Lo que la salida (`DIF-03`, `DIF-04`) necesita saber del resto del sitio para validarse: qué bestias
 * tienen retrato, qué juegos hay en el portal y qué ids ya usó el calendario. Vive aparte de `salida.ts`
 * para que la forma no arrastre al bestiario entero.
 */
import { readFileSync } from 'node:fs';

import { retrato } from '../bestiario/titeres.ts';
import { JUEGOS } from '../sitio/copy.ts';
import type { Calendario } from './calendario.ts';
import type { Contexto } from './salida.ts';

export function contextoDeLaSalida(cal: Calendario): Contexto {
  const bestiario = JSON.parse(readFileSync('src/data/bestiario.json', 'utf-8')) as { bestias: Array<{ id: string }> };
  return {
    bestiasConRetrato: new Set(bestiario.bestias.map((b) => b.id).filter((id) => retrato(id) !== null)),
    juegos: new Set(JUEGOS.flatMap((j) => (j.href ? [j.href] : []))),
    idsDelCalendario: new Set(cal.posteos.map((p) => p.id)),
  };
}

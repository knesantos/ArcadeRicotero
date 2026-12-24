/**
 * Ningún ítem promete más firmeza que las fichas que cita (`D-14`, `D-112`).
 *
 * Mira el rótulo formal de la ficha (`- **Rótulo:** …`, de `RES-300` para arriba) y dos fichas
 * viejas que lo dicen en prosa: `RES-21`, el libro del Indio, que es testimonio, y `RES-08`, las
 * leyendas. **No ve** una ficha mixta ("hecho la fecha; leyenda el ensayo") ni una explicación que
 * suma un detalle más flojo que la respuesta: eso lo lee una persona.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

type Firmeza = 'hecho' | 'testimonio' | 'leyenda';

const CARPETA = 'Docs/INVESTIGACION';

/** La firmeza de cada ficha con rótulo formal: la primera palabra es la más alta que sostiene. */
function firmezas(): Map<string, Firmeza> {
  const mapa = new Map<string, Firmeza>();
  for (const archivo of readdirSync(CARPETA).filter((f) => f.endsWith('.md'))) {
    let ficha = '';
    for (const linea of readFileSync(`${CARPETA}/${archivo}`, 'utf-8').split(/\r?\n/)) {
      if (/^#{1,4} /.test(linea)) ficha = /^#{1,4} (RES-\d+)\b/.exec(linea)?.[1] ?? '';
      const rotulo = /^- \*\*Rótulo:\*\* \**(hecho|testimonio|leyenda)/i.exec(linea)?.[1];
      if (ficha && rotulo && !mapa.has(ficha)) mapa.set(ficha, rotulo.toLowerCase() as Firmeza);
    }
  }
  return mapa;
}

const RES = firmezas();

interface Item {
  id: string;
  estado: string;
  esLeyenda: boolean;
  testimonio?: unknown;
  fuentes?: string[];
}
const LISTOS = (JSON.parse(readFileSync('src/data/quiz.json', 'utf-8')) as { items: Item[] }).items.filter(
  (i) => i.estado === 'listo',
);

test('las fichas con rótulo formal se leen', () => {
  assert.ok(RES.size >= 30, `solo se leyeron ${RES.size}`);
  assert.equal(RES.get('RES-334'), 'leyenda');
  assert.equal(RES.get('RES-333'), 'hecho');
});

test('D-14: una ficha de leyenda solo sostiene una leyenda', () => {
  const mal = LISTOS.filter((i) => !i.esLeyenda).flatMap((i) =>
    (i.fuentes ?? []).filter((f) => RES.get(f) === 'leyenda').map((f) => `${i.id} cita ${f}`),
  );
  assert.deepEqual(mal, []);
});

test('D-14: un hecho se apoya en algo más que el libro del Indio, un testimonio o una leyenda', () => {
  const flojas = (f: string): boolean =>
    f === 'RES-21' || f === 'RES-08' || RES.get(f) === 'testimonio' || RES.get(f) === 'leyenda';
  const mal = LISTOS.filter((i) => !i.esLeyenda && !i.testimonio && (i.fuentes ?? []).every(flojas)).map((i) => i.id);
  assert.deepEqual(mal, []);
});

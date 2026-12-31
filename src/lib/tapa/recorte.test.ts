/**
 * Que el pedazo vuelva a SU lugar. `centro` y `lado` viven en `tapa.json` y de ahí los leen el
 * generador que imprime el recorte y la isla que lo devuelve a la tapa (`D-115`).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { recorteDe } from './recorte.ts';
import type { BancoCrudo } from './banco.ts';
import type { Dificultad } from '../quiz/banco.ts';

const banco = JSON.parse(readFileSync('src/data/tapa.json', 'utf-8')) as BancoCrudo;

/** El lado que le toca a cada dificultad, en fracciones de la tapa. */
const LADO: Readonly<Record<Dificultad, readonly [number, number]>> = {
  facil: [0.28, 0.4],
  media: [0.24, 0.32],
  dificil: [0.2, 0.3],
};

test('el generador imprime los recortes con la tabla del banco, no con una propia', () => {
  const generador = readFileSync('scripts/generar-tapas.mjs', 'utf-8');
  assert.match(generador, /src\/data\/tapa\.json/);
  assert.match(generador, /z\.lado \* Math\.min/);
});

test('el lado de cada recorte sigue la dificultad de su tapa', () => {
  const afuera = banco.items.flatMap((i) =>
    i.imagen.encuadres
      .filter((e) => e.lado < LADO[i.dificultad][0] || e.lado > LADO[i.dificultad][1])
      .map((e) => `${e.archivo}: ${e.lado} en ${i.dificultad}`),
  );
  assert.deepEqual(afuera, []);
});

test('dos recortes de una tapa no son el mismo pedazo', () => {
  for (const item of banco.items) {
    const es = item.imagen.encuadres.map((e) => recorteDe(e.centro, e.lado));
    for (let a = 0; a < es.length; a++) {
      for (let b = a + 1; b < es.length; b++) {
        const lejos = Math.hypot(es[a]!.x + es[a]!.lado / 2 - es[b]!.x - es[b]!.lado / 2,
          es[a]!.y + es[a]!.lado / 2 - es[b]!.y - es[b]!.lado / 2);
        assert.ok(lejos >= 0.07, `${item.id}: los recortes ${a + 1} y ${b + 1} caen casi en el mismo lugar`);
      }
    }
  }
});

test('ningún recorte se sale de la tapa', () => {
  for (const e of banco.items.flatMap((i) => i.imagen.encuadres)) {
    const r = recorteDe(e.centro, e.lado);
    assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.lado <= 1 + 1e-9 && r.y + r.lado <= 1 + 1e-9, e.archivo);
  }
  // Con el centro pegado al borde, el cuadrado se empuja hacia adentro.
  assert.ok(Math.abs(recorteDe([0.5, 0.95], 0.4).y - 0.6) < 1e-9);
});

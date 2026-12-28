import test from 'node:test';
import assert from 'node:assert/strict';
import { guardarElegidos, guardarLectura, leerElegidos, leerLectura, LECTURA_DE_SIEMPRE } from './aparato.ts';

function cajon(inicial: Record<string, string> = {}) {
  const m = new Map(Object.entries(inicial));
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
}

test('lo guardado vuelve igual', () => {
  const g = cajon();
  guardarElegidos(g, ['jijiji', 'susanita']);
  guardarLectura(g, { tamano: 3, tablatura: false, velocidad: 5 });
  assert.deepEqual(leerElegidos(g), ['jijiji', 'susanita']);
  assert.deepEqual(leerLectura(g), { tamano: 3, tablatura: false, velocidad: 5 });
});

test('sin dónde guardar, o con algo roto, arranca de cero', () => {
  assert.deepEqual(leerElegidos(null), []);
  assert.deepEqual(leerLectura(null), LECTURA_DE_SIEMPRE);
  const roto = cajon({ 'arcade.cancionero.elegidos': '{', 'arcade.cancionero.lectura': '{"tamano":99,"velocidad":"x"}' });
  assert.deepEqual(leerElegidos(roto), []);
  assert.deepEqual(leerLectura(roto), LECTURA_DE_SIEMPRE);
});

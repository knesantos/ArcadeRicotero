import assert from 'node:assert/strict';
import { test } from 'node:test';
import { avisoDelCuadro, nadaDicho } from './avisos.ts';
import { AVISOS } from './copy.ts';

const M = { vidas: 2, jefe: null };

test('cada regla se explica una sola vez por partida', () => {
  const d = nadaDicho();
  assert.equal(avisoDelCuadro(['racha'], M, d), AVISOS.racha);
  assert.equal(avisoDelCuadro(['racha'], M, d), null);
  assert.equal(avisoDelCuadro(['disparo', 'marcha'], M, d), null);
});

test('dos cosas en el mismo cuadro: sale una, y la otra queda para la próxima (FIND-183)', () => {
  const d = nadaDicho();
  assert.equal(avisoDelCuadro(['racha', 'abolla'], M, d), AVISOS.racha);
  assert.equal(avisoDelCuadro(['abolla'], M, d), AVISOS.abolla);
});

test('la nave rota le gana a la regla, y la invasión a todo', () => {
  const d = nadaDicho();
  assert.equal(avisoDelCuadro(['racha', 'golpe'], M, d), AVISOS.tocaron(2));
  assert.equal(avisoDelCuadro(['racha'], M, d), AVISOS.racha, 'la regla no se perdió');
  assert.equal(avisoDelCuadro(['golpe', 'invasion'], M, d), AVISOS.bajaron);
  assert.equal(avisoDelCuadro(['golpe'], { vidas: 0, jefe: null }, d), null, 'sin naves habla la tarjeta');
});

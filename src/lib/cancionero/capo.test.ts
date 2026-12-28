import { test } from 'node:test';
import assert from 'node:assert/strict';

import { conCapo, mejorCapo } from './capo.ts';

test('el capo lleva las cejillas a posiciones al aire', () => {
  // Fa, Si bemol y Do son Mi, La y Si con el capo en 1; Re, Sol y La con el capo en 3.
  const t = mejorCapo(['F', 'Bb', 'C'], 0, 'F')!;
  assert.equal(t, 3);
  assert.deepEqual(conCapo(['F', 'Bb', 'C'], 0, 'F', t), ['D', 'G', 'A']);
});

test('si ya se toca al aire, o si casi no cambia, no se ofrece', () => {
  assert.equal(mejorCapo(['G', 'C', 'D', 'Em']), null);
  assert.equal(mejorCapo([]), null);
});

test('transportado, el capo acompaña y las posiciones siguen siendo las fáciles', () => {
  const t = mejorCapo(['G', 'C', 'D'], 1, 'G')!;
  assert.deepEqual(conCapo(['G', 'C', 'D'], 1, 'G', t), ['G', 'C', 'D']);
});

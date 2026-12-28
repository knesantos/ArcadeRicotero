import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cargar, type Cancionero } from './banco.ts';
import { conCejilla, faciles } from './faciles.ts';

const temas = cargar(JSON.parse(readFileSync('src/data/cancionero.json', 'utf-8')) as Cancionero);

test('los fáciles no esconden una cejilla, y los dos grupos no se pisan', () => {
  const sin = faciles(temas, 0);
  const una = faciles(temas, 1);
  assert.ok(sin.length >= 5 && una.length >= 5, `${sin.length} y ${una.length}`);
  for (const t of sin) assert.ok(!t.acordesUsados.some((a) => /^(F|Bb|Bm|B$|.*#)/.test(a)), t.slug);
  for (const t of una) assert.equal(conCejilla(t).length, 1, t.slug);
  assert.ok(!sin.some((t) => una.includes(t)));
});

test('un tema que se resuelve con tablatura no pasa por fácil', () => {
  // *Susanita* usa tres acordes al aire, pero la cifra es casi toda tablatura.
  assert.ok(!faciles(temas, 0).some((t) => t.slug === 'susanita'));
});

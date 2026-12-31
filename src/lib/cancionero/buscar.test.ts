import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cargar, seCanta, type Cancionero } from './banco.ts';
import { estaEnTitulo, versoCon, versosParaBuscar } from './buscar.ts';

const temas = cargar(JSON.parse(readFileSync('src/data/cancionero.json', 'utf8')) as Cancionero);
const versos = versosParaBuscar(temas);

test('el título perdona tildes, signos y espacios', () => {
  assert.ok(estaEnTitulo('Ji ji ji', 'JIJI'));
  assert.ok(estaEnTitulo('Todo un palo', 'todounpalo'));
  assert.ok(estaEnTitulo('Ñam fri frufi fali fru', 'nam'));
  assert.ok(!estaEnTitulo('Susanita', '  '));
});

test('un pedazo de letra encuentra su tema', () => {
  assert.match(versoCon(versos['jijiji']!, 'no lo soñé')!, /No lo soñé/);
  assert.equal(versoCon(versos['jijiji']!, 'no'), null);
  assert.equal(versoCon(['Un clamor de feria'], 'amor'), null);
});

test('todo tema que se canta tiene versos, y ninguno es una tablatura', () => {
  for (const t of temas.filter(seCanta)) assert.ok(versos[t.slug]!.length > 0, t.slug);
  for (const [slug, vs] of Object.entries(versos)) for (const v of vs) assert.doesNotMatch(v, /-{4}/, slug);
});

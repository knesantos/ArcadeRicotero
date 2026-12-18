import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { EFECTOS, MARCHA, NIVEL_MARCHA, notaDeMarcha, sonar } from './sonido.ts';
import type { Curva } from './mundo.ts';

/**
 * El sonido de "Alien Duce invaders" (`D-96` punto 2, `UX-41` §6), sin navegador: lo que se
 * puede mirar sin parlante es qué suena, qué tan fuerte y que nada se rompa sin Web Audio.
 */

const MUNDO = readFileSync('src/lib/invaders/mundo.ts', 'utf-8');
const EVENTOS = new Set([...MUNDO.match(/export type Evento =([^;]+);/)![1]!.matchAll(/'([a-z]+)'/g)].map((m) => m[1]!));
const CURVA = JSON.parse(readFileSync('src/data/invaders.json', 'utf-8')) as Curva;

test('cada efecto es de un evento que el mundo de verdad emite', () => {
  assert.ok(EVENTOS.size > 8);
  for (const evento of Object.keys(EFECTOS)) assert.ok(EVENTOS.has(evento), evento);
});

test('los efectos son de 8 bits: cuadrada adelante, y ninguno pasa del segundo', () => {
  for (const [evento, notas] of Object.entries(EFECTOS)) {
    assert.equal(notas![0]![0], 'square', `${evento} arranca en cuadrada`);
    for (const [, , , arranca, dura, nivel] of notas!) {
      assert.ok(arranca + dura <= 1, `${evento} dura demasiado`);
      assert.ok(nivel > 0 && nivel <= 1, evento);
    }
  }
});

test('el tiro de cada bicho no suena: con siete oleadas tirando taparía el tema', () => {
  assert.equal(EFECTOS.tiro, undefined);
  assert.equal(EFECTOS.marcha, undefined, 'la marcha va aparte, con su ciclo');
});

test('la marcha baja en cuatro notas, grave, y con el tema sonando va más bajito (UX-41 §6)', () => {
  const notas = [0, 1, 2, 3, 4].map((p) => notaDeMarcha(p, false)[1]);
  assert.deepEqual(notas, [...MARCHA, MARCHA[0]]);
  for (let i = 1; i < MARCHA.length; i++) assert.ok(MARCHA[i]! < MARCHA[i - 1]!);
  assert.ok(Math.max(...MARCHA) <= 120, 'por debajo de la voz del tema');
  assert.equal(notaDeMarcha(2, false)[0], 'triangle');
  assert.ok(notaDeMarcha(0, true)[5] < notaDeMarcha(0, false)[5]);
  assert.ok(NIVEL_MARCHA.conTema <= NIVEL_MARCHA.sola / 2);
});

test('sin Web Audio no suena nada, y no se rompe', () => {
  assert.equal(sonar('disparo'), false);
  assert.equal(sonar('marcha'), false);
});

test('el tramo del tema que suena entra en el archivo y vuelve a empezar (D-96 punto 2)', () => {
  // El archivo dura 194,5 s: el tramo termina antes, para que el reproductor no lo dé por terminado.
  assert.ok(CURVA.suena.desdeSeg < CURVA.suena.hastaSeg);
  assert.ok(CURVA.suena.hastaSeg <= 194);
  assert.equal(CURVA.suena.vuelve, true);
});

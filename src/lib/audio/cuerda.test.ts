import { test } from 'node:test';
import assert from 'node:assert/strict';

import { frecuenciasDe, rasguido } from './cuerda.ts';

const MUESTREO = 44100;

/** La frecuencia que suena, por autocorrelación alrededor de la que se espera. */
function medir(s: Float32Array, cerca: number): number {
  const tramo = s.subarray(8000, 30000);
  const parecido = (d: number): number => {
    let suma = 0;
    for (let n = 0; n < 16000; n++) suma += tramo[n]! * tramo[n + d]!;
    return suma;
  };
  const centro = Math.round(MUESTREO / cerca);
  let mejor = centro;
  for (let d = Math.floor(centro * 0.94); d <= Math.ceil(centro * 1.06); d++) if (parecido(d) > parecido(mejor)) mejor = d;
  const [a, b, c] = [parecido(mejor - 1), parecido(mejor), parecido(mejor + 1)];
  return MUESTREO / (mejor + (a - c) / (2 * (a - 2 * b + c)));
}

test('suenan las cuerdas que se tocan, y el capo las sube', () => {
  const la = frecuenciasDe([null, 0, 2, 2, 1, 0]);
  assert.equal(la.length, 5);
  assert.ok(Math.abs(la[0]! - 110) < 1e-9);
  assert.ok(Math.abs(frecuenciasDe([null, 0], 12)[0]! - 220) < 1e-9);
});

test('cada cuerda afina, de la sexta al aire a la primera arriba', () => {
  for (const hz of [82.41, 110, 196, 246.94, 329.63, 659.26]) {
    const cents = 1200 * Math.log2(medir(rasguido([hz], MUESTREO), hz) / hz);
    assert.ok(Math.abs(cents) < 6, `${hz} Hz se corre ${cents.toFixed(1)} cents`);
  }
});

test('no satura, se apaga y termina en silencio', () => {
  const s = rasguido(frecuenciasDe([3, 2, 0, 0, 0, 3]), MUESTREO);
  const pico = (a: number, b: number) => s.subarray(a, b).reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  assert.ok(s.every(Number.isFinite));
  assert.ok(pico(0, s.length) <= 0.501);
  assert.ok(pico(80000, 100000) < pico(0, 20000) * 0.7);
  assert.ok(Math.abs(s.at(-1)!) < 0.001);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { duracion, partirDuracion, Cronometro, total, TOPE_MINUTOS } from './reloj.ts';

/**
 * El reloj de `US-02`. Se testea con una fuente de tiempo de mentira, así que ningún
 * test de acá espera un milisegundo real.
 */

test('abajo del minuto se escribe al milisegundo, con coma', () => {
  assert.equal(duracion(0), '0,000 s');
  assert.equal(duracion(8_000), '8,000 s');
  assert.equal(duracion(9_412), '9,412 s');
  assert.equal(duracion(59_400), '59,400 s');
});

test('las fracciones de milisegundo se redondean, no se truncan', () => {
  // `performance.now()` da fracciones: 8.437,6 ms es 8,438 s.
  assert.equal(duracion(8_437.6), '8,438 s');
  assert.equal(duracion(8_437.4), '8,437 s');
  // Y el redondeo que cruza el segundo lo lleva: 9.999,6 ms no es "9,1000 s".
  assert.equal(duracion(9_999.6), '10,000 s');
});

test('desde el minuto va sin milesimas y con el cero adelante, para que la columna alinee', () => {
  assert.equal(duracion(60_000), '1 m 00 s');
  assert.equal(duracion(64_210), '1 m 04 s');
  // Se redondea al segundo, no se trunca.
  assert.equal(duracion(64_600), '1 m 05 s');
  assert.equal(duracion(125_007), '2 m 05 s');
  // Justo abajo del minuto todavia tiene milesimas; el redondeo que lo cruza, no.
  assert.equal(duracion(59_999), '59,999 s');
  assert.equal(duracion(59_999.6), '1 m 00 s');
});

test('un tiempo absurdo se topea en vez de imprimirse', () => {
  // Alguien dejo la pestania abierta y volvio al rato. No es un dato: es un accidente.
  assert.equal(duracion(200 * 60_000), `+${TOPE_MINUTOS} m`);
  // Justo abajo del tope todavia es un numero de verdad.
  assert.equal(duracion(TOPE_MINUTOS * 60_000), '99 m 00 s');
});

test('partirDuracion separa lo grande de las milesimas', () => {
  assert.deepEqual(partirDuracion(9_412), { grande: '9', chico: ',412 s' });
  assert.deepEqual(partirDuracion(64_210), { grande: '1 m 04 s', chico: '' });
  assert.deepEqual(partirDuracion(200 * 60_000), { grande: `+${TOPE_MINUTOS} m`, chico: '' });
});

test('nunca escribe un tiempo negativo', () => {
  // No deberia llegar uno, pero si llega, la pantalla no puede decir "-3 s".
  assert.equal(duracion(-5_000), '0,000 s');
});

/** Una fuente de tiempo que avanza cuando el test lo dice. */
function relojFalso() {
  let t = 1000;
  return { ahora: () => t, avanzar: (ms: number) => { t += ms; } };
}

test('el cronometro cuenta lo que corrio', () => {
  const f = relojFalso();
  const c = new Cronometro(f.ahora);
  c.arrancar();
  f.avanzar(3_000);
  assert.equal(c.cerrar(), 3_000);
});

test('lo que pasa con la pestania escondida no se cobra', () => {
  // La regla 2 del modulo: atender el telefono no puede arruinar la vuelta.
  const f = relojFalso();
  const c = new Cronometro(f.ahora);
  c.arrancar();
  f.avanzar(2_000);
  c.pausar();
  f.avanzar(600_000); // diez minutos afuera
  c.reanudar();
  f.avanzar(1_000);
  assert.equal(c.cerrar(), 3_000);
});

test('pausar y reanudar de mas no cambian el total', () => {
  // El navegador dispara `visibilitychange` mas veces de las que uno espera.
  const f = relojFalso();
  const c = new Cronometro(f.ahora);
  c.arrancar();
  f.avanzar(1_000);
  c.pausar();
  c.pausar();
  f.avanzar(5_000);
  c.reanudar();
  c.reanudar();
  f.avanzar(1_000);
  assert.equal(c.cerrar(), 2_000);
});

test('un tema nuevo no hereda el tiempo del anterior', () => {
  const f = relojFalso();
  const c = new Cronometro(f.ahora);
  c.arrancar();
  f.avanzar(9_000);
  c.cerrar();
  c.arrancar();
  f.avanzar(2_000);
  assert.equal(c.cerrar(), 2_000);
});

test('leer no para el reloj', () => {
  const f = relojFalso();
  const c = new Cronometro(f.ahora);
  c.arrancar();
  f.avanzar(1_500);
  assert.equal(c.leer(), 1_500);
  f.avanzar(500);
  assert.equal(c.leer(), 2_000);
});

test('el total de la vuelta es la suma de los temas', () => {
  assert.equal(total([]), 0);
  assert.equal(total([6_000, 11_000, 4_000, 43_000]), 64_000);
  assert.equal(duracion(total([6_000, 11_000, 4_000, 43_000])), '1 m 04 s');
});

test('cada tema se cierra en milisegundos enteros: la suma da lo mismo acá y en el servidor', () => {
  let t = 0;
  const c = new Cronometro(() => t);
  const tiempos = [2096.4, 3975.4, 2466.4].map((dura) => {
    c.arrancar();
    t += dura;
    return c.cerrar();
  });
  assert.deepEqual(tiempos, [2096, 3975, 2466]);
  assert.equal(total(tiempos), 8537);
});

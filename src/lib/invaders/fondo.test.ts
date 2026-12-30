import { test } from 'node:test';
import assert from 'node:assert/strict';

import { ESPERA_DEL_ENTERO, cortarFondo, crearFondo, pasoDelFondo, pedirFondo, seguirFondo, type Fondo } from './fondo.ts';

/** La música de la partida, sin audio: qué se pide en cada cuadro. */

function pasar(f: Fondo, cuadros: number, suena: boolean): (string | null)[] {
  return Array.from({ length: cuadros }, () => pasoDelFondo(f, suena));
}

/** Una partida que va bien: el entero aceptado y sonando un buen rato. */
function sonando(): Fondo {
  const f = crearFondo(true);
  pedirFondo(f);
  assert.equal(pasoDelFondo(f, false), 'entero');
  f.pendiente = false;
  pasar(f, 1000, true);
  return f;
}

test('cortar el tema al perder no es una falla: no pide el pedazo (FIND-177)', () => {
  const f = sonando();
  cortarFondo(f);
  assert.ok(pasar(f, ESPERA_DEL_ENTERO * 2, false).every((o) => o === null));
  assert.equal(f.repuesto, false);
  pedirFondo(f);
  assert.equal(pasoDelFondo(f, false), 'entero', 'la partida que sigue vuelve al tema entero');
});

test('si el entero no arranca en cinco segundos, va el pedazo en vuelta', () => {
  const f = crearFondo(true);
  pedirFondo(f);
  assert.ok(pasar(f, ESPERA_DEL_ENTERO, false).every((o) => o === 'entero'));
  assert.equal(pasoDelFondo(f, false), 'cargar');
  assert.equal(pasoDelFondo(f, false), 'pedazo');
  assert.equal(pasoDelFondo(f, true), null, 'mientras suena, nada');
  assert.equal(pasoDelFondo(f, false), 'pedazo', 'y cuando termina, de nuevo');
  cortarFondo(f);
  assert.equal(pasoDelFondo(f, false), null);
  seguirFondo(f);
  assert.equal(pasoDelFondo(f, false), 'pedazo', 'después de la pausa sigue');
});

test('sin tema entero va el pedazo desde el primer cuadro', () => {
  const f = crearFondo(false);
  pedirFondo(f);
  assert.equal(pasoDelFondo(f, false), 'pedazo');
});

test('un entero que se corta solo un rato no pasa al repuesto enseguida', () => {
  const f = sonando();
  assert.ok(pasar(f, ESPERA_DEL_ENTERO, false).every((o) => o === null));
  pasoDelFondo(f, true);
  assert.equal(f.mudo, 0);
  assert.equal(f.repuesto, false);
});

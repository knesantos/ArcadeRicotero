import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { conObra, puedeIrObra, type Banco } from './ciudad.ts';
import { armarCiudad } from './ciudad.ts';
import { OBRAS_TOPE, avanzar, crearMundo, type Mundo } from './mundo.ts';
import { mandoDelPiloto, pilotear } from './piloto.ts';

/** Las obras de "Toxi Taxi" (`D-95`, `T-551`): cada noche, una calle cortada más. */

const CIUDAD = armarCiudad(JSON.parse(readFileSync('src/data/taxi.json', 'utf-8')) as Banco);

/** Juega con el piloto y anota la ciudad de cada noche, con dónde estaba el taxi cuando cortaron. */
function jugar(semilla: number): { m: Mundo; cortes: Array<{ obra: number; taxi: number }> } {
  const m = crearMundo(CIUDAD, semilla);
  const cortes: Array<{ obra: number; taxi: number }> = [];
  for (let i = 0; i < 60 * 400 && !m.terminado; i++) {
    avanzar(m, mandoDelPiloto(m));
    if (m.eventos.includes('obra')) {
      cortes.push({ obra: m.ciudad.obras.at(-1)!, taxi: Math.floor(m.y / 16) * CIUDAD.ancho + Math.floor(m.x / 16) });
    }
  }
  return { m, cortes };
}

test('las dos primeras noches no hay obra, y después una más por noche, hasta el tope', () => {
  for (let semilla = 1; semilla <= 30; semilla++) {
    const { m } = jugar(semilla);
    assert.ok(m.terminado, `la semilla ${semilla} no terminó`);
    assert.equal(m.ciudad.obras.length, Math.max(0, Math.min(OBRAS_TOPE, m.noche - 2)), `semilla ${semilla}, noche ${m.noche}`);
  }
});

test('una obra nunca deja una calle ni una parada sin salida', () => {
  for (let semilla = 1; semilla <= 30; semilla++) {
    const { m } = jugar(semilla);
    for (const campo of m.ciudad.campos) assert.ok(m.ciudad.calles.every((b) => campo[b]! >= 0), `semilla ${semilla}: alguien quedó encerrado`);
    for (const p of m.ciudad.paradas) assert.ok(!m.ciudad.obras.includes(p.py * CIUDAD.ancho + p.px), 'cortaron una puerta');
  }
});

test('la obra no cae encima ni al lado del taxi', () => {
  for (let semilla = 1; semilla <= 30; semilla++) {
    for (const { obra, taxi } of jugar(semilla).cortes) {
      const d = Math.abs((obra % CIUDAD.ancho) - (taxi % CIUDAD.ancho)) + Math.abs(Math.floor(obra / CIUDAD.ancho) - Math.floor(taxi / CIUDAD.ancho));
      assert.ok(d >= 5, `semilla ${semilla}: la obra cayó a ${d} baldosas del taxi`);
    }
  }
});

test('en una esquina no se corta, y la calle cortada deja de ser calle para todos', () => {
  // La esquina de arriba a la izquierda tiene dos salidas que no van derecho.
  assert.equal(puedeIrObra(CIUDAD, 0), false);
  const b = CIUDAD.calles.find((k) => puedeIrObra(CIUDAD, k))!;
  const cortada = conObra(CIUDAD, b);
  assert.ok(!cortada.calles.includes(b));
  assert.deepEqual(cortada.obras, [b]);
  assert.deepEqual(CIUDAD.obras, [], 'la ciudad de base no se toca');
});

test('con obras, el piloto sigue terminando la partida', () => {
  for (let semilla = 40; semilla < 60; semilla++) {
    const m = crearMundo(CIUDAD, semilla);
    assert.ok(pilotear(m, 60 * 400).termino, `semilla ${semilla}`);
  }
});

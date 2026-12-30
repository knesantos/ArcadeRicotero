import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { LADO, armarCiudad, esCalle, type Banco } from './ciudad.ts';
import { ARRIMADO_PASOS, AUTOS_INICIALES, AUTOS_TOPE, TOPE_COLECTIVO_PASOS, TOPE_PASOS, VEL, avanzar, crearMundo, type Mundo } from './mundo.ts';
import { mandoDelPiloto } from './piloto.ts';

/** El tránsito de "Toxi Taxi" (`D-95`, `T-548`). */

const CIUDAD = armarCiudad(JSON.parse(readFileSync('src/data/taxi.json', 'utf-8')) as Banco);

/** El taxi sale a la derecha desde la terminal, con un solo auto que le viene de frente. */
function deFrente(colectivo: boolean): Mundo {
  const m = crearMundo(CIUDAD, 3);
  m.moscas.length = 0;
  m.autos.length = 1;
  Object.assign(m.autos[0]!, { x: m.x + 5 * LADO, y: m.y, dir: 3, acum: 0, colectivo, arrimado: 0, espera: 0 });
  return m;
}

function andar(m: Mundo, pasos: number, toqueEn = -1): number {
  let topadas = 0;
  for (let i = 0; i < pasos; i++) {
    avanzar(m, { dir: 1, toque: i === toqueEn });
    if (m.eventos.includes('topa')) topadas++;
  }
  return topadas;
}

test('toparse con un auto frena una sola vez, no para, y con un colectivo cuesta más', () => {
  const libre = deFrente(false);
  libre.autos.length = 0;
  const auto = deFrente(false);
  const colectivo = deFrente(true);
  assert.equal(andar(libre, 160), 0);
  assert.equal(andar(auto, 160), 1);
  assert.equal(andar(colectivo, 160), 1);
  assert.ok(auto.andando && auto.x < libre.x - 15, 'pierde terreno y sigue');
  assert.ok(colectivo.x < auto.x);
  assert.equal(auto.topadas, 1);
  assert.ok(TOPE_COLECTIVO_PASOS > TOPE_PASOS);
});

test('la bocina corre al de adelante antes de toparlo', () => {
  const m = deFrente(false);
  assert.equal(andar(m, 160, 20), 0);
  assert.equal(m.topadas, 0);
});

test('el taxi parado no se topa con nadie: el auto se corre solo', () => {
  const m = deFrente(false);
  let topadas = 0;
  let corrido = false;
  for (let i = 0; i < 400; i++) {
    avanzar(m, { dir: null, toque: false });
    if (m.eventos.includes('topa')) topadas++;
    corrido ||= m.autos[0]!.arrimado === ARRIMADO_PASOS;
  }
  assert.equal(topadas, 0);
  assert.ok(corrido);
});

test('el tránsito no se sale de la calle, crece con la noche hasta su tope y nunca se traba', () => {
  let maximo = 0;
  for (let semilla = 1; semilla <= 30; semilla++) {
    const m = crearMundo(CIUDAD, semilla);
    assert.equal(m.autos.length, AUTOS_INICIALES);
    const quietos = m.autos.map(() => 0);
    let antes: string[] = [];
    while (!m.terminado) {
      avanzar(m, mandoDelPiloto(m));
      const ahora = m.autos.map((a) => `${a.x},${a.y}`);
      m.autos.forEach((a, i) => {
        if (!esCalle(CIUDAD, Math.floor(a.x / LADO), Math.floor(a.y / LADO))) assert.fail(`semilla ${semilla}: un auto en la vereda`);
        quietos[i] = ahora[i] === antes[i] ? (quietos[i] ?? 0) + 1 : 0;
        if (quietos[i]! > ARRIMADO_PASOS * 3) assert.fail(`semilla ${semilla}: el auto ${i} quedó trabado`);
      });
      antes = ahora;
      maximo = Math.max(maximo, m.autos.length);
    }
    assert.ok(m.autos.length <= AUTOS_TOPE);
  }
  assert.ok(maximo > AUTOS_INICIALES);
  assert.ok(VEL > 1);
});

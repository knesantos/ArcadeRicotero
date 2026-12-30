import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  FICHAS,
  FILAS_TARJETA,
  FACILES_AL_ABRIR,
  armarCola,
  cuestaFicha,
  termino,
  tramoSinFin,
  claveMejor,
  anotarMejor,
  filasDeLaTarjeta,
  type Guardado,
} from './sin-fin.ts';
import { INTENTOS } from './escalera.ts';
import { ORDEN_DIFICULTAD } from '../escalonar.ts';
import { SIN_FIN } from './copy.ts';
import { MAX_FILAS } from '../tarjeta/plan.ts';

/** Un azar con semilla: las pruebas no dependen de la suerte. */
function azarFijo(semilla = 7): () => number {
  let s = semilla;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const NIVELES = ['facil', 'media', 'dificil'];
const POZO = Array.from({ length: 30 }, (_, i) => ({ slug: `t${i}`, dificultad: NIVELES[i % 3]! }));

test('D-98: cinco fichas', () => {
  assert.equal(FICHAS, 5);
});

test('la cola es el pozo entero, sin repetir un tema', () => {
  const cola = armarCola(POZO, azarFijo());
  assert.equal(cola.length, POZO.length);
  assert.equal(new Set(cola.map((t) => t.slug)).size, POZO.length);
});

test('la cola va de lo fácil a lo difícil; los fáciles que no abren cuentan como medios (D-108)', () => {
  const cola = armarCola(POZO, azarFijo(3));
  const niveles = cola.map((t, i) =>
    i >= FACILES_AL_ABRIR && t.dificultad === 'facil' ? ORDEN_DIFICULTAD.media! : ORDEN_DIFICULTAD[t.dificultad]!,
  );
  for (let i = 1; i < niveles.length; i++) assert.ok(niveles[i]! >= niveles[i - 1]!, `posición ${i}`);
});

test('la cola cambia de una corrida a otra', () => {
  const a = armarCola(POZO, azarFijo(1)).map((t) => t.slug).join();
  const b = armarCola(POZO, azarFijo(2)).map((t) => t.slug).join();
  assert.notEqual(a, b);
});

test('errar gasta una ficha; pedir más audio no, salvo en el último paso', () => {
  for (let g = 1; g < INTENTOS; g++) {
    assert.equal(cuestaFicha(true, g), true, `error en el intento ${g}`);
    assert.equal(cuestaFicha(false, g), false, `pase en el intento ${g}`);
  }
  assert.equal(cuestaFicha(false, INTENTOS), true, 'pasar el último cierra el tema en 0');
  assert.equal(cuestaFicha(true, INTENTOS), true, 'errar el último es una ficha');
});

test('el que pasa hasta el resto de cada tema pierde a lo sumo una ficha por tema', () => {
  // Pasa cinco veces y erra en el último: seis intentos, una ficha.
  const gastos = [false, false, false, false, false, true].map((erro, i) => cuestaFicha(erro, i + 1));
  assert.equal(gastos.filter(Boolean).length, 1);
});

test('la corrida termina sin fichas o cuando se acaba el pozo', () => {
  assert.equal(termino(0, 3, 30), true);
  assert.equal(termino(2, 30, 30), true);
  assert.equal(termino(1, 29, 30), false);
});

test('los tramos: se acabó el pozo con fichas en la mano es «todos»', () => {
  assert.equal(tramoSinFin(28, 30, 2), 'todos');
  assert.equal(tramoSinFin(0, 95, 0), 'bajo');
  assert.equal(tramoSinFin(2, 95, 0), 'bajo');
  assert.equal(tramoSinFin(3, 95, 0), 'medio');
  assert.equal(tramoSinFin(14, 95, 0), 'medio');
  assert.equal(tramoSinFin(15, 95, 0), 'alto');
});

test('con un disco solo los cortes bajan: no se le piden quince temas a un pozo de nueve', () => {
  assert.equal(tramoSinFin(6, 9, 0), 'alto');
  assert.equal(tramoSinFin(3, 9, 0), 'medio');
  assert.equal(tramoSinFin(2, 9, 0), 'bajo');
});

test('cada tramo tiene su línea', () => {
  for (const t of ['bajo', 'medio', 'alto', 'todos'] as const) assert.ok(SIN_FIN.tramos[t].length > 0);
});

/** Un `localStorage` de mentira. */
function memoria(inicial: Record<string, string> = {}): Guardado & { datos: Record<string, string> } {
  const datos = { ...inicial };
  return { datos, getItem: (k) => datos[k] ?? null, setItem: (k, v) => void (datos[k] = v) };
}

test('la mejor corrida se guarda por pozo', () => {
  assert.notEqual(claveMejor(null), claveMejor('oktubre'));
  const g = memoria();
  assert.deepEqual(anotarMejor(g, null, 7), { antes: null, nueva: true });
  assert.equal(g.datos[claveMejor(null)], '7');
  assert.deepEqual(anotarMejor(g, null, 5), { antes: 7, nueva: false });
  assert.equal(g.datos[claveMejor(null)], '7', 'una corrida peor no pisa la mejor');
  assert.deepEqual(anotarMejor(g, null, 9), { antes: 7, nueva: true });
  assert.deepEqual(anotarMejor(g, 'oktubre', 2), { antes: null, nueva: true });
});

test('cero temas no es una marca, y sin almacenamiento no se rompe nada', () => {
  assert.deepEqual(anotarMejor(memoria(), null, 0), { antes: null, nueva: false });
  assert.deepEqual(anotarMejor(null, null, 4), { antes: null, nueva: false });
  const roto: Guardado = {
    getItem: () => {
      throw new Error('modo privado');
    },
    setItem: () => {},
  };
  assert.deepEqual(anotarMejor(roto, null, 4), { antes: null, nueva: false });
  assert.deepEqual(anotarMejor(memoria({ [claveMejor(null)]: 'basura' }), null, 1), { antes: null, nueva: true });
});

test('la tarjeta lleva los mejor sacados, en el orden en que sonaron', () => {
  assert.equal(FILAS_TARJETA, MAX_FILAS);
  //            0  1  2  3  4  5  6  7  8  9
  const m = [6, 1, 0, 3, 2, 0, 1, 5, 4, 2];
  assert.deepEqual(filasDeLaTarjeta(m), [1, 3, 4, 6, 8, 9]);
});

test('sin ningún sacado, la tarjeta lleva los primeros; nunca más de seis ni cero', () => {
  assert.deepEqual(filasDeLaTarjeta([0, 0, 0, 0, 0]), [0, 1, 2, 3, 4]);
  assert.deepEqual(filasDeLaTarjeta(Array(9).fill(0)).length, FILAS_TARJETA);
  assert.deepEqual(filasDeLaTarjeta([3]), [0]);
});

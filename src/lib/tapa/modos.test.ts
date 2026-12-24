import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TIPOS_DE_EFECTO, deformar, efectosDe, empastar, sortearEfecto, type Efecto } from './efectos.ts';
import { tintasDe } from './colores.ts';
import { MANERAS, MODOS, TINTAS_BARRA } from './modos.ts';
import { DISCOS } from '../letra/discos.ts';

/** Una imagen de prueba: mitad izquierda roja, mitad derecha azul. */
function partida(ancho: number, alto: number, roja = 0.5): Uint8ClampedArray {
  const d = new Uint8ClampedArray(ancho * alto * 4);
  for (let y = 0; y < alto; y++)
    for (let x = 0; x < ancho; x++) {
      const o = (y * ancho + x) * 4;
      const esRoja = x < ancho * roja;
      d.set(esRoja ? [220, 20, 20, 255] : [20, 20, 200, 255], o);
    }
  return d;
}

/** Azar repetible. */
function secuencia(semilla: number): () => number {
  let n = semilla;
  return () => ((n = (n * 9301 + 49297) % 233280) / 233280);
}

test('la mezcla va primera y las cuatro maneras siguen de la más fácil a la más brava', () => {
  assert.deepEqual([...MODOS], ['mezcla', 'imprenta', 'detalle', 'remolino', 'colores']);
  assert.deepEqual([...MANERAS], ['imprenta', 'detalle', 'remolino', 'colores']);
  assert.ok(TINTAS_BARRA.facil > TINTAS_BARRA.media && TINTAS_BARRA.media > TINTAS_BARRA.dificil);
});

test('cada efecto deforma mucho la imagen, y no toca la que recibe', () => {
  const img = partida(64, 64, 0.3);
  for (let y = 0; y < 64; y += 8) for (let x = 0; x < 64; x++) img.set([240, 240, 240, 255], (y * 64 + x) * 4);
  const copia = new Uint8ClampedArray(img);
  for (const tipo of TIPOS_DE_EFECTO) {
    const salida = deformar(img, 64, 64, sortearEfecto(tipo, 'media', secuencia(3)));
    let distintos = 0;
    for (let i = 0; i < img.length; i += 4) if (Math.abs(img[i]! - salida[i]!) > 20) distintos++;
    assert.ok(distintos > (64 * 64) / 12, `${tipo}: cambió ${distintos} píxeles`);
    assert.deepEqual(img, copia, `${tipo} pisó el original`);
    for (let i = 3; i < salida.length; i += 4) assert.equal(salida[i], 255, `${tipo} dejó un agujero`);
  }
});

test('los parámetros cambian de una partida a otra, y el remolino gira para los dos lados', () => {
  const azar = secuencia(11);
  for (const tipo of TIPOS_DE_EFECTO) {
    const vistos = new Set(Array.from({ length: 30 }, () => JSON.stringify(sortearEfecto(tipo, 'facil', azar))));
    assert.equal(vistos.size, 30, `${tipo} repite parámetros`);
  }
  const fuerzas = Array.from({ length: 40 }, () => sortearEfecto('remolino', 'facil', azar) as Extract<Efecto, { tipo: 'remolino' }>);
  assert.ok(fuerzas.some((e) => e.fuerza > 0) && fuerzas.some((e) => e.fuerza < 0));
  assert.ok(fuerzas.every((e) => Math.abs(e.fuerza) >= 8), 'un remolino quedó flojo');
});

test('cuanto más difícil la tapa, más fuerte el remolino', () => {
  const fuerza = (d: 'facil' | 'media' | 'dificil') =>
    Math.abs((sortearEfecto('remolino', d, () => 0.5) as Extract<Efecto, { tipo: 'remolino' }>).fuerza);
  assert.ok(fuerza('facil') < fuerza('media') && fuerza('media') < fuerza('dificil'));
});

test('cada tapa tiene al menos cinco efectos', () => {
  for (const slug of DISCOS) assert.ok(efectosDe(slug).length >= 5, slug);
});

test('empastar: el rectángulo del título queda en bloques y lo de afuera no se toca', () => {
  const img = partida(40, 40);
  for (let x = 0; x < 40; x += 2) for (let y = 0; y < 20; y++) img.set([255, 255, 255, 255], (y * 40 + x) * 4);
  const antes = new Uint8ClampedArray(img);
  empastar(img, 40, 40, [[0, 0, 1, 0.5]], 8);
  assert.equal(img[0], img[4], 'las rayas finas tenían que quedar lisas');
  assert.deepEqual(img.slice(20 * 40 * 4), antes.slice(20 * 40 * 4));
});

test('colores: las partes suman uno y salen de la que más ocupa a la que menos', () => {
  const tintas = tintasDe(partida(20, 20, 0.75), 6);
  assert.equal(tintas.length, 2, 'dos tintas planas no se parten en seis');
  assert.ok(Math.abs(tintas.reduce((s, t) => s + t.parte, 0) - 1) < 1e-9);
  assert.ok(tintas[0]!.r > 200 && Math.abs(tintas[0]!.parte - 0.75) < 0.01);
  assert.ok(tintas[1]!.b > 180 && Math.abs(tintas[1]!.parte - 0.25) < 0.01);
});

test('colores: la parte es la de la tapa y no la del método', () => {
  // La primera versión cortaba por la mediana y daba mitades y cuartos con cualquier imagen.
  // 70/20/10 no se puede armar partiendo por la mitad: si vuelve ese corte, falla acá.
  const d = new Uint8ClampedArray(1000 * 4);
  for (let i = 0; i < 1000; i++) d.set(i < 700 ? [10, 10, 10, 255] : i < 900 ? [230, 30, 30, 255] : [240, 240, 240, 255], i * 4);
  for (const k of [3, 5, 8]) assert.deepEqual(tintasDe(d, k).map((t) => t.parte), [0.7, 0.2, 0.1], `con ${k} tintas`);
});

test('colores: no pasa de las que se piden, y lo transparente no cuenta', () => {
  const d = new Uint8ClampedArray(64 * 4);
  for (let i = 0; i < 64; i++) d.set([i * 4, 255 - i * 4, (i * 37) % 256, i < 8 ? 0 : 255], i * 4);
  const tintas = tintasDe(d, 5);
  assert.ok(tintas.length <= 5 && tintas.length > 1);
  assert.equal(tintasDe(new Uint8ClampedArray(16), 5).length, 0);
});

test('cintas: cada uno de los diez discos dice dónde va su cinta, adentro de la tapa', () => {
  const { cintas } = JSON.parse(readFileSync('src/data/tapa-cintas.json', 'utf-8')) as {
    cintas: Record<string, number[][]>;
  };
  assert.deepEqual(Object.keys(cintas).sort(), [...DISCOS].sort());
  for (const [disco, rects] of Object.entries(cintas)) {
    for (const [x, y, w, h] of rects) {
      assert.ok(x! >= 0 && y! >= 0 && w! > 0 && h! > 0, `${disco}: cinta vacía o afuera`);
      assert.ok(x! + w! <= 1.0001 && y! + h! <= 1.0001, `${disco}: la cinta se sale de la tapa`);
    }
  }
  // Las dos sin título impreso no llevan cinta (`UX-13` §1).
  assert.deepEqual(cintas['gulp'], []);
  assert.deepEqual(cintas['bang-bang-estas-liquidado'], []);
});

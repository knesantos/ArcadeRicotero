import { test } from 'node:test';
import assert from 'node:assert/strict';

import { abrirMemoria, conOido, recientes, CLAVE_OIDOS, TOPE_OIDOS, type ConSlug } from './memoria.ts';
import { armarVuelta } from './vuelta.ts';
import { armarCola, FACILES_AL_ABRIR, type Guardado } from './sin-fin.ts';
import { escalonar, ORDEN_DIFICULTAD } from '../escalonar.ts';

/** Un azar con semilla: las pruebas no dependen de la suerte. */
function azarFijo(semilla = 7): () => number {
  let s = semilla;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** El pozo con las proporciones del juego entero: 8 fáciles, 54 medios, 26 difíciles. */
const tramo = (nivel: string, cuantos: number): ConSlug[] =>
  Array.from({ length: cuantos }, (_, i) => ({ slug: `${nivel}-${i}`, dificultad: nivel }));
const POZO = [...tramo('facil', 8), ...tramo('media', 54), ...tramo('dificil', 26)];

function guardadoDePrueba(inicial: Record<string, string> = {}): Guardado & { datos: Map<string, string> } {
  const datos = new Map(Object.entries(inicial));
  return {
    datos,
    getItem: (c) => datos.get(c) ?? null,
    setItem: (c, v) => void datos.set(c, v),
  };
}

type Armar = (oidos: readonly string[], azar: () => number) => ConSlug[];

/**
 * Muchas partidas seguidas en el mismo aparato. De cada una suenan los primeros `suenan`
 * temas, que quedan anotados como en la isla.
 */
function simular(armar: Armar, suenan: number, partidas = 3000) {
  const azar = azarFijo(11);
  const memoria = abrirMemoria(guardadoDePrueba());
  const jugadas: ConSlug[][] = [];
  for (let n = 0; n < partidas; n++) {
    const ronda = armar(memoria.oidos(), azar).slice(0, suenan);
    for (const t of ronda) memoria.anotar(t.slug);
    jugadas.push(ronda);
  }
  let mismoPrimero = 0;
  let repetidosAnterior = 0;
  let repetidosTres = 0;
  const niveles: Record<string, number> = {};
  for (let n = 3; n < jugadas.length; n++) {
    const antes = new Set(jugadas[n - 1]!.map((t) => t.slug));
    const tres = new Set(jugadas.slice(n - 3, n).flat().map((t) => t.slug));
    mismoPrimero += jugadas[n]![0]!.slug === jugadas[n - 1]![0]!.slug ? 1 : 0;
    for (const t of jugadas[n]!) {
      repetidosAnterior += antes.has(t.slug) ? 1 : 0;
      repetidosTres += tres.has(t.slug) ? 1 : 0;
      niveles[t.dificultad] = (niveles[t.dificultad] ?? 0) + 1;
    }
  }
  const total = jugadas.length - 3;
  return {
    mismoPrimero: mismoPrimero / total,
    repetidosAnterior: repetidosAnterior / total,
    repetidosTres: repetidosTres / total,
    porPartida: Object.fromEntries(Object.entries(niveles).map(([k, v]) => [k, v / total])),
    distintos: new Set(jugadas.flat().map((t) => t.slug)).size,
  };
}

const redondo = (x: number) => Math.round(x * 100) / 100;

test('la vuelta de cuatro: se repite menos que sin memoria, y la dificultad es la misma', (t) => {
  const antes = simular((_, azar) => armarVuelta(POZO, azar), 4);
  const ahora = simular((oidos, azar) => armarVuelta(POZO, azar, oidos), 4);
  t.diagnostic(`antes ${JSON.stringify(antes, (_, v) => (typeof v === 'number' ? redondo(v) : v))}`);
  t.diagnostic(`ahora ${JSON.stringify(ahora, (_, v) => (typeof v === 'number' ? redondo(v) : v))}`);

  assert.equal(ahora.mismoPrimero, 0, 'dos vueltas seguidas no abren con el mismo tema');
  assert.equal(ahora.repetidosAnterior, 0, 'nada de la vuelta anterior vuelve en la siguiente');
  assert.ok(ahora.repetidosTres < antes.repetidosTres / 4);
  assert.equal(ahora.distintos, POZO.length, 'sigue sonando el pozo entero');
  assert.equal(ahora.porPartida.facil, 1);
  for (const nivel of ['media', 'dificil']) {
    assert.ok(Math.abs(ahora.porPartida[nivel]! - antes.porPartida[nivel]!) < 0.1, nivel);
  }
});

test('sin fin: las corridas ya no arrancan con los mismos temas', (t) => {
  // `antes` es la cola de `D-98`: el pozo escalonado, con todos los fáciles adelante.
  const antes = simular((_, azar) => escalonar(POZO, POZO.length, azar), 8);
  const ahora = simular((oidos, azar) => armarCola(POZO, azar, oidos), 8);
  t.diagnostic(`antes ${JSON.stringify(antes, (_, v) => (typeof v === 'number' ? redondo(v) : v))}`);
  t.diagnostic(`ahora ${JSON.stringify(ahora, (_, v) => (typeof v === 'number' ? redondo(v) : v))}`);

  assert.ok(antes.repetidosAnterior > 7.9, 'sin memoria, las ocho primeras eran siempre las mismas');
  assert.equal(ahora.repetidosAnterior, 0);
  assert.equal(ahora.mismoPrimero, 0);
  // Con ocho temas por corrida no se llega a los difíciles: suenan los 8 fáciles y los 54 medios.
  assert.equal(antes.distintos, 8);
  assert.equal(ahora.distintos, 62);
});

test('sin fin abre con dos fáciles y no se ablanda', () => {
  const cola = armarCola(POZO, azarFijo(5));
  assert.equal(cola.length, POZO.length);
  assert.equal(new Set(cola.map((x) => x.slug)).size, POZO.length);
  assert.ok(cola.slice(0, FACILES_AL_ABRIR).every((x) => x.dificultad === 'facil'));
  // Los difíciles siguen al final, y ningún tema sale con la dificultad cambiada.
  const primerDificil = cola.findIndex((x) => x.dificultad === 'dificil');
  assert.ok(cola.slice(primerDificil).every((x) => x.dificultad === 'dificil'));
  for (const x of cola) assert.equal(x, POZO.find((p) => p.slug === x.slug));
});

test('con un pozo chico se juega igual, partida tras partida', () => {
  for (const pozo of [tramo('media', 1), tramo('media', 3), [...tramo('facil', 1), ...tramo('dificil', 2)]]) {
    const vuelta = simular((oidos, azar) => armarVuelta(pozo, azar, oidos), 4, 50);
    const corrida = simular((oidos, azar) => armarCola(pozo, azar, oidos), 8, 50);
    assert.equal(vuelta.distintos, pozo.length);
    assert.equal(corrida.distintos, pozo.length);
    assert.equal(armarVuelta(pozo, azarFijo(), pozo.map((x) => x.slug)).length, pozo.length);
    assert.equal(armarCola(pozo, azarFijo(), pozo.map((x) => x.slug)).length, pozo.length);
  }
});

test('el orden dentro de la vuelta sigue sin bajar de dificultad', () => {
  const azar = azarFijo(9);
  const oidos = POZO.map((x) => x.slug);
  for (let n = 0; n < 200; n++) {
    const niveles = armarVuelta(POZO, azar, oidos).map((x) => ORDEN_DIFICULTAD[x.dificultad]!);
    assert.deepEqual(niveles, [...niveles].sort((a, b) => a - b));
  }
});

test('quedan atrás los más nuevos de cada nivel, la mitad como mucho', () => {
  const todos = POZO.map((x) => x.slug);
  const hace = recientes(POZO, todos);
  assert.equal(hace.size, 4 + 27 + 13);
  assert.ok(hace.has('facil-7') && !hace.has('facil-0'));
  assert.equal(recientes(POZO, ['no-existe']).size, 0);
});

test('la memoria guarda, sin repetidos y con tope', () => {
  const guardado = guardadoDePrueba();
  const memoria = abrirMemoria(guardado);
  for (const s of ['a', 'b', 'a']) memoria.anotar(s);
  assert.deepEqual(abrirMemoria(guardado).oidos(), ['b', 'a']);
  const larga = Array.from({ length: TOPE_OIDOS + 5 }, (_, i) => `t${i}`).reduce<string[]>(conOido, []);
  assert.equal(larga.length, TOPE_OIDOS);
});

test('sin dónde guardar, o con algo roto guardado, se juega igual', () => {
  const niega: Guardado = {
    getItem() {
      throw new Error('negado');
    },
    setItem() {
      throw new Error('lleno');
    },
  };
  for (const guardado of [null, niega, guardadoDePrueba({ [CLAVE_OIDOS]: '{roto' }), guardadoDePrueba({ [CLAVE_OIDOS]: '{"a":1}' })]) {
    const memoria = abrirMemoria(guardado);
    assert.deepEqual(memoria.oidos(), []);
    memoria.anotar('a');
    assert.deepEqual(memoria.oidos(), ['a']);
  }
});

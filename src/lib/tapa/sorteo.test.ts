/**
 * Que la segunda partida no sea la primera (`D-115`): las opciones, la memoria, la mezcla y la
 * barra. La simulación de repeticiones está al final.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { TITULOS_DE_DISCO, cargarBanco, type BancoCrudo, type Item } from './banco.ts';
import { MANERAS, TINTAS_BARRA } from './modos.ts';
import {
  ORDENES_DE_BARRA,
  menosVisto,
  opcionesDe,
  ordenarTintas,
  repartirManeras,
  sortearBarra,
  tapasRecientes,
} from './sorteo.ts';
import { armarRonda, cumpleBR01 } from '../quiz/ronda.ts';
import { abrirMemoria } from '../memoria.ts';

const BANCO = cargarBanco(JSON.parse(readFileSync('src/data/tapa.json', 'utf-8')) as BancoCrudo);

/** Azar repetible (mulberry32). */
function secuencia(semilla: number): () => number {
  let a = semilla;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('las opciones: la buena, tres distintas, y los distractores cambian de partida a partida', () => {
  const azar = secuencia(1);
  for (const item of BANCO) {
    const juegos = new Set<string>();
    for (let i = 0; i < 80; i++) {
      const opciones = opcionesDe(item, azar);
      assert.equal(new Set(opciones.map((o) => o.texto)).size, 4);
      assert.deepEqual(opciones.filter((o) => o.correcta).map((o) => o.texto), [item.imagen.disco]);
      juegos.add(opciones.map((o) => o.texto).sort().join('|'));
    }
    assert.ok(juegos.size >= 8, `${item.id}: solo ${juegos.size} juegos de opciones`);
  }
});

test('las opciones: en una tapa difícil los tres salen de los parecidos; en una fácil, de los nueve', () => {
  const azar = secuencia(2);
  for (const item of BANCO) {
    const salieron = new Set<string>();
    for (let i = 0; i < 200; i++) {
      const otras = opcionesDe(item, azar).filter((o) => !o.correcta).map((o) => o.texto);
      otras.forEach((t) => salieron.add(t));
      const cerca = otras.filter((t) => item.parecidos.includes(t)).length;
      if (item.dificultad === 'dificil') assert.equal(cerca, 3, item.id);
      if (item.dificultad === 'media') assert.ok(cerca >= 2, item.id);
    }
    if (item.dificultad === 'facil') assert.equal(salieron.size, TITULOS_DE_DISCO.length - 1, item.id);
  }
});

test('lo menos visto: primero lo que nunca salió, después lo más viejo', () => {
  const azar = secuencia(3);
  assert.equal(menosVisto([0, 1, 2], ['a/0', 'a/2'], (i) => `a/${i}`, azar), 1);
  assert.equal(menosVisto([0, 1, 2], ['a/2', 'a/0', 'a/1'], (i) => `a/${i}`, azar), 2);
});

test('las tapas recientes se cuentan por tapa, no por anotación', () => {
  const vistos = ['TP-001', 'TP-001/2', 'TP-002', 'TP-002@detalle', 'TP-003~ondas', 'TP-003=luz'];
  assert.deepEqual([...tapasRecientes(vistos, 2)], ['TP-003', 'TP-002']);
});

test('la mezcla: arranca fácil, están las cuatro y no van dos iguales seguidas', () => {
  const azar = secuencia(4);
  const ids = ['a', 'b', 'c', 'd', 'e', 'f'];
  const vistas = new Set<string>();
  for (let i = 0; i < 300; i++) {
    const m = repartirManeras(ids, [], azar);
    vistas.add(m.join());
    assert.ok(m[0] === 'imprenta' || m[0] === 'detalle', m.join());
    assert.equal(new Set(m).size, MANERAS.length, m.join());
    assert.ok(m.every((x, j) => x !== m[j - 1]), m.join());
  }
  assert.ok(vistas.size > 20, `solo ${vistas.size} órdenes`);
});

test('la mezcla: la misma tapa no llega dos veces seguidas de la misma manera', () => {
  const azar = secuencia(5);
  const ids = ['a', 'b', 'c', 'd', 'e', 'f'];
  let vistos: string[] = [];
  let antes: readonly string[] = [];
  let repetidas = 0;
  for (let i = 0; i < 200; i++) {
    const m = repartirManeras(ids, vistos, azar);
    repetidas += m.filter((x, j) => x === antes[j]).length;
    antes = m;
    vistos = ids.map((id, j) => `${id}@${m[j]}`);
  }
  assert.equal(repetidas, 0);
});

test('la barra: cambia el orden de la vez anterior y la cantidad se mueve de a una', () => {
  const azar = secuencia(6);
  const vistos: string[] = [];
  const cantidades = new Set<number>();
  let antes = '';
  for (let i = 0; i < 40; i++) {
    const b = sortearBarra('x', 'dificil', vistos, azar);
    assert.notEqual(b.orden, antes);
    antes = b.orden;
    vistos.splice(0, vistos.length, ...vistos.filter((v) => v !== `x=${b.orden}`), `x=${b.orden}`);
    cantidades.add(b.tintas);
  }
  const base = TINTAS_BARRA.dificil;
  assert.deepEqual([...cantidades].sort(), [base - 1, base, base + 1]);
});

test('la barra: cambiar el orden no cambia las proporciones', () => {
  const tintas = [
    { r: 10, g: 10, b: 10, parte: 0.5 },
    { r: 240, g: 240, b: 240, parte: 0.2 },
    { r: 200, g: 20, b: 20, parte: 0.3 },
  ];
  for (const orden of ORDENES_DE_BARRA) {
    assert.deepEqual(ordenarTintas(tintas, orden, secuencia(7)).map((t) => t.parte).sort(), [0.2, 0.3, 0.5]);
  }
  assert.deepEqual(ordenarTintas(tintas, 'menor', secuencia(7)).map((t) => t.parte), [0.2, 0.3, 0.5]);
  assert.deepEqual(ordenarTintas(tintas, 'luz', secuencia(7)).map((t) => t.r), [240, 200, 10]);
});

/* ---- La simulación: cuántas tapa-recorte se repiten de una partida a la siguiente ---- */

type Jugada = { readonly id: string; readonly recorte: number };

/** Una partida entera por recortes, como la arma la isla. */
function partidaCon(memoria: ReturnType<typeof abrirMemoria>, azar: () => number): Jugada[] {
  const recientes = tapasRecientes(memoria.vistos(), 6);
  const conOpciones = BANCO.map((i) => ({ ...i, opciones: opcionesDe(i, azar) }));
  const ronda = armarRonda(conOpciones, 6, azar, { despues: (i) => (recientes.has(i.id) ? 1 : 0) });
  assert.ok(cumpleBR01(ronda));
  return ronda.map((item: Item) => {
    memoria.anotar(item.id);
    const recorte = menosVisto(
      item.imagen.encuadres.map((_, i) => i),
      memoria.vistos(),
      (i) => `${item.id}/${i}`,
      azar,
    );
    memoria.anotar(`${item.id}/${recorte}`);
    return { id: item.id, recorte };
  });
}

/** Como era: seis de diez al azar y un solo recorte por tapa. */
function partidaDeAntes(azar: () => number): Jugada[] {
  const conOpciones = BANCO.map((i) => ({ ...i, opciones: opcionesDe(i, azar) }));
  return armarRonda(conOpciones, 6, azar).map((i) => ({ id: i.id, recorte: 0 }));
}

test('D-115: simulación de repeticiones entre una partida y la siguiente', () => {
  const PARTIDAS = 2000;
  const azar = secuencia(8);
  const memoria = abrirMemoria('tapa', null);
  const medir = (jugar: () => Jugada[]) => {
    let antes = jugar();
    let repetidas = 0;
    let nuevas = Infinity;
    for (let i = 0; i < PARTIDAS; i++) {
      const esta = jugar();
      repetidas += esta.filter((j) => antes.some((a) => a.id === j.id && a.recorte === j.recorte)).length;
      nuevas = Math.min(nuevas, esta.filter((j) => !antes.some((a) => a.id === j.id)).length);
      antes = esta;
    }
    return { repetidas: repetidas / PARTIDAS, nuevas };
  };

  const antes = medir(() => partidaDeAntes(azar));
  const ahora = medir(() => partidaCon(memoria, azar));
  console.log(
    `  tapa-recorte repetidas de una partida a la siguiente, de 6: antes ${antes.repetidas.toFixed(2)}, ahora ${ahora.repetidas.toFixed(2)}`,
  );
  assert.ok(antes.repetidas > 3, `antes: ${antes.repetidas}`);
  assert.equal(ahora.repetidas, 0, 'se repitió una tapa con el mismo recorte');
  assert.equal(ahora.nuevas, 4, 'las cuatro que no salieron tienen que entrar en la siguiente');
});

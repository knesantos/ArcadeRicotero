import { test } from 'node:test';
import assert from 'node:assert/strict';

import { abrirMemoria, claveVistos, despuesDe, enEspera, recientes, TOPE_VISTOS, type Guardado } from './memoria.ts';
import { armarRonda, cumpleBR01 } from './quiz/ronda.ts';
import type { Dificultad } from './quiz/banco.ts';

function azarFijo(semilla = 7): () => number {
  let s = semilla;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function deMentira(inicial: Record<string, string> = {}): Guardado & { datos: Map<string, string> } {
  const datos = new Map(Object.entries(inicial));
  return { datos, getItem: (c) => datos.get(c) ?? null, setItem: (c, v) => void datos.set(c, v) };
}

const tramo = (dificultad: Dificultad, cuantos: number, grupos = cuantos) =>
  Array.from({ length: cuantos }, (_, i) => ({
    id: `${dificultad}-${i}`,
    dificultad,
    tema: `tema-${dificultad}-${i % grupos}`,
    opciones: [
      { texto: 'si', correcta: true },
      { texto: 'no', correcta: false },
    ],
  }));

test('la memoria se guarda por juego y sobrevive a la página', () => {
  const g = deMentira();
  const m = abrirMemoria('quiz', g);
  m.anotar('a');
  m.anotar('b');
  m.anotar('a');
  assert.deepEqual(abrirMemoria('quiz', g).vistos(), ['b', 'a']);
  assert.deepEqual(abrirMemoria('letra', g).vistos(), []);
});

test('algo roto guardado, o sin dónde guardar, no rompe la partida', () => {
  assert.deepEqual(abrirMemoria('quiz', deMentira({ [claveVistos('quiz')]: '{no' })).vistos(), []);
  const niega: Guardado = {
    getItem: () => { throw new Error('negado'); },
    setItem: () => { throw new Error('negado'); },
  };
  for (const g of [null, niega]) {
    const m = abrirMemoria('quiz', g);
    m.anotar('a');
    assert.deepEqual(m.vistos(), ['a']);
  }
});

test('la lista tiene tope y se cae lo más viejo', () => {
  const m = abrirMemoria('quiz', null);
  for (let i = 0; i <= TOPE_VISTOS; i++) m.anotar(String(i));
  assert.equal(m.vistos().length, TOPE_VISTOS);
  assert.equal(m.vistos()[0], '1');
});

test('lo reciente es la mitad más nueva de cada nivel, y lo que ya no está en el banco no cuenta', () => {
  const banco = [...tramo('facil', 4), ...tramo('media', 5)];
  const vistos = ['facil-0', 'facil-1', 'facil-2', 'retirado', 'media-0'];
  const r = recientes(banco, vistos, (i) => i.id, (i) => i.dificultad);
  assert.deepEqual([...r].sort(), ['facil-1', 'facil-2', 'media-0']);
});

test('primero lo que nunca salió, después lo viejo y al final lo reciente', () => {
  const banco = tramo('facil', 5);
  const turno = despuesDe(banco, ['facil-0', 'facil-1', 'facil-2']);
  assert.deepEqual(banco.map(turno), [1, 2, 2, 0, 0]);
});

test('sacando de a uno sale el banco entero antes de que vuelva algo', () => {
  const banco = ['a', 'b', 'c', 'd'];
  assert.deepEqual([...enEspera(banco, ['a', 'b', 'c'], (x) => x)], ['a', 'b', 'c']);
  assert.deepEqual([...enEspera(banco, ['a', 'b', 'c', 'd'], (x) => x)].sort(), ['c', 'd']);
});

for (const conGrupo of [false, true]) {
  test(`dos rondas seguidas no comparten nada si el banco alcanza${conGrupo ? ', con grupo' : ''}`, () => {
    const banco = [...tramo('facil', 12, 6), ...tramo('media', 12, 6), ...tramo('dificil', 12, 6)];
    const azar = azarFijo();
    const m = abrirMemoria('x', null);
    let antes = new Set<string>();
    for (let n = 0; n < 300; n++) {
      const ronda = armarRonda(banco, 8, azar, {
        despues: despuesDe(banco, m.vistos()),
        ...(conGrupo ? { grupo: (i) => i.tema } : {}),
      });
      assert.ok(cumpleBR01(ronda));
      if (conGrupo) assert.equal(new Set(ronda.map((i) => i.tema)).size, 8);
      for (const i of ronda) assert.ok(!antes.has(i.id), `${i.id} se repitió en la ronda ${n}`);
      antes = new Set(ronda.map((i) => i.id));
      for (const i of ronda) m.anotar(i.id);
    }
  });
}

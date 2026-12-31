/** La tirada del quiz (`D-112`): tamaños, categorías parejas y cuánto se repite. */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { cargarBanco, type BancoCrudo, type Item } from './banco.ts';
import { sortearTirada, TIRADA } from './tirada.ts';
import { actual, comenzar, responder } from './vidas.ts';
import { cumpleBR01 } from './ronda.ts';
import { abrirMemoria, despuesDe } from '../memoria.ts';

const BANCO = cargarBanco(JSON.parse(readFileSync('src/data/quiz.json', 'utf-8')) as BancoCrudo);
const LARGO = TIRADA.facil + TIRADA.media + TIRADA.dificil;

function azarCon(semilla: number): () => number {
  let s = semilla;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

/** Juega `partidas` seguidas en un aparato y devuelve lo que se vio en cada una. */
function jugarSeguidas(partidas: number, ver: number, semilla: number, conMemoria = true): string[][] {
  const azar = azarCon(semilla);
  const memoria = abrirMemoria('quiz', null);
  return Array.from({ length: partidas }, () => {
    let p = comenzar(BANCO, azar, conMemoria ? despuesDe(BANCO, memoria.vistos()) : undefined);
    const vistas: string[] = [];
    for (let item = actual(p); item && vistas.length < ver; item = actual(p)) {
      memoria.anotar(item.id);
      vistas.push(item.id);
      p = responder(p, item.opciones.find((o) => o.correcta)!.texto);
    }
    return vistas;
  });
}

/** Cuántas de cada partida ya estaban en la anterior, en promedio. */
function repetidas(ver: number, conMemoria: boolean): number {
  let suma = 0;
  let pares = 0;
  for (let s = 1; s <= 40; s++) {
    const juegos = jugarSeguidas(6, ver, s, conMemoria);
    for (let i = 1; i < juegos.length; i++) {
      const antes = new Set(juegos[i - 1]);
      suma += juegos[i]!.filter((id) => antes.has(id)).length;
      pares++;
    }
  }
  return suma / pares;
}

test('la tirada trae el tamaño de cada escalón, con las categorías parejas y sin repetir', () => {
  for (let s = 1; s <= 100; s++) {
    const tirada = sortearTirada(BANCO, azarCon(s));
    assert.equal(new Set(tirada.map((i) => i.id)).size, LARGO);
    for (const [nivel, cuantas] of Object.entries(TIRADA)) {
      const delNivel = tirada.filter((i) => i.dificultad === nivel);
      assert.equal(delNivel.length, cuantas, nivel);
      for (const c of ['historia', 'discos', 'letras', 'mitologia']) {
        assert.equal(delNivel.filter((i) => i.categoria === c).length, cuantas / 4, `${nivel}, ${c}`);
      }
    }
    assert.ok(cumpleBR01(comenzar(BANCO, azarCon(s)).orden));
  }
});

test('si una categoría se queda sin preguntas, las otras completan el escalón', () => {
  const flaco = BANCO.filter((i) => i.categoria !== 'letras' || i.dificultad !== 'facil');
  assert.equal(sortearTirada(flaco, azarCon(3)).length, LARGO);
});

test('D-112: de una partida a la siguiente casi no se repiten preguntas', (t) => {
  // Hasta D-112 la partida era el banco entero: de 10 vistas se repetían 8, y jugada completa,
  // todas. Cortando a mitad de un escalón puede volver alguna suelta: «hace poco» se mira por
  // nivel y la tirada reparte por categoría, así que cada tanto una categoría se queda corta.
  for (const ver of [10, 20, LARGO]) {
    const con = repetidas(ver, true);
    t.diagnostic(
      `viendo ${ver}: sin memoria ${repetidas(ver, false).toFixed(1)}, con memoria ${con.toFixed(2)}`,
    );
    assert.ok(con < 0.05, `viendo ${ver} se repiten ${con} por partida`);
  }
});

test('en tres partidas completas se ven más de cien preguntas distintas', () => {
  for (let s = 1; s <= 40; s++) {
    assert.ok(new Set(jugarSeguidas(3, LARGO, s).flat()).size > 100, `semilla ${s}`);
  }
});

test('en cuatro partidas completas sale el banco entero, menos lo que no entra', () => {
  for (let s = 1; s <= 20; s++) assert.ok(new Set(jugarSeguidas(4, LARGO, s).flat()).size >= BANCO.length - 4, `semilla ${s}`);
});

test('ninguna pregunta queda afuera para siempre', () => {
  const vistas = new Set(jugarSeguidas(5, LARGO, 5).flat());
  const faltan = BANCO.filter((i: Item) => !vistas.has(i.id)).map((i) => i.id);
  assert.deepEqual(faltan, []);
});

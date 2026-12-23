/**
 * Cuánto se repite "Completá la letra" de una ronda a la siguiente (`D-113`).
 *
 * Antes: 69 versos y sin memoria, así que cada ronda sorteaba de nuevo sobre lo mismo. Ahora
 * el banco es más grande y el teléfono deja atrás lo que ya salió. La medida es la de la
 * isla: rondas de 8, un verso por tema, anotando cada verso al mostrarlo.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cargarBanco, type BancoCrudo, type Item } from './banco.ts';
import { llaveDeVisto } from './visto.ts';
import { abrirMemoria, recientes, type Guardado } from '../memoria.ts';
import { armarRonda, type Jugable } from '../quiz/ronda.ts';

type Verso = Item & Jugable;
const BANCO = cargarBanco(JSON.parse(readFileSync('src/data/letra.json', 'utf-8')) as BancoCrudo) as readonly Verso[];

function azarSemilla(semilla: number): () => number {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Juega `rondas` seguidas en un teléfono y devuelve qué se vio en cada una. */
function sesion(semilla: number, rondas: number, conMemoria: boolean): string[][] {
  const cajon = new Map<string, string>();
  const guardado: Guardado = { getItem: (k) => cajon.get(k) ?? null, setItem: (k, v) => void cajon.set(k, v) };
  const azar = azarSemilla(semilla);
  return Array.from({ length: rondas }, () => {
    const memoria = abrirMemoria('letra', conMemoria ? guardado : null);
    const hace = recientes(BANCO, memoria.vistos(), llaveDeVisto, (i) => i.dificultad);
    const ronda = armarRonda(BANCO, 8, azar, {
      grupo: (i) => i.tema.slug,
      despues: (i) => (hace.has(llaveDeVisto(i)) ? 1 : 0),
    });
    return ronda.map((i) => {
      const k = llaveDeVisto(i);
      memoria.anotar(k);
      return k;
    });
  });
}

/** Versos repetidos, en promedio, entre una ronda y la anterior; y entre las diez primeras. */
function medir(conMemoria: boolean): { seguidas: number; enDiez: number } {
  let repetidos = 0;
  let enDiez = 0;
  const SESIONES = 200;
  for (let s = 0; s < SESIONES; s++) {
    const rondas = sesion(s, 10, conMemoria);
    for (let r = 1; r < rondas.length; r++) repetidos += rondas[r]!.filter((k) => rondas[r - 1]!.includes(k)).length;
    enDiez += 80 - new Set(rondas.flat()).size;
  }
  return { seguidas: repetidos / (SESIONES * 9), enDiez: enDiez / SESIONES };
}

test('D-113: con memoria no vuelve un verso de la ronda anterior, ni casi en diez rondas', () => {
  const sin = medir(false);
  const con = medir(true);
  console.log(`letra (${BANCO.length} versos) sin memoria: ${JSON.stringify(sin)} · con memoria: ${JSON.stringify(con)}`);
  assert.equal(con.seguidas, 0);
  assert.ok(con.enDiez < 2, `en diez rondas se repiten ${con.enDiez} versos`);
  assert.ok(sin.enDiez > con.enDiez);
});

test('D-113: la isla anota el verso al mostrarlo y sortea con la memoria', () => {
  const isla = readFileSync('src/scripts/partida-letra.ts', 'utf-8');
  assert.match(isla, /abrirMemoria\('letra'/);
  assert.match(isla, /memoria\.anotar\(llaveDeVisto\(item\)\)/);
  assert.match(isla, /despues: \(item\) => \(hace\.has\(llaveDeVisto\(item\)\)/);
});

/**
 * Los tramos de "Sacalo por la letra" y cuánto se repite de una ronda a la siguiente (`D-114`).
 *
 * Antes: un tramo por tema y sin memoria, así que un tema que volvía mostraba los mismos ocho
 * versos. Ahora el teléfono deja atrás los temas recientes y, cuando uno vuelve, sale otro
 * tramo.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { armarRonda, elegirTramo, llaveDeTramo, LARGO_RONDA } from './ronda.ts';
import { versoDelataTitulo } from './filtro.ts';
import { abrirMemoria, recientes, type Guardado } from '../memoria.ts';

interface Item {
  readonly slug: string;
  readonly titulo: string;
  readonly dificultad: string;
  readonly tramos: readonly { readonly desde: number; readonly versos: readonly string[] }[];
}
const BANCO = (JSON.parse(readFileSync('src/data/por-la-letra.json', 'utf-8')) as { items: Item[] }).items;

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

test('D-114: ningún tramo delata el título, y los de un tema abren con versos distintos', () => {
  for (const item of BANCO) {
    for (const tramo of item.tramos) {
      for (const verso of tramo.versos) assert.ok(!versoDelataTitulo(verso, item.titulo), `${item.slug}: «${verso}»`);
    }
    const aperturas = item.tramos.map((t) => t.versos[0]);
    assert.equal(new Set(aperturas).size, aperturas.length, `${item.slug}: dos tramos abren igual`);
    for (const [k, t] of item.tramos.entries()) {
      for (const otro of item.tramos.slice(k + 1)) assert.ok(Math.abs(t.desde - otro.desde) >= 4, item.slug);
    }
  }
});

test('D-114: el tramo no vuelve hasta que salieron todos los del tema', () => {
  const tramos = [{ desde: 1 }, { desde: 9 }, { desde: 17 }];
  const azar = azarSemilla(114);
  const vistos: string[] = [];
  const salidos: number[] = [];
  for (let i = 0; i < 9; i++) {
    const t = elegirTramo('tema', tramos, vistos, azar);
    salidos.push(t.desde);
    const k = llaveDeTramo('tema', t);
    if (vistos.includes(k)) vistos.splice(vistos.indexOf(k), 1);
    vistos.push(k);
  }
  for (let i = 0; i < 9; i += 3) assert.equal(new Set(salidos.slice(i, i + 3)).size, 3, salidos.join(' '));
});

interface Medida {
  /** Temas que ya estaban en la ronda anterior, en promedio por ronda. */
  temas: number;
  /** Apariciones que muestran letra ya vista, en veinte rondas. */
  letraRepetida: number;
}

/** `antes`: un tramo por tema y sin memoria, que es lo que había. */
function medir(antes: boolean): Medida {
  let temas = 0;
  let letra = 0;
  const SESIONES = 200;
  const RONDAS = 20;
  for (let s = 0; s < SESIONES; s++) {
    const azar = azarSemilla(s);
    const cajon = new Map<string, string>();
    const guardado: Guardado = { getItem: (k) => cajon.get(k) ?? null, setItem: (k, v) => void cajon.set(k, v) };
    const yaLeida = new Set<string>();
    let anterior: string[] = [];
    for (let r = 0; r < RONDAS; r++) {
      const memoria = abrirMemoria('por-la-letra', antes ? null : guardado);
      const hace = recientes(BANCO, memoria.vistos(), (t) => t.slug, (t) => t.dificultad);
      const ronda = armarRonda(BANCO, azar, (t) => (hace.has((t as Item).slug) ? 1 : 0));
      temas += ronda.filter((i) => anterior.includes(i.slug)).length;
      anterior = ronda.map((i) => i.slug);
      for (const item of ronda) {
        const tramo = antes ? item.tramos[0]! : elegirTramo(item.slug, item.tramos, memoria.vistos(), azar);
        const k = llaveDeTramo(item.slug, tramo);
        if (yaLeida.has(k)) letra++;
        yaLeida.add(k);
        memoria.anotar(item.slug);
        memoria.anotar(k);
      }
    }
  }
  return { temas: temas / (SESIONES * (RONDAS - 1)), letraRepetida: letra / SESIONES };
}

test('D-114: con memoria no repite tema de una ronda a la otra, y repite mucho menos letra', () => {
  const antes = medir(true);
  const ahora = medir(false);
  console.log(`por-la-letra, ${LARGO_RONDA} por ronda · antes: ${JSON.stringify(antes)} · ahora: ${JSON.stringify(ahora)}`);
  assert.equal(ahora.temas, 0);
  assert.ok(ahora.letraRepetida < antes.letraRepetida / 3, `${ahora.letraRepetida} contra ${antes.letraRepetida}`);
});

test('D-114: la isla deja atrás lo reciente y anota tema y tramo al mostrarlos', () => {
  const isla = readFileSync('src/scripts/partida-por-la-letra.ts', 'utf-8');
  assert.match(isla, /abrirMemoria\('por-la-letra'/);
  assert.match(isla, /armarRonda\(banco, Math\.random,/);
  assert.match(isla, /memoria\.anotar\(item\.slug\)/);
  assert.match(isla, /memoria\.anotar\(llaveDeTramo\(item\.slug, tocado\)\)/);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { IDS, INICIO_MAX, alReves, anotarModo, armarRondas, esModo, esVeloz, modosJugados, ordenPicado, picar, recomendados } from './cuentas.ts';
import { MODOS_COPY } from './copy.ts';

const pozo = Array.from({ length: 30 }, (_, i) => ({ slug: `t${i}`, dificultad: i < 6 ? 'facil' : i < 20 ? 'media' : 'dificil' }));

test('«Dos a la vez» arma cuatro pares sin repetir ningún tema', () => {
  for (let k = 0; k < 50; k++) {
    const r = armarRondas(pozo, 2);
    assert.deepEqual(r.map((x) => x.length), [2, 2, 2, 2]);
    assert.equal(new Set(r.flat().map((t) => t.slug)).size, 8);
  }
  assert.deepEqual(armarRondas(pozo, 1).map((x) => x.length), [1, 1, 1, 1]);
});

test('picado: ningún pedazo queda en su lugar ni pegado al que le seguía, y entera es la cinta', () => {
  for (const n of [2, 4, 8, 16, 32]) {
    const o = ordenPicado(n);
    assert.equal(new Set(o).size, n);
    o.forEach((v, i) => {
      assert.notEqual(v, i);
      if (i > 0) assert.notEqual(v, o[i - 1]! + 1);
    });
  }
  const x = Float32Array.from({ length: 1000 }, (_, i) => i / 1000);
  const entera = picar(x, [0], 1, 1000);
  assert.deepEqual([...entera.slice(1, 998)], [...x.slice(1, 998)]);
  assert.ok(Math.abs(picar(x, [1, 0], 1, 1000)[250]! - x[750]!) < 1e-6);
  assert.equal(alReves(x)[0], x[999]);
});

test('se recomienda al que sacó los cuatro en menos de 45 segundos, y a nadie más', () => {
  assert.equal(esVeloz([1, 2, 1, 1], 44_999), true);
  assert.equal(esVeloz([1, 2, 1, 1], 45_000), false);
  assert.equal(esVeloz([1, 0, 1, 1], 20_000), false, 'pasar rápido no es ser rápido');
  assert.equal(esVeloz([], 0), false);
});

test('primero los modos que no jugó, y lo guardado roto no rompe nada', () => {
  const caja = new Map<string, string>();
  const g = { getItem: (k: string) => caja.get(k) ?? null, setItem: (k: string, v: string) => void caja.set(k, v) };
  assert.deepEqual(recomendados(modosJugados(g)), ['reves', 'dos', 'picado']);
  anotarModo(g, 'reves');
  anotarModo(g, 'picado');
  assert.deepEqual(recomendados(modosJugados(g)), ['dos', 'pistas', 'mesa']);
  for (const id of ['dos', 'pistas', 'mesa', 'reves'] as const) anotarModo(g, id);
  assert.deepEqual(recomendados(modosJugados(g)), ['picado', 'dos', 'pistas']);
  g.setItem('arcade.tema.modos', '{roto');
  assert.deepEqual(modosJugados(g), []);
  assert.deepEqual(modosJugados(null), []);
});

test('los modos y sus textos son los mismos', () => {
  assert.deepEqual(Object.keys(MODOS_COPY), [...IDS]);
  assert.equal(esModo('reves') && !esModo('otro') && !esModo(null), true);
});

test('las pistas separadas están las cuatro, son de temas que se juegan y no sobra ninguna', () => {
  const { temas } = JSON.parse(readFileSync('src/data/pistas-tema.json', 'utf-8')) as { temas: string[] };
  const { fragmentos } = JSON.parse(readFileSync('src/data/adivinar-tema.json', 'utf-8')) as {
    fragmentos: { slug: string; sorteo?: boolean; inicioSeg: number }[];
  };
  assert.ok(temas.length >= 4, 'no alcanza para una vuelta');
  for (const s of temas) {
    const f = fragmentos.find((x) => x.slug === s);
    assert.ok(f?.sorteo && f.inicioSeg <= INICIO_MAX, `${s} no se juega`);
    for (const p of ['bat', 'bajo', 'guit', 'voz']) assert.ok(existsSync(`public/audio/pistas/${s}.${p}.mp3`), `${s}.${p}`);
  }
  assert.equal(readdirSync('public/audio/pistas').length, temas.length * 4);
});

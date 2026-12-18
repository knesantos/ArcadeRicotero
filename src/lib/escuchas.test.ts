/**
 * La combinación de `D-98`: el conteo en vivo y las escuchas de Spotify, por puesto.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { combinarConteos, type EscuchasCitadas } from './escuchas.ts';
import { repartirEnTercios, type ConteoCitado } from './en-vivo.ts';

const conteo = (pares: [string, number][]): ConteoCitado => ({
  pagina: 'https://www.setlist.fm/stats/x.html',
  consultado: '2026-09-24',
  completo: false,
  temas: pares.map(([slug, veces]) => ({ titulo: slug, slug, veces })),
});
const escuchas = (pares: [string, number][]): EscuchasCitadas => ({
  pagina: 'https://kworb.net/spotify/artist/x_songs.html',
  consultado: '2026-12-18',
  temas: pares.map(([slug, reproducciones]) => ({ slug, reproducciones })),
});
const puntaje = (c: ConteoCitado | null, slug: string) => c?.temas.find((l) => l.slug === slug)?.veces;

test('las dos fuentes pesan igual: primero en una y último en la otra empata con el del medio en las dos', () => {
  const pozo = new Set(['a', 'b', 'c']);
  const c = combinarConteos(pozo, conteo([['a', 30], ['b', 20], ['c', 10]]), escuchas([['c', 900], ['b', 500], ['a', 100]]));
  assert.equal(puntaje(c, 'a'), puntaje(c, 'b'));
  assert.equal(puntaje(c, 'b'), puntaje(c, 'c'));
});

test('arriba en las dos queda arriba; los números crudos no se suman', () => {
  const pozo = new Set(['a', 'b']);
  // b tiene muchísimas más reproducciones que veces en vivo tiene a: no importa, importa el puesto.
  const c = combinarConteos(pozo, conteo([['a', 100], ['b', 1]]), escuchas([['a', 2], ['b', 1]]))!;
  assert.deepEqual(c.temas.map((l) => l.slug), ['a', 'b']);
  assert.equal(c.completo, true);
});

test('lo que una fuente no lista toma ahí el peor puesto; lo que no lista ninguna queda sin línea', () => {
  const pozo = new Set(['a', 'b', 'c']);
  const c = combinarConteos(pozo, conteo([['a', 5], ['b', 3]]), escuchas([['a', 9], ['b', 9], ['c', 1]]))!;
  assert.ok(puntaje(c, 'a')! > puntaje(c, 'b')!);
  assert.ok(puntaje(c, 'b')! > puntaje(c, 'c')!);
  const sinNada = combinarConteos(new Set(['a', 'z']), conteo([['a', 5]]), escuchas([['a', 5]]))!;
  assert.equal(puntaje(sinNada, 'z'), undefined);
  assert.equal(repartirEnTercios(new Set(['a', 'z']), sinNada).porSlug.get('z'), 'dificil');
});

test('con una sola fuente se usa esa, y sin ninguna no hay conteo', () => {
  const pozo = new Set(['a', 'b']);
  const solo = combinarConteos(pozo, null, escuchas([['b', 9], ['a', 1]]))!;
  assert.deepEqual(solo.temas.map((l) => l.slug), ['b', 'a']);
  assert.equal(combinarConteos(pozo, null, null), null);
});

test('spotify.json cubre los temas del banco salvo los declarados sin número, y no repite slugs', () => {
  const archivo = JSON.parse(readFileSync('src/data/spotify.json', 'utf-8')) as {
    escuchas: EscuchasCitadas & { sinNumero: { slug: string }[] };
  };
  const banco = (JSON.parse(readFileSync('src/data/popularidad.json', 'utf-8')) as { temas: { slug: string }[] }).temas;
  const con = archivo.escuchas.temas.map((t) => t.slug);
  assert.equal(new Set(con).size, con.length, 'un slug repetido');
  const cubiertos = new Set([...con, ...archivo.escuchas.sinNumero.map((s) => s.slug)]);
  assert.deepEqual(banco.map((t) => t.slug).filter((s) => !cubiertos.has(s)), []);
  assert.deepEqual(con.filter((s) => !banco.some((t) => t.slug === s)), []);
  const n = archivo.escuchas.temas.map((t) => t.reproducciones);
  assert.ok(n.every((x, i) => i === 0 || n[i - 1]! >= x), 'no está de mayor a menor, como la página');
});

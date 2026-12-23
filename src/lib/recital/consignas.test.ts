import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { leerDuraciones, slugDeTitulo } from '../letra/temas.ts';
import { FICHAS } from '../cancionero/banco.ts';
import { masFiguran, nombraLugar, temasConClase, vecesPorSlug } from '../ponelos/datos.ts';
import { recientes } from '../memoria.ts';
import { armarLinkRecital, leerRecital } from '../desafio.ts';
import { sePuedeCerrar, sortearSinRepetir, claveTema, VACIO, type Armado } from './armado.ts';
import {
  CONSIGNAS,
  claveConsigna,
  consignaPorId,
  nocheDe,
  sortearConsigna,
  type TemaConDatos,
} from './consignas.ts';
import { CONSIGNAS_TEXTOS } from './copy.ts';

const json = (nombre: string) => JSON.parse(readFileSync(new URL(`../../data/${nombre}`, import.meta.url), 'utf8'));
const veces = vecesPorSlug(json('setlistfm.json').conteo.temas);
const bestias = json('bestiario.json').bestias;
const bicho = temasConClase(bestias, 'bestia');
const personaje = temasConClase(bestias, 'personaje');
const anios = new Map(FICHAS.map((f) => [f.slug, f.anio]));
const base = leerDuraciones().map((t) => {
  const slug = slugDeTitulo(t.titulo);
  return {
    slug,
    titulo: t.titulo,
    disco: t.disco as string,
    pista: t.pista,
    segundos: t.segundos,
    anio: anios.get(t.disco)!,
    veces: veces.get(slug) ?? 0,
    bicho: bicho.has(slug),
    personaje: personaje.has(slug),
    lugar: nombraLugar(t.titulo),
  };
});
const clasicos = masFiguran(base);
const CAT: readonly TemaConDatos[] = base.map((t) => ({ ...t, clasico: clasicos.has(t.slug) }));

function azarFijo(semilla = 1): () => number {
  let n = semilla;
  return () => ((n = (n * 1103515245 + 12345) % 2147483648) / 2147483648);
}

test('D-118: entre 25 y 40 consignas, cada una con su texto corto', () => {
  assert.ok(CONSIGNAS.length >= 25 && CONSIGNAS.length <= 40, String(CONSIGNAS.length));
  assert.equal(new Set(CONSIGNAS.map((c) => c.id)).size, CONSIGNAS.length);
  assert.deepEqual(Object.keys(CONSIGNAS_TEXTOS).sort(), CONSIGNAS.map((c) => c.id).sort());
  for (const t of Object.values(CONSIGNAS_TEXTOS)) assert.ok(t.split(' ').length <= 8, t);
});

/*
 * Cada consigna verificable se tiene que poder cumplir y también no cumplir, con listas que la
 * pantalla deja cerrar. Se busca entre muchas listas al azar, sesgadas para llegar a las
 * difíciles (un solo disco, orden por año, etc.).
 */
test('D-118: cada consigna que se verifica sola se puede cumplir y se puede no cumplir', () => {
  const rnd = azarFijo(11);
  const todos = CAT.map((_, i) => i);
  const elegir = <T>(xs: readonly T[]): T => xs[Math.floor(rnd() * xs.length)]!;
  const mezcla = (xs: readonly number[]): number[] => {
    const a = [...xs];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j]!, a[i]!];
    }
    return a;
  };
  const jijiji = CAT.findIndex((t) => t.slug === 'jijiji');
  const pozos: ReadonlyArray<() => number[]> = [
    () => mezcla(todos),
    () => mezcla(todos.filter((i) => CAT[i]!.disco === elegir(CAT).disco)),
    () => mezcla(todos.filter((i) => CAT[i]!.veces <= 3)),
    () => mezcla(todos.filter((i) => CAT[i]!.anio < 1990)),
    () => mezcla(todos.filter((i) => CAT[i]!.anio >= 1990)),
    () => mezcla(todos.filter((i) => CAT[i]!.bicho || CAT[i]!.lugar || CAT[i]!.personaje)),
    () => mezcla(todos.filter((i) => (CAT[i]!.segundos ?? 999) < 240)),
    () => mezcla(todos.filter((i) => CAT[i]!.clasico)),
    () => [...new Set(mezcla(todos).slice(0, 8))].sort((a, b) => CAT[a]!.anio - CAT[b]!.anio),
    () => [...new Set(mezcla(todos).slice(0, 8))].sort((a, b) => CAT[b]!.anio - CAT[a]!.anio),
    () => [...mezcla(todos).filter((i) => i !== jijiji).slice(0, 7), jijiji],
  ];
  const armados: Armado[] = [];
  for (let k = 0; k < 6000; k++) {
    const pozo = pozos[k % pozos.length]!();
    const n = k % 7 === 0 ? 28 : k % 5 === 0 ? 5 : 5 + Math.floor(rnd() * 20);
    const temas = pozo.slice(0, n);
    const bises = Math.min(Math.floor(rnd() * 5), Math.max(0, temas.length - 5));
    const enLista = Math.min(24, temas.length - bises);
    armados.push({ lista: temas.slice(0, enLista), bises: temas.slice(enLista, enLista + 4) });
  }
  const cerrables = armados.filter(sePuedeCerrar);
  for (const c of CONSIGNAS) {
    if (!c.cumple) continue;
    assert.ok(cerrables.some((a) => c.cumple!(nocheDe(a, CAT))), `${c.id} no se cumple nunca`);
    assert.ok(cerrables.some((a) => !c.cumple!(nocheDe(a, CAT))), `${c.id} se cumple siempre`);
  }
});

test('D-118: las que salen del conteo de setlist.fm citan la fuente', () => {
  for (const c of CONSIGNAS.filter((x) => /figura/.test(CONSIGNAS_TEXTOS[x.id]))) assert.equal(c.conFuente, true, c.id);
});

test('D-118: veinte listas nuevas seguidas, veinte consignas distintas', () => {
  const rnd = azarFijo(5);
  const vistos: string[] = [];
  const salidas: string[] = [];
  let puesta: string | null = null;
  const n = Math.floor(CONSIGNAS.length / 2);
  for (let k = 0; k < 200; k++) {
    const hace = recientes(CONSIGNAS, vistos, (c) => claveConsigna(c.id));
    const c = sortearConsigna(hace, puesta, rnd);
    assert.ok(!salidas.slice(-n).includes(c.id), `sorteo ${k}: ${c.id} volvió`);
    salidas.push(c.id);
    puesta = c.id;
    const clave = claveConsigna(c.id);
    const i = vistos.indexOf(clave);
    if (i >= 0) vistos.splice(i, 1);
    vistos.push(clave);
  }
  assert.equal(new Set(salidas).size, CONSIGNAS.length);
});

test('D-118: «Sorteá uno» no vuelve a proponer lo que propuso hace poco', () => {
  const rnd = azarFijo(9);
  const candidatos = CAT.map((_, i) => i);
  const slug = (i: number) => CAT[i]!.slug;
  const vistos: string[] = [];
  for (let k = 0; k < 40; k++) {
    const i = sortearSinRepetir(VACIO, candidatos, slug, vistos, rnd)!;
    assert.ok(!vistos.includes(claveTema(slug(i))), `sorteo ${k}: ${slug(i)} volvió`);
    vistos.push(claveTema(slug(i)));
  }
  // Con todo lo del filtro ya sorteado, igual propone algo.
  assert.equal(sortearSinRepetir(VACIO, [3], slug, [claveTema(slug(3))], rnd), 3);
});

test('D-118: la consigna viaja en el link y los links de antes abren igual', () => {
  const base = 'https://ejemplo.test/juegos/arma-tu-recital/';
  const lugarOk = () => true;
  const r = { lugar: 'huracan', lista: [1, 2, 3, 4, 5], bises: [] };
  const viejo = armarLinkRecital(base, 'recital', r);
  assert.ok(!viejo.includes('k='));
  assert.deepEqual(leerRecital(viejo, 'recital', CAT.length, lugarOk), r);
  const nuevo = armarLinkRecital(base, 'recital', { ...r, consigna: 'sin-jijiji' });
  assert.deepEqual(leerRecital(nuevo, 'recital', CAT.length, lugarOk), { ...r, consigna: 'sin-jijiji' });
  // Una que no se conoce, o algo que no es un id, no rompe la lista.
  assert.equal(consignaPorId(leerRecital(`${viejo}&k=otra-cosa`, 'recital', CAT.length, lugarOk)?.consigna), null);
  assert.deepEqual(leerRecital(`${viejo}&k=<b>`, 'recital', CAT.length, lugarOk), r);
});

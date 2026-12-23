import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { leerDuraciones, slugDeTitulo } from '../letra/temas.ts';
import { FICHAS } from '../cancionero/banco.ts';
import { limpiarNombreFila } from '../desafio.ts';
import {
  armarConjunto,
  conjuntosOfrecidos,
  semillaSinRepetir,
  SORTEOS_SIN_REPETIR,
  type Catalogo,
} from './conjuntos.ts';
import { vecesPorSlug, masFiguran, nombraLugar, RARO_HASTA } from './datos.ts';
import { JUEGOS_DE_FILAS, juegoDe, sortearJuego } from './juegos-de-filas.ts';

const json = (nombre: string) => JSON.parse(readFileSync(new URL(`../../data/${nombre}`, import.meta.url), 'utf8'));
const veces = vecesPorSlug(json('setlistfm.json').conteo.temas);
const temas = leerDuraciones().map((t) => {
  const slug = slugDeTitulo(t.titulo);
  return { slug, titulo: t.titulo, disco: t.disco, pista: t.pista, segundos: t.segundos, veces: veces.get(slug) ?? 0 };
});
const CAT: Catalogo = {
  temas,
  discos: FICHAS.map((f) => ({ slug: f.slug, titulo: f.titulo, anio: f.anio })),
  consultado: '24-09-2026',
  bestias: json('bestiario.json').bestias,
};

function azarFijo(semilla = 1): () => number {
  let n = semilla;
  return () => ((n = (n * 1103515245 + 12345) % 2147483648) / 2147483648);
}

const DERIVADOS = ['tocados', 'raros', 'largos', 'cortos', 'bichos', 'personajes', 'lugares'] as const;
const slugs = (id: string): string[] => armarConjunto(CAT, id)!.fichas.map((f) => f.slug);

test('D-118: los conjuntos nuevos se ofrecen, se reparten y no repiten ficha', () => {
  const ofrecidos = new Map(conjuntosOfrecidos(CAT).map((c) => [c.id, c]));
  for (const id of DERIVADOS) {
    const c = ofrecidos.get(id);
    assert.ok(c, `no se ofrece ${id}`);
    assert.notEqual(c.estante, 'siempre');
    assert.ok(c.cuantas >= 8 && c.cuantas <= 120, `${id}: ${c.cuantas}`);
    assert.equal(new Set(slugs(id)).size, c.cuantas, `${id} repite fichas`);
  }
});

test('D-118: cada conjunto cumple lo que dice su nombre', () => {
  const porSlug = new Map(temas.map((t) => [t.slug, t]));
  const clasicos = masFiguran(temas);
  assert.deepEqual(new Set(slugs('tocados')), new Set(clasicos));
  for (const s of slugs('raros')) assert.ok(porSlug.get(s)!.veces <= RARO_HASTA, s);
  const medidos = temas.filter((t) => t.segundos !== null).map((t) => t.segundos!).sort((a, b) => a - b);
  for (const s of slugs('largos')) assert.ok(porSlug.get(s)!.segundos! >= medidos[medidos.length - 12]!, s);
  for (const s of slugs('cortos')) assert.ok(porSlug.get(s)!.segundos! <= medidos[11]!, s);
  for (const s of slugs('lugares')) assert.ok(nombraLugar(porSlug.get(s)!.titulo), s);
  assert.ok(armarConjunto(CAT, 'tocados')!.fuente, 'sin fuente citada (CTR-19)');
  assert.ok(armarConjunto(CAT, 'raros')!.fuente);
});

/*
 * El contenido de un conjunto es parte del link (`ADR-06`): si un dato del repo cambia quién
 * entra o en qué orden, los links viejos abren otra cosa. Este caso lo hace ruidoso.
 */
test('D-118: las huellas de los conjuntos derivados no cambian sin querer', () => {
  const huella = (id: string): string => {
    let h = 2166136261;
    for (const c of slugs(id).join()) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
    return `${slugs(id).length}:${h.toString(16)}`;
  };
  assert.deepEqual(Object.fromEntries(DERIVADOS.map((id) => [id, huella(id)])), {
    tocados: '16:a75ad68a',
    raros: '22:636c7e7e',
    largos: '12:91350ab6',
    cortos: '12:f5c7d487',
    bichos: '38:4a89f30d',
    personajes: '50:84cb158e',
    lugares: '11:bfa49b9a',
  });
});

test('D-118: los de «figura» no se arman sin fecha de consulta', () => {
  const sin = { ...CAT, consultado: undefined };
  assert.equal(armarConjunto(sin, 'tocados'), null);
  assert.equal(armarConjunto(sin, 'raros'), null);
});

test('D-118: «Doce al azar» no repite temas de los últimos sorteos', () => {
  const rnd = azarFijo(7);
  const vistos: string[] = [];
  const sorteos: string[][] = [];
  for (let k = 0; k < 40; k++) {
    const fichas = slugs(semillaSinRepetir(CAT, vistos, rnd));
    for (const anterior of sorteos.slice(-SORTEOS_SIN_REPETIR)) {
      const repes = fichas.filter((s) => anterior.includes(s));
      assert.ok(repes.length <= 1, `sorteo ${k}: repite ${repes.join()}`);
    }
    sorteos.push(fichas);
    vistos.push(...fichas);
  }
});

test('D-118: una semilla vieja abre los mismos doce', () => {
  assert.deepEqual(slugs('az-abc123'), [
    'el-pibe-de-los-astilleros', 'san-telmo', 'motor-psico', 'perdiendo-el-tiempo', 'salando-las-heridas',
    'la-pequena-novia-del-carioca', 'invocacion', 'todo-un-palo', 'unos-pocos-peligros-sensatos',
    'rato-molhado', 'espejismo', 'mi-perro-dinamita',
  ]);
});

test('D-118: los juegos de filas entran en el link tal cual, sin repetirse', () => {
  assert.ok(JUEGOS_DE_FILAS.length >= 12);
  for (const j of JUEGOS_DE_FILAS) {
    assert.ok(j.filas.length >= 2 && j.filas.length <= 7, j.filas.join());
    assert.equal(new Set(j.filas).size, j.filas.length);
    for (const n of j.filas) assert.equal(limpiarNombreFila(n), n, n);
    assert.equal(juegoDe(j.filas), j);
  }
  assert.equal(juegoDe(['OTRA', 'COSA']), null);
});

test('D-118: «Otras filas» nunca repite las puestas ni las recientes', () => {
  const rnd = azarFijo(3);
  const vistos: string[] = [];
  let puestas: readonly string[] = [];
  for (let k = 0; k < 60; k++) {
    const j = sortearJuego(new Set(vistos.slice(-7)), puestas, rnd);
    assert.notEqual(j.filas.join(), puestas.join());
    assert.ok(!vistos.slice(-7).includes(j.id), j.id);
    vistos.push(j.id);
    puestas = j.filas;
  }
});

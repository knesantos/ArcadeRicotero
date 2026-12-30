import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';

import { leerDuraciones, slugDeTitulo } from '../letra/temas.ts';
import { FICHAS } from '../cancionero/banco.ts';
import { limpiarNombreFila, empaquetarReparto, desempaquetarReparto } from '../desafio.ts';
import {
  armarConjunto,
  conjuntosOfrecidos,
  semillaSinRepetir,
  SORTEOS_SIN_REPETIR,
  type Catalogo,
} from './conjuntos.ts';
import { ORDEN_BESTIARIO } from './orden-bestiario.ts';
import { vecesPorSlug, masFiguran, nombraLugar, palabraMasLarga, RARO_HASTA } from './datos.ts';
import { JUEGOS_DE_FILAS, JUEGOS_DEL_BESTIARIO, juegoDe, sortearJuego } from './juegos-de-filas.ts';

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

const DERIVADOS = ['tocados', 'raros', 'largos', 'cortos', 'bestiario', 'bichos', 'personajes', 'lugares'] as const;
const slugs = (id: string): string[] => armarConjunto(CAT, id)!.fichas.map((f) => f.slug);

test('D-118: los conjuntos nuevos se ofrecen, se reparten y no repiten ficha', () => {
  const ofrecidos = new Map(conjuntosOfrecidos(CAT).map((c) => [c.id, c]));
  for (const id of DERIVADOS) {
    const c = ofrecidos.get(id) ?? ofrecidos.get(`${id}-${CAT.bestias!.length}`);
    assert.ok(c, `no se ofrece ${id}`);
    assert.notEqual(c.estante, 'siempre');
    assert.ok(c.cuantas >= 8 && c.cuantas <= 160, `${id}: ${c.cuantas}`);
    assert.equal(new Set(slugs(id)).size, c.cuantas, `${id} repite fichas`);
  }
});

test('D-118: «Todo el bestiario» trae todas las fichas y entra en un link', () => {
  assert.equal(slugs('bestiario').length, CAT.bestias!.length);
  const carga = empaquetarReparto(slugs('bestiario').map(() => 4));
  assert.equal(desempaquetarReparto(carga, CAT.bestias!.length)?.length, CAT.bestias!.length);
});

test('D-118: cada ficha del bestiario tiene su miniatura impresa, y no pesan más de 1 MB', () => {
  let peso = 0;
  for (const f of armarConjunto(CAT, 'bestiario')!.fichas) {
    peso += statSync(new URL(`../../../public${f.miniatura}`, import.meta.url)).size;
  }
  assert.ok(peso < 1024 * 1024, `${peso} bytes`);
});

test('D-118: «Doce del bestiario» no cambia si se suma un bicho al final', () => {
  const n = CAT.bestias!.length;
  const id = `bz${n}-abc123`;
  const antes = slugs(id);
  assert.equal(antes.length, 12);
  // El bicho nuevo puede entrar en cualquier parte del JSON; en el orden va al final.
  const crecido = {
    ...CAT,
    bestias: [{ id: 'nuevo', nombre: 'Nuevo', clase: 'personaje' }, ...CAT.bestias!],
    ordenBestias: [...ORDEN_BESTIARIO, 'nuevo'],
  };
  for (const viejo of [id, `bestiario-${n}`, `personajes-${n}`]) {
    const hoy = armarConjunto(CAT, viejo)!.fichas.map((f) => f.slug);
    assert.deepEqual(armarConjunto(crecido, viejo)!.fichas.map((f) => f.slug), hoy, viejo);
  }
  assert.equal(armarConjunto(CAT, `bz${n + 1}-abc123`), null);
});

test('D-118: el orden del bestiario solo crece por el final', () => {
  const hay = CAT.bestias!.map((b) => b.id);
  assert.deepEqual(hay.filter((id) => !ORDEN_BESTIARIO.includes(id)), [], 'falta en orden-bestiario.ts (va al final)');
  assert.deepEqual(ORDEN_BESTIARIO.filter((id) => !hay.includes(id)), [], 'un id del orden ya no existe');
  assert.equal(new Set(ORDEN_BESTIARIO).size, ORDEN_BESTIARIO.length);
  // Las primeras 122 son las de los links ya compartidos: ni se mueven ni se sacan.
  let h = 2166136261;
  for (const c of ORDEN_BESTIARIO.slice(0, 122).join()) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  assert.equal((h >>> 0).toString(16), 'aaa598cb');
});

test('D-118: ningún nombre queda ilegible por tener una palabra larga', () => {
  // En el teléfono de 375 px la columna del nombre mide 124 px (medido); Archivo Black
  // ocupa hasta 0,72 em por letra. La palabra más larga tiene que entrar en 12 px o más.
  const nombres = [...temas.map((t) => t.titulo), ...CAT.bestias!.map((b) => b.nombre)];
  for (const nombre of nombres) assert.ok(124 / (palabraMasLarga(nombre) * 0.72) >= 12, nombre);
  assert.equal(palabraMasLarga('Los angelitos profesionales'), 13);
  const css = readFileSync(new URL('../../styles/juego.css', import.meta.url), 'utf8');
  assert.match(css, /100cqi \/ var\(--palabra/);
});

test('D-118: las filas de bichos y las de temas no se mezclan', () => {
  const temas = new Set(JUEGOS_DE_FILAS.map((j) => j.id));
  for (const j of JUEGOS_DEL_BESTIARIO) {
    assert.ok(!temas.has(j.id), j.id);
    for (const f of j.filas) assert.equal(limpiarNombreFila(f), f);
  }
  for (let i = 0; i < 20; i++) {
    assert.match(sortearJuego(new Set(), [], Math.random, JUEGOS_DEL_BESTIARIO).id, /^b-/);
    assert.doesNotMatch(sortearJuego(new Set(), []).id, /^b-/);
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
    bestiario: '122:aaa598cb',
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

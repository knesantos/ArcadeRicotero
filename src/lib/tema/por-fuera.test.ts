/**
 * "Por fuera de la banda" (`D-109`, `BR-46`): lo que garantiza el build.
 *
 * Lo que se prueba es lo que protege al que se sabe los 105: que nada de acá pise un tema
 * de la banda, que cada tema diga de quién es y que un inédito sin fuente entre como leyenda.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { catalogo, CatalogoInvalido, type Manifiesto } from './catalogo.ts';
import {
  catalogoPorFuera,
  BANDA_MADRE,
  DISCO_INEDITO,
  SALE_POR_FUERA,
  type DatosPorFuera,
} from './por-fuera.ts';

const leer = <T>(ruta: string): T => JSON.parse(readFileSync(ruta, 'utf-8')) as T;

const DATOS = leer<DatosPorFuera>('src/data/por-fuera.json');
const AUDIO = leer<Manifiesto>('src/data/adivinar-tema-por-fuera.json');
const LOS_105 = new Set(catalogo(leer<Manifiesto>('src/data/adivinar-tema.json')).temas.map((t) => t.slug));

const SIN_AUDIO: Manifiesto = { contrato: 'CTR-03', contratoVersion: 3, actualizado: '2026-12-18', fragmentos: [] };

test('la lista real arma su catálogo sin pisar ninguno de los 105', () => {
  const pf = catalogoPorFuera(DATOS, AUDIO, LOS_105);
  assert.equal(pf.porOrigen.fundamentalistas.total, 66, 'INV-420: cinco discos, 66 temas');
  assert.equal(pf.porOrigen.skay.total, 86, 'INV-420: ocho discos, 86 temas');
  assert.ok(pf.porOrigen.inedito.total >= 1);
  for (const t of pf.temas) assert.ok(!LOS_105.has(t.slug), `${t.titulo} pisa uno de los 105`);
});

test('cada tema dice de quién es, y todo el nivel es Difícil', () => {
  const pf = catalogoPorFuera(DATOS, AUDIO, LOS_105);
  for (const t of pf.temas) {
    assert.ok(t.banda.length > 0, `${t.titulo} no dice de quién es`);
    assert.equal(t.dificultad, 'dificil');
    if (t.origen === 'inedito') {
      assert.equal(t.banda, BANDA_MADRE);
      assert.equal(t.disco, DISCO_INEDITO);
      assert.ok(t.rotulo === 'hecho' || t.rotulo === 'leyenda');
      assert.ok(t.nota && t.nota.length > 0);
    } else {
      assert.equal(t.rotulo, null);
      assert.ok(t.pista >= 1);
    }
  }
});

test('Skay firma con el nombre de cada etapa', () => {
  const pf = catalogoPorFuera(DATOS, AUDIO, LOS_105);
  const de = (disco: string) => pf.temas.find((t) => t.disco === disco)!.banda;
  assert.equal(de('a-traves-del-mar-de-los-sargazos'), 'Skay Beilinson');
  assert.equal(de('la-marca-de-cain'), 'Skay y los Seguidores de la Diosa Kali');
  assert.equal(de('la-luna-hueca'), 'Skay y los Fakires');
});

test('sin audio el nivel existe pero no se juega', () => {
  const pf = catalogoPorFuera(DATOS, SIN_AUDIO, LOS_105);
  assert.equal(pf.jugables, 0);
  assert.ok(pf.total > 0);
});

test('un fragmento del nivel lo vuelve jugable, con su arranque', () => {
  const audio: Manifiesto = {
    ...SIN_AUDIO,
    fragmentos: [{ slug: 'porco-rex', titulo: 'Porco Rex', duracionSeg: 15, entero: true, inicioSeg: 0.2 }],
  };
  const pf = catalogoPorFuera(DATOS, audio, LOS_105);
  const t = pf.temas.find((x) => x.slug === 'porco-rex')!;
  assert.equal(t.jugable, true);
  assert.equal(t.entero, true);
  assert.equal(t.inicioSeg, 0.2);
  assert.equal(pf.porOrigen.fundamentalistas.jugables, 1);
});

test('un mp3 que no es de la lista tira el build', () => {
  const audio: Manifiesto = {
    ...SIN_AUDIO,
    fragmentos: [{ slug: 'jijiji', titulo: 'Ji ji ji', duracionSeg: 15, entero: false, inicioSeg: 0 }],
  };
  assert.throws(() => catalogoPorFuera(DATOS, audio, LOS_105), CatalogoInvalido);
});

const MINIMO: DatosPorFuera = {
  fuente: 'INV-420',
  actualizado: '2026-12-18',
  bandas: [],
  ineditos: [],
};

test('un título de afuera que pisa uno de los 105 tira el build (BR-46)', () => {
  const datos: DatosPorFuera = {
    ...MINIMO,
    ineditos: [{ titulo: 'Mariposa Pontiac - Rock del país', anio: 1982, rotulo: 'leyenda', res: null, nota: 'x' }],
  };
  const slugs = new Set(['mariposa-pontiac-rock-del-pais']);
  assert.throws(() => catalogoPorFuera(datos, SIN_AUDIO, slugs), /ya es de uno de los 105/);
});

test('un inédito rotulado como hecho sin ficha no entra (D-14)', () => {
  const datos: DatosPorFuera = {
    ...MINIMO,
    ineditos: [{ titulo: 'Tema de prueba', anio: null, rotulo: 'hecho', res: null, nota: 'x' }],
  };
  assert.throws(() => catalogoPorFuera(datos, SIN_AUDIO, new Set()), /como leyenda/);
});

test('un inédito como leyenda entra sin ficha', () => {
  const datos: DatosPorFuera = {
    ...MINIMO,
    ineditos: [{ titulo: 'Tema de prueba', anio: null, rotulo: 'leyenda', res: null, nota: 'Lo cuentan.' }],
  };
  const pf = catalogoPorFuera(datos, SIN_AUDIO, new Set());
  assert.equal(pf.temas[0]!.rotulo, 'leyenda');
  assert.equal(pf.temas[0]!.anio, 0);
});

test('dos temas de afuera con el mismo slug tiran el build', () => {
  const datos: DatosPorFuera = {
    ...MINIMO,
    bandas: [
      {
        origen: 'skay',
        nombre: 'Skay y los Fakires',
        discos: [{ slug: 'uno', titulo: 'Uno', anio: 2013, res: 'RES-425', temas: ['Olas', 'olas'] }],
      },
    ],
  };
  assert.throws(() => catalogoPorFuera(datos, SIN_AUDIO, new Set()), /mismo slug/);
});

test('mientras no se sume, la página no lo muestra ni lo manda (el usuario, 2026-12-24)', () => {
  assert.equal(SALE_POR_FUERA, false, 'prenderlo es decisión del usuario: cambiá este test con su OK');
  const pagina = readFileSync('src/pages/juegos/adivinar-el-tema.astro', 'utf-8');
  assert.match(pagina, /\{SALE_POR_FUERA && fuera\.total > 0 && \(/);
  assert.match(pagina, /\.\.\.\(SALE_POR_FUERA \? fuera\.temas : \[\]\)/);
});

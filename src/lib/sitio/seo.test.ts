import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { bajadaCorta, bajadaDeDisco, bajadaDeTema, comoScript, migas, tituloDeArticulo, tituloDeTema, TOPE_BAJADA } from './seo.ts';
import { BUSCADORES } from './copy.ts';
import { FICHAS, cargar, porDisco, type Cancionero } from '../cancionero/banco.ts';
import { mapa, paginasDelMapa, robots } from '../../integraciones/mapa-del-sitio.ts';

const temas = cargar(JSON.parse(readFileSync('src/data/cancionero.json', 'utf-8')) as Cancionero);
const fichaDe = (d: string) => FICHAS.find((f) => f.slug === d)!;

test('cada juego tiene su título y su bajada para el buscador, y la página los usa', () => {
  const juegos = readdirSync('src/pages/juegos').filter((f) => f.endsWith('.astro'));
  assert.ok(juegos.length > 10);
  for (const f of juegos) {
    const ruta = `/juegos/${f.replace('.astro', '')}/`;
    assert.ok(ruta in BUSCADORES, `${ruta} no está en BUSCADORES`);
    assert.ok(readFileSync(`src/pages/juegos/${f}`, 'utf-8').includes(`BUSCADORES['${ruta}'].titulo`), `${ruta} no lo usa`);
  }
});

test('ningún título ni bajada se repite, se pasa de largo o apunta a una página que no existe', () => {
  const entradas = Object.entries(BUSCADORES);
  assert.equal(new Set(entradas.map(([, b]) => b.titulo)).size, entradas.length);
  assert.equal(new Set(entradas.map(([, b]) => b.descripcion)).size, entradas.length);
  for (const [ruta, b] of entradas) {
    const base = `src/pages${ruta}`;
    assert.ok(existsSync(`${base.slice(0, -1)}.astro`) || existsSync(`${base}index.astro`), ruta);
    assert.ok(b.titulo.length <= 80, `${ruta}: título de ${b.titulo.length}`);
    assert.ok(b.descripcion.length <= TOPE_BAJADA, `${ruta}: bajada de ${b.descripcion.length}`);
    assert.match(`${b.titulo} ${b.descripcion}`, /Redond|ricoter/i, ruta);
  }
});

test('el título de un tema no promete lo que la página no tiene', () => {
  for (const t of temas) {
    const texto = `${tituloDeTema(t)} ${bajadaDeTema(t, fichaDe(t.disco))}`;
    assert.equal(/letra/i.test(tituloDeTema(t).slice(t.titulo.length)), t.contenido === 'letra', t.slug);
    if (t.contenido === 'letra') assert.equal(/acordes/.test(texto), t.acordesUsados.length > 0, t.slug);
  }
  assert.equal(new Set(temas.map(tituloDeTema)).size, temas.length);
  assert.match(bajadaDeTema(temas.find((t) => t.slug === 'jijiji')!, fichaDe('oktubre')), /Ji Ji Ji/);
});

test('la bajada corta termina en una oración entera, o en una palabra entera', () => {
  const larga = `${'Palabra '.repeat(10).trim()}. ${'Otra '.repeat(40).trim()}.`;
  assert.equal(bajadaCorta(larga), `${'Palabra '.repeat(10).trim()}.`);
  const sinPunto = 'palabra '.repeat(40).trim();
  assert.ok(bajadaCorta(sinPunto).length <= TOPE_BAJADA);
  assert.match(bajadaCorta(sinPunto), /palabra…$/);
  assert.equal(bajadaCorta('Corta.'), 'Corta.');
});

test('cada disco entra en el tope, y un artículo dice de qué banda es', () => {
  for (const d of porDisco(temas)) assert.ok(bajadaDeDisco(d).length <= TOPE_BAJADA, d.slug);
  const { articulos } = JSON.parse(readFileSync('src/data/redondopedia.json', 'utf-8')) as {
    articulos: Array<{ tipo: string; slug: string; titulo: string }>;
  };
  const titulos = articulos.map((a) => tituloDeArticulo(a, FICHAS));
  assert.equal(new Set(titulos).size, articulos.length);
  for (const t of titulos) assert.match(t, /Redond/, t);
});

test('la clave de IndexNow publicada es la que manda el aviso', () => {
  const clave = /CLAVE = '([^']+)'/.exec(readFileSync('scripts/avisar-buscadores.mjs', 'utf-8'))![1]!;
  assert.equal(readFileSync(`public/${clave}.txt`, 'utf-8'), clave);
});

test('las migas pasan por la sección, y un dato no puede cerrar el script', () => {
  const m = migas(new URL('https://ejemplo.test'), '/redondopedia/oktubre/', 'Oktubre', '/redondopedia/');
  const pasos = m['itemListElement'] as Array<{ position: number; name: string; item: string }>;
  assert.deepEqual(pasos.map((p) => p.name), ['Fichín Ricotero', 'La Redondopedia', 'Oktubre']);
  assert.equal(pasos[2]!.item, 'https://ejemplo.test/redondopedia/oktubre/');
  assert.ok(!comoScript({ a: '</script>' }).includes('<'));
});

test('el mapa lleva lo canónico, saltea lo demás y se queja de una página sin declarar', () => {
  const dir = mkdtempSync(join(tmpdir(), 'mapa-'));
  const sitio = 'https://ejemplo.test';
  const pagina = (ruta: string, cabeza: string): void => {
    mkdirSync(join(dir, ruta), { recursive: true });
    writeFileSync(join(dir, ruta, 'index.html'), cabeza);
  };
  try {
    pagina('', `<link rel="canonical" href="${sitio}/">`);
    pagina('juego', `<link rel="canonical" href="${sitio}/juego/">`);
    pagina('juego/postal', `<link rel="canonical" href="${sitio}/juego/">`);
    pagina('taller', '<meta name="robots" content="noindex">');
    assert.deepEqual(paginasDelMapa(dir, sitio), [`${sitio}/`, `${sitio}/juego/`]);
    pagina('suelta', '<title>nada</title>');
    assert.throws(() => paginasDelMapa(dir, sitio), /suelta/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  assert.match(mapa([`${sitio}/`]), /<loc>https:\/\/ejemplo\.test\/<\/loc>/);
  assert.match(robots(sitio), /Sitemap: https:\/\/ejemplo\.test\/sitemap\.xml/);
});

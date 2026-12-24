import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { DESDE, GUION_NAVIDAD, HASTA, vanLosGorros } from './navidad.ts';

const van = (fecha: string, busqueda = '') => vanLosGorros(Date.parse(fecha), busqueda, DESDE, HASTA);

test('los gorros van del 24 de diciembre a Reyes inclusive, hora de Argentina', () => {
  assert.equal(van('2026-12-23T23:59:59-03:00'), false);
  assert.equal(van('2026-12-24T00:00:00-03:00'), true);
  assert.equal(van('2027-01-01T12:00:00-03:00'), true);
  assert.equal(van('2027-01-06T23:59:59-03:00'), true);
  assert.equal(van('2027-01-07T00:00:00-03:00'), false);
  // En Madrid ya es 7 y acá sigue siendo Reyes.
  assert.equal(van('2027-01-07T02:00:00+01:00'), true);
  assert.equal(van('2027-12-25T12:00:00-03:00'), false);
});

test('se fuerza por la dirección, prendida y apagada', () => {
  assert.equal(van('2027-07-09T12:00:00-03:00', '?navidad=si'), true);
  assert.equal(van('2026-12-25T12:00:00-03:00', '?a=1&navidad=no'), false);
  assert.equal(van('2027-07-09T12:00:00-03:00', '?navidad=quizas'), false);
});

test('el guion en línea corre solo, sin nada del módulo', () => {
  const correr = (search: string) => {
    const dataset: Record<string, string> = {};
    runInNewContext(GUION_NAVIDAD, { URLSearchParams, Date, location: { search }, document: { documentElement: { dataset } } });
    return 'navidad' in dataset;
  };
  assert.equal(correr('?navidad=si'), true);
  assert.equal(correr('?navidad=no'), false);
});

test('cada marca de temporada existe y calza en la caja de la de siempre', () => {
  const css = readFileSync('src/styles/navidad.css', 'utf-8');
  const caja = (ruta: string) => /viewBox="([^"]+)"/.exec(readFileSync(ruta, 'utf-8'))?.[1];
  for (const archivo of ['fr.svg', 'fichin-ricotero.svg', 'fr-tinta.svg']) {
    assert.ok(css.includes(`/marca/navidad/${archivo}`), `navidad.css no usa ${archivo}`);
    assert.equal(caja(`public/marca/navidad/${archivo}`), caja(`public/marca/${archivo}`), archivo);
  }
  // La mosca de temporada reemplaza al recorte por su ruta: si el recorte se muda, el gorro se pierde.
  assert.ok(css.includes("[src='/arte/mosca.png']") && existsSync('public/arte/mosca.png'));
  assert.ok(existsSync('public/marca/navidad/mosca.svg'));
});

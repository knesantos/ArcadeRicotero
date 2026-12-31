/**
 * `D-115` · Nada de lo que se lee antes de responder puede distinguir una tapa de otra: el
 * autor solo ya delata («autoría sin confirmar» es un disco solo).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PARTIDA } from './copy.ts';

const banco = JSON.parse(readFileSync(new URL('../../data/tapa.json', import.meta.url), 'utf8'));
const guion = readFileSync(new URL('../../scripts/partida-tapa.ts', import.meta.url), 'utf8');

/** Un tramo del guion, de una función a otra. */
function tramo(desde: string, hasta: string): string {
  const a = guion.indexOf(`function ${desde}(`);
  const b = guion.indexOf(`function ${hasta}(`);
  assert.ok(a >= 0 && b > a, `no encuentro el tramo ${desde} → ${hasta}`);
  return guion.slice(a, b);
}

/** Todo lo que arma la pregunta, antes de que se responda. */
const pregunta = tramo('pintarPregunta', 'sellarLaHoja');

test('el pie de la pregunta es una frase fija, igual para las diez', () => {
  assert.match(pregunta, /creditoEl\.textContent = PARTIDA\.creditoEnJuego;/);
  assert.equal((pregunta.match(/creditoEl\.textContent/g) ?? []).length, 1);
  assert.equal(typeof PARTIDA.creditoEnJuego, 'string');
  for (const prohibido of ['.credito.', 'PARTIDA.credito(', 'PARTIDA.edicion(', 'imagen.edicion', 'imagen.disco', 'altTapa']) {
    assert.ok(!pregunta.includes(prohibido), `la pregunta no puede usar ${prohibido}`);
  }
});

test('el crédito real se escribe al revelar, en el mismo pie', () => {
  assert.match(tramo('abrirElRecorte', 'pintarFicha'), /creditoEl\.textContent = PARTIDA\.credito\(item\.imagen\.credito\.autor\);/);
});

test('el alt y las etiquetas de la pregunta no cambian de una tapa a otra, salvo lo que se ve', () => {
  const leidos = [...pregunta.matchAll(/(?:\.alt = |setAttribute\('aria-label', )([^;\n]+?)\)?;/g)].map((m) => m[1]!.trim());
  const permitidos = ["''", 'PARTIDA.altImagen', 'PARTIDA.altRemolino', 'PARTIDA.altColores', 'PARTIDA.altRecorte(recorte.descripcion)'];
  assert.ok(leidos.length >= 4, `leí ${leidos.length}`);
  for (const l of leidos) assert.ok(permitidos.some((p) => p === l || p === `${l})`), `texto de la pregunta sin revisar: ${l}`);
});

test('ninguna descripción de recorte nombra autor, sello ni edición', () => {
  const delata = /rocambole|cohen|semilla|meroyuela|autor|sello|wormo|cielito|coveralia|19\d\d|20\d\d/i;
  for (const it of banco.items) {
    for (const e of it.imagen.encuadres) assert.doesNotMatch(e.descripcion, delata, `${it.id} ${e.archivo}`);
  }
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import type { Cancionero } from './banco.ts';
import { limpiarRenglon, limpiarTexto } from './renglon.ts';

const { temas } = JSON.parse(readFileSync(new URL('../../data/cancionero.json', import.meta.url), 'utf-8')) as Cancionero;
const renglones = temas.flatMap((t) => t.secciones.flatMap((s) => s.lineas.map((l) => ({ slug: t.slug, l }))));

test('las palabras que la ingesta leyó como notas vuelven a ser palabras', () => {
  assert.equal(limpiarTexto('G  O DE GUITARRA:', false), 'SOLO DE GUITARRA:');
  assert.equal(limpiarTexto('D PITE ESTRIBILLO 2', false), 'REPITE ESTRIBILLO 2');
  assert.equal(limpiarTexto('ESTRIBILLO 3 (PD _G  O DE SAXO)', false), 'ESTRIBILLO 3 (PRE-SOLO DE SAXO)');
  assert.equal(limpiarTexto('vamos A brillar   E  amor', true), 'vamos A brillar mi amor');
  // Lo que sí es un acorde no se toca.
  assert.equal(limpiarTexto('G  D  Em  O', false), 'G  D  Em  O');
});

test('en los 104 temas no queda ninguna palabra rota de las conocidas', () => {
  const rotas = renglones.filter(({ l }) => l.t !== 'tab' && /\bG {2}O\b|\bD PITE|\bD PETIR|\bPD ?[-_]|SOBD|TOC S/.test(limpiarTexto(l.texto ?? '', l.t === 'letra')));
  assert.deepEqual(rotas.map(({ slug, l }) => `${slug}: ${l.texto}`), []);
});

test('corregir una palabra no corre ningún acorde de su letra ni cambia el orden', () => {
  const pelada = (c = ' ') => c.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  for (const { slug, l } of renglones) {
    if (!l.acordes?.length || !l.texto) continue;
    const crudo = l.texto.trimEnd();
    const { texto, mover } = limpiarRenglon(crudo, l.t === 'letra', l.acordes);
    let previo = -1;
    for (const [, col] of [...l.acordes].sort((a, b) => a[1] - b[1])) {
      const va = mover(col);
      assert.ok(va >= previo, `${slug}: ${crudo}`);
      previo = va;
      if (/\p{L}/u.test(crudo[col] ?? '') && texto.toLowerCase().includes(crudo.toLowerCase().slice(col, col + 4))) {
        assert.equal(pelada(texto[va]), pelada(crudo[col]), `${slug}: ${crudo} → ${texto}`);
      }
    }
  }
});

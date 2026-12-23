import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { corregirTipeo, PALABRAS } from './tipeo.ts';

const leer = (archivo: string) => JSON.parse(readFileSync(new URL(`../../data/${archivo}`, import.meta.url), 'utf-8'));

function versosEnJuego(): { donde: string; texto: string }[] {
  const salida: { donde: string; texto: string }[] = [];
  for (const i of leer('por-la-letra.json').items) {
    for (const t of i.tramos) for (const texto of t.versos) salida.push({ donde: i.slug, texto });
  }
  for (const i of leer('letra.json').items) {
    if (i.estado !== 'listo') continue;
    for (const texto of [i.hueco.antes, i.hueco.respuesta, ...i.contexto.antes, ...i.contexto.despues]) salida.push({ donde: i.id, texto });
  }
  return salida;
}

test('los dos juegos de letras muestran la letra ya corregida', () => {
  const crudos = versosEnJuego().filter(({ texto }) => corregirTipeo(texto).trim() !== texto.trim());
  assert.deepEqual(crudos.map(({ donde, texto }) => `${donde}: «${texto}»`), []);
});

test('corregir dos veces da lo mismo que una, sobre el cancionero entero', () => {
  for (const tema of leer('cancionero.json').temas) {
    for (const s of tema.secciones) {
      for (const l of s.lineas) {
        if (l.t !== 'letra' || !l.texto) continue;
        const una = corregirTipeo(l.texto);
        assert.equal(corregirTipeo(una), una, `${tema.slug}: «${l.texto}»`);
      }
    }
  }
});

test('la palabra guarda la mayúscula, y no se toca adentro de otra', () => {
  assert.equal(corregirTipeo('Todavia no'), 'Todavía no');
  assert.equal(corregirTipeo('las masas'), 'las masas');
  assert.equal(corregirTipeo('pueden acaso vever el vino por ustedes enbasado'), 'pueden acaso beber el vino por ustedes envasado');
  assert.equal(corregirTipeo('Te has fugado ! me hago humo!'), 'Te has fugado! me hago humo!');
  for (const [mal, bien] of PALABRAS) assert.notEqual(mal, bien);
});

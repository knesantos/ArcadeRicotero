/**
 * Nada de códigos internos en lo que se lee (`D-93`). Los datos guardan la ficha (`RES-05`); la
 * pantalla nombra la fuente (`fuentes-publicas.ts`). Acá se miran las dos puntas: que toda ficha
 * que una pantalla traduce tenga fuente declarada, y que el texto suelto de los datos no traiga
 * ninguna escrita adentro.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fuentesPublicas } from './fuentes-publicas.ts';

const CODIGO = /\b(RES|INV|CNT|UX|ADR|CTR|BR|US|REV|FIND|DIF)-\d+/;

/** Cada cadena de un JSON, con el nombre del campo que la tiene. */
function cadenas(valor: unknown, campo = '', slug = ''): Array<{ campo: string; texto: string; slug: string }> {
  if (typeof valor === 'string') return [{ campo, texto: valor, slug }];
  if (Array.isArray(valor)) return valor.flatMap((v) => cadenas(v, campo, slug));
  if (valor && typeof valor === 'object') {
    const propio = 'slug' in valor && typeof valor.slug === 'string' ? valor.slug : slug;
    return Object.entries(valor).flatMap(([k, v]) => cadenas(v, k, propio));
  }
  return [];
}
const leer = (archivo: string): unknown => JSON.parse(readFileSync(`src/data/${archivo}.json`, 'utf-8'));

test('toda ficha que se imprime como fuente tiene un nombre público', () => {
  for (const archivo of ['redondopedia', 'bestiario', 'mas-o-menos']) {
    for (const c of cadenas(leer(archivo))) {
      if (c.campo !== 'fuente') continue;
      const fuentes = fuentesPublicas(c.texto, c.slug);
      assert.ok(fuentes.length > 0, `${archivo}: «${c.texto}» no dice ninguna fuente`);
      for (const f of fuentes) assert.doesNotMatch(f.nombre, CODIGO);
    }
  }
});

test('el texto de los datos que se lee no trae códigos internos', () => {
  const VISIBLES: Record<string, readonly string[]> = {
    redondopedia: ['titulo', 'resumen', 'etiqueta', 'valor', 'texto', 'quien'],
    bestiario: ['nombre', 'canta', 'estampa', 'texto', 'quien'],
    quiz: ['enunciado', 'texto', 'explicacion'],
    tapa: ['texto', 'explicacion'],
    'mas-o-menos': ['pregunta', 'explicacion', 'segun'],
  };
  for (const [archivo, campos] of Object.entries(VISIBLES)) {
    for (const c of cadenas(leer(archivo))) {
      if (campos.includes(c.campo)) assert.doesNotMatch(c.texto, CODIGO, `${archivo}.${c.campo}`);
    }
  }
  // En «En vivo» se imprime la nota de cada recital, no la de cada tema.
  const { recitales } = leer('recitales') as { recitales: Array<{ nota?: string }> };
  for (const r of recitales) if (r.nota) assert.doesNotMatch(r.nota, CODIGO);
});

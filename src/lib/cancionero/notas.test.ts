/**
 * Ningún banco de letras puede mostrar una anotación de la tablatura como si se cantara
 * (`D-113`, `D-114`). Las señales de acá están escritas aparte de las de `notas.ts` a propósito:
 * si el test usara la misma lista que filtra, no probaría nada.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { esNotaDeTablatura, limpiarNotas } from './notas.ts';

const ANOTACIONES: readonly (readonly [string, RegExp])[] = [
  ['rótulo de tramo', /\b(verso|puente|estribillo|intro|intermedio)\b\s*\d*\s*[:;(\]]/i],
  ['rótulo en mayúsculas', /\b(VERSO|PUENTE|ESTRIBILLO|INTRO|INTERMEDIO|SOLO|SAXO|VIOLIN|BAJ[O0])\b/],
  ['«igual» como indicación', /\(\s*(el resto )?(sigue )?igual|sigue igual|igual a los/i],
  ['repetición', /(^|\s|\()[Xx]\s?\d+\b|\b\d\s?[Xx]\b/],
  ['leyenda de tablatura', /^\s*(br|[a-z])\s*[:=]/i],
  ['riff o arreglo', /\briff\d*\b|\barreglo\b/i],
  ['guitarra', /s[oó]lo de (saxo|viola|guitarra)|\bpellizcar\b|\bWAH\b/i],
  ['parte N de M', /\bparte \d+ de \d+\b/i],
  ['corchetes o marcas', /[[\]_\u00ad]/],
  // Un acorde suelto en el renglón. La «A», «La», «Mi», «Si», «Do», «Re» se cantan.
  ['acorde suelto', /(^|\s)([B-G](#|b)?(m|m?7|maj7|sus[24])?)(\s{2,}|\s*-\s*[B-G]|$)|\b[A-G](#|b)?m7\b|\b[A-G]#/],
];

const leer = (archivo: string) => JSON.parse(readFileSync(new URL(`../../data/${archivo}`, import.meta.url), 'utf-8'));

function textosDeLosBancos(): { donde: string; texto: string }[] {
  const salida: { donde: string; texto: string }[] = [];
  for (const i of leer('por-la-letra.json').items) {
    i.tramos.forEach((t: { versos: string[] }, k: number) =>
      t.versos.forEach((texto) => salida.push({ donde: `por-la-letra ${i.slug} ${k}`, texto })),
    );
  }
  for (const i of leer('letra.json').items) {
    if (i.estado !== 'listo') continue;
    const h = i.hueco;
    const textos = [h.antes, h.respuesta, h.despues, ...i.contexto.antes, ...i.contexto.despues, ...i.opciones.map((o: { texto?: string }) => o.texto ?? '')];
    textos.forEach((texto) => salida.push({ donde: `letra ${i.id}`, texto }));
  }
  return salida;
}

test('ningún verso de los dos bancos es una anotación de la tablatura', () => {
  const malos = textosDeLosBancos().flatMap(({ donde, texto }) =>
    ANOTACIONES.filter(([, r]) => r.test(texto)).map(([motivo]) => `${donde}: «${texto}» (${motivo})`),
  );
  assert.deepEqual(malos, []);
});

test('en rojo: las anotaciones que se veían en el juego se reconocen', () => {
  for (const nota of [
    'POS-VERSO: (PArte B)',
    'D PITE PUENTE: (Igual)',
    '4to VERSO: (igual)',
    'INTERMEDIO:(igual)',
    'br= estirar y volver',
    'A  (el resto sigue igual)',
    'Sólo de viola',
    'D  fugia C  en tu so le  dad?',
  ]) {
    assert.ok(esNotaDeTablatura(nota), nota);
    assert.ok(ANOTACIONES.some(([, r]) => r.test(nota)), `el test no la ve: ${nota}`);
  }
});

test('los paréntesis cantados y las palabras corrientes se quedan', () => {
  for (const verso of ['(dejó)', 'De boca floja (¡Vamos!)', 'A  linda jaula', 'siempre igual, todo igual']) {
    assert.ok(!esNotaDeTablatura(verso), verso);
    assert.equal(limpiarNotas(verso), verso);
  }
  assert.equal(limpiarNotas('¿qué va a ser de mí?... X2'), '¿qué va a ser de mí?');
  assert.equal(limpiarNotas('La Ruta esta repleta [pesadilla]'), 'La Ruta esta repleta');
});

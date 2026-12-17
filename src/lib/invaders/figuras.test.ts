import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { TINTAS } from '../bondi/tintas.ts';
import * as F from './figuras.ts';
import { ALTO_BICHO, ANCHO_BICHO, LEYENDA, NAVE, OLEADAS, estallido, type Figura } from './figuras.ts';

/**
 * El pixel de "Alien Duce invaders" (`D-96`, `UX-41` §4), auditado sin navegador: medidas,
 * tintas y el reparto de los 17 bichos de *Último bondi* en sus siete oleadas.
 */

const FIGURAS = Object.entries(F).filter(
  (par): par is [string, Figura] => typeof par[1] === 'object' && par[1] !== null && 'cuadros' in par[1],
);

const bestiario = JSON.parse(readFileSync('src/data/bestiario.json', 'utf-8'));
const BICHOS: { id: string; tema: string }[] = bestiario.bestias;

test('cada letra de la leyenda es una tinta del bondi: el juego no suma colores', () => {
  const ajenas = Object.values(LEYENDA).filter((t) => !(TINTAS as readonly string[]).includes(t));
  assert.deepEqual(ajenas, []);
});

test('cada cuadro tiene el alto y el ancho de su figura, y ninguna letra sin tinta', () => {
  for (const [nombre, f] of FIGURAS) {
    assert.ok(f.cuadros.length >= 1, nombre);
    for (const [i, cuadro] of f.cuadros.entries()) {
      assert.equal(cuadro.length, f.alto, `${nombre}[${i}]: alto`);
      for (const [y, fila] of cuadro.entries()) {
        assert.equal(fila.length, f.ancho, `${nombre}[${i}] fila ${y}: ancho`);
        for (const c of fila) assert.ok(c === '.' || c in f.tintas, `${nombre}[${i}] fila ${y}: «${c}» sin tinta`);
      }
    }
  }
});

test('las siete oleadas siguen a US-13: un tema por oleada, en su orden', () => {
  assert.deepEqual(
    OLEADAS.map((o) => o.tema),
    [
      'alien-duce',
      'estas-frito-angelito',
      'el-arbol-del-gran-bonete',
      'drogocop',
      'la-pequena-novia-del-carioca',
      'las-increibles-andanzas-del-capitan-buscapina-en-cybersiberia',
      'gualicho',
    ],
  );
});

test('los 17 bichos de Último bondi están todos, cada uno en la oleada de su tema', () => {
  const temas = new Set(OLEADAS.map((o) => o.tema));
  const delDisco = BICHOS.filter((b) => temas.has(b.tema));
  assert.equal(delDisco.length, 17);
  const enJuego = new Set(OLEADAS.flatMap((o) => o.filas.map((e) => e.id)));
  assert.deepEqual([...enJuego].sort(), delDisco.map((b) => b.id).sort());
  for (const o of OLEADAS)
    for (const e of o.filas) assert.equal(BICHOS.find((b) => b.id === e.id)?.tema, o.tema, e.id);
});

test('la formación entra en el área de 160 nativos, con aire para marchar (UX-41 §4)', () => {
  for (const o of OLEADAS) {
    assert.ok(o.filas.length >= 1 && o.filas.length <= 5, `${o.tema}: de 1 a 5 filas`);
    assert.ok(o.columnas * 16 <= 160 - 32, `${o.tema}: ${o.columnas} columnas no dejan recorrido`);
  }
});

test('cada bicho: 12 a 14 nativos, dos cuadros de marcha y contorno en la tinta', () => {
  const bichos = new Set(OLEADAS.flatMap((o) => o.filas.map((e) => e.figura)));
  for (const f of bichos) {
    assert.equal(f.ancho, ANCHO_BICHO);
    assert.equal(f.alto, ALTO_BICHO);
    assert.ok(f.ancho >= 12 && f.ancho <= 14 && f.alto >= 12 && f.alto <= 14);
    assert.equal(f.cuadros.length, 2, 'dos cuadros de marcha');
    assert.notDeepEqual(f.cuadros[0], f.cuadros[1], 'los dos cuadros se mueven');
    // Todo pixel pintado que toca el transparente o el borde es contorno, o casi: la silueta
    // tiene que leerse sobre la noche. Se admite algún detalle suelto: las aureolas del angelito y
    // del señor y las antenas del Alien Duce flotan sin contorno, y bajan la cuenta a ~57 %.
    for (const cuadro of f.cuadros) {
      let borde = 0;
      let entintado = 0;
      for (let y = 0; y < f.alto; y++)
        for (let x = 0; x < f.ancho; x++) {
          const c = cuadro[y]![x]!;
          if (c === '.') continue;
          const vecinos = [cuadro[y - 1]?.[x], cuadro[y + 1]?.[x], cuadro[y]![x - 1], cuadro[y]![x + 1]];
          if (vecinos.some((v) => v === undefined || v === '.')) {
            borde++;
            if (f.tintas[c] === 'tinta') entintado++;
          }
        }
      assert.ok(entintado / borde >= 0.55, `contorno flojo: ${entintado} de ${borde}`);
    }
  }
});

test('en las oleadas de un solo bicho la fila de arriba es otra silueta (UX-41 §4)', () => {
  for (const o of OLEADAS) {
    const ids = new Set(o.filas.map((e) => e.id));
    if (ids.size !== 1) continue;
    assert.notEqual(o.filas[0]!.figura, o.filas[1]!.figura, o.tema);
  }
});

test('la nave cabe en una celda y lleva la chapa, el rojo y la luz de adentro del bondi', () => {
  assert.ok(NAVE.ancho <= 16 && NAVE.alto <= 16);
  const usadas = new Set(NAVE.cuadros.flatMap((c) => [...c.join('')]).map((c) => NAVE.tintas[c]));
  for (const t of ['chapa', 'tinta', 'interior', 'rojo']) assert.ok(usadas.has(t as never), t);
});

test('el estallido marca el impacto por forma: silueta llena y después rayitas', () => {
  const e = estallido(NAVE);
  assert.equal(e.cuadros.length, 2);
  const tintas = new Set(e.cuadros.flatMap((c) => [...c.join('')]).filter((c) => c !== '.'));
  assert.deepEqual([...tintas].sort(), ['K', 'W']);
  const llenos = (c: readonly string[]) => [...c.join('')].filter((x) => x !== '.').length;
  const silueta = [...NAVE.cuadros[0]!.join('')].filter((x) => x !== '.').length;
  assert.equal(llenos(e.cuadros[0]!), silueta, 'el primero es la silueta entera');
  assert.ok(llenos(e.cuadros[1]!) < silueta, 'el segundo se deshace');
});

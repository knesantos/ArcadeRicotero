import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { TINTAS } from '../bondi/tintas.ts';
import * as F from './figuras.ts';
import { ALTO_BICHO, ANCHO_BICHO, FIGURAS as POR_NOMBRE, LEYENDA, NAVE, bichoDe, estallido, type Figura } from './figuras.ts';
import { ALTO_JEFE, ALTO_PARADA, ALTO_PASA, ALTO_ZUMBA, ANCHO_JEFE, ANCHO_PARADA, ANCHO_PASA, ANCHO_ZUMBA, ESTRIBOS, PARADA_ENTERA, PEDAZO, type Curva } from './mundo.ts';

const CURVA = JSON.parse(readFileSync('src/data/invaders.json', 'utf-8')) as Curva;
const OLEADAS = CURVA.oleadas;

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
  const enJuego = new Set(OLEADAS.flatMap((o) => o.filas.map((f) => bichoDe(f.figura))));
  assert.deepEqual([...enJuego].sort(), delDisco.map((b) => b.id).sort());
  for (const o of OLEADAS)
    for (const f of o.filas) assert.equal(BICHOS.find((b) => b.id === bichoDe(f.figura))?.tema, o.tema, f.figura);
});

test('cada figura que pide la curva está dibujada, y no sobra ninguna', () => {
  const pedidas = new Set(OLEADAS.flatMap((o) => o.filas.map((f) => f.figura)));
  assert.deepEqual([...pedidas].filter((p) => !(p in POR_NOMBRE)), []);
  assert.deepEqual(Object.keys(POR_NOMBRE).filter((n) => !pedidas.has(n)), []);
});

test('cada bicho: 12 a 14 nativos, dos cuadros de marcha y contorno en la tinta', () => {
  const bichos = new Set(Object.values(POR_NOMBRE));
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
    const ids = new Set(o.filas.map((f) => bichoDe(f.figura)));
    if (ids.size !== 1) continue;
    assert.ok(o.filas[0]!.figura.endsWith(':arriba'), o.tema);
    assert.notEqual(POR_NOMBRE[o.filas[0]!.figura], POR_NOMBRE[o.filas[1]!.figura], o.tema);
  }
});

test('la nave cabe en una celda y lleva la chapa, el rojo y la luz de adentro del bondi', () => {
  assert.ok(NAVE.ancho <= 16 && NAVE.alto <= 16);
  const usadas = new Set(NAVE.cuadros.flatMap((c) => [...c.join('')]).map((c) => NAVE.tintas[c]));
  for (const t of ['chapa', 'tinta', 'interior', 'rojo']) assert.ok(usadas.has(t as never), t);
});

test('el jefe mide lo que dice el mundo, y los estribos coinciden al espejarlo', () => {
  for (const f of [F.BONDI_JEFE, F.BONDI_JEFE_LUCES]) assert.deepEqual([f.ancho, f.alto], [ANCHO_JEFE, ALTO_JEFE]);
  assert.deepEqual([F.ZUMBA_JEFE.ancho, F.ZUMBA_JEFE.alto], [ANCHO_ZUMBA, ALTO_ZUMBA]);
  assert.equal(ESTRIBOS[0], ANCHO_JEFE - ANCHO_ZUMBA - ESTRIBOS[1]);
  // El aviso del ataque cambia el dibujo (las luces del techo), no solo el sonido.
  assert.notDeepEqual(F.BONDI_JEFE.cuadros[0], F.BONDI_JEFE_LUCES.cuadros[0]);
  assert.deepEqual(F.espejo(F.espejo(F.BONDI_JEFE)).cuadros, F.BONDI_JEFE.cuadros);
});

test('la parada y el bondi que pasa miden lo que dice el mundo, y no hay pedazo invisible', () => {
  assert.deepEqual([F.PARADA.ancho, F.PARADA.alto], [ANCHO_PARADA, ALTO_PARADA]);
  assert.deepEqual([F.BONDI_PASA.ancho, F.BONDI_PASA.alto], [ANCHO_PASA, ALTO_PASA]);
  const dibujo = F.PARADA.cuadros[0]!;
  PARADA_ENTERA.forEach((entero, i) => {
    const x = (i % (ANCHO_PARADA / PEDAZO)) * PEDAZO;
    const y = Math.floor(i / (ANCHO_PARADA / PEDAZO)) * PEDAZO;
    const pintado = [dibujo[y]!.slice(x, x + PEDAZO), dibujo[y + 1]!.slice(x, x + PEDAZO)].join('').replace(/\./g, '');
    assert.equal(pintado.length > 0, entero, `pedazo ${i}`);
  });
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

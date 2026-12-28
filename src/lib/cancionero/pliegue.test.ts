import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cargar, type Cancionero } from './banco.ts';
import { renglonDeAcordes } from './acordes.ts';
import { celdasDeMarcas, celdasDeTrozos, escribirCeldas, partir, SANGRIA, ubicar } from './pliegue.ts';
import { limpiarRenglon } from './renglon.ts';
import { pintarTema } from './vista.ts';

const temas = cargar(JSON.parse(readFileSync('src/data/cancionero.json', 'utf8')) as Cancionero);
const versos = temas.flatMap((t) =>
  pintarTema(t).flatMap((s) => s.bloques.flatMap((b) => (b.clase === 'verso' ? [{ t, b }] : []))),
);

test('un verso que entra no se toca', () => {
  const arriba = ubicar(celdasDeMarcas([['Am', 0], ['G', 8]]));
  assert.deepEqual(partir(arriba, 'Hola que tal', 40), [{ arriba, abajo: 'Hola que tal' }]);
});

test('el corte cae entre palabras y el acorde viaja con su sílaba', () => {
  const [uno, dos, ...resto] = partir(ubicar(celdasDeMarcas([['Am', 0], ['G', 15]])), 'Uno dos tres cuatro cinco', 14);
  assert.deepEqual(resto, []);
  assert.equal(uno!.abajo, 'Uno dos tres');
  assert.equal(dos!.abajo, '  cuatro cinco');
  assert.equal(dos!.arriba[0]!.col, 15 - 13 + SANGRIA);
  assert.equal(dos!.abajo[dos!.arriba[0]!.col], 'a');
});

test('en todo el cancionero, partido a 34 y a 41: no se pierde nada y cada acorde sigue sobre la misma letra', () => {
  assert.ok(versos.length > 2000, `solo ${versos.length}`);
  for (const columnas of [34, 41]) {
    for (const { t, b } of versos) {
      const arriba = ubicar(b.arriba);
      const tramos = partir(arriba, b.abajo, columnas);
      const junta = (s: string): string => s.replace(/\s+/g, '');
      assert.equal(junta(tramos.map((x) => x.abajo).join('')), junta(b.abajo), t.slug);
      assert.equal(tramos.flatMap((x) => x.arriba).length, arriba.length, t.slug);
      const bajo = (letra: string, col: number): string => (letra[col] ?? ' ');
      const antes = arriba.map((a) => bajo(b.abajo, a.col));
      assert.deepEqual(tramos.flatMap((x) => x.arriba.map((a) => bajo(x.abajo, a.col))), antes, `${t.slug}: ${b.abajo}`);
    }
  }
});

test('sin partir, el renglón sale igual que antes en los doce tonos', () => {
  for (const t of temas) {
    for (const s of t.secciones) {
      for (const l of s.lineas) {
        if (!l.acordes?.length) continue;
        for (let n = -6; n < 6; n++) {
          const antes = renglonDeAcordes(l.acordes, n, t.tono).map((c) => ' '.repeat(c.hueco) + c.acorde).join('');
          assert.equal(escribirCeldas(ubicar(celdasDeMarcas(l.acordes), n, t.tono)), antes);
        }
      }
    }
  }
});

test('lo que estaba pegado sigue pegado al transportar', () => {
  const celdas = celdasDeTrozos([
    { texto: '(', esAcorde: false },
    { texto: 'D', esAcorde: true },
    { texto: ')', esAcorde: false },
    { texto: '  ', esAcorde: false },
    { texto: 'G', esAcorde: true },
  ]);
  assert.equal(escribirCeldas(ubicar(celdas)), '(D)  G');
  assert.equal(escribirCeldas(ubicar(celdas, 1, 'Ab')), '(Eb) Ab');
});

test('lo que la fuente trae marcado y también escrito sale una sola vez, y el cartel no se pierde', () => {
  const de = (slug: string) => versos.filter((v) => v.t.slug === slug).map((v) => v.b);
  const intro = de('jijiji')[0]!;
  assert.equal(escribirCeldas(ubicar(intro.arriba)), '[Intro] Dm  A7(4)/E  Eº');
  assert.ok(intro.anotado);
  const golfo = de('queso-ruso').find((b) => b.abajo.startsWith('Pasó de moda'))!;
  assert.match(escribirCeldas(ubicar(golfo.arriba)), /^B {2}-C#m\s+B -C#m$/);
});

test('ningún texto del cancionero se pierde al pintarlo', () => {
  const junta = (s: string): string => s.replace(/\s+/g, '');
  for (const t of temas) {
    const pintado = junta(
      pintarTema(t)
        .flatMap((s) => s.bloques.map((b) => (b.clase === 'verso' ? escribirCeldas(ubicar(b.arriba)) + b.abajo : b.clase === 'tablatura' ? b.renglones.join('') : b.texto)))
        .join(''),
    );
    let desde = 0;
    for (const l of t.secciones.flatMap((s) => s.lineas)) {
      const pedazo = junta(limpiarRenglon((l.texto ?? '').trimEnd(), l.t === 'letra', l.acordes).texto);
      const lugar = pintado.indexOf(pedazo, desde);
      assert.ok(lugar >= 0, `${t.slug}: ${l.texto}`);
      desde = lugar + pedazo.length;
    }
  }
});

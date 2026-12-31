import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { transportar } from './acordes.ts';
import { nombreHablado, notasDe, posicionesDe, type Posicion } from './posiciones.ts';
import { describir, diagrama, rotulo } from './diagrama.ts';

const banco = JSON.parse(readFileSync('src/data/cancionero.json', 'utf8')) as {
  temas: { acordesUsados: string[] }[];
};
const DEL_BANCO = [...new Set(banco.temas.flatMap((t) => t.acordesUsados))];
/** Lo que puede aparecer en pantalla: cada acorde del cancionero, en los doce tonos. */
const TODOS = [...new Set(DEL_BANCO.flatMap((a) => Array.from({ length: 12 }, (_, s) => transportar(a, s))))];

const escrita = (p: Posicion): string => p.trastes.map((t) => t ?? 'x').join(' ').replace(/ /g, p.trastes.some((t) => (t ?? 0) > 9) ? ' ' : '');

test('lo primero que se muestra es la forma que enseña cualquiera', () => {
  const canon: Record<string, string> = {
    C: 'x32010', D: 'xx0232', E: '022100', F: '133211', G: '320003', A: 'x02220', B: 'x24442',
    Bb: 'x13331', 'C#': 'x46664', 'F#': '244322', Ab: '466544', Eb: 'x68886',
    Am: 'x02210', Bm: 'x24432', Cm: 'x35543', 'C#m': 'x46654', Dm: 'xx0231', Em: '022000',
    'F#m': '244222', Fm: '133111', Gm: '355333', Bbm: 'x13321',
    A7: 'x02020', B7: 'x21202', C7: 'x32310', D7: 'xx0212', E7: '020100', F7: '131211', G7: '320001',
    'F#7': '242322', Am7: 'x02010', Bm7: 'x24232', Dm7: 'xx0211', Em7: '020000', Gm7: '353333',
    Dsus4: 'xx0233', 'D/F#': '200232', E5: '022xxx', A5: 'x022xx', G5: '355xxx', D5: 'xx023x', C5: 'x355xx',
    C9: 'x32030', 'Eº': '012020', 'F#m7(5-)': '202210',
  };
  for (const [acorde, forma] of Object.entries(canon)) {
    assert.equal(escrita(posicionesDe(acorde)[0]!), forma, acorde);
  }
});

test('los dedos de las formas conocidas son los de siempre', () => {
  const dedos = (a: string): string => posicionesDe(a)[0]!.dedos.map((d) => d ?? '-').join('');
  assert.equal(dedos('G'), '21---3');
  assert.equal(dedos('C'), '-32-1-');
  assert.equal(dedos('D'), '---132');
  assert.equal(dedos('F'), '134211');
  assert.equal(dedos('Bm'), '-13421');
  assert.equal(dedos('B7'), '-213-4');
});

test('ningún acorde del cancionero se queda sin dibujo, tampoco transportado', () => {
  for (const a of TODOS) {
    assert.ok(posicionesDe(a).length >= 2, `${a}: ${posicionesDe(a).length} variantes`);
    assert.ok(nombreHablado(a), `${a} no se sabe decir`);
  }
});

test('cada variante suena al acorde, con el bajo que corresponde', () => {
  // Las notas se cuentan acá de nuevo, desde la afinación, sin usar las del motor.
  const NOTAS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const suenan = (p: Posicion): string[] =>
    p.trastes.flatMap((t, i) => (t === null ? [] : [NOTAS[([4, 9, 2, 7, 11, 4][i]! + t) % 12]!]));
  const casos: Record<string, string[]> = {
    G: ['G', 'B', 'D'], 'F#m': ['F#', 'A', 'C#'], A7: ['A', 'C#', 'G'], C9: ['C', 'D', 'E'],
    'Eb/Ab': ['G#', 'D#', 'G', 'A#'], 'Dm7(5+)': ['D', 'F', 'A#', 'C'], 'Cº': ['C', 'D#', 'F#', 'A'],
    'F#7(11)': ['F#', 'B', 'E'], E5: ['E', 'B'],
  };
  for (const [acorde, notas] of Object.entries(casos)) {
    for (const p of posicionesDe(acorde)) {
      const s = suenan(p);
      for (const n of notas) assert.ok(s.includes(n), `${acorde} ${escrita(p)}: falta ${n}`);
      assert.equal(s[0], notas[0], `${acorde} ${escrita(p)}: el bajo`);
      const quinta = { A7: 'E', C9: 'G', 'F#7(11)': 'C#' }[acorde];
      for (const n of s) assert.ok(notas.includes(n) || n === quinta, `${acorde} ${escrita(p)}: sobra ${n}`);
    }
  }
});

test('todas las variantes se pueden tocar: cuatro dedos, cuatro trastes, sin repetirse', () => {
  for (const a of TODOS) {
    const vistas = new Set<string>();
    for (const p of posicionesDe(a)) {
      const donde = `${a} ${escrita(p)}`;
      const pisados = p.trastes.filter((t): t is number => !!t);
      assert.ok(Math.max(...pisados) - Math.min(...pisados) <= 3, `${donde}: no llega la mano`);
      p.trastes.forEach((t, i) => assert.equal(p.dedos[i] !== null, !!t, `${donde}: cuerda ${i} sin dedo`));
      // Un dedo pisa un solo lugar, salvo el índice acostado. Y a más traste, no menos dedo.
      for (let i = 0; i < 6; i++) {
        for (let j = i + 1; j < 6; j++) {
          const [d, e] = [p.dedos[i], p.dedos[j]];
          if (d == null || e == null) continue;
          if (d === e) assert.ok(d === 1 && p.cejilla && p.trastes[i] === p.trastes[j], `${donde}: dedo repetido`);
          if (p.trastes[i]! < p.trastes[j]!) assert.ok(d < e, `${donde}: dedos cruzados`);
        }
      }
      assert.ok(!vistas.has(escrita(p)), `${donde}: repetida`);
      vistas.add(escrita(p));
    }
  }
});

test('las notas se escriben como corresponde al acorde', () => {
  const notas = (a: string): string[] => [...new Set(notasDe(a, posicionesDe(a)[0]!).filter((n) => n !== null))].sort();
  assert.deepEqual(notas('Gm'), ['Bb', 'D', 'G']);
  assert.deepEqual(notas('F'), ['A', 'C', 'F']);
  assert.deepEqual(notas('D/F#'), ['A', 'D', 'F#']);
  assert.deepEqual(notas('E'), ['B', 'E', 'G#']);
});

test('el nombre se dice entero', () => {
  assert.equal(nombreHablado('G'), 'Sol mayor');
  assert.equal(nombreHablado('F#m7'), 'Fa sostenido menor séptima');
  assert.equal(nombreHablado('D/F#'), 'Re mayor, con Fa sostenido en el bajo');
  assert.equal(nombreHablado('Bb5'), 'Si bemol con quinta');
});

test('lo que no se sabe leer no se dibuja: sin posición antes que con una inventada', () => {
  assert.deepEqual(posicionesDe('N.C.'), []);
  assert.deepEqual(posicionesDe('G13(b9)'), []);
  assert.equal(nombreHablado('G13(b9)'), null);
});

test('el dibujo muestra un dedo por cuerda pisada y dice dónde arranca', () => {
  const sol = posicionesDe('G')[0]!;
  const svg = diagrama('G', sol, { notas: true });
  assert.equal((svg.match(/r="8\.6"/g) ?? []).length, 3);
  assert.match(describir(sol), /^sexta en el traste 3 con el mayor; quinta en el traste 2 con el índice; cuarta al aire/);
  assert.equal(rotulo(sol), 'Al aire');

  const fa = posicionesDe('F')[0]!;
  assert.equal(rotulo(fa), 'Cejilla en 1');
  // Cuatro dedos: la cejilla y tres puntas.
  assert.equal((diagrama('F', fa).match(/r="8\.6"/g) ?? []).length, 3);
});

test('ningún dedo cae afuera del dibujo', () => {
  for (const a of TODOS) {
    for (const p of posicionesDe(a)) {
      for (const [, cy] of diagrama(a, p).matchAll(/cy="([\d.]+)" r="8\.6"/g)) {
        assert.ok(Number(cy) > 21 && Number(cy) < 121, `${a} ${escrita(p)}: dedo en ${cy}`);
      }
    }
  }
});

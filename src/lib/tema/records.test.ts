import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  anotar,
  claveTabla,
  comparar,
  girar,
  leerTabla,
  limpiarIniciales,
  puestoDe,
  renombrar,
  ultimasIniciales,
  CLAVE_INICIALES,
  INICIALES_DE_FABRICA,
  LUGARES,
  type Marca,
} from './records.ts';

/** Un `localStorage` de mentira. */
function caja(): Map<string, string> & { getItem(k: string): string | null; setItem(k: string, v: string): void } {
  const m = new Map<string, string>() as Map<string, string> & {
    getItem(k: string): string | null;
    setItem(k: string, v: string): void;
  };
  m.getItem = (k) => m.get(k) ?? null;
  m.setItem = (k, v) => void m.set(k, v);
  return m;
}

let n = 0;
const marca = (puntos: number, ms: number, extra: Partial<Marca> = {}): Marca => ({
  id: `m${n++}`,
  iniciales: 'AAA',
  puntos,
  ms,
  aciertos: 1,
  temas: 4,
  cuando: 1000 + n,
  ...extra,
});

test('manda el puntaje y el reloj desempata, al milisegundo', () => {
  const lenta = marca(400, 9_412);
  const rapida = marca(400, 9_411);
  const pocos = marca(380, 5_000);
  assert.deepEqual([pocos, lenta, rapida].sort(comparar), [rapida, lenta, pocos]);
});

test('si empatan hasta el milisegundo, queda arriba la mas vieja', () => {
  const vieja = marca(400, 9_000, { cuando: 1 });
  const nueva = marca(400, 9_000, { cuando: 2 });
  assert.deepEqual([nueva, vieja].sort(comparar), [vieja, nueva]);
});

test('sin aciertos no se entra, aunque la tabla este vacia', () => {
  assert.equal(puestoDe([], marca(0, 1_000)), null);
  const g = caja();
  assert.deepEqual(anotar(g, null, marca(0, 1_000)), { tabla: [], puesto: null });
  assert.equal(g.size, 0);
});

test('anota en su puesto y la tabla no pasa de diez', () => {
  const g = caja();
  for (let i = 0; i < LUGARES; i++) anotar(g, null, marca(100, 10_000 + i));
  assert.equal(leerTabla(g, null).length, LUGARES);

  // Una mas lenta que todas no entra.
  assert.equal(anotar(g, null, marca(100, 99_000))?.puesto, null);
  // Una mas rapida entra tercera y empuja afuera a la ultima.
  const r = anotar(g, null, marca(100, 10_001));
  assert.equal(r?.puesto, 3);
  assert.equal(r?.tabla.length, LUGARES);
  assert.equal(leerTabla(g, null).at(-1)?.ms, 10_008);
});

test('una tabla por pozo', () => {
  const g = caja();
  anotar(g, 'oktubre', marca(100, 5_000));
  assert.equal(leerTabla(g, 'oktubre').length, 1);
  assert.equal(leerTabla(g, null).length, 0);
  assert.notEqual(claveTabla('oktubre'), claveTabla(null));
});

test('renombrar cambia esa fila y recuerda las letras para la proxima', () => {
  const g = caja();
  const m = marca(100, 5_000);
  anotar(g, null, m);
  anotar(g, null, marca(80, 4_000));
  const tabla = renombrar(g, null, m.id, 'sñ1');
  assert.equal(tabla.find((x) => x.id === m.id)?.iniciales, 'SÑ1');
  assert.equal(tabla.filter((x) => x.iniciales === 'AAA').length, 1);
  assert.equal(g.getItem(CLAVE_INICIALES), 'SÑ1');
  assert.equal(ultimasIniciales(g), 'SÑ1');
});

test('las letras se limpian: mayuscula, del alfabeto, siempre tres', () => {
  assert.equal(limpiarIniciales('abc'), 'ABC');
  assert.equal(limpiarIniciales('ñu'), 'ÑUA');
  assert.equal(limpiarIniciales('a-b?c!d'), 'ABC');
  assert.equal(limpiarIniciales(''), 'AAA');
});

test('las flechas giran la letra como una rueda', () => {
  assert.equal(girar('A', 1), 'B');
  assert.equal(girar('N', 1), 'Ñ');
  assert.equal(girar('Ñ', 1), 'O');
  assert.equal(girar('A', -1), '9');
  assert.equal(girar('9', 1), 'A');
});

test('una tabla rota o ajena no rompe nada', () => {
  const g = caja();
  g.setItem(claveTabla(null), 'no es json');
  assert.deepEqual(leerTabla(g, null), []);
  g.setItem(claveTabla(null), JSON.stringify([{ id: 'x' }, marca(100, 3_000), 'basura']));
  assert.equal(leerTabla(g, null).length, 1);
});

test('sin localStorage no hay tabla y las letras son las de fabrica', () => {
  assert.equal(anotar(null, null, marca(100, 1_000)), null);
  assert.deepEqual(leerTabla(null, null), []);
  assert.equal(ultimasIniciales(null), INICIALES_DE_FABRICA);
  const roto = {
    getItem(): string | null {
      throw new Error('negado');
    },
    setItem(): void {
      throw new Error('negado');
    },
  };
  assert.equal(anotar(roto, null, marca(100, 1_000)), null);
  assert.equal(ultimasIniciales(roto), INICIALES_DE_FABRICA);
});

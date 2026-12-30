import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

import type { Calendario } from './calendario.ts';
import { contextoDeLaSalida } from './salida-contexto.ts';
import { validarSalida, textosDeLaSalida, type Salida } from './salida.ts';

const salida = JSON.parse(readFileSync('Docs/DIFUSION/salida.json', 'utf-8')) as Salida;
const cal = JSON.parse(readFileSync('Docs/DIFUSION/calendario.json', 'utf-8')) as Calendario;
const contexto = contextoDeLaSalida(cal);

test('DIF-03: la salida valida contra los topes de cada red y la voz', () => {
  assert.deepEqual(validarSalida(salida, contexto), []);
});

test('DIF-04: el reel de la salida está en el calendario y el descartado no sale', () => {
  const reel = cal.posteos.find((p) => p.id === 'DIF-27');
  assert.equal(reel?.pieza.video, 'redes/DIF-27.mp4');
  assert.equal(cal.posteos.find((p) => p.id === 'DIF-18')?.estado, 'descartado');
});

test('DIF-03: el hilo pega reels del calendario o piezas impresas de la salida', () => {
  for (const t of salida.hilo.tuits) {
    if (!t.pieza) continue;
    const reel = /^redes\/(DIF-\d+)\.mp4$/.exec(t.pieza);
    assert.ok(reel || /^redes\/salida\/jugadores-\d+\.jpg$/.test(t.pieza), `pieza desconocida: ${t.pieza}`);
    if (reel) assert.ok(contexto.idsDelCalendario.has(reel[1]), `${reel[1]} no está en el calendario`);
    else {
      const n = Number(/(\d+)\.jpg$/.exec(t.pieza)![1]);
      assert.ok(n <= salida.jugadores.lista.length + 2, `${t.pieza}: el carrusel no tiene esa lámina`);
    }
  }
});

test('DIF-04: los jugadores son cuatro bestias distintas, cada una con su juego', () => {
  const ls = salida.jugadores.lista;
  assert.equal(new Set(ls.map((p) => p.bestia)).size, ls.length);
  assert.equal(new Set(ls.map((p) => p.juego)).size, ls.length);
});

test('DIF-03: el validador ve los problemas de siempre', () => {
  const mala: Salida = {
    ...salida,
    perfil: { ...salida.perfil, x: { ...salida.perfil.x, usuario: 'fichin.ricotero.oficial', bio: 'x'.repeat(161) } },
    adelanto: { ...salida.adelanto, fecha: '2026-11-20T19:00:00-03:00' },
    jugadores: { ...salida.jugadores, lista: [{ ...salida.jugadores.lista[0], bestia: 'el-unicornio', apuro: 7 }] },
    relevo: { ...salida.relevo, texto: 'Ahora estamos en otra cuenta!' },
  };
  const malos = validarSalida(mala, contexto).join('\n');
  for (const esperado of ['usuario inválido', 'tope 160', 'antes que la salida', 'de dos a cuatro', 'bestia con retrato', 'apuro va de 0 a 5', 'nombra la cuenta nueva', 'exclamación'])
    assert.match(malos, new RegExp(esperado));
});

test('DIF-03: los textos visibles salen sin enlaces ni usuarios', () => {
  const t = textosDeLaSalida(salida);
  assert.ok(t.length > 20);
  assert.ok(t.every((s) => !/https?:\/\/|@\w/.test(s)));
});

test('DIF-04: las piezas impresas de la salida están', () => {
  const n = salida.jugadores.lista.length + 2;
  const faltan = [
    'adelanto-feed', 'adelanto-historia',
    ...Array.from({ length: n }, (_, i) => `jugadores-${i + 1}`),
    ...Array.from({ length: n }, (_, i) => `jugador-historia-${i + 1}`),
  ].map((f) => `public/redes/salida/${f}.jpg`).filter((f) => !existsSync(f));
  assert.deepEqual(faltan, []);
});

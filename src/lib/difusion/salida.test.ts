import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

import type { Calendario } from './calendario.ts';
import { conRecorteReal } from '../sitio/arte.ts';
import { validarSalida, textosDeLaSalida, type Salida } from './salida.ts';

const salida = JSON.parse(readFileSync('Docs/DIFUSION/salida.json', 'utf-8')) as Salida;
const cal = JSON.parse(readFileSync('Docs/DIFUSION/calendario.json', 'utf-8')) as Calendario;
const quiz = JSON.parse(readFileSync('src/data/quiz.json', 'utf-8')) as { items: Array<{ id: string; estado: string }> };
const listos = new Set(quiz.items.filter((q) => q.estado === 'listo').map((q) => q.id));
const idsDelCalendario = new Set(cal.posteos.map((p) => p.id));

test('DIF-03: la salida valida contra los topes de cada red y la voz', () => {
  assert.deepEqual(validarSalida(salida, listos, idsDelCalendario), []);
});

test('DIF-03: lo que la salida pega existe en public/', () => {
  const arte = [...salida.carrusel.laminas, ...salida.historias.cuadros].flatMap((l) => (l.arte ? [`public/${l.arte}`] : []));
  assert.deepEqual(arte.filter((f) => !existsSync(f)), []);
});

test('DIF-03: ninguna pieza usa un dibujo de repuesto que ya tiene recorte real', () => {
  // El portal cambia, por ejemplo, el lobo dibujado por el recortado (`conRecorteReal`); la salida tiene que mostrar el mismo.
  const arte = [...salida.carrusel.laminas, ...salida.historias.cuadros].flatMap((l) => (l.arte ? [`/${l.arte}`] : []));
  assert.deepEqual(arte.filter((r) => conRecorteReal(r) !== r), []);
});

test('DIF-03: el hilo pega piezas de la salida o reels del calendario', () => {
  for (const t of salida.hilo.tuits) {
    if (!t.pieza) continue;
    const reel = /^redes\/(DIF-\d+)\.mp4$/.exec(t.pieza);
    const lamina = /^redes\/salida\/carrusel-(\d+)\.jpg$/.exec(t.pieza);
    assert.ok(reel || lamina, `pieza desconocida: ${t.pieza}`);
    if (reel) assert.ok(idsDelCalendario.has(reel[1]), `${reel[1]} no está en el calendario`);
    if (lamina) assert.ok(Number(lamina[1]) <= salida.carrusel.laminas.length, `${t.pieza}: el carrusel no tiene esa lámina`);
  }
});

test('DIF-03: el validador ve los problemas de siempre', () => {
  const mala: Salida = {
    ...salida,
    perfil: { ...salida.perfil, x: { ...salida.perfil.x, usuario: 'fichin.ricotero.oficial', bio: 'x'.repeat(161) } },
    carrusel: { ...salida.carrusel, laminas: [{ disco: 'oktubre', titulo: 'uno dos tres cuatro cinco seis siete ocho nueve', bajada: 'b' }] },
    relevo: { ...salida.relevo, texto: 'Ahora estamos en otra cuenta!' },
  };
  const malos = validarSalida(mala, listos, idsDelCalendario).join('\n');
  for (const esperado of ['usuario inválido', 'tope 160', 'de 2 a 20', 'ocho palabras', 'nombra la cuenta nueva', 'exclamación'])
    assert.match(malos, new RegExp(esperado));
});

test('DIF-03: los textos visibles salen sin enlaces ni usuarios', () => {
  const t = textosDeLaSalida(salida);
  assert.ok(t.length > 20);
  assert.ok(t.every((s) => !/https?:\/\/|@\w/.test(s)));
});

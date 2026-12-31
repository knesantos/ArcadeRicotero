import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import {
  HOLGURA_MS,
  PISO_MS_POR_TEMA,
  POZO_TODOS,
  inicialesValidas,
  juzgar,
  pozoDe,
  pozoValido,
  temasValidos,
} from './global.ts';
import { catalogo, type Manifiesto } from './catalogo.ts';
import worker from '../../../servicios/tabla-global/src/index.ts';

const DISCO_DE: Record<string, string> = JSON.parse(readFileSync('servicios/tabla-global/src/pozo.json', 'utf-8'));
const SLUGS = Object.keys(DISCO_DE);

test('el Worker sabe los mismos temas que el juego: pozo.json al dia con el catalogo', () => {
  // Si entra un tema nuevo y nadie regenera la lista, la vuelta que lo trae no se anota nunca.
  const manifiesto = JSON.parse(readFileSync('src/data/adivinar-tema.json', 'utf-8')) as Manifiesto;
  const esperado = Object.fromEntries(
    catalogo(manifiesto).temas.filter((t) => t.jugable).map((t) => [t.slug, t.disco]).sort(),
  );
  assert.deepEqual(DISCO_DE, esperado, 'corré `node scripts/tabla-global.mjs pozo` y volvé a desplegar el Worker');
});

test('el pozo: todos o un disco que existe', () => {
  assert.equal(pozoDe(null), POZO_TODOS);
  assert.equal(pozoValido(POZO_TODOS, DISCO_DE), POZO_TODOS);
  assert.equal(pozoValido('gulp', DISCO_DE), 'gulp');
  assert.equal(pozoValido('no-existe', DISCO_DE), null);
  assert.equal(pozoValido(7, DISCO_DE), null);
});

test('los temas: cuatro distintos, del pozo', () => {
  const gulp = SLUGS.filter((s) => DISCO_DE[s] === 'gulp').slice(0, 4);
  assert.deepEqual(temasValidos(gulp, 'gulp', DISCO_DE), gulp);
  assert.deepEqual(temasValidos(gulp, POZO_TODOS, DISCO_DE), gulp);
  assert.equal(temasValidos(gulp.slice(0, 3), 'gulp', DISCO_DE), null);
  assert.equal(temasValidos([gulp[0], gulp[0], gulp[1], gulp[2]], 'gulp', DISCO_DE), null);
  const otro = SLUGS.find((s) => DISCO_DE[s] !== 'gulp')!;
  assert.equal(temasValidos([...gulp.slice(0, 3), otro], 'gulp', DISCO_DE), null);
  assert.equal(temasValidos([...gulp.slice(0, 3), 'inventado'], POZO_TODOS, DISCO_DE), null);
});

test('un disco con menos de cuatro temas juega una vuelta mas corta, y se anota igual', async () => {
  const cordero = SLUGS.filter((s) => DISCO_DE[s] === 'cordero-atado');
  assert.ok(cordero.length > 0 && cordero.length < 4, 'Cordero atado tiene menos de cuatro temas con audio');
  assert.deepEqual(temasValidos(cordero, 'cordero-atado', DISCO_DE), cordero);
  assert.equal(temasValidos(cordero.slice(0, 1), 'cordero-atado', DISCO_DE), null, 'ni una menos de las que tiene');
  const env = baseDePrueba();
  const { r, json } = await jugar(env, cordero.map(() => 1), cordero.map(() => 2000), 'COR', 'cordero-atado');
  assert.equal(r.status, 200);
  assert.equal(json.tabla![0]!.puntos, 100 * cordero.length);
});

test('las letras: tres del alfabeto del fichin, sin completar nada', () => {
  assert.equal(inicialesValidas('LÑB'), 'LÑB');
  assert.equal(inicialesValidas('A1Z'), 'A1Z');
  assert.equal(inicialesValidas('ab'), null);
  assert.equal(inicialesValidas('abc'), null);
  assert.equal(inicialesValidas('<b>'), null);
  assert.equal(inicialesValidas(123), null);
});

test('juzgar: los puntos los cuenta el servidor, con la escalera', () => {
  const v = juzgar({ pasos: [1, 1, 2, 0], ms: [3000, 2500, 4000, 9000], iniciales: 'LOB' }, 60_000);
  assert.deepEqual(v, { ok: true, puntos: 280, ms: 18_500, aciertos: 3, iniciales: 'LOB' });
});

test('juzgar: nadie anota mas rapido que el reloj del servidor', () => {
  const pedido = { pasos: [1, 1, 1, 1], ms: [2000, 2000, 2000, 2000], iniciales: 'AAA' };
  assert.equal(juzgar(pedido, 8000 - HOLGURA_MS).ok, true);
  assert.equal(juzgar(pedido, 8000 - HOLGURA_MS - 1).ok, false);
});

test('juzgar: el piso por tema, los pasos de la escalera y cero puntos', () => {
  const base = { pasos: [1, 1, 1, 1], ms: [2000, 2000, 2000, 2000], iniciales: 'AAA' };
  assert.equal(juzgar({ ...base, ms: [PISO_MS_POR_TEMA - 1, 2000, 2000, 2000] }, 60_000).ok, false);
  assert.equal(juzgar({ ...base, ms: [2000.5, 2000, 2000, 2000] }, 60_000).ok, false);
  assert.equal(juzgar({ ...base, pasos: [7, 1, 1, 1] }, 60_000).ok, false);
  assert.equal(juzgar({ ...base, pasos: [1, 1, 1] }, 60_000).ok, false);
  assert.equal(juzgar({ ...base, pasos: [0, 0, 0, 0] }, 60_000).ok, false);
  assert.equal(juzgar({ ...base, iniciales: 'aa' }, 60_000).ok, false);
  assert.equal(juzgar(null, 60_000).ok, false);
});

/* ------------------------------------------------------------------
   El Worker entero, contra una base SQLite en memoria que habla como D1
   ------------------------------------------------------------------ */

function baseDePrueba() {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync('servicios/tabla-global/schema.sql', 'utf-8'));
  const stmt = (sql: string, args: unknown[] = []) => ({
    bind: (...v: unknown[]) => stmt(sql, v),
    first: async () => (db.prepare(sql).get(...(args as never[])) as unknown) ?? null,
    all: async () => ({ results: db.prepare(sql).all(...(args as never[])) }),
    run: async () => db.prepare(sql).run(...(args as never[])),
  });
  return { DB: { prepare: (sql: string) => stmt(sql), batch: async (s: Array<{ run(): Promise<unknown> }>) => { for (const x of s) await x.run(); } }, db };
}

const SITIO = 'https://fichinricotero.com.ar';
const pedir = (env: unknown, metodo: string, ruta: string, cuerpo?: unknown, origen: string | null = SITIO) =>
  worker.fetch(
    new Request(`https://tabla.test${ruta}`, {
      method: metodo,
      headers: { 'Content-Type': 'application/json', ...(origen ? { Origin: origen } : {}) },
      ...(cuerpo === undefined ? {} : { body: JSON.stringify(cuerpo) }),
    }),
    env as never,
  );

/** Abre una vuelta, corre el reloj del servidor y la cierra. */
async function jugar(env: ReturnType<typeof baseDePrueba>, pasos: number[], ms: number[], letras = 'AAA', pozo = POZO_TODOS) {
  const temas = SLUGS.filter((s) => pozo === POZO_TODOS || DISCO_DE[s] === pozo).slice(0, pasos.length);
  const { id } = (await (await pedir(env, 'POST', '/vuelta', { pozo, temas })).json()) as { id: string };
  // La vuelta arrancó hace un minuto: el reloj del servidor tiene que dar más que lo que se manda.
  env.db.prepare('UPDATE vueltas SET arranque = arranque - 60000 WHERE id = ?').run(id);
  const r = await pedir(env, 'POST', `/vuelta/${id}/cierre`, { pasos, ms, iniciales: letras });
  return { id, r, json: (await r.json()) as { puesto?: number; tabla?: Array<Record<string, unknown>>; error?: string } };
}

test('worker: una vuelta abierta y cerrada entra en la tabla, con su puesto y la marca de vos', async () => {
  const env = baseDePrueba();
  await jugar(env, [1, 1, 1, 1], [3000, 3000, 3000, 3000], 'SCA');
  const { r, json } = await jugar(env, [1, 1, 1, 1], [2000, 2000, 2000, 3412], 'LOB');
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('Access-Control-Allow-Origin'), SITIO);
  assert.equal(json.puesto, 1);
  assert.deepEqual(json.tabla![0], { iniciales: 'LOB', puntos: 400, ms: 9412, aciertos: 4, vos: true });
  assert.equal(json.tabla![1]!.iniciales, 'SCA');
  assert.equal('vos' in json.tabla![1]!, false);
});

test('worker: manda el puntaje, desempata el reloj, y la tabla corta en diez', async () => {
  const env = baseDePrueba();
  for (let i = 0; i < 11; i++) await jugar(env, [1, 1, 1, 2], [2000 + i, 2000, 2000, 2000]);
  const { json } = await jugar(env, [1, 1, 1, 1], [9000, 9000, 9000, 9000], 'TOP');
  assert.equal(json.puesto, 1);
  const lenta = await jugar(env, [1, 1, 1, 2], [2050, 2000, 2000, 2000], 'ULT');
  assert.equal(lenta.json.puesto, 13);
  assert.equal(lenta.json.tabla!.length, 10);
  assert.equal(lenta.json.tabla!.some((f) => f.vos), false);
});

test('worker: una tabla por pozo', async () => {
  const env = baseDePrueba();
  await jugar(env, [1, 1, 1, 1], [2000, 2000, 2000, 2000], 'GUL', 'gulp');
  const todos = (await (await pedir(env, 'GET', `/tabla?pozo=${POZO_TODOS}`)).json()) as { tabla: unknown[] };
  const gulp = (await (await pedir(env, 'GET', '/tabla?pozo=gulp')).json()) as { tabla: unknown[] };
  assert.equal(todos.tabla.length, 0);
  assert.equal(gulp.tabla.length, 1);
});

test('worker: la vuelta se gasta al cerrar, y una trampa la gasta igual', async () => {
  const env = baseDePrueba();
  const { id } = await jugar(env, [1, 1, 1, 1], [2000, 2000, 2000, 2000]);
  const otra = await pedir(env, 'POST', `/vuelta/${id}/cierre`, { pasos: [1, 1, 1, 1], ms: [700, 700, 700, 700], iniciales: 'AAA' });
  assert.equal(otra.status, 410);
  const trampa = await jugar(env, [1, 1, 1, 1], [20_000, 20_000, 20_000, 20_000]);
  assert.equal(trampa.r.status, 422, 'ochenta segundos en una vuelta que lleva uno abierta');
  const reintento = await pedir(env, 'POST', `/vuelta/${trampa.id}/cierre`, { pasos: [1, 1, 1, 1], ms: [2000, 2000, 2000, 2000], iniciales: 'AAA' });
  assert.equal(reintento.status, 410);
});

test('worker: las letras se cambian con el numero de la vuelta, y nada mas', async () => {
  const env = baseDePrueba();
  const { id } = await jugar(env, [1, 1, 1, 1], [2000, 2000, 2000, 2000], 'AAA');
  const r = await pedir(env, 'POST', `/vuelta/${id}/letras`, { iniciales: 'LÑB' });
  const json = (await r.json()) as { tabla: Array<{ iniciales: string }> };
  assert.equal(json.tabla[0]!.iniciales, 'LÑB');
  assert.equal((await pedir(env, 'POST', `/vuelta/${'0'.repeat(32)}/letras`, { iniciales: 'XXX' })).status, 410);
  assert.equal((await pedir(env, 'POST', `/vuelta/${id}/letras`, { iniciales: '<i>' })).status, 400);
});

test('worker: solo el sitio escribe, y no se abre una vuelta con temas de otro pozo', async () => {
  const env = baseDePrueba();
  const temas = SLUGS.slice(0, 4);
  assert.equal((await pedir(env, 'POST', '/vuelta', { pozo: POZO_TODOS, temas }, 'https://otro.com')).status, 403);
  assert.equal((await pedir(env, 'POST', '/vuelta', { pozo: POZO_TODOS, temas }, null)).status, 403);
  assert.equal((await pedir(env, 'POST', '/vuelta', { pozo: 'gulp', temas: SLUGS.filter((s) => DISCO_DE[s] !== 'gulp').slice(0, 4) })).status, 400);
  assert.equal((await pedir(env, 'POST', '/vuelta', { pozo: POZO_TODOS, temas }, 'http://[::1]:4338')).status, 201);
  assert.equal((await pedir(env, 'POST', '/vuelta', { pozo: POZO_TODOS, temas }, 'https://fichin-ricotero-prueba.santiagocanedo123.workers.dev')).status, 201);
  assert.equal((await pedir(env, 'POST', '/vuelta', { pozo: POZO_TODOS, temas }, 'https://fichin-ricotero-prueba.otro.workers.dev')).status, 403);
  assert.equal((await pedir(env, 'GET', `/tabla?pozo=${POZO_TODOS}`, undefined, null)).status, 200, 'leer, cualquiera');
});

test('worker: no guarda nada de quien juega', () => {
  const esquema = readFileSync('servicios/tabla-global/schema.sql', 'utf-8').replace(/--.*$/gm, '');
  assert.doesNotMatch(esquema, /\b(ip|agente|user_agent|navegador|email|correo)\b/i);
  const codigo = readFileSync('servicios/tabla-global/src/index.ts', 'utf-8');
  assert.doesNotMatch(codigo, /CF-Connecting-IP|User-Agent/i);
});

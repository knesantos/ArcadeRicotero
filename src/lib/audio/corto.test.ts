import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bajarCorto, cortarCorto, esperaCorto, sonarCorto } from './corto.ts';

/** Una etiqueta que anota qué le hicieron sonar. */
const etiqueta = () => {
  const sono: string[] = [];
  const el = { src: '', loop: false, pause() {}, play() { sono.push(el.src); return Promise.resolve(); } };
  return { el: el as unknown as HTMLAudioElement, sono };
};
const red = (f: (url: string) => Promise<Response>) => {
  const pedidos: string[] = [];
  globalThis.fetch = ((u: string) => (pedidos.push(u), f(u))) as typeof fetch;
  return pedidos;
};
const bien = async () => new Response('mp3');

test('en el toque arranca el silencio y después el recorte, bajado de `/audio/` y no de la puerta', async () => {
  const pedidos = red(bien);
  const { el, sono } = etiqueta();
  const p = sonarCorto(el, '/audio/fragmentos/a.mp3');
  assert.equal(sono.length, 1, 'algo tiene que sonar antes de soltar el toque');
  assert.ok(esperaCorto(el) && el.loop);
  await p;
  assert.deepEqual(pedidos, ['/audio/fragmentos/a.mp3']);
  assert.match(el.src, /^blob:/);
  assert.ok(!esperaCorto(el) && !el.loop);
});

test('lo ya bajado suena en el mismo toque y sin volver a pedirse', () => {
  const pedidos = red(bien);
  const { el, sono } = etiqueta();
  void sonarCorto(el, '/audio/fragmentos/a.mp3');
  assert.equal(sono.length, 1);
  assert.ok(!esperaCorto(el));
  assert.equal(pedidos.length, 0);
});

test('si la bajada falla, prueba por la puerta', async () => {
  for (const [i, mala] of [async () => new Response('', { status: 500 }), async () => { throw new TypeError('red'); }].entries()) {
    red(mala);
    const { el } = etiqueta();
    await sonarCorto(el, `/audio/fragmentos/mal${i}.mp3`);
    assert.equal(el.src, `/suena/fragmentos/mal${i}.mp3`);
  }
});

test('lo que se cortó o se cambió mientras bajaba no suena', async () => {
  red(bien);
  const { el, sono } = etiqueta();
  const cortado = sonarCorto(el, '/audio/fragmentos/b.mp3');
  cortarCorto(el);
  await assert.rejects(cortado, { name: 'AbortError' });
  assert.equal(sono.length, 1);
  const viejo = sonarCorto(el, '/audio/fragmentos/c.mp3');
  const nuevo = sonarCorto(el, '/audio/fragmentos/d.mp3');
  await assert.rejects(viejo, { name: 'AbortError' });
  await nuevo;
  assert.equal(el.src, await bajarCorto('/audio/fragmentos/d.mp3'));
});

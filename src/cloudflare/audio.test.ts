import assert from 'node:assert/strict';
import { test } from 'node:test';
import worker, { leerTramo } from './audio.ts';

const ASSETS = {
  fetch: async (p: Request) =>
    !p.url.includes('/audio/') || p.url.endsWith('/no.mp3')
      ? new Response(null, { status: 404 })
      : new Response('0123456789', { headers: { ETag: '"a"', 'Cache-Control': 'public, max-age=9' } }),
};
const pedir = (headers: Record<string, string> = {}, ruta = '/suena/si.mp3') =>
  worker.fetch(new Request(`https://x.test${ruta}`, { headers }), { ASSETS });

test('el tramo se lee como lo piden los navegadores', () => {
  assert.deepEqual(leerTramo('bytes=0-1', 10), { desde: 0, hasta: 1 });
  assert.deepEqual(leerTramo('bytes=4-', 10), { desde: 4, hasta: 9 });
  assert.deepEqual(leerTramo('bytes=-3', 10), { desde: 7, hasta: 9 });
  assert.deepEqual(leerTramo('bytes=0-999', 10), { desde: 0, hasta: 9 });
  assert.equal(leerTramo('bytes=10-', 10), 'afuera');
  for (const raro of [null, 'bytes=-', 'bytes=5-2', 'bytes=0-1,4-5', 'lineas=0-1']) {
    assert.equal(leerTramo(raro, 10), null);
  }
});

test('con Range contesta 206 con el pedazo y la caché del archivo', async () => {
  const r = await pedir({ range: 'bytes=0-1' });
  assert.equal(r.status, 206);
  assert.equal(r.headers.get('content-range'), 'bytes 0-1/10');
  assert.equal(r.headers.get('cache-control'), 'public, max-age=9');
  assert.equal(await r.text(), '01');
});

test('el tramo sale bien aunque el archivo llegue en varios pedazos y diga cuánto mide', async () => {
  const pedazos = ['012', '3456', '789'];
  const enPartes = {
    fetch: async () =>
      new Response(new ReadableStream({ pull: (c) => (pedazos.length ? c.enqueue(new TextEncoder().encode(pedazos.shift())) : c.close()) }), {
        headers: { 'content-length': '10' },
      }),
  };
  const r = await worker.fetch(new Request('https://x.test/suena/a.mp3', { headers: { range: 'bytes=2-7' } }), { ASSETS: enPartes });
  assert.equal(r.headers.get('content-length'), '6');
  assert.equal(await r.text(), '234567');
});

test('sin Range, o con If-Range viejo, va entero; pasado el final, 416; lo que no está, 404', async () => {
  const entero = await pedir();
  assert.equal(entero.status, 200);
  assert.equal(entero.headers.get('accept-ranges'), 'bytes');
  assert.equal((await pedir({ range: 'bytes=0-1', 'if-range': '"viejo"' })).status, 200);
  assert.equal((await pedir({ range: 'bytes=50-' })).status, 416);
  assert.equal((await pedir({ range: 'bytes=0-1' }, '/suena/no.mp3')).status, 404);
});

test('solo atiende la puerta del <audio>, y la lleva a /audio/', async () => {
  assert.equal((await pedir({}, '/audio/si.mp3')).status, 404);
  assert.equal((await pedir({}, '/suenan/si.mp3')).status, 404);
  assert.equal(await (await pedir({}, '/suena/temas/si.mp3')).text(), '0123456789');
});

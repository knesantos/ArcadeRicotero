import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import vm from 'node:vm';
import { armarLista, audioApagado } from '../../integraciones/sin-conexion.ts';

const GUARDIAN = readFileSync('src/integraciones/guardian.js', 'utf-8');

test('la pantalla que baja y el guardián que sirve usan la misma copia', () => {
  const nombre = (s: string): string | undefined => /const COPIA = '([^']+)'/.exec(s)?.[1];
  assert.ok(nombre(GUARDIAN));
  assert.equal(nombre(GUARDIAN), nombre(readFileSync('src/scripts/llevatelo.ts', 'utf-8')));
});

test('la lista sigue lo que nombra cada pantalla, y deja afuera los temas enteros', () => {
  const salida = mkdtempSync(join(tmpdir(), 'fichin-'));
  const poner = (ruta: string, texto: string | Buffer): void => {
    mkdirSync(dirname(join(salida, ruta)), { recursive: true });
    writeFileSync(join(salida, ruta), texto);
  };
  try {
    poner('index.html', '<a href="/redondopedia/">x</a>');
    poner('redondopedia/index.html', '<img src="/arte/solo-de-aca.png">');
    poner('arte/solo-de-aca.png', 'x');
    poner('juegos/uno/index.html', '<link href="/_astro/a.css"><script src="/_astro/a.js"></script>');
    poner('_astro/a.css', '@font-face{src:url(/fuentes/f.woff2)}');
    poner('_astro/a.js', 'import"./b.js";const t="/audio/temas/largo.mp3"');
    poner('_astro/b.js', 'const d=["_astro/c.js"]');
    poner('_astro/c.js', '');
    poner('fuentes/f.woff2', 'f');
    poner('audio/temas/largo.mp3', Buffer.alloc(3_000_000));
    // Nadie lo nombra entero: el juego arma la ruta con el nombre del tema.
    poner('audio/fragmentos/jijiji.mp3', 'ji');
    poner('tapas/pasadas/gulp-clave.png', 'g');
    assert.deepEqual(
      armarLista(salida).map(([ruta]) => ruta),
      [
        '/',
        '/_astro/a.css',
        '/_astro/a.js',
        '/_astro/b.js',
        '/_astro/c.js',
        '/audio/fragmentos/jijiji.mp3',
        '/fuentes/f.woff2',
        '/juegos/uno/',
        '/tapas/pasadas/gulp-clave.png',
      ],
    );
  } finally {
    rmSync(salida, { recursive: true, force: true });
  }
});

test('con el nivel de por fuera apagado no se bajan sus temas (D-109)', () => {
  const apagado = audioApagado(false);
  assert.ok(apagado.has('/audio/fragmentos/black-russian.mp3'));
  assert.ok(!apagado.has('/audio/fragmentos/jijiji.mp3'), 'los de la banda se bajan siempre');
  assert.equal(audioApagado(true).size, 0, 'prendido, entran todos');

  const salida = mkdtempSync(join(tmpdir(), 'fichin-'));
  try {
    mkdirSync(join(salida, 'juegos'), { recursive: true });
    mkdirSync(join(salida, 'audio/fragmentos'), { recursive: true });
    for (const s of ['jijiji', 'black-russian']) writeFileSync(join(salida, `audio/fragmentos/${s}.mp3`), s);
    assert.deepEqual(armarLista(salida, apagado).map(([ruta]) => ruta), ['/audio/fragmentos/jijiji.mp3']);
  } finally {
    rmSync(salida, { recursive: true, force: true });
  }
});

/** El guardián corrido afuera del navegador, con la red cortada y una copia de mentira. */
function sinRed(lista: ReadonlyArray<readonly [string, string]>, guardado: Record<string, string>) {
  const oyentes: Record<string, (e: unknown) => void> = {};
  const copia = { match: async (k: string) => (k in guardado ? new Response(guardado[k]) : undefined) };
  vm.runInNewContext(GUARDIAN.replace('__LISTA__;', `${JSON.stringify(lista)};`), {
    self: { location: { origin: 'https://x' }, addEventListener: (t: string, f: (e: unknown) => void) => (oyentes[t] = f) },
    caches: { open: async () => copia },
    fetch: async () => {
      throw new TypeError('sin red');
    },
    URL, Response, Map, Set, Promise, setTimeout: () => 0,
  });
  return async (ruta: string, mode: string, rango?: string): Promise<Response | null> => {
    let respuesta: Promise<Response> | null = null;
    oyentes.fetch!({
      request: { method: 'GET', url: `https://x${ruta}`, mode, headers: new Headers(rango ? { range: rango } : {}) },
      respondWith: (r: Promise<Response>) => (respuesta = r),
    });
    return respuesta;
  };
}

test('sin red: el juego bajado se abre, con parámetros o sin la barra del final', async () => {
  const pedir = sinRed([['/juegos/uno/', 'h1'], ['/sin-senal/', 'h2']], { '/juegos/uno/?h=h1': 'el juego', '/sin-senal/?h=h2': 'no hay' });
  assert.equal(await (await pedir('/juegos/uno/?disco=gulp', 'navigate'))!.text(), 'el juego');
  assert.equal(await (await pedir('/juegos/uno', 'navigate'))!.text(), 'el juego');
  assert.equal(await (await pedir('/redondopedia/', 'navigate'))!.text(), 'no hay');
});

test('sin red: lo que no está en la lista no se toca', async () => {
  assert.equal(await sinRed([], {})('/audio/temas/gualicho.mp3', 'no-cors'), null);
});

test('un audio pedido por pedazos vuelve cortado, como lo exige Safari', async () => {
  const pedir = sinRed([['/a.mp3', 'h']], { '/a.mp3?h=h': '0123456789' });
  const r = (await pedir('/a.mp3', 'no-cors', 'bytes=2-5'))!;
  assert.equal(r.status, 206);
  assert.equal(r.headers.get('content-range'), 'bytes 2-5/10');
  assert.equal(await r.text(), '2345');
  assert.equal(await (await pedir('/a.mp3', 'no-cors', 'bytes=7-'))!.text(), '789');
});

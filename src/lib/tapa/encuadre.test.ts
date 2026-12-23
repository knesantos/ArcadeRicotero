/**
 * Que la tapa no conteste sola.
 *
 * **Por que existe este archivo.** `US-04` promete reconocer una tapa. Hasta el 2026-08-28
 * **ocho de las diez tapas traen el titulo impreso en la cara frontal y ocho de los diez
 * items mostraban la tapa entera**: no habia que reconocer nada, habia que leer. Es el
 * mismo defecto que el quiz tenia con los enunciados que regalaban la respuesta, pero
 * peor, porque aca la respuesta estaba escrita en la propia imagen.
 *
 * **Como quedo resuelto.** El usuario pidio, el mismo dia, que el juego funcione como los
 * juegos de splash: *"no mostrar la tapa entera sino un zoom alto como para que sea
 * dificil"*. Eso convierte la regla en una sola linea y sin excepciones:
 *
 * > **Ningun item muestra la tapa entera.** Todos juegan con un zoom, y el lado del
 * > recorte sale de la dificultad (`facil` 0.40 del master, `media` 0.26, `dificil` 0.22).
 *
 * Un zoom que no llega al titulo no tiene nada que leer, asi que la fuga muere sola.
 *
 * `TP-010` ya venia haciendo lo correcto sin que nadie lo hubiera escrito como regla: usaba
 * un recorte «sin titulo ni lista de temas a la vista». Este archivo lo hace corrible para
 * los diez.
 *
 * **Lo que este test NO puede ver** es que el recorte caiga sobre el titulo: eso hay que
 * mirarlo. Los cincuenta estan mirados uno por uno (`D-115`), y sus centros viven en
 * `src/data/tapa.json`, no aca.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { rutaImagen } from './banco.ts';
import { slugDeRecorte } from './pasadas.ts';

interface Item {
  readonly id: string;
  readonly imagen: { readonly disco: string; readonly encuadres: readonly { readonly archivo: string }[] };
  readonly estado: string;
}

const items: readonly Item[] = (
  JSON.parse(readFileSync('src/data/tapa.json', 'utf-8')) as { items: readonly Item[] }
).items.filter((i) => i.estado === 'listo');

test('US-04: ningun item muestra la tapa entera — todos juegan con un zoom', () => {
  const malos = items.flatMap((i) =>
    i.imagen.encuadres
      .filter((e) => !/-zoom(-\d+)?$/.test(e.archivo))
      .map((e) => `${i.id} (${e.archivo}): no es un zoom de scripts/generar-tapas.mjs`),
  );
  assert.deepEqual(malos, []);
});

test('los recortes de una tapa son todos de esa tapa', () => {
  for (const i of items) {
    const slugs = new Set(i.imagen.encuadres.map((e) => slugDeRecorte(e.archivo)));
    assert.equal(slugs.size, 1, `${i.id} mezcla recortes de ${[...slugs].join(' y ')}`);
    assert.ok(![...slugs].includes(null), `${i.id}: un recorte no delata su disco`);
  }
});

test('el zoom sale de la misma imagen que se imprime al acertar', () => {
  // *La mosca y la sopa* se jugaba con la contratapa y se revelaba con el frente rojo. El
  // generador ya no tiene una columna `master` aparte: la saca de `FICHAS`.
  const generador = readFileSync('scripts/generar-tapas.mjs', 'utf-8');
  assert.match(generador, /master: FICHAS\[discoDe\(e\.archivo\)\]/);
});

test('la imagen que el item promete existe en disco', () => {
  for (const e of items.flatMap((i) => i.imagen.encuadres)) {
    const ruta = rutaImagen(e.archivo);
    assert.ok(existsSync(`public${ruta}`), `falta ${ruta}: la pantalla mostraria un hueco`);
  }
});

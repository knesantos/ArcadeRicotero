import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { ALTO } from './pintor.ts';
import { ALTO_CIUDAD, ANCHO_CIUDAD, ANCHO_PISO, medidaEnElMueble, medidaEnPantalla } from './pantalla.ts';
import { radioDeLuz } from './mundo.ts';

/** La pantalla completa de "Toxi Taxi" (`D-95`, `T-548`). El modo jugado lo prueba `bondi/pantalla.test.ts`. */

test('en pantalla completa el área llena la caja, parado y de costado, sin pasar de la ciudad', () => {
  for (const [a, h, dpr] of [[375, 480, 2], [390, 520, 3], [360, 400, 3], [430, 600, 3], [480, 360, 2], [560, 374, 3], [390, 304, 2], [1100, 780, 1], [1600, 900, 1]] as const) {
    const m = medidaEnPantalla(a, h, dpr);
    const caso = `${a} x ${h} a ${dpr}: ${JSON.stringify(m)}`;
    assert.ok(m.nativo <= ANCHO_CIUDAD && m.nativoAlto <= ALTO_CIUDAD, caso);
    assert.ok(Math.min(m.nativo, m.nativoAlto) >= 170, caso);
    assert.ok(m.ancho <= a + 0.01 && m.alto <= h + 0.01, caso);
    // Llena por lo menos un lado, con menos de un pixel del juego de resto.
    const pixel = m.ancho / m.nativo;
    assert.ok(a - m.ancho < pixel + 0.01 || h - m.alto < pixel + 0.01, caso);
  }
});

test('en el mueble el pixel cae entero en el aparato', () => {
  for (const [tubo, libre, dpr] of [[343, 406, 2], [361, 422, 3], [700, 400, 1], [400, 180, 3]] as const) {
    const m = medidaEnElMueble(tubo, libre, dpr);
    assert.equal(m.nativoAlto, ALTO);
    assert.ok(m.nativo >= ANCHO_PISO);
    assert.ok(Math.abs((m.ancho / m.nativo) * dpr - Math.round((m.ancho / m.nativo) * dpr)) < 1e-9);
  }
});

test('la primera noche no deja un rincón negro ni con la ciudad entera en pantalla', () => {
  assert.ok(radioDeLuz(1) >= Math.hypot(ANCHO_CIUDAD, ALTO_CIUDAD));
});

test('el modo lo lee solo taxi.css, y clava el mueble sin dejarle gestos al navegador', () => {
  const css = readFileSync('src/styles/taxi.css', 'utf-8').replace(/\r\n/g, '\n');
  const bloque = css.match(/\[data-taxi-pantalla='completa'\] \.juego-taxi \.taxi-fichin \{([^}]*)\}/)?.[1] ?? '';
  for (const pide of [/position: fixed/, /inset: 0/, /touch-action: none/, /minmax\(0, 1fr\) auto auto/, /-webkit-touch-callout: none/]) assert.match(bloque, pide);
  assert.match(css, /\[data-taxi-pantalla='completa'\] body \{\s*overflow: hidden;\s*overscroll-behavior: none;/);
  assert.doesNotMatch(readFileSync('src/styles/bondi.css', 'utf-8'), /data-taxi-pantalla/);
});

test('en el mueble, el área nunca sale más ancha que el tubo', () => {
  for (const dpr of [1, 1.25, 1.5, 1.75, 2, 2.625, 3]) {
    for (let tubo = 260; tubo <= 900; tubo += 7) {
      const m = medidaEnElMueble(tubo, 500, dpr);
      assert.ok(m.ancho <= tubo + 0.5, `tubo ${tubo}, dpr ${dpr}: ${m.ancho}`);
    }
  }
});

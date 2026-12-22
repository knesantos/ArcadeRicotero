import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { PREFIJO, leerPaleta, type Paleta } from '../bondi/tintas.ts';
import { avanzar, crearMundo, type Curva } from './mundo.ts';
import { decidir, pilotear } from './piloto.ts';
import { armarTaller, pintarCuadro, type Hoja, type Pincel } from './pintor.ts';

/**
 * El dibujo de "Alien Duce invaders", auditado sin navegador, como `bondi/dibujo.test.ts`: se
 * pinta una partida entera con un pincel de mentira que anota cada color que le pasan, y
 * ninguno puede venir de afuera de la paleta `--bn-*` de `tokens.css` (`diseno-marca.md`).
 */

const CSS = readFileSync('src/styles/tokens.css', 'utf-8');
const CURVA = JSON.parse(readFileSync('src/data/invaders.json', 'utf-8')) as Curva;

function valorDe(nombre: string): string {
  const m = CSS.match(new RegExp(`${nombre}:\\s*(#[0-9a-fA-F]{6}\\b|var\\((--[a-z0-9-]+)\\))`));
  if (!m) return '';
  return m[2] ? valorDe(m[2]) : m[1]!;
}

function pincelQueAnota(usados: Set<string>): Pincel {
  const p = {
    fillStyle: '' as string | CanvasGradient | CanvasPattern,
    globalAlpha: 1,
    fillRect() {
      usados.add(String(p.fillStyle));
    },
    clearRect() {},
    drawImage() {},
  };
  return p as unknown as Pincel;
}

test('una partida entera se pinta solo con las tintas del bondi', () => {
  const paleta = leerPaleta(valorDe) as Paleta;
  assert.ok(paleta, 'la paleta se lee de tokens.css');
  const usados = new Set<string>();
  const fabrica = (ancho: number, alto: number): Hoja => ({ lienzo: {} as CanvasImageSource, pincel: pincelQueAnota(usados), ancho, alto });
  const taller = armarTaller(paleta, fabrica);
  const pincel = pincelQueAnota(usados);

  const m = crearMundo(CURVA);
  const corrida = pilotear(crearMundo(CURVA), decidir);
  // Se vuelve a jugar la misma partida, pintando un cuadro de cada cinco.
  corrida.traza.forEach((mando, i) => {
    if (i % 5 === 0) {
      pintarCuadro(pincel, taller, m, { quieto: i % 2 === 0 });
    }
    avanzar(m, mando);
  });
  pintarCuadro(pincel, taller, m, { quieto: false });

  const permitidos = new Set(Object.values(paleta));
  const ajenos = [...usados].filter((c) => !permitidos.has(c));
  assert.deepEqual(ajenos, [], 'un color que no es de la paleta');
  assert.ok(usados.size > 20, 'se pintó de verdad');
  assert.ok(valorDe(`${PREFIJO}noche-1`));
});


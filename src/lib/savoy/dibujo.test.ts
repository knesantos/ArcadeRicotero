/** El dibujo, el sonido y la pantalla de "Un pacman en el Savoy" (`D-112`), sin navegador. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AVISOS, BANG, PISOS as TEXTOS, QUIENES } from './copy.ts';
import { REGALOS, TODAS } from './figuras.ts';
import { ESPERA, avanzar, crearMundo, type Hotel } from './mundo.ts';
import { escalaDe, rumbo } from './pantalla.ts';
import { PERSONAS } from './personas.ts';
import { pilotear } from './piloto.ts';
import { armarTaller, pintarCuadro, type Fabrica, type Pincel } from './pintor.ts';
import { BAJO, EFECTOS, PUNTEO, notasDelCompas } from './sonido.ts';
import { PISOS, PREFIJO, TINTAS, leerPaleta } from './tintas.ts';

const CSS = readFileSync('src/styles/tokens.css', 'utf-8');
const hotel = JSON.parse(readFileSync('src/data/savoy.json', 'utf-8')) as Hotel;

function valorDe(nombre: string): string {
  const m = CSS.match(new RegExp(`${nombre}:\\s*(#[0-9a-fA-F]{6}\\b|var\\((--[a-z0-9-]+)\\))`));
  if (!m) return '';
  return m[2] ? valorDe(m[2]) : m[1]!;
}

test('cada tinta tiene su token, y no hay token que nadie use', () => {
  assert.deepEqual(TINTAS.filter((t) => valorDe(PREFIJO + t) === ''), []);
  const enLaHoja = [...CSS.matchAll(/--sv-([a-z0-9-]+):/g)].map((m) => m[1]!);
  assert.deepEqual(enLaHoja.filter((t) => !(TINTAS as readonly string[]).includes(t)), []);
  const fuentes = ['figuras', 'pintor', 'personas'].map((a) => readFileSync(`src/lib/savoy/${a}.ts`, 'utf-8')).join('');
  const sueltas = TINTAS.filter((t) => !PISOS.some((p) => t.endsWith(`-${p}`)));
  assert.deepEqual(sueltas.filter((t) => !fuentes.includes(`'${t}'`)), [], 'una tinta que nada pinta sobra');
  assert.equal(/#[0-9a-fA-F]{6}\b|\brgba?\(|\bhsla?\(/.test(fuentes), false, 'ni un color a mano');
});

test('las figuras están bien cortadas', () => {
  const mal: string[] = [];
  for (const [nombre, f] of Object.entries(TODAS)) {
    f.cuadros.forEach((cuadro, i) => {
      if (cuadro.length !== f.alto) mal.push(`${nombre}[${i}]: ${cuadro.length} renglones de ${f.alto}`);
      cuadro.forEach((r, y) => {
        if (r.length !== f.ancho) mal.push(`${nombre}[${i}] renglón ${y}: ${r.length} de ${f.ancho}`);
        for (const ch of r) if (ch !== '.' && !f.tintas[ch]) mal.push(`${nombre}[${i}] renglón ${y}: «${ch}» sin tinta`);
      });
    });
  }
  assert.deepEqual(mal, []);
});

test('cada piso tiene su papel, su verso, su persona y su regalo', () => {
  assert.deepEqual(hotel.pisos.map((p) => p.id), [...PISOS]);
  for (const p of hotel.pisos) {
    assert.ok(TEXTOS[p.id], `${p.id} sin texto`);
    assert.ok(QUIENES[p.quien] && PERSONAS.includes(p.quien), `${p.quien} sin dibujo o sin nombre`);
    assert.ok(REGALOS[p.regalo.figura], `${p.regalo.figura} sin dibujo`);
  }
  assert.equal(new Set(hotel.pisos.map((p) => p.quien)).size, 7);
});

test('se pinta una partida entera, y solo con las tintas del juego', () => {
  const paleta = leerPaleta(valorDe)!;
  const validas = new Set<unknown>(Object.values(paleta));
  const raras = new Set<unknown>();
  let trazos = 0;
  const fabrica: Fabrica = (ancho, alto) => {
    const pincel = {
      fillStyle: '' as unknown,
      globalAlpha: 1,
      fillRect(this: { fillStyle: unknown }, x: number, y: number, w: number, h: number) {
        trazos++;
        if (!validas.has(this.fillStyle)) raras.add(this.fillStyle);
        assert.ok([x, y, w, h].every(Number.isFinite));
      },
      clearRect() {},
      drawImage(_: unknown, x: number, y: number) {
        assert.ok(Number.isInteger(x) && Number.isInteger(y), 'a píxel entero');
      },
    } as unknown as Pincel;
    return { lienzo: {} as CanvasImageSource, pincel, ancho, alto };
  };
  const taller = armarTaller(paleta, fabrica);
  const area = fabrica(228, 252).pincel;
  const fases = new Set<string>();
  for (const quieto of [false, true]) {
    for (let piso = 0; piso < 7; piso++) {
      const m = crearMundo(hotel, 11 + piso, piso);
      for (let i = 0; i < 9000 && m.fase !== 'terminado' && m.fase !== 'ganado' && m.piso === piso; i++) {
        avanzar(m, i % 900 > 700 ? 1 : pilotear(m));
        fases.add(m.fase);
        if (i % 5 === 0) pintarCuadro(area, taller, m, { quieto });
      }
      pintarCuadro(area, taller, m, { quieto });
    }
  }
  assert.deepEqual([...raras], []);
  assert.ok(trazos > 1000);
  for (const f of ['lista', 'jugando', 'mordida', 'muere', 'limpio', 'ascensor']) assert.ok(fases.has(f), `nunca se vio ${f}`);
});

test('la música cierra: el punteo y el bajo miden lo mismo y ninguna nota falta', () => {
  assert.equal(PUNTEO.length, 64);
  assert.equal(BAJO.length, PUNTEO.length);
  assert.ok([...PUNTEO, ...BAJO].every((n) => n === null || n > 0));
  for (let n = 0; n < 64; n++) assert.ok(notasDelCompas(n, false).length <= 2);
  assert.equal(notasDelCompas(3, true).length, 1);
  for (const notas of Object.values(EFECTOS)) for (const [, desde, hasta, , dura] of notas!) assert.ok(desde > 0 && hasta > 0 && dura > 0);
});

test('el grito tiene una línea por superstición y los avisos cuentan las vidas', () => {
  assert.equal(BANG.length, 4);
  assert.match(AVISOS.tocaron(1), /una vida/);
  assert.match(AVISOS.tocaron(2), /2 vidas/);
  assert.ok(ESPERA.ascensor > ESPERA.limpio);
});

test('el área entra en el teléfono, a píxeles enteros del aparato', () => {
  for (const [w, h, d] of [[320, 400, 2], [343, 420, 3], [400, 560, 2.625], [900, 700, 1]] as const) {
    const e = escalaDe(w, h, d);
    assert.ok(e * 228 <= w && e * 252 <= h, `${w}×${h}`);
    assert.ok(Math.abs(e * d - Math.round(e * d)) < 1e-9);
  }
  assert.equal(escalaDe(100, 100, 1), 1, 'nunca menos que uno a uno');
});

test('el dedo dice para dónde', () => {
  assert.equal(rumbo(3, 2, 10), null);
  assert.equal(rumbo(20, 5, 10), 3);
  assert.equal(rumbo(-20, 5, 10), 1);
  assert.equal(rumbo(4, -20, 10), 0);
  assert.equal(rumbo(4, 20, 10), 2);
});

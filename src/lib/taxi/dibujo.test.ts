import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { LADO, armarCiudad, type Banco } from './ciudad.ts';
import { animarJugo, anchoDeTexto, crearJugo, sacudon } from './jugo.ts';
import { avanzar, crearMundo, radioDeLuz } from './mundo.ts';
import { mandoDelPiloto } from './piloto.ts';
import { ALTO, ICONOS, LETRAS, armarPlano, camaraDe, esquinas, pintarCuadro, type Hoja, type Pincel } from './pintor.ts';
import { PREFIJO, TINTAS, leerPaleta } from './tintas.ts';

/**
 * El dibujo de "Toxi Taxi" (`D-95`), auditado sin navegador.
 *
 * La regla del sitio es que un color vive en `tokens.css` y en ningún otro lado
 * (`diseno-marca.md`). Adentro de un canvas esa regla no la puede mirar `estilos.test.ts`, que
 * lee hojas de estilo: acá se pinta **todo** con un pincel de mentira que anota cada tinta que
 * le pasan y cada rectángulo, y se comprueba que ninguna tinta venga de afuera de la paleta.
 */

const CSS = readFileSync('src/styles/tokens.css', 'utf-8');

/** El valor de un token, como lo daría el navegador: si apunta a otro (`var(--…)`), lo sigue. */
function valorDe(nombre: string): string {
  const m = CSS.match(new RegExp(`${nombre}:\\s*(#[0-9a-fA-F]{6}\\b|var\\((--[a-z0-9-]+)\\))`));
  if (!m) return '';
  return m[2] ? valorDe(m[2]) : m[1]!;
}

const PALETA = leerPaleta(valorDe);
const CIUDAD = armarCiudad(JSON.parse(readFileSync('src/data/taxi.json', 'utf-8')) as Banco);

interface Anotado {
  readonly tintas: Set<string>;
  readonly rectos: Array<readonly [tinta: string, x: number, y: number, ancho: number, alto: number]>;
  copias: number;
}

/** Un pincel que no pinta: anota. */
function pincelDeMentira(): Pincel & Anotado {
  const tintas = new Set<string>();
  const rectos: Anotado['rectos'] = [];
  let actual = '';
  return {
    tintas,
    rectos,
    copias: 0,
    get fillStyle(): string {
      return actual;
    },
    set fillStyle(valor: string | CanvasGradient | CanvasPattern) {
      actual = String(valor);
      tintas.add(actual);
    },
    fillRect(x, y, ancho, alto) {
      rectos.push([actual, x, y, ancho, alto]);
    },
    drawImage() {
      this.copias++;
    },
  };
}

const fabrica = (ancho: number, alto: number): Hoja => ({ lienzo: {} as CanvasImageSource, pincel: pincelDeMentira(), ancho, alto });

test('cada tinta del juego está en tokens.css, con su hex', () => {
  const faltan = TINTAS.filter((t) => valorDe(PREFIJO + t) === '');
  assert.deepEqual(faltan, [], 'una tinta sin token deja el área sin pintar');
  assert.ok(PALETA, 'la paleta entera se lee de la hoja');
});

test('y tokens.css no guarda tintas del juego que nadie usa', () => {
  const enLaHoja = [...CSS.matchAll(/--tx-([a-z0-9-]+):/g)].map((m) => m[1]!);
  assert.deepEqual(enLaHoja.filter((t) => !(TINTAS as readonly string[]).includes(t)), []);
});

test('ni el pintor ni las tintas traen un color escrito a mano', () => {
  for (const archivo of ['pintor.ts', 'tintas.ts', 'jugo.ts']) {
    const fuente = readFileSync(`src/lib/taxi/${archivo}`, 'utf-8');
    assert.equal(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/.test(fuente), false, `${archivo} trae un color suelto`);
  }
});

test('los íconos de los lugares miden diez por diez y no nombran una tinta que no exista', () => {
  for (const [lugar, figura] of Object.entries(ICONOS)) {
    assert.equal(figura.filas.length, 10, `${lugar}: ${figura.filas.length} filas`);
    figura.filas.forEach((fila, y) => {
      assert.equal(fila.length, 10, `${lugar}, fila ${y}`);
      for (const ch of fila) assert.ok(ch === '.' || figura.tintas[ch], `${lugar}, fila ${y}: «${ch}» no tiene tinta`);
    });
    for (const tinta of Object.values(figura.tintas)) assert.ok((TINTAS as readonly string[]).includes(tinta), `${lugar}: ${tinta}`);
  }
});

test('la ciudad entera y una partida entera se pintan solo con tintas de la paleta', () => {
  assert.ok(PALETA);
  const validas = new Set(Object.values(PALETA));
  const plano = armarPlano(CIUDAD, PALETA, fabrica);
  const delPlano = plano.pincel as Pincel & Anotado;
  assert.equal(plano.ancho, CIUDAD.ancho * LADO);
  assert.ok(delPlano.rectos.length > CIUDAD.ancho * CIUDAD.alto, 'pintó cada baldosa');
  for (const [, x, y, ancho, alto] of delPlano.rectos) {
    assert.ok(x >= 0 && y >= 0 && x + ancho <= plano.ancho && y + alto <= plano.alto && ancho > 0 && alto > 0, `un rectángulo se sale del plano: ${x}, ${y}, ${ancho}, ${alto}`);
  }

  const pincel = pincelDeMentira();
  const m = crearMundo(CIUDAD, 4);
  const jugo = crearJugo();
  let cuadro = 0;
  let carteles = 0;
  let chispas = 0;
  while (!m.terminado) {
    // Cada tanto frena y toca bocina, para que también se pinten el sacudón y el anillo.
    const mando = mandoDelPiloto(m);
    const frena = m.pasos % 1500 > 1380;
    avanzar(m, frena ? { dir: m.dir, toque: m.pasos % 1500 === 1400 } : mando);
    animarJugo(jugo, m);
    carteles = Math.max(carteles, jugo.carteles.length);
    chispas = Math.max(chispas, jugo.chispas.length);
    if (m.pasos % 7 === 0) pintarCuadro(pincel, plano, m, PALETA, 232, cuadro++, false, jugo);
  }
  pintarCuadro(pincel, plano, m, PALETA, 176, cuadro, true, jugo);
  pintarCuadro(pincel, plano, m, PALETA, 176, cuadro, true);
  assert.ok(carteles >= 2, 'cuando se cobra suben los números');
  assert.ok(chispas > 5 && chispas <= 90, 'las chispas tienen tope');
  assert.ok(pincel.copias > 100, 'cada cuadro copia el plano');
  const ajenas = [...delPlano.tintas, ...pincel.tintas].filter((t) => !validas.has(t));
  assert.deepEqual(ajenas, []);
  const usadas = new Set([...delPlano.tintas, ...pincel.tintas]);
  const sinUsar = TINTAS.filter((t) => !usadas.has(PALETA[t]));
  assert.deepEqual(sinUsar, [], 'hay tintas en la lista que el dibujo no usa');
});

test('la cámara no muestra nada de afuera de la ciudad', () => {
  const m = crearMundo(CIUDAD, 1);
  for (const [x, y] of [[8, 8], [CIUDAD.ancho * LADO - 8, CIUDAD.alto * LADO - 8], [200, 120]] as const) {
    m.x = x;
    m.y = y;
    for (const ancho of [176, 232, 320]) {
      const cam = camaraDe(m, ancho);
      assert.ok(cam.x >= 0 && cam.x + ancho <= CIUDAD.ancho * LADO, `x=${cam.x} con ${ancho}`);
      assert.ok(cam.y >= 0 && cam.y + ALTO <= CIUDAD.alto * LADO, `y=${cam.y}`);
    }
  }
});

test('la primera noche se ve el área entera, aun con el taxi en una punta; después, la esquina que viene', () => {
  // El área más ancha mide 320: del taxi en un rincón al rincón de enfrente no puede haber negro.
  assert.ok(radioDeLuz(1) >= Math.hypot(320, ALTO), 'la primera noche no oscurece nada');
  assert.ok(radioDeLuz(2) < Math.hypot(320, ALTO), 'la segunda ya cae');
  assert.ok(radioDeLuz(99) >= LADO * 2.5);
});

test('la letra del juego mide tres por cinco, y alcanza para todo lo que el jugo escribe', () => {
  for (const [letra, filas] of Object.entries(LETRAS)) {
    assert.equal(filas.length, 5, `«${letra}»`);
    for (const fila of filas) assert.match(fila, /^[#.]{3}$/, `«${letra}»`);
  }
  for (const texto of ['$1234567890', '+12s', '-8s']) {
    for (const ch of texto) assert.ok(LETRAS[ch], `falta «${ch}»`);
    assert.equal(anchoDeTexto(texto), texto.length * 4 - 1);
  }
});

test('el sacudón es corto y se termina; la luz se adelanta y la noche baja de a poco', () => {
  const m = crearMundo(CIUDAD, 3);
  const jugo = crearJugo();
  assert.deepEqual(sacudon(jugo), { x: 0, y: 0 });
  // A la derecha hasta el fondo: frena y lo alcanza la sombra.
  let tembló = false;
  for (let i = 0; i < 900; i++) {
    avanzar(m, { dir: 1, toque: false });
    animarJugo(jugo, m);
    const d = sacudon(jugo);
    assert.ok(Math.abs(d.x) <= 3 && Math.abs(d.y) <= 3);
    if (i === 100) assert.ok(jugo.luzX > 4, 'andando a la derecha, la luz va adelante');
    tembló ||= jugo.temblor > 0;
  }
  assert.ok(tembló);
  assert.equal(jugo.temblor, 0);
  m.noche = 5;
  animarJugo(jugo, m);
  assert.ok(jugo.radio > radioDeLuz(5) && jugo.radio < radioDeLuz(1), 'no salta: baja');
  for (let i = 0; i < 600; i++) animarJugo(jugo, m);
  assert.equal(jugo.radio, radioDeLuz(5));
});

test('hay esquinas con farol, y son todas de calle', () => {
  const lista = esquinas(CIUDAD);
  assert.ok(lista.length >= 12);
  for (const b of lista) assert.ok(CIUDAD.calles.includes(b));
});

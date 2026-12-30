import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { CINES, POSE, abrirFuncion, cineAntesDe, pasarCuadro, pasarPlano, planoDe, type CualCine, type IdPlano } from './cine.ts';
import { CINE, CUADRAS } from './copy.ts';
import { MOMENTOS, problemasDelBanco, type Banco } from './niveles.ts';

/**
 * Las cinemáticas de "Último bondi a Finisterre" (`T-540`), sin navegador.
 *
 * Acá se mira el guion —qué función va antes de qué cuadra, cuánto dura, qué línea lleva cada
 * plano— y que el tiempo de una función se pueda jugar solo, igual que el mundo. Que se pinten
 * con las tintas de la paleta lo mira `dibujo.test.ts`, con el pincel de mentira.
 */

const TODAS = Object.keys(CINES) as CualCine[];
const banco = JSON.parse(readFileSync('src/data/bondi.json', 'utf-8')) as Banco;

test('hay una cinemática antes de cada cuadra, y una más para el final', () => {
  assert.equal(cineAntesDe(0), 'intro', 'la primera cuadra la abre la historia');
  const vistas = new Set<string>();
  for (let i = 0; i < banco.niveles.length; i++) {
    const cual = cineAntesDe(i);
    assert.ok(cual, `la cuadra ${i + 1} no tiene quién la presente`);
    assert.ok(CINES[cual], `${cual} no está escrita`);
    assert.equal(vistas.has(cual), false, `${cual} se repite`);
    vistas.add(cual);
  }
  assert.equal(cineAntesDe(banco.niveles.length), null, 'después de la última no hay otra cuadra que presentar');
  assert.ok(CINES.final.length >= 3, 'el final se cuenta en más de un plano');
  assert.equal(vistas.size + 1, TODAS.length, 'no queda ninguna función escrita que nadie pase');
  assert.deepEqual(
    CUADRAS.map((c) => c.id),
    banco.niveles.map((n) => n.id),
    'cada cuadra tiene su nombre, y en el mismo orden',
  );
});

test('cada plano tiene su línea, y no sobra ninguna', () => {
  const usados = new Set<IdPlano>();
  for (const cual of TODAS) for (const plano of CINES[cual]) usados.add(plano.id);
  const escritas = Object.keys(CINE.planos) as IdPlano[];
  assert.deepEqual([...usados].filter((id) => !CINE.planos[id]), [], 'un plano mudo');
  assert.deepEqual(escritas.filter((id) => !usados.has(id)), [], 'una línea que no dice nadie');
  assert.equal(usados.size, TODAS.reduce((n, cual) => n + CINES[cual].length, 0), 'ningún plano se usa dos veces');
});

test('la línea de un plano se lee en lo que el plano dura', () => {
  // A un cuarto de segundo por palabra, que es leer despacio, y un segundo de aire.
  for (const cual of TODAS) {
    for (const plano of CINES[cual]) {
      const palabras = CINE.planos[plano.id].split(/\s+/).length;
      const segundos = plano.cuadros / 60;
      assert.ok(segundos >= 1 + palabras * 0.25, `${plano.id}: ${palabras} palabras en ${segundos.toFixed(1)} s`);
      assert.ok(segundos <= 10, `${plano.id} dura más que un pedazo del tema`);
    }
  }
});

test('las líneas no pasan de dos renglones de celular', () => {
  for (const [id, linea] of Object.entries(CINE.planos)) {
    assert.ok(linea.length <= 66, `${id}: ${linea.length} letras`);
  }
});

test('el tema suena en la entrada y en el final, y nunca en dos planos seguidos', () => {
  for (const cual of ['intro', 'final'] as const) {
    const suenan = CINES[cual].map((p) => p.suena);
    assert.ok(suenan.includes('riff'), `${cual} no trae el riff`);
    assert.ok(suenan.includes('verso'), `${cual} no trae el verso`);
    for (let i = 1; i < suenan.length; i++) {
      assert.equal(!!suenan[i] && !!suenan[i - 1], false, `${cual}: dos pedazos pegados se pisan`);
    }
  }
});

// ---- El tema entero, por tramos --------------------------------------------------------

/** Lo que el repo ya sabe del máster de «Gualicho»: cuánto dura y dónde entra el verso del Zumba. */
const sincro = JSON.parse(readFileSync('src/data/bestiario-sincro.json', 'utf-8')) as {
  recortes: { id: string; desdeSeg: number; duracionMasterSeg: number }[];
};
const zumba = sincro.recortes.find((b) => b.id === 'el-zumba')!;
const duraCine = (cual: CualCine): number => CINES[cual].reduce((n, p) => n + p.cuadros, 0) / 60;

test('cada momento tiene su tramo del tema, y cae adentro del tema', () => {
  assert.deepEqual(problemasDelBanco(banco), []);
  assert.deepEqual(Object.keys(banco.partes).sort(), [...MOMENTOS].sort(), 'un tramo de más o de menos');
  for (const cual of TODAS) assert.ok((MOMENTOS as readonly string[]).includes(cual), `${cual} no es un momento del tema`);
  for (const momento of MOMENTOS) {
    const parte = banco.partes[momento];
    assert.ok(parte.hastaSeg <= zumba.duracionMasterSeg + 0.3, `${momento} se pasa del final del tema`);
  }
});

test('ningún tramo se termina antes que su cinemática', () => {
  for (const cual of TODAS) {
    const parte = banco.partes[cual];
    const dura = parte.hastaSeg - parte.desdeSeg;
    assert.ok(dura >= duraCine(cual), `${cual}: la cinemática dura ${duraCine(cual).toFixed(1)} s y su tramo ${dura.toFixed(1)}`);
  }
});

test('ningún tramo de cinemática repite música de otro', () => {
  const tramos = TODAS.map((cual) => ({ cual, ...banco.partes[cual] })).sort((a, b) => a.desdeSeg - b.desdeSeg);
  for (let i = 1; i < tramos.length; i++) {
    assert.ok(tramos[i]!.desdeSeg >= tramos[i - 1]!.hastaSeg, `${tramos[i - 1]!.cual} y ${tramos[i]!.cual} se pisan`);
  }
});

test('el menú es el arranque del tema, vuelve a empezar y no llega a donde entra la banda', () => {
  const { menu, intro } = banco.partes;
  assert.equal(menu.vuelve, true);
  assert.ok(menu.desdeSeg < 5, 'el menú es el inicio');
  assert.ok(menu.hastaSeg < intro.desdeSeg, 'el menú se corta antes del tramo de la entrada');
  assert.ok((menu.nivel ?? 1) > 1, 'el arranque del tema es ambiente y casi no se oye: va levantado');
  assert.ok((menu.entraSeg ?? 0) >= 1, 'y entra de a poco');
});

test('en la entrada, la voz llega con el último plano: el del bondi', () => {
  const planos = CINES.intro;
  const antes = planos.slice(0, -1).reduce((n, p) => n + p.cuadros, 0) / 60;
  const entraLaVoz = zumba.desdeSeg - banco.partes.intro.desdeSeg;
  assert.equal(planos[planos.length - 1]!.id, 'ultimo');
  assert.ok(entraLaVoz >= antes, `la voz entra a los ${entraLaVoz.toFixed(1)} s y el plano recién a los ${antes.toFixed(1)}`);
  assert.ok(entraLaVoz <= antes + 3, 'y no lo hace esperar');
});

test('el tramo del final llega hasta donde termina el tema', () => {
  assert.ok(banco.partes.final.hastaSeg >= zumba.duracionMasterSeg - 0.5);
  assert.equal(banco.partes.final.vuelve ?? false, false, 'el final no vuelve a empezar: termina');
});

test('una función se juega sola hasta el final, plano por plano', () => {
  for (const cual of TODAS) {
    const f = abrirFuncion(cual);
    const largo = CINES[cual].reduce((n, p) => n + p.cuadros, 0);
    let cambios = 0;
    let cuadros = 0;
    while (!f.terminada) {
      assert.ok(cuadros <= largo, `${cual} no termina`);
      const antes = f.plano;
      const cambio = pasarCuadro(f);
      cuadros++;
      if (cambio) {
        cambios++;
        assert.equal(f.cuadro, 0, 'el plano nuevo arranca de cero');
        if (!f.terminada) assert.equal(f.plano, antes + 1);
      }
    }
    assert.equal(cuadros, largo, `${cual} dura lo que suman sus planos`);
    assert.equal(cambios, CINES[cual].length);
    assert.equal(pasarCuadro(f), false, 'terminada, ya no pasa nada');
  }
});

test('"Seguí" pasa de a un plano y termina en el último', () => {
  const f = abrirFuncion('intro');
  for (let i = 0; i < 40; i++) pasarCuadro(f);
  pasarPlano(f);
  assert.equal(f.plano, 1);
  assert.equal(f.cuadro, 0);
  assert.equal(planoDe(f).id, CINES.intro[1]!.id);
  for (let i = 2; i < CINES.intro.length; i++) pasarPlano(f);
  assert.equal(f.terminada, false, 'en el último plano todavía se está viendo');
  pasarPlano(f);
  assert.equal(f.terminada, true);
  assert.equal(planoDe(f).id, CINES.intro[CINES.intro.length - 1]!.id, 'terminada, sigue apuntando a un plano que existe');
});

test('la pose del que no quiere movimiento cae adentro del plano', () => {
  assert.ok(POSE > 0 && POSE < 1);
});

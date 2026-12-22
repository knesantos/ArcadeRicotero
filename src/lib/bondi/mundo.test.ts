import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  CUADROS,
  CUADROS_COLGADO,
  MANDO_SUELTO,
  PUNTOS,
  TILE,
  VIDAS_INICIALES,
  VIENTO_CICLO,
  VIENTO_SOPLA,
  avanzar,
  crearMundo,
  jugarTiempo,
  segundosQueQuedan,
  vientoEn,
  type Evento,
  type Mando,
  type Mundo,
} from './mundo.ts';
import { armarNivel, problemasDelBanco, type Banco } from './niveles.ts';
import { pilotear, pilotearHasta } from './piloto.ts';

/**
 * "Último bondi a Finisterre" (`D-94`) jugado sin pantalla.
 *
 * El mundo es puro y de paso fijo: no sabe del DOM ni tira dados. Eso deja contestar acá, y no
 * a ojo en un teléfono, la única pregunta que importa de un nivel: **¿se puede pasar?** La
 * contesta el piloto (`piloto.ts`), que lo juega entero con las mismas tres teclas que la gente.
 *
 * Lo que este archivo no mira: si se ve lindo (eso es del ojo) y si suena (eso es del oído).
 */

const banco = JSON.parse(readFileSync('src/data/bondi.json', 'utf-8')) as Banco;
const niveles = banco.niveles.map(armarNivel);

/** Vuelve a jugar una traza desde cero y junta todo lo que pasó. */
function repetir(inicial: Mundo, traza: readonly Mando[]): Evento[] {
  const eventos: Evento[] = [];
  for (const mando of traza) {
    avanzar(inicial, mando);
    eventos.push(...inicial.eventos);
  }
  return eventos;
}

test('el banco de niveles está bien escrito, y uno roto se nota', () => {
  assert.deepEqual(problemasDelBanco(banco), []);
  assert.equal(niveles.length, 9, 'son nueve cuadras');

  // La copia es de escritura: el tipo del banco es de solo lectura, y acá se lo rompe a propósito.
  const roto = JSON.parse(JSON.stringify(banco)) as { niveles: { tramos: string[][] }[] };
  const tramo = roto.niveles[0]!.tramos[0]!;
  tramo[4] = tramo[4]!.replace('.', '¿');
  assert.ok(problemasDelBanco(roto as unknown as Banco).length > 0, 'un caracter que no está en la leyenda tiene que fallar');
});

test('cada cuadra tiene con qué jugarse: arranque, parada, cinco naipes y un fueguito', () => {
  for (const nivel of niveles) {
    const de = (tipo: string) => nivel.semillas.filter((s) => s.tipo === tipo);
    assert.deepEqual(
      de('naipe')
        .map((s) => s.dato)
        .sort(),
      [0, 1, 2, 3, 4],
      `${nivel.id}: los cinco naipes, uno de cada uno`,
    );
    assert.ok(de('linyera').length >= 1, `${nivel.id}: sin fueguito no hay dónde volver`);
    assert.ok(de('birra').length >= 5, `${nivel.id}: la vereda tiene birra`);
    assert.ok(de('faso').length >= 1, `${nivel.id}: y faso`);
    assert.ok(de('gualicho').length >= 1, `${nivel.id}: y el gualicho que le da nombre`);
    assert.ok(nivel.paradaX > nivel.inicio.x + 100 * TILE, `${nivel.id}: la parada queda al final de la cuadra`);
  }
});

test('el mundo arranca con tres vidas, cero puntos y el reloj entero', () => {
  const m = crearMundo(niveles[0]!);
  assert.equal(m.vidas, VIDAS_INICIALES);
  assert.equal(m.puntos, 0);
  assert.equal(m.fase, 'jugando');
  assert.equal(segundosQueQuedan(m), niveles[0]!.segundos);
  assert.deepEqual(m.naipes, [false, false, false, false, false]);
});

test('lo que se trae de la cuadra anterior, se trae: vidas, puntos y birras', () => {
  const m = crearMundo(niveles[1]!, { vidas: 2, puntos: 4321, birras: 7 });
  assert.equal(m.vidas, 2);
  assert.equal(m.puntos, 4321);
  assert.equal(m.birras, 7);
});

test('caminar a la derecha lo mueve, y soltar lo frena', () => {
  const m = crearMundo(niveles[0]!);
  const x0 = m.zumba.x;
  for (let i = 0; i < 30; i++) avanzar(m, { izquierda: false, derecha: true, salto: false });
  assert.ok(m.zumba.x > x0 + 20, 'medio segundo apretando tiene que notarse');
  for (let i = 0; i < 60; i++) avanzar(m, MANDO_SUELTO);
  assert.equal(Math.round(m.zumba.vx), 0, 'suelto, se queda quieto');
});

test('el salto despega del piso y vuelve', () => {
  const m = crearMundo(niveles[0]!);
  for (let i = 0; i < 10; i++) avanzar(m, MANDO_SUELTO);
  assert.ok(m.zumba.enPiso, 'arranca parado');
  const piso = m.zumba.y;
  const apretado: Mando = { izquierda: false, derecha: false, salto: true };
  avanzar(m, apretado);
  assert.ok(m.eventos.includes('salto'));
  let masAlto = piso;
  for (let i = 0; i < 90; i++) {
    avanzar(m, i < 30 ? apretado : MANDO_SUELTO);
    masAlto = Math.min(masAlto, m.zumba.y);
  }
  assert.ok(piso - masAlto > 2 * TILE, 'con la tecla sostenida salta más de dos baldosas: es lo que piden los cajones apilados');
  assert.ok(m.zumba.enPiso, 'y vuelve a la vereda');

  // Un toque corto salta menos: el salto se mide con el dedo.
  const corto = crearMundo(niveles[0]!);
  for (let i = 0; i < 10; i++) avanzar(corto, MANDO_SUELTO);
  avanzar(corto, apretado);
  let masAltoCorto = piso;
  for (let i = 0; i < 90; i++) {
    avanzar(corto, MANDO_SUELTO);
    masAltoCorto = Math.min(masAltoCorto, corto.zumba.y);
  }
  assert.ok(masAltoCorto > masAlto, 'soltar antes corta el salto');
});

test('el mundo es determinista: la misma traza da el mismo mundo', () => {
  const corrida = pilotear(crearMundo(niveles[0]!), { punto: null }, (m) => m.zumba.x > 60 * TILE, 60 * 40);
  const a = crearMundo(niveles[0]!);
  const b = crearMundo(niveles[0]!);
  repetir(a, corrida.traza);
  repetir(b, corrida.traza);
  assert.equal(a.zumba.x, b.zumba.x);
  assert.equal(a.zumba.y, b.zumba.y);
  assert.equal(a.puntos, b.puntos);
  assert.equal(a.cuadro, b.cuadro);
});

test('el tiempo se juega en pasos fijos, y un cuadro largo no se come la partida', () => {
  const m = crearMundo(niveles[0]!);
  const uno = jugarTiempo(m, MANDO_SUELTO, 0, 1 / 30);
  assert.equal(m.cuadro, 2, 'un cuadro de pantalla a 30 son dos pasos del mundo');
  assert.ok(uno.sobra < 1 / CUADROS);
  jugarTiempo(m, MANDO_SUELTO, 0, 5);
  assert.equal(m.cuadro, 5, 'una pestaña que volvió después de cinco segundos avanza tres pasos, no trescientos');
});

test('quedarse parado no sale gratis: se acaba el reloj y el amor lo alcanza', () => {
  const m = crearMundo(niveles[0]!);
  const eventos: Evento[] = [];
  const tope = (niveles[0]!.segundos + 120) * CUADROS;
  for (let i = 0; i < tope && m.fase !== 'terminado'; i++) {
    avanzar(m, MANDO_SUELTO);
    eventos.push(...m.eventos);
  }
  assert.ok(eventos.includes('amor'), 'con el reloj en cero aparece el amor');
  assert.equal(m.fase, 'terminado', 'y si no se mueve, se queda en la vereda');
  assert.equal(m.vidas, 0);
});

test('las nueve cuadras se pueden pasar: el piloto llega y se cuelga del bondi', () => {
  for (const nivel of niveles) {
    const corrida = pilotear(crearMundo(nivel), { punto: null }, (m) => m.fase === 'colgado');
    assert.equal(corrida.mundo.fase, 'colgado', `${nivel.id}: el piloto no llegó (quedó en la columna ${Math.round(corrida.mundo.zumba.x / TILE)})`);

    // La traza vuelve a jugarse desde cero: es la misma partida, y deja ver lo que pasó.
    const m = crearMundo(nivel);
    const eventos = repetir(m, corrida.traza);
    assert.ok(eventos.includes('bocina'), `${nivel.id}: el bondi arranca apenas lo ve`);
    assert.ok(eventos.includes('colgado') || eventos.includes('techo'), `${nivel.id}: se cuelga de atrás o cae al techo`);

    // Colgado, el viaje dura lo que dura y la cuadra queda pasada, con su premio.
    const antes = m.puntos;
    for (let i = 0; i < CUADROS_COLGADO + 10 && m.fase !== 'pasado'; i++) avanzar(m, MANDO_SUELTO);
    assert.equal(m.fase, 'pasado', `${nivel.id}: colgado, la cuadra se da por pasada`);
    assert.ok(m.puntos >= antes, `${nivel.id}: colgarse no saca puntos`);
    assert.ok(m.puntos >= (m.enTecho ? PUNTOS.techo : PUNTOS.colgado), `${nivel.id}: el premio de colgarse está en la cuenta`);
    assert.ok(m.vidas >= 1);
  }
});

/**
 * Los naipes están para el que se desvía, y un naipe que no se alcanza es una promesa rota: el
 * full da una vida. El piloto va por cada uno. `RUTAS` es por dónde hay que tomar carrera en los
 * que no salen derecho (subirse a un toldo desde más adelante, a una pila de cajones).
 */
const RUTAS: Readonly<Record<string, number>> = { 'BON-02-4': 140, 'BON-06-3': 122, 'BON-08-2': 62 };

test('el viento avisa, sopla en el salto, y a quien está parado no lo mueve', () => {
  const costa = niveles.find((n) => n.clima === 'viento')!;
  const saltar = (cuadro: number): number => {
    const m = crearMundo(costa);
    for (let i = 0; i < 20; i++) avanzar(m, MANDO_SUELTO);
    m.cuadro = cuadro;
    const x = m.zumba.x;
    avanzar(m, { izquierda: false, derecha: false, salto: true });
    for (let i = 0; i < 30; i++) avanzar(m, { izquierda: false, derecha: false, salto: true });
    return m.zumba.x - x;
  };
  assert.equal(vientoEn('viento', 0).fase, 0, 'arranca en calma');
  assert.equal(saltar(10), 0, 'en calma, el salto sube derecho');
  const sopla = VIENTO_CICLO - VIENTO_SOPLA;
  assert.ok(saltar(sopla) < -8, 'la primera ráfaga va en contra');
  assert.ok(saltar(VIENTO_CICLO + sopla) > 8, 'y la segunda, a favor');

  const quieto = crearMundo(costa);
  const eventos: Evento[] = [];
  for (let i = 0; i < 20; i++) avanzar(quieto, MANDO_SUELTO);
  const x0 = quieto.zumba.x;
  for (let i = 20; i < VIENTO_CICLO; i++) {
    avanzar(quieto, MANDO_SUELTO);
    eventos.push(...quieto.eventos);
  }
  assert.equal(quieto.zumba.x, x0, 'parado en la vereda no lo corre');
  assert.equal(eventos.filter((e) => e === 'viento').length, 1, 'avisa una vez por ráfaga');
  for (const nivel of niveles) if (nivel.clima !== 'viento') assert.equal(vientoEn(nivel.clima, sopla).fase, 0);
});

test('la soga con ropa devuelve el salto, como un toldo', () => {
  const m = crearMundo(niveles.find((n) => n.id === 'BON-07')!);
  const col = m.nivel.piel[6]!.indexOf('SSSS');
  m.zumba.x = (col + 1) * TILE;
  m.zumba.y = 3 * TILE;
  const eventos: Evento[] = [];
  for (let i = 0; i < 40; i++) {
    avanzar(m, MANDO_SUELTO);
    eventos.push(...m.eventos);
  }
  assert.ok(eventos.includes('rebote'));
});

test('los cuarenta y cinco naipes se alcanzan', () => {
  for (const nivel of niveles) {
    for (const semilla of nivel.semillas.filter((s) => s.tipo === 'naipe')) {
      const cual = `${nivel.id}-${semilla.dato + 1}`;
      const hasta = RUTAS[cual];
      const corrida = pilotearHasta(
        crearMundo(nivel, { vidas: 5 }),
        { x: semilla.cx, y: semilla.base - 6 },
        (m) => m.naipes[semilla.dato] === true,
        hasta === undefined ? null : hasta * TILE,
      );
      assert.ok(corrida.mundo.naipes[semilla.dato], `el naipe ${cual} (columna ${Math.floor(semilla.cx / TILE)}) no se alcanza`);
    }
  }
});

test('los cinco naipes arman un full: puntos y una vida más', () => {
  const m = crearMundo(niveles[0]!);
  const naipes = m.bichos.filter((b) => b.tipo === 'naipe');
  assert.equal(naipes.length, 5);
  // Se los pone de a uno bajo los pies, que es lo mismo que ir a buscarlos.
  const eventos: Evento[] = [];
  for (const naipe of naipes) {
    naipe.x = m.zumba.x;
    naipe.y = m.zumba.y + 4;
    avanzar(m, MANDO_SUELTO);
    eventos.push(...m.eventos);
  }
  assert.deepEqual(m.naipes, [true, true, true, true, true]);
  assert.equal(eventos.filter((e) => e === 'naipe').length + eventos.filter((e) => e === 'full').length >= 5, true);
  assert.ok(eventos.includes('full'));
  assert.equal(m.vidas, VIDAS_INICIALES + 1, 'el full es una vida');
  assert.ok(m.puntos >= PUNTOS.full + 4 * PUNTOS.naipe);
});

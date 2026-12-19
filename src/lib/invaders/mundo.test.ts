import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { problemasDeLaCurva } from './curva.ts';
import { FIGURAS } from './figuras.ts';
import {
  BONO_POR_NAVE,
  ESCALONES_DE_RACHA,
  ESPERA,
  LINEA_INVASION,
  MANDO_SUELTO,
  NAVE_Y,
  RAFAGA,
  VIDAS,
  avanzar,
  clonar,
  crearMundo,
  faltaParaEntrar,
  multiplicador,
  posicionDe,
  type Curva,
  type Mando,
  type Mundo,
} from './mundo.ts';
import { decidir, pilotear, sinEsquivar, torpe } from './piloto.ts';

/**
 * El mundo de "Alien Duce invaders" (`D-96`, `US-13`), jugado sin navegador. Las reglas que
 * no cambian se prueban con partidas armadas a mano; que la curva entera se pueda limpiar lo
 * contesta el piloto (`BR-45`).
 */

const CURVA = JSON.parse(readFileSync('src/data/invaders.json', 'utf-8')) as Curva;
const cancionero = JSON.parse(readFileSync('src/data/cancionero.json', 'utf-8'));
const TEMAS: { slug: string }[] = Array.isArray(cancionero) ? cancionero : cancionero.temas;

const TIRANDO: Mando = { ...MANDO_SUELTO, disparo: true };

function jugar(m: Mundo, cuadros: number, mando: Readonly<Mando> = MANDO_SUELTO): void {
  for (let i = 0; i < cuadros; i++) avanzar(m, mando);
}

test('la curva no tiene problemas, y cada oleada es un tema del cancionero', () => {
  assert.deepEqual(problemasDeLaCurva(CURVA, new Set(Object.keys(FIGURAS))), []);
  const slugs = new Set(TEMAS.map((t) => t.slug));
  for (const o of CURVA.oleadas) assert.ok(slugs.has(o.tema), o.tema);
  assert.ok(slugs.has(CURVA.tema));
});

test('una curva mal escrita se acusa con el renglón (las guardas, en rojo)', () => {
  const rota: Curva = {
    ...CURVA,
    oleadas: CURVA.oleadas.map((o, i) =>
      i === 0 ? { ...o, columnas: 9, picada: 100, filas: [{ figura: 'el-bicho-inventado', mueve: 'fila', tira: 'recto' }] } : o,
    ),
  };
  const problemas = problemasDeLaCurva(rota, new Set(Object.keys(FIGURAS)));
  assert.equal(problemas.length, 3, problemas.join(' · '));
});

test('la dificultad sube de oleada en oleada (BR-42), y desde la cuarta no todos van en fila', () => {
  const o = CURVA.oleadas;
  for (let i = 1; i < o.length; i++) {
    assert.ok(o[i]!.cadencia <= o[i - 1]!.cadencia, `oleada ${i + 1}: tiran menos seguido`);
    assert.ok(o[i]!.apuro >= o[i - 1]!.apuro, `oleada ${i + 1}: tiros más lentos`);
    assert.ok(o[i]!.intervalo <= o[i - 1]!.intervalo, `oleada ${i + 1}: marcha más lenta`);
  }
  for (let i = 0; i < 3; i++) assert.ok(o[i]!.filas.every((f) => f.mueve === 'fila'), `oleada ${i + 1}: se aprende sin sorpresas`);
  for (let i = 3; i < o.length; i++) assert.ok(o[i]!.filas.some((f) => f.mueve !== 'fila'), `oleada ${i + 1}`);
});

test('un tiro tuyo en pantalla por vez (UX-41 §1)', () => {
  const m = crearMundo(CURVA);
  avanzar(m, TIRANDO);
  assert.ok(m.tiro);
  const primero = m.tiro!.y;
  avanzar(m, TIRANDO);
  assert.ok(m.tiro!.y < primero, 'el mismo tiro sigue subiendo, no sale otro');
  assert.equal(m.eventos.filter((e) => e === 'disparo').length, 0);
});

test('un tiro que pega baja al bicho y suma puntos; la fila de arriba vale más', () => {
  const m = crearMundo(CURVA);
  const abajo = m.bichos.find((b) => b.fila === 2 && b.col === 3)!;
  const p = posicionDe(m, abajo);
  m.nave.x = p.x + 7 - 8;
  m.formacion.reloj = 10_000;
  m.formacion.tiroReloj = 10_000;
  avanzar(m, TIRANDO);
  jugar(m, 40);
  assert.equal(abajo.vivo, false);
  assert.equal(m.puntos, CURVA.oleadas[0]!.valor);
  assert.equal(m.abatidos, 1);
});

/** Un mundo quieto: la formación no marcha ni tira, para probar una regla sola. */
function quieto(indice = 0): Mundo {
  const m = crearMundo(CURVA);
  if (indice > 0) {
    m.indice = indice - 1;
    for (const b of m.bichos) b.vivo = false;
    jugar(m, 1 + ESPERA.cambio + ESPERA.entrada);
  }
  m.formacion.reloj = 1_000_000;
  m.formacion.tiroReloj = 1_000_000;
  m.formacion.picaReloj = 1_000_000;
  return m;
}

/** Baja uno de la fila de abajo, con un tiro que no falla. */
function bajarUno(m: Mundo): void {
  const b = m.bichos.filter((o) => o.vivo).reduce((a, o) => (o.fila > a.fila ? o : a));
  m.nave.x = posicionDe(m, b).x - 1;
  const antes = m.abatidos;
  avanzar(m, TIRANDO);
  for (let i = 0; i < 60 && m.abatidos === antes; i++) avanzar(m, MANDO_SUELTO);
  assert.equal(m.abatidos, antes + 1);
}

test('la racha: cinco seguidos sin errar y cada bicho vale el doble', () => {
  const m = quieto();
  for (let i = 0; i < ESCALONES_DE_RACHA[0] - 1; i++) bajarUno(m);
  assert.equal(multiplicador(m.racha), 1);
  const antes = m.puntos;
  bajarUno(m);
  assert.ok(m.eventos.includes('racha'), 'el que sube el escalón lo avisa');
  assert.equal(multiplicador(m.racha), 2);
  assert.equal(m.puntos - antes, CURVA.oleadas[0]!.valor * 2);
});

test('un tiro que se va corta la racha, y la más larga queda anotada', () => {
  const m = quieto();
  for (let i = 0; i < 6; i++) bajarUno(m);
  // A un costado de todo: el tiro se va por arriba.
  m.nave.x = 2;
  for (const b of m.bichos) if (b.col < 2) b.vivo = false;
  avanzar(m, TIRANDO);
  let corto = false;
  for (let i = 0; i < 60; i++) {
    avanzar(m, MANDO_SUELTO);
    corto ||= m.eventos.includes('corta');
  }
  assert.ok(corto);
  assert.equal(m.racha, 0);
  assert.equal(m.mejorRacha, 6);
});

test('una nave rota corta la racha; un tiro que choca en el aire con otro, no', () => {
  const m = quieto();
  for (let i = 0; i < 3; i++) bajarUno(m);
  m.nave.x = 2;
  avanzar(m, TIRANDO);
  m.tirosBichos.push({ x: m.tiro!.x, x0: m.tiro!.x, edad: 0, y: m.tiro!.y - 12, vel: 1, clase: 'recto' });
  jugar(m, 6);
  assert.equal(m.tiro, null, 'se comieron los dos');
  assert.equal(m.racha, 3);
  m.tirosBichos.push({ x: m.nave.x + 8, x0: m.nave.x + 8, edad: 0, y: NAVE_Y - 4, vel: 2, clase: 'recto' });
  jugar(m, 6);
  assert.equal(m.fase, 'golpeado');
  assert.equal(m.racha, 0);
});

test('Drogocop tira de a ráfagas de tres, y si lo bajás se calla', () => {
  const m = quieto(3);
  m.formacion.tiroReloj = 1;
  // Solo la fila de abajo, que es la que tira.
  let tiros = 0;
  for (let i = 0; i < RAFAGA.cada * RAFAGA.balas + 2; i++) {
    avanzar(m, MANDO_SUELTO);
    m.formacion.tiroReloj = 1_000_000;
    tiros += m.eventos.filter((e) => e === 'tiro').length;
  }
  assert.equal(tiros, RAFAGA.balas);

  const otro = quieto(3);
  otro.formacion.tiroReloj = 1;
  avanzar(otro, MANDO_SUELTO);
  otro.formacion.tiroReloj = 1_000_000;
  assert.ok(otro.formacion.rafaga);
  const r = otro.formacion.rafaga!;
  otro.bichos.find((b) => b.fila === r.fila && b.col === r.col)!.vivo = false;
  jugar(otro, RAFAGA.cada + 1);
  assert.equal(otro.formacion.rafaga, null);
  assert.equal(otro.tirosBichos.length, 1);
});

test('los corazones de la novia bajan meciéndose', () => {
  const m = quieto(4);
  m.formacion.tiroReloj = 1;
  avanzar(m, MANDO_SUELTO);
  m.formacion.tiroReloj = 1_000_000;
  const t = m.tirosBichos[0]!;
  assert.equal(t.clase, 'mecido');
  const xs: number[] = [];
  for (let i = 0; i < 70 && m.tirosBichos.length > 0; i++) {
    avanzar(m, MANDO_SUELTO);
    xs.push(t.x - t.x0);
  }
  assert.ok(Math.max(...xs) > 5 && Math.min(...xs) < -5, 'va para los dos lados');
});

test('entre oleada y oleada la nave se puede acomodar', () => {
  const m = crearMundo(CURVA);
  for (const b of m.bichos) b.vivo = false;
  avanzar(m, MANDO_SUELTO);
  const x = m.nave.x;
  jugar(m, 10, { ...MANDO_SUELTO, izquierda: true });
  assert.equal(m.fase, 'cambio');
  assert.ok(m.nave.x < x);
});

test('si te pegan perdés una nave, el juego se congela y volvés parpadeando', () => {
  const m = crearMundo(CURVA);
  m.formacion.tiroReloj = 10_000;
  m.tirosBichos.push({ x: m.nave.x + 8, x0: m.nave.x + 8, edad: 0, y: NAVE_Y - 6, vel: 2, clase: 'recto' });
  jugar(m, 6);
  assert.equal(m.vidas, VIDAS - 1);
  assert.equal(m.fase, 'golpeado');
  jugar(m, ESPERA.golpe);
  assert.equal(m.fase, 'jugando');
  assert.ok(m.nave.gracia > 0, 'vuelve con su rato de gracia');
  assert.equal(m.tirosBichos.length, 0, 'se limpian las balas');
  // Con gracia, ni tira ni lo tocan.
  m.tirosBichos.push({ x: m.nave.x + 8, x0: m.nave.x + 8, edad: 0, y: NAVE_Y, vel: 2, clase: 'recto' });
  avanzar(m, TIRANDO);
  assert.equal(m.tiro, null);
  jugar(m, 6);
  assert.equal(m.vidas, VIDAS - 1);
});

test('con la última nave rota termina la partida, por las naves', () => {
  const m = crearMundo(CURVA);
  m.vidas = 1;
  m.formacion.tiroReloj = 10_000;
  m.tirosBichos.push({ x: m.nave.x + 8, x0: m.nave.x + 8, edad: 0, y: NAVE_Y - 4, vel: 2, clase: 'recto' });
  jugar(m, 6 + ESPERA.golpe);
  assert.equal(m.fase, 'terminado');
  assert.equal(m.motivo, 'naves');
});

test('si un bicho llega a la fila de la nave se pierde de una, aunque queden naves (BR-43)', () => {
  const m = crearMundo(CURVA);
  // La fila de abajo (la tercera) apenas toca la línea: 2 de margen y 12 de dibujo.
  m.formacion.y = LINEA_INVASION - 2 * 16 - 2 - 12;
  m.formacion.tiroReloj = 10_000;
  avanzar(m, MANDO_SUELTO);
  assert.equal(m.fase, 'invadido');
  jugar(m, ESPERA.invasion);
  assert.equal(m.fase, 'terminado');
  assert.equal(m.motivo, 'invasion');
  assert.equal(m.vidas, VIDAS);
});

test('limpiar una oleada trae la que sigue, y la séptima cierra con el bono de naves (BR-41)', () => {
  const m = crearMundo(CURVA);
  for (const b of m.bichos) b.vivo = false;
  avanzar(m, MANDO_SUELTO);
  assert.equal(m.fase, 'cambio');
  jugar(m, ESPERA.cambio);
  assert.equal(m.fase, 'entrando');
  assert.equal(m.indice, 1);
  assert.notEqual(faltaParaEntrar(m, 0), 0, 'la formación entra de costado');
  assert.ok(faltaParaEntrar(m, 0) * faltaParaEntrar(m, 1) < 0, 'una fila por cada lado');
  jugar(m, ESPERA.entrada, TIRANDO);
  assert.equal(m.fase, 'jugando');
  assert.equal(faltaParaEntrar(m, 0), 0);
  assert.equal(m.tiro, null, 'mientras entran no se tira');

  m.indice = CURVA.oleadas.length - 1;
  for (const b of m.bichos) b.vivo = false;
  const antes = m.puntos;
  avanzar(m, MANDO_SUELTO);
  assert.equal(m.fase, 'cierre');
  assert.equal(m.puntos, antes + VIDAS * BONO_POR_NAVE);
  jugar(m, ESPERA.cierre);
  assert.equal(m.fase, 'ganado');
});

test('la marcha se apura a medida que caen bichos', () => {
  const m = crearMundo(CURVA);
  jugar(m, 200);
  const lleno = m.formacion.reloj;
  const pasosLleno = m.formacion.pasos;
  for (const b of m.bichos.slice(1)) b.vivo = false;
  const otro = clonar(m);
  jugar(otro, 200);
  assert.ok(otro.formacion.pasos - pasosLleno > 200 / CURVA.oleadas[0]!.intervalo + 5, `${lleno}`);
});

test('el mundo no tiene azar suelto: la misma partida sale igual', () => {
  const a = crearMundo(CURVA);
  const b = crearMundo(CURVA);
  pilotear(a, sinEsquivar);
  pilotear(b, sinEsquivar);
  assert.equal(a.cuadro, b.cuadro);
  assert.equal(a.puntos, b.puntos);
});

for (const semilla of [1996, 7, 42]) {
  test(`el piloto limpia las siete oleadas (BR-45, semilla ${semilla})`, () => {
    const m = crearMundo(CURVA, semilla);
    const corrida = pilotear(m, decidir);
    assert.equal(m.fase, 'ganado', `quedó en la oleada ${m.indice + 1}, ${m.fase}, ${m.motivo}`);
    assert.equal(corrida.porOleada.length, 7);
    // `US-13` criterio 3 pide dos o tres minutos para una persona. El piloto no erra un tiro y no
    // duda, así que es el piso: si él tarda menos de minuto y medio, la partida quedó corta para
    // cualquiera (`FIND-169`). El techo es el de la sesión: tres minutos.
    assert.ok(corrida.cuadros / 60 >= 95 && corrida.cuadros / 60 <= 180, `${corrida.cuadros / 60} s`);
  });
}

test('el torpe pierde las tres naves en la primera oleada (US-13 criterio 9)', () => {
  const m = crearMundo(CURVA);
  pilotear(m, torpe);
  assert.equal(m.fase, 'terminado');
  assert.equal(m.motivo, 'naves');
  assert.equal(m.indice, 0);
});

test('el que apunta y no esquiva no pasa de la mitad: la séptima no la pasa cualquiera', () => {
  for (const semilla of [1996, 7, 42, 5, 99]) {
    const m = crearMundo(CURVA, semilla);
    pilotear(m, sinEsquivar);
    assert.equal(m.fase, 'terminado', `semilla ${semilla}`);
    assert.ok(m.indice >= 1 && m.indice <= 5, `semilla ${semilla}: cayó en la oleada ${m.indice + 1}`);
  }
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { problemasDeLaCurva } from './curva.ts';
import { FIGURAS } from './figuras.ts';
import {
  ANCHO_JEFE,
  AVISO_JEFE,
  BONO_POR_NAVE,
  DESTELLO,
  ESCALONES_DE_RACHA,
  ESPERA,
  LINEA_INVASION,
  MANDO_SUELTO,
  NAVE_Y,
  PARADAS_X,
  PARADA_Y,
  PASA_Y,
  RAFAGA,
  VIDAS,
  avanzar,
  clonar,
  crearMundo,
  faltaParaEntrar,
  multiplicador,
  posicionDe,
  posicionDelZumba,
  quedaDeParadas,
  tramoDelJefe,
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
  const jefe = { ...CURVA.jefe, vida: 25, tramos: [...CURVA.jefe.tramos].reverse() };
  assert.equal(problemasDeLaCurva({ ...CURVA, jefe }, new Set(Object.keys(FIGURAS))).length, 3);
  const bondi = { ...CURVA.bondi, abolla: 2 };
  assert.equal(problemasDeLaCurva({ ...CURVA, bondi }, new Set(Object.keys(FIGURAS))).length, 1);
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
  sinParadas(m);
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
  sinParadas(m);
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

test('limpiar una oleada trae la que sigue, y la séptima trae al jefe', () => {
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
  avanzar(m, MANDO_SUELTO);
  assert.equal(m.fase, 'cambio');
  assert.equal(m.jefe, null);
  jugar(m, ESPERA.cambio);
  assert.ok(m.eventos.includes('jefe'));
  jugar(m, ESPERA.entrada);
  assert.equal(m.fase, 'jugando');
  assert.equal(m.jefe!.vida, CURVA.jefe.vida);
  assert.equal(m.indice, CURVA.oleadas.length - 1, 'sigue en el paisaje de la séptima');
});

/** Como se llega a la final: con las paradas rotas. */
function sinParadas(m: Mundo): void {
  for (const p of m.paradas) p.pedazos.fill(false);
}

/** El jefe ya en su lugar, que no ataca: para probar una regla sola. */
function conJefe(semilla = 1996): Mundo {
  const m = crearMundo(CURVA, semilla);
  m.indice = CURVA.oleadas.length - 1;
  for (const b of m.bichos) b.vivo = false;
  jugar(m, 1 + ESPERA.cambio + ESPERA.entrada);
  assert.ok(m.jefe);
  m.jefe!.ataqueReloj = 1_000_000;
  return m;
}

/** Un tiro tuyo a un paso de darle al Zumba, o a la chapa de al lado. */
function tirarle(m: Mundo, aQue: 'zumba' | 'chapa'): void {
  const z = posicionDelZumba(m.jefe!);
  const x = aQue === 'zumba' ? z.x + 6 : m.jefe!.x + ANCHO_JEFE / 2;
  m.tiro = { x, y: z.y + (aQue === 'zumba' ? 20 : 10) };
  avanzar(m, MANDO_SUELTO);
}

test('al jefe le duele el Zumba; la chapa se come el tiro y no corta la racha', () => {
  const m = conJefe();
  tirarle(m, 'zumba');
  assert.ok(m.eventos.includes('toca'));
  assert.equal(m.jefe!.vida, CURVA.jefe.vida - 1);
  assert.equal(m.puntos, CURVA.jefe.valor);
  assert.equal(m.racha, 1);
  tirarle(m, 'chapa');
  assert.ok(m.eventos.includes('chapa'));
  assert.equal(m.tiro, null);
  assert.equal(m.jefe!.vida, CURVA.jefe.vida - 1);
  assert.equal(m.racha, 1);
});

test('el jefe cambia de tramo a cada tercio, y el último trae el premio y el bono (BR-41)', () => {
  const m = conJefe();
  const tercio = CURVA.jefe.vida / CURVA.jefe.tramos.length;
  let enojos = 0;
  for (let i = 0; i < CURVA.jefe.vida - 1; i++) {
    assert.equal(tramoDelJefe(m), Math.floor(i / tercio));
    tirarle(m, 'zumba');
    enojos += m.eventos.filter((e) => e === 'enoja').length;
    m.jefe!.ataqueReloj = 1_000_000;
  }
  assert.equal(enojos, CURVA.jefe.tramos.length - 1);
  const antes = m.puntos;
  tirarle(m, 'zumba');
  assert.ok(m.eventos.includes('derrumbe'));
  assert.equal(m.fase, 'cierre');
  assert.equal(m.puntos - antes, CURVA.jefe.valor * multiplicador(m.racha) + CURVA.jefe.premio + VIDAS * BONO_POR_NAVE);
  jugar(m, ESPERA.cierre);
  assert.equal(m.fase, 'ganado');
});

test('el golpe final gana aunque una bala te toque en el mismo cuadro (FIND-178)', () => {
  for (const vidas of [1, VIDAS]) {
    const m = conJefe();
    m.vidas = vidas;
    m.jefe!.vida = 1;
    m.tirosBichos.push({ x: m.nave.x + 8, x0: m.nave.x + 8, edad: 0, y: NAVE_Y + 2, vel: 1, clase: 'recto' });
    tirarle(m, 'zumba');
    assert.equal(m.fase, 'cierre');
    assert.equal(m.vidas, vidas);
    assert.equal(m.puntos, CURVA.jefe.valor + CURVA.jefe.premio + vidas * BONO_POR_NAVE);
    jugar(m, ESPERA.cierre);
    assert.equal(m.fase, 'ganado');
  }
});

test('el jefe no destella más de tres veces por segundo (UX-41 §4, FIND-179)', () => {
  const m = conJefe();
  const prende: number[] = [];
  for (let i = 0; i < 60; i++) {
    const antes = m.jefe!.tocado;
    if (i % 6 === 0) tirarle(m, 'zumba');
    else avanzar(m, MANDO_SUELTO);
    if (m.jefe!.tocado > antes) prende.push(i);
  }
  assert.ok(prende.length > 1);
  prende.slice(1).forEach((c, i) => assert.ok(c - prende[i]! >= DESTELLO, `${prende}`));

  m.jefe!.vida = 1;
  tirarle(m, 'zumba');
  const nacen: number[] = [];
  while (m.fase === 'cierre') {
    avanzar(m, MANDO_SUELTO);
    if (m.estallidos.some((e) => e.edad === 0)) nacen.push(m.cuadro);
  }
  assert.ok(nacen.length >= 3, 'el derrumbe se ve');
  nacen.slice(1).forEach((c, i) => assert.ok(c - nacen[i]! >= DESTELLO, `${nacen}`));
});

test('el jefe avisa antes de atacar, y el abanico va a buscar a la nave', () => {
  const m = conJefe();
  m.nave.x = 2;
  m.jefe!.ataqueReloj = AVISO_JEFE + 1;
  avanzar(m, MANDO_SUELTO);
  assert.ok(m.eventos.includes('avisa'));
  assert.equal(m.tirosBichos.length, 0);
  jugar(m, AVISO_JEFE);
  assert.equal(m.tirosBichos.length, CURVA.jefe.tramos[0]!.balas);
  assert.ok(m.tirosBichos[1]!.abre! < 0, 'la del medio tuerce para el lado de la nave');
});

test('en el segundo tramo el Zumba se pasa de estribo, y el bondi suelta uno que no vuelve', () => {
  const m = conJefe();
  const tramo = CURVA.jefe.tramos[1]!;
  m.jefe!.vida = CURVA.jefe.vida - CURVA.jefe.vida / CURVA.jefe.tramos.length;
  m.jefe!.cambiaReloj = 1;
  const lado = m.jefe!.cuelgaX;
  jugar(m, 60);
  assert.notEqual(m.jefe!.cuelgaX, lado);

  m.jefe!.turno = tramo.ataques.indexOf('suelta');
  m.jefe!.ataqueReloj = 1;
  avanzar(m, MANDO_SUELTO);
  assert.equal(m.bichos.length, 1);
  m.jefe!.ataqueReloj = 1_000_000;
  m.nave.gracia = 1_000;
  jugar(m, 200);
  assert.equal(m.bichos.length, 0);
});

test('el jefe baja en cada borde, y si llega a la nave se pierde (BR-43)', () => {
  const m = conJefe();
  const y = m.jefe!.y;
  m.jefe!.x = 2;
  m.jefe!.dir = -1;
  avanzar(m, MANDO_SUELTO);
  assert.equal(m.jefe!.y, y + CURVA.jefe.baja);
  assert.equal(m.jefe!.dir, 1);
  m.jefe!.y = LINEA_INVASION;
  avanzar(m, MANDO_SUELTO);
  assert.equal(m.fase, 'invadido');
});

test('el que apunta y no esquiva casi nunca baja al jefe, ni con las tres naves', () => {
  // Sin paradas la pelea no usa el azar: lo que la cambia es dónde arranca la nave (`FIND-180`).
  let gana = 0;
  let van = 0;
  for (const abolladuras of [0, CURVA.oleadas.length]) {
    for (let x = 2; x <= 142; x += 5) {
      const m = crearMundo(CURVA);
      sinParadas(m);
      m.abolladuras = abolladuras;
      m.indice = CURVA.oleadas.length - 1;
      m.nave.x = x;
      for (const b of m.bichos) b.vivo = false;
      pilotear(m, sinEsquivar);
      van++;
      if (m.fase === 'ganado') gana++;
    }
  }
  assert.ok(gana <= van / 10, `ganó ${gana} de ${van}`);
});

test('la nave arranca y vuelve con el cielo libre: su primer tiro no da en una parada', () => {
  const m = quieto();
  avanzar(m, TIRANDO);
  jugar(m, 10);
  assert.ok(m.tiro && m.tiro.y < PARADA_Y);
  assert.equal(quedaDeParadas(m), 1);
});

test('la parada se come las balas de los dos lados, se gasta, y no corta la racha', () => {
  const m = quieto();
  m.racha = 7;
  const centro = PARADAS_X[1] + 10;
  m.nave.x = centro - 8;
  // Abajo de la parada una bala no llega: le saca un pedazo.
  m.tirosBichos.push({ x: centro, x0: centro, edad: 0, y: PARADA_Y - 12, vel: 2, clase: 'recto' });
  jugar(m, 10);
  assert.equal(m.tirosBichos.length, 0);
  assert.equal(m.vidas, VIDAS);
  const queda = quedaDeParadas(m);
  assert.ok(queda < 1);
  // Y un tiro tuyo, tampoco: abre un agujero, y a los pocos tiros pasa.
  avanzar(m, TIRANDO);
  jugar(m, 5);
  assert.equal(m.tiro, null);
  assert.ok(quedaDeParadas(m) < queda);
  assert.equal(m.racha, 7);
  let paso = false;
  for (let i = 0; i < 90 && !paso; i++) {
    avanzar(m, TIRANDO);
    const t = m.tiro as Mundo['tiro'];
    paso = t !== null && t.y < PARADA_Y - 5;
  }
  assert.ok(paso, 'con unos tiros se abre una ranura');
});

test('las paradas no se arreglan entre oleadas, y un bicho que baja se las lleva puestas', () => {
  const m = quieto();
  m.paradas[0]!.pedazos.fill(false);
  for (const b of m.bichos) b.vivo = false;
  jugar(m, 1 + ESPERA.cambio + ESPERA.entrada);
  assert.equal(m.indice, 1);
  assert.ok(m.paradas[0]!.pedazos.every((p) => !p));
  const antes = quedaDeParadas(m);
  m.formacion.tiroReloj = 10_000;
  m.formacion.reloj = 10_000;
  m.formacion.y = PARADA_Y - 2 * 16 - 8;
  avanzar(m, MANDO_SUELTO);
  assert.equal(m.fase, 'jugando');
  assert.ok(quedaDeParadas(m) < antes);
});

test('una vez por oleada pasa el último bondi, y si no le das se va', () => {
  const m = quieto();
  let asomos = 0;
  let visto = 0;
  for (let i = 0; i < CURVA.oleadas[0]!.pasa + 600; i++) {
    avanzar(m, MANDO_SUELTO);
    asomos += m.eventos.filter((e) => e === 'asoma').length;
    if (m.pasa) visto++;
  }
  assert.equal(asomos, 1);
  assert.ok(visto > 200 && visto < 400, `se ve ${visto} cuadros`);
  assert.equal(m.pasa, null);
  assert.equal(m.abolladuras, 0);
});

test('darle al bondi que pasa paga, suma a la racha y le saca vida al jefe', () => {
  const m = quieto();
  m.pasa = { x: 60, dir: 1, huye: false };
  m.tiro = { x: 72, y: PASA_Y + 10 };
  avanzar(m, MANDO_SUELTO);
  assert.ok(m.eventos.includes('abolla'));
  assert.equal(m.puntos, CURVA.bondi.valor);
  assert.equal(m.racha, 1);
  assert.equal(m.abatidos, 0, 'no es un bicho');
  // Se va rápido, y mientras se va no se le puede dar de nuevo: el tiro sigue de largo.
  const x = m.pasa!.x;
  m.tiro = { x: Math.round(x) + 12, y: PASA_Y + 10 };
  avanzar(m, MANDO_SUELTO);
  assert.equal(m.abolladuras, 1);
  assert.ok(m.pasa!.x - x > CURVA.bondi.velocidad * 2);

  m.indice = CURVA.oleadas.length - 1;
  for (const b of m.bichos) b.vivo = false;
  jugar(m, 1 + ESPERA.cambio + ESPERA.entrada);
  assert.equal(m.jefe!.vida, CURVA.jefe.vida - CURVA.bondi.abolla);
  assert.equal(tramoDelJefe(m), 0);
  assert.equal(m.pasa, null, 'ya no pasa: está acá');
});

test('si limpiás la oleada con el bondi en el cielo, termina de cruzar (FIND-184)', () => {
  const m = quieto();
  m.pasa = { x: 20, dir: 1, huye: false };
  for (const b of m.bichos) b.vivo = false;
  let x = 20;
  while (m.pasa) {
    avanzar(m, MANDO_SUELTO);
    if (m.pasa) x = m.pasa.x;
  }
  assert.equal(m.indice, 1);
  assert.ok(x > 158, `se fue en ${x}`);

  // Y en la última se apura: cuando entra el jefe ya no está.
  const u = quieto();
  u.indice = CURVA.oleadas.length - 1;
  u.pasa = { x: -28, dir: 1, huye: false };
  for (const b of u.bichos) b.vivo = false;
  avanzar(u, MANDO_SUELTO);
  let ultima = -28;
  while (u.fase === 'cambio') {
    avanzar(u, MANDO_SUELTO);
    if (u.pasa) ultima = u.pasa.x;
  }
  assert.ok(u.jefe && !u.pasa);
  assert.ok(ultima > 150, `se fue en ${ultima}`);
});

test('el Zumba y el bondi del jefe se llevan puestas las paradas que tocan', () => {
  for (const quien of ['el Zumba', 'el bondi'] as const) {
    const m = conJefe();
    m.jefe!.ataqueReloj = 1_000_000;
    const z = posicionDelZumba(m.jefe!);
    m.jefe!.x = PARADAS_X[0] - (quien === 'el Zumba' ? z.x - m.jefe!.x : 0);
    m.jefe!.y = PARADA_Y - (quien === 'el Zumba' ? z.y - m.jefe!.y : 0);
    avanzar(m, MANDO_SUELTO);
    assert.ok(quedaDeParadas(m) < 1, quien);
  }
});

test('ensayar no toca el original: las paradas y el bondi se clonan', () => {
  const m = quieto();
  m.pasa = { x: 40, dir: 1, huye: false };
  const copia = clonar(m);
  sinParadas(copia);
  jugar(copia, 10);
  assert.equal(quedaDeParadas(m), 1);
  assert.equal(m.pasa.x, 40);
});

test('la cadencia baja en todas las oleadas (BR-42)', () => {
  CURVA.oleadas.slice(1).forEach((o, i) => assert.ok(o.cadencia < CURVA.oleadas[i]!.cadencia, o.tema));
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
  test(`el piloto limpia las siete oleadas y baja al jefe (BR-45, semilla ${semilla})`, () => {
    const m = crearMundo(CURVA, semilla);
    const corrida = pilotear(m, decidir);
    assert.equal(m.fase, 'ganado', `quedó en la oleada ${m.indice + 1}, ${m.fase}, ${m.motivo}`);
    assert.equal(corrida.porOleada.length, 8);
    const jefe = corrida.porOleada[7]! / 60;
    assert.ok(jefe >= 15 && jefe <= 35, `el jefe duró ${jefe} s`);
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

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { LADO, VIAJE_MINIMO, armarCiudad, cuadras, problemasDeLaCiudad, type Banco, type Dir } from './ciudad.ts';
import {
  APURO_SEG,
  CADA_CUANTO_FIERA,
  CASTIGO_SEG,
  ESPERAN,
  MANDO_SUELTO,
  PACIENCIA_SEG,
  PASOS_POR_SEG,
  RELOJ_INICIAL_SEG,
  TOQUES_INICIALES,
  avanzar,
  baldosaDelTaxi,
  bono,
  crearMundo,
  ganasDePropina,
  largoDeSombra,
  metas,
  pagaDe,
  radioDeLuz,
  tarifaDe,
  vecesDeRacha,
  type Evento,
  type Mundo,
} from './mundo.ts';
import { mandoDelPiloto, pilotear } from './piloto.ts';

/**
 * "Toxi Taxi" (`D-95`), jugado sin pantalla: la ciudad de `taxi.json` y las reglas de `mundo.ts`.
 */

const BANCO = JSON.parse(readFileSync('src/data/taxi.json', 'utf-8')) as Banco;
const CIUDAD = armarCiudad(BANCO);

const con = (cambios: Partial<Banco>): Banco => ({ ...BANCO, ...cambios });

test('la ciudad de taxi.json está bien escrita', () => {
  assert.deepEqual(problemasDeLaCiudad(BANCO), []);
  assert.equal(CIUDAD.paradas.length, BANCO.lugares.length);
});

test('ese control sabe encontrar: un callejón, una letra de más, un lugar sin calle', () => {
  const callejon = BANCO.mapa.map((f, y) => (y === 0 ? `#${f.slice(1, 3)}#${f.slice(4)}` : f));
  assert.ok(problemasDeLaCiudad(con({ mapa: callejon })).some((p) => p.includes('callejón')));
  const rara = BANCO.mapa.map((f, y) => (y === 5 ? `${f.slice(0, 2)}?${f.slice(3)}` : f));
  assert.ok(problemasDeLaCiudad(con({ mapa: rara })).some((p) => p.includes('leyenda')));
  const encerrado = BANCO.mapa.map((f, y) => (y === 2 ? `${f.slice(0, 2)}K${f.slice(3)}` : f.replace('K', '#')));
  assert.ok(problemasDeLaCiudad(con({ mapa: encerrado })).some((p) => p.includes('sin una calle')));
  assert.ok(problemasDeLaCiudad(con({ jaula: 'luna' })).some((p) => p.includes('jaula')));
});

test('de una parada a otra se llega, y la distancia es la misma de ida y de vuelta', () => {
  CIUDAD.paradas.forEach((_, a) => {
    CIUDAD.paradas.forEach((__, b) => {
      assert.ok(cuadras(CIUDAD, a, b) >= 0);
      assert.equal(cuadras(CIUDAD, a, b), cuadras(CIUDAD, b, a));
    });
  });
});

/** Juega `pasos` con un mando fijo y junta lo que pasó. */
function jugar(m: Mundo, pasos: number, dir: Dir | null, toque = false): Evento[] {
  const visto: Evento[] = [];
  for (let i = 0; i < pasos; i++) {
    avanzar(m, { dir, toque: toque && i === 0 });
    visto.push(...m.eventos);
  }
  return visto;
}

test('quieto en la terminal, el reloj no corre', () => {
  const m = crearMundo(CIUDAD, 3);
  jugar(m, 300, null);
  assert.equal(m.reloj, RELOJ_INICIAL_SEG * PASOS_POR_SEG);
  assert.equal(m.arranco, false);
});

test('el taxi no se sale de la calle: contra la pared, frena', () => {
  const m = crearMundo(CIUDAD, 3);
  // Para arriba por la calle de la terminal, hasta el borde de la ciudad.
  const visto = jugar(m, 2000, 0);
  assert.equal(m.andando, false);
  assert.ok(visto.includes('choque'));
  assert.ok(CIUDAD.filas[(m.y - LADO / 2) / LADO]![(m.x - LADO / 2) / LADO] === '.');
});

test('al que frena lo alcanza la sombra, y le saca segundos una sola vez', () => {
  const m = crearMundo(CIUDAD, 3);
  // A la derecha por la calle larga de la terminal, hasta el fondo: ahí frena.
  const visto = jugar(m, 900, 1);
  assert.equal(m.andando, false);
  assert.equal(visto.filter((e) => e === 'sombra').length, 1, 'alcanza una vez y se va atrás de nuevo');
  assert.equal(m.alcanzadas, 1);
  const sinCastigo = RELOJ_INICIAL_SEG * PASOS_POR_SEG - 900;
  assert.ok(m.reloj <= sinCastigo - CASTIGO_SEG * PASOS_POR_SEG + bono(1, 34) * PASOS_POR_SEG * 2);
});

test('volver sobre tus pasos es ir de frente a la sombra', () => {
  const m = crearMundo(CIUDAD, 3);
  jugar(m, 200, 1);
  assert.ok(m.sombra.despierta, 'la sombra ya salió');
  const visto = jugar(m, 120, 3);
  assert.ok(visto.includes('sombra'));
});

test('un toque deja quieta a la sombra, y se gasta', () => {
  const m = crearMundo(CIUDAD, 3);
  jugar(m, 200, 1);
  // Viene pegada: con el largo entero de ventaja, el toque no tiene nada que frenar.
  m.sombra.atras = 40;
  jugar(m, 1, 1);
  const antes = m.sombra.x;
  const visto = jugar(m, 30, 1, true);
  assert.ok(visto.includes('toque'));
  assert.equal(m.toques, TOQUES_INICIALES - 1);
  assert.equal(m.sombra.x, antes, 'no se movió');
  m.toques = 0;
  assert.ok(jugar(m, 1, 1, true).includes('sinToques'));
});

test('adentro de un enjambre el taxi anda a menos de la mitad, y el toque lo espanta', () => {
  const lento = crearMundo(CIUDAD, 3);
  const libre = crearMundo(CIUDAD, 3);
  libre.moscas.length = 0;
  lento.moscas.length = 1;
  Object.assign(lento.moscas[0]!, { x: lento.x + 40, y: lento.y, dir: 3, acum: 0, espantado: 0 });
  const visto = jugar(lento, 60, 1);
  jugar(libre, 60, 1);
  assert.ok(visto.includes('moscas'));
  assert.ok(lento.x < libre.x - 8, 'las moscas frenan');

  const conToque = crearMundo(CIUDAD, 3);
  conToque.moscas.length = 1;
  Object.assign(conToque.moscas[0]!, { x: conToque.x + 40, y: conToque.y, dir: 3, acum: 0, espantado: 0 });
  jugar(conToque, 60, 1, true);
  assert.equal(conToque.x, libre.x, 'espantadas, no frenan');
});

test('la misma semilla da la misma partida, y otra semilla da otra', () => {
  const a = crearMundo(CIUDAD, 7);
  const b = crearMundo(CIUDAD, 7);
  const c = crearMundo(CIUDAD, 8);
  pilotear(a, 3000);
  pilotear(b, 3000);
  pilotear(c, 3000);
  assert.deepEqual([a.x, a.y, a.guita, a.reloj], [b.x, b.y, b.guita, b.reloj]);
  assert.notDeepEqual([a.x, a.y, a.guita, a.nacidos], [c.x, c.y, c.guita, c.nacidos]);
});

test('el piloto juega la partida entera: cobra, pasa de noche y el reloj siempre termina', () => {
  for (const semilla of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) {
    const m = crearMundo(CIUDAD, semilla);
    const corrida = pilotear(m, 15 * 60 * PASOS_POR_SEG);
    const segundos = corrida.pasos / PASOS_POR_SEG;
    assert.ok(corrida.termino, `semilla ${semilla}: a los quince minutos sigue jugando`);
    assert.ok(m.viajes >= 8, `semilla ${semilla}: cobró ${m.viajes} viajes`);
    assert.ok(m.noche >= 3, `semilla ${semilla}: llegó a la noche ${m.noche}`);
    // La sesión del sitio es de dos o tres minutos: el piloto, que no frena nunca, no pasa de cuatro.
    assert.ok(segundos >= 90 && segundos <= 240, `semilla ${semilla}: duró ${Math.round(segundos)} s`);
  }
});

test('siempre hay de dónde elegir: esperan varios, cada uno en su parada y lejos del taxi', () => {
  const m = crearMundo(CIUDAD, 4);
  assert.equal(m.esperan.length, ESPERAN);
  assert.equal(new Set(metas(m)).size, ESPERAN, 'no hay dos en la misma parada');
  for (const p of m.esperan) {
    assert.ok(CIUDAD.campos[p.origen]![baldosaDelTaxi(m)]! >= 5, 'nadie aparece al lado del taxi');
    assert.ok(cuadras(CIUDAD, p.origen, p.destino) >= VIAJE_MINIMO, 'nadie va a la vuelta');
  }
  let menos = ESPERAN;
  let visto = 0;
  while (!m.terminado) {
    avanzar(m, mandoDelPiloto(m));
    menos = Math.min(menos, m.esperan.length);
    visto = Math.max(visto, m.esperan.length);
    assert.equal(new Set(m.esperan.map((p) => p.origen)).size, m.esperan.length);
    for (const p of m.esperan) {
      if (!p.fiera) continue;
      assert.notEqual(p.origen, CIUDAD.jaula, 'la fiera no sube en el zoológico');
      assert.notEqual(p.destino, CIUDAD.jaula, 'ni vuelve');
    }
  }
  assert.equal(visto, ESPERAN);
  assert.ok(menos >= 1, 'el taxi nunca se queda sin nadie a quien ir a buscar');
});

test('el que espera se cansa: sin que nadie lo levante, se va y aparece otro', () => {
  const m = crearMundo(CIUDAD, 3);
  const primeros = m.esperan.map((p) => p.origen * 100 + p.destino);
  // El reloj corre, pero el taxi se queda en la terminal: nadie los va a buscar.
  m.arranco = true;
  const visto: Evento[] = [];
  for (let i = 0; i < (PACIENCIA_SEG + 4) * PASOS_POR_SEG; i++) {
    avanzar(m, MANDO_SUELTO);
    visto.push(...m.eventos);
  }
  assert.ok(visto.filter((e) => e === 'seFue').length >= ESPERAN - 1, 'se fueron');
  assert.equal(m.seFueron, visto.filter((e) => e === 'seFue').length);
  assert.ok(m.esperan.length >= 1, 'y vino otro');
  assert.ok(m.esperan.some((p) => !primeros.includes(p.origen * 100 + p.destino)) || m.nacidos > ESPERAN);
  assert.ok(APURO_SEG < PACIENCIA_SEG);
});

test('uno de cada cinco es la fiera: paga el triple, tres monedas, y el taxi anda más', () => {
  const m = crearMundo(CIUDAD, 5);
  let fieras = 0;
  let rapido = false;
  while (!m.terminado) {
    avanzar(m, mandoDelPiloto(m));
    if (m.eventos.includes('fiera')) {
      fieras++;
      const normal = cuadras(CIUDAD, m.origen, m.destino) * 10;
      assert.equal(tarifaDe(CIUDAD, { origen: m.origen, destino: m.destino, fiera: true }), normal * 3);
      assert.equal(pagaDe(CIUDAD, { origen: m.origen, destino: m.destino, fiera: true }), 3);
      rapido = true;
    }
  }
  assert.ok(fieras >= 1 && rapido, 'el piloto levantó a la fiera alguna vez');
  assert.ok(m.nacidos >= CADA_CUANTO_FIERA);
});

test('el que va lejos paga más monedas y suma más segundos', () => {
  const lejos = { origen: 0, destino: 0, fiera: false };
  const cerca = { origen: 0, destino: 0, fiera: false };
  let mas = 0;
  let menos = Infinity;
  CIUDAD.paradas.forEach((_, a) => {
    CIUDAD.paradas.forEach((__, b) => {
      const largo = cuadras(CIUDAD, a, b);
      if (largo < VIAJE_MINIMO) return;
      if (largo > mas) Object.assign(lejos, { origen: a, destino: b }), (mas = largo);
      if (largo < menos) Object.assign(cerca, { origen: a, destino: b }), (menos = largo);
    });
  });
  assert.equal(pagaDe(CIUDAD, cerca), 1);
  assert.equal(pagaDe(CIUDAD, lejos), 3);
  assert.ok(tarifaDe(CIUDAD, lejos) > tarifaDe(CIUDAD, cerca));
  assert.ok(bono(1, mas) > bono(1, menos));
});

test('la racha: cada viaje seguido vale más, tiene tope, y la sombra la corta', () => {
  assert.equal(vecesDeRacha(0), 1);
  assert.ok(vecesDeRacha(2) > vecesDeRacha(1));
  assert.equal(vecesDeRacha(50), vecesDeRacha(5));
  assert.equal(vecesDeRacha(50), 2, 'a lo sumo, el doble');

  const m = crearMundo(CIUDAD, 2);
  let segundo = 0;
  while (!m.terminado && m.viajes < 2) {
    avanzar(m, mandoDelPiloto(m));
    if ((m.eventos.includes('cobra') || m.eventos.includes('propina')) && m.viajes === 2) segundo = m.cobro.racha;
  }
  assert.equal(m.racha, 2);
  assert.ok(segundo > 0, 'el segundo viaje seguido cobró de más');
  assert.equal(m.cobro.racha, Math.round((m.cobro.tarifa + m.cobro.propina) * (vecesDeRacha(1) - 1)));

  // Frena contra una pared hasta que lo alcanza.
  m.quiere = null;
  let alcanzo = false;
  for (let i = 0; i < 2000 && !alcanzo && !m.terminado; i++) {
    avanzar(m, { dir: m.dir, toque: false });
    alcanzo = m.eventos.includes('sombra');
  }
  assert.ok(alcanzo);
  assert.equal(m.racha, 0);
  assert.equal(m.mejorRacha, 2);
});

test('las ganas de dejar propina bajan mientras dura el viaje, y sin pasaje no hay', () => {
  const m = crearMundo(CIUDAD, 6);
  assert.equal(ganasDePropina(m), 0);
  while (!m.terminado && m.fase !== 'lleva') avanzar(m, mandoDelPiloto(m));
  const alSubir = ganasDePropina(m);
  for (let i = 0; i < 60; i++) avanzar(m, mandoDelPiloto(m));
  assert.ok(alSubir > 0.95 && ganasDePropina(m) < alSubir);
});

test('cada noche: menos luz, la sombra más pegada y menos segundos por viaje, con piso', () => {
  for (let n = 1; n < 12; n++) {
    assert.ok(radioDeLuz(n + 1) <= radioDeLuz(n));
    assert.ok(largoDeSombra(n + 1) <= largoDeSombra(n));
    assert.ok(bono(n + 1) <= bono(n));
  }
  assert.ok(radioDeLuz(30) >= 40, 'siempre se ve la esquina que viene');
  assert.ok(largoDeSombra(30) >= 48);
  assert.ok(bono(30) >= 1);
});

test('terminada la partida, el mundo no se mueve más', () => {
  const m = crearMundo(CIUDAD, 2);
  pilotear(m, 15 * 60 * PASOS_POR_SEG);
  const foto = [m.x, m.y, m.guita, m.pasos, m.esperan.length, m.racha];
  avanzar(m, { dir: 0, toque: true });
  avanzar(m, MANDO_SUELTO);
  assert.deepEqual([m.x, m.y, m.guita, m.pasos, m.esperan.length, m.racha], foto);
});

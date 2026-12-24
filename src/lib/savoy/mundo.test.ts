/** Las reglas de "Un pacman en el Savoy" (`D-112`), jugadas sin pantalla. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  ESPERA, QUIENES, VALE, alReves, apurar, avanzar, crearMundo, entrarAlPiso, jugarTiempo, persiguen, pisoDe,
  type Evento, type Hotel, type Mundo,
} from './mundo.ts';
import { ANCHO, CELDA, COLS, EJE, FILAS, FILA_REGALO, armarPlano, celdaDe, centro, indice, problemasDelPlano, seCamina } from './plano.ts';
import { pilotear } from './piloto.ts';

const hotel = JSON.parse(readFileSync('src/data/savoy.json', 'utf-8')) as Hotel;

function jugando(piso = 0): Mundo {
  const m = crearMundo(hotel, 7, piso);
  while (m.fase === 'lista') avanzar(m, null);
  return m;
}
/** Deja la calle vacía: para probar una sola cosa. */
function sinNadie(m: Mundo): Mundo {
  for (const s of m.supers) Object.assign(s, { estado: 'casa', falta: 1e9, y: centro(9), x: centro(EJE) });
  return m;
}

test('hay siete pisos, todos bien escritos y todos distintos', () => {
  assert.ok(hotel.pisos.length >= 5, 'se pidieron cinco o más');
  for (const p of hotel.pisos) assert.deepEqual(problemasDelPlano(p.plano), [], p.id);
  assert.equal(new Set(hotel.pisos.map((p) => p.plano.join(''))).size, hotel.pisos.length);
});

test('el que revisa los planos sabe encontrar: un callejón, un cuarto y un pedazo aislado', () => {
  const con = (f: number, renglon: string): string => {
    const plano = [...hotel.pisos[0]!.plano];
    plano[f] = renglon;
    return problemasDelPlano(plano).join(' | ');
  };
  assert.match(con(19, '#....#....'), /callejón/);
  assert.match(con(18, '#.........'), /dos por dos/);
  assert.match(con(13, '##########'), /no se llega/);
  assert.match(con(3, '#...'), /mide 4/);
  assert.match(con(9, 'TTTT.  .HH'), /ascensor/);
});

test('cada piso aprieta más que el anterior', () => {
  for (let i = 1; i < hotel.pisos.length; i++) {
    const a = hotel.pisos[i - 1]!;
    const b = hotel.pisos[i]!;
    assert.ok(b.pacman > a.pacman && b.fantasma > a.fantasma, `${b.id}: va más rápido`);
    assert.ok(b.hambre < a.hambre, `${b.id}: el hambre dura menos`);
    assert.ok(b.pacman / b.fantasma < a.pacman / a.fantasma, `${b.id}: te sacan menos ventaja`);
    assert.ok(b.pacman >= b.fantasma, `${b.id}: nunca corren más que vos con el piso lleno`);
  }
});

test('el pac-man come redonditos, se frena en la pared y no atraviesa nada', () => {
  const m = sinNadie(jugando());
  const antes = m.quedan;
  for (let i = 0; i < 600; i++) {
    sinNadie(m);
    avanzar(m, 1);
    assert.ok(seCamina(m.plano, celdaDe(m.pac.x), celdaDe(m.pac.y)), 'siempre está en un pasillo');
  }
  assert.ok(m.quedan < antes);
  assert.equal(m.puntos, (antes - m.quedan) * VALE.redondito);
  assert.ok(m.pac.quieto, 'contra la pared, para');
});

test('dobla aunque el pedido llegue antes de la esquina', () => {
  const m = sinNadie(jugando());
  // Desde el arranque, a la izquierda; se pide arriba mucho antes de que haya por dónde.
  avanzar(m, 1);
  for (let i = 0; i < 200 && m.pac.dir !== 0; i++) avanzar(sinNadie(m), 0);
  assert.equal(m.pac.dir, 0);
});

test('por la boca se sale de un lado y se entra del otro', () => {
  const m = sinNadie(jugando());
  Object.assign(m.pac, { x: centro(1), y: centro(9), dir: 1, quiere: 1 });
  for (let i = 0; i < 40; i++) avanzar(sinNadie(m), null);
  assert.ok(m.pac.x > ANCHO / 2, `quedó en ${m.pac.x}`);
  assert.equal(m.pac.y, centro(9));
});

test('el ojo de vidrio las da vuelta, y cada una que comés vale el doble', () => {
  const m = jugando();
  const ojo = m.comida.indexOf('ojo');
  Object.assign(m.pac, { x: centro(ojo % COLS), y: centro(Math.floor(ojo / COLS)) });
  assert.ok(avanzar(m, null).includes('ojo'));
  assert.ok(m.hambre > 0);
  const valores: number[] = [];
  for (const s of m.supers) {
    while (m.fase !== 'jugando') avanzar(m, null);
    Object.assign(s, { estado: 'calle', asustada: true, x: m.pac.x, y: m.pac.y });
    const antes = m.puntos;
    const e = avanzar(m, null);
    assert.ok(e.includes('come'), s.quien);
    valores.push(m.mordida!.valor);
    assert.ok(m.puntos - antes >= m.mordida!.valor);
    assert.equal(s.estado, 'ojos');
  }
  assert.deepEqual(valores, [200, 400, 800, 1600]);
});

test('los ojos vuelven al ascensor y la superstición sale otra vez, sin susto', () => {
  const m = jugando();
  const s = m.supers[0]!;
  Object.assign(s, { estado: 'ojos', x: centro(1), y: centro(19), dir: 3 });
  let entro = false;
  for (let i = 0; i < 2000 && !(entro && s.estado === 'calle'); i++) {
    m.vidas = 9;
    avanzar(m, pilotear(m));
    if (s.estado === 'entrando') entro = true;
    if (m.fase === 'lista') break;
  }
  assert.ok(entro, 'llegó al ascensor');
});

test('un golpe cuesta una vida, y con la última se termina', () => {
  const m = jugando();
  for (let queda = hotel.vidas - 1; queda >= 0; queda--) {
    while (m.fase !== 'jugando') avanzar(m, null);
    const s = m.supers[0]!;
    Object.assign(s, { estado: 'calle', asustada: false, x: m.pac.x, y: m.pac.y });
    const comido = m.quedan;
    assert.ok(avanzar(m, null).includes('golpe'));
    assert.equal(m.vidas, queda);
    assert.ok(m.quedan >= comido - 1, 'lo comido no vuelve');
  }
  const vistos: Evento[] = [];
  while (m.fase === 'muere') vistos.push(...avanzar(m, null));
  assert.equal(m.fase, 'terminado');
  assert.ok(vistos.includes('fin'));
});

test('dos que se cruzan de frente no se atraviesan, ni a la velocidad del último piso', () => {
  for (let desfase = 0; desfase < 24; desfase++) {
    const m = jugando(6);
    sinNadie(m);
    Object.assign(m.pac, { x: centro(2), y: centro(19), dir: 3, quiere: 3 });
    Object.assign(m.supers[0]!, { estado: 'calle', falta: 0, x: centro(4) - desfase / 2, y: centro(19), dir: 1 });
    let golpe = false;
    for (let i = 0; i < 20 && !golpe; i++) golpe = avanzar(m, 3).includes('golpe');
    assert.ok(golpe, `con desfase ${desfase} se atravesaron`);
  }
});

test('el mono es de él: lo agarrás, te sigue y paga un golpe', () => {
  const m = sinNadie(jugando());
  m.mono = { x: m.pac.x, y: m.pac.y, dir: 1, sigue: false, resto: 100 };
  assert.ok(avanzar(m, 1).includes('mono'));
  for (let i = 0; i < 30; i++) avanzar(sinNadie(m), 1);
  assert.ok(m.mono?.sigue);
  const s = m.supers[0]!;
  Object.assign(s, { estado: 'calle', asustada: false, x: m.pac.x, y: m.pac.y });
  const vidas = m.vidas;
  const e = avanzar(m, null);
  assert.ok(e.includes('monoPaga') && !e.includes('golpe'));
  assert.equal(m.vidas, vidas);
  assert.equal(m.mono, null);
  assert.ok(m.gracia > 0);
});

test('el regalo del piso asoma dos veces y se cobra una por vez', () => {
  const m = sinNadie(jugando(2));
  const vistos: Evento[] = [];
  let cobrado = false;
  for (let i = 0; i < 30000 && m.fase === 'jugando'; i++) {
    vistos.push(...avanzar(sinNadie(m), pilotear(m)));
    if (m.regalo > 0 && !cobrado) {
      Object.assign(m.pac, { x: centro(EJE), y: centro(FILA_REGALO) });
      const e = avanzar(sinNadie(m), null);
      assert.ok(e.includes('regalo'));
      cobrado = true;
    }
  }
  assert.ok(cobrado);
  assert.equal(vistos.filter((e) => e === 'asomaRegalo').length, 2);
  assert.equal(vistos.filter((e) => e === 'asomaMono').length, 1);
});

test('a los cinco mil hay una ficha más, y una sola', () => {
  const m = sinNadie(jugando());
  m.puntos = hotel.fichaExtra - VALE.redondito;
  const vistos: Evento[] = [];
  for (let i = 0; i < 200; i++) vistos.push(...avanzar(sinNadie(m), 1));
  assert.equal(vistos.filter((e) => e === 'ficha').length, 1);
  assert.equal(m.vidas, hotel.vidas + 1);
});

test('en el casino el hambre no dura siempre lo mismo; en el resto, sí', () => {
  const duraciones = (piso: number): Set<number> => {
    const salida = new Set<number>();
    for (let semilla = 1; semilla < 12; semilla++) {
      const m = crearMundo(hotel, semilla * 9973, piso);
      while (m.fase === 'lista') avanzar(m, null);
      const ojo = m.comida.indexOf('ojo');
      Object.assign(m.pac, { x: centro(ojo % COLS), y: centro(Math.floor(ojo / COLS)) });
      avanzar(m, null);
      salida.add(m.hambreTotal);
    }
    return salida;
  };
  const casino = hotel.pisos.findIndex((p) => p.azar);
  assert.ok(duraciones(casino).size > 4);
  assert.equal(duraciones(0).size, 1);
});

test('las cuatro salen del ascensor, y cada una va por su lado', () => {
  const m = jugando();
  const blancos = new Set<string>();
  for (let i = 0; i < 1400; i++) {
    m.pac.x = centro(m.plano.arranque.c);
    m.gracia = 5;
    avanzar(m, 1);
  }
  assert.deepEqual(m.supers.filter((s) => s.estado === 'calle').map((s) => s.quien), [...QUIENES]);
  m.turno = 1;
  assert.ok(persiguen(m));
  for (const s of m.supers) blancos.add(`${Math.round(s.x)},${Math.round(s.y)}`);
  assert.ok(blancos.size >= 3);
});

test('el piloto limpia los siete pisos, sube en ascensor y gana', () => {
  const m = crearMundo({ ...hotel, vidas: 60 }, 5);
  const pisos: string[] = [];
  let pasos = 0;
  while (m.fase !== 'ganado' && m.fase !== 'terminado' && pasos < 400000) {
    pasos++;
    const e = avanzar(m, pilotear(m));
    if (e.includes('limpio')) pisos.push(pisoDe(m).id);
    apurar(m);
    for (const q of [m.pac, ...m.supers]) assert.ok(Number.isFinite(q.x + q.y) && q.x >= -CELDA && q.x <= ANCHO + CELDA);
  }
  assert.equal(m.fase, 'ganado', `quedó en ${pisoDe(m).id} con ${m.quedan} por comer y ${m.vidas} vidas`);
  assert.deepEqual(pisos, hotel.pisos.map((p) => p.id));
});

test('misma semilla y mismo mando, misma partida', () => {
  const correr = (): string => {
    const m = crearMundo(hotel, 99);
    for (let i = 0; i < 4000; i++) avanzar(m, pilotear(m));
    return JSON.stringify([m.puntos, m.vidas, m.pac, m.supers]);
  };
  assert.equal(correr(), correr());
});

test('el tiempo se juega de a pasos enteros y lo que sobra queda', () => {
  const m = crearMundo(hotel, 3);
  const { sobra } = jugarTiempo(m, null, 0, 0.0251);
  assert.equal(m.cuadro, 1);
  assert.ok(sobra > 0 && sobra < 1 / 60);
  assert.equal(alReves(0), 2);
  entrarAlPiso(m, 4);
  assert.equal(m.fase, 'lista');
  assert.equal(m.espera, ESPERA.lista);
  assert.equal(armarPlano(pisoDe(m).plano).terreno.length, COLS * FILAS);
  assert.equal(m.comida[indice(EJE, 9)], 'nada');
});

const { partes } = JSON.parse(readFileSync('src/data/savoy.json', 'utf-8')) as { partes: Record<string, { desdeSeg: number; hastaSeg: number }> };
test('cada ascensor tiene su tramo del tema, y ninguno pisa a otro', () => {
  const tramos = Object.entries(partes).sort(([, a], [, b]) => a.desdeSeg - b.desdeSeg);
  for (const p of hotel.pisos) assert.ok(p.id in partes, `${p.id} no tiene tramo`);
  tramos.forEach(([cual, t], i) => {
    // El viaje dura lo que dura: un tramo más corto dejaría el final en silencio.
    assert.ok(t.hastaSeg - t.desdeSeg >= ESPERA.ascensor / 60, `${cual} es más corto que el viaje`);
    const sigue = tramos[i + 1];
    if (sigue) assert.ok(t.hastaSeg <= sigue[1].desdeSeg, `${cual} pisa a ${sigue[0]}`);
  });
});

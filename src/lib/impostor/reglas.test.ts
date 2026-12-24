import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { recientes } from '../memoria.ts';
import { mazosDelSitio } from './mazos.ts';
import { EN_LA_MESA, finalDe, MAXIMO, MINIMO, nombrar, puntosDe, sortear, type Ronda } from './reglas.ts';

/** Azar con semilla: el test da lo mismo siempre. */
function semilla(s: number): () => number {
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const { bichos, temas, discos } = mazosDelSitio();
const nada = new Set<string>();

test('cada bicho del juego tiene nombre y retrato impreso, y no sobra ninguno', () => {
  assert.ok(bichos.length >= 80, `quedan ${bichos.length}`);
  for (const b of bichos) assert.ok(b.nombre && existsSync(`public${b.src}`), b.id);
  assert.equal(readdirSync('public/impostor').length, bichos.length);
});

test('cada tema tiene título y tapa, y no hay dos iguales en la mesa', () => {
  assert.ok(temas.length >= 100, `quedan ${temas.length}`);
  for (const t of temas) assert.ok(t.nombre && existsSync(`public${t.src}`), t.id);
  assert.equal(new Set(temas.map((t) => t.nombre.toLowerCase())).size, temas.length);
});

test('con diez discos la mesa se llena y el último no vuelve enseguida', () => {
  assert.equal(discos.length, 10);
  for (const d of discos) assert.ok(d.nombre && existsSync(`public${d.src}`), d.id);
  const azar = semilla(5);
  let vistos: string[] = [];
  for (let i = 0; i < 300; i++) {
    const r = sortear(discos, 4, recientes(discos, vistos, (d) => d.id), azar);
    assert.equal(new Set(r.mesa.map((d) => d.id)).size, EN_LA_MESA);
    assert.ok(r.mesa.every((d) => d.id !== vistos.at(-1)));
    vistos = [...vistos.filter((v) => v !== r.secreto.id), r.secreto.id];
  }
  assert.equal(vistos.length, 10, 'en 300 rondas salen los diez');
});

test('la mesa tiene nueve distintos y el secreto es uno de ellos', () => {
  const azar = semilla(1);
  for (let i = 0; i < 500; i++) {
    const r = sortear(bichos, 5, nada, azar);
    assert.equal(new Set(r.mesa.map((b) => b.id)).size, EN_LA_MESA);
    assert.ok(r.mesa.includes(r.secreto));
  }
});

test('ni el lugar en la mesa, ni quién arranca, ni el turno delatan', () => {
  const azar = semilla(7);
  const [vueltas, gente] = [9000, 4];
  const lugar = Array(EN_LA_MESA).fill(0);
  const impostor = Array(gente).fill(0);
  let arrancaEl = 0;
  for (let i = 0; i < vueltas; i++) {
    const r = sortear(bichos, gente, nada, azar);
    lugar[r.mesa.indexOf(r.secreto)]++;
    impostor[r.impostor]++;
    if (r.arranca === r.impostor) arrancaEl++;
  }
  const parejo = (n: number, partes: number) => Math.abs(n / vueltas - 1 / partes) < 0.02;
  assert.ok(lugar.every((n) => parejo(n, EN_LA_MESA)), `lugar ${lugar}`);
  assert.ok(impostor.every((n) => parejo(n, gente)), `impostor ${impostor}`);
  assert.ok(parejo(arrancaEl, gente), `arranca el impostor ${arrancaEl}`);
});

test('lo que salió hace poco no aparece ni de relleno', () => {
  const gastados = new Set(bichos.slice(0, 40).map((b) => b.id));
  const azar = semilla(3);
  for (let i = 0; i < 200; i++) {
    assert.ok(sortear(bichos, 3, gastados, azar).mesa.every((b) => !gastados.has(b.id)));
  }
  // Con todo gastado se juega igual.
  assert.equal(sortear(bichos, 3, new Set(bichos.map((b) => b.id)), azar).mesa.length, EN_LA_MESA);
});

test('los tres finales y lo que suma cada uno', () => {
  const [a, b] = bichos as [(typeof bichos)[0], (typeof bichos)[0]];
  const r: Ronda = { mesa: [a, b], secreto: a, impostor: 1, arranca: 0 };
  assert.equal(finalDe(r, 0), 'escapo');
  assert.equal(finalDe(r, 1, b.id), 'cazado');
  assert.equal(finalDe(r, 1, a.id), 'robo');
  assert.deepEqual(puntosDe('escapo', 1, 3), [0, 2, 0]);
  assert.deepEqual(puntosDe('cazado', 1, 3), [1, 0, 1]);
  assert.deepEqual(puntosDe('robo', 1, 3), [0, 1, 0]);
});

test('sin escribir nombres se juega igual, y dos iguales se distinguen', () => {
  const j = (n: number) => `Jugador ${n}`;
  assert.deepEqual(nombrar(['', '  ', ''], j), ['Jugador 1', 'Jugador 2', 'Jugador 3']);
  assert.deepEqual(nombrar(['Ana', 'ana', ' Ana  '], j), ['Ana', 'ana 2', 'Ana 3']);
  assert.ok(MINIMO >= 3 && MAXIMO <= EN_LA_MESA);
});

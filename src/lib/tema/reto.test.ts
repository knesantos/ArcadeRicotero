import { test } from 'node:test';
import assert from 'node:assert/strict';
import { duelo, marcaPropia, puntosDe, tiempoDelReto } from './reto.ts';
import { armarLinkReto, leerReto, MAX_DECIMAS_RETO, aDecimas } from '../desafio.ts';

const BASE = 'https://ricotaarcade.example/juegos/adivinar-el-tema/';
const RETO = {
  temas: ['ji-ji-ji', 'alien-duce', 'el-pibe-de-los-astilleros', 'mi-perro-dinamita'],
  pasos: [1, 3, 0, 2],
  decimas: [42, 85, 120, 30],
  nombre: 'Santi',
};

test('el reto ida y vuelta: el link devuelve los mismos temas, pasos, tiempos y nombre', () => {
  const url = armarLinkReto(BASE, 'tema', RETO);
  assert.ok(url.includes('?g=tema#t=1.'));
  assert.deepEqual(leerReto(url, 'tema'), RETO);
});

test('sin nombre, el reto no inventa uno', () => {
  const { nombre: _, ...sin } = RETO;
  const leido = leerReto(armarLinkReto(BASE, 'tema', sin), 'tema');
  assert.equal(leido?.nombre, undefined);
});

test('el nombre del reto pasa por la misma limpieza que el de ADR-02', () => {
  const url = armarLinkReto(BASE, 'tema', { ...RETO, nombre: '<img src=x>Santi' });
  const leido = leerReto(url, 'tema');
  assert.ok(leido?.nombre && !/[<>=]/.test(leido.nombre));
});

test('un reto de otro juego, roto o imposible, abre el juego de cero', () => {
  const url = armarLinkReto(BASE, 'tema', RETO);
  assert.equal(leerReto(url, 'quiz'), null);
  assert.equal(leerReto(BASE + '?g=tema', 'tema'), null);
  assert.equal(leerReto(BASE + '?g=tema#t=1.ji-ji-ji.7.10', 'tema'), null, 'paso 7 no existe');
  assert.equal(leerReto(BASE + '?g=tema#t=1.ji-ji-ji~ji-ji-ji.11.1~1', 'tema'), null, 'tema repetido');
  assert.equal(leerReto(BASE + '?g=tema#t=1.ji-ji-ji~alien-duce.1.10', 'tema'), null, 'largos distintos');
  assert.equal(leerReto(BASE + '?g=tema#t=1.Ji_Ji.1.10', 'tema'), null, 'slug con mayúsculas');
  assert.equal(leerReto(BASE + `?g=tema#t=1.ji-ji-ji.1.${MAX_DECIMAS_RETO + 1}`, 'tema'), null);
  assert.equal(leerReto(BASE + '?g=tema#t=2.ji-ji-ji.1.10', 'tema'), null, 'versión desconocida');
  assert.equal(leerReto('no es una dirección', 'tema'), null);
});

test('un reto imposible no se genera', () => {
  assert.throws(() => armarLinkReto(BASE, 'tema', { ...RETO, pasos: [1, 2] }), RangeError);
  assert.throws(() => armarLinkReto(BASE, 'tema', { temas: [], pasos: [], decimas: [] }), RangeError);
});

test('los milisegundos pasan a décimas redondeadas y topeadas', () => {
  assert.equal(aDecimas(4249), 42);
  assert.equal(aDecimas(4250), 43);
  assert.equal(aDecimas(-5), 0);
  assert.equal(aDecimas(1e12), MAX_DECIMAS_RETO);
});

test('los puntos del reto salen de la escalera de siempre', () => {
  assert.equal(puntosDe([1, 3, 0, 2]), 100 + 60 + 0 + 80);
});

test('gana el que suma más puntos aunque haya tardado más', () => {
  const d = duelo({ pasos: [1, 1, 1, 1], decimas: [90, 90, 90, 90] }, { pasos: [6, 6, 6, 6], decimas: [5, 5, 5, 5] });
  assert.equal(d.ganador, 'vos');
  assert.equal(d.porReloj, false);
});

test('pasar todo de apuro no gana: cero puntos pierde contra cualquier acierto', () => {
  const d = duelo({ pasos: [0, 0, 0, 0], decimas: [1, 1, 1, 1] }, { pasos: [6, 0, 0, 0], decimas: [99, 99, 99, 99] });
  assert.equal(d.ganador, 'rival');
});

test('con los mismos puntos decide el reloj, a la décima', () => {
  const d = duelo({ pasos: [1, 1, 1, 1], decimas: [60, 70, 70, 68] }, { pasos: [1, 1, 1, 1], decimas: [60, 70, 70, 69] });
  assert.equal(d.ganador, 'vos');
  assert.equal(d.porReloj, true);
  assert.deepEqual(d.temas, ['empate', 'empate', 'empate', 'vos']);
});

test('mismos puntos y misma décima es empate', () => {
  const m = { pasos: [2, 0, 1, 3], decimas: [10, 20, 30, 40] };
  assert.equal(duelo(m, m).ganador, 'empate');
  assert.equal(duelo(m, m).porReloj, false);
});

test('la marca propia se redondea a décimas antes de comparar', () => {
  assert.deepEqual(marcaPropia([1], [4249]).decimas, [42]);
});

test('el tiempo del reto lleva décima y coma', () => {
  assert.equal(tiempoDelReto(84), '8,4 s');
  assert.equal(tiempoDelReto(274), '27,4 s');
  assert.equal(tiempoDelReto(642), '1 m 04,2 s');
});

test('marcas de vueltas distintas no se comparan', () => {
  assert.throws(() => duelo({ pasos: [1], decimas: [1] }, { pasos: [1, 1], decimas: [1, 1] }), RangeError);
});

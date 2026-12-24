/**
 * "Adiviná la tapa" se puede jugar sin ver (`CTR-05` v2, `T-534`; `REV-24`, perfil C,
 * hallazgo 1).
 *
 * Cada recorte trae una descripción de lo que se ve, que es el `alt` de la imagen mientras se
 * juega. Dos cosas la pueden romper y las dos tienen que verse en rojo: que falte, y que
 * cuente la respuesta.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import Ajv2020 from 'ajv/dist/2020.js';

import {
  BancoInvalido,
  DESCRIPCION_MIN,
  TITULOS_DE_DISCO,
  cargarBanco,
  fugasDeDescripcion,
  verificarInvariantes,
  type BancoCrudo,
  type ItemCrudo,
} from './banco.ts';
import { PARTIDA } from './copy.ts';

const leer = (): BancoCrudo => JSON.parse(readFileSync('src/data/tapa.json', 'utf-8')) as BancoCrudo;
const CRUDO = leer();
const SCHEMA = JSON.parse(readFileSync('src/data/_schema/tapa.schema.json', 'utf-8')) as {
  $defs: { tituloDeDisco: { enum: string[] } };
};
const LISTOS = CRUDO.items.filter((i) => i.estado === 'listo');

function erroresDeSchema(instancia: unknown): readonly string[] {
  const Ctor = ((Ajv2020 as unknown as { default?: unknown }).default ?? Ajv2020) as new (o: object) => {
    compile: (s: unknown) => ((d: unknown) => boolean) & {
      errors?: readonly { instancePath: string; message?: string }[] | null;
    };
  };
  const validar = new Ctor({ allErrors: true, strict: false }).compile(SCHEMA);
  if (validar(instancia)) return [];
  return (validar.errors ?? []).map((e) => `${e.instancePath} ${e.message ?? ''}`.trim());
}

const RECORTES = LISTOS.flatMap((i) => i.imagen.encuadres.map((e) => ({ id: e.archivo, descripcion: e.descripcion ?? '' })));

/** El banco real con un solo recorte tocado. */
function tocado(cambio: (recorte: { descripcion?: string }) => void): BancoCrudo {
  const b = leer();
  cambio(b.items[0]!.imagen.encuadres[0] as { descripcion?: string });
  return b;
}

/** Un ítem con la descripción de su primer recorte cambiada (o sacada). */
function conDescripcion(base: ItemCrudo, descripcion: string | undefined): ItemCrudo {
  const [primero, ...resto] = base.imagen.encuadres;
  const { descripcion: _fuera, ...sin } = primero!;
  return {
    ...base,
    imagen: { ...base.imagen, encuadres: [descripcion === undefined ? sin : { ...sin, descripcion }, ...resto] },
  };
}

test('CTR-05 v3: el banco declara la version que trae los recortes', () => {
  assert.equal(CRUDO.contratoVersion, 3);
});

test('todo recorte de un item listo trae su descripcion', () => {
  const sin = RECORTES.filter((r) => r.descripcion.trim().length < DESCRIPCION_MIN).map((r) => r.id);
  assert.deepEqual(sin, [], `sin descripcion: ${sin.join(', ')}`);
});

test('ninguna descripcion nombra un disco ni usa una palabra de un titulo', () => {
  // Cualquiera de los diez puede salir como opcion: se mira contra todos (`D-115`).
  const malas = RECORTES.flatMap((r) => {
    const fugas = fugasDeDescripcion(r.descripcion, TITULOS_DE_DISCO);
    return fugas.length ? [`${r.id}: ${fugas.join('; ')}`] : [];
  });
  assert.deepEqual(malas, []);
});

test('dos recortes no comparten descripcion: cada una describe el suyo', () => {
  assert.equal(new Set(RECORTES.map((r) => r.descripcion)).size, RECORTES.length);
});

test('registro 3: las descripciones van sin exclamacion, sin suspensivos y sin pregunta', () => {
  const malas = RECORTES.filter((r) => /[¡!¿?…]|\.\.\./.test(r.descripcion)).map((r) => r.id);
  assert.deepEqual(malas, []);
});

test('la descripcion viaja al navegador, y el alt la usa sin nombrar el disco', () => {
  for (const e of cargarBanco(CRUDO).flatMap((i) => i.imagen.encuadres)) {
    const alt = PARTIDA.altRecorte(e.descripcion);
    assert.ok(alt.includes(e.descripcion), `${e.ruta}: el alt no trae la descripcion`);
    assert.deepEqual(fugasDeDescripcion(alt, TITULOS_DE_DISCO), [], `${e.ruta}: el alt regala`);
  }
});

test('la isla usa la descripcion como alt del recorte', () => {
  const fuente = readFileSync('src/scripts/partida-tapa.ts', 'utf-8');
  assert.match(fuente, /\.alt = PARTIDA\.altRecorte\(recorte\.descripcion\)/);
});

// ------------------------------------------------------------ las reglas, en rojo

test('en rojo: el titulo entero de un disco, aunque no sea opcion del item', () => {
  const fugas = fugasDeDescripcion('Un perro que parece de la tapa de Momo Sampler.', ['Gulp!', 'Oktubre']);
  assert.equal(fugas.length, 1);
  assert.match(fugas[0]!, /Momo Sampler/);
});

test('en rojo: una palabra con peso del titulo de una opcion, con o sin tilde y signos', () => {
  const opciones = ['Lobo suelto', 'Cordero atado', 'Un baión para el ojo idiota', '¡Bang! ¡Bang!... Estás liquidado'];
  assert.ok(fugasDeDescripcion('Un hocico de lobo con colmillos.', opciones).length > 0);
  assert.ok(fugasDeDescripcion('Un OJO verde entre pelaje.', opciones).length > 0);
  assert.ok(fugasDeDescripcion('Suena un baion de fondo.', opciones).length > 0);
  assert.ok(fugasDeDescripcion('Un cartel que dice bang.', opciones).length > 0);
});

test('en verde: articulos y preposiciones del titulo no cuentan, ni una palabra parecida', () => {
  const opciones = ['Un baión para el ojo idiota', 'La mosca y la sopa'];
  assert.deepEqual(fugasDeDescripcion('Un marco para la foto, y dos ojos redondos.', opciones), []);
});

test('en verde: la palabra de un disco que no es opcion del item no es fuga', () => {
  // "ojos"/"ojo" solo delata cuando el baion esta entre las cuatro.
  assert.deepEqual(fugasDeDescripcion('Un ojo verde entre pelaje.', ['Cordero atado', 'Lobo suelto']), []);
});

test('en rojo: el build se cae si un item listo no trae descripcion', () => {
  const base = LISTOS[0]!;
  assert.throws(() => verificarInvariantes([conDescripcion(base, undefined)]), BancoInvalido);
  assert.throws(() => verificarInvariantes([conDescripcion(base, 'Una tapa.')]), BancoInvalido);
});

test('en rojo: el build se cae si la descripcion regala la respuesta', () => {
  const base = LISTOS[0]!;
  const regala = `El pedazo de arriba de la tapa de ${base.imagen.disco}, con letras.`;
  assert.throws(() => verificarInvariantes([conDescripcion(base, regala)]), /regala la respuesta/);
});

test('un borrador puede no tener descripcion todavia', () => {
  const borrador = { ...conDescripcion(LISTOS[0]!, undefined), estado: 'borrador' as const };
  assert.doesNotThrow(() => verificarInvariantes([borrador]));
});

test('el schema, en verde con el banco real y en rojo sin descripcion, corta o con la version vieja', () => {
  assert.deepEqual(erroresDeSchema(CRUDO), []);
  assert.ok(erroresDeSchema(tocado((r) => delete r.descripcion)).length > 0, 'acepto un recorte sin descripcion');
  assert.ok(erroresDeSchema(tocado((r) => (r.descripcion = 'Una tapa.'))).length > 0, 'acepto una de 9 letras');
  assert.ok(erroresDeSchema({ ...CRUDO, contratoVersion: 2 }).length > 0, 'acepto contratoVersion 2');
});

test('los diez titulos del codigo son los diez del schema', () => {
  // `fugasDeDescripcion` compara contra esta lista: si el contrato suma un disco y acá no,
  // la regla 1 deja de verlo.
  assert.deepEqual([...TITULOS_DE_DISCO].sort(), [...SCHEMA.$defs.tituloDeDisco.enum].sort());
});

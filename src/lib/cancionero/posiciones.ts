/**
 * Dónde van los dedos: las posiciones de un acorde en la guitarra.
 *
 * **Se calculan, no se copian de una tabla**, por dos razones. El sitio transporta, así que un
 * tema de cinco acordes puede pedir cualquiera de los doce tonos; y el cancionero trae cifras que
 * ningún diccionario chico tiene (`Eb/Ab`, `A7(4)/E`). Acá se buscan todas las formas de poner la
 * mano que dan las notas del acorde, se tiran las que no se pueden tocar y se ordenan por lo que
 * cuestan. Que lo primero sea lo que cualquiera enseña lo cuida `posiciones.test.ts`.
 *
 * Funciones puras, sin DOM: corren en build y en el navegador, como `acordes.ts`.
 */

import { grado, parsear } from './acordes.ts';

/** Una cuerda: `null` no se toca, `0` al aire, y si no el traste. De la sexta a la primera. */
export type Cuerda = number | null;

export interface Posicion {
  /** Las seis cuerdas, de la más gruesa a la más fina. */
  readonly trastes: readonly Cuerda[];
  /** Qué dedo va en cada cuerda: 1 índice, 2 mayor, 3 anular, 4 meñique. `null` si no pisa. */
  readonly dedos: readonly (number | null)[];
  /** El índice acostado, con la primera y la última cuerda que tapa (índices de `trastes`). */
  readonly cejilla: { readonly traste: number; readonly desde: number; readonly hasta: number } | null;
}

interface Formula {
  /** Semitonos desde la raíz que tienen que sonar sí o sí. */
  readonly debe: readonly number[];
  /** Los que pueden sonar o faltar: la quinta, cuando hay notas más importantes que ella. */
  readonly puede: readonly number[];
  readonly nombre: string;
}

const f = (nombre: string, debe: number[], puede: number[] = []): Formula => ({ nombre, debe, puede });

/**
 * Las cifras que se saben leer.
 *
 * Dos lecturas no son obvias, y las dos siguen a cifraclub, que es de donde salen casi todas las
 * cifras del cancionero: **`C9` es el mayor con la novena agregada, sin séptima** (la dominante
 * se escribe `C7(9)`), y **`C°` es el disminuido con séptima**, que es como se toca en guitarra.
 */
const FORMULAS: readonly (readonly [RegExp, Formula])[] = [
  [/^(M|maj)?$/, f('mayor', [0, 4, 7])],
  [/^(m|min|-)$/, f('menor', [0, 3, 7])],
  [/^5$/, f('con quinta', [0, 7])],
  [/^6$/, f('sexta', [0, 4, 9], [7])],
  [/^m6$/, f('menor sexta', [0, 3, 9], [7])],
  [/^7$/, f('séptima', [0, 4, 10], [7])],
  [/^m7$/, f('menor séptima', [0, 3, 10], [7])],
  [/^(7M|M7|maj7)$/, f('séptima mayor', [0, 4, 11], [7])],
  [/^(º|°|dim)7?$/, f('disminuido', [0, 3, 6, 9])],
  [/^(\+|aug|5\+|#5)$/, f('aumentado', [0, 4, 8])],
  [/^(4|sus4?)$/, f('con cuarta', [0, 5, 7])],
  [/^(2|sus2)$/, f('con segunda', [0, 2, 7])],
  [/^(7(4|11)|7sus4?)$/, f('séptima con cuarta', [0, 5, 10], [7])],
  [/^(9|add9)$/, f('con novena', [0, 2, 4], [7])],
  [/^m(9|add9)$/, f('menor con novena', [0, 2, 3], [7])],
  [/^7\/?9$/, f('séptima y novena', [0, 2, 4, 10], [7])],
  [/^m7(5-|b5)$/, f('menor séptima con quinta bemol', [0, 3, 6, 10])],
  [/^m7(5\+|#5)$/, f('menor séptima con quinta aumentada', [0, 3, 8, 10])],
];

function formulaDe(resto: string): Formula | null {
  const limpio = resto.replace(/[()\s]/g, '');
  return FORMULAS.find(([forma]) => forma.test(limpio))?.[1] ?? null;
}

const LATINAS: Readonly<Record<string, string>> = {
  C: 'Do', D: 'Re', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Si',
};

function notaHablada(nota: string): string {
  const alteracion = nota[1] === '#' ? ' sostenido' : nota[1] === 'b' ? ' bemol' : '';
  return LATINAS[nota[0]!]! + alteracion;
}

/** El acorde dicho en voz alta: `F#m7` es "Fa sostenido menor séptima". `null` si no se lee. */
export function nombreHablado(texto: string): string | null {
  const a = parsear(texto);
  const formula = a && formulaDe(a.resto);
  if (!a || !formula) return null;
  const bajo = a.bajo ? `, con ${notaHablada(a.bajo)} en el bajo` : '';
  return `${notaHablada(a.raiz)} ${formula.nombre}${bajo}`;
}

/** Las cuerdas al aire, de la sexta a la primera, en semitonos desde un Do grave. */
const AFINACION = [4, 9, 14, 19, 23, 28] as const;

const SOSTENIDOS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;
const BEMOLES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'] as const;
const LETRAS = 'CDEFGAB';
/** Cuántas letras arriba de la raíz se escribe cada intervalo: una tercera siempre salta dos. */
const PASOS: Readonly<Record<number, number>> = { 0: 0, 2: 1, 3: 2, 4: 2, 5: 3, 6: 4, 7: 4, 8: 4, 9: 5, 10: 6, 11: 6 };

/**
 * Qué nota suena en cada cuerda, escrita como corresponde al acorde: la tercera de `Gm` es `Bb`
 * y nunca `A#`. Si la escritura correcta pide doble alteración, va el nombre corriente.
 */
export function notasDe(texto: string, posicion: Posicion): readonly (string | null)[] {
  const a = parsear(texto);
  if (!a) return posicion.trastes.map(() => null);
  const raiz = grado(a.raiz)!;
  const tabla = a.raiz[1] === 'b' ? BEMOLES : SOSTENIDOS;
  return posicion.trastes.map((t, i) => {
    if (t === null) return null;
    const altura = (AFINACION[i]! + t) % 12;
    if (a.bajo && altura === grado(a.bajo)) return a.bajo;
    const pasos = PASOS[(altura - raiz + 12) % 12];
    if (pasos === undefined) return tabla[altura]!;
    const letra = LETRAS[(LETRAS.indexOf(a.raiz[0]!) + pasos) % 7]!;
    return ['', '#', 'b'].map((s) => letra + s).find((n) => grado(n) === altura) ?? tabla[altura]!;
  });
}

/**
 * Las formas que enseña cualquiera, por si el cálculo prefiere una más cómoda pero rara.
 *
 * Las de `mueven` son las de Mi y La, que con cejilla se corren por todo el mástil; las otras
 * solo existen contra la cejuela. No reemplazan a la búsqueda: le dicen cuál va primero.
 */
const DE_SIEMPRE: Readonly<Record<string, { mueven: readonly string[]; fijas: readonly string[] }>> = {
  mayor: { mueven: ['022100', 'x02220'], fijas: ['xx0232', 'x32010', '320003'] },
  'con quinta': { mueven: ['022xxx', 'x022xx'], fijas: ['xx023x'] },
  menor: { mueven: ['022000', 'x02210'], fijas: ['xx0231'] },
  séptima: { mueven: ['020100', 'x02020'], fijas: ['xx0212', 'x32310', '320001', 'x21202'] },
  'menor séptima': { mueven: ['020000', 'x02010'], fijas: ['xx0211'] },
  'con cuarta': { mueven: ['022200', 'x02230'], fijas: ['xx0233', 'x33011'] },
  'con novena': { mueven: ['024100', 'x02420'], fijas: ['x32030', '320203'] },
  'séptima con cuarta': { mueven: ['020200', 'x02030'], fijas: ['xx0213'] },
};

function esDeSiempre(trastes: readonly Cuerda[], nombre: string): boolean {
  const formas = DE_SIEMPRE[nombre];
  if (!formas) return false;
  const escrita = (corrida: number): string =>
    trastes.map((t) => (t === null ? 'x' : String(t - corrida))).join('');
  const base = Math.min(...trastes.filter((t) => t !== null));
  return formas.fijas.includes(escrita(0)) || formas.mueven.includes(escrita(base));
}

/** Trastes que abarca la mano sin estirarse, contando el primero. */
const MANO = 4;
/** Hasta dónde sube la mano. Más arriba las formas se repiten y en una criolla no se llega. */
const ULTIMO = 10;

/** Reparte los dedos. `null` si no alcanza con cuatro. */
function digitar(trastes: readonly Cuerda[]): Posicion | null {
  const pisadas = trastes.flatMap((t, cuerda) => (t ? [{ t, cuerda }] : []));
  const dedos: (number | null)[] = trastes.map(() => null);
  if (pisadas.length === 0) return { trastes, dedos, cejilla: null };

  const base = Math.min(...pisadas.map((p) => p.t));
  const enBase = pisadas.filter((p) => p.t === base).map((p) => p.cuerda);
  const desde = enBase[0]!;
  const hasta = enBase.at(-1)!;
  const alAire = trastes.includes(0);

  // El índice se acuesta cuando faltan dedos, o cuando no hay cuerdas al aire que tapar y repite
  // traste. Con cuerdas al aire y dedos de sobra se pisa con las puntas, como el Re de siempre.
  let cejilla: Posicion['cejilla'] = null;
  if (enBase.length > 1 && (pisadas.length > 4 || !alAire)) {
    const tapa = trastes.slice(desde, hasta + 1).every((t) => t !== null && t >= base);
    if (tapa) cejilla = { traste: base, desde, hasta };
  }

  const resto = cejilla ? pisadas.filter((p) => p.t > base) : pisadas;
  if (resto.length > (cejilla ? 3 : 4)) return null;
  if (cejilla) for (const c of enBase) dedos[c] = 1;

  resto.sort((x, y) => x.t - y.t || x.cuerda - y.cuerda);
  let ultimo = cejilla ? 1 : 0;
  resto.forEach((p, i) => {
    // Cada dedo cae cerca de su traste: dos trastes arriba del índice va el anular, no el mayor.
    const quedan = resto.length - 1 - i;
    ultimo = Math.max(ultimo + 1, Math.min(p.t - base + 1, 4 - quedan));
    dedos[p.cuerda] = ultimo;
  });
  return { trastes, dedos, cejilla };
}

/** El índice tapa dos o tres cuerdas y nada más: es lo primero que sale de una cejilla. */
export function esMediaCejilla(p: Posicion): boolean {
  return p.cejilla !== null && p.cejilla.hasta - p.cejilla.desde <= 2;
}

/** Con cejilla y además la mano estirada: existe, pero no se la da por variante si hay otra. */
function esForzada(p: Posicion): boolean {
  if (!p.cejilla) return false;
  return Math.max(...p.trastes.map((t) => t ?? 0)) - p.cejilla.traste >= 3;
}

/** Cuerdas al aire que quedan entre dos dedos: hay que arquear la mano para que suenen. */
function airesEntreDedos(trastes: readonly Cuerda[]): number {
  const desde = trastes.findIndex((t) => !!t);
  const hasta = trastes.findLastIndex((t) => !!t);
  return trastes.filter((t, i) => t === 0 && i > desde && i < hasta).length;
}

/** Con la mano del quinto traste para arriba, al aire solo quedan los bajos de abajo de la mano. */
function aireSuelto(trastes: readonly Cuerda[]): boolean {
  if (Math.max(...trastes.map((t) => t ?? 0)) < 5) return false;
  return trastes.lastIndexOf(0) > trastes.findIndex((t) => !!t);
}

/** Lo que cuesta una posición: menos es mejor. Los pesos los cuidan los acordes de la prueba. */
function costo(p: Posicion, nombre: string, quintaSola: boolean, faltaQuinta: boolean): number {
  const pisados = p.trastes.filter((t): t is number => !!t);
  const suenan = p.trastes.flatMap((t, i) => (t === null ? [] : [i]));
  const primera = suenan[0]!;
  const ultima = suenan.at(-1)!;
  const huecos = ultima - primera + 1 - suenan.length;
  const base = pisados.length ? Math.min(...pisados) : 0;
  const ancho = pisados.length ? Math.max(...pisados) - base : 0;
  const dedos = new Set(p.dedos.filter((d) => d !== null)).size;
  return (
    huecos * 5 +
    (quintaSola ? 0 : (5 - ultima) * 3 + primera * 0.4) +
    (p.cejilla ? (esMediaCejilla(p) ? 1 : 2.5) : 0) +
    dedos * 0.6 +
    base * 0.7 +
    (ancho === 3 ? 2 : 0) +
    (faltaQuinta ? 1.5 : 0) +
    (base + ancho >= 4 ? airesEntreDedos(p.trastes) * 4 : 0) -
    (esDeSiempre(p.trastes, nombre) ? 8 : 0)
  );
}

/** Todas las formas tocables de dar esas notas con ese bajo, de la más barata a la más cara. */
function buscar(raiz: number, bajo: number, formula: Formula): readonly Posicion[] {
  const clase = (n: number): number => (raiz + n) % 12;
  const debe = new Set([...formula.debe.map(clase), bajo]);
  const permitidas = new Set([...debe, ...formula.puede.map(clase)]);
  const quintaSola = formula.debe.length === 2;
  const vistas = new Map<string, { p: Posicion; costo: number }>();

  for (let base = 1; base <= ULTIMO; base++) {
    // Las cuerdas al aire se mezclan con dedos solo cerca de la cejuela.
    const conAire = base <= 3;
    const opciones = AFINACION.map((aire) => {
      const salida: Cuerda[] = [null];
      if (conAire && permitidas.has(aire % 12)) salida.push(0);
      for (let t = base; t < base + MANO; t++) if (permitidas.has((aire + t) % 12)) salida.push(t);
      return salida;
    });

    const mano: Cuerda[] = [];
    const probar = (cuerda: number, primera: number, huecos: number, cortada: boolean): void => {
      if (cuerda === 6) {
        const suenan = mano.filter((t) => t !== null).length;
        if (suenan < (quintaSola ? 3 : 4)) return;
        const alturas = new Set(mano.flatMap((t, i) => (t === null ? [] : [(AFINACION[i]! + t) % 12])));
        for (const n of debe) if (!alturas.has(n)) return;
        const clave = mano.join();
        if (vistas.has(clave)) return;
        if (!mano.some((t) => !!t) || aireSuelto(mano)) return;
        const p = digitar([...mano]);
        if (!p) return;
        const faltaQuinta = formula.puede.some((n) => !alturas.has(clase(n)));
        vistas.set(clave, { p, costo: costo(p, formula.nombre, quintaSola, faltaQuinta) });
        return;
      }
      for (const t of opciones[cuerda]!) {
        if (t === null) {
          mano.push(null);
          // Adentro del acorde se puede apagar una sola cuerda, la que sigue al bajo.
          if (primera < 0) probar(cuerda + 1, -1, huecos, false);
          else probar(cuerda + 1, primera, huecos, true);
          mano.pop();
          continue;
        }
        if (primera < 0 && (cuerda > 2 || (AFINACION[cuerda]! + t) % 12 !== bajo)) continue;
        if (cortada && (cuerda !== primera + 2 || quintaSola)) continue;
        if (quintaSola && primera >= 0 && cuerda > primera + 2) continue;
        mano.push(t);
        probar(cuerda + 1, primera < 0 ? cuerda : primera, huecos, false);
        mano.pop();
      }
    };
    probar(0, -1, 0, false);
  }
  return [...vistas.values()].sort((a, b) => a.costo - b.costo).map((v) => v.p);
}

/** El traste donde arranca la mano: el más bajo que se pisa. Cero si va todo al aire. */
export function trasteBase(p: Posicion): number {
  const pisados = p.trastes.filter((t): t is number => !!t);
  return pisados.length ? Math.min(...pisados) : 0;
}

const cuerdaDelBajo = (p: Posicion): number => p.trastes.findIndex((t) => t !== null);

/** `q` es `p` con alguna cuerda más: la misma mano, y suena más llena. */
const completa = (q: Posicion, p: Posicion): boolean =>
  q !== p && p.trastes.every((t, i) => t === null || t === q.trastes[i]);

const memoria = new Map<string, readonly Posicion[]>();

/**
 * Las variantes de un acorde, la más usada primero y las demás subiendo por el mástil.
 *
 * Se queda **una por lugar de la mano**: el mismo Sol con una cuerda más o menos no es otra
 * variante, es ruido. Si la primera lleva cejilla entera, la segunda es la más fácil que haya
 * cerca: es la que necesita el que recién empieza. Lista vacía si la cifra no se sabe leer.
 */
export function posicionesDe(texto: string, cuantas = 6): readonly Posicion[] {
  const a = parsear(texto);
  const formula = a && formulaDe(a.resto);
  if (!a || !formula) return [];
  const raiz = grado(a.raiz)!;
  const bajo = a.bajo ? grado(a.bajo)! : raiz;
  const clave = `${raiz}/${bajo}/${formula.nombre}/${cuantas}`;
  const guardada = memoria.get(clave);
  if (guardada) return guardada;

  const todas = buscar(raiz, bajo, formula);
  const elegidas: Posicion[] = [];
  let fijas = 1;
  const primera = todas[0];
  if (primera) {
    elegidas.push(primera);
    if (primera.cejilla && !esMediaCejilla(primera)) {
      const facil = todas.find(
        (p) => (!p.cejilla || esMediaCejilla(p)) && trasteBase(p) <= trasteBase(primera) + 2,
      );
      if (facil) {
        elegidas.push(facil);
        fijas = 2;
      }
    }
    const lejos = (p: Posicion): boolean =>
      elegidas.every(
        (q) =>
          cuerdaDelBajo(p) !== cuerdaDelBajo(q) ||
          Math.abs(trasteBase(p) - trasteBase(q)) > 1 ||
          p.trastes.includes(0) !== q.trastes.includes(0),
      );
    const variantes = todas.filter((p) => !todas.some((q) => completa(q, p)));
    // Las forzadas quedan para el final, y solo si sin ellas el acorde se queda con dos dibujos.
    const enOrden = [...variantes.filter((p) => !esForzada(p)), ...variantes.filter(esForzada)];
    for (const p of enOrden) {
      if (elegidas.length >= (esForzada(p) ? 3 : cuantas)) break;
      if (lejos(p)) elegidas.push(p);
    }
  }
  const salida = [
    ...elegidas.slice(0, fijas),
    ...elegidas.slice(fijas).sort((p, q) => trasteBase(p) - trasteBase(q)),
  ];
  memoria.set(clave, salida);
  return salida;
}

/** ¿Se puede tocar entero sin poner una cejilla? Falso si algún acorde no tiene dibujo. */
export function sinCejilla(acordes: readonly string[]): boolean {
  return (
    acordes.length > 0 &&
    acordes.every((a) => {
      const [deSiempre] = posicionesDe(a);
      return !!deSiempre && !deSiempre.cejilla;
    })
  );
}

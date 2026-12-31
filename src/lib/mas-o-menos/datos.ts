/**
 * El pozo de "Más o menos" (`US-10`): de dónde sale cada pregunta (`D-48` punto 4, `CTR-20`).
 *
 * Corre en build. Recibe todo ya leído —el banco del juego, la discografía de `RES-20`, el
 * conteo de setlist.fm, el cancionero— y devuelve la lista de `Dato` que viaja a la isla.
 * Sin `node:fs` acá adentro: la página lee los archivos y el test le pasa los mismos.
 *
 * ## Por qué casi nada de esto está escrito a mano
 *
 * `D-13`: un número que vive en dos lugares se desincroniza el primer día que alguien
 * corrige uno. El año de *Oktubre*, lo que dura *Jijiji* y en cuántos setlists figura ya
 * están en fichas del repo; acá se derivan. Lo único que el banco del juego carga a mano son
 * los números que no existen en ningún otro lado —los de la banda, de `INV-100`—, cada uno
 * con su ficha.
 *
 * ## Las dos trampas de `RES-20`, cerradas acá
 *
 * - **Cuántos temas tiene *Gulp!*: 11 o 12**, según cuente el track oculto. *Gulp!* no entra
 *   a "cuántos temas tiene".
 * - **Cuántos discos son: 9 o 10.** No hay ninguna pregunta que lo derive.
 */

import { fuentesPublicas } from '../fuentes-publicas.ts';
import type { Dato, DatoEmpacado, Familia, Molde, PozoEmpacado, TemaDeLaLista } from './partida.ts';
import type { Escala } from './referencia.ts';
import { temasDe, type Corpus } from './conteo.ts';
import { slugDeTitulo } from '../texto.ts';

// ─── El banco del juego, como está en `src/data/mas-o-menos.json` ─────────────────────

export type Estado = 'listo' | 'borrador' | 'retirado';

/** Un dato cargado a mano (`CTR-20`): solo las tres familias de la banda. */
export interface DatoCrudo {
  readonly id: string;
  readonly familia: 'la-banda' | 'la-gente' | 'los-recitales';
  readonly medida: string;
  readonly pregunta: string;
  /** Solo cantidades con medida propia: los números que la mesa puede poner (`D-116`). */
  readonly rango?: readonly [number, number];
  /** Lo que se nombra cuando va de referencia de un par. Obligatorio si la medida es compartida. */
  readonly sujeto?: string;
  readonly valor: number;
  readonly escala: Escala;
  readonly unidad?: readonly [string, string];
  readonly firmeza: 'hecho' | 'segun';
  readonly segun?: string;
  readonly fuente: string;
  readonly explicacion?: string;
  readonly estado: Estado;
  readonly notaInterna?: string;
}

export interface PalabraCruda {
  readonly id: string;
  readonly palabra: string;
  readonly formas: readonly string[];
  readonly noCuentan?: readonly { readonly forma: string; readonly porque: string }[];
  readonly estado: Estado;
  readonly notaInterna?: string;
}

export interface BancoCrudo {
  readonly contrato: string;
  readonly contratoVersion: number;
  readonly actualizado: string;
  readonly datos: readonly DatoCrudo[];
  readonly palabras: readonly PalabraCruda[];
}

// ─── Lo que llega de las otras fuentes ────────────────────────────────────────────────

export interface DiscoConAnio {
  readonly disco: string;
  readonly anio: number;
  readonly temas: number;
}

export interface TemaConSegundos {
  readonly disco: string;
  readonly titulo: string;
  readonly segundos: number | null;
}

/** Un disco de estudio del Indio o de Skay (`src/data/por-fuera.json`). */
export interface DiscoSolista {
  readonly slug: string;
  readonly titulo: string;
  /** Cómo se lo nombra: "del Indio" o "de Skay". */
  readonly de: string;
  readonly anio: number;
  readonly temas: number;
  readonly res: string;
}

/** La letra de un tema, contada: cuántas palabras distintas tiene. */
export interface LetraContada {
  readonly slug: string;
  readonly titulo: string;
  readonly palabras: number;
}

export interface FilaDeSetlist {
  readonly titulo: string;
  readonly veces: number;
  readonly slug?: string;
  /** Otra grafía del mismo tema, que la gente cargó aparte (`CTR-19.2`). */
  readonly grafiaDe?: string;
}

/** El conteo de setlist.fm, lo que `datos.ts` necesita de él (`CTR-19`). */
export interface ConteoDeSetlist {
  readonly pagina: string;
  readonly consultado: string;
  readonly setlistsCargados: number;
  readonly temas: readonly FilaDeSetlist[];
}

/**
 * Lo que viaja a la isla (`CTR-20.8`): los datos, y una sola vez por familia lo que el
 * rótulo necesita — el enlace y la fecha de setlist.fm (`RNF-CTR-19-A`) y cuántos temas se
 * contaron para las palabras (`RNF-CTR-20-C`).
 */
export interface PozoDeLaIsla extends PozoEmpacado {
  readonly enVivo: { readonly pagina: string; readonly consultado: string; readonly setlistsCargados: number } | null;
  readonly palabras: { readonly contados: number; readonly total: number } | null;
}

/**
 * Los textos de las familias derivadas. Los escribe `contenido` (`CNT-25`) y viven en
 * `copy.ts`; acá solo se declara qué hace falta, para que `datos.ts` no tenga una sola
 * cadena visible adentro (`voz.test.ts` audita los `copy.ts`, no esto).
 */
export interface Plantillas {
  /** La pregunta de un duelo por medida: de su largo sale el cupo de los dos nombres. */
  readonly duelo: Readonly<Record<string, (a: string, b: string) => string>>;
  /** Las medidas cuyo sujeto va entre comillas en el duelo. */
  readonly conComillas: ReadonlySet<string>;
  /** El nombre corto con el que se conoce un tema o un disco. */
  readonly corto: (titulo: string) => string;
  readonly anioDisco: {
    readonly pregunta: (disco: string) => string;
    readonly fuente: string;
  };
  readonly temasDisco: {
    readonly pregunta: (disco: string) => string;
    readonly fuente: string;
    readonly unidad: readonly [string, string];
  };
  readonly duracion: {
    readonly pregunta: (tema: string) => string;
    readonly fuente: string;
  };
  /** El año del disco que trae un tema. */
  readonly anioTema: {
    readonly pregunta: (tema: string) => string;
    readonly fuente: string;
  };
  readonly duracionDisco: {
    readonly pregunta: (disco: string) => string;
    readonly fuente: string;
  };
  readonly temaLargo: {
    readonly pregunta: (disco: string) => string;
    readonly fuente: string;
    readonly explicacion: (tema: string) => string;
  };
  readonly temasLargos: {
    readonly pregunta: (disco: string) => string;
    readonly fuente: string;
    readonly unidad: readonly [string, string];
  };
  readonly topeDisco: {
    readonly pregunta: (disco: string) => string;
    readonly explicacion: (tema: string) => string;
  };
  readonly anioSolista: {
    readonly pregunta: (disco: string) => string;
  };
  readonly temasSolista: {
    readonly pregunta: (disco: string) => string;
    readonly unidad: readonly [string, string];
  };
  readonly palabrasLetra: {
    readonly pregunta: (tema: string) => string;
    readonly fuente: string;
    readonly unidad: readonly [string, string];
  };
  /** Cómo se nombra un disco solista de referencia: «Porco Rex», del Indio. */
  readonly sujetoSolista: (titulo: string, de: string) => string;
  readonly enVivo: {
    readonly pregunta: (tema: string) => string;
    readonly fuente: (setlistsCargados: number) => string;
    readonly unidad: readonly [string, string];
  };
  readonly palabra: {
    readonly pregunta: (palabra: string) => string;
    readonly fuente: (contados: number, total: number) => string;
    readonly unidad: readonly [string, string];
  };
  /** La fuente de un dato a mano: "hecho" cita la ficha; "según" nombra a quien lo dijo. */
  readonly fuenteHecho: (ficha: string) => string;
  readonly fuenteSegun: (quien: string, ficha: string) => string;
}

export interface Fuentes {
  readonly banco: BancoCrudo;
  readonly discos: readonly DiscoConAnio[];
  readonly titulosDeDisco: Readonly<Record<string, string>>;
  readonly duraciones: readonly TemaConSegundos[];
  readonly setlist: ConteoDeSetlist;
  /** El título de cada tema de los 105 por su slug: el de `RES-20`, no el de la fuente. */
  readonly tituloDeSlug: ReadonlyMap<string, string>;
  readonly corpus: Corpus;
  /** Los temas de la discografía (105, `RES-20`), para decir cuántos se contaron de cuántos. */
  readonly totalDeTemas: number;
  readonly solistas: readonly DiscoSolista[];
  readonly letras: readonly LetraContada[];
}

// ─── Las reglas de qué entra ──────────────────────────────────────────────────────────

/** `RES-20`, discrepancia 2: 11 o 12 según cuente el track oculto. No se pregunta. */
export const FUERA_DE_TEMAS_POR_DISCO: readonly string[] = ['gulp'];

/**
 * Los temas cuyo conteo de setlist.fm no es un número solo (`CTR-20.4`, regla y no lista).
 *
 * Queda afuera **todo slug al que apunte una línea `grafiaDe`**: la gente cargó el mismo tema
 * con otro nombre, y el número de su línea es un piso, no la cuenta (`CTR-19.2`). Hoy es uno
 * solo, *Mariposa Pontiac - Rock del país*: "Mariposa Pontiac" (43), "Rock del país" (37) y
 * "Mariposa Pontiac / Rock del país" (10). Sumarlas sería inventar; quedarse con una, mentir.
 * Si mañana aparece otra grafía, sale sola, sin que nadie se acuerde de sumarla a una lista.
 */
export function fueraDeEnVivo(temas: readonly FilaDeSetlist[]): ReadonlySet<string> {
  return new Set(temas.flatMap((t) => (t.grafiaDe ? [t.grafiaDe] : [])));
}

/**
 * El piso de setlists para preguntar por un tema en vivo.
 *
 * La cola del conteo (los que figuran en uno o dos setlists) es la parte que `RES-89` marca
 * como posiblemente incompleta (`completo: false`): ahí un número de 1 puede ser 2 mañana. De
 * tres para arriba el conteo está numerado en la página.
 */
export const MINIMO_EN_VIVO = 3;

/** Una palabra en un solo tema no tiene lado "menos" (`CTR-20.3`). */
export const MINIMO_DE_TEMAS_POR_PALABRA = 2;

/**
 * Discos solistas cuya cantidad de temas no es un número solo: *A través del mar de los
 * sargazos* (12 o 13 según la fuente) y *Espejismos*, que `RES-47` anota como compilado.
 */
export const FUERA_DE_TEMAS_SOLISTA: readonly string[] = ['a-traves-del-mar-de-los-sargazos', 'espejismos'];

/**
 * Discos que no entran a las sumas de duraciones: a *Cordero atado* le faltan las del vol. 2
 * (`RES-20`), y *Gulp!* tiene el track oculto (11 o 12 temas).
 */
export const FUERA_DE_DURACIONES: readonly string[] = ['gulp', 'cordero-atado'];

/** "Más de cuatro minutos". */
export const SEGUNDOS_DE_UN_TEMA_LARGO = 240;

/** Una letra de muy pocas palabras (un instrumental con un grito) no se compara. */
export const MINIMO_DE_PALABRAS_POR_LETRA = 30;

/** Un dato antes de saber su clase: le falta el rango. */
type SinCerrar = Omit<Dato, 'rango'>;

/** Ninguna pregunta pasa de acá (`D-116`). */
export const LARGO_MAXIMO = 100;

/**
 * Los números creíbles de cada pregunta (`D-116`): la mesa no pone nada afuera. Los años y
 * las edades por lo que son; las cantidades, entre el menor y el mayor de su clase.
 */
function rangoDe(dato: SinCerrar, deLaClase: readonly number[]): readonly [number, number] {
  if (dato.escala === 'anio') {
    if (dato.medida === 'anio-nacimiento') return [1940, 1972];
    if (dato.medida === 'anio-disco' || dato.medida === 'anio-tema') return [1985, 2000];
    if (dato.valor > 2001) return [2002, 2025];
    if (dato.valor < 1976) return [1966, 1980];
    return [1976, 2001];
  }
  if (dato.medida.startsWith('edad-')) return [16, 45];
  const min = Math.min(...deLaClase);
  const max = Math.max(...deLaClase);
  if (dato.medida === 'duracion') return [150, 360];
  if (dato.escala === 'segundos') return [Math.floor(min / 5) * 5, Math.ceil(max / 5) * 5];
  return [min, max];
}

function cerrar(pozo: readonly SinCerrar[], p: Plantillas, propios: ReadonlyMap<string, readonly [number, number]>): Dato[] {
  const clases = new Map<string, number[]>();
  for (const d of pozo) clases.set(d.medida, [...(clases.get(d.medida) ?? []), d.valor]);
  return pozo.map((d) => {
    if (esMedidaPropia(d.medida)) {
      const aMano = propios.get(d.id);
      if (d.escala !== 'anio' && !aMano) throw new Error(`${d.id}: una cantidad sin rango`);
      return { ...d, rango: aMano ?? rangoDe(d, [d.valor]) };
    }
    const frase = p.duelo[d.medida];
    if (!frase) throw new Error(`${d.medida}: sin pregunta de duelo`);
    const comillas = p.conComillas.has(d.medida) ? 4 : 0;
    return { ...d, rango: rangoDe(d, clases.get(d.medida)!), cupo: LARGO_MAXIMO - frase('', '').length - comillas };
  });
}

/** Una medida `MM-NN` es la del propio dato; un nombre es compartida y va en par (`CTR-20.2`). */
export function esMedidaPropia(medida: string): boolean {
  return /^MM-\d{2,3}$/.test(medida);
}

/** Las medidas que salen de los tracklists de `RES-20`. */
const DE_LOS_TRACKLISTS = [
  'anio-disco',
  'temas-disco',
  'duracion',
  'anio-tema',
  'duracion-disco',
  'tema-largo',
  'temas-largos',
];

function derivado(
  id: string,
  familia: Familia,
  medida: string,
  pregunta: string,
  sujeto: string,
  valor: number,
  escala: Escala,
  fuente: string,
  unidad?: readonly [string, string],
  techo?: number,
): SinCerrar {
  return {
    id,
    familia,
    medida,
    pregunta,
    sujeto,
    valor,
    escala,
    fuente,
    // Los que salen de los tracklists enlazan la misma fuente que su ficha.
    ...(DE_LOS_TRACKLISTS.includes(medida) ? { enlaces: fuentesPublicas('RES-20') } : {}),
    ...(unidad ? { unidad } : {}),
    ...(techo !== undefined ? { techo } : {}),
  };
}

/**
 * El pozo entero: los datos `listo` a mano y los derivados.
 *
 * Tira si algo no cierra —un par sin sujeto, un "según" sin nombre, una palabra en menos de
 * dos temas—, porque un pozo roto tiene que romper el build, no la partida.
 */
export function armarPozo(f: Fuentes, p: Plantillas): Dato[] {
  // `rango` y `cupo` se completan al final, cuando está la clase entera (`cerrar`).
  const pozo: SinCerrar[] = [];
  const propios = new Map<string, readonly [number, number]>();
  const nombreDeDisco = (disco: string) => p.corto(f.titulosDeDisco[disco] ?? disco);

  // La banda, a mano. La forma de la medida dice si va en par (`CTR-20.2`): `MM-NN` es la del
  // propio dato; un nombre la comparte, y el par necesita nombrar su referencia (`UX-34` §3.2).
  for (const d of f.banco.datos) {
    if (d.estado !== 'listo') continue;
    if (d.firmeza === 'segun' && !d.segun) throw new Error(`${d.id}: "según" sin nombre`);
    if (esMedidaPropia(d.medida)) {
      if (d.medida !== d.id) throw new Error(`${d.id}: la medida propia tiene que ser su id, y es ${d.medida}`);
      if (d.sujeto) throw new Error(`${d.id}: sujeto en una medida propia, que nunca va en par`);
    } else {
      if (!d.sujeto) throw new Error(`${d.id}: la medida ${d.medida} va en par y el dato no tiene sujeto`);
      if (d.firmeza === 'segun') throw new Error(`${d.id}: un "según" no puede ser referencia de un par`);
    }
    // La ficha del banco es interna: se lee el nombre de la fuente, con su enlace (`D-93`).
    const enlaces = fuentesPublicas(d.fuente);
    const nombres = enlaces.map((x) => x.nombre).join(', ');
    const fuente = d.firmeza === 'segun' ? p.fuenteSegun(d.segun!, nombres) : p.fuenteHecho(nombres);
    pozo.push({
      id: d.id,
      familia: d.familia,
      medida: d.medida,
      pregunta: d.pregunta,
      ...(d.sujeto ? { sujeto: d.sujeto } : {}),
      valor: d.valor,
      escala: d.escala,
      ...(d.unidad ? { unidad: d.unidad } : {}),
      fuente,
      enlaces,
      ...(d.explicacion ? { explicacion: d.explicacion } : {}),
    });
    if (d.rango) propios.set(d.id, d.rango);
  }

  // Los discos: el año de los diez, y cuántos temas tienen nueve (sin Gulp!).
  for (const disco of f.discos) {
    const titulo = nombreDeDisco(disco.disco);
    pozo.push(
      derivado(`anio-${disco.disco}`, 'los-discos', 'anio-disco', p.anioDisco.pregunta(titulo), titulo, disco.anio, 'anio', p.anioDisco.fuente),
    );
    if (FUERA_DE_TEMAS_POR_DISCO.includes(disco.disco)) continue;
    pozo.push(
      derivado(
        `temas-${disco.disco}`,
        'los-discos',
        'temas-disco',
        p.temasDisco.pregunta(titulo),
        titulo,
        disco.temas,
        'entero',
        p.temasDisco.fuente,
        p.temasDisco.unidad,
      ),
    );
  }

  // Lo que dura un tema: solo los que `RES-20` midió.
  const vistos = new Set<string>();
  for (const t of f.duraciones) {
    if (t.segundos === null) continue;
    const id = `dura-${slugDeTitulo(t.titulo)}`;
    if (vistos.has(id)) throw new Error(`dos temas con el mismo slug de duración: ${id}`);
    vistos.add(id);
    pozo.push(derivado(id, 'lo-que-dura', 'duracion', p.duracion.pregunta(p.corto(t.titulo)), p.corto(t.titulo), t.segundos, 'segundos', p.duracion.fuente));
  }

  // En vivo: los temas de los 105, con número inequívoco y del piso para arriba. El techo son
  // los setlists cargados: la referencia no puede pedir más de los que hay.
  const fuera = fueraDeEnVivo(f.setlist.temas);
  const fuenteEnVivo = p.enVivo.fuente(f.setlist.setlistsCargados);
  for (const fila of f.setlist.temas) {
    if (!fila.slug || fuera.has(fila.slug) || fila.veces < MINIMO_EN_VIVO) continue;
    const completo = f.tituloDeSlug.get(fila.slug);
    if (!completo) throw new Error(`setlist.fm: ${fila.slug} no es uno de los 105`);
    const titulo = p.corto(completo);
    pozo.push(
      derivado(
        `vivo-${fila.slug}`,
        'en-vivo',
        'en-vivo',
        p.enVivo.pregunta(titulo),
        titulo,
        fila.veces,
        'entero',
        fuenteEnVivo,
        p.enVivo.unidad,
        f.setlist.setlistsCargados,
      ),
    );
  }

  // Las palabras: en cuántos temas del cancionero, con la lista para auditarlo. El techo son
  // los temas contados.
  const fuentePalabras = p.palabra.fuente(f.corpus.temas.length, f.totalDeTemas);
  for (const palabra of f.banco.palabras) {
    if (palabra.estado !== 'listo') continue;
    const temas: TemaDeLaLista[] = temasDe(palabra, f.corpus).map(({ slug, titulo }) => ({ slug, titulo }));
    if (temas.length < MINIMO_DE_TEMAS_POR_PALABRA) {
      throw new Error(`${palabra.id}: "${palabra.palabra}" aparece en ${temas.length} temas, y el piso es 2`);
    }
    pozo.push({
      ...derivado(
        `palabra-${palabra.id.toLowerCase()}`,
        'las-palabras',
        'palabra',
        p.palabra.pregunta(palabra.palabra),
        palabra.palabra,
        temas.length,
        'entero',
        fuentePalabras,
        p.palabra.unidad,
        f.corpus.temas.length,
      ),
      formas: palabra.formas,
      temas,
    });
  }

  // El año del disco que trae cada tema: la misma ficha, preguntada por el lado del tema.
  const anioDe = new Map(f.discos.map((d) => [d.disco, d.anio]));
  for (const t of f.duraciones) {
    pozo.push(
      derivado(`tema-anio-${slugDeTitulo(t.titulo)}`, 'los-discos', 'anio-tema', p.anioTema.pregunta(p.corto(t.titulo)), p.corto(t.titulo), anioDe.get(t.disco)!, 'anio', p.anioTema.fuente),
    );
  }

  // Lo que se saca de sumar y mirar las duraciones de cada disco.
  for (const disco of f.discos) {
    if (FUERA_DE_DURACIONES.includes(disco.disco)) continue;
    const titulo = nombreDeDisco(disco.disco);
    const suyos = f.duraciones.filter((t) => t.disco === disco.disco);
    if (suyos.some((t) => t.segundos === null)) throw new Error(`${disco.disco}: le faltan duraciones`);
    const total = suyos.reduce((suma, t) => suma + t.segundos!, 0);
    pozo.push(
      derivado(`disco-dura-${disco.disco}`, 'los-discos', 'duracion-disco', p.duracionDisco.pregunta(titulo), titulo, total, 'segundos', p.duracionDisco.fuente),
    );
    const largo = suyos.reduce((a, b) => (b.segundos! > a.segundos! ? b : a));
    pozo.push({
      ...derivado(`largo-${disco.disco}`, 'los-discos', 'tema-largo', p.temaLargo.pregunta(titulo), titulo, largo.segundos!, 'segundos', p.temaLargo.fuente),
      explicacion: p.temaLargo.explicacion(largo.titulo),
    });
    const largos = suyos.filter((t) => t.segundos! > SEGUNDOS_DE_UN_TEMA_LARGO).length;
    if (largos >= 2) {
      pozo.push(
        derivado(`largos-${disco.disco}`, 'los-discos', 'temas-largos', p.temasLargos.pregunta(titulo), titulo, largos, 'entero', p.temasLargos.fuente, p.temasLargos.unidad),
      );
    }
  }

  // El tema de cada disco que más aparece en las listas. Si el disco tiene un tema de conteo
  // ambiguo, no entra: el más anotado podría ser ese.
  const discoDe = new Map(f.duraciones.map((t) => [slugDeTitulo(t.titulo), t.disco]));
  const ambiguos = new Set([...fuera].map((slug) => discoDe.get(slug)));
  for (const disco of f.discos) {
    if (ambiguos.has(disco.disco)) continue;
    const filas = f.setlist.temas.filter((x) => x.slug && discoDe.get(x.slug) === disco.disco);
    if (filas.length === 0) continue;
    const tope = filas.reduce((a, b) => (b.veces > a.veces ? b : a));
    if (tope.veces < MINIMO_EN_VIVO) continue;
    const titulo = nombreDeDisco(disco.disco);
    pozo.push({
      ...derivado(`tope-${disco.disco}`, 'los-discos', 'tope-disco', p.topeDisco.pregunta(titulo), titulo, tope.veces, 'entero', fuenteEnVivo, p.enVivo.unidad, f.setlist.setlistsCargados),
      explicacion: p.topeDisco.explicacion(p.corto(f.tituloDeSlug.get(tope.slug!)!)),
    });
  }

  // Los discos del Indio y de Skay.
  for (const d of f.solistas) {
    const enlaces = fuentesPublicas(d.res);
    const fuente = p.fuenteHecho(enlaces.map((x) => x.nombre).join(', '));
    const nombre = p.sujetoSolista(p.corto(d.titulo), d.de);
    pozo.push({
      ...derivado(`solo-anio-${d.slug}`, 'la-gente', 'anio-solista', p.anioSolista.pregunta(nombre), nombre, d.anio, 'anio', fuente),
      enlaces,
    });
    if (FUERA_DE_TEMAS_SOLISTA.includes(d.slug)) continue;
    pozo.push({
      ...derivado(`solo-temas-${d.slug}`, 'la-gente', 'temas-solista', p.temasSolista.pregunta(nombre), nombre, d.temas, 'entero', fuente, p.temasSolista.unidad),
      enlaces,
    });
  }

  // Qué letra usa más palabras. Va solo de a dos: un número suelto no le dice nada a nadie.
  for (const l of f.letras) {
    if (l.palabras < MINIMO_DE_PALABRAS_POR_LETRA) continue;
    pozo.push({
      ...derivado(`letra-${l.slug}`, 'las-palabras', 'palabras-letra', p.palabrasLetra.pregunta(p.corto(l.titulo)), p.corto(l.titulo), l.palabras, 'entero', p.palabrasLetra.fuente, p.palabrasLetra.unidad),
      soloPar: true,
    });
  }

  return cerrar(pozo, p, propios);
}

function empacar(pozo: readonly Dato[]): PozoEmpacado {
  const moldes: Molde[] = [];
  const indices = new Map<string, number>();
  const titulos: Record<string, string> = {};
  const datos: DatoEmpacado[] = pozo.map(({ familia, medida, escala, unidad, techo, rango, cupo, soloPar, fuente, enlaces, temas, ...dato }) => {
    const molde: Molde = {
      familia,
      medida,
      escala,
      fuente,
      rango,
      ...(cupo !== undefined ? { cupo } : {}),
      ...(unidad ? { unidad } : {}),
      ...(techo !== undefined ? { techo } : {}),
      ...(soloPar ? { soloPar } : {}),
      ...(enlaces ? { enlaces } : {}),
    };
    const clave = JSON.stringify(molde);
    let m = indices.get(clave);
    if (m === undefined) {
      m = moldes.push(molde) - 1;
      indices.set(clave, m);
    }
    for (const t of temas ?? []) titulos[t.slug] = t.titulo;
    return { ...dato, m, ...(temas ? { temas: temas.map((t) => t.slug) } : {}) };
  });
  return { datos, moldes, titulos };
}

/** El pozo tal como viaja a la isla (`CTR-20.8`). */
export function pozoDeLaIsla(f: Fuentes, p: Plantillas): PozoDeLaIsla {
  const datos = armarPozo(f, p);
  return {
    ...empacar(datos),
    enVivo: datos.some((d) => d.familia === 'en-vivo' || d.medida === 'tope-disco')
      ? { pagina: f.setlist.pagina, consultado: f.setlist.consultado, setlistsCargados: f.setlist.setlistsCargados }
      : null,
    palabras: datos.some((d) => d.familia === 'las-palabras')
      ? { contados: f.corpus.temas.length, total: f.totalDeTemas }
      : null,
  };
}

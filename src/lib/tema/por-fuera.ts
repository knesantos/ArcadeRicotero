/**
 * "Por fuera de la banda": el nivel de "Adiviná el tema" que suma lo que no es de Patricio
 * Rey (`D-109`, `BR-46`).
 *
 * Entran tres cosas: los discos de Indio Solari y los Fundamentalistas del Aire
 * Acondicionado, los de Skay con sus bandas (solista, los Seguidores de la Diosa Kali, los
 * Fakires) y los inéditos de los Redonditos. La lista sale de `INV-420` (`RES-420`+) y vive
 * en `src/data/por-fuera.json`; el audio, en su propio manifiesto,
 * `src/data/adivinar-tema-por-fuera.json`, para que las seis pantallas que leen el de los
 * 105 no vean nunca un tema que no es de la banda.
 *
 * ## Por qué es un nivel aparte y no temas sueltos en el sorteo de siempre
 *
 * `PRD-redondopedia.md` §3 lo dejó escrito: si un tema de los Fundamentalistas sale en la
 * vuelta de siempre, el que se sabe los 105 contesta "eso no es de los Redondos" y el juego
 * se lo marca error. `D-109` lo abre por la única puerta que esa regla dejó: **una categoría
 * separada y rotulada**. Por eso este módulo garantiza tres cosas, y las garantiza en build:
 *
 * 1. **Ningún título de acá pisa uno de los 105.** Si pisa, el build se cae: o es el mismo
 *    tema (y entonces no es "por fuera") o dos temas comparten slug y un mp3 taparía al otro.
 * 2. **Cada tema dice de quién es.** `banda` y `firma` viajan hasta la revelación.
 * 3. **Un inédito sin fuente entra rotulado como leyenda, con su nota** (`D-14`). Uno
 *    rotulado como hecho tiene que nombrar su ficha `RES-`. Lo que no cumple, no entra.
 *
 * Corre en build (frontmatter de Astro y tests). La isla recibe el resultado serializado.
 */

import { slugDeTitulo } from '../texto.ts';
import { CatalogoInvalido, indexarFragmentos, type Manifiesto, type TemaDelJuego } from './catalogo.ts';

/** De dónde viene un tema del nivel. Los 105 de la banda no llevan este campo. */
export type Origen = 'fundamentalistas' | 'skay' | 'inedito';

export const ORIGENES: readonly Origen[] = ['fundamentalistas', 'skay', 'inedito'];

/** La casilla de veracidad de un inédito (`D-14`): `testimonio` no aplica a un título. */
export type Rotulo = 'hecho' | 'leyenda';

export interface DiscoPorFuera {
  readonly slug: string;
  readonly titulo: string;
  readonly anio: number;
  /** El nombre con el que salió el disco, si no es el de la banda (Skay cambió tres veces). */
  readonly firma?: string;
  /** La ficha que respalda la lista de temas. */
  readonly res: string;
  /** Los temas en el orden del disco: la pista es la posición. */
  readonly temas: readonly string[];
}

export interface BandaPorFuera {
  readonly origen: Exclude<Origen, 'inedito'>;
  readonly nombre: string;
  readonly discos: readonly DiscoPorFuera[];
}

export interface Inedito {
  readonly titulo: string;
  /** El año en que se lo ubica, si se sabe. */
  readonly anio: number | null;
  readonly rotulo: Rotulo;
  /** Obligatorio con `hecho`; con `leyenda` puede ser `null` (no hay fuente y se dice). */
  readonly res: string | null;
  /** Qué se sabe, en una o dos frases. Se lee al revelar. */
  readonly nota: string;
}

export interface DatosPorFuera {
  readonly fuente: string;
  readonly actualizado: string;
  readonly bandas: readonly BandaPorFuera[];
  readonly ineditos: readonly Inedito[];
}

/** Un tema del nivel, como lo ve la isla. */
export interface TemaPorFuera extends TemaDelJuego {
  readonly origen: Origen;
  /** Quién lo grabó, como se escribe. Para un inédito, la banda madre. */
  readonly banda: string;
  /** Solo los inéditos lo llevan. */
  readonly rotulo: Rotulo | null;
  readonly nota: string | null;
}

export interface CatalogoPorFuera {
  readonly temas: readonly TemaPorFuera[];
  /** Cuántos temas tiene la lista, con audio o sin él. */
  readonly total: number;
  /** Cuántos pueden salir sorteados. Cero: el nivel se ve, pero no se puede elegir. */
  readonly jugables: number;
  readonly porOrigen: Readonly<Record<Origen, { total: number; jugables: number }>>;
}

/** El slug de disco que agrupa a los inéditos. No es un disco: es la falta de uno. */
export const DISCO_INEDITO = 'inedito';

/** La banda madre, como la nombra el rótulo de un inédito. */
export const BANDA_MADRE = 'Patricio Rey y sus Redonditos de Ricota';

/** El slug del pozo en la portada (`data-disco`, `?disco=`). */
export const POZO_POR_FUERA = 'por-fuera';

/**
 * ¿Ya se suma lo de por fuera de la banda? Todavía no (el usuario, 2026-12-24: *"que no salga nada de por
 * fuera de la banda y eso, todavia no lo sumamos"*). En `false`, «Adiviná el tema» no muestra el nivel ni
 * manda su lista, y «Más o menos» no pregunta por los discos solistas. Los datos se siguen validando.
 */
export const SALE_POR_FUERA: boolean = false;

const FICHA = /^RES-\d+$/;

/**
 * Verifica la lista y la cruza con su manifiesto de audio.
 *
 * `slugsDeLaBanda` son los 105 de `RES-20`: ningún tema de acá puede compartir slug con
 * ellos. Falla ruidoso, en build, con el título culpable.
 */
export function catalogoPorFuera(
  datos: DatosPorFuera,
  manifiesto: Manifiesto,
  slugsDeLaBanda: ReadonlySet<string>,
): CatalogoPorFuera {
  const temas: TemaPorFuera[] = [];
  const vistos = new Map<string, string>();

  const anotar = (titulo: string, donde: string): string => {
    const slug = slugDeTitulo(titulo);
    if (!slug) throw new CatalogoInvalido(`"${titulo}" (${donde}) no da un slug`);
    if (slugsDeLaBanda.has(slug)) {
      throw new CatalogoInvalido(
        `"${titulo}" (${donde}) tiene el slug "${slug}", que ya es de uno de los 105 temas de ` +
          `RES-20. Si es el mismo tema, no es "por fuera" (D-109); si es otro, hace falta un ` +
          `título que los distinga, porque el slug nombra el mp3.`,
      );
    }
    const choque = vistos.get(slug);
    if (choque) {
      throw new CatalogoInvalido(`"${titulo}" (${donde}) y ${choque} dan el mismo slug "${slug}"`);
    }
    vistos.set(slug, `"${titulo}" (${donde})`);
    return slug;
  };

  const discosVistos = new Set<string>();
  for (const banda of datos.bandas) {
    if ((banda.origen as string) !== 'fundamentalistas' && (banda.origen as string) !== 'skay') {
      throw new CatalogoInvalido(`la banda "${banda.nombre}" declara un origen inválido: ${banda.origen}`);
    }
    for (const disco of banda.discos) {
      if (disco.slug === DISCO_INEDITO || disco.slug === POZO_POR_FUERA || discosVistos.has(disco.slug)) {
        throw new CatalogoInvalido(`el disco "${disco.titulo}" usa un slug reservado o repetido: ${disco.slug}`);
      }
      discosVistos.add(disco.slug);
      if (!FICHA.test(disco.res)) {
        throw new CatalogoInvalido(`el disco "${disco.titulo}" no cita su ficha RES- (${disco.res})`);
      }
      if (disco.temas.length === 0) {
        throw new CatalogoInvalido(`el disco "${disco.titulo}" no tiene temas`);
      }
      disco.temas.forEach((titulo, i) => {
        temas.push({
          slug: anotar(titulo, disco.titulo),
          titulo,
          disco: disco.slug,
          discoTitulo: disco.titulo,
          pista: i + 1,
          anio: disco.anio,
          jugable: false,
          inicioSeg: 0,
          entero: false,
          letra: null,
          // Todo el nivel es la subida: no hay Fácil que abra la vuelta.
          dificultad: 'dificil',
          origen: banda.origen,
          banda: disco.firma ?? banda.nombre,
          rotulo: null,
          nota: null,
        });
      });
    }
  }

  for (const ined of datos.ineditos) {
    if (ined.rotulo !== 'hecho' && ined.rotulo !== 'leyenda') {
      throw new CatalogoInvalido(`el inédito "${ined.titulo}" no tiene rótulo de veracidad (D-14)`);
    }
    if (ined.rotulo === 'hecho' && !(ined.res && FICHA.test(ined.res))) {
      throw new CatalogoInvalido(
        `el inédito "${ined.titulo}" está rotulado como hecho y no cita su ficha RES-. ` +
          `Sin fuente va como leyenda (D-14), que es contenido de primera.`,
      );
    }
    if (!ined.nota.trim()) {
      throw new CatalogoInvalido(`el inédito "${ined.titulo}" no dice qué se sabe de él`);
    }
    temas.push({
      slug: anotar(ined.titulo, 'inédito'),
      titulo: ined.titulo,
      disco: DISCO_INEDITO,
      discoTitulo: 'Inédito',
      pista: 0,
      anio: ined.anio ?? 0,
      jugable: false,
      inicioSeg: 0,
      entero: false,
      letra: null,
      dificultad: 'dificil',
      origen: 'inedito',
      banda: BANDA_MADRE,
      rotulo: ined.rotulo,
      nota: ined.nota,
    });
  }

  // El audio: el mismo control que el de los 105, contra los slugs de esta lista.
  const fragmentos = indexarFragmentos(manifiesto, new Set(vistos.keys()), 'ninguno de los temas de la lista de D-109 (por-fuera.json)');
  const conAudio = temas.map((t) => {
    const f = fragmentos.get(t.slug);
    if (!f) return t;
    return { ...t, jugable: f.sorteo !== false, inicioSeg: f.inicioSeg ?? 0, entero: f.entero };
  });

  const porOrigen = Object.fromEntries(
    ORIGENES.map((o) => {
      const suyos = conAudio.filter((t) => t.origen === o);
      return [o, { total: suyos.length, jugables: suyos.filter((t) => t.jugable).length }];
    }),
  ) as Record<Origen, { total: number; jugables: number }>;

  return {
    temas: conAudio,
    total: conAudio.length,
    jugables: conAudio.filter((t) => t.jugable).length,
    porOrigen,
  };
}

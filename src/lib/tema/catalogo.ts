/**
 * El catálogo de "adiviná el tema" (`US-02`), armado en build.
 *
 * **Corre en el frontmatter de Astro, nunca en el navegador**: lee la ficha `RES-20` del
 * disco. Lo que sí viaja al navegador es lo que devuelve `catalogo()`, que son ~105
 * entradas de texto corto — del orden de 12 KB, dos órdenes de magnitud debajo del techo
 * de `CTR-02.1`.
 *
 * ## Las dos listas, y por qué no son la misma
 *
 * - **El pozo**: los temas que pueden salir sorteados. Es el subconjunto que tiene
 *   fragmento de audio en disco, y hoy puede estar vacío (`D-23`: el audio se produce
 *   desde la máquina del usuario, no lo genera este repo).
 * - **El catálogo**: los 105 títulos de `RES-20`, tengan audio o no. Es lo que ofrece el
 *   buscador. Si solo ofreciera el pozo, el desplegable sería la respuesta.
 *
 * ## De dónde sale cada dato, sin una sola lista copiada a mano
 *
 * | Dato | Fuente |
 * |---|---|
 * | Los 105 títulos, con disco y pista | `leerTemas()`, que parsea `RES-20` (`D-13`) |
 * | Título y año de cada disco | `FICHAS`, de `cancionero/banco.ts` |
 * | Qué temas tienen audio | `src/data/adivinar-tema.json`, que escribe `scripts/generar-fragmentos.mjs` |
 * | El enlace a la letra | el cancionero, cruzado por título normalizado |
 * | **La dificultad de cada tema** | el conteo citado de setlist.fm (`src/data/setlistfm.json`) combinado por puesto con las reproducciones de Spotify citadas de kworb (`src/data/spotify.json`, `D-99`), por el corte de 8 Fáciles y los tercios del resto de `en-vivo.ts` (`D-45`, `BR-30`, `CTR-19.5`) |
 *
 * La dificultad salía de las vistas de YouTube (`D-27`, `CTR-03.11`) hasta el ciclo 16, y
 * nunca llegó a medir nada: la clave no se cargó. `D-45` la movió a lo más tocado en vivo.
 * **Recibe un conteo o nada**: ninguna firma de este archivo acepta vistas y conteo a la
 * vez, así que no hay dónde sumarlos (`D-45` consecuencia 1).
 *
 * El manifiesto de audio **no es una lista de temas**: es una lista de archivos que
 * existen. Cada entrada se cruza contra los 105 y si no resuelve, el build se cae. Es la
 * puerta de `D-13` aplicada al audio: un mp3 con un nombre que no es de esta banda no
 * puede entrar al sitio por descuido de tipeo.
 */

import { leerTemas, normalizarDuro, type Disco } from '../letra/temas.ts';
import { FICHAS } from '../cancionero/banco.ts';
import { slugDeTitulo } from '../texto.ts';
import type { TemaBuscable } from './buscador.ts';
import { DURACION_FRAGMENTO_SEG, ESCALERA } from './escalera.ts';
import { repartirEnVivo, type ConteoCitado, type NivelDificultad } from '../en-vivo.ts';
import { combinarConteos, type EscuchasCitadas } from '../escuchas.ts';

export class CatalogoInvalido extends Error {}

/** Una entrada del manifiesto que escribe `scripts/generar-fragmentos.mjs`. */
export interface Fragmento {
  readonly slug: string;
  /** El título tal como lo escribe `RES-20`. Está para que el manifiesto se lea solo. */
  readonly titulo: string;
  readonly duracionSeg: number;
  /** ¿Existe además el tema entero (`D-23`, nivel 2)? */
  readonly entero: boolean;
  /**
   * Dónde está el primer sonido real del archivo, en segundos (`CTR-03` v3, `T-533`).
   * Lo mide `scripts/medir-fragmentos.mjs` con la regla de `arranque.ts`; no se escribe a
   * mano. `null`: el fragmento nunca llega a sonar sobre el umbral. Si falta, vale 0.
   */
  readonly inicioSeg?: number | null;
  /**
   * ¿Entra al sorteo? `false` es un archivo que existe pero que no se puede jugar sin
   * mentir: arranca demasiado tarde o suena demasiado bajo, y hay que recortarlo de nuevo
   * desde el master. Sigue en el manifiesto porque el archivo sigue en disco. Si falta, entra.
   */
  readonly sorteo?: boolean;
  /** Por qué quedó fuera del sorteo. Solo está cuando `sorteo` es `false`. */
  readonly motivo?: string;
}

export interface Manifiesto {
  readonly contrato: string;
  readonly contratoVersion: number;
  readonly actualizado: string;
  readonly fragmentos: readonly Fragmento[];
}

/** Un tema como lo ve el navegador. */
export interface TemaDelJuego extends TemaBuscable {
  readonly anio: number;
  /** Solo los jugables entran al sorteo. Los demás existen para el buscador. */
  readonly jugable: boolean;
  /** Desde dónde arranca el corte: el primer sonido real del fragmento (`T-533`). */
  readonly inicioSeg: number;
  /** El tema entero, para el que ya lo adivinó (`D-22`). */
  readonly entero: boolean;
  /** Slug de la ficha de letra y acordes, si la tenemos. `null` es un hueco declarado. */
  readonly letra: string | null;
  /**
   * Qué tan conocido es el tema, que en este juego **es** la dificultad: desde `D-45`,
   * cuánto figura en los setlists que carga la gente (`CTR-19.5`).
   *
   * Nunca falta y nunca es `sin-clasificar` (`CTR-03.11` punto 1): sin conteo, la regla
   * asigna `dificil` a todos. Que el campo esté cargado no alcanza — quien sortea
   * una vuelta tiene que **escalonar** con él, o `BR-01` sigue incumplido con el dato a la
   * vista. Eso fue exactamente `FIND-29`.
   */
  readonly dificultad: NivelDificultad;
}

export interface DiscoDelJuego {
  readonly slug: Disco;
  readonly titulo: string;
  readonly anio: number;
  readonly total: number;
  readonly jugables: number;
}

export interface Catalogo {
  readonly temas: readonly TemaDelJuego[];
  readonly discos: readonly DiscoDelJuego[];
  /** Cuántos temas pueden salir sorteados en total. Cero = el juego no se puede jugar. */
  readonly jugables: number;
  /**
   * Cuántos temas del pozo quedaron en Fácil (`CTR-19.5`). Hereda la lectura que tenía
   * `medidos`: **cero significa "este juego no escalona"**, y se puede leer desde afuera en
   * vez de deducirlo comparando niveles (`CTR-03.11` punto 3).
   */
  readonly faciles: number;
  /** Cuántos temas del pozo figuran en la página de estadísticas. */
  readonly conConteo: number;
  /** `true` si el corte llenó la cuota sin que un empate lo decida. */
  readonly corteDeterminado: boolean;
  /** La fecha de consulta del conteo, para el rótulo (`RNF-CTR-19-A`). `null` sin conteo. */
  readonly conteoConsultado: string | null;
}

/** Lo mínimo que el catálogo necesita saber del cancionero, para no acoplarse a él. */
export interface TemaConLetra {
  readonly slug: string;
  readonly titulo: string;
}

/**
 * Verifica el manifiesto contra los 105 y devuelve el índice de fragmentos por slug.
 *
 * Falla ruidoso, en build, con el nombre del archivo culpable. Nunca en la cara de nadie.
 */
export function indexarFragmentos(
  manifiesto: Manifiesto,
  slugsValidos: ReadonlySet<string>,
  /** Contra qué lista se valida, para el mensaje. Por defecto, los 105 (`D-109` suma otra). */
  lista = 'ninguno de los 105 temas de RES-20 (D-13)',
): ReadonlyMap<string, Fragmento> {
  const indice = new Map<string, Fragmento>();

  for (const f of manifiesto.fragmentos) {
    if (!slugsValidos.has(f.slug)) {
      throw new CatalogoInvalido(
        `el fragmento "${f.slug}.mp3" no corresponde a ${lista}. ` +
          `Revisá el nombre del archivo o el alias en letra/temas.ts.`,
      );
    }
    if (indice.has(f.slug)) {
      throw new CatalogoInvalido(`el fragmento "${f.slug}" está dos veces en el manifiesto`);
    }
    // El último paso de la escalera reproduce hasta el segundo 15: un fragmento más
    // corto le devolvería silencio justo al jugador que pidió todo el audio.
    if (f.duracionSeg + 0.15 < DURACION_FRAGMENTO_SEG) {
      throw new CatalogoInvalido(
        `el fragmento "${f.slug}" dura ${f.duracionSeg} s y la escalera llega a ` +
          `${DURACION_FRAGMENTO_SEG} s: el último paso sonaría a silencio`,
      );
    }
    // `T-533`: un tema del sorteo tiene que tener, después de su primer sonido, lo que
    // dura el penúltimo paso. Si no, los pasos cortos ya no arrancan donde suena.
    if (f.sorteo !== false) {
      const inicio = f.inicioSeg ?? 0;
      const resto = ESCALERA[ESCALERA.length - 2]!.segundos;
      if (f.inicioSeg === null || !(inicio >= 0) || DURACION_FRAGMENTO_SEG - inicio < resto) {
        throw new CatalogoInvalido(
          `el fragmento "${f.slug}" está en el sorteo con inicioSeg ${f.inicioSeg}: después ` +
            `del arranque no quedan los ${resto} s del penúltimo paso. Corré ` +
            `"npm run medir-fragmentos" en vez de editar el manifiesto a mano.`,
        );
      }
    }
    indice.set(f.slug, f);
  }

  return indice;
}

/**
 * Arma el catálogo entero.
 *
 * `temasConLetra` es opcional: sin él, el juego funciona igual y el reveal no ofrece el
 * enlace a la letra. Es el mismo criterio que `arte.ts` usa con los recortes — un
 * insumo que todavía no está no puede romper la pantalla.
 *
 * `conteo` es el bloque `conteo` de `setlistfm.json` (`CTR-19.5`), **con ese mismo
 * criterio**: sin él, todo el pozo cae en `dificil`, `faciles` da cero y la pantalla no se
 * rompe. El corte se hace **sobre el pozo, no sobre los 105**: un tema sin fragmento no
 * puede ocupar un lugar de Fácil que no se va a sortear nunca.
 */
export function catalogo(
  manifiesto: Manifiesto,
  temasConLetra: readonly TemaConLetra[] = [],
  conteo: ConteoCitado | null = null,
  escuchas: EscuchasCitadas | null = null,
): Catalogo {
  const delDisco = leerTemas();

  // Slugs primero, para poder validar el manifiesto contra ellos.
  const conSlug = delDisco.map((t) => ({ ...t, slug: slugDeTitulo(t.titulo) }));

  const vistos = new Map<string, string>();
  for (const t of conSlug) {
    const choque = vistos.get(t.slug);
    if (choque) {
      throw new CatalogoInvalido(
        `dos temas dan el mismo slug "${t.slug}": "${choque}" y "${t.titulo}". ` +
          `El slug nombra el archivo de audio (CTR-01.4), así que uno taparía al otro.`,
      );
    }
    vistos.set(t.slug, t.titulo);
  }

  const fragmentos = indexarFragmentos(manifiesto, new Set(conSlug.map((t) => t.slug)));

  const porFicha = new Map(FICHAS.map((f) => [f.slug, f]));
  const letraPorTitulo = new Map(temasConLetra.map((t) => [normalizarDuro(t.titulo), t.slug]));

  // `D-45` vía `CTR-19.5`: el nivel se deriva acá, en build, y no vive en el manifiesto
  // —que describe archivos de audio, no temas—. Sin conteo cae `dificil` para todos.
  //
  // El corte se sigue haciendo sobre **todos los fragmentos**, entren o no al sorteo
  // (`T-533`): es el pozo que usan `BR-30`, `en-vivo.test.ts` y las otras pantallas que
  // leen este manifiesto, y sacar siete temas de la cuenta movía los tercios de los demás.
  // Lo que sí mira el sorteo es `faciles`, más abajo: cuenta solo los que se pueden jugar.
  const seSortea = (slug: string): boolean => {
    const f = fragmentos.get(slug);
    return f !== undefined && f.sorteo !== false;
  };
  const elPozo = new Set(conSlug.filter((t) => fragmentos.has(t.slug)).map((t) => t.slug));
  // `D-99`: el conteo en vivo y las escuchas de Spotify, combinados por puesto en este pozo.
  const corte = repartirEnVivo(elPozo, combinarConteos(elPozo, conteo, escuchas));

  const temas: TemaDelJuego[] = conSlug.map((t) => {
    const ficha = porFicha.get(t.disco);
    if (!ficha) throw new CatalogoInvalido(`"${t.titulo}" declara un disco desconocido: ${t.disco}`);
    const frag = fragmentos.get(t.slug);
    return {
      slug: t.slug,
      titulo: t.titulo,
      disco: t.disco,
      discoTitulo: ficha.titulo,
      pista: t.pista,
      anio: ficha.anio,
      jugable: seSortea(t.slug),
      inicioSeg: frag?.inicioSeg ?? 0,
      entero: frag?.entero ?? false,
      letra: letraPorTitulo.get(normalizarDuro(t.titulo)) ?? null,
      dificultad: corte.porSlug.get(t.slug) ?? 'dificil',
    };
  });

  const discos: DiscoDelJuego[] = FICHAS.map((f) => {
    const suyos = temas.filter((t) => t.disco === f.slug);
    return {
      slug: f.slug,
      titulo: f.titulo,
      anio: f.anio,
      total: suyos.length,
      jugables: suyos.filter((t) => t.jugable).length,
    };
  });

  return {
    temas,
    discos,
    jugables: temas.filter((t) => t.jugable).length,
    // Los Fáciles que de verdad pueden salir: uno fuera del sorteo no cuenta (`T-533`).
    faciles: temas.filter((t) => t.jugable && t.dificultad === 'facil').length,
    conConteo: corte.conConteo,
    corteDeterminado: corte.determinado,
    conteoConsultado: conteo?.consultado ?? null,
  };
}

/**
 * El pozo del que se sortea, según lo que eligió el jugador.
 *
 * `disco` en `null` es "todos los temas". Devolver un pozo vacío es un estado válido y
 * la pantalla lo sabe manejar: significa "de este disco todavía no hay audio".
 */
export function pozo(cat: Catalogo, disco: string | null): readonly TemaDelJuego[] {
  return cat.temas.filter((t) => t.jugable && (disco === null || t.disco === disco));
}

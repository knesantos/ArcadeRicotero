/**
 * Qué tiene que hacer la música de "Alien Duce invaders" en cada cuadro (`D-96` punto 2): suena el
 * tema entero, y si no arranca en cinco segundos, el pedazo de diez segundos en vuelta.
 *
 * Está aparte de la isla, y sin audio, para poder probarla. La regla que se rompió una vez
 * (`FIND-177`): **que el tema no suene porque el juego lo cortó no es una falla.** Al repuesto se
 * pasa solo mientras el juego quiere música y el entero no la da.
 */

/** Cuántos cuadros seguidos de silencio se le aguantan al tema entero. */
export const ESPERA_DEL_ENTERO = 300;

export interface Fondo {
  /** Va el pedazo, porque el entero no está o no arrancó. */
  repuesto: boolean;
  /** Si el juego quiere música ahora. */
  quiere: boolean;
  /** El entero está pedido y todavía no lo aceptó el reproductor. */
  pendiente: boolean;
  /** Si el entero sonó alguna vez: entonces la próxima partida lo vuelve a intentar. */
  sono: boolean;
  /** Los cuadros que lleva callado sin que nadie lo cortara. */
  mudo: number;
}

/** `entero`: pedile el tramo al reproductor. `cargar`: bajá el pedazo. `pedazo`: tocalo. */
export type OrdenDeFondo = 'entero' | 'cargar' | 'pedazo' | null;

export function crearFondo(hayEntero: boolean): Fondo {
  return { repuesto: !hayEntero, quiere: false, pendiente: false, sono: false, mudo: 0 };
}

/** Empieza una partida: el tema, desde el principio. */
export function pedirFondo(f: Fondo): void {
  if (f.sono) f.repuesto = false;
  f.quiere = true;
  f.pendiente = true;
  f.mudo = 0;
}

/** Sigue después de una pausa. */
export function seguirFondo(f: Fondo): void {
  f.quiere = true;
  f.mudo = 0;
}

/** El juego lo corta: perdiste, ganaste o pusiste pausa. */
export function cortarFondo(f: Fondo): void {
  f.quiere = false;
  f.pendiente = false;
}

/** Lo que toca hacer en este cuadro, según si ahora suena algo. */
export function pasoDelFondo(f: Fondo, suena: boolean): OrdenDeFondo {
  if (!f.quiere) return null;
  if (f.repuesto) return suena ? null : 'pedazo';
  if (suena) {
    f.sono = true;
    f.mudo = 0;
  } else if (++f.mudo > ESPERA_DEL_ENTERO) {
    f.repuesto = true;
    return 'cargar';
  }
  return f.pendiente ? 'entero' : null;
}

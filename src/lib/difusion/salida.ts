/**
 * La salida de las cuentas (`DIF-03`): lo que se publica una sola vez, cuando el Fichín Ricotero
 * aparece en Instagram y en X como cuenta propia. Desde `DIF-04` la salida es un fichín: el adelanto
 * del día anterior (el mueble apagado), el "elegí jugador" con los títeres del bestiario (carrusel e
 * historias), las fichas de las destacadas, el hilo fijado de X y el relevo desde la cuenta personal.
 * El reel de presentación (`Sin ficha`) está en el calendario, porque es un posteo como los demás.
 *
 * Nada de esto lo sube la cola (Buffer no fija ni arma historias ni carruseles): lo sube el usuario a
 * mano, con lo que imprime `npm run redes -- salida`.
 *
 * Lo escribe `difusion` en `Docs/DIFUSION/salida.json`; acá vive la forma y lo que se mira a máquina.
 * La voz la audita `voz.test.ts`, con los mismos patrones que el resto del sitio.
 */

import { SITIO, largoEnX } from './calendario.ts';

export interface Perfil {
  readonly usuario: string;
  readonly nombre: string;
  readonly bio: string;
}

/** Un jugador del "elegí jugador": una bestia del bestiario, con su manera de jugar y su juego. */
export interface Jugador {
  /** El id de la bestia en `bestiario.json`; tiene que tener retrato (`retrato()` de `titeres.ts`). */
  readonly bestia: string;
  /** Lo que canta de él, en la ficha. Ocho palabras como techo. */
  readonly dice: string;
  /** De 0 a 5, como en la tarjeta de un fichín. */
  readonly oido: number;
  readonly apuro: number;
  readonly paciencia: number;
  /** El juego que juega: la ruta de un casete del portal (`JUEGOS` de `sitio/copy.ts`). Lo nombra
   *  su título, que pone la tarjeta: no lleva una línea que explique el juego. */
  readonly juego: string;
}

export interface Destacada {
  /** El nombre que va debajo del círculo. Instagram corta en 15. */
  readonly nombre: string;
  /** La palabra que se acuña en la ficha. */
  readonly palabra: string;
  /** Qué historias se guardan ahí, para el que la llena. */
  readonly guarda: string;
}

export interface Tuit {
  readonly texto: string;
  /** Lo que va pegado: `redes/DIF-XX.mp4` o `redes/salida/<pieza>.jpg`. */
  readonly pieza?: string;
}

export interface Salida {
  /** El día de la salida, ISO con zona. */
  readonly dia: string;
  readonly enlace: string;
  readonly perfil: { readonly instagram: Perfil; readonly x: Perfil };
  /** El día anterior: el mueble apagado, con un cartón pegado. Corto y sin misterio. */
  readonly adelanto: {
    readonly id: string;
    readonly fecha: string;
    readonly carton: string;
    readonly instagram: string;
    readonly x: string;
    readonly alt: string;
  };
  readonly jugadores: {
    /** El carrusel: la pantalla de elegir, una ficha por jugador y el cierre. */
    readonly id: string;
    /** Las mismas piezas en historias, con la encuesta y los enlaces. */
    readonly historias: string;
    readonly lista: readonly Jugador[];
    /** Solo el título: la ficha y la dirección dicen el resto. */
    readonly cierre: { readonly titulo: string };
    readonly encuesta: string;
    readonly instagram: string;
    readonly alt: string;
  };
  readonly destacadas: { readonly id: string; readonly fichas: readonly Destacada[] };
  readonly hilo: { readonly id: string; readonly tuits: readonly Tuit[] };
  /** Lo que se cita desde la cuenta personal del usuario, para pasar la posta. */
  readonly relevo: { readonly id: string; readonly texto: string };
}

const EMOJI = /\p{Extended_Pictographic}/u;
const palabras = (s: string): number => s.trim().split(/\s+/).length;

export interface Contexto {
  /** Los ids de `bestiario.json` que tienen retrato. */
  readonly bestiasConRetrato: ReadonlySet<string>;
  /** Las rutas de los juegos del portal. */
  readonly juegos: ReadonlySet<string>;
  readonly idsDelCalendario: ReadonlySet<string>;
}

/** Devuelve la lista de problemas; vacía si la salida está bien. */
export function validarSalida(s: Salida, c: Contexto): string[] {
  const malos: string[] = [];
  const en = (donde: string, msg: string): void => void malos.push(`${donde}: ${msg}`);
  const iso = (v: string): boolean => !Number.isNaN(Date.parse(v)) && /[+-]\d{2}:\d{2}$/.test(v);

  if (!iso(s.dia)) en('dia', 'no es ISO con zona');
  if (!s.enlace.startsWith(SITIO)) en('enlace', `tiene que ser del sitio (${SITIO})`);

  // Los topes de cada red: usuario de X 15, bio de Instagram 150, de X 160.
  const { instagram, x } = s.perfil;
  if (!/^[a-z0-9._]{1,30}$/.test(instagram.usuario)) en('perfil instagram', 'usuario inválido');
  if (!/^[A-Za-z0-9_]{1,15}$/.test(x.usuario)) en('perfil x', 'usuario inválido (letras, números y _, hasta 15)');
  if ([...instagram.bio].length > 150) en('perfil instagram', `la bio tiene ${[...instagram.bio].length} caracteres (tope 150)`);
  if ([...x.bio].length > 160) en('perfil x', `la bio tiene ${[...x.bio].length} caracteres (tope 160)`);

  // Un id por pieza, sin pisar los del calendario.
  const ids = [s.adelanto.id, s.jugadores.id, s.jugadores.historias, s.destacadas.id, s.hilo.id, s.relevo.id];
  const vistos = new Set<string>();
  for (const id of ids) {
    if (!/^DIF-\d{2,}$/.test(id)) en(id, 'el id tiene que ser DIF-XX');
    if (vistos.has(id) || c.idsDelCalendario.has(id)) en(id, 'id repetido');
    vistos.add(id);
  }

  const { adelanto: a } = s;
  if (!iso(a.fecha)) en(a.id, 'la fecha no es ISO con zona');
  else if (Date.parse(a.fecha) >= Date.parse(s.dia)) en(a.id, 'el adelanto sale antes que la salida');
  if (palabras(a.carton) > 8) en(a.id, 'el cartón pasa de ocho palabras');
  if (largoEnX(a.x) > 280) en(a.id, 'el texto de X pasa de 280');
  if (/https?:\/\//.test(a.instagram)) en(a.id, 'en Instagram el enlace no va en el texto (va en la bio)');

  const j = s.jugadores;
  if (j.lista.length < 2 || j.lista.length > 4) en(j.id, 'el elegí jugador lleva de dos a cuatro (la encuesta de Instagram no admite más)');
  for (const p of j.lista) {
    const donde = `${j.id} ${p.bestia}`;
    if (!c.bestiasConRetrato.has(p.bestia)) en(donde, 'no es una bestia con retrato');
    if (!c.juegos.has(p.juego)) en(donde, `"${p.juego}" no es un juego del portal`);
    if (palabras(p.dice) > 8) en(donde, 'lo que dice pasa de ocho palabras (voz 4.1)');
    for (const [k, v] of [['oído', p.oido], ['apuro', p.apuro], ['paciencia', p.paciencia]] as const)
      if (!Number.isInteger(v) || v < 0 || v > 5) en(donde, `${k} va de 0 a 5`);
  }
  if (palabras(j.cierre.titulo) > 8) en(j.id, 'el título del cierre pasa de ocho palabras');
  if (/https?:\/\//.test(j.instagram)) en(j.id, 'en Instagram el enlace no va en el texto (va en la bio)');
  if ((j.instagram.match(/(^|\s)#\w/g) ?? []).length > 3) en(j.id, 'en Instagram van hasta tres hashtags');
  if (!j.alt.trim()) en(j.id, 'falta la descripción (alt)');

  for (const d of s.destacadas.fichas) {
    const donde = `${s.destacadas.id} ${d.nombre}`;
    if ([...d.nombre].length > 15) en(donde, 'el nombre pasa de 15 (Instagram lo corta)');
    if (palabras(d.palabra) > 1 || [...d.palabra].length > 6) en(donde, 'en la ficha entra una palabra corta');
  }

  s.hilo.tuits.forEach((t, i) => {
    const donde = `${s.hilo.id} tuit ${i + 1}`;
    if (largoEnX(t.texto) > 280) en(donde, `tiene ${largoEnX(t.texto)} caracteres (tope 280)`);
    if (/(^|\s)#\w/.test(t.texto)) en(donde, 'en X no van hashtags');
  });
  if (!s.hilo.tuits[0]?.texto.includes(s.enlace)) en(s.hilo.id, 'el primer tuit, el fijado, lleva el enlace');
  if (largoEnX(s.relevo.texto) > 280) en(s.relevo.id, 'pasa de 280');
  if (!s.relevo.texto.includes(`@${x.usuario}`)) en(s.relevo.id, 'el relevo nombra la cuenta nueva');

  for (const t of textosDeLaSalida(s)) {
    if (EMOJI.test(t)) en('texto', `lleva emoji: "${t.slice(0, 40)}"`);
    if (/[!¡]/.test(t)) en('texto', `lleva signo de exclamación: "${t.slice(0, 40)}"`);
  }
  return malos;
}

/** Todo lo que se lee de la salida, para `voz.test.ts`. Sin enlaces ni usuarios. */
export function textosDeLaSalida(s: Salida): string[] {
  return [
    s.perfil.instagram.bio,
    s.perfil.x.bio,
    s.adelanto.carton,
    s.adelanto.instagram,
    s.adelanto.x,
    ...s.jugadores.lista.map((p) => p.dice),
    s.jugadores.cierre.titulo,
    s.jugadores.encuesta,
    s.jugadores.instagram,
    ...s.destacadas.fichas.flatMap((d) => [d.nombre, d.palabra]),
    ...s.hilo.tuits.map((t) => t.texto),
    s.relevo.texto,
  ]
    .map((t) => t.replace(/https?:\/\/\S+/g, '').replace(/@\w+/g, ''))
    .filter((t) => t.trim());
}

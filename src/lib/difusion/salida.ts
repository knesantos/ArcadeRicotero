/**
 * La salida de las cuentas (`DIF-03`): lo que se publica una sola vez, el día que el Fichín
 * Ricotero aparece en Instagram y en X como cuenta propia.
 *
 * No va al calendario porque no es un posteo de la rueda: es un carrusel, un juego de historias,
 * las tapas de las destacadas, el hilo que queda fijado en X y el aviso desde la cuenta personal.
 * Nada de eso lo sube la cola (Buffer no fija ni arma historias): lo sube el usuario a mano, con
 * las piezas que imprime `npm run redes -- salida`.
 *
 * Lo escribe `difusion` en `Docs/DIFUSION/salida.json`; acá vive la forma y lo que se mira a
 * máquina. La voz la audita `voz.test.ts`, con los mismos patrones que el resto del sitio.
 */

import { SITIO, largoEnX } from './calendario.ts';

/** Los discos que pueden vestir una lámina: los que tienen `--disco-<slug>-tinta` en `tokens.css`. */
export const DISCOS_SALIDA = [
  'gulp',
  'oktubre',
  'un-baion-para-el-ojo-idiota',
  'bang-bang-estas-liquidado',
  'la-mosca-y-la-sopa',
  'lobo-suelto',
  'luzbelito',
  'ultimo-bondi-a-finisterre',
  'momo-sampler',
] as const;
export type DiscoSalida = (typeof DISCOS_SALIDA)[number];

/** Una lámina del carrusel, o una lámina que acompaña un tuit del hilo. */
export interface Lamina {
  readonly disco: DiscoSalida;
  /** La que canta, en grande. Ocho palabras como techo (voz 4.1). */
  readonly titulo: string;
  /** La que nombra. */
  readonly bajada: string;
  /** Una imagen de `public/`, sin la barra inicial. */
  readonly arte?: string;
}

export type Pegatina = 'encuesta' | 'pregunta' | 'enlace';

/** Una historia, 1080x1920. La pegatina de Instagram no se dibuja: se le deja el lugar. */
export interface Historia {
  readonly disco: DiscoSalida;
  readonly titulo: string;
  readonly bajada: string;
  readonly arte?: string;
  readonly pegatina?: Pegatina;
  /** Lo que se escribe en la encuesta (dos a cuatro). */
  readonly opciones?: readonly string[];
  /** Para la pegatina de pregunta: el id de una pregunta `listo` de `quiz.json`. El enunciado y las
   *  opciones salen del banco, no se copian acá. */
  readonly quiz?: string;
  /** Para la pegatina de enlace. */
  readonly enlace?: string;
}

export interface Destacada {
  /** El nombre que va debajo del círculo. Instagram corta en 15. */
  readonly nombre: string;
  /** La palabra que se dibuja adentro. */
  readonly palabra: string;
  readonly disco: DiscoSalida;
  /** Qué historias se guardan ahí, para el que la llena. */
  readonly guarda: string;
}

export interface Tuit {
  readonly texto: string;
  /** `redes/salida/carrusel-N.jpg`, `redes/DIF-XX.mp4`: lo que va pegado al tuit. */
  readonly pieza?: string;
}

export interface Perfil {
  readonly usuario: string;
  readonly nombre: string;
  readonly bio: string;
}

export interface Salida {
  /** El día de la salida, ISO con zona. */
  readonly dia: string;
  readonly enlace: string;
  readonly perfil: { readonly instagram: Perfil; readonly x: Perfil };
  readonly carrusel: {
    readonly id: string;
    readonly laminas: readonly Lamina[];
    readonly instagram: string;
    readonly alt: string;
  };
  readonly historias: { readonly id: string; readonly cuadros: readonly Historia[] };
  readonly destacadas: { readonly id: string; readonly tapas: readonly Destacada[] };
  readonly hilo: { readonly id: string; readonly tuits: readonly Tuit[] };
  /** Lo que se cita desde la cuenta personal del usuario, para pasar la posta. */
  readonly relevo: { readonly id: string; readonly texto: string };
}

const EMOJI = /\p{Extended_Pictographic}/u;
const palabras = (s: string): number => s.trim().split(/\s+/).length;

/** Devuelve la lista de problemas; vacía si la salida está bien. `quiz` son los ids `listo` del banco. */
export function validarSalida(s: Salida, quizListo: ReadonlySet<string>, idsDelCalendario: ReadonlySet<string> = new Set()): string[] {
  const malos: string[] = [];
  const en = (donde: string, msg: string): void => void malos.push(`${donde}: ${msg}`);

  if (Number.isNaN(Date.parse(s.dia)) || !/[+-]\d{2}:\d{2}$/.test(s.dia)) en('dia', 'no es ISO con zona');
  if (!s.enlace.startsWith(SITIO)) en('enlace', `tiene que ser del sitio (${SITIO})`);

  // Los topes de cada red: usuario de X 15, bio de Instagram 150, de X 160.
  const { instagram, x } = s.perfil;
  if (!/^[a-z0-9._]{1,30}$/.test(instagram.usuario)) en('perfil instagram', 'usuario inválido');
  if (!/^[A-Za-z0-9_]{1,15}$/.test(x.usuario)) en('perfil x', 'usuario inválido (letras, números y _, hasta 15)');
  if ([...instagram.bio].length > 150) en('perfil instagram', `la bio tiene ${[...instagram.bio].length} caracteres (tope 150)`);
  if ([...x.bio].length > 160) en('perfil x', `la bio tiene ${[...x.bio].length} caracteres (tope 160)`);
  if ([...x.nombre].length > 50) en('perfil x', 'el nombre pasa de 50');

  // Un id por pieza, sin pisar los del calendario.
  const ids = [s.carrusel.id, s.historias.id, s.destacadas.id, s.hilo.id, s.relevo.id];
  const vistos = new Set<string>();
  for (const id of ids) {
    if (!/^DIF-\d{2,}$/.test(id)) en(id, 'el id tiene que ser DIF-XX');
    if (vistos.has(id) || idsDelCalendario.has(id)) en(id, 'id repetido');
    vistos.add(id);
  }

  const tarjeta = (donde: string, l: { disco: string; titulo: string; bajada: string }): void => {
    if (!(DISCOS_SALIDA as readonly string[]).includes(l.disco)) en(donde, `disco "${l.disco}" no existe`);
    if (!l.titulo.trim()) en(donde, 'sin título');
    else if (palabras(l.titulo) > 8) en(donde, 'el título pasa de ocho palabras (voz 4.1)');
    if (/\.\.\.|…/.test(l.titulo)) en(donde, 'el título lleva suspensivos');
    if (!l.bajada.trim()) en(donde, 'sin bajada');
  };

  const n = s.carrusel.laminas.length;
  if (n < 2 || n > 20) en(s.carrusel.id, `un carrusel va de 2 a 20 láminas (tiene ${n})`);
  s.carrusel.laminas.forEach((l, i) => tarjeta(`${s.carrusel.id} lámina ${i + 1}`, l));
  if (/https?:\/\//.test(s.carrusel.instagram)) en(s.carrusel.id, 'en Instagram el enlace no va en el texto (va en la bio)');
  if ((s.carrusel.instagram.match(/(^|\s)#\w/g) ?? []).length > 3) en(s.carrusel.id, 'en Instagram van hasta tres hashtags');
  if (!s.carrusel.alt.trim()) en(s.carrusel.id, 'falta la descripción (alt)');

  s.historias.cuadros.forEach((h, i) => {
    const donde = `${s.historias.id} historia ${i + 1}`;
    tarjeta(donde, h);
    if (h.pegatina === 'encuesta' && !(h.opciones && h.opciones.length >= 2 && h.opciones.length <= 4))
      en(donde, 'la encuesta lleva de dos a cuatro opciones');
    if (h.pegatina === 'pregunta' && !(h.quiz && quizListo.has(h.quiz)))
      en(donde, `la pregunta tiene que ser una del quiz en estado listo (${h.quiz ?? 'sin id'})`);
    if (h.pegatina === 'enlace' && !h.enlace?.startsWith(SITIO)) en(donde, 'el enlace tiene que ser del sitio');
  });

  for (const d of s.destacadas.tapas) {
    const donde = `${s.destacadas.id} ${d.nombre}`;
    if ([...d.nombre].length > 15) en(donde, 'el nombre pasa de 15 (Instagram lo corta)');
    if (palabras(d.palabra) > 2) en(donde, 'adentro del círculo entran una o dos palabras');
    if (!(DISCOS_SALIDA as readonly string[]).includes(d.disco)) en(donde, `disco "${d.disco}" no existe`);
  }

  s.hilo.tuits.forEach((t, i) => {
    const donde = `${s.hilo.id} tuit ${i + 1}`;
    if (largoEnX(t.texto) > 280) en(donde, `tiene ${largoEnX(t.texto)} caracteres (tope 280)`);
    if (/(^|\s)#\w/.test(t.texto)) en(donde, 'en X no van hashtags');
  });
  if (!s.hilo.tuits[0]?.texto.includes(s.enlace)) en(s.hilo.id, 'el primer tuit, el fijado, lleva el enlace');
  if (largoEnX(s.relevo.texto) > 280) en(s.relevo.id, 'pasa de 280');
  if (!s.relevo.texto.includes(`@${x.usuario}`)) en(s.relevo.id, 'el relevo nombra la cuenta nueva');

  for (const [donde, t] of textosDeLaSalida(s).map((t) => ['texto', t] as const)) {
    if (EMOJI.test(t)) en(donde, `lleva emoji: "${t.slice(0, 40)}"`);
    if (/[!¡]/.test(t)) en(donde, `lleva signo de exclamación: "${t.slice(0, 40)}"`);
  }
  return malos;
}

/** Todo lo que se lee de la salida, para `voz.test.ts`. Sin enlaces ni usuarios. */
export function textosDeLaSalida(s: Salida): string[] {
  return [
    s.perfil.instagram.bio,
    s.perfil.x.bio,
    ...s.carrusel.laminas.flatMap((l) => [l.titulo, l.bajada]),
    s.carrusel.instagram,
    ...s.historias.cuadros.flatMap((h) => [h.titulo, h.bajada, ...(h.opciones ?? [])]),
    ...s.destacadas.tapas.flatMap((d) => [d.nombre, d.palabra]),
    ...s.hilo.tuits.map((t) => t.texto),
    s.relevo.texto,
  ]
    .map((t) => t.replace(/https?:\/\/\S+/g, '').replace(/@\w+/g, ''))
    .filter((t) => t.trim());
}

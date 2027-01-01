// El tema de cada serie de reels, en 8 bits. Pedido del usuario (2026-12-18): *"no un tema por video sino que sea como un
// tema por serie de videos y que si se tiene que escuchar otra cosa que se escuche eso, o sea que estén para tapar los
// vacíos"*. Corre de corrido por debajo y se calla entero donde el reel tiene algo para escuchar: los escalones del juego
// y el tema cuando se revela. Nunca suenan dos temas a la vez.
//
// Los reels de juegos se reparten el inventario, uno distinto cada vez (pedido del usuario, 2026-12-21: *"tengámoslos en
// el inventario y variándolos en los juegos"*). El tema de fondo nunca es uno de los que el reel hace adivinar.
import { correr, FFMPEG, REPO } from './motor.mjs';

/**
 * El inventario de `scripts/reels/8bits/`: 30 segundos desde que arranca cada tema, a unos -16 LUFS. `tema` es el slug del
 * cancionero (hay temas con dos versiones) y `de`, quién hizo la versión, para poder decirlo si alguien pregunta.
 */
export const INVENTARIO = {
  'el-pibe-de-los-astilleros': { tema: 'el-pibe-de-los-astilleros', de: 'Rock Nacional en 8 Bit' },
  'motor-psico': { tema: 'motor-psico', de: '8 Bits Robot' },
  'la-bestia-pop': { tema: 'la-bestia-pop', de: 'Argent 8Bit' },
  'el-pibe-de-los-astilleros-robot': { tema: 'el-pibe-de-los-astilleros', de: '8 Bits Robot' },
  'me-matan-limon': { tema: 'me-matan-limon', de: 'Rock Nacional en 8 Bit' },
  jijiji: { tema: 'jijiji', de: 'Rock Nacional en 8 Bit' },
};

const SERIES = {
  // Los que pasan adentro del fichín: elegí jugador y los cuatro jugadores.
  fichin: 'me-matan-limon',
  // El de agradecimiento: el 8 bits sube hasta que entra la banda con el mismo tema.
  gracias: 'jijiji',
};
/** Los que presentan un juego (décima, letra, mecha, duelo y reto) rotan entre estos; los otros dos ya tienen serie propia. */
const ROTAN = ['el-pibe-de-los-astilleros', 'motor-psico', 'la-bestia-pop', 'el-pibe-de-los-astilleros-robot'];
/** El reparto, en el orden en que salen, para que no se repita de un reel al siguiente. */
const REPARTO = {
  'DIF-16': 'el-pibe-de-los-astilleros',
  'DIF-34': 'motor-psico',
  'DIF-14': 'la-bestia-pop',
  'DIF-17': 'el-pibe-de-los-astilleros-robot',
  'DIF-13': 'motor-psico',
  'DIF-10': 'la-bestia-pop',
  'DIF-38': 'motor-psico',
  // Es el tema que suena adentro de Toxi Taxi.
  'DIF-39': 'motor-psico',
  // El fondo de las velitas es el mismo tema que entra de verdad cuando se prende el fichín.
  'DIF-41': 'la-bestia-pop',
  'DIF-42': 'el-pibe-de-los-astilleros-robot',
  'DIF-43': 'la-bestia-pop',
};

/**
 * Qué versión lleva un reel de juegos: la del reparto o, si el reel es nuevo, la que le toca por número. `responde` son los
 * slugs que el reel hace adivinar: esos no pueden sonar de fondo, y si el reparto se equivoca, falla en vez de contarlos.
 */
export function temaDeJuego(reel, responde = []) {
  const id = /DIF-(\d+)/.exec(reel);
  if (!id) throw new Error(`No sé qué reel es ${reel}`);
  const sirve = (version) => !responde.includes(INVENTARIO[version].tema);
  const fijo = REPARTO[id[0]];
  if (fijo) {
    if (!sirve(fijo)) throw new Error(`${id[0]} hace adivinar ${INVENTARIO[fijo].tema}: no puede sonar de fondo`);
    return fijo;
  }
  const quedan = ROTAN.filter(sirve);
  if (!quedan.length) throw new Error(`${id[0]} hace adivinar todos los temas del inventario`);
  return quedan[Number(id[1]) % quedan.length];
}

/** Cuánto tarda en irse y en volver, en segundos. */
const BAJA = 0.08;
const SUBE = 0.2;

/**
 * Pone el tema de la serie debajo de `audio`. `suena` son los tramos [desde, hasta] que se tienen que oír solos: ahí el
 * tema ya está callado cuando empiezan. Devuelve la ruta del audio nuevo.
 * La serie `juegos` pide además `reel` (el destino, con su DIF) y `responde` (lo que hace adivinar).
 */
export async function conSerie({ serie, reel, responde, audio, suena, duracion, vol = 0.6 }) {
  const version = serie === 'juegos' ? temaDeJuego(reel, responde) : SERIES[serie];
  if (!version) throw new Error(`No hay tema para la serie ${serie}`);
  const salida = audio.replace(/\.\w+$/, '-serie.m4a');
  const calla = suena.map(([a, b]) => `(1-clip((t-${(a - BAJA - 0.04).toFixed(3)})/${BAJA},0,1)*clip((${(b + SUBE).toFixed(3)}-t)/${SUBE},0,1))`);
  await correr(FFMPEG, ['-y', '-i', audio, '-i', `${REPO}/scripts/reels/8bits/${version}.mp3`, '-filter_complex',
    `[1:a]atrim=0:${duracion},asetpts=PTS-STARTPTS,asetnsamples=n=256,volume=volume='${[vol, ...calla].join('*')}':eval=frame,afade=t=out:st=${(duracion - 0.5).toFixed(2)}:d=0.5[cama];`
    + '[0:a][cama]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.72:level=disabled[out]',
    '-map', '[out]', '-ac', '2', '-ar', '44100', '-c:a', 'aac', '-b:a', '192k', salida]);
  return salida;
}

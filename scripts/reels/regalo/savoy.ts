// «Un pacman en el Savoy» jugado de verdad para el reel del regalo (`DIF-40`): el mismo mundo, el mismo pintor y el
// mismo piloto que el juego del sitio. `regalo.mjs` lo arma con esbuild dos veces: para node, que anota qué suena, y para
// la página, que lo vuelve a jugar y lo pinta.
import { avanzar, crearMundo } from '../../../src/lib/savoy/mundo.ts';
import { pilotear } from '../../../src/lib/savoy/piloto.ts';
import { armarTaller, pintarCuadro } from '../../../src/lib/savoy/pintor.ts';
import { ALTO, ANCHO } from '../../../src/lib/savoy/plano.ts';
import { CORCHEA, EFECTOS, notaDeMordisco, notasDelCompas } from '../../../src/lib/savoy/sonido.ts';
import { leerPaleta } from '../../../src/lib/savoy/tintas.ts';
import HOTEL from '../../../src/data/savoy.json';

export { ALTO, ANCHO };
export interface Toma { piso: number; semilla: number }

const hojas = (ancho: number, alto: number): any => {
  const lienzo = document.createElement('canvas');
  lienzo.width = ancho; lienzo.height = alto;
  const pincel = lienzo.getContext('2d')!;
  pincel.imageSmoothingEnabled = false;
  return { lienzo, pincel, ancho, alto };
};

export function abrir({ piso, semilla }: Toma) {
  const m = crearMundo(HOTEL as any, semilla, piso);
  const enPagina = typeof document !== 'undefined';
  const paleta = enPagina ? leerPaleta((n) => getComputedStyle(document.documentElement).getPropertyValue(n)) : null;
  const taller = paleta ? armarTaller(paleta, hojas) : null;
  let mordiscos = 0;
  return {
    /** Un paso de los 60 por segundo. Devuelve las notas que suenan ahí. */
    paso(): readonly (readonly [string, number, number, number, number, number])[] {
      const eventos = avanzar(m, pilotear(m)) as string[];
      const notas: any[] = [];
      if (m.fase === 'jugando' && m.reloj % CORCHEA === 0) notas.push(...notasDelCompas(m.reloj / CORCHEA, m.hambre > 0));
      for (const e of eventos) notas.push(...((EFECTOS as any)[e] ?? (e === 'redondito' ? [notaDeMordisco(mordiscos++)] : [])));
      return notas;
    },
    pintar(g: CanvasRenderingContext2D): void { pintarCuadro(g as any, taller!, m, { quieto: false }); },
    ver: () => ({ fase: m.fase, puntos: m.puntos, quedan: m.quedan, hambre: m.hambre, vidas: m.vidas, seguidas: m.seguidas }),
  };
}

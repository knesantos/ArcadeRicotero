/**
 * Los reels del sitio (`D-81`): video vertical de 1080x1920 para Instagram y X.
 *
 *   npm run reels -- tema DIF-13        Adiviná el tema: la escalera de audio, sin decir cuál era
 *   npm run reels -- letra DIF-14       Sacalo por la letra: versos tachados, una palabra a la vista
 *   npm run reels -- bestiario DIF-15   Bestiario redondo: se camina el infierno y se apaga antes
 *   npm run reels -- decima DIF-13 la-bestia-pop   ¿La sacás?: Adiviná el tema jugado por el que mira
 *   npm run reels -- mecha DIF-16       La mecha corta: el perro de la mecha juega, erra dos veces y estalla de contento
 *   npm run reels -- duelo DIF-17       El duelo: el lobo muerde rápido y erra, el cordero escucha y la saca
 *   npm run reels -- molinete DIF-18    El molinete: gira solo y en cada vuelta pasa un juego (la salida de las cuentas, DIF-03)
 *   npm run reels -- fichin DIF-27      Sin ficha: el fichín en modo demo escupe la ficha y deja elegir jugador (la salida, DIF-04)
 *   npm run reels -- jugador DIF-28 barbazul   Un jugador juega su juego en el fichín (los cuatro, en la cabecera de jugador.mjs)
 *   npm run reels -- gracias DIF-32     Gracias por jugar: 20.000 en dos días, y el drácula con tacones abre la capa
 *
 *   npm run reels -- reto DIF-34        El reto: el drácula con tacones reta a Barbazul, los mismos cuatro temas y decide el reloj
 *
 *   npm run reels -- sinfin DIF-38      Jugá sin fin: la polilla dice «un tema más y me voy» hasta gastar las cinco fichas (`D-98`)
 *
 *   npm run reels -- estreno DIF-39     Los estrenos: Toxi Taxi, Alien Duce invaders y los niveles nuevos, jugados por sus pilotos
 *   npm run reels -- bolsillo DIF-33    Llevate el fichín: cómo ponerlo en la pantalla de inicio y jugar sin señal (`D-100`)
 *   npm run reels -- diez DIF-36        Los diez mejores: el reloj frena al milisegundo y se dejan tres letras (`D-103`)
 *
 *   npm run reels -- regalo DIF-40     El regalo: el drácula con gorro abre la capa y del paquete salen los estrenos
 *   npm run reels -- cincuenta DIF-41  Los cincuenta: se soplan las velitas y se prende el fichín
 *   npm run reels -- mesa DIF-42       Pasá el teléfono: cuatro bestias sacan cada una su tema, y el quinto no lo sabe nadie
 *   npm run reels -- brindis DIF-43    El brindis: Barbazul cuenta los diez segundos del año y cada uno prende un puesto del Top
 *
 * Deja `public/redes/<DIF-XX>.mp4`, que se publica con el sitio como las piezas de `redes.mjs`.
 * tema, letra y bestiario graban con `astro dev` corriendo; mecha, duelo, molinete, fichin, gracias, reto, sinfin y estreno se arman de cero y no lo necesitan.
 * Lo que hace falta afuera del repo está en `scripts/reels/motor.mjs`.
 * Con FOTOS=1,4.5 saca esas fotos sueltas en vez del video, para mirar antes de grabar; con ZONA=1, además, pinta encima
 * lo que tapan la cámara del teléfono, los botones y el texto del posteo. Nada que haya que leer puede caer ahí (`SEGURO`, en comun.mjs).
 */
import { mkdirSync } from 'node:fs';

const REELS = ['tema', 'letra', 'bestiario', 'mecha', 'duelo', 'bolsillo', 'diez', 'molinete', 'fichin', 'jugador', 'decima', 'gracias', 'reto', 'sinfin', 'estreno', 'regalo', 'cincuenta', 'mesa', 'brindis'];
const [cual, id, ...resto] = process.argv.slice(2);
if (!REELS.includes(cual) || !/^DIF-\d{2,}$/.test(id ?? '')) {
  console.error(`Uso: npm run reels -- <${REELS.join('|')}> DIF-XX [quién]`);
  process.exit(1);
}
mkdirSync('public/redes', { recursive: true });
process.argv = [process.argv[0], cual, `public/redes/${id}.mp4`, ...resto];
await import(`./reels/${cual}.mjs`);

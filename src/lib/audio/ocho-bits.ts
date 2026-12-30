/**
 * La música de los juegos de pixel: «Ji ji ji» en 8 bits (`D-101`).
 *
 * La trajo el usuario (2026-12-18) para reemplazar la música inventada: *"usemos un tema de estos
 * de 8 bits para los juegos y para los videos"*. Es un `<audio>` que va bajando lo que suena, en
 * vuelta: no se decodifican los cuatro minutos en memoria.
 *
 * **Se sostiene, no se prende.** El juego llama a `sostenerMusica()` en cada cuadro mientras se
 * juega. Si deja de llamarla (pausa, menú, tarjeta, pestaña escondida) la música se calla sola, y
 * al volver sigue desde donde estaba. Así nadie tiene que acordarse de pararla.
 *
 * El contexto de audio no se construye acá: es el del sitio (`contexto.ts`), que despierta la
 * isla adentro de un toque. Sin contexto, sin red o sin archivo, el juego se juega en silencio.
 */
import { contextoVivo } from './contexto.ts';
import { cuidarPuerta, paraEtiqueta } from './rutas-de-audio.ts';

export const OCHO_BITS = '/audio/8bits/jijiji.mp3';
/**
 * «Motorpsico» en 8 bits, la de «Toxi Taxi»: el usuario la trajo (2026-12-21) para que el taxi no
 * repita la de los otros dos. Pesa 3,2 MB y no entra en la bajada sin señal: ahí el taxi va callado.
 */
export const MOTORPSICO = '/audio/8bits/motorpsico.mp3';
/** Apurada sube dos semitonos y se acelera en lo mismo, como los fichines cuando falta poco. */
export const APURO = 2 ** (2 / 12);
/** Cuánto aguanta sin que la sostengan. */
export const SUELTA_MS = 350;
const VIGIA_MS = 150;

let pieza: HTMLAudioElement | null = null;
let volumen: GainNode | null = null;
let vigia: ReturnType<typeof setInterval> | null = null;
let sostenida = 0;
let arrancando = false;
let fallo = false;

/**
 * Deja la música lista. **Desde adentro de un toque, antes de cualquier espera**: en un iPhone un
 * `<audio>` queda habilitado solo si su primer `play()` sale de un gesto. Suena mudo un instante.
 * `tema` es cuál suena: una sola por pantalla, la primera que se pide.
 */
export function prepararMusica(tema: string = OCHO_BITS): void {
  if (pieza || typeof Audio === 'undefined') return;
  const nueva = new Audio();
  nueva.preload = 'none';
  nueva.loop = true;
  nueva.muted = true;
  // Con el tono atado a la velocidad: el apuro la sube, en vez de estirarla.
  nueva.preservesPitch = false;
  cuidarPuerta(nueva);
  nueva.src = paraEtiqueta(tema);
  nueva.addEventListener('error', () => {
    fallo = true;
  });
  pieza = nueva;
  void nueva
    .play()
    .then(() => {
      if (!vigia) nueva.pause();
    })
    .catch(() => {
      /* sin gesto no suena: se prueba otra vez al sostenerla */
    });
}

/** Enchufa el `<audio>` a un volumen: en un iPhone `audio.volume` no hace nada. Una sola vez. */
function enchufar(ctx: AudioContext, salida: AudioNode): boolean {
  if (volumen) return true;
  if (!pieza) return false;
  try {
    const nodo = ctx.createMediaElementSource(pieza);
    const nuevo = ctx.createGain();
    nuevo.gain.value = 0;
    nodo.connect(nuevo);
    nuevo.connect(salida);
    volumen = nuevo;
    return true;
  } catch {
    fallo = true;
    return false;
  }
}

/** Baja el volumen cuando nadie la sostiene y, en la vuelta siguiente, la para. */
function vigilar(): void {
  const hace = performance.now() - sostenida;
  if (hace < SUELTA_MS) return;
  const ctx = contextoVivo();
  if (ctx) volumen?.gain.setTargetAtTime(0, ctx.currentTime, 0.03);
  if (hace < SUELTA_MS + VIGIA_MS) return;
  pieza?.pause();
  if (vigia) clearInterval(vigia);
  vigia = null;
}

/**
 * Que siga sonando. Se llama en cada cuadro de la partida. `salida` es el volumen general del
 * juego, si tiene uno; si no, va directo al parlante. Devuelve si hay música.
 */
export function sostenerMusica(nivel: number, apurada = false, salida?: AudioNode | null): boolean {
  const ctx = contextoVivo();
  if (!pieza || !ctx || fallo || ctx.state !== 'running') return false;
  if (!enchufar(ctx, salida ?? ctx.destination) || !volumen) return false;
  sostenida = performance.now();
  volumen.gain.setTargetAtTime(nivel, ctx.currentTime, 0.05);
  const paso = apurada ? APURO : 1;
  if (pieza.playbackRate !== paso) pieza.playbackRate = paso;
  pieza.muted = false;
  if (!vigia) vigia = setInterval(vigilar, VIGIA_MS);
  if (pieza.paused && !arrancando) {
    arrancando = true;
    void pieza
      .play()
      .catch(() => {
        /* se vuelve a probar en el cuadro que sigue */
      })
      .finally(() => {
        arrancando = false;
      });
  }
  return true;
}

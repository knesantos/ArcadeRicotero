/**
 * El sonido de "Último bondi a Finisterre" (`D-94`): los efectos y la musiquita de fondo.
 *
 * **Los efectos y la música de la partida se sintetizan: cero archivos.** Es el camino de
 * `skayboy/sonido.ts` (`CTR-17`): un efecto son dos o tres osciladores que duran un cuarto de
 * segundo, y no hay nada que bajar ni que decodificar.
 *
 * **El menú y las cinemáticas sí traen el tema** (`T-540`, pedido del usuario: *"cinemáticas con
 * el tema"* y *"usemos varias partes del tema en diferentes partes, que el menú tenga solo el
 * inicio"*). Hay dos caminos, y la isla elige según lo que el sitio tenga:
 *
 * - **El tema entero, por tramos** (`prepararEntero`, `tocarParte`). Es un `<audio>` que va
 *   bajando lo que suena —nunca los 11 MB de una— enchufado al mismo volumen maestro, así que
 *   el sello de sonido lo calla igual que a todo lo demás. Qué tramo va en qué momento está en
 *   `bondi.json`, en segundos, para poder correrlo sin tocar código.
 * - **Los dos pedazos de diez segundos** que el sitio ya servía para otros juegos (`cargarTema`,
 *   `tocarTema`): el repuesto para cuando el tema entero no está.
 *
 * Nada de esto se pide antes del primer toque. Si no llega, se ve todo con la música de siempre.
 *
 * **El contexto de audio no se construye acá.** Es el del sitio (`audio/contexto.ts`), se pide
 * prestado con `contextoVivo()`, y lo despierta la isla adentro del toque de "Jugá". Sin
 * contexto, o sin Web Audio, todo esto devuelve sin hacer nada y el juego se juega en silencio:
 * el sonido es un adorno, nunca una condición (los molinetes van abiertos).
 *
 * **La música de la partida no es el tema.** Es un bajo y un arpegio de ocho compases sobre una
 * rueda de acordes propia, en onda cuadrada. No cita la melodía de nadie; acompaña y se puede
 * apagar. Mientras suena un pedazo del tema, se calla sola: no se pisan.
 *
 * Todo se agenda contra el reloj del audio (`ctx.currentTime`), nunca contra el de la pantalla.
 */

import { contextoVivo } from '../audio/contexto.ts';
import type { Evento } from './mundo.ts';

/** El volumen de todo el juego. */
export const GANANCIA = 0.22;
/** La música, contra los efectos: de fondo de verdad. */
export const NIVEL_MUSICA = 0.34;
/** Cuántas voces de efecto suenan a la vez. La que sobra no suena. */
export const VOCES_MAX = 10;
const SILENCIO = 0.0001;

/** Una nota: onda, de qué tono a qué tono, cuándo arranca, cuánto dura y qué tan fuerte. */
export type Nota = readonly [onda: OscillatorType, desde: number, hasta: number, arranca: number, dura: number, nivel: number];

/** Los efectos, uno por cada cosa que pasa en el mundo. */
export const EFECTOS: Readonly<Record<Evento, readonly Nota[]>> = {
  salto: [['square', 300, 620, 0, 0.09, 0.5]],
  rebote: [['triangle', 180, 560, 0, 0.16, 0.9]],
  birra: [
    ['square', 988, 988, 0, 0.06, 0.4],
    ['square', 1319, 1319, 0.07, 0.09, 0.4],
  ],
  naipe: [
    ['square', 659, 659, 0, 0.06, 0.45],
    ['square', 880, 880, 0.07, 0.06, 0.45],
    ['square', 1319, 1319, 0.14, 0.12, 0.45],
  ],
  full: [
    ['square', 523, 523, 0, 0.09, 0.5],
    ['square', 659, 659, 0.1, 0.09, 0.5],
    ['square', 784, 784, 0.2, 0.09, 0.5],
    ['square', 1047, 1047, 0.3, 0.09, 0.5],
    ['square', 1319, 1319, 0.4, 0.3, 0.5],
    ['triangle', 262, 262, 0.4, 0.3, 0.8],
  ],
  faso: [
    ['sine', 520, 330, 0, 0.34, 0.7],
    ['sine', 392, 247, 0.12, 0.34, 0.5],
  ],
  gualicho: [
    ['square', 440, 440, 0, 0.06, 0.4],
    ['square', 523, 523, 0.06, 0.06, 0.4],
    ['square', 622, 622, 0.12, 0.06, 0.4],
    ['square', 880, 880, 0.18, 0.2, 0.4],
  ],
  pisa: [['square', 260, 90, 0, 0.11, 0.6]],
  ladra: [
    ['sawtooth', 330, 210, 0, 0.07, 0.45],
    ['sawtooth', 300, 190, 0.11, 0.08, 0.45],
  ],
  golpe: [
    ['sawtooth', 320, 70, 0, 0.3, 0.6],
    ['square', 160, 50, 0.04, 0.26, 0.4],
  ],
  pozo: [['sine', 480, 60, 0, 0.5, 0.9]],
  fueguito: [
    ['triangle', 330, 330, 0, 0.09, 0.8],
    ['triangle', 494, 494, 0.1, 0.18, 0.8],
  ],
  bocina: [
    ['square', 311, 311, 0, 0.16, 0.5],
    ['square', 392, 392, 0, 0.16, 0.4],
    ['square', 311, 311, 0.22, 0.3, 0.5],
    ['square', 392, 392, 0.22, 0.3, 0.4],
  ],
  colgado: [
    ['square', 523, 523, 0, 0.1, 0.5],
    ['square', 659, 659, 0.11, 0.1, 0.5],
    ['square', 784, 784, 0.22, 0.1, 0.5],
    ['square', 1047, 1047, 0.33, 0.36, 0.5],
    ['triangle', 131, 131, 0.33, 0.36, 0.9],
  ],
  techo: [
    ['square', 523, 523, 0, 0.08, 0.5],
    ['square', 784, 784, 0.09, 0.08, 0.5],
    ['square', 1047, 1047, 0.18, 0.08, 0.5],
    ['square', 1319, 1319, 0.27, 0.08, 0.5],
    ['square', 1568, 1568, 0.36, 0.4, 0.5],
    ['triangle', 196, 196, 0.36, 0.4, 0.9],
  ],
  seFue: [
    ['square', 392, 392, 0, 0.16, 0.5],
    ['square', 330, 330, 0.18, 0.16, 0.5],
    ['square', 262, 196, 0.36, 0.4, 0.5],
  ],
  rayo: [
    ['sawtooth', 90, 38, 0, 0.38, 0.9],
    ['square', 1400, 200, 0, 0.07, 0.3],
  ],
  maceta: [['sine', 980, 320, 0, 0.22, 0.5]],
  amor: [
    ['triangle', 220, 220, 0, 0.2, 0.9],
    ['triangle', 208, 208, 0.24, 0.4, 0.9],
  ],
};

let maestro: GainNode | null = null;
let musica: GainNode | null = null;
let callado = false;
let voces = 0;

/** Arma los dos volúmenes. **Desde adentro de un toque**, y una sola vez. */
export function armarSonido(): boolean {
  if (maestro) return true;
  const ctx = contextoVivo();
  if (!ctx) return false;
  try {
    maestro = ctx.createGain();
    maestro.gain.value = callado ? 0 : GANANCIA;
    maestro.connect(ctx.destination);
    musica = ctx.createGain();
    musica.gain.value = NIVEL_MUSICA;
    musica.connect(maestro);
    return true;
  } catch {
    maestro = null;
    musica = null;
    return false;
  }
}

/** Apaga o prende todo. Vale aunque todavía no haya nada armado. */
export function callar(si: boolean): void {
  callado = si;
  const ctx = contextoVivo();
  if (maestro && ctx) maestro.gain.setTargetAtTime(si ? 0 : GANANCIA, ctx.currentTime, 0.02);
  // El tema entero, si no se lo pudo enchufar al maestro, se calla por su cuenta.
  if (disco && !volumenDisco) disco.muted = si;
}

export function estaCallado(): boolean {
  return callado;
}

function tocar(ctx: AudioContext, salida: AudioNode, nota: Nota, t0: number, cuenta: boolean): void {
  const [onda, desde, hasta, arranca, dura, nivel] = nota;
  const inicio = t0 + arranca;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = onda;
  osc.frequency.setValueAtTime(desde, inicio);
  if (hasta !== desde) osc.frequency.exponentialRampToValueAtTime(hasta, inicio + dura);
  env.gain.setValueAtTime(0, inicio);
  env.gain.linearRampToValueAtTime(nivel, inicio + Math.min(0.005, dura / 3));
  env.gain.exponentialRampToValueAtTime(SILENCIO, inicio + dura);
  osc.connect(env).connect(salida);
  if (cuenta) voces++;
  osc.onended = () => {
    if (cuenta) voces--;
    try {
      osc.disconnect();
      env.disconnect();
    } catch {
      /* ya estaba suelto */
    }
  };
  osc.start(inicio);
  osc.stop(inicio + dura + 0.02);
}

/** Suena lo que pasó. Devuelve si sonó. */
export function sonar(evento: Evento): boolean {
  if (!Object.hasOwn(EFECTOS, evento)) return false;
  return sonarNotas(EFECTOS[evento]);
}

/**
 * Suena un efecto suelto, por el mismo volumen maestro y con el mismo tope de voces. Lo usa
 * "Alien Duce invaders" (`D-96`), que comparte este motor y tiene sus propios efectos.
 */
export function sonarNotas(notas: readonly Nota[]): boolean {
  const ctx = contextoVivo();
  if (!ctx || !maestro || callado) return false;
  if (voces + notas.length > VOCES_MAX) return false;
  try {
    for (const nota of notas) tocar(ctx, maestro, nota, ctx.currentTime, true);
    return true;
  } catch {
    return false;
  }
}

// ---- La música -------------------------------------------------------------------------

/** Semicorcheas por minuto: el paso del bondi. */
const PASO_SEG = 60 / 132 / 4;
const PASOS_POR_COMPAS = 16;
/** Hasta cuánto adelante se agenda. La isla alimenta en cada cuadro. */
const ADELANTO_SEG = 0.3;

const NOTA = (medioTonosDesdeLa: number): number => 220 * Math.pow(2, medioTonosDesdeLa / 12);

/** La rueda: ocho compases, cada uno con su bajo y las tres notas de su arpegio. */
const RUEDA: readonly (readonly [bajo: number, a: number, b: number, c: number])[] = [
  [NOTA(-19), NOTA(5), NOTA(9), NOTA(12)], // re
  [NOTA(-19), NOTA(5), NOTA(10), NOTA(12)], // re con cuarta
  [NOTA(-12), NOTA(3), NOTA(7), NOTA(12)], // la menor
  [NOTA(-21), NOTA(3), NOTA(7), NOTA(10)], // do
  [NOTA(-17), NOTA(2), NOTA(7), NOTA(10)], // mi menor
  [NOTA(-14), NOTA(2), NOTA(5), NOTA(10)], // sol
  [NOTA(-12), NOTA(4), NOTA(7), NOTA(12)], // la
  [NOTA(-17), NOTA(2), NOTA(7), NOTA(10)], // mi menor
];

/** El dibujo del arpegio en un compás: qué nota del acorde va en cada semicorchea (`-1`, calla). */
const DIBUJO = [0, -1, 1, 2, -1, 1, 0, -1, 2, -1, 1, 0, -1, 2, 1, -1] as const;
/** En qué semicorcheas pega el bajo. */
const BAJO = [0, 3, 6, 8, 11, 14] as const;

let proximoPaso = 0;
let cuandoProximo = 0;

/** Arranca la música desde el primer compás. */
export function arrancarMusica(): void {
  const ctx = contextoVivo();
  proximoPaso = 0;
  cuandoProximo = ctx ? ctx.currentTime + 0.08 : 0;
}

/**
 * Agenda las notas que caen en el próximo rato. La isla la llama en cada cuadro mientras se
 * juega: si deja de llamarla (pausa, tarjeta, pestaña escondida), la música se calla sola en
 * un tercio de segundo, sin que nadie tenga que acordarse de pararla.
 */
export function alimentarMusica(apurada = false): void {
  const ctx = contextoVivo();
  if (!ctx || !musica || callado) return;
  const ahora = ctx.currentTime;
  // Si se atrasó (volvió de una pausa), no recupera lo perdido: sigue desde ahora.
  if (cuandoProximo < ahora) cuandoProximo = ahora + 0.03;
  const paso = apurada ? PASO_SEG * 0.82 : PASO_SEG;
  try {
    while (cuandoProximo < ahora + ADELANTO_SEG) {
      const compas = RUEDA[Math.floor(proximoPaso / PASOS_POR_COMPAS) % RUEDA.length]!;
      const enCompas = proximoPaso % PASOS_POR_COMPAS;
      const cual = DIBUJO[enCompas]!;
      if (cual >= 0) tocar(ctx, musica, ['square', compas[cual + 1]!, compas[cual + 1]!, 0, paso * 0.9, 0.32], cuandoProximo, false);
      if ((BAJO as readonly number[]).includes(enCompas)) tocar(ctx, musica, ['triangle', compas[0], compas[0], 0, paso * 1.8, 1], cuandoProximo, false);
      cuandoProximo += paso;
      proximoPaso++;
    }
  } catch {
    /* un navegador que no deja crear un oscilador se queda sin música, y nada más */
  }
}

// ---- El tema: los dos pedazos grabados, para las cinemáticas ---------------------------

/**
 * Cuánto más fuerte que un oscilador va la grabación. El maestro está bajo porque una onda
 * cuadrada a pleno aturde; un mp3 normalizado, a ese volumen, casi no se oye.
 */
export const NIVEL_TEMA = 3.6;

const pedazos = new Map<string, AudioBuffer | null>();
const pedidos = new Map<string, Promise<boolean>>();
let fuente: AudioBufferSourceNode | null = null;
let volumenTema: GainNode | null = null;
let finDelTema = 0;

/**
 * Baja y decodifica un pedazo del tema. Se puede llamar las veces que haga falta: baja una
 * sola. Resuelve `false` si no hay red, no está el archivo o no hay con qué decodificarlo.
 */
export function cargarTema(url: string): Promise<boolean> {
  const pedido = pedidos.get(url);
  if (pedido) return pedido;
  const ctx = contextoVivo();
  if (!ctx || typeof fetch !== 'function') return Promise.resolve(false);
  const nuevo = fetch(url)
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
    .then((crudo) => ctx.decodeAudioData(crudo))
    .then((buffer) => {
      pedazos.set(url, buffer);
      return true;
    })
    .catch(() => {
      pedazos.set(url, null);
      return false;
    });
  pedidos.set(url, nuevo);
  return nuevo;
}

/** Corta lo que esté sonando del tema, bajando el volumen en `seg` para que no haga clic. */
export function cortarTema(seg = 0.3): void {
  cortarParte(seg);
  const ctx = contextoVivo();
  const vieja = fuente;
  const volumen = volumenTema;
  fuente = null;
  volumenTema = null;
  finDelTema = 0;
  if (!ctx || !vieja || !volumen) return;
  try {
    volumen.gain.setTargetAtTime(SILENCIO, ctx.currentTime, seg / 4);
    vieja.stop(ctx.currentTime + seg);
  } catch {
    /* ya había terminado */
  }
}

/**
 * Toca un pedazo ya cargado, desde el principio. Devuelve `false` si todavía no está (la isla
 * vuelve a probar en el cuadro que sigue) o si no hay con qué.
 */
export function tocarTema(url: string): boolean {
  const ctx = contextoVivo();
  const buffer = pedazos.get(url);
  if (!ctx || !maestro || !buffer) return false;
  cortarTema(0.12);
  try {
    const volumen = ctx.createGain();
    const ahora = ctx.currentTime;
    // Entra y sale con rampa: el recorte arranca y termina en la mitad de un compás.
    volumen.gain.setValueAtTime(SILENCIO, ahora);
    volumen.gain.exponentialRampToValueAtTime(NIVEL_TEMA, ahora + 0.25);
    volumen.gain.setValueAtTime(NIVEL_TEMA, ahora + Math.max(0.3, buffer.duration - 0.9));
    volumen.gain.exponentialRampToValueAtTime(SILENCIO, ahora + buffer.duration);
    volumen.connect(maestro);
    const nueva = ctx.createBufferSource();
    nueva.buffer = buffer;
    nueva.connect(volumen);
    nueva.start(ahora);
    fuente = nueva;
    volumenTema = volumen;
    finDelTema = ahora + buffer.duration;
    return true;
  } catch {
    return false;
  }
}

/** Si en este momento suena algo del tema. Mientras suena, la música de fondo espera. */
export function suenaElTema(): boolean {
  if (disco && parte && !disco.paused) return true;
  const ctx = contextoVivo();
  return !!ctx && !!fuente && ctx.currentTime < finDelTema - 0.2;
}

// ---- El tema entero, por tramos --------------------------------------------------------

/** Un tramo del tema, en segundos del archivo. Es la forma de `ParteDelTema` de `niveles.ts`. */
export interface Tramo {
  readonly desdeSeg: number;
  readonly hastaSeg: number;
  readonly entraSeg?: number;
  readonly nivel?: number;
  readonly vuelve?: boolean;
}

/**
 * Cuánto más fuerte que un oscilador va el tema entero. Menos que los pedazos: el archivo es el
 * máster tal cual, sin emparejar, y viene más alto que un recorte normalizado.
 */
export const NIVEL_ENTERO = 2.6;
/** Lo que tarda en irse un tramo que se corta antes de que termine el tema. */
export const SALE_SEG = 0.7;
/** Un tramo que no pide otra cosa entra casi de golpe: el corte cae en el primer tiempo. */
const ENTRA_SEG = 0.04;

let disco: HTMLAudioElement | null = null;
let volumenDisco: GainNode | null = null;
let enchufado = false;
let parte: Tramo | null = null;
let saliendo = false;
let apagar: ReturnType<typeof setTimeout> | null = null;

/**
 * Deja listo el tema entero. **Desde adentro de un toque, y antes de cualquier espera**: en un
 * iPhone un `<audio>` solo queda habilitado si su primer `play()` sale de un gesto, y eso no
 * sobrevive a una promesa. Por eso acá se lo hace sonar mudo un instante.
 *
 * No baja el tema: pide la cabecera y nada más (`preload = 'metadata'`).
 */
export function prepararEntero(url: string): boolean {
  if (disco) return true;
  if (typeof Audio === 'undefined') return false;
  try {
    const nuevo = new Audio();
    nuevo.preload = 'metadata';
    nuevo.src = url;
    nuevo.muted = true;
    nuevo.addEventListener('timeupdate', latirTema);
    nuevo.addEventListener('ended', () => {
      parte = null;
    });
    disco = nuevo;
    void nuevo
      .play()
      .then(() => {
        // Si en el medio ya le pidieron un tramo, ese tramo manda y esto no toca nada.
        if (!parte) nuevo.pause();
      })
      .catch(() => {
        /* sin gesto no suena: se vuelve a probar con el próximo tramo */
      });
    return true;
  } catch {
    disco = null;
    return false;
  }
}

/** Enchufa el `<audio>` al volumen maestro. Una sola vez: un elemento admite un solo nodo. */
function enchufar(ctx: AudioContext): void {
  if (enchufado || !disco || !maestro) return;
  enchufado = true;
  try {
    const nodo = ctx.createMediaElementSource(disco);
    const volumen = ctx.createGain();
    volumen.gain.value = SILENCIO;
    nodo.connect(volumen);
    volumen.connect(maestro);
    volumenDisco = volumen;
  } catch {
    // Sin nodo, el elemento suena por su cuenta: sin rampas, y callado a mano.
    volumenDisco = null;
  }
}

/**
 * Toca un tramo del tema entero. Devuelve `false` si todavía no hay con qué (la isla vuelve a
 * probar en el cuadro que sigue). Pedir el tramo que ya está sonando no lo vuelve a arrancar.
 */
export function tocarParte(tramo: Tramo): boolean {
  const ctx = contextoVivo();
  const el = disco;
  if (!el || !ctx || !maestro) return false;
  if (parte === tramo && !el.paused && !saliendo) return true;
  enchufar(ctx);
  if (apagar) clearTimeout(apagar);
  apagar = null;
  parte = tramo;
  saliendo = false;
  const nivel = NIVEL_ENTERO * (tramo.nivel ?? 1);
  try {
    volumenDisco?.gain.cancelScheduledValues(ctx.currentTime);
    volumenDisco?.gain.setValueAtTime(SILENCIO, ctx.currentTime);
    el.muted = volumenDisco ? false : callado;
    if (!volumenDisco) el.volume = Math.min(1, nivel * GANANCIA);
    el.currentTime = tramo.desdeSeg;
    void el
      .play()
      .then(() => {
        // La rampa arranca cuando de verdad empezó a sonar, no cuando se lo pidió.
        if (parte !== tramo || !volumenDisco) return;
        const ahora = ctx.currentTime;
        volumenDisco.gain.cancelScheduledValues(ahora);
        volumenDisco.gain.setValueAtTime(SILENCIO, ahora);
        volumenDisco.gain.exponentialRampToValueAtTime(nivel, ahora + Math.max(ENTRA_SEG, tramo.entraSeg ?? 0));
      })
      .catch(() => {
        if (parte === tramo) parte = null;
      });
    return true;
  } catch {
    parte = null;
    return false;
  }
}

/**
 * Mira por dónde va el tramo: lo baja cuando está por terminar y lo para (o lo vuelve a empezar)
 * cuando termina. Lo llama el propio `<audio>` unas cuatro veces por segundo, y la isla en cada
 * cuadro, para que el corte caiga donde tiene que caer.
 */
export function latirTema(): void {
  const el = disco;
  const tramo = parte;
  const ctx = contextoVivo();
  if (!el || !tramo || !ctx || el.paused) return;
  // Si el tramo llega hasta el final del tema, se deja terminar solo.
  const hastaElFinal = Number.isFinite(el.duration) && tramo.hastaSeg >= el.duration - 0.5;
  if (hastaElFinal) return;
  const falta = tramo.hastaSeg - el.currentTime;
  if (falta <= SALE_SEG && !saliendo) {
    saliendo = true;
    volumenDisco?.gain.setTargetAtTime(SILENCIO, ctx.currentTime, Math.max(0.02, falta) / 4);
  }
  if (falta > 0) return;
  if (tramo.vuelve) {
    saliendo = false;
    parte = null;
    tocarParte(tramo);
  } else {
    el.pause();
    parte = null;
  }
}

/**
 * Para el tramo que suena sin olvidarlo, y lo sigue desde donde quedó: la pausa de un juego que
 * tiene el tema de fondo (`D-96`). Un tramo cortado con `cortarTema` vuelve desde su principio;
 * este no.
 */
export function suspenderTema(si: boolean): void {
  const el = disco;
  if (!el || !parte) return;
  if (si) {
    el.pause();
    return;
  }
  const ctx = contextoVivo();
  void el
    .play()
    .then(() => {
      if (!ctx || !volumenDisco || !parte) return;
      volumenDisco.gain.cancelScheduledValues(ctx.currentTime);
      volumenDisco.gain.setTargetAtTime(NIVEL_ENTERO * (parte.nivel ?? 1), ctx.currentTime, 0.05);
    })
    .catch(() => {
      /* sin permiso para sonar: sigue en silencio */
    });
}

/** Corta el tramo que suena, bajándolo en `seg`. */
function cortarParte(seg: number): void {
  const el = disco;
  if (!el || !parte) return;
  parte = null;
  saliendo = false;
  const ctx = contextoVivo();
  if (ctx && volumenDisco) {
    volumenDisco.gain.cancelScheduledValues(ctx.currentTime);
    volumenDisco.gain.setTargetAtTime(SILENCIO, ctx.currentTime, seg / 4);
  }
  if (apagar) clearTimeout(apagar);
  // Se lo para recién cuando ya no se oye; si en el medio entró otro tramo, no se toca.
  apagar = setTimeout(() => {
    apagar = null;
    if (!parte) el.pause();
  }, volumenDisco ? seg * 1000 + 60 : 0);
}

/** El tramo que está sonando y por qué segundo del tema va, o `null`. Para mirarlo en desarrollo. */
export function parteQueSuena(): { tramo: Tramo; vaPor: number; enchufado: boolean } | null {
  return disco && parte && !disco.paused ? { tramo: parte, vaPor: disco.currentTime, enchufado: !!volumenDisco } : null;
}

/** Deja el módulo como recién cargado. **Solo para las pruebas.** */
export function reiniciarSonidoParaPruebas(): void {
  pedazos.clear();
  pedidos.clear();
  if (apagar) clearTimeout(apagar);
  apagar = null;
  disco?.pause();
  disco = null;
  volumenDisco = null;
  enchufado = false;
  parte = null;
  saliendo = false;
  fuente = null;
  volumenTema = null;
  finDelTema = 0;
  maestro = null;
  musica = null;
  callado = false;
  voces = 0;
  proximoPaso = 0;
  cuandoProximo = 0;
}

/**
 * El sonido de "Toxi Taxi" (`D-95`): un efecto por cada cosa que pasa, y el recorte del tema.
 *
 * **El contexto de audio no se construye acá.** Es el del sitio (`audio/contexto.ts`), se pide
 * prestado con `contextoVivo()`, y lo despierta la isla adentro del toque de "Jugá". Sin
 * contexto, o sin Web Audio, todo esto devuelve sin hacer nada y el juego se juega en silencio:
 * el sonido es un adorno, nunca una condición (los molinetes van abiertos).
 *
 * Los efectos son ondas sueltas, agendadas contra el reloj del audio, y de fondo va un pulso de
 * bajo (`latir`). No citan la melodía de nadie. El tema suena una sola vez, cuando se acaba la noche: el recorte que el sitio ya tiene.
 */

import { contextoVivo } from '../audio/contexto.ts';
import type { Evento } from './mundo.ts';

/** El volumen de todo el juego. */
export const GANANCIA = 0.22;
/** Cuántas voces de efecto suenan a la vez. La que sobra no suena. */
export const VOCES_MAX = 10;
/** El recorte del tema contra los efectos: una onda cuadrada a pleno aturde, un mp3 casi no se oye. */
export const NIVEL_TEMA = 3.6;
const SILENCIO = 0.0001;

/** Una nota: onda, de qué tono a qué tono, cuándo arranca, cuánto dura y qué tan fuerte. */
type Nota = readonly [onda: OscillatorType, desde: number, hasta: number, arranca: number, dura: number, nivel: number];

export const EFECTOS: Readonly<Record<Evento, readonly Nota[]>> = {
  sube: [
    ['square', 523, 523, 0, 0.06, 0.4],
    ['square', 784, 784, 0.07, 0.09, 0.4],
  ],
  fiera: [
    ['sawtooth', 110, 70, 0, 0.35, 0.6],
    ['sawtooth', 165, 82, 0.05, 0.3, 0.4],
  ],
  cobra: [
    ['square', 988, 988, 0, 0.06, 0.4],
    ['square', 1319, 1319, 0.07, 0.12, 0.4],
  ],
  propina: [
    ['square', 988, 988, 0, 0.06, 0.4],
    ['square', 1319, 1319, 0.07, 0.06, 0.4],
    ['square', 1568, 1568, 0.14, 0.14, 0.4],
  ],
  sombra: [
    ['triangle', 220, 110, 0, 0.3, 0.9],
    ['triangle', 147, 73, 0.1, 0.4, 0.9],
  ],
  moscas: [
    ['sawtooth', 180, 210, 0, 0.25, 0.25],
    ['sawtooth', 187, 170, 0.02, 0.25, 0.2],
  ],
  // La bocina: dos notas a la vez.
  toque: [
    ['square', 392, 392, 0, 0.16, 0.5],
    ['square', 494, 494, 0, 0.16, 0.5],
  ],
  // El topetazo: chapa contra chapa, seco.
  topa: [
    ['square', 160, 70, 0, 0.09, 0.5],
    ['triangle', 90, 45, 0.02, 0.16, 0.9],
  ],
  sinToques: [['square', 140, 120, 0, 0.08, 0.3]],
  noche: [['sine', 330, 165, 0, 0.6, 0.6]],
  choque: [['triangle', 120, 60, 0, 0.1, 0.6]],
  // El que se cansó: dos notas que bajan, sin apuro.
  seFue: [
    ['sine', 440, 392, 0, 0.12, 0.35],
    ['sine', 330, 262, 0.13, 0.2, 0.35],
  ],
  fin: [
    ['triangle', 392, 392, 0, 0.18, 0.7],
    ['triangle', 330, 330, 0.2, 0.18, 0.7],
    ['triangle', 262, 131, 0.4, 0.5, 0.7],
  ],
};

let maestro: GainNode | null = null;
let callado = false;
let voces = 0;

/** Arma el volumen. **Desde adentro de un toque**, y una sola vez. */
export function armarSonido(): boolean {
  if (maestro) return true;
  const ctx = contextoVivo();
  if (!ctx) return false;
  try {
    maestro = ctx.createGain();
    maestro.gain.value = callado ? 0 : GANANCIA;
    maestro.connect(ctx.destination);
    return true;
  } catch {
    maestro = null;
    return false;
  }
}

/** Apaga o prende todo. Vale aunque todavía no haya nada armado. */
export function callar(si: boolean): void {
  callado = si;
  const ctx = contextoVivo();
  if (maestro && ctx) maestro.gain.setTargetAtTime(si ? 0 : GANANCIA, ctx.currentTime, 0.02);
}

export function estaCallado(): boolean {
  return callado;
}

/** Suena lo que pasó. Devuelve si sonó. */
export function sonar(evento: Evento): boolean {
  if (!Object.hasOwn(EFECTOS, evento)) return false;
  const ctx = contextoVivo();
  if (!ctx || !maestro || callado) return false;
  const notas = EFECTOS[evento];
  if (voces + notas.length > VOCES_MAX) return false;
  try {
    for (const [onda, desde, hasta, arranca, dura, nivel] of notas) {
      const inicio = ctx.currentTime + arranca;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = onda;
      osc.frequency.setValueAtTime(desde, inicio);
      if (hasta !== desde) osc.frequency.exponentialRampToValueAtTime(hasta, inicio + dura);
      env.gain.setValueAtTime(0, inicio);
      env.gain.linearRampToValueAtTime(nivel, inicio + Math.min(0.005, dura / 3));
      env.gain.exponentialRampToValueAtTime(SILENCIO, inicio + dura);
      osc.connect(env).connect(maestro);
      voces++;
      osc.onended = () => {
        voces--;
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
    return true;
  } catch {
    return false;
  }
}

// ---- El pulso -------------------------------------------------------------------------

/**
 * Lo que suena de fondo mientras se maneja: un bajo de ocho notas, propio, que no cita a nadie.
 * Cada noche va más rápido; con la fiera arriba sube una quinta, y en los últimos segundos se le
 * suma un tic. La isla llama a `latir()` en cada cuadro y acá se agenda lo que falta, un rato
 * para adelante: si la pestaña se esconde, deja de sonar sola.
 */
export const RUEDA: readonly number[] = [110, 110, 130.8, 110, 146.8, 110, 164.8, 98];
/** Notas por minuto: la primera noche, lo que suma cada una, y el tope. */
export const PULSO = { base: 208, porNoche: 16, tope: 336 } as const;
const NIVEL_PULSO = 0.34;

let proxima = 0;
let golpe = 0;

export function latir(noche: number, conFiera: boolean, apura: boolean): boolean {
  const ctx = contextoVivo();
  if (!ctx || !maestro || callado) {
    proxima = 0;
    return false;
  }
  const paso = 60 / Math.min(PULSO.tope, PULSO.base + PULSO.porNoche * (noche - 1));
  if (proxima < ctx.currentTime) proxima = ctx.currentTime + 0.03;
  try {
    while (proxima < ctx.currentTime + 0.14) {
      const tono = RUEDA[golpe % RUEDA.length]! * (conFiera ? 1.5 : 1);
      const voces: Array<readonly [OscillatorType, number, number, number]> = [['triangle', tono, paso * 0.85, NIVEL_PULSO]];
      if (golpe % 2 === 1) voces.push(['square', tono * 4, 0.025, 0.06]);
      if (apura && golpe % 2 === 0) voces.push(['square', 1760, 0.03, 0.14]);
      for (const [onda, hz, dura, nivel] of voces) {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = onda;
        osc.frequency.setValueAtTime(hz, proxima);
        env.gain.setValueAtTime(0, proxima);
        env.gain.linearRampToValueAtTime(nivel, proxima + 0.005);
        env.gain.exponentialRampToValueAtTime(SILENCIO, proxima + dura);
        osc.connect(env).connect(maestro);
        osc.onended = () => {
          try {
            osc.disconnect();
            env.disconnect();
          } catch {
            /* ya estaba suelto */
          }
        };
        osc.start(proxima);
        osc.stop(proxima + dura + 0.02);
      }
      golpe++;
      proxima += paso;
    }
    return true;
  } catch {
    return false;
  }
}

/** Corta el pulso: lo ya agendado se termina solo, en una décima. */
export function pararLatido(): void {
  proxima = 0;
  golpe = 0;
}

// ---- El recorte del tema ---------------------------------------------------------------

let pedido: Promise<AudioBuffer | null> | null = null;
let fuente: AudioBufferSourceNode | null = null;
/** Sube cada vez que se corta: un recorte que tardó en bajar no arranca en la partida siguiente. */
let turno = 0;
let volumenTema: GainNode | null = null;

/** Baja y decodifica el recorte. Se puede llamar las veces que haga falta: baja una sola. */
export function cargarTema(url: string): Promise<AudioBuffer | null> {
  if (pedido) return pedido;
  const ctx = contextoVivo();
  if (!ctx || typeof fetch !== 'function') return Promise.resolve(null);
  pedido = fetch(url)
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
    .then((crudo) => ctx.decodeAudioData(crudo))
    .catch(() => {
      // Sin red no se guarda el fracaso: la próxima noche se vuelve a pedir.
      pedido = null;
      return null;
    });
  return pedido;
}

/** Corta el recorte, bajando el volumen para que no haga clic. */
export function cortarTema(seg = 0.3): void {
  turno++;
  const ctx = contextoVivo();
  const vieja = fuente;
  const volumen = volumenTema;
  fuente = null;
  volumenTema = null;
  if (!ctx || !vieja || !volumen) return;
  try {
    volumen.gain.setTargetAtTime(SILENCIO, ctx.currentTime, seg / 4);
    vieja.stop(ctx.currentTime + seg);
  } catch {
    /* ya había terminado */
  }
}

/** Toca el recorte `espera` segundos después, si se pudo bajar. Devuelve si lo agendó. */
export async function tocarTema(url: string, espera = 0): Promise<boolean> {
  const mio = turno;
  const buffer = await cargarTema(url);
  const ctx = contextoVivo();
  if (mio !== turno || !ctx || !maestro || !buffer) return false;
  cortarTema(0.1);
  try {
    const volumen = ctx.createGain();
    const inicio = ctx.currentTime + espera;
    // Entra y sale con rampa: el recorte arranca y termina en la mitad de un compás.
    volumen.gain.setValueAtTime(SILENCIO, inicio);
    volumen.gain.exponentialRampToValueAtTime(NIVEL_TEMA, inicio + 0.25);
    volumen.gain.setValueAtTime(NIVEL_TEMA, inicio + Math.max(0.3, buffer.duration - 0.9));
    volumen.gain.exponentialRampToValueAtTime(SILENCIO, inicio + buffer.duration);
    volumen.connect(maestro);
    const nueva = ctx.createBufferSource();
    nueva.buffer = buffer;
    nueva.connect(volumen);
    nueva.start(inicio);
    fuente = nueva;
    volumenTema = volumen;
    return true;
  } catch {
    return false;
  }
}

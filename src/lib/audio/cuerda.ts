/**
 * Una guitarra sintetizada, para que cada manera de hacer un acorde se pueda oír (`D-129`).
 *
 * Es cuerda pulsada (Karplus-Strong): un golpe de ruido que da vueltas por un retardo del largo de
 * la nota y se va apagando. No hay archivo que bajar, y suena la posición exacta que se dibuja.
 */

import { contextoDeAudio, despertarSalida } from './contexto.ts';
import { sonarAunqueEsteEnSilencio } from './sesion.ts';

/** Las seis cuerdas al aire, de la sexta a la primera, en números de MIDI. */
const AL_AIRE = [40, 45, 50, 55, 59, 64] as const;
const LARGO_SEG = 2.6;
/** Entre cuerda y cuerda: la púa baja, no caen las seis juntas. */
const ENTRE_CUERDAS_SEG = 0.032;
const PICO = 0.5;
/** El filtro de cada vuelta. Es también lo que atrasa, y se descuenta para que afine. */
const APAGADO = 0.4;

/** Las frecuencias que suenan, en el orden en que las toca la púa. */
export function frecuenciasDe(trastes: readonly (number | null)[], capo = 0): number[] {
  return trastes.flatMap((t, i) => (t === null ? [] : [440 * 2 ** ((AL_AIRE[i]! + t + capo - 69) / 12)]));
}

function pulsar(salida: Float32Array, hz: number, desde: number, muestreo: number): void {
  const vuelta = muestreo / hz;
  const entero = Math.floor(vuelta - APAGADO);
  const resto = vuelta - APAGADO - entero;
  const caida = 10 ** ((-3 * vuelta) / (muestreo * Math.min(5, 700 / hz)));
  const cuerda = new Float32Array(salida.length - desde);

  // Ruido con semilla fija: el mismo acorde suena siempre igual.
  let semilla = Math.round(hz * 1000);
  let suave = 0;
  let media = 0;
  for (let n = 0; n <= entero; n++) {
    semilla = (Math.imul(semilla, 1664525) + 1013904223) >>> 0;
    suave += 0.5 * (semilla / 2 ** 31 - 1 - suave);
    cuerda[n] = suave;
    media += suave / (entero + 1);
  }
  for (let n = 0; n <= entero; n++) cuerda[n]! -= media;

  let previo = 0;
  for (let n = entero + 1; n < cuerda.length; n++) {
    const vuelve = (1 - resto) * cuerda[n - entero]! + resto * cuerda[n - entero - 1]!;
    cuerda[n] = caida * ((1 - APAGADO) * vuelve + APAGADO * previo);
    previo = vuelve;
  }
  for (let n = 0; n < cuerda.length; n++) salida[desde + n]! += cuerda[n]!;
}

/** El rasguido entero, listo para poner en un buffer. */
export function rasguido(frecuencias: readonly number[], muestreo: number): Float32Array<ArrayBuffer> {
  const salida = new Float32Array(Math.ceil(LARGO_SEG * muestreo));
  frecuencias.forEach((hz, i) => pulsar(salida, hz, Math.round(i * ENTRE_CUERDAS_SEG * muestreo), muestreo));
  const pico = salida.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  const cola = 0.3 * muestreo;
  for (let n = 0; n < salida.length; n++) {
    salida[n]! *= pico > 0 ? (PICO / pico) * Math.min(1, (salida.length - n) / cola) : 0;
  }
  return salida;
}

let sonando: { fuente: AudioBufferSourceNode; volumen: GainNode } | null = null;

/** Lo que venía sonando se apaga rápido: es una sola guitarra. */
export function callarGuitarra(): void {
  const ctx = contextoDeAudio();
  if (!ctx || !sonando) return;
  sonando.volumen.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
  sonando.fuente.stop(ctx.currentTime + 0.15);
  sonando = null;
}

/** Toca una posición. Solo desde un gesto. Devuelve si sonó. */
export async function tocar(trastes: readonly (number | null)[], capo = 0): Promise<boolean> {
  sonarAunqueEsteEnSilencio();
  if ((await despertarSalida()) !== 'running') return false;
  const ctx = contextoDeAudio()!;
  callarGuitarra();
  const muestras = rasguido(frecuenciasDe(trastes, capo), ctx.sampleRate);
  const buffer = ctx.createBuffer(1, muestras.length, ctx.sampleRate);
  buffer.copyToChannel(muestras, 0);
  const fuente = ctx.createBufferSource();
  const volumen = ctx.createGain();
  fuente.buffer = buffer;
  fuente.connect(volumen).connect(ctx.destination);
  fuente.onended = () => volumen.disconnect();
  fuente.start();
  sonando = { fuente, volumen };
  return true;
}

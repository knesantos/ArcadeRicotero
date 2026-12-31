/**
 * Los audios cortos (los recortes de 15 s) por etiqueta `<audio>`, sin gastar cupo del Worker.
 *
 * Un `<audio>` pide de a pedazos y en Cloudflare eso pasa por `/suena/`, que tiene tope diario
 * (`rutas-de-audio.ts`). Un recorte pesa unos 100 KB: se baja entero de `/audio/`, que no tiene
 * tope, y suena desde la memoria. Los temas enteros siguen por la puerta.
 *
 * El iPhone solo deja sonar lo que arrancó adentro del toque, y la bajada termina después. Por eso
 * en el toque arranca un silencio en la misma etiqueta, y el recorte entra en su lugar.
 */
import { paraEtiqueta } from './rutas-de-audio.ts';

/** Cuánto se espera la bajada antes de probar por la puerta. Menos que el plazo de la rocola. */
const ESPERA_MS = 4000;
/** Cuántos recortes quedan en memoria: unos 2 MB. */
const EN_MEMORIA = 24;

const bajados = new Map<string, string>();
const turnos = new WeakMap<HTMLAudioElement, number>();
let silencio = '';

/** Medio segundo de WAV callado. */
function urlDelSilencio(): string {
  if (silencio) return silencio;
  const n = 4000;
  const v = new DataView(new ArrayBuffer(44 + n));
  const texto = (en: number, t: string): void => [...t].forEach((c, i) => v.setUint8(en + i, c.charCodeAt(0)));
  texto(0, 'RIFF');
  v.setUint32(4, 36 + n, true);
  texto(8, 'WAVEfmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); // PCM
  v.setUint16(22, 1, true); // un canal
  v.setUint32(24, 8000, true);
  v.setUint32(28, 8000, true);
  v.setUint16(32, 1, true);
  v.setUint16(34, 8, true);
  texto(36, 'data');
  v.setUint32(40, n, true);
  for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
  return (silencio = URL.createObjectURL(new Blob([v.buffer], { type: 'audio/wav' })));
}

/** `true` mientras la etiqueta espera el recorte: lo que avanza no es el tema. */
export function esperaCorto(el: HTMLAudioElement): boolean {
  return silencio !== '' && el.src === silencio;
}

/** Baja un recorte y lo deja en memoria. Sirve también para adelantar el que viene. */
export async function bajarCorto(url: string): Promise<string> {
  const ya = bajados.get(url);
  if (ya) return ya;
  const r = await fetch(url, { signal: AbortSignal.timeout(ESPERA_MS) });
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  const enMemoria = URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: 'audio/mpeg' }));
  const otro = bajados.get(url);
  if (otro) {
    URL.revokeObjectURL(enMemoria);
    return otro;
  }
  bajados.set(url, enMemoria);
  if (bajados.size > EN_MEMORIA) {
    const [vieja, suya] = bajados.entries().next().value!;
    bajados.delete(vieja);
    URL.revokeObjectURL(suya);
  }
  return enMemoria;
}

/**
 * Hace sonar un recorte. Se llama adentro del toque. Como `play()`, la promesa se rechaza si el
 * navegador no lo deja sonar o si otro pedido (o `cortarCorto`) le ganó de mano.
 */
export async function sonarCorto(el: HTMLAudioElement, url: string): Promise<void> {
  const turno = (turnos.get(el) ?? 0) + 1;
  turnos.set(el, turno);
  let src = bajados.get(url);
  if (!src) {
    el.loop = true;
    el.src = urlDelSilencio();
    void el.play().catch(() => {});
    src = await bajarCorto(url).catch(() => paraEtiqueta(url));
    if (turnos.get(el) !== turno) throw new DOMException('otro pedido', 'AbortError');
  }
  el.loop = false;
  el.src = src;
  await el.play();
}

/** Calla la etiqueta, aunque el recorte todavía esté bajando. */
export function cortarCorto(el: HTMLAudioElement): void {
  turnos.set(el, (turnos.get(el) ?? 0) + 1);
  el.pause();
}

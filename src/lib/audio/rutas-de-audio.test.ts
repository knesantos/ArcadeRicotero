import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cuidarPuerta, paraEtiqueta } from './rutas-de-audio.ts';

/** Un `<audio>` que solo sabe fallar. */
const queFalla = (src: string) => {
  let avisar = (): void => {};
  cuidarPuerta({ src, addEventListener: (_: string, f: () => void) => (avisar = f) } as unknown as HTMLAudioElement);
  return () => avisar();
};

test('si la puerta falla con señal, lo que sigue suena derecho de `/audio/`', () => {
  const conSenal = (si: boolean) => Object.defineProperty(globalThis, 'navigator', { value: { onLine: si }, configurable: true });
  assert.equal(paraEtiqueta('/audio/temas/a.mp3'), '/suena/temas/a.mp3');
  conSenal(true);
  queFalla('https://x.test/audio/temas/a.mp3')();
  assert.equal(paraEtiqueta('/audio/temas/a.mp3'), '/suena/temas/a.mp3', 'falló otra cosa, no la puerta');
  conSenal(false);
  queFalla('https://x.test/suena/temas/a.mp3')();
  assert.equal(paraEtiqueta('/audio/temas/a.mp3'), '/suena/temas/a.mp3', 'sin señal falla todo');
  conSenal(true);
  queFalla('https://x.test/suena/temas/a.mp3')();
  assert.equal(paraEtiqueta('/audio/temas/a.mp3'), '/audio/temas/a.mp3');
});

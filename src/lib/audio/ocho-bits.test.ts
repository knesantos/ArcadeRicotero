import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { contextoDeAudio } from './contexto.ts';
import { APURO, MOTORPSICO, OCHO_BITS, SUELTA_MS, prepararMusica, sostenerMusica } from './ocho-bits.ts';

/** Un parlante de utilería: anota el último volumen pedido. */
const ganancias: { valor: number; destino: unknown }[] = [];
class ContextoFalso {
  state = 'running';
  currentTime = 0;
  destination = { soy: 'parlante' };
  addEventListener(): void {}
  createGain() {
    const g = { valor: 0, destino: null as unknown };
    ganancias.push(g);
    return {
      gain: { value: 0, setTargetAtTime: (v: number) => void (g.valor = v), setValueAtTime() {} },
      connect: (d: unknown) => void (g.destino = d),
      disconnect() {},
    };
  }
  createMediaElementSource() {
    return { connect() {} };
  }
}
let audio: AudioFalso;
class AudioFalso {
  paused = true;
  muted = false;
  loop = false;
  playbackRate = 1;
  src = '';
  constructor() {
    audio = this;
  }
  addEventListener(): void {}
  play(): Promise<void> {
    this.paused = false;
    return Promise.resolve();
  }
  pause(): void {
    this.paused = true;
  }
}
const esperar = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

test('el archivo está y entra en lo que se baja para jugar sin señal', () => {
  const ruta = `public${OCHO_BITS}`;
  assert.ok(existsSync(ruta));
  assert.ok(statSync(ruta).size <= 2_500_000, 'pasa el tope de `sin-conexion.ts`: sin señal, los juegos de pixel quedarían sin música');
});

test('«Motorpsico», la del taxi, está', () => {
  assert.ok(existsSync(`public${MOTORPSICO}`));
});

test('se sostiene cuadro a cuadro, se calla sola al soltarla y vuelve al retomarla', async () => {
  assert.equal(sostenerMusica(0.5), false, 'sin preparar no suena nada');
  Object.assign(globalThis, { window: { AudioContext: ContextoFalso }, Audio: AudioFalso });
  contextoDeAudio();
  prepararMusica();
  assert.equal(audio.muted, true, 'el primer play es mudo: solo habilita el sonido en un iPhone');
  await esperar(5);
  assert.equal(audio.paused, true, 'preparada, pero callada hasta que se juegue');

  const salida = {} as AudioNode;
  assert.equal(sostenerMusica(0.5, false, salida), true);
  assert.equal(audio.paused, false);
  assert.equal(audio.muted, false);
  assert.equal(audio.loop, true);
  assert.equal(ganancias.at(-1)!.valor, 0.5);
  assert.equal(ganancias.at(-1)!.destino, salida, 'pasa por el volumen del juego, así el sello de sonido la calla');

  sostenerMusica(0.5, true, salida);
  assert.equal(audio.playbackRate, APURO);

  await esperar(SUELTA_MS + 500);
  assert.equal(audio.paused, true, 'nadie la sostuvo: se paró sola');
  assert.equal(ganancias.at(-1)!.valor, 0);

  sostenerMusica(0.5, false, salida);
  assert.equal(audio.paused, false);
  assert.equal(audio.playbackRate, 1);
  await esperar(SUELTA_MS + 500);
});

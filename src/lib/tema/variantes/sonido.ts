/**
 * El sonido de «Otros modos» (`D-121`): baja los recortes, los empareja de volumen y toca varias
 * capas a la vez. Corre solo en el navegador. El reveal de siempre sigue en `tema/audio.ts`: acá
 * hace falta la onda en la mano, para darla vuelta, picarla y mezclarla.
 */
import { contextoDeAudio, despertarSalida } from '../../audio/contexto.ts';
import { urlDeFragmento, urlDePista } from '../../audio/rutas-de-audio.ts';
import { sonarAunqueEsteEnSilencio } from '../../audio/sesion.ts';
import { LARGO, SR, fuerza, porGanancia, sumar, type Onda } from './cuentas.ts';

const PISTAS = ['bat', 'bajo', 'guit', 'voz'] as const;

/** Cuántas ondas se guardan: dos rondas de «Pista por pista». Cada una pesa 1,7 MB en memoria. */
const MAX_ONDAS = 8;
const bajadas = new Map<string, Promise<Onda>>();

/** Un mp3 en mono. Si falla se olvida, así el próximo intento lo vuelve a pedir. */
function bajar(url: string, desde = 0): Promise<Onda> {
  const previa = bajadas.get(url);
  if (previa) {
    bajadas.delete(url);
    bajadas.set(url, previa);
    return previa;
  }
  const p = (async () => {
    const r = await fetch(url);
    if (!r.ok) throw new Error(url);
    const b = await new OfflineAudioContext(1, 1, SR).decodeAudioData(await r.arrayBuffer());
    const x = new Float32Array(b.length);
    for (let c = 0; c < b.numberOfChannels; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < x.length; i++) x[i]! += d[i]! / b.numberOfChannels;
    }
    return x.slice(Math.round(desde * SR), Math.round((desde + LARGO) * SR));
  })();
  bajadas.set(url, p);
  p.catch(() => bajadas.delete(url));
  for (const vieja of bajadas.keys()) {
    if (bajadas.size <= MAX_ONDAS) break;
    bajadas.delete(vieja);
  }
  return p;
}

/** Todos los temas salen al mismo volumen: nadie saca uno porque suena más fuerte. */
export async function fragmento(t: { readonly slug: string; readonly inicioSeg: number }): Promise<Onda> {
  const x = await bajar(urlDeFragmento(t.slug), t.inicioSeg);
  return porGanancia(x, Math.min(12, 0.13 / (fuerza(x) || 1)));
}
export async function pistasDe(slug: string): Promise<Onda[]> {
  const l = await Promise.all(PISTAS.map((p) => bajar(urlDePista(slug, p))));
  const g = Math.min(12, 0.13 / (fuerza(sumar(...l)) || 1));
  return l.map((x) => porGanancia(x, g));
}

/**
 * Toca varias capas a la vez, cada una con su perilla. Una capa sola es el caso común; las
 * pistas y los dos casetes usan las perillas para entrar o callarse sin cortar el resto.
 */
export class Aparato {
  private fuentes: AudioBufferSourceNode[] = [];
  private perillas: GainNode[] = [];
  private cuadro = 0;
  private turno = 0;
  private llegada = 0;
  sonando = false;

  despertar(): void {
    sonarAunqueEsteEnSilencio();
    void despertarSalida();
  }

  async tocar(
    capas: readonly Onda[],
    volumenes: readonly number[],
    desde: number,
    hasta: number,
    alAvanzar: (t: number) => void,
    alTerminar: () => void,
  ): Promise<void> {
    this.parar();
    const mio = ++this.turno;
    const ctx = contextoDeAudio();
    if (!ctx) return;
    this.sonando = true;
    if (ctx.state !== 'running') await Promise.race([despertarSalida(), new Promise((r) => setTimeout(r, 1500))]);
    if (mio === this.turno) window.dispatchEvent(new CustomEvent('salida', { detail: ctx.state === 'running' }));
    if (mio !== this.turno) return;
    const cero = ctx.currentTime + 0.03;
    this.llegada = hasta;
    capas.forEach((x, i) => {
      const b = ctx.createBuffer(1, x.length, SR);
      b.copyToChannel(x, 0);
      const s = ctx.createBufferSource();
      const g = ctx.createGain();
      s.buffer = b;
      g.gain.value = volumenes[i] ?? 1;
      s.connect(g).connect(ctx.destination);
      s.start(cero, desde, hasta - desde);
      this.fuentes.push(s);
      this.perillas.push(g);
    });
    const andar = (): void => {
      if (mio !== this.turno) return;
      const t = Math.max(desde, desde + ctx.currentTime - cero);
      if (t >= this.llegada) {
        this.parar();
        alAvanzar(hasta);
        alTerminar();
        return;
      }
      alAvanzar(t);
      this.cuadro = requestAnimationFrame(andar);
    };
    andar();
  }

  /** Mueve una perilla sin que se note el escalón. */
  volumen(i: number, v: number): void {
    const g = this.perillas[i];
    if (g) g.gain.setTargetAtTime(v, g.context.currentTime, 0.02);
  }

  parar(): void {
    this.turno++;
    this.sonando = false;
    cancelAnimationFrame(this.cuadro);
    for (const s of this.fuentes) {
      try {
        s.stop();
      } catch {
        /* ya había terminado */
      }
    }
    this.fuentes = [];
    this.perillas = [];
  }
}

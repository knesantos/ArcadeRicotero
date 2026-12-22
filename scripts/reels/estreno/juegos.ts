// Los cuatro juegos del reel de estreno (`DIF-39`), jugados de verdad: el mismo mundo, el mismo pintor y el mismo piloto
// (o la misma solución grabada) que tiene cada juego en el sitio. `estreno.mjs` arma este archivo con esbuild dos veces:
// una para node, que juega y elige el pedazo, y otra para la página, que lo vuelve a jugar y lo pinta.
// `@taxi`, `@invaders`, `@bondi` y `@skayboy` son el `src/` de la rama de cada juego.
import * as TC from '@taxi/lib/taxi/ciudad.ts';
import * as TM from '@taxi/lib/taxi/mundo.ts';
import * as TP from '@taxi/lib/taxi/pintor.ts';
import * as TJ from '@taxi/lib/taxi/jugo.ts';
import { mandoDelPiloto } from '@taxi/lib/taxi/piloto.ts';
import { leerPaleta as paletaTaxi } from '@taxi/lib/taxi/tintas.ts';
import { EFECTOS as SUENA_TAXI } from '@taxi/lib/taxi/sonido.ts';
import CIUDAD from '@taxi/data/taxi.json';
import * as IM from '@invaders/lib/invaders/mundo.ts';
import * as IP from '@invaders/lib/invaders/pintor.ts';
import { decidir } from '@invaders/lib/invaders/piloto.ts';
import { EFECTOS as SUENA_INVADERS, notasDeCaida } from '@invaders/lib/invaders/sonido.ts';
import { leerPaleta as paletaInvaders } from '@invaders/lib/bondi/tintas.ts';
import CURVA from '@invaders/data/invaders.json';
import * as BM from '@bondi/lib/bondi/mundo.ts';
import * as BP from '@bondi/lib/bondi/pintor.ts';
import { armarNivel } from '@bondi/lib/bondi/niveles.ts';
import { pilotear } from '@bondi/lib/bondi/piloto.ts';
import { CARTELES, CUADRAS } from '@bondi/lib/bondi/copy.ts';
import { EFECTOS as SUENA_BONDI } from '@bondi/lib/bondi/sonido.ts';
import { leerPaleta as paletaBondi } from '@bondi/lib/bondi/tintas.ts';
import BONDI from '@bondi/data/bondi.json';
import * as SM from '@skayboy/lib/skayboy/mundo.ts';
import * as SE from '@skayboy/lib/skayboy/escena.ts';
import { expandir, leerTraza } from '@skayboy/lib/skayboy/soluciones.ts';
import SKAYBOY from '@skayboy/data/skayboy.json';
import SOLUCIONES from '@skayboy/data/skayboy-soluciones.json';

import { CASETE as CASETE_INVADERS, JEFE } from '@invaders/lib/invaders/copy.ts';

export const cuadra = (id: string): string => CUADRAS.find((c) => c.id === id)!.nombre;
export const INVADERS = { canta: CASETE_INVADERS.baja, jefe: JEFE.titulo };
export const nombreDeNivel = (id: string): string => (SKAYBOY as any).niveles.find((n: any) => n.id === id).nombre;

type Notas = readonly (readonly [string, number, number, number, number, number])[];
/** Una partida que avanza de a un paso (60 por segundo). `paso` devuelve lo que pasó, con sus notas. */
interface Partida { paso(): { que: string; notas: Notas }[]; pintar?(g: CanvasRenderingContext2D): void; ver(): unknown }

export interface Clip {
  juego: 'taxi' | 'invaders' | 'bondi' | 'skayboy';
  semilla?: number;
  /** En invaders, la oleada desde la que arranca (0 a 6; 7 es el jefe). */
  oleada?: number;
  nivel?: string;
  ancho?: number;
  alto?: number;
  /** Los mandos ya jugados, un caracter por paso: los graba node, porque ese piloto piensa mucho. */
  traza?: string;
}

const hojas = (ancho: number, alto: number): any => {
  const lienzo = document.createElement('canvas');
  lienzo.width = ancho; lienzo.height = alto;
  const pincel = lienzo.getContext('2d')!;
  pincel.imageSmoothingEnabled = false;
  return { lienzo, pincel, ancho, alto };
};
const tinta = (n: string): string => getComputedStyle(document.documentElement).getPropertyValue(n);
const enPagina = typeof document !== 'undefined';
const con = (eventos: readonly string[], tabla: any) => eventos.map((que) => ({ que, notas: (tabla[que] ?? []) as Notas }));

function taxi(c: Clip): Partida {
  const ciudad = TC.armarCiudad(CIUDAD as any);
  const m = TM.crearMundo(ciudad, c.semilla);
  const jugo = TJ.crearJugo(1);
  const paleta = enPagina ? paletaTaxi(tinta) : null;
  const plano = paleta ? TP.armarPlano(ciudad, paleta, hojas) : null;
  let n = 0;
  return {
    paso() { TM.avanzar(m, mandoDelPiloto(m)); TJ.animarJugo(jugo, m); n++; return con(m.eventos, SUENA_TAXI); },
    pintar(g) { TP.pintarCuadro(g as any, plano!, m, paleta!, c.ancho!, n, false, jugo, c.alto!); },
    ver: () => ({ x: Math.round(m.x), y: Math.round(m.y), sombra: m.sombra.despierta ? Math.round(m.sombra.atras) : null, noche: m.noche, guita: m.guita, racha: m.racha, reloj: Math.round(m.reloj / 60) }),
  };
}

const MANDOS_INVADERS = [0, 1, 2, 3, 4, 5].map((i) => ({ izquierda: i % 3 === 1, derecha: i % 3 === 2, disparo: i >= 3, hacia: null }));
function invaders(c: Clip, graba?: string[]): Partida {
  const m: any = IM.crearMundo(CURVA as any, c.semilla);
  if (c.oleada) { m.indice = c.oleada - 1; for (const b of m.bichos) b.vivo = false; }
  const paleta = enPagina ? paletaInvaders(tinta) : null;
  const taller = paleta ? IP.armarTaller(paleta, hojas) : null;
  let n = 0;
  return {
    paso() {
      let k = c.traza ? Number(c.traza[n]) : 0;
      if (!c.traza && m.fase === 'jugando') { const d = decidir(m); k = (d.izquierda ? 1 : d.derecha ? 2 : 0) + (d.disparo ? 3 : 0); }
      graba?.push(String(k));
      IM.avanzar(m, MANDOS_INVADERS[k]!); n++;
      return m.eventos.map((que: string) => ({ que, notas: (que === 'cae' ? notasDeCaida(m.racha) : (SUENA_INVADERS as any)[que] ?? []) as Notas }));
    },
    pintar(g) { IP.pintarCuadro(g as any, taller!, m, { quieto: false }); },
    ver: () => ({ fase: m.fase, vivos: IM.vivos(m), vidas: m.vidas, puntos: m.puntos, jefe: !!m.jefe }),
  };
}

const MANDOS_BONDI = [0, 1, 2, 3, 4, 5].map((i) => ({ izquierda: i % 3 === 1, derecha: i % 3 === 2, salto: i >= 3 }));
export function grabarBondi(nivel: string, pasos: number): string {
  const m = BM.crearMundo(armarNivel((BONDI as any).niveles.find((x: any) => x.id === nivel)));
  return pilotear(m, { punto: null } as any, () => false, pasos).traza.map((d) => (d.izquierda ? 1 : d.derecha ? 2 : 0) + (d.salto ? 3 : 0)).join('');
}
function bondi(c: Clip): Partida {
  const nivel = armarNivel((BONDI as any).niveles.find((x: any) => x.id === c.nivel));
  const m = BM.crearMundo(nivel);
  const paleta = enPagina ? paletaBondi(tinta) : null;
  const taller = paleta ? BP.armarTaller(paleta, hojas, CARTELES) : null;
  const escena = taller ? BP.armarEscena(taller, nivel, c.ancho!) : null;
  let n = 0;
  let cam: number | null = null;
  return {
    paso() { BM.avanzar(m, MANDOS_BONDI[Number(c.traza![n] ?? 0)]!); n++; cam = BP.camaraDe(m, c.ancho ?? 180, cam); return con(m.eventos, SUENA_BONDI); },
    pintar(g) { BP.pintarCuadro(g as any, taller!, escena!, m, cam ?? 0, { destello: 0, chispas: [], quieto: false }); },
    ver: () => ({ fase: m.fase, x: Math.round(m.zumba.x), vidas: m.vidas, puntos: m.puntos }),
  };
}

const ATLAS: Record<string, { json: any; img: HTMLImageElement }> = {};
export async function cargarAtlas(crudos: Record<string, { json: any; png: string }>): Promise<void> {
  for (const [pieza, { json, png }] of Object.entries(crudos)) {
    const img = new Image(); img.src = png; await img.decode();
    ATLAS[pieza] = { json, img };
  }
}
export const atlasQuePide = (): Readonly<Record<string, string>> => SE.atlasDe(SKAYBOY as any);
function skayboy(c: Clip): Partida {
  const nivel = (SKAYBOY as any).niveles.find((x: any) => x.id === c.nivel);
  const m = SM.crearMundo(SKAYBOY as any, nivel);
  const lee: any = leerTraza(c.nivel!, (SOLUCIONES as any).soluciones[c.nivel!].deUno);
  const mandos = expandir(lee.traza);
  let n = 0;
  let baila = 0;
  return {
    paso() {
      // La solución juega a uno por vez y espera entre medio; ganado, bailan.
      const pasa = m.terminado ? [] : SM.paso(m, mandos[n] ?? { skayboy: SM.QUIETO, poligirl: SM.QUIETO }, SM.CUADRO_SEG);
      if (m.terminado) baila += SM.CUADRO_SEG;
      n++;
      return pasa.map((s: any) => ({ que: s.tipo, notas: SUENA_SKAYBOY[s.tipo] ?? [] }));
    },
    pintar(g) {
      g.fillStyle = tinta('--px-luz').trim() || tinta('--papel').trim();
      g.fillRect(0, 0, 240, 144);
      for (const t of SE.trazosDe(m)) {
        const { json, img } = ATLAS[t.pieza]!;
        const k = SE.cuadroDelAtlas(json, t.estado, m.terminado ? baila : m.tiempo), cols = SE.grillaDelAtlas(json).columnas;
        const { ancho: w, alto: h } = json.celda;
        g.save();
        g.translate(t.x + (t.espejo ? w : 0), t.y);
        if (t.espejo) g.scale(-1, 1);
        g.drawImage(img, (k % cols) * w, Math.floor(k / cols) * h, w, h, 0, 0, w, h);
        g.restore();
      }
    },
    ver: () => ({ terminado: m.terminado, largo: mandos.length }),
  };
}
/** Los ruidos de Skayboy salen de archivos y de síntesis del sitio; acá, su par en ondas. La compuerta va callada, como en el juego. */
const SUENA_SKAYBOY: Record<string, Notas> = {
  tesoro: [['square', 988, 988, 0, 0.06, 0.4], ['square', 1319, 1319, 0.07, 0.09, 0.4]],
  puerta: [['square', 523, 523, 0, 0.09, 0.45], ['square', 784, 784, 0.1, 0.2, 0.45]],
};

export const abrir = (c: Clip, graba?: string[]): Partida =>
  c.juego === 'taxi' ? taxi(c) : c.juego === 'invaders' ? invaders(c, graba) : c.juego === 'bondi' ? bondi(c) : skayboy(c);

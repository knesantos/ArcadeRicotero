/**
 * Arma la lista de lo que hay que bajar para jugar sin conexión (`D-100`).
 *
 * Corre al terminar el build y la saca **del build mismo**: parte de las pantallas de juego y
 * sigue todo lo que nombran. Un juego nuevo, un disco más o un recorte más entran solos, sin
 * que nadie se acuerde de anotarlos.
 *
 * Deja dos archivos en la salida: `/sin-conexion.json` (la lista, con huella y peso, que lee la
 * pantalla que baja) y `/sw.js` (`guardian.js` con la lista adentro).
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, posix } from 'node:path';
import type { AstroIntegration } from 'astro';
import { SALE_POR_FUERA } from '../lib/tema/por-fuera.ts';

/** [ruta pública, huella del contenido, peso en bytes] */
export type Archivo = readonly [ruta: string, huella: string, peso: number];

/**
 * Carpetas que van enteras: los juegos arman estas rutas con el nombre del tema o del disco
 * (`/tapas/${slug}.jpg`), así que leyendo el código no aparecen.
 */
const ENTERAS = ['audio/fragmentos', 'audio/pistas', 'tapas', 'tarjetas', 'sprites', 'marca'];

/** El verso que canta «Último bondi a Finisterre» cuando no tiene el tema entero (`partida-bondi.ts`). */
const SUELTOS = ['/audio/bestiario/el-zumba.mp3'];

/**
 * Un archivo más pesado que esto no se baja: es un tema entero, y el juego anda sin él. La música de
 * 8 bits de los juegos de pixel (2,4 MB) entra justo, a propósito.
 */
const TOPE_POR_ARCHIVO = 2_500_000;

const LEIBLE = /\.(html|css|js|svg)$/;
const ABSOLUTA = /\/(?:[\w%.~+-]+\/)*[\w%.~+-]+\.(?:js|css|woff2?|svg|png|jpe?g|webp|avif|mp3|json|webmanifest)\b/g;
const RELATIVA = /["'(](\.{1,2}\/[\w./-]+\.(?:js|css|woff2?|svg|png|jpe?g|webp))/g;
/** Vite anota así lo que una isla carga más tarde. */
const DE_VITE = /["'](_astro\/[\w./-]+)["']/g;

/** Las pantallas que se pueden abrir sin señal. */
export function pantallas(salida: string): string[] {
  const juegos = readdirSync(join(salida, 'juegos'))
    .filter((j) => existsSync(join(salida, 'juegos', j, 'index.html')))
    .map((j) => `/juegos/${j}/`);
  // «Otros modos» (`D-121`) cuelga adentro de su juego.
  const modos = '/juegos/adivinar-el-tema/variantes/';
  if (existsSync(join(salida, modos, 'index.html'))) juegos.push(modos);
  return ['/', '/llevatelo/', '/sin-senal/', '/quiz/', ...juegos];
}

const enDisco = (salida: string, ruta: string): string =>
  join(salida, ruta.endsWith('/') ? `${ruta}index.html` : ruta);

/**
 * El audio de «Por fuera de la banda» (`D-109`) mientras el nivel esté apagado: son 18 MB de temas
 * que nadie puede jugar. Al prender `SALE_POR_FUERA` entran solos.
 */
export function audioApagado(sale: boolean = SALE_POR_FUERA): ReadonlySet<string> {
  if (sale) return new Set();
  const { fragmentos } = JSON.parse(readFileSync('src/data/adivinar-tema-por-fuera.json', 'utf-8')) as {
    fragmentos: ReadonlyArray<{ slug: string }>;
  };
  return new Set(fragmentos.map((f) => `/audio/fragmentos/${f.slug}.mp3`));
}

export function armarLista(salida: string, sinEstos: ReadonlySet<string> = new Set()): Archivo[] {
  const vistos = new Map<string, Archivo>();
  const cola = [...pantallas(salida), ...SUELTOS];
  for (const carpeta of ENTERAS) {
    if (!existsSync(join(salida, carpeta))) continue;
    // Con las subcarpetas: las tapas del acierto viven en `tapas/pasadas/`. Windows separa con `\\`.
    for (const f of readdirSync(join(salida, carpeta), { recursive: true }) as string[]) {
      if (!f.endsWith('.md')) cola.push(`/${carpeta}/${f.replaceAll('\\', '/')}`);
    }
  }
  for (let ruta = cola.pop(); ruta; ruta = cola.pop()) {
    if (vistos.has(ruta) || sinEstos.has(ruta)) continue;
    const archivo = enDisco(salida, ruta);
    if (!existsSync(archivo) || !statSync(archivo).isFile()) continue;
    const bytes = readFileSync(archivo);
    if (bytes.length > TOPE_POR_ARCHIVO) continue;
    vistos.set(ruta, [ruta, createHash('sha256').update(bytes).digest('hex').slice(0, 10), bytes.length]);
    if (!LEIBLE.test(archivo)) continue;
    const texto = bytes.toString('utf-8');
    for (const [hallada] of texto.matchAll(ABSOLUTA)) cola.push(hallada);
    for (const [, hallada] of texto.matchAll(RELATIVA)) cola.push(posix.join(posix.dirname(ruta), hallada!));
    for (const [, hallada] of texto.matchAll(DE_VITE)) cola.push(`/${hallada}`);
  }
  return [...vistos.values()].sort((a, b) => (a[0] < b[0] ? -1 : 1));
}

export default function sinConexion(): AstroIntegration {
  return {
    name: 'sin-conexion',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const salida = fileURLToPath(dir);
        const lista = armarLista(salida, audioApagado());
        const plantilla = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'guardian.js'), 'utf-8');
        writeFileSync(join(salida, 'sin-conexion.json'), JSON.stringify(lista));
        writeFileSync(
          join(salida, 'sw.js'),
          // Con función: un `$` en una ruta no se interpreta como patrón de reemplazo.
          plantilla.replace('__LISTA__;', () => `${JSON.stringify(lista.map(([r, h]) => [r, h]))};`),
        );
        const megas = lista.reduce((n, [, , peso]) => n + peso, 0) / 1e6;
        logger.info(`${lista.length} archivos, ${megas.toFixed(1)} MB para jugar sin conexión`);
      },
    },
  };
}

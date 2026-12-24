/**
 * Los tres mazos de "El impostor" (`D-120`), y se elige uno en la portada.
 *
 * - **Bichos:** los del bestiario que tienen retrato impreso en `public/impostor/`
 *   (`scripts/imprimir-impostor.mjs`).
 * - **Temas:** los del cancionero, con la tapa de su disco. La tapa sola no alcanza para saber
 *   cuál es, porque la comparten una decena de temas: el que manda es el título.
 * - **Discos:** los diez, con su tapa.
 *
 * Corre solo en build y en los tests: lee el disco.
 */
import { existsSync, readFileSync } from 'node:fs';
import { FICHAS } from '../cancionero/banco.ts';
import type { Carta, Mazo } from './reglas.ts';

const leer = <T>(archivo: string): T => JSON.parse(readFileSync(`src/data/${archivo}`, 'utf-8')) as T;

export function mazosDelSitio(): Record<Mazo, Carta[]> {
  const { bestias } = leer<{ bestias: ReadonlyArray<{ id: string; nombre: string }> }>('bestiario.json');
  const { temas } = leer<{ temas: ReadonlyArray<{ slug: string; titulo: string; disco: string }> }>('cancionero.json');
  return {
    bichos: bestias
      .map((b) => ({ id: b.id, nombre: b.nombre, src: `/impostor/${b.id}.webp` }))
      .filter((b) => existsSync(`public${b.src}`)),
    temas: temas.map((t) => ({ id: t.slug, nombre: t.titulo, src: `/tapas/${t.disco}.jpg` })),
    discos: FICHAS.map((d) => ({ id: d.slug, nombre: d.titulo, src: `/tapas/${d.slug}.jpg` })),
  };
}

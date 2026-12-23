/**
 * Los bichos que juegan: los del bestiario que tienen retrato impreso en `public/impostor/`
 * (`scripts/imprimir-impostor.mjs`). Corre solo en build y en los tests: lee el disco.
 */
import { existsSync, readFileSync } from 'node:fs';
import type { Bicho } from './reglas.ts';

export function bichosDelSitio(): Bicho[] {
  const { bestias } = JSON.parse(readFileSync('src/data/bestiario.json', 'utf-8')) as {
    bestias: ReadonlyArray<{ id: string; nombre: string }>;
  };
  return bestias
    .map((b) => ({ id: b.id, nombre: b.nombre, src: `/impostor/${b.id}.webp` }))
    .filter((b) => existsSync(`public${b.src}`));
}

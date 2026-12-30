/** Encontrar un tema por el título o por un pedazo de letra. */

import { normalizar, normalizarDuro } from '../texto.ts';
import type { TemaCancionero } from './banco.ts';
import { pintarTema } from './vista.ts';

export type Versos = Readonly<Record<string, readonly string[]>>;

/** Con menos letras, un pedazo de verso está en todos lados. */
export const MINIMO_VERSO = 4;

/** Los versos de cada tema, sin repetir y sin lo que anotó el que transcribió. */
export function versosParaBuscar(temas: readonly TemaCancionero[]): Versos {
  return Object.fromEntries(
    temas.map((t) => [
      t.slug,
      [
        ...new Set(
          pintarTema(t).flatMap((s) =>
            s.bloques.flatMap((b) => (b.clase === 'verso' && b.abajo.trim() ? [b.abajo.trim().replace(/\s+/g, ' ')] : [])),
          ),
        ),
      ],
    ]),
  );
}

/** ¿El título tiene lo que se buscó? Perdona tildes, signos y espacios: «jijiji», «todounpalo». */
export function estaEnTitulo(titulo: string, buscado: string): boolean {
  const q = normalizarDuro(buscado);
  return q !== '' && normalizarDuro(titulo).includes(q);
}

/** El primer verso que lo tiene. Empieza en principio de palabra: «amor» no trae «clamor». */
export function versoCon(versos: readonly string[], buscado: string): string | null {
  const q = normalizar(buscado);
  if (q.length < MINIMO_VERSO) return null;
  return versos.find((v) => ` ${normalizar(v)}`.includes(` ${q}`)) ?? null;
}

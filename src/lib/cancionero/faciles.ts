/**
 * Los temas para arrancar con la guitarra (`D-126`).
 *
 * "Fácil" no es una opinión: es que la cifra no pida cejilla, o que pida una sola. Quedan afuera los
 * temas que la cifra resuelve con tablatura —ahí los acordes no alcanzan para tocarlos— y los que
 * traen tan pocos acordes escritos que la lista estaría incompleta.
 */
import type { TemaCancionero } from './banco.ts';

/** Los que se tocan en los primeros trastes sin acostar el dedo. */
const AL_AIRE = new Set(
  ['A', 'C', 'D', 'E', 'G', 'Am', 'Dm', 'Em', 'A7', 'B7', 'C7', 'D7', 'E7', 'G7', 'Dsus', 'Dsus2', 'Dsus4', 'Asus2', 'Asus4'],
);

const MINIMO_DE_ACORDES_ESCRITOS = 12;

export function conCejilla(tema: TemaCancionero): readonly string[] {
  return tema.acordesUsados.filter((a) => !AL_AIRE.has(a));
}

function seTocaConAcordes(tema: TemaCancionero): boolean {
  let escritos = 0;
  let tablatura = 0;
  for (const s of tema.secciones) {
    for (const l of s.lineas) {
      escritos += l.acordes?.length ?? 0;
      if (l.t === 'tab') tablatura++;
    }
  }
  return tema.contenido === 'letra' && escritos >= MINIMO_DE_ACORDES_ESCRITOS && escritos > tablatura;
}

/** Los que piden exactamente `cejillas` acordes con cejilla, de menos a más acordes. */
export function faciles(temas: readonly TemaCancionero[], cejillas: 0 | 1): readonly TemaCancionero[] {
  return temas
    .filter((t) => seTocaConAcordes(t) && conCejilla(t).length === cejillas)
    .sort((a, b) => a.acordesUsados.length - b.acordesUsados.length || a.titulo.localeCompare(b.titulo, 'es'));
}

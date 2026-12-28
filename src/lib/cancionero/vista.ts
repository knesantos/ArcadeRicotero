/**
 * Cómo se pinta una canción. Lo comparten la ficha del tema y el cancionero armado.
 *
 * **Por qué existe este archivo y no se pinta en cada página.** El cancionero que el
 * jugador se lleva tiene que verse igual que la página de la que lo sacó — si el HTML
 * generado alinea los acordes distinto, el que lo abre con la guitarra en la mano
 * descubre que le entregamos otra cosa. Una sola función arma el renglón, y las dos
 * salidas la usan.
 *
 * Todo acá es puro: entra el tema, sale texto. Corre en build y en el navegador.
 */

import { acordesEnTexto } from './acordes.ts';
import { esAnotacion } from './anotacion.ts';
import type { Linea, Seccion, TemaCancionero } from './banco.ts';
import { celdasDeMarcas, celdasDeTrozos, type Celda } from './pliegue.ts';
import { limpiarRenglon } from './renglon.ts';

/** Un verso con lo que lleva arriba, una tablatura entera, o algo que anotó el que transcribió. */
export type Bloque =
  | {
      readonly clase: 'verso';
      readonly arriba: readonly Celda[];
      /** El renglón de arriba trae palabras (`Intro: D  G`), no solo acordes. */
      readonly anotado: boolean;
      readonly abajo: string;
      /** Empieza una estrofa: va separado del anterior. */
      readonly aire: boolean;
    }
  | { readonly clase: 'tablatura'; readonly renglones: readonly string[] }
  | { readonly clase: 'anotacion'; readonly texto: string; readonly deTablatura: boolean };

/** `[Tab - Intro - 2x]`, `Parte 1 de 3`: el cartel de una tablatura. Sin ella no dice nada. */
const CARTEL_DE_TABLATURA = /^\s*(?:\[?\(?tab(?:latura)?\b|parte \d+ de \d+\s*$)/i;

/** «G  O DE SAXO» entró como letra porque no se entendía; corregido, es un cartel. */
function cartel(crudo: string): boolean {
  const { texto } = limpiarRenglon(crudo, false);
  return texto !== crudo && (esAnotacion(texto) || !/\p{Ll}{3}/u.test(texto));
}

const enBlanco = (l: Linea): boolean => l.t === 'letra' && !l.texto?.trim() && !l.acordes?.length;

/**
 * Algunas fuentes dejan un renglón vacío después de cada verso y otras solo entre estrofas. En las
 * primeras, un vacío solo no dice nada: la estrofa la marcan dos.
 */
function vaciosQueSeparan(tema: TemaCancionero): number {
  let sueltos = 0;
  let versos = 0;
  for (const { lineas } of tema.secciones) {
    lineas.forEach((l, i) => {
      if (l.t === 'letra' && l.texto?.trim()) versos++;
      if (enBlanco(l) && i > 0 && !enBlanco(lineas[i - 1]!) && lineas[i + 1] && !enBlanco(lineas[i + 1]!)) sueltos++;
    });
  }
  return sueltos > versos * 0.4 ? 2 : 1;
}

function bloquesDe(seccion: Seccion, usados: readonly string[], separan: number): Bloque[] {
  const bloques: Bloque[] = [];
  let vacios = 0;
  const { lineas } = seccion;
  /** El texto que se lee, con las palabras que la fuente rompió. */
  const leer = (l: Linea, encima = l.acordes) => limpiarRenglon((l.texto ?? '').trimEnd(), l.t === 'letra', encima);
  for (let i = 0; i < lineas.length; i++) {
    const l = lineas[i]!;
    const { texto, mover } = leer(l);
    if (enBlanco(l)) {
      vacios++;
      continue;
    }
    const aire = vacios >= separan && bloques.length > 0;
    vacios = 0;

    if (l.t === 'tab') {
      const anterior = bloques.at(-1);
      if (anterior?.clase === 'tablatura') (anterior.renglones as string[]).push(texto);
      else bloques.push({ clase: 'tablatura', renglones: [texto] });
      continue;
    }
    // A veces la fuente trae los mismos acordes marcados y escritos (`[Intro] Dm  A7`): mandan los
    // escritos, que además dicen dónde va el paréntesis o el cartel. Si no, salen dos veces.
    const trozos = acordesEnTexto(texto, usados, l.t === 'letra');
    const estanEscritos = l.acordes?.every(([a]) => trozos?.some((t) => t.esAcorde && t.texto === a)) ?? true;
    if (l.acordes?.length && !(trozos && estanEscritos) && l.t !== 'anotacion') {
      bloques.push({ clase: 'verso', arriba: celdasDeMarcas(l.acordes.map(([a, col]) => [a, mover(col)])), anotado: false, abajo: l.t === 'letra' ? texto : '', aire });
      continue;
    }
    if (!texto) continue;
    if (CARTEL_DE_TABLATURA.test(texto)) {
      bloques.push({ clase: 'anotacion', texto, deTablatura: true });
      continue;
    }
    if (trozos) {
      // El que transcribió puso los acordes en un renglón y la letra en el de abajo: son un par, y
      // se cortan juntos.
      const sigue = lineas[i + 1];
      const celdas = celdasDeTrozos(trozos);
      const suya =
        sigue?.t === 'letra' &&
        !sigue.acordes?.length &&
        !cartel(sigue.texto ?? '') &&
        !!sigue.texto?.trim() &&
        !CARTEL_DE_TABLATURA.test(sigue.texto) &&
        !acordesEnTexto(sigue.texto, usados, true);
      const letra = suya ? leer(sigue!, celdas.map(([t, col]) => [t, col])) : null;
      bloques.push({
        clase: 'verso',
        arriba: letra ? celdas.map(([t, col, ...resto]) => [t, letra.mover(col), ...resto]) : celdas,
        anotado: trozos.some((t) => !t.esAcorde && /\p{L}/u.test(t.texto)),
        abajo: letra?.texto ?? '',
        aire,
      });
      if (suya) i++;
      continue;
    }
    bloques.push(
      l.t === 'letra' && !cartel(l.texto ?? '')
        ? { clase: 'verso', arriba: [], anotado: false, abajo: texto, aire }
        : { clase: 'anotacion', texto, deTablatura: false },
    );
  }
  return bloques;
}

/**
 * La etiqueta visible de una sección.
 *
 * La fuente trae la suya cuando la tiene (`ESTRIBILLO:`, `[Intro]`, `Verso 1`) y viene
 * escrita de quince maneras distintas. Se respeta la de la fuente en vez de
 * normalizarla: es lo que el que transcribió quiso decir, y uniformarla no agrega nada.
 * Cuando no hay etiqueta pero sí un tipo reconocido, se usa el tipo.
 */
const NOMBRE_TIPO: Readonly<Record<string, string>> = {
  intro: 'Intro',
  verso: 'Verso',
  estribillo: 'Estribillo',
  puente: 'Puente',
  solo: 'Solo',
  final: 'Final',
};

export function etiquetaDeSeccion(seccion: Seccion): string | null {
  if (seccion.etiqueta) return seccion.etiqueta.replace(/^\[|\]$/g, '').replace(/:$/, '').trim();
  return NOMBRE_TIPO[seccion.tipo] ?? null;
}

/** Una sección lista para pintar. */
export interface SeccionPintada {
  readonly etiqueta: string | null;
  readonly bloques: readonly Bloque[];
  /** Solo trae tablatura: se va entera cuando se la saca. */
  readonly soloTablatura: boolean;
}

export function pintarTema(tema: TemaCancionero): readonly SeccionPintada[] {
  const separan = vaciosQueSeparan(tema);
  return tema.secciones.flatMap((s) => {
    const bloques = bloquesDe(s, tema.acordesUsados, separan);
    const etiqueta = etiquetaDeSeccion(s);
    if (bloques.length === 0 && !etiqueta) return [];
    return [
      {
        etiqueta,
        bloques,
        soloTablatura: bloques.length > 0 && bloques.every((b) => b.clase === 'tablatura' || (b.clase === 'anotacion' && b.deTablatura)),
      },
    ];
  });
}

/**
 * Cómo se nombra la fuente de una letra en pantalla.
 *
 * `D-14` sacó el requisito de fuente oficial —no existe y nunca existió— pero dejó en
 * pie el que importa: **que el rótulo diga la verdad sobre lo que hay adentro**. Así que
 * cada tema dice de dónde salió su letra y cuándo se la consultó, sin adornarlo de
 * "fuente verificada" ni esconderlo en un pie de página.
 */
export function creditoDeFuente(tema: TemaCancionero): string {
  const sitio = tema.fuente.sitio ?? 'origen no declarado';
  const cuando = tema.fuente.consultado ? `, consultada el ${tema.fuente.consultado}` : '';
  return `Letra y cifrado transcriptos por fans en ${sitio}${cuando}.`;
}

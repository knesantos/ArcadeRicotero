/**
 * La letra de 3 × 5 del fichín, dibujada en SVG para la pantalla de los diez mejores de
 * «Adiviná el tema» (`D-103`).
 *
 * Pedido del usuario (2026-12-20): *"que la sensacion de dejar las letras sea mas vintage mas
 * fichin"*. Una tabla de récords de los ochenta no se escribe en una tipografía: se prende en
 * cuadraditos. Los glifos son los de los carteles de «Último bondi a Finisterre»
 * (`LETRA`, en `src/lib/bondi/figuras.ts`), que ya son del sitio; acá se les suman la Ñ y la coma.
 *
 * Es dibujo: va con `aria-hidden`, y quien llama pone al lado el texto que se lee.
 */

import { LETRA } from '../lib/bondi/figuras.ts';

/** Lo que `LETRA` no trae y esta pantalla necesita. Cinco renglones de tres bits, como el resto. */
const EXTRA: Readonly<Record<string, readonly number[]>> = {
  // La N con la virgulilla como barra arriba: en tres de ancho no entra una onda.
  Ñ: [7, 0, 6, 5, 5],
  ',': [0, 0, 0, 2, 4],
  '.': [0, 0, 0, 0, 2],
  ' ': [0, 0, 0, 0, 0],
};

function glifo(letra: string): readonly number[] {
  return EXTRA[letra] ?? LETRA[letra] ?? LETRA['-']!;
}

const SVG = 'http://www.w3.org/2000/svg';

/**
 * Un texto en la letra del fichín: un `<svg>` de cuadraditos del color de la tinta
 * (`currentColor`), del alto de la letra que lo rodea. Tres de ancho por letra y uno de aire.
 */
export function letraPixel(texto: string, clase = 'pixel'): SVGSVGElement {
  const letras = [...texto.toLocaleUpperCase('es-AR')];
  const ancho = Math.max(1, letras.length * 4 - 1);
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('class', clase);
  svg.setAttribute('viewBox', `0 0 ${ancho} 5`);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('shape-rendering', 'crispEdges');
  svg.style.setProperty('--letras', String(letras.length));
  let d = '';
  letras.forEach((letra, i) => {
    glifo(letra).forEach((fila, y) => {
      for (let x = 0; x < 3; x++) {
        if (fila & (4 >> x)) d += `M${i * 4 + x} ${y}h1v1h-1z`;
      }
    });
  });
  const camino = document.createElementNS(SVG, 'path');
  camino.setAttribute('d', d);
  camino.setAttribute('fill', 'currentColor');
  svg.append(camino);
  return svg;
}

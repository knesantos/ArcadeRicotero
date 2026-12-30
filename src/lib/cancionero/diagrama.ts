/**
 * El dibujo de un acorde: el diapasón visto de frente, con los dedos puestos.
 *
 * Sale como SVG en texto porque lo usan tres lados que no comparten nada más: la ficha del tema en
 * build, la isla cuando se transporta, y el cancionero que se descarga, que no tiene las hojas del
 * sitio. Por eso no usa clases: el diapasón va en `currentColor`, los dedos en `--acorde-tinta` y
 * los números en `--acorde-papel`, y cada lado define esas dos.
 */

import { verAcorde } from './copy.ts';
import {
  nombreHablado, notasDe, posicionesDe, trasteBase, type Posicion,
} from './posiciones.ts';

/** Cuántos trastes se dibujan: los que abarca la mano. */
const FILAS = 4;
const PASO_X = 20;
const PASO_Y = 25;
const IZQ = 25;
const ARRIBA = 21;
const RADIO = 8.6;

const x = (cuerda: number): number => IZQ + cuerda * PASO_X;

/** Desde qué traste se dibuja. Si entra pegado a la cejuela, siempre desde ahí. */
function primerTraste(p: Posicion): number {
  const max = Math.max(...p.trastes.map((t) => t ?? 0));
  return max <= FILAS ? 1 : trasteBase(p);
}

const ORDINALES = ['sexta', 'quinta', 'cuarta', 'tercera', 'segunda', 'primera'] as const;
const DEDOS = ['', 'índice', 'mayor', 'anular', 'meñique'] as const;

/** La posición contada con palabras, para quien no ve el dibujo. */
export function describir(p: Posicion): string {
  const partes: string[] = [];
  const c = p.cejilla;
  if (c) partes.push(`índice acostado en el traste ${c.traste}, de la ${ORDINALES[c.desde]} a la ${ORDINALES[c.hasta]}`);
  p.trastes.forEach((t, i) => {
    if (t === null) partes.push(`${ORDINALES[i]} sin tocar`);
    else if (t === 0) partes.push(`${ORDINALES[i]} al aire`);
    else if (!c || t !== c.traste) partes.push(`${ORDINALES[i]} en el traste ${t} con el ${DEDOS[p.dedos[i]!]}`);
  });
  return partes.join('; ');
}

/** El nombre corto de la variante: dónde va la mano. */
export function rotulo(p: Posicion): string {
  if (p.cejilla) return `Cejilla en ${p.cejilla.traste}`;
  if (p.trastes.includes(0) && primerTraste(p) === 1) return 'Al aire';
  return `Traste ${trasteBase(p)}`;
}

const texto = (cx: number, y: number, tam: number, color: string, t: string): string =>
  `<text x="${cx}" y="${y}" font-size="${tam}" font-weight="700" text-anchor="middle" fill="${color}">${t}</text>`;

/**
 * El dibujo. Con `notas`, abajo de cada cuerda dice qué suena, que es para el dibujo grande: en el
 * chico no se leería.
 */
export function diagrama(acorde: string, p: Posicion, { notas = false } = {}): string {
  const desde = primerTraste(p);
  const fondo = ARRIBA + FILAS * PASO_Y;
  const y = (traste: number): number => ARRIBA + (traste - desde + 0.5) * PASO_Y;
  const piezas: string[] = [];

  // Las cuerdas engordan hacia la sexta: es lo que dice de qué lado está cada una.
  const trazo = [2.4, 2, 1.7, 1.4, 1.1, 0.9];
  piezas.push('<g stroke="currentColor" opacity="0.55">');
  for (let f = desde === 1 ? 1 : 0; f <= FILAS; f++) {
    const yf = ARRIBA + f * PASO_Y;
    piezas.push(`<path d="M${x(0)} ${yf}H${x(5)}" stroke-width="1"/>`);
  }
  trazo.forEach((g, i) => piezas.push(`<path d="M${x(i)} ${ARRIBA}V${fondo}" stroke-width="${g}"/>`));
  piezas.push('</g>');

  if (desde === 1) {
    piezas.push(`<path d="M${x(0) - 1.5} ${ARRIBA - 1}H${x(5) + 1.5}" stroke="currentColor" stroke-width="5"/>`);
  } else {
    piezas.push(texto(9, y(desde) + 4.5, 13, 'currentColor', String(desde)));
  }

  p.trastes.forEach((t, i) => {
    if (t === null) {
      const c = x(i);
      piezas.push(
        `<path d="M${c - 3.5} 6.5l7 7m0-7l-7 7" stroke="currentColor" stroke-width="1.6" opacity="0.7"/>`,
      );
    } else if (t === 0) {
      piezas.push(`<circle cx="${x(i)}" cy="10" r="4" fill="none" stroke="currentColor" stroke-width="1.6"/>`);
    }
  });

  if (p.cejilla) {
    const { traste, desde: a, hasta: b } = p.cejilla;
    piezas.push(
      `<rect x="${x(a) - RADIO}" y="${y(traste) - RADIO}" width="${x(b) - x(a) + 2 * RADIO}" height="${2 * RADIO}" rx="${RADIO}" fill="var(--acorde-tinta)"/>`,
      texto(x(a), y(traste) + 4.5, 12.5, 'var(--acorde-papel)', '1'),
    );
  }
  p.trastes.forEach((t, i) => {
    if (!t || (p.cejilla && t === p.cejilla.traste)) return;
    piezas.push(
      `<circle cx="${x(i)}" cy="${y(t)}" r="${RADIO}" fill="var(--acorde-tinta)"/>`,
      texto(x(i), y(t) + 4.5, 12.5, 'var(--acorde-papel)', String(p.dedos[i])),
    );
  });

  if (notas) {
    notasDe(acorde, p).forEach((n, i) => {
      if (n) piezas.push(texto(x(i), fondo + 16, 11, 'currentColor', n.replace('b', '♭').replace('#', '♯')));
    });
  }

  const alto = fondo + (notas ? 22 : 3);
  return `<svg viewBox="0 0 ${x(5) + 13} ${alto}" role="img" aria-label="${describir(p)}">${piezas.join('')}</svg>`;
}

/**
 * La ficha chica de un acorde: la cifra y su forma más usada. La pintan la página en build y la
 * isla cuando se transporta. `original` es la cifra del disco, que es la que se transporta.
 */
export function fichaDeAcorde(original: string, acorde: string): string {
  const p = posicionesDe(acorde)[0];
  const cifra = `<span class="ficha-cifra">${escapar(acorde)}</span>`;
  if (!p) return `<span class="ficha-acorde">${cifra}</span>`;
  // El dibujo no se lee dos veces: el botón ya dice qué abre, y adentro está contado entero.
  return (
    `<button type="button" class="ficha-acorde" data-acorde="${escapar(original)}" aria-expanded="false" ` +
    `aria-label="${escapar(verAcorde(`${acorde}, ${nombreHablado(acorde)}`))}">` +
    `${cifra}<span aria-hidden="true">${diagrama(acorde, p)}</span></button>`
  );
}

const escapar = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

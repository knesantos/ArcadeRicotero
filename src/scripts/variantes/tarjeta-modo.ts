/**
 * La tarjeta de un modo (`D-121`): el objeto de la partida en reposo, el título que hace lo que
 * hace el modo y sus dos líneas. La usan la página de los modos y la recomendación del resultado.
 */
import { armarCasete } from '../../lib/tema/casete.ts';
import { MODOS_COPY } from '../../lib/tema/variantes/copy.ts';
import type { IdModo } from '../../lib/tema/variantes/cuentas.ts';

export const URL_MODOS = '/juegos/adivinar-el-tema/variantes/';
export const urlDeModo = (id: IdModo): string => `${URL_MODOS}?modo=${id}`;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, clase?: string, texto?: string): HTMLElementTagNameMap[K] {
  const n = document.createElement(tag);
  if (clase) n.className = clase;
  if (texto !== undefined) n.textContent = texto;
  return n;
}

/** El título hace lo que hace el modo. El lector de pantalla lo escucha derecho. */
export function tituloDe(id: IdModo, tag: 'h1' | 'span'): HTMLElement {
  const { titulo } = MODOS_COPY[id];
  const h = el(tag, `titulo-modo titulo-modo--${id}`);
  h.append(el('span', 'solo-lector', titulo));
  const trozo = (texto: string, clase: string): void => {
    const s = el('span', clase, texto);
    s.setAttribute('aria-hidden', 'true');
    h.append(s);
  };
  if (id === 'picado') [0, 1].forEach((i) => trozo(titulo, `tajo tajo-${i}`));
  else if (id === 'dos') {
    const corte = titulo.indexOf(' ') + 1;
    trozo(titulo.slice(0, corte), 'dos-0');
    trozo(titulo.slice(corte), 'dos-1');
  } else if (id === 'pistas') titulo.split(' ').forEach((p, i) => trozo(`${p} `, `tinta-${i}`));
  else trozo(titulo, 'palabra');
  return h;
}

/** El dibujo de cada modo en la portada: el mismo objeto de la partida, en reposo. */
function miniatura(modo: IdModo): HTMLElement {
  const caja = el('span', `mini mini--${modo}`);
  caja.setAttribute('aria-hidden', 'true');
  if (modo === 'reves') {
    const e = el('span', 'espejo');
    e.append(armarCasete());
    caja.append(e);
  } else if (modo === 'dos') {
    const y = el('span', 'yunta');
    [0, 1].forEach((i) => {
      const c = armarCasete();
      c.classList.add(`yunta-${i}`);
      y.append(c);
    });
    caja.append(y);
  } else if (modo === 'picado') {
    const t = el('span', 'tijera');
    [0, 1].forEach((i) => {
      const c = armarCasete();
      c.classList.add(`tijera-${i}`);
      t.append(c);
    });
    caja.append(t);
  } else if (modo === 'pistas') {
    const c = armarCasete();
    const b = el('span', 'cuatro-bandas');
    [0, 1, 2, 3].forEach((i) => b.append(el('i', `tinta-${i} banda--abierta`)));
    c.append(b);
    caja.append(c);
  } else {
    [1, 2, 3, 4].forEach((i) => caja.append(el('i', `mini-ficha jug-${i}`, String(i))));
    caja.append(armarCasete());
  }
  return caja;
}

/** Un enlace de verdad: se abre en otra pestaña, se manda por mensaje y anda con el teclado. */
export function tarjetaDeModo(id: IdModo): HTMLAnchorElement {
  const a = el('a', `carta-modo carta-modo--${id}`);
  a.href = urlDeModo(id);
  const texto = el('span', 'modo-texto');
  texto.append(tituloDe(id, 'span'), el('span', 'modo-canta', MODOS_COPY[id].canta), el('span', 'modo-nombra', MODOS_COPY[id].nombra));
  a.append(miniatura(id), texto);
  return a;
}

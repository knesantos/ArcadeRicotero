/** Lo que comparten la partida y la mesa (`D-121`): el catálogo, la caja de escribir y la ficha. */
import { sugerir, MAX_SUGERENCIAS, type TemaBuscable } from '../../lib/tema/buscador.ts';
import { normalizarDuro } from '../../lib/texto.ts';
import { PARTIDA, REVELACION } from '../../lib/tema/copy.ts';
import { claseDisco } from '../../lib/tema/paleta.ts';
import { abrirMemoria } from '../../lib/tema/memoria.ts';
import { INICIO_MAX } from '../../lib/tema/variantes/cuentas.ts';
import type { Guardado } from '../../lib/tema/sin-fin.ts';
import { armarEstampa } from '../sacar-temas.ts';

/** Un tema como llega del build. Espeja `TemaDelJuego` de `catalogo.ts`. */
export interface Tema extends TemaBuscable {
  readonly anio: number;
  readonly pista: number;
  readonly jugable: boolean;
  readonly inicioSeg: number;
  readonly letra: string | null;
  readonly dificultad: string;
}
const leer = <T>(id: string): T => JSON.parse(document.getElementById(id)?.textContent ?? '[]') as T;
/** Los 105, para el buscador: que un tema esté en la lista no dice que pueda sonar. */
export const TEMAS = leer<readonly Tema[]>('catalogo');
export const POZO = TEMAS.filter((t) => t.jugable && t.inicioSeg <= INICIO_MAX);
const conPistas = new Set(leer<readonly string[]>('con-pistas'));
export const POZO_PISTAS = POZO.filter((t) => conPistas.has(t.slug));

export function guardado(): Guardado | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
/** La misma memoria del juego de siempre (`D-108`): lo que sonó allá, acá sale al final. */
export const memoria = abrirMemoria(guardado());

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, clase?: string, texto?: string): HTMLElementTagNameMap[K] {
  const n = document.createElement(tag);
  if (clase) n.className = clase;
  if (texto !== undefined) n.textContent = texto;
  return n;
}

/** La caja de escribir del juego: lista que se abre para arriba y un solo botón que cambia. */
export function armarBuscador(op: {
  idLista: string;
  /** Cuántas letras hacen falta para que aparezca la lista. */
  minimo: number;
  vacio: () => string;
  alArriesgar: (t: Tema) => void;
  alPasar: () => void;
  probado: (t: Tema) => boolean;
}) {
  const caja = el('div', 'buscador');
  const lista = el('ul', 'sugerencias');
  lista.id = op.idLista;
  lista.hidden = true;
  const fila = el('div', 'buscador-fila');
  const input = el('input', 'buscador-caja');
  input.type = 'text';
  input.autocomplete = 'off';
  input.autocapitalize = 'off';
  input.spellcheck = false;
  input.setAttribute('autocorrect', 'off');
  input.enterKeyHint = 'go';
  input.placeholder = PARTIDA.buscar;
  input.setAttribute('aria-label', PARTIDA.buscar);
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-expanded', 'false');
  input.setAttribute('aria-controls', op.idLista);
  const borrar = el('button', 'buscador-borrar', '✕︎');
  borrar.type = 'button';
  borrar.setAttribute('aria-label', PARTIDA.borrar);
  const boton = el('button', 'arriesgar');
  boton.type = 'button';
  fila.append(input, borrar);
  caja.append(lista, fila, boton);

  let elegido: Tema | null = null;
  let hay: Tema[] = [];
  let marcada = -1;
  const pintarBoton = (): void => {
    boton.textContent = elegido ? PARTIDA.arriesgar : op.vacio();
    boton.classList.toggle('arriesgar--listo', !!elegido);
    fila.classList.toggle('buscador-fila--elegida', !!elegido);
  };
  const cerrar = (): void => {
    lista.hidden = true;
    marcada = -1;
    input.setAttribute('aria-expanded', 'false');
  };
  const elegir = (t: Tema): void => {
    elegido = t;
    input.value = t.titulo;
    cerrar();
    pintarBoton();
  };
  const pintarLista = (): void => {
    lista.replaceChildren();
    const q = input.value.trim();
    if (q.length < op.minimo) return cerrar();
    const res = sugerir(TEMAS, q, MAX_SUGERENCIAS);
    hay = res.map((r) => r.tema as Tema);
    if (!res.length) lista.append(el('li', 'sugerencia sugerencia--vacia', PARTIDA.sinResultados));
    res.forEach((r, i) => {
      const t = r.tema as Tema;
      const li = el('li');
      const b = el('button', 'sugerencia');
      b.type = 'button';
      b.classList.toggle('sugerencia--marcada', i === marcada);
      const ya = op.probado(t);
      b.disabled = ya;
      b.classList.toggle('sugerencia--probada', ya);
      const titulo = el('span', 'sugerencia-titulo');
      if (r.medio) titulo.append(r.antes, el('mark', 'sugerencia-coincide', r.medio), r.despues);
      else titulo.textContent = t.titulo;
      b.append(titulo, el('span', 'sugerencia-disco', ya ? PARTIDA.yaProbado : t.discoTitulo));
      b.addEventListener('click', () => elegir(t));
      li.append(b);
      lista.append(li);
    });
    lista.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  };
  const jugar = (): void => {
    // Si escribió el título entero y no tocó la lista, vale igual.
    const escrito = normalizarDuro(input.value);
    const t = elegido ?? (escrito ? TEMAS.find((x) => normalizarDuro(x.titulo) === escrito) : undefined);
    if (t && !op.probado(t)) op.alArriesgar(t);
    else if (!elegido) op.alPasar();
  };
  input.addEventListener('input', () => {
    elegido = null;
    marcada = -1;
    pintarLista();
    pintarBoton();
  });
  input.addEventListener('keydown', (ev) => {
    const abierta = !lista.hidden && hay.length > 0;
    if (abierta && (ev.key === 'ArrowDown' || ev.key === 'ArrowUp')) {
      ev.preventDefault();
      const paso = ev.key === 'ArrowDown' ? 1 : -1;
      marcada = (marcada + paso + hay.length) % hay.length;
      pintarLista();
    } else if (ev.key === 'Escape') cerrar();
    else if (ev.key === 'Enter') {
      ev.preventDefault();
      if (elegido) jugar();
      else if (abierta) {
        const t = hay[Math.max(marcada, 0)]!;
        if (!op.probado(t)) elegir(t);
      }
    }
  });
  borrar.addEventListener('click', () => {
    limpiar();
    input.focus();
  });
  boton.addEventListener('click', jugar);
  const limpiar = (): void => {
    input.value = '';
    elegido = null;
    cerrar();
    pintarBoton();
  };
  pintarBoton();
  return { caja, input, boton, limpiar, pintarBoton };
}

/** La ficha del tema: la tapa en sus tintas, el título en la de su disco y el dato. */
export function fichaDe(t: Tema, acerto: boolean): HTMLElement {
  const f = el('div', `ficha-tema ${claseDisco(t.disco)}`);
  const estampa = armarEstampa(t, acerto);
  if (estampa) f.append(estampa);
  f.append(el('h2', 'revelacion-titulo', acerto ? t.titulo : `${REVELACION.eraEl} ${t.titulo}`));
  f.append(el('p', 'revelacion-ficha', REVELACION.fichaCorta(t.anio, t.pista)));
  if (t.letra) {
    const a = el('a', 'ficha-letra', REVELACION.verLetra);
    a.href = `/letras-y-acordes/${t.letra}/`;
    f.append(a);
  }
  return f;
}

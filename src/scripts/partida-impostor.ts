/**
 * La isla de "El impostor" (`D-120`).
 *
 * Una pantalla por vez, y cada función pinta la suya: pase → tapar → tarjeta, una vez por persona;
 * después la mesa, señalar y el final.
 *
 * ## Lo que cuida que nadie se delate
 *
 * - La tarjeta es la misma pieza para todos: igual tamaño, igual papel claro (que es casi toda la
 *   luz que rebota en la cara), un dibujo del mismo tamaño y tres renglones.
 * - Dura lo mismo para todos y no hay nada para tocar mientras está: se cierra sola.
 * - "Me olvidé" recorre el mismo camino, también para el impostor.
 * - La tarjeta no se anuncia por ninguna región viva: un lector de pantalla la diría en voz alta.
 *
 * Nada se escribe con `innerHTML`: los nombres los tipea la gente y entran por `textContent`.
 */
import { FINAL, MESA, PORTADA, REPARTO, SENALAR } from '../lib/impostor/copy.ts';
import {
  finalDe,
  LARGO_NOMBRE,
  MAXIMO,
  MINIMO,
  nombrar,
  puntosDe,
  sortear,
  TIEMPOS,
  MAZOS,
  type Carta,
  type Mazo,
  type Ronda,
} from '../lib/impostor/reglas.ts';
import { abrirMemoria, guardadoDelAparato, recientes, type Memoria } from '../lib/memoria.ts';

const CLAVE_MESA = 'arcade.impostor.mesa';
const ANTIFAZ = '/arte/muneco-antifaz.png';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const inicio = $('inicio');
const formulario = $<HTMLFormElement>('quienes');
const partida = $('partida');

const cartas = JSON.parse($('mazos').textContent!) as Record<Mazo, Carta[]>;
const guardado = guardadoDelAparato();
/** Cada mazo se acuerda de lo suyo: jugar con temas no gasta bichos. */
const memorias: Record<Mazo, Memoria> = {
  bichos: abrirMemoria('impostor', guardado),
  temas: abrirMemoria('impostor-temas', guardado),
  discos: abrirMemoria('impostor-discos', guardado),
};

/** Lo que quedó escrito en cada renglón de la portada; vacío es "Jugador N". */
let escritos: string[] = Array(4).fill('');
let mazo: Mazo = 'bichos';
let nombres: string[] = [];
let puntos: number[] = [];
let ronda: Ronda;

/* ---- Piezas ---- */

function el<K extends keyof HTMLElementTagNameMap>(
  etiqueta: K,
  clase = '',
  ...adentro: Array<Node | string>
): HTMLElementTagNameMap[K] {
  const nodo = document.createElement(etiqueta);
  if (clase) nodo.className = clase;
  nodo.append(...adentro);
  return nodo;
}

function boton(texto: string, clase: string, alTocar: () => void): HTMLButtonElement {
  const b = el('button', clase, texto);
  b.type = 'button';
  b.addEventListener('click', alTocar);
  return b;
}

/** El título de cada pantalla recibe el foco: quien va con lector o teclado sabe dónde está. */
function titulo(texto: string, clase = ''): HTMLHeadingElement {
  const h = el('h2', `impostor-titulo ${clase}`.trim(), texto);
  h.tabIndex = -1;
  return h;
}

/* ---- Los relojes: uno solo prendido por vez, y se apaga al cambiar de pantalla ---- */

let reloj: ReturnType<typeof setInterval> | undefined;
/** Qué hacer si el teléfono se apaga o cambian de aplicación en medio de una pantalla. */
let siSeEsconde: (() => void) | null = null;

function pintar(...piezas: Node[]): void {
  clearInterval(reloj);
  siSeEsconde = null;
  partida.replaceChildren(...piezas);
  window.scrollTo(0, 0);
  partida.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
}

function contar(desde: number, cada: (n: number) => void, alFinal: () => void): void {
  clearInterval(reloj);
  let n = desde;
  cada(n);
  reloj = setInterval(() => {
    n -= 1;
    if (n > 0) return cada(n);
    clearInterval(reloj);
    alFinal();
  }, 1000);
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) siSeEsconde?.();
  else if (!partida.hidden) void despierta();
});

/** Que la pantalla no se apague en el medio de la mesa. Donde no se puede, se juega igual. */
async function despierta(): Promise<void> {
  try {
    await navigator.wakeLock?.request('screen');
  } catch {
    // Sin batería o sin permiso: no es para frenar nada.
  }
}

/* ---- La portada ---- */

function armarPortada(): void {
  const lista = el('ul', 'impostor-lista');
  escritos.forEach((valor, i) => {
    const campo = el('input', 'impostor-campo');
    campo.type = 'text';
    campo.value = valor;
    campo.maxLength = LARGO_NOMBRE;
    campo.placeholder = PORTADA.jugador(i + 1);
    campo.autocomplete = 'off';
    campo.setAttribute('aria-label', PORTADA.nombreDe(i + 1));
    campo.addEventListener('input', () => (escritos[i] = campo.value));
    const fila = el('li', 'impostor-fila', campo);
    if (escritos.length > MINIMO) {
      const sacar = boton('✕︎', 'impostor-sacar', () => {
        escritos.splice(i, 1);
        armarPortada();
      });
      sacar.setAttribute('aria-label', PORTADA.sacar(valor.trim() || PORTADA.jugador(i + 1)));
      fila.append(sacar);
    }
    lista.append(fila);
  });

  const elegir = el('fieldset', 'impostor-mazos', el('legend', 'impostor-rotulo', PORTADA.mazo));
  for (const m of MAZOS) {
    const radio = el('input');
    radio.type = 'radio';
    radio.name = 'mazo';
    radio.value = m;
    radio.checked = m === mazo;
    radio.addEventListener('change', () => (mazo = m));
    elegir.append(el('label', 'impostor-mazo', radio, PORTADA.mazos[m]));
  }

  const piezas: Node[] = [elegir, el('h2', 'impostor-rotulo', PORTADA.quienes), lista];
  const pie = el('div', 'impostor-pie');
  if (escritos.length < MAXIMO) {
    pie.append(
      boton(PORTADA.sumar, 'secundario', () => {
        escritos.push('');
        armarPortada();
        formulario.querySelector<HTMLInputElement>('li:last-child input')?.focus();
      }),
    );
  }
  const repartir = el('button', 'primario', PORTADA.boton);
  repartir.type = 'submit';
  pie.append(repartir);
  formulario.replaceChildren(...piezas, pie);
}

formulario.addEventListener('submit', (e) => {
  e.preventDefault();
  const nuevos = nombrar(escritos, PORTADA.jugador);
  if (nuevos.join('|') !== nombres.join('|')) puntos = nuevos.map(() => 0);
  nombres = nuevos;
  guardarMesa();
  inicio.hidden = true;
  partida.hidden = false;
  void despierta();
  nuevaRonda();
});

function guardarMesa(): void {
  try {
    guardado?.setItem(CLAVE_MESA, JSON.stringify({ mazo, escritos, nombres, puntos }));
  } catch {
    // Sin dónde guardar, dura lo que dure la página.
  }
}

function recordarMesa(): void {
  try {
    const m = JSON.parse(guardado?.getItem(CLAVE_MESA) ?? 'null');
    if (MAZOS.includes(m?.mazo)) mazo = m.mazo;
    const textos = (x: unknown): x is string[] => Array.isArray(x) && x.every((s) => typeof s === 'string');
    if (!textos(m?.escritos) || m.escritos.length < MINIMO || m.escritos.length > MAXIMO) return;
    escritos = m.escritos;
    if (textos(m.nombres) && Array.isArray(m.puntos) && m.puntos.length === m.nombres.length && m.puntos.every(Number.isFinite)) {
      nombres = m.nombres;
      puntos = m.puntos;
    }
  } catch {
    // Algo roto guardado: se arranca de cero.
  }
}

/* ---- El reparto ---- */

function nuevaRonda(): void {
  ronda = sortear(cartas[mazo], nombres.length, recientes(cartas[mazo], memorias[mazo].vistos(), (c) => c.id));
  memorias[mazo].anotar(ronda.secreto.id);
  // Los nueve y el antifaz se bajan ya: una tarjeta que aparece tarde también delata.
  for (const src of [...ronda.mesa.map((b) => b.src), ANTIFAZ]) new Image().src = src;
  const repartirA = (i: number): void => (i < nombres.length ? pase(i, () => repartirA(i + 1)) : mesa());
  repartirA(0);
}

/** "Pasale el teléfono a Ana": el botón espera a que el teléfono cambie de mano. */
function pase(i: number, despues: () => void): void {
  const nombre = nombres[i]!;
  const soy = boton('', 'primario', () => tapar(i, despues));
  pintar(
    el(
      'div',
      'impostor-centro',
      el('p', 'impostor-tenue', REPARTO.pase),
      titulo(nombre, 'impostor-titulo--grande'),
      el('p', 'impostor-tenue', REPARTO.cara),
    ),
    soy,
  );
  soy.disabled = true;
  contar(
    TIEMPOS.pase,
    (n) => (soy.textContent = REPARTO.espera(n)),
    () => {
      soy.disabled = false;
      soy.textContent = REPARTO.soy(nombre);
    },
  );
}

function tapar(i: number, despues: () => void): void {
  const numero = el('p', 'impostor-numero');
  pintar(el('div', 'impostor-centro', titulo(REPARTO.tapa), numero));
  siSeEsconde = () => pase(i, despues);
  contar(TIEMPOS.tapar, (n) => (numero.textContent = String(n)), () => tarjeta(i, despues));
}

function tarjeta(i: number, despues: () => void): void {
  const esImpostor = i === ronda.impostor;
  const dibujo = el('img', 'impostor-dibujo');
  dibujo.src = esImpostor ? ANTIFAZ : ronda.secreto.src;
  dibujo.alt = '';
  const cierra = el('p', 'impostor-cierra');
  pintar(
    el(
      'div',
      'impostor-centro',
      el(
        'div',
        'impostor-tarjeta',
        el('p', 'impostor-sello', REPARTO.sello),
        el('div', 'impostor-marco', dibujo),
        el('h2', 'impostor-nombre', esImpostor ? REPARTO.impostor : ronda.secreto.nombre),
        el('p', 'impostor-pista', esImpostor ? REPARTO.disimula : REPARTO.recorda),
      ),
      cierra,
    ),
  );
  // Si el teléfono se apaga con la tarjeta abierta, no la encuentra el próximo que lo prenda.
  siSeEsconde = () => pase(i, despues);
  contar(TIEMPOS.ver, (n) => (cierra.textContent = REPARTO.cierra(n)), despues);
}

/* ---- La mesa ---- */

function losNueve(alElegir?: (c: Carta) => void): HTMLUListElement {
  const lista = el('ul', 'impostor-mesa');
  lista.setAttribute('aria-label', MESA.nueve);
  for (const b of ronda.mesa) {
    const img = el('img', 'impostor-ficha-dibujo');
    img.src = b.src;
    img.alt = '';
    const piezas = [img, el('span', 'impostor-ficha-nombre', b.nombre)];
    const ficha = alElegir ? boton('', 'impostor-ficha', () => alElegir(b)) : el('div', 'impostor-ficha');
    ficha.append(...piezas);
    lista.append(el('li', '', ficha));
  }
  return lista;
}

function laRonda(alElegir: (i: number) => void): HTMLDivElement {
  return el('div', 'impostor-gente', ...nombres.map((n, i) => boton(n, 'opcion', () => alElegir(i))));
}

function mesa(): void {
  pintar(
    titulo(MESA.arranca(nombres[ronda.arranca]!)),
    el('p', 'impostor-tenue', MESA.como[mazo]),
    losNueve(),
    boton(MESA.senalen, 'primario', senalar),
    boton(MESA.olvido, 'secundario', olvido),
  );
}

function olvido(): void {
  pintar(
    titulo(MESA.quien),
    el('p', 'impostor-tenue', MESA.nadieSabe),
    laRonda((i) => pase(i, mesa)),
    boton(MESA.volver, 'secundario', mesa),
  );
}

/* ---- Señalar y el final ---- */

function senalar(): void {
  const numero = el('p', 'impostor-numero');
  pintar(el('div', 'impostor-centro', titulo(SENALAR.cuenta), numero));
  contar(TIEMPOS.senalar, (n) => (numero.textContent = String(n)), () =>
    pintar(
      titulo(SENALAR.ya),
      el('p', 'impostor-tenue', SENALAR.dedos),
      laRonda((i) => (i === ronda.impostor ? ultima() : cerrar(i))),
      boton(SENALAR.empate, 'secundario', mesa),
    ),
  );
}

/** Lo cazaron, y le queda una: elegir la carta de la mesa. */
function ultima(): void {
  pintar(
    titulo(FINAL.era(nombres[ronda.impostor]!)),
    el('p', 'impostor-tenue', FINAL.ultima[mazo]),
    losNueve((b) => cerrar(ronda.impostor, b.id)),
  );
}

function cerrar(senalado: number, dijo?: string): void {
  const final = finalDe(ronda, senalado, dijo);
  const suma = puntosDe(final, ronda.impostor, nombres.length);
  puntos = puntos.map((p, i) => p + suma[i]!);
  guardarMesa();

  const dibujo = el('img', 'impostor-dibujo');
  dibujo.src = ronda.secreto.src;
  dibujo.alt = '';
  const tabla = el('ol', 'impostor-tabla');
  nombres
    .map((nombre, i) => ({ nombre, total: puntos[i]!, mas: suma[i]! }))
    .sort((a, b) => b.total - a.total)
    .forEach(({ nombre, total, mas }) => {
      const fila = el('li', '', el('span', 'impostor-tabla-nombre', nombre));
      if (mas) fila.append(el('span', 'impostor-suma', FINAL.suma(mas)));
      fila.append(el('span', 'impostor-total', FINAL.puntos(total)));
      tabla.append(fila);
    });

  pintar(
    titulo(FINAL[final]),
    el('p', 'impostor-tenue', FINAL.impostor(nombres[ronda.impostor]!)),
    el(
      'div',
      'impostor-tarjeta',
      el('p', 'impostor-sello', FINAL.carta[mazo]),
      el('div', 'impostor-marco', dibujo),
      el('p', 'impostor-nombre', ronda.secreto.nombre),
    ),
    el('h3', 'impostor-rotulo', FINAL.tabla),
    tabla,
    boton(FINAL.otra, 'primario', nuevaRonda),
    boton(FINAL.cambiar, 'secundario', () => {
      pintar();
      partida.hidden = true;
      inicio.hidden = false;
      armarPortada();
    }),
  );
}

recordarMesa();
armarPortada();

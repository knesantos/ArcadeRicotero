/**
 * La isla de "adivinar la tapa" (`US-04`).
 *
 * Calca la mecánica de `partida.ts` —tres pantallas, cuatro opciones, feedback con
 * símbolo además de color— y cambia lo único que cambia: la pregunta es una imagen.
 *
 * **Regla que atraviesa el archivo, igual que en el quiz: nada se escribe con
 * `innerHTML`.** Todo se arma con `createElement` y `textContent`.
 *
 * **El crédito se pinta junto a la imagen, siempre** (`D-21`). No es un adorno legal
 * puesto al final: es la condición con la que la tapa real puede estar en pantalla.
 */

import { armarRonda, contarAciertos } from '../lib/quiz/ronda.ts';
import type { Item } from '../lib/tapa/banco.ts';
import { PANTALLA_0, PARTIDA, RESULTADO, MODOS_COPY } from '../lib/tapa/copy.ts';
import { armarLink, leerDesafio } from '../lib/desafio.ts';
import { botonCompartir } from './compartir.ts';
import { estampaDe, slugDeRecorte, type Estampa } from '../lib/tapa/pasadas.ts';
import { esModo, FUERZA_REMOLINO, TINTAS_BARRA, type Cinta, type Modo } from '../lib/tapa/modos.ts';
import { retorcer } from '../lib/tapa/remolino.ts';
import { tintasDe } from '../lib/tapa/colores.ts';

const LARGO_RONDA = 6; // US-04: banco chico, ronda mas corta que la del quiz

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const portada = $('portada');
const zonaPartida = $('partida');
const zonaResultado = $('resultado');

const banco: Item[] = JSON.parse($('banco').textContent ?? '[]');
/** Dónde va la cinta que tapa el título de cada tapa entera (`src/data/tapa-cintas.json`). */
const cintas: Record<string, Cinta[]> = JSON.parse($('cintas').textContent ?? '{}');

/** Cómo se mira la tapa en esta partida (`modos.ts`). Lo elige la portada. */
let modo: Modo = 'detalle';
/** Imprenta: cuántas tintas lleva impresas la tapa en pantalla. */
let tintasImpresas = 0;
/** Se cambia en cada pregunta: un dibujo que llega tarde no pinta sobre la siguiente. */
let turno = 0;

let ronda: readonly Item[] = [];
let indice = 0;
let elegidas: (string | null)[] = [];

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  clase?: string,
  texto?: string,
): HTMLElementTagNameMap[K] {
  const n = document.createElement(tag);
  if (clase) n.className = clase;
  if (texto !== undefined) n.textContent = texto;
  return n;
}

function mostrar(seccion: HTMLElement): void {
  for (const s of [portada, zonaPartida, zonaResultado]) s.hidden = s !== seccion;
}


/*
 * Si alguien llegó por un desafío, la bajada de la portada lo dice (`ADR-02`). El juego
 * va obligatorio (`FIND-28`): sin él, un enlace de otro juego pintaría acá un puntaje que
 * no es de este. `textContent` y jamás `innerHTML`: el nombre viene de la URL.
 */
const JUEGO = 'tapa';
{
  const desafio = leerDesafio(location.search, JUEGO);
  const bajada = document.getElementById('subtitulo');
  if (desafio && desafio.forma !== 'identidad' && bajada) {
    bajada.textContent = PANTALLA_0.desafio(desafio.puntaje, desafio.total, desafio.nombre);
  }
}
for (const b of portada.querySelectorAll<HTMLButtonElement>('.modo')) {
  b.addEventListener('click', () => {
    const m = b.dataset['modo'] ?? '';
    if (esModo(m)) modo = m;
    comenzar();
  });
}

function comenzar(): void {
  const largo = Math.min(LARGO_RONDA, banco.length);
  ronda = armarRonda(banco, largo);
  indice = 0;
  elegidas = [];
  mostrar(zonaPartida);
  pintarPregunta();
}

function pintarPregunta(): void {
  const item = ronda[indice]!;
  zonaPartida.replaceChildren();

  const cab = el('div', 'cabecera');
  cab.append(el('p', 'micro', PARTIDA.progreso(indice + 1, ronda.length)));
  zonaPartida.append(cab);

  // La imagen es la pregunta. El alt NO nombra el disco: nombrarlo seria regalar la
  // respuesta a quien usa lector de pantalla y a quien mire el HTML.
  turno += 1;
  const figura = el('figure', `figura-tapa-juego figura-tapa-juego--${modo}`);
  const slug = slugDeRecorte(item.imagen.ruta);
  const e = slug ? estampaDe(slug) : null;
  // Sin estampa no hay tapa entera de donde sacar los otros modos: se cae al recorte, que
  // siempre existe.
  const pieza = e && modo !== 'detalle' ? piezaDelModo(modo, e, item) : recorte(item);
  figura.append(pieza);
  figura.append(el('figcaption', 'credito-tapa', PARTIDA.credito(item.imagen.credito.autor)));
  zonaPartida.append(figura);

  if (modo === 'imprenta' && e) {
    const otra = el('button', 'secundario otra-tinta', PARTIDA.otraTinta);
    otra.type = 'button';
    otra.addEventListener('click', () => pedirTinta(e, otra));
    zonaPartida.append(otra);
  }

  zonaPartida.append(el('h2', 'enunciado', MODOS_COPY[modo].pregunta));

  const lista = el('ul', 'opciones');
  for (const op of item.opciones) {
    const li = el('li');
    const b = el('button', 'opcion', op.texto);
    b.type = 'button';
    b.addEventListener('click', () => responder(op.texto), { once: true });
    li.append(b);
    lista.append(li);
  }
  zonaPartida.append(lista);
}

function responder(texto: string): void {
  const item = ronda[indice]!;
  elegidas[indice] = texto;
  const correcta = item.opciones.find((o) => o.correcta)!;
  const acerto = texto === correcta.texto;

  // Se marcan todas y se apagan: la ronda no admite cambiar de opinion.
  for (const b of zonaPartida.querySelectorAll<HTMLButtonElement>('.opcion')) {
    b.disabled = true;
    if (b.textContent === correcta.texto) b.classList.add('es-correcta');
    if (b.textContent === texto && !acerto) b.classList.add('es-elegida');
  }

  // El zoom se abre (`UX-22` §11, `T-206`): la pieza que `UX-13` §4 dejo escrita como
  // pendiente. Va antes del panel porque el panel se agrega despues de la figura y el
  // orden de la pantalla no cambia: imagen, enunciado, opciones, feedback.
  const seImprimio =
    modo === 'imprenta' ? terminarImprenta(item, correcta.texto, acerto) : abrirElRecorte(item, correcta.texto, acerto);

  const panel = el('div', `feedback ${acerto ? 'ok' : 'no'}`);
  // Al fallar, la tapa llega en una sola tinta, y la linea lo dice con las mismas
  // palabras que "Adivina el tema" (`CNT-14` §3). Si el disco no tiene estampa, no hay
  // tinta de la que hablar y la frase queda como estaba.
  const linea = acerto
    ? PARTIDA.ok
    : `${PARTIDA.no} ${PARTIDA.eraLa} ${correcta.texto}${seImprimio ? `, ${PARTIDA.enClave}` : '.'}`;
  panel.append(el('p', 'micro', linea));

  // La edicion se cuenta recien acá: antes de responder es una pista de mas.
  panel.append(el('p', 'edicion-tapa', PARTIDA.edicion(item.imagen.edicion)));

  if (item.explicacion) panel.append(el('p', 'explicacion', item.explicacion));

  if (item.rotulo) {
    const insignia = el(
      'p',
      `sello sello--${item.rotulo.tipo}`,
      `${item.rotulo.tipo === 'leyenda' ? '◆' : '❝'} ${item.rotulo.texto}`,
    );
    panel.append(insignia);
  }

  const seguir = el('button', 'primario', PARTIDA.seguir);
  seguir.type = 'button';
  seguir.addEventListener('click', avanzar, { once: true });
  panel.append(seguir);

  zonaPartida.append(panel);
  /*
   * A donde mira la pantalla al revelar (`UX-22` §1.4 v4, que resolvio `FIND-51`).
   *
   * El foco va al boton de seguir, como siempre, pero SIN que el navegador se lleve la
   * pantalla hasta el (`preventScroll`): enfocar el boton dejaba la tapa recien impresa
   * afuera de la vista, que es el problema que este ciclo existe para resolver. Sin
   * `smooth`: un desplazamiento animado seria movimiento que el corte de movimiento
   * reducido no apaga.
   *
   * **El blanco es el panel, alineado al PIE** (`block: 'end'`), no la figura alineada
   * arriba. Apuntar a la figura era lo que rompia esta pantalla: entre la tapa y el boton
   * hay enunciado, cuatro opciones, explicacion y sello, y en el item mas cargado el
   * boton terminaba 457 px abajo del pliegue —mas de media pantalla, el techo que
   * `UX-22` §1.4 no queria cruzar—. Con el pie del panel alineado al pie del viewport, el
   * boton **nunca queda afuera, por construccion**, sin importar cuanto contenido haya
   * antes; lo que varia es cuanto del premio se ve arriba. Entre ver el premio y que el
   * boton este, gana el boton.
   *
   * Si no hubo estampa que imprimir, no hay premio que mirar y el boton se lleva la vista
   * como en cualquier otra revelacion de texto del sitio.
   */
  if (seImprimio) {
    seguir.focus({ preventScroll: true });
    panel.scrollIntoView({ block: 'end' });
  } else {
    seguir.focus();
  }
}


/**
 * El zoom se abre (`UX-22` §11, `T-206`).
 *
 * Se jugo mirando un recorte de la tapa —uno de los diez encuadres de `UX-13` §3— y al
 * responder deja de haber zoom: la tapa entera se imprime a su tamano de ficha real, por
 * las mismas pasadas del reveal de "Adivina el tema" (clara, media, clave, el fijado de
 * la foto). No es un mecanismo nuevo: es el del `§2`, con las mismas clases, los mismos
 * tokens y el mismo techo de tiempo. Al fallar, la clave sola: la tapa de un item que no
 * se acerto no se completa nunca.
 *
 * **La asimetria del recorte, dicha en voz alta.** Al acertar, el recorte con el que se
 * jugo queda de capa de abajo: las tintas llegan encima y la foto lo tapa entero al
 * fijarse, asi que se ve literalmente como el pedazo que mirabas se abre al resto. Al
 * fallar no queda: la clave sola sobre un recorte ampliado del mismo dibujo serian dos
 * versiones desalineadas de la misma tapa, que no es registro imperfecto sino ruido. Sin
 * la tapa completa no hay nada que abrir, y lo que queda es lo mismo que en el otro
 * juego: una tinta sobre el papel.
 *
 * La `<figure>` y su `figcaption.credito-tapa` no se tocan (`D-21`, condicion 1): el
 * credito ya estaba pegado a la imagen y sigue estando pegado a la que la reemplaza.
 *
 * Devuelve si de verdad se imprimio algo: un disco fuera de los diez no tiene estampa y
 * la pantalla queda como era, sin hueco (`ADR-05.5`).
 */
function abrirElRecorte(item: Item, disco: string, acerto: boolean): boolean {
  const figura = zonaPartida.querySelector<HTMLElement>('.figura-tapa-juego');
  const barra = figura?.querySelector<HTMLElement>('.barra-colores');
  const recorte = figura?.querySelector<HTMLImageElement | HTMLCanvasElement>('.tapa-juego');
  const slug = slugDeRecorte(item.imagen.ruta);
  const e = slug ? estampaDe(slug) : null;
  if (!figura || (!recorte && !barra) || !e) return false;

  figura.classList.add('figura-tapa-juego--abierta');

  const papel = el('span', 'estampa-papel estampa-papel--abre');
  if (barra) {
    // La barra se queda: la tapa se imprime arriba y se ve de donde salio cada franja.
    barra.before(papel);
  } else if (recorte) {
    // El papel se mete en el lugar del recorte y se lo lleva adentro: asi la caja de la
    // figura no salta de tamano al reemplazar una imagen por otra.
    recorte.replaceWith(papel);
    if (acerto) {
      papel.append(recorte);
      // Deja de ser lo que se lee: arriba llega la tapa entera, que es la que habla.
      if (recorte instanceof HTMLImageElement) recorte.alt = '';
      else {
        recorte.removeAttribute('aria-label');
        recorte.setAttribute('aria-hidden', 'true');
      }
    }
  }

  const capas: Array<[nombre: string, ruta: string]> = acerto
    ? [['clara', e.pasadas[0]], ['media', e.pasadas[1]], ['clave', e.pasadas[2]]]
    : [['clave', e.pasadas[2]]];
  for (const [nombre, ruta] of capas) {
    const tinta = el('img', `pasada pasada--${nombre}`);
    tinta.src = ruta;
    tinta.decoding = 'async';
    tinta.alt = acerto ? '' : PARTIDA.altTapaClave(disco);
    papel.append(tinta);
  }

  if (acerto) {
    const foto = el('img', 'estampa-foto');
    foto.src = e.ficha;
    foto.decoding = 'async';
    foto.alt = PARTIDA.altTapaEntera(disco);
    papel.append(foto);
  }

  return true;
}

/** El recorte de `UX-13`: el modo detalle, y el repuesto de cualquier modo sin estampa. */
function recorte(item: Item): HTMLImageElement {
  const img = el('img', 'tapa-juego');
  img.src = item.imagen.ruta;
  img.alt = PARTIDA.altImagen;
  img.loading = 'eager';
  return img;
}

function piezaDelModo(m: Exclude<Modo, 'detalle'>, e: Estampa, item: Item): HTMLElement {
  if (m === 'imprenta') return papelDeImprenta(e);
  if (m === 'remolino') return remolino(e, item);
  return barraDeColores(e, item);
}

/**
 * Imprenta: la tapa entera sobre el papel, con la cinta sobre el título, y la primera
 * tinta —la clara— pasando sola. Las otras dos las pide quien juega.
 */
function papelDeImprenta(e: Estampa): HTMLElement {
  const papel = el('span', 'estampa-papel estampa-papel--abre');
  papel.setAttribute('role', 'img');
  papel.setAttribute('aria-label', PARTIDA.altImagen);
  tintasImpresas = 0;
  imprimirTinta(papel, e);
  for (const [x, y, w, h] of cintas[e.slug] ?? []) {
    const cinta = el('span', 'cinta-titulo');
    cinta.setAttribute('aria-hidden', 'true');
    cinta.style.left = `${x * 100}%`;
    cinta.style.top = `${y * 100}%`;
    cinta.style.width = `${w * 100}%`;
    cinta.style.height = `${h * 100}%`;
    papel.append(cinta);
  }
  return papel;
}

/** Suma la tinta que sigue (clara, media, clave), debajo de las cintas. */
function imprimirTinta(papel: HTMLElement, e: Estampa, ya = false): void {
  const nombres = ['clara', 'media', 'clave'] as const;
  if (tintasImpresas >= nombres.length) return;
  const nombre = nombres[tintasImpresas]!;
  const tinta = el('img', `pasada pasada--${nombre}${ya || tintasImpresas > 0 ? ' pasada--ya' : ''}`);
  tinta.src = e.pasadas[tintasImpresas]!;
  tinta.decoding = 'async';
  tinta.alt = '';
  const primeraCinta = papel.querySelector('.cinta-titulo');
  if (primeraCinta) primeraCinta.before(tinta);
  else papel.append(tinta);
  tintasImpresas += 1;
}

function pedirTinta(e: Estampa, boton: HTMLButtonElement): void {
  const papel = zonaPartida.querySelector<HTMLElement>('.figura-tapa-juego .estampa-papel');
  if (!papel) return;
  imprimirTinta(papel, e);
  if (tintasImpresas >= 3) {
    boton.disabled = true;
    boton.textContent = PARTIDA.sinTinta;
  }
}

/**
 * Imprenta, al responder. Al acertar entran las tintas que faltaban y se fija la foto; al
 * fallar, la clave si no estaba, y nada más, como en el resto del juego. La cinta se
 * despega en los dos casos: la respuesta ya se dio.
 */
function terminarImprenta(item: Item, disco: string, acerto: boolean): boolean {
  const papel = zonaPartida.querySelector<HTMLElement>('.figura-tapa-juego .estampa-papel');
  const slug = slugDeRecorte(item.imagen.ruta);
  const e = slug ? estampaDe(slug) : null;
  if (!papel || !e) return abrirElRecorte(item, disco, acerto);
  zonaPartida.querySelector<HTMLButtonElement>('.otra-tinta')?.remove();
  for (const c of papel.querySelectorAll('.cinta-titulo')) c.remove();
  papel.setAttribute('aria-label', acerto ? PARTIDA.altTapaEntera(disco) : PARTIDA.altTapaClave(disco));
  if (acerto) {
    while (tintasImpresas < 3) imprimirTinta(papel, e, true);
  } else if (tintasImpresas < 3) {
    // Al fallar no se completa la tapa: se salta directo a la clave.
    tintasImpresas = 2;
    imprimirTinta(papel, e, true);
  }
  if (acerto) {
    const foto = el('img', 'estampa-foto estampa-foto--ya');
    foto.src = e.ficha;
    foto.decoding = 'async';
    foto.alt = '';
    papel.append(foto);
  }
  return true;
}

/** Carga la ficha entera de una tapa y la devuelve dibujada en un canvas de su tamaño. */
async function fichaEnCanvas(e: Estampa): Promise<CanvasRenderingContext2D | null> {
  const img = new Image();
  img.src = e.ficha;
  await img.decode();
  const lienzo = document.createElement('canvas');
  lienzo.width = img.naturalWidth;
  lienzo.height = img.naturalHeight;
  const ctx = lienzo.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0);
  return ctx;
}

/**
 * Remolino: la tapa entera, con cinta sobre el título, retorcida alrededor del centro. La
 * cinta se retuerce con el dibujo, así que el título no vuelve a aparecer por el borde.
 */
function remolino(e: Estampa, item: Item): HTMLElement {
  const lienzo = el('canvas', 'tapa-juego');
  lienzo.width = 320;
  lienzo.height = 320;
  lienzo.setAttribute('role', 'img');
  lienzo.setAttribute('aria-label', PARTIDA.altRemolino);
  const mio = turno;
  void fichaEnCanvas(e).then((ctx) => {
    if (!ctx || mio !== turno) return;
    const { width: w, height: h } = ctx.canvas;
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--papel').trim();
    for (const [x, y, cw, ch] of cintas[e.slug] ?? []) ctx.fillRect(x * w, y * h, cw * w, ch * h);
    const datos = ctx.getImageData(0, 0, w, h);
    datos.data.set(retorcer(datos.data, w, h, FUERZA_REMOLINO[item.dificultad]));
    lienzo.width = w;
    lienzo.height = h;
    lienzo.getContext('2d')?.putImageData(datos, 0, 0);
  });
  return lienzo;
}

/** Colores: ni un trazo, solo las tintas de la tapa y cuánto ocupa cada una. */
function barraDeColores(e: Estampa, item: Item): HTMLElement {
  const barra = el('div', 'barra-colores');
  barra.setAttribute('role', 'img');
  barra.setAttribute('aria-label', PARTIDA.altColores);
  const mio = turno;
  void fichaEnCanvas(e).then((ctx) => {
    if (!ctx || mio !== turno) return;
    // Se mide a 64 px: alcanza para las proporciones y es instantáneo en cualquier teléfono.
    const chico = document.createElement('canvas');
    chico.width = 64;
    chico.height = 64;
    const c2 = chico.getContext('2d', { willReadFrequently: true });
    if (!c2) return;
    c2.drawImage(ctx.canvas, 0, 0, 64, 64);
    const tintas = tintasDe(c2.getImageData(0, 0, 64, 64).data, TINTAS_BARRA[item.dificultad]);
    for (const t of tintas) {
      const franja = el('span', 'barra-colores-tinta');
      franja.style.flexGrow = String(t.parte);
      franja.style.backgroundColor = `rgb(${t.r} ${t.g} ${t.b})`;
      barra.append(franja);
    }
  });
  return barra;
}

function avanzar(): void {
  indice += 1;

  if (indice >= ronda.length) {
    pintarResultado();
    return;
  }
  pintarPregunta();
}

function pintarResultado(): void {
  const aciertos = contarAciertos(ronda, elegidas);
  zonaResultado.replaceChildren();
  zonaResultado.append(el('h2', undefined, RESULTADO.titulo));
  zonaResultado.append(el('p', 'puntaje', RESULTADO.puntaje(aciertos, ronda.length)));
  zonaResultado.append(el('p', 'modo-jugado', RESULTADO.modo(MODOS_COPY[modo].nombre)));

  // Compartir (2026-10-01): el resultado viaja como desafío, forma `marcador` (`ADR-02`).
  // Es el primario de la pantalla, como en los otros juegos que comparten; "Otra vuelta"
  // pasa a secundario para que no haya dos botones gritando lo mismo.
  const total = ronda.length;
  const { boton: compartir, salida } = botonCompartir(RESULTADO, () => ({
    texto: RESULTADO.paraCompartir(aciertos, total, MODOS_COPY[modo].nombre),
    url: armarLink(location.origin + location.pathname, { forma: 'marcador', juego: JUEGO, puntaje: aciertos, total }),
  }));
  zonaResultado.append(compartir, salida);

  const denuevo = el('button', 'secundario', RESULTADO.denuevo);
  denuevo.type = 'button';
  denuevo.addEventListener('click', comenzar);
  zonaResultado.append(denuevo);

  const otroModo = el('button', 'secundario', RESULTADO.otroModo);
  otroModo.type = 'button';
  otroModo.addEventListener('click', () => mostrar(portada));
  zonaResultado.append(otroModo);

  const volver = el('a', 'accion-abajo', RESULTADO.volver);
  volver.href = '/';
  zonaResultado.append(volver);

  mostrar(zonaResultado);
}

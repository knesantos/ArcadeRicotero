/**
 * La isla de "Sacalo por la letra" (`US-07`). `T-141`.
 *
 * Implementa `BR-20` (la escalera de versos), `UX-08` (las tres franjas y los chips) y
 * `CTR-09` (el banco). Toda la lógica de reglas vive en `lib/por-la-letra/`; este archivo
 * es el pegamento con el DOM.
 *
 * **Reusa entero el buscador del hermano de audio** (`lib/tema/buscador.ts`): mismo
 * catálogo de 105 títulos, misma tolerancia a tildes y a títulos por la mitad, mismo
 * rescate por letras salteadas. `D-24` eligió ese mecanismo y no hay razón para tener dos.
 *
 * **Nada se escribe con `innerHTML`.** Igual que en las otras islas: el resaltado del
 * buscador se arma con nodos de texto.
 */

import {
  ESCALERA_VERSOS,
  INTENTOS_VERSOS,
  pasoDeVersos,
  puntosDeVersos,
  puntajeMaximoVersos,
  extraDeVersos,
} from '../lib/por-la-letra/escalera.ts';
import { sugerir, acierta, MAX_SUGERENCIAS, type TemaBuscable, type Resultado } from '../lib/tema/buscador.ts';
import { PANTALLA_0, PARTIDA, RESULTADO, TRAMOS, TARJETA } from '../lib/por-la-letra/copy.ts';
import { botonCorreccion } from './correccion.ts';
import { claseDisco } from '../lib/tema/paleta.ts';
import { tramo } from '../lib/quiz/tramo.ts';
import { armarLink, leerDesafio } from '../lib/desafio.ts';
import { armarRonda, elegirTramo, llaveDeTramo } from '../lib/por-la-letra/ronda.ts';
import { abrirMemoria, guardadoDelAparato, recientes } from '../lib/memoria.ts';
import { nombreArchivo } from '../lib/tarjeta/plan.ts';
import { dibujarTarjeta } from './tarjeta.ts';
import { despertarSalida } from '../lib/audio/contexto.ts';
import { sonarEfecto } from '../lib/audio/efectos.ts';
import { golpear, estampar, pegar, volar, contar, duracionDe, armarInterruptorDeRuidos } from './jugo.ts';
import {
  armarEstampa,
  armarEstampita,
  acreditarTapas,
  armarCasillas,
  pintarCasillas,
  vibrarAcierto,
  modoTeclado,
  type Gastado,
} from './sacar-temas.ts';

/**
 * El nombre con el que este juego firma sus desafios (`ADR-02`).
 *
 * Es obligatorio pasarselo a `leerDesafio` por `FIND-28`: sin el, un enlace de otro juego
 * pintaria su puntaje en esta pantalla. Cumple `/^[a-z-]{1,20}$/`, que es lo que valida.
 */
const JUEGO = 'por-la-letra';

/** Un ítem del banco, tal como lo escribe `generar-por-la-letra.mjs` (`CTR-09.2`). */
interface ItemDelBanco {
  readonly slug: string;
  readonly titulo: string;
  /** De uno a tres tramos de la letra: se sortea cuál sale (`D-114`). */
  readonly tramos: readonly { readonly desde: number; readonly versos: readonly string[] }[];
  readonly dificultad: string;
  readonly fuente: { readonly sitio: string; readonly url: string };
}

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const portada = $('portada');
const zonaPartida = $('partida');
const zonaResultado = $('resultado');

/** Un tema del catalogo. Extiende el del buscador con el anio, que la ficha necesita. */
interface TemaDelCatalogo extends TemaBuscable {
  readonly anio: number;
}

const banco: ItemDelBanco[] = JSON.parse($('banco').textContent ?? '[]');
const buscables: TemaDelCatalogo[] = JSON.parse($('catalogo').textContent ?? '[]');
const porSlug = new Map(buscables.map((t) => [t.slug, t]));

/**
 * Lo que sobrevive de cada tema jugado, y sin esto el resultado no tiene nada que contar.
 *
 * `cerrarTema` ya sabia si el tema salio y con cuantos versos —lo escribe en el panel de
 * respuesta— pero lo unico que guardaba era `puntaje += suma`. El dato se producia y se
 * tiraba, asi que la pantalla final solo podia mostrar un numero.
 */
interface TemaHecho {
  readonly titulo: string;
  readonly disco: string;
  readonly discoTitulo: string;
  readonly acerto: boolean;
  /** Cuantos versos hubo que leer. Es la moneda de este juego (`BR-20`). */
  readonly versos: number;
  /** Que se hizo con cada intento gastado: lo que dibuja la escalerita del resultado. */
  readonly recorrido: readonly Gastado[];
}

let hechos: TemaHecho[] = [];

let ronda: ItemDelBanco[] = [];
/** Los ocho versos del tema en curso: el tramo que tocó. */
let versosDelTema: readonly string[] = [];
const memoria = abrirMemoria('por-la-letra', guardadoDelAparato());
let indice = 0;
let pasoActual = 1;
/** Un elemento por intento gastado: el tema arriesgado, o `null` si pasó. */
let intentos: (TemaBuscable | null)[] = [];
let puntaje = 0;

let elegido: TemaBuscable | null = null;
let sugerencias: readonly Resultado[] = [];
let marcada = -1;

/** Cuantos temas seguidos van saliendo. Dos o mas se anotan con un sello en la cabecera. */
let racha = 0;
/** La ayuda del buscador se lee una vez: en cuanto se escribe algo, se va y no vuelve en la vuelta. */
let yaEscribio = false;

// Nodos que se recrean en cada tema y se guardan para no volver a buscarlos.
let hoja: HTMLElement;
/** Los dobleces que quedan sin abrir: el canto del papel doblado, abajo de la hoja. */
let dobleces: HTMLElement;
let cabecera: HTMLElement;
/** "Te quedan N intentos", y con el tema cerrado "Llevas N puntos". */
let restantesEl: HTMLElement;
let rachaEl: HTMLElement;
let buscadorFila: HTMLElement;
let ayudaBuscador: HTMLElement;
/** La birome que asoma del bolsillo: baja la punta cada vez que se anota algo en el papel. */
let birome: HTMLElement | null = null;
/** La tarjeta de la vuelta: se dibuja una vez al llegar al resultado, y "Compartí" usa esa. */
let tarjetaDeLaVuelta: Promise<Blob | null> | null = null;
let urlDeLaTarjeta = '';
/**
 * Si lo ultimo que cerro el tema fue un toque (dedo o mouse) y no el teclado. Decide si el
 * foco que la isla le pone a "Seguí" dibuja su anillo: con el teclado si, con el dedo no.
 */
let conPuntero = false;
let entrada: HTMLInputElement;
let lista: HTMLUListElement;
let botonPrincipal: HTMLButtonElement;
/** La caja entera del buscador: hace falta para poder esconderla al revelar. */
let cajaBuscador: HTMLElement;
/** El rotulo del conteo de versos. Es a la vez el nombre accesible de la hoja y el aviso. */
let rotuloVersos: HTMLElement;
/** Lo que vale acertar en el escalon en curso, al lado de los versos que tenes. */
let valeEl: HTMLElement;
/** Cuantos versos hay pintados: lo que permite agregar solo los nuevos. */
let versosPintados = 0;
/** Donde cae lo que compartir tenga para decir. Se reemplaza, nunca se apila. */
let salidaCompartir: HTMLElement | null = null;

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

function enfocar(destino: HTMLElement): void {
  destino.tabIndex = -1;
  destino.focus();
}

/*
 * Con el teclado abierto, la partida se arma arriba del teclado (`sacar-temas.ts` explica el
 * porque). **En este juego lo que no se puede perder son los versos**: con el teclado arriba
 * la lista los tapaba enteros, y se elegia el tema sin poder releer lo que se estaba tratando
 * de reconocer. La columna de `juego.css` reparte el alto entre la hoja y la lista, y cada
 * vez que cambia de alto la hoja vuelve a bajar al verso nuevo, que es el que importa.
 */
const teclado = modoTeclado(zonaPartida, {
  alMedir: () => {
    if (hoja) hoja.scrollTop = hoja.scrollHeight;
  },
  // Al cerrarse el teclado la mesa del papel se vuelve a armar (deja de ser `display: contents`)
  // y el navegador le pierde el desplazamiento a la hoja: quedaba arriba, con el verso nuevo
  // —o la respuesta recien escrita— fuera de la vista. Se vuelve a bajar.
  alSalir: () => {
    if (hoja) hoja.scrollTop = hoja.scrollHeight;
  },
});

/*
 * Si alguien llego por un desafio, la bajada de la portada lo dice.
 *
 * Es la punta que faltaba: el juego mandaba un enlace y **ningun juego salvo el quiz leia
 * el que recibia**, asi que el que abria el desafio de un amigo caia en la portada pelada
 * y el "Vos cuantos sacas?" del texto compartido quedaba sin contra. Media copia de
 * `ADR-02` produce un enlace decorativo.
 *
 * El segundo argumento es obligatorio por `FIND-28`: sin el, `?g=tapa&p=10&t=10` pintaria
 * en esta pantalla un puntaje que no es de este juego.
 */
const desafio = leerDesafio(location.search, JUEGO);
if (desafio && desafio.forma !== 'identidad') {
  const bajada = document.getElementById('subtitulo');
  // `textContent` y jamas `innerHTML`: el nombre viene de la URL, que es la unica
  // superficie de entrada del sitio (`ADR-02`, y el encabezado de `desafio.ts`).
  if (bajada) bajada.textContent = PANTALLA_0.desafio(desafio.puntaje, desafio.total, desafio.nombre);
}

/*
 * El papel de la portada (ronda de pulida, 2026-11-18): el objeto que la bajada promete —"un
 * papel arrugado te pesa en el bolsillo"—, doblado y con lo escrito del lado de adentro, que no
 * se llega a leer. Es dibujo: no trae ningun verso de ningun tema. Va escondido del lector de
 * pantalla, que ya tiene la bajada.
 */
const papelDeLaPortada = document.getElementById('heroe');
if (papelDeLaPortada) {
  const papel = el('span', 'papel-doblado');
  papel.append(el('span', 'papel-doblado-letra'), armarDobleces(INTENTOS_VERSOS - 1));
  papelDeLaPortada.append(papel);
}

// El interruptor de los ruidos vive en la portada: en la partida no hay renglon que lo aguante.
document
  .getElementById('ruidos')
  ?.append(armarInterruptorDeRuidos({ apagar: PARTIDA.ruidosApagar, prender: PARTIDA.ruidosPrender }));

$('jugar').addEventListener('click', () => {
  // Este toque es el gesto que los celulares piden para dejar sonar algo: se despierta la
  // salida aca, y los ruidos de la partida (la tecla, el golpe, el sello) ya pueden salir.
  void despertarSalida().then(() => sonarEfecto('clac'));
  /*
   * El papel viaja: el de la portada va a su lugar en la partida, como un solo objeto. Se mide
   * donde estaba, se arma la partida, y la hoja arranca dibujada ENCIMA de aquel —mismo lugar,
   * mismo ancho, misma inclinacion— y viaja hasta el suyo. Con movimiento reducido el sub-paso
   * vale cero y no hay viaje.
   */
  const desde = papelDeLaPortada?.getBoundingClientRect();
  comenzar();
  const ms = duracionDe('--duracion-umbral');
  if (!desde || desde.width === 0 || ms <= 0 || typeof hoja.animate !== 'function') return;
  const hasta = hoja.getBoundingClientRect();
  if (hasta.width === 0) return;
  const curva = getComputedStyle(document.documentElement).getPropertyValue('--curva-cinta').trim() || 'linear';
  hoja.animate(
    [
      {
        transformOrigin: '0 0',
        transform: `translate(${desde.left - hasta.left}px, ${desde.top - hasta.top}px) scale(${desde.width / hasta.width}) rotate(6deg)`,
      },
      { transformOrigin: '0 0', transform: 'none' },
    ],
    { duration: ms, easing: curva },
  );
});

/** Prende el canto rayado del lado donde todavia queda papel por ver. */
function marcarCanto(): void {
  if (!hoja) return;
  hoja.classList.toggle('hoja-versos--sigue-arriba', hoja.scrollTop > 6);
  hoja.classList.toggle('hoja-versos--sigue-abajo', hoja.scrollTop + hoja.clientHeight < hoja.scrollHeight - 6);
}

/** El canto del papel doblado: una tira por cada doblez que queda sin abrir. */
function armarDobleces(cuantos: number): HTMLElement {
  const caja = el('span', 'dobleces');
  caja.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < cuantos; i++) caja.append(el('span', 'doblez'));
  return caja;
}

/*
 * La ronda se arma **escalonada**, no barajada. `BR-01`, y lo encontro `REV-08`
 * (`FIND-29`).
 *
 * Hasta esa revision esto era `barajar(banco).slice(0, 5)`: un barajado puro sobre los 92
 * temas, sin mirar `dificultad` en ningun punto del archivo. Con eso, **el que llega sin
 * saber nada de los Redondos podia recibir el tema mas oscuro del catalogo como primera
 * pregunta** — el muro de entrada exacto que `D-09` y `BR-01` existen para impedir, en un
 * juego que el tablero ya daba por cumplido.
 *
 * La funcion vivia aca y en el ciclo 10 se mudo a `src/lib/escalonar.ts`, cuando `US-02`
 * necesito exactamente lo mismo (`T-163`). Misma logica, un solo lugar.
 *
 * **Desde `D-46` (`T-285`) el banco escalona de verdad**: la dificultad sale de lo mas tocado
 * en vivo, en tercios (`CTR-19.15`), y ya no queda todo en `dificil`. Con eso aparecio la
 * vidriera fija que `US-02` ya habia tenido: sin cupo, las cinco preguntas salian siempre de
 * los Faciles. `armarRonda()` (`src/lib/por-la-letra/ronda.ts`) pone el cupo, y el largo de
 * la ronda vive ahi para que un test lo corra contra el banco real.
 */

function comenzar(): void {
  // Los temas que salieron hace poco en este teléfono quedan atrás en su nivel (`D-114`).
  const hace = recientes(banco, memoria.vistos(), (t) => t.slug, (t) => t.dificultad);
  ronda = armarRonda(banco, Math.random, (t) => (hace.has((t as ItemDelBanco).slug) ? 1 : 0));
  indice = 0;
  puntaje = 0;
  racha = 0;
  hechos = [];
  mostrar(zonaPartida);
  abrirTema();
}

/** Arranca el tema en curso: primer escalón, sin intentos gastados. */
function abrirTema(): void {
  pasoActual = 1;
  intentos = [];
  elegido = null;
  sugerencias = [];
  marcada = -1;
  // El tablero vuelve a ser una columna de alto fijo: el tema anterior lo habia soltado
  // para que la respuesta no le aplastara los versos.
  zonaPartida.classList.remove('partida--revelada');
  // El tramo que hace más que no sale, y se anota recién ahora, cuando se muestra.
  const item = ronda[indice]!;
  const tocado = elegirTramo(item.slug, item.tramos, memoria.vistos());
  versosDelTema = tocado.versos;
  memoria.anotar(item.slug);
  memoria.anotar(llaveDeTramo(item.slug, tocado));
  pintarPantalla();
}

/**
 * Las tres franjas de `UX-08`: cabecera fija, hoja de versos que crece y scrollea sola,
 * buscador anclado abajo en la zona pulgar. El buscador queda siempre en el mismo lugar
 * tenga el tema 1 verso o 8, sin `sticky` ni `fixed`: es la última franja de una columna
 * flex de alto `100svh`.
 */
function pintarPantalla(): void {
  zonaPartida.replaceChildren();

  cabecera = el('div', 'cabecera');
  cabecera.id = 'cabecera-verso';
  // "Tema 2 de 5" y una casilla por tema, con como salieron los que ya pasaron: la fila de
  // vidas de un fichin, la misma del hermano de audio (`sacar-temas.ts`).
  const vuelta = el('div', 'vuelta');
  const casillas = armarCasillas(ronda.length);
  pintarCasillas(
    casillas,
    hechos.map((h) => h.acerto),
    indice,
  );
  // La racha: un sello al lado de las casillas cuando sacas dos o mas seguidos. Si ya venia
  // de antes, el tema nuevo la muestra puesta, sin volver a estamparla.
  rachaEl = el('span', 'racha');
  rachaEl.hidden = racha < 2;
  if (racha >= 2) rachaEl.textContent = PARTIDA.racha(racha);
  vuelta.append(el('span', 'paso', PARTIDA.tema(indice + 1, ronda.length)), casillas, rachaEl);
  cabecera.append(vuelta);
  const quedan = INTENTOS_VERSOS - intentos.length;
  restantesEl = el('span', 'restantes', PARTIDA.intentos(quedan));
  // Region viva, igual que en el hermano: el contador cambiaba en silencio, y el que mas
  // lo necesita es justo el que no ve la tinta con la que el CSS marca "te queda 1".
  restantesEl.setAttribute('aria-live', 'polite');
  if (quedan === 1) restantesEl.classList.add('restantes--ultimo');
  /*
   * El interruptor de los ruidos, en la cabecera (ronda 3): una tecla chica entre la vuelta y
   * los intentos. Debajo del boton principal le costaba 48 px a la banda del papel. Dice
   * siempre lo mismo y el estado va en `aria-pressed` y en la forma (apagado, tachado); el
   * blanco de toque se agranda sin ocupar renglon (`juego.css`).
   */
  const ruidos = armarInterruptorDeRuidos({ apagar: PARTIDA.ruidosTecla, prender: PARTIDA.ruidosTecla });
  ruidos.classList.add('ruidos-tecla');
  cabecera.append(ruidos, restantesEl);
  zonaPartida.append(cabecera);

  /*
   * El rotulo del conteo de versos hace tres trabajos a la vez, y por eso es visible.
   *
   * 1. **Le da nombre accesible a la hoja.** Antes la hoja era `role="status"` con
   *    `aria-label`, y como `enfocar(hoja)` le manda el foco al abrir cada tema, lo que se
   *    anunciaba era el rotulo —"Tenes 1 verso"— **en vez del verso**. El dato tapaba al
   *    contenido.
   * 2. **Avisa cuando sube el escalon.** El `role="status"` de la hoja tenia
   *    `aria-atomic` implicito en true, asi que cada escalon volvia a leer los ocho versos
   *    desde el principio en vez de dar el pedazo nuevo. Aca el aviso es corto y dice
   *    cuanto tenes ahora.
   * 3. **Se ve.** Es el mismo patron del hermano, que anuncia con `.barra-etiqueta`, un
   *    elemento visible y no una caja escondida: lo que escucha el lector de pantalla es
   *    lo mismo que lee el que mira.
   *
   * `PARTIDA.versos()` ya existia y vivia unicamente adentro de un `aria-label`.
   */
  rotuloVersos = el('p', 'rotulo-versos');
  rotuloVersos.id = 'rotulo-versos';
  rotuloVersos.setAttribute('aria-live', 'polite');
  // Lo que tenes y lo que vale, en un renglon: el mismo par que el hermano pone arriba de su
  // regla. Los versos son el dato que el lector de pantalla anuncia; lo que vale va al costado.
  valeEl = el('span', 'reproductor-vale');
  const cabezaVersos = el('div', 'versos-cabeza');
  cabezaVersos.append(rotuloVersos, valeEl);

  /*
   * La mesa del papel (ronda de pulida, 2026-11-18). La banda del medio de la pantalla era un
   * hueco negro con un rectangulo beige flotando. Ahora es **el lugar del juego**: el bolsillo
   * de atras del jean, impreso (la sarga y el pespunte son mascaras, `imprimir-papel-por-la-
   * letra.mjs`), y encima el papel que sale de ahi. El bolsillo es dibujo: va escondido del
   * lector de pantalla y no toma toques.
   */
  const mesa = el('div', 'mesa-papel');
  const bolsillo = el('span', 'bolsillo');
  bolsillo.setAttribute('aria-hidden', 'true');
  // La birome que asoma del bolsillo (ronda 3): es con la que se anota. Cada vez que algo
  // queda escrito en el papel —lo que erraste, o que pasaste— baja la punta y vuelve.
  birome = el('span', 'birome');
  bolsillo.append(el('span', 'bolsillo-tela'), el('span', 'bolsillo-costura'), birome);

  /*
   * La hoja es el papel doblado. Cada escalon abre un doblez (`.pliego`) y duplica lo que se
   * ve —1, 2, 4, 8 versos (`BR-20`)—, que es justo lo que hace un papel doblado en tres cuando
   * se lo va abriendo. Abajo asoma el canto de los dobleces que quedan: uno por intento que
   * todavia no gastaste.
   */
  versosPintados = 0;
  hoja = el('div', 'hoja-versos');
  hoja.setAttribute('role', 'group');
  hoja.setAttribute('aria-labelledby', rotuloVersos.id);
  dobleces = armarDobleces(INTENTOS_VERSOS - 1);
  /*
   * El canto del papel que sigue (ronda 3). Cuando los versos no entran, la hoja desplaza por
   * dentro; antes el renglon de arriba quedaba cortado sin ninguna senal. Ahora, donde hay mas
   * papel para ese lado, el borde lleva un rayado impreso —el canto en sombra de una
   * serigrafia, no un `box-shadow`—. Son dos piezas pegadas al borde del desplazamiento, que no
   * ocupan lugar, y la isla las prende segun por donde quede papel.
   */
  const cantoArriba = el('span', 'hoja-canto hoja-canto--arriba');
  const cantoAbajo = el('span', 'hoja-canto hoja-canto--abajo');
  cantoArriba.setAttribute('aria-hidden', 'true');
  cantoAbajo.setAttribute('aria-hidden', 'true');
  hoja.append(cantoArriba, dobleces, cantoAbajo);
  hoja.addEventListener('scroll', marcarCanto, { passive: true });
  mesa.append(bolsillo, cabezaVersos, hoja);
  zonaPartida.append(mesa);
  pintarVersos();

  cajaBuscador = armarBuscador();
  zonaPartida.append(cajaBuscador);
  // El boton nace diciendo cuanta letra compra pasar, no "Pasá" a secas: el que llega sin
  // idea lo lee antes de tocar nada.
  pintarBotonPrincipal();
  enfocar(hoja);
}

/**
 * Los versos del escalón en curso (`CTR-09.3`), **agregando solo los que faltan**.
 *
 * Antes esto era `replaceChildren()` y volver a escribir los ocho. Cambia por dos motivos
 * que apuntan al mismo lado: al pasar del escalón 3 al 4 aparecen cuatro versos de golpe
 * entre los cuatro que ya estabas leyendo, todos iguales y sin ninguna pista de dónde
 * empieza lo nuevo — y encima la hoja se baja sola hasta el final. El filete teñido de
 * `.verso--nuevo` lo dice sin agregar un elemento ni una palabra.
 *
 * En el primer escalón no hay nada marcado: no hay con qué contrastar.
 */
function pintarVersos(trasUnError = false): void {
  const cuantos = pasoDeVersos(pasoActual).versos;
  const primeraVez = versosPintados === 0;

  // Lo que el escalón anterior trajo deja de ser novedad.
  for (const previo of hoja.querySelectorAll('.verso--nuevo')) previo.classList.remove('verso--nuevo');
  for (const previo of hoja.querySelectorAll('.pliego--nuevo')) {
    previo.classList.remove('pliego--nuevo', 'pliego--tras-error');
  }

  /*
   * El doblez que se abre. El papel nuevo gira desde el quiebre hasta quedar plano (solo
   * `transform`), y cuando apoya, los versos **se escriben**: cada palabra entra un instante
   * despues que la anterior, de izquierda a derecha, como el lapiz. Si el doblez se abre por un
   * error, espera a que termine el golpe. Con movimiento reducido los tiempos valen cero y el
   * papel aparece abierto y escrito.
   */
  const pliego = el('div', 'pliego');
  if (!primeraVez) pliego.classList.add('pliego--nuevo');
  if (trasUnError) pliego.classList.add('pliego--tras-error');
  let orden = 0;
  for (let i = versosPintados; i < cuantos; i++) {
    const verso = el('p', 'verso');
    if (!primeraVez) verso.classList.add('verso--nuevo');
    // Palabra por palabra, con nodos de texto en el medio: se lee y se copia como un renglon.
    versosDelTema[i]!.split(' ').forEach((palabra, k) => {
      if (k > 0) verso.append(document.createTextNode(' '));
      const trazo = el('span', 'palabra', palabra);
      trazo.style.setProperty('--orden', String(orden++));
      verso.append(trazo);
    });
    pliego.append(verso);
  }
  hoja.insertBefore(pliego, dobleces);
  versosPintados = cuantos;
  // Un doblez menos por abrir.
  while (dobleces.children.length > INTENTOS_VERSOS - pasoActual) dobleces.lastElementChild?.remove();
  rotuloVersos.textContent = PARTIDA.versos(cuantos);
  valeEl.textContent = PARTIDA.vale(pasoDeVersos(pasoActual).puntos);

  // Si la hoja venía scrolleada, el verso nuevo puede quedar fuera de vista sin que
  // nadie lo note (`UX-08` sección 2). Se baja hasta el final, no hasta el tope.
  hoja.scrollTop = hoja.scrollHeight;
  marcarCanto();
}

/**
 * El intento gastado se anota **en el papel**, sobre el quiebre que ese intento abrio.
 *
 * Antes era una fila de chips arriba de la hoja, lejos de lo que el intento compro. Ahora lo
 * que arriesgaste queda escrito al margen y tachado, y si pasaste queda la marca de que
 * pasaste; justo debajo se abre el doblez con los versos nuevos. Nunca se predibujan los que
 * faltan: de eso habla el canto de los dobleces.
 *
 * Simbolo ademas de tinta (`UX-01`): la cruz y el tachon para el que erraste, el punto para el
 * que pasaste. El tachon es dibujo y va escondido del lector de pantalla, que ya lee la cruz.
 */
function anotarIntento(intento: TemaBuscable | null): HTMLElement {
  for (const previa of hoja.querySelectorAll('.nota--ultima')) previa.classList.remove('nota--ultima');
  // La ultima es la unica que queda a la vista con el teclado abierto: es la respuesta a lo
  // que acabas de hacer.
  const nota = el('p', 'nota nota--ultima');
  if (intento === null) {
    nota.classList.add('nota--pasada');
    nota.append(el('span', 'nota-marca', '·'), el('span', 'nota-texto', PARTIDA.paso));
  } else {
    nota.classList.add('nota--fallada');
    const texto = el('span', 'nota-texto', intento.titulo);
    const tachon = el('span', 'nota-tachon');
    tachon.setAttribute('aria-hidden', 'true');
    texto.append(tachon);
    nota.append(el('span', 'nota-marca', '✕︎'), texto);
  }
  hoja.insertBefore(nota, dobleces);
  // La birome anota: baja la punta y vuelve. La clase sale y vuelve a entrar para que el
  // gesto se repita en cada intento.
  if (birome) {
    birome.classList.remove('birome--anota');
    void birome.offsetWidth;
    birome.classList.add('birome--anota');
  }
  return nota;
}

function armarBuscador(): HTMLElement {
  const caja = el('div', 'buscador');

  // La lista se abre para arriba, pegada a la caja: es lo único que el teclado del
  // celular no tapa. Cuelga del bloque y no de la fila, igual que en el hermano: con el
  // teclado abierto el bloque se desarma en la columna de la pantalla y la lista pasa a ser
  // un renglon mas, que cede alto. Adentro de la fila no podia.
  lista = el('ul', 'sugerencias');
  lista.hidden = true;
  lista.id = 'sugerencias';
  // El patron de combobox pide un listbox de verdad: habia `role="option"` colgando de un
  // `<ul>` pelado, asi que la lista no se anunciaba como lista y la marca del teclado no
  // llegaba a ningun lado.
  lista.setAttribute('role', 'listbox');
  lista.setAttribute('aria-label', PARTIDA.buscar);
  caja.append(lista);

  const fila = el('div', 'buscador-fila');
  buscadorFila = fila;
  entrada = el('input', 'buscador-caja');
  entrada.type = 'text';
  entrada.autocomplete = 'off';
  entrada.autocapitalize = 'off';
  entrada.spellcheck = false;
  // Safari corrige solo aunque `spellcheck` este apagado, y la tecla de Enter del telefono
  // dice "Ir": elige el primero de la lista y, con un tema elegido, arriesga (`alTeclear`).
  entrada.setAttribute('autocorrect', 'off');
  entrada.enterKeyHint = 'go';
  entrada.placeholder = PARTIDA.buscar;
  entrada.setAttribute('aria-label', PARTIDA.buscar);
  entrada.setAttribute('role', 'combobox');
  entrada.setAttribute('aria-expanded', 'false');
  entrada.setAttribute('aria-controls', 'sugerencias');
  entrada.addEventListener('input', alTipear);
  entrada.addEventListener('keydown', alTeclear);
  teclado.vigilar(entrada);
  fila.append(entrada);

  const borrar = el('button', 'buscador-borrar', '✕︎');
  borrar.type = 'button';
  borrar.setAttribute('aria-label', PARTIDA.borrar);
  borrar.addEventListener('click', () => {
    entrada.value = '';
    elegido = null;
    cerrarLista();
    pintarBotonPrincipal();
    entrada.focus();
  });
  fila.append(borrar);
  caja.append(fila);

  // La ayuda se lee una vez: en cuanto se escribe algo se va, igual que en el hermano.
  ayudaBuscador = el('p', 'buscador-ayuda', PARTIDA.ayuda);
  ayudaBuscador.hidden = yaEscribio;
  caja.append(ayudaBuscador);

  botonPrincipal = el('button', 'arriesgar', PARTIDA.pasa);
  botonPrincipal.type = 'button';
  botonPrincipal.addEventListener('click', (ev) => {
    // Un clic de teclado (Enter o espacio sobre el boton) llega con `detail` en cero.
    conPuntero = ev.detail > 0;
    if (elegido) arriesgar();
    else pasar();
  });
  caja.append(botonPrincipal);

  return caja;
}

/**
 * El botón dice qué hace: con un tema elegido, arriesga; sin nada, pasa.
 *
 * Y ahora también **se enciende**. La clase `arriesgar--listo` existía en `juego.css`
 * desde el ciclo del hermano y esta isla no la aplicaba nunca: el botón cambiaba de
 * palabra pero no de peso, así que la diferencia entre "voy a pasar" y "voy a arriesgar
 * cien puntos" era una palabra en un botón del mismo color.
 */
function pintarBotonPrincipal(): void {
  // Sin nada elegido, pasar dice cuanta letra compra: "Pasá (+2 versos)". En el ultimo
  // intento ya no queda letra que pedir, y el boton dice lo que va a pasar.
  if (elegido) {
    botonPrincipal.textContent = PARTIDA.arriesga;
  } else {
    const extra = extraDeVersos(pasoActual);
    botonPrincipal.textContent = extra ? PARTIDA.pasaSuma(extra) : PARTIDA.rendirse;
  }
  botonPrincipal.classList.toggle('arriesgar--listo', elegido !== null);
  // Con un tema elegido el campo deja de ser un renglon para escribir y pasa a ser la ficha
  // que elegiste, pegada con cinta: el mismo buscador de papel del hermano.
  buscadorFila.classList.toggle('buscador-fila--elegida', elegido !== null);
}

function alTipear(): void {
  if (!yaEscribio) {
    yaEscribio = true;
    ayudaBuscador.hidden = true;
  }
  // Escribir después de elegir desarma la elección: vale lo que se eligió de la lista.
  elegido = null;
  sugerencias = sugerir(buscables, entrada.value, MAX_SUGERENCIAS);
  marcada = -1;
  pintarLista();
  pintarBotonPrincipal();
}

function pintarLista(): void {
  lista.replaceChildren();
  // Sin esto, si la lista anterior quedo desplazada, la nueva arranca a mitad de camino.
  lista.scrollTop = 0;
  if (!entrada.value.trim()) {
    cerrarLista();
    return;
  }
  if (sugerencias.length === 0) {
    lista.append(el('li', 'sugerencia sugerencia--vacia', PARTIDA.sinResultados));
    abrirLista();
    return;
  }
  sugerencias.forEach((s, i) => {
    const li = el('li');
    // El `<li>` no participa del patron: el listbox tiene que ver sus opciones.
    li.setAttribute('role', 'presentation');
    const b = el('button', 'sugerencia');
    b.type = 'button';
    b.id = `sugerencia-${i}`;
    b.setAttribute('role', 'option');
    b.setAttribute('aria-selected', String(i === marcada));
    if (i === marcada) b.classList.add('sugerencia--marcada');
    // Lo que ya arriesgaste en este tema sigue en la lista —sacarlo haria saltar los
    // renglones mientras escribis— pero tachado, sin poder elegirse, y dice por que.
    const probada = yaProbado(s.tema);
    if (probada) {
      b.classList.add('sugerencia--probada');
      b.disabled = true;
    }

    const titulo = el('span', 'sugerencia-titulo');
    if (s.medio) {
      titulo.append(document.createTextNode(s.antes));
      titulo.append(el('mark', 'sugerencia-coincide', s.medio));
      titulo.append(document.createTextNode(s.despues));
    } else {
      titulo.textContent = s.tema.titulo;
    }
    b.append(titulo);
    b.append(
      el('span', 'sugerencia-disco', probada ? `${s.tema.discoTitulo} · ${PARTIDA.yaProbado}` : s.tema.discoTitulo),
    );
    b.addEventListener('click', () => elegirSugerencia(i));
    li.append(b);
    lista.append(li);
  });
  abrirLista();

  /*
   * Lo marcado con el teclado tiene que llegar a las dos puntas.
   *
   * `aria-activedescendant` es lo que le dice al lector de pantalla cual es la opcion
   * activa: el foco del DOM nunca se mueve de la caja de texto, asi que sin esto la
   * navegacion con flechas no se transmite. Y `scrollIntoView` es la mitad visual del
   * mismo problema: la lista abre para arriba y tiene tope de alto, asi que con seis
   * sugerencias la marcada podia quedar recortada arriba, sin ninguna senal de que algo
   * se habia movido.
   */
  const activa = marcada >= 0 ? lista.querySelector<HTMLElement>(`#sugerencia-${marcada}`) : null;
  if (activa) {
    entrada.setAttribute('aria-activedescendant', activa.id);
    activa.scrollIntoView({ block: 'nearest' });
  } else {
    entrada.removeAttribute('aria-activedescendant');
  }
}

function abrirLista(): void {
  lista.hidden = false;
  entrada.setAttribute('aria-expanded', 'true');
  bajarAlVersoNuevo();
}

function cerrarLista(): void {
  lista.hidden = true;
  lista.replaceChildren();
  entrada.setAttribute('aria-expanded', 'false');
  entrada.removeAttribute('aria-activedescendant');
  marcada = -1;
  bajarAlVersoNuevo();
}

/**
 * Con el teclado abierto, la hoja y la lista se reparten el alto: cada vez que la lista
 * aparece o se va, la hoja cambia de alto y el verso que queda a la vista es cualquiera.
 * Se vuelve a bajar al ultimo, que es el que trajo el escalon en curso.
 */
function bajarAlVersoNuevo(): void {
  if (teclado.activo && hoja) hoja.scrollTop = hoja.scrollHeight;
}

/** Si este tema ya se arriesgo (y se erro) en el tema en curso. */
function yaProbado(tema: TemaBuscable): boolean {
  return intentos.some((t) => t !== null && t.slug === tema.slug);
}

/** La primera sugerencia que se puede elegir: lo que el Enter toma cuando no marcaste nada. */
function primeraElegible(): number {
  return sugerencias.findIndex((s) => !yaProbado(s.tema));
}

function elegirSugerencia(i: number): void {
  const s = sugerencias[i];
  if (!s || yaProbado(s.tema)) return;
  elegido = s.tema;
  sonarEfecto('tecla');
  entrada.value = s.tema.titulo;
  cerrarLista();
  pintarBotonPrincipal();
  // La ficha elegida se pega en el campo: la fila entera llega torcida y apoya.
  pegar(buscadorFila);
  // Sin teclado en pantalla, el foco va al boton: el pulgar ya esta abajo y lo siguiente es
  // arriesgar. Con el teclado abierto se queda en la caja —mover el foco lo cerraria y la
  // pantalla saltaria— y el boton ya esta a la vista, justo arriba del teclado.
  if (teclado.activo) entrada.focus();
  else botonPrincipal.focus();
}

function alTeclear(ev: KeyboardEvent): void {
  // Con el tema cerrandose la caja queda de solo lectura: ninguna tecla hace nada.
  if (entrada.readOnly) return;
  if (lista.hidden || sugerencias.length === 0) {
    if (ev.key === 'Enter' && elegido) {
      ev.preventDefault();
      conPuntero = false;
      arriesgar();
    }
    return;
  }
  if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
    ev.preventDefault();
    /*
     * El mismo ciclo de n+1 estados que el hermano, y no es un capricho de simetria.
     *
     * Con el modulo sobre `sugerencias.length` pelado faltaba el estado "ninguna marcada"
     * (-1), asi que **una vez que marcabas algo no habia forma de volver a lo que
     * escribiste**: las flechas te dejaban dando vueltas entre las opciones para siempre.
     * Y ademas el primer ArrowUp desde el arranque caia en la anteultima en vez de la
     * ultima, porque partia de -1 y restaba uno.
     *
     * Se corre el indice un lugar para arriba para no hacer modulo de un negativo.
     */
    const delta = ev.key === 'ArrowDown' ? 1 : -1;
    const estados = sugerencias.length + 1;
    marcada = (((marcada + 1 + delta) % estados) + estados) % estados - 1;
    pintarLista();
  } else if (ev.key === 'Enter') {
    ev.preventDefault();
    // Con la lista abierta, Enter **elige** —la marcada, o si no la primera que se puede
    // elegir, que es la que mejor coincide—; con un tema ya elegido, arriesga. Nunca las
    // dos cosas de un saque: un intento es caro. Antes solo elegia si habia una sugerencia
    // sola, y la tecla "Ir" del telefono quedaba muerta casi siempre.
    if (marcada >= 0) {
      elegirSugerencia(marcada);
    } else if (primeraElegible() >= 0) {
      elegirSugerencia(primeraElegible());
    } else if (elegido) {
      conPuntero = false;
      arriesgar();
    }
  } else if (ev.key === 'Escape') {
    cerrarLista();
  }
}

function arriesgar(): void {
  const item = ronda[indice];
  if (!item || !elegido) return;
  const correcto = porSlug.get(item.slug);
  if (correcto && acierta(elegido, correcto)) {
    cerrarTema(true);
    return;
  }
  intentos.push(elegido);
  gastarIntento();
}

function pasar(): void {
  intentos.push(null);
  gastarIntento();
}

/**
 * Un intento gastado abre el escalón siguiente. Si no quedan, el tema se cierra en 0.
 *
 * A diferencia del hermano de audio, los versos nuevos aparecen **sin tap adicional**:
 * el texto ya está, no hay que volver a tocar "Escuchá" (`UX-08` sección 2).
 */
function gastarIntento(): void {
  elegido = null;
  entrada.value = '';
  cerrarLista();

  if (intentos.length >= INTENTOS_VERSOS) {
    // El ultimo intento tambien queda anotado en el papel: si arriesgaste y no era, se ve que.
    anotarIntento(intentos[intentos.length - 1] ?? null);
    cerrarTema(false);
    return;
  }
  pasoActual = intentos.length + 1;

  const quedan = INTENTOS_VERSOS - intentos.length;
  restantesEl.textContent = PARTIDA.intentos(quedan);
  restantesEl.classList.toggle('restantes--ultimo', quedan === 1);

  /*
   * El intento cae sobre el papel (ronda de pulida, 2026-11-18).
   *
   * Errar: el papel se sacude en saltos (`golpear`), suena el golpe, y lo que arriesgaste queda
   * escrito sobre el quiebre con el tachon de lapiz encima. Recien cuando el golpe termina se
   * abre el doblez. Pasar no es un error y no golpea: suena la tecla, queda la marca y el
   * doblez se abre en el acto. En los dos casos lo que vale el tema baja, y ese numero se
   * vuelve a estampar.
   */
  const ultimoIntento = intentos[intentos.length - 1] ?? null;
  const fallo = ultimoIntento !== null;
  const nota = anotarIntento(ultimoIntento);
  if (fallo) {
    golpear(hoja);
    golpear(restantesEl);
    sonarEfecto('golpe');
  } else {
    pegar(nota);
    sonarEfecto('tecla');
  }
  pintarVersos(fallo);
  estampar(valeEl);
  pintarBotonPrincipal();
  /*
   * A donde va el foco (ronda 3). Con el teclado abierto se queda en la caja: se sigue
   * escribiendo. Sin teclado, en un telefono, **no se la enfoca**: antes cada "Pasá" abria el
   * teclado, que tapa el bolsillo y achica el papel justo cuando llegan los versos nuevos —y
   * el que va pasando porque no tiene idea no queria escribir nada—. El foco queda en el
   * boton, donde ya esta el pulgar. Con mouse no hay teclado que salte, y la caja se enfoca
   * como siempre.
   */
  if (teclado.activo || !window.matchMedia('(pointer: coarse)').matches) entrada.focus();
  else botonPrincipal.focus({ preventScroll: true });
}

/** Revela el tema y suma. Acertar en el paso 1 vale 100; no sacarlo, 0. */
function cerrarTema(acerto: boolean): void {
  const item = ronda[indice]!;
  const versos = pasoDeVersos(pasoActual).versos;
  const suma = acerto ? puntosDeVersos(pasoActual) : 0;
  puntaje += suma;

  const ficha = porSlug.get(item.slug);

  /*
   * Lo que pasó con este tema queda guardado, y es lo que hace posible el resultado.
   *
   * Hasta acá el juego calculaba si salió y con cuántos versos, lo escribía en el panel y
   * después **lo tiraba**: lo único que sobrevivía a la vuelta era `puntaje`. Por eso la
   * pantalla final no podía decir nada más que un número.
   */
  hechos.push({
    titulo: item.titulo,
    disco: ficha?.disco ?? '',
    discoTitulo: ficha?.discoTitulo ?? '',
    acerto,
    versos,
    recorrido: intentos.map((t) => (t === null ? 'paso' : 'fallo')),
  });
  // La casilla de este tema dice ya como salio: el resultado se ve llegar. Cae como un sello.
  const casillas = cabecera.querySelector<HTMLElement>('.vuelta-casillas');
  if (casillas) {
    pintarCasillas(
      casillas,
      hechos.map((h) => h.acerto),
      indice,
    );
    estampar(casillas.children[indice]);
  }
  // La racha: dos o mas seguidos se anotan con un sello en la cabecera; un tema que se escapa
  // la corta y el sello se va.
  racha = acerto ? racha + 1 : 0;
  rachaEl.hidden = racha < 2;
  if (racha >= 2) {
    rachaEl.textContent = PARTIDA.racha(racha);
    estampar(rachaEl);
  }
  /*
   * La pantalla cambia de modo: con el tema cerrado ya no hay intentos que contar, asi que la
   * cabecera pasa a decir cuanto llevas. Si acertaste, lo nuevo llega volando desde el sello de
   * la ficha (mas abajo) y recien ahi la cuenta sube.
   */
  restantesEl.classList.remove('restantes--ultimo');
  restantesEl.classList.add('restantes--llevas');
  contar(restantesEl, puntaje - suma, puntaje - suma, PARTIDA.llevas);
  // Sacarlo con el primer verso, sin abrir un solo doblez, es la hazana de este juego.
  const hazana = acerto && versos === 1;

  /*
   * El cierre se juega sobre el papel, en dos tiempos.
   *
   *  1. **El sello grande cae sobre el papel**, al medio de lo que se esta viendo: la tilde si
   *     lo sacaste, la cruz si se escapo. El tablero no se mueve: es el de la partida.
   *  2. **Despues**, el papel se pliega al ultimo verso que leiste, con la marca chica que el
   *     sello deja, y aparece la ficha del tema (`pintarFicha`).
   *
   * La espera entre los dos sale de tokens que el movimiento reducido lleva a cero: con el
   * corte, papel plegado y ficha aparecen juntos.
   *
   * **Si el teclado esta abierto, se queda abierto durante el primer tiempo** (ronda 3). Antes
   * se cerraba en el mismo instante en que caia el sello: la pantalla se reacomodaba entera y
   * el golpe se perdia en el salto. Ahora la caja queda de solo lectura —con el foco puesto, asi
   * el teclado no se va— y recien al llegar la ficha se suelta todo junto.
   */
  hoja.scrollTop = hoja.scrollHeight;
  // Forma ademas de tinta: el simbolo lo escribe la isla.
  const selloGrande = el('span', `sello-cae sello-cae--${acerto ? 'ok' : 'no'}`, acerto ? '✔︎' : '✕︎');
  selloGrande.setAttribute('aria-hidden', 'true');
  // Al medio de lo que se ve del papel, este desplazado o no.
  selloGrande.style.setProperty('--sello-y', `${Math.round(hoja.scrollTop + hoja.clientHeight / 2)}px`);
  hoja.append(selloGrande);
  hoja.classList.add(acerto ? 'hoja-versos--sacada' : 'hoja-versos--escapada');
  // Lo que suena es lo que se ve: el sello de goma si salio, el golpe sordo si no.
  sonarEfecto(acerto ? 'sello' : 'golpe');
  if (acerto) vibrarAcierto();
  // La hazana golpea dos veces.
  if (hazana) window.setTimeout(() => sonarEfecto('sello'), 150);

  cerrarLista();

  /*
   * El buscador se apaga, y no es solo prolijidad: cerraba TRES agujeros.
   *
   * 1. Eran 174 px de control muerto medidos **arriba** de la respuesta.
   * 2. **Repuntuación**: al acertar, `elegido` seguía apuntando al tema correcto y el
   *    botón seguía diciendo `Arriesgá` habilitado, así que otro toque sumaba cien puntos
   *    de nuevo y appendeaba un segundo panel.
   * 3. **Panel duplicado por el otro camino**: agotados los intentos, el botón decía
   *    `Pasá` y seguía vivo, así que otro toque volvía a entrar en `cerrarTema(false)`.
   */
  entrada.readOnly = true;
  botonPrincipal.disabled = true;
  elegido = null;
  if (!teclado.activo) {
    // Sin teclado: deja su lugar sin irse (`.buscador--cerrado`), asi el papel no salta
    // mientras cae el sello, y el foco va al papel, que es donde pasa todo.
    cajaBuscador.classList.add('buscador--cerrado');
    entrada.disabled = true;
    enfocar(hoja);
  }

  const cual = indice;
  const papel = hoja;
  const mostrarLaFicha = (): void => {
    // Si en el medio se paso de tema (o se reinicio la vuelta), esta ficha ya no va.
    if (indice !== cual || hoja !== papel || !papel.isConnected) return;
    pintarFicha({ item, ficha, acerto, hazana, suma, versos });
  };
  const espera = duracionDe('--duracion-inercia') + duracionDe('--duracion-umbral');
  if (espera > 0) window.setTimeout(mostrarLaFicha, espera);
  else mostrarLaFicha();
}

/**
 * El segundo tiempo del cierre: el papel se pliega y aparece la ficha del tema.
 *
 * La ficha tiene **la misma gramatica que la del hermano de audio** (`partida-tema.ts`): el
 * grito estampado y lo que sumaste, la tapa impresa, el titulo en la tinta de su disco, el
 * dato del disco, lo que costo, la salida a la letra como tecla secundaria de ancho completo
 * y "Seguí" adentro, cerrando la columna. Debajo, en un solo renglon de registro 3, de donde
 * salio la letra y la puerta para corregirla.
 */
function pintarFicha(datos: {
  item: ItemDelBanco;
  ficha: TemaDelCatalogo | undefined;
  acerto: boolean;
  hazana: boolean;
  suma: number;
  versos: number;
}): void {
  const { item, ficha, acerto, hazana, suma, versos } = datos;

  /*
   * El tablero suelta el alto fijo.
   *
   * Es una columna de `100svh` con la hoja en `flex: 1 1 auto`, así que appendear el panel
   * le comía el alto a los versos: medido, **de 515 px a 59 px**.
   */
  // Aca si se suelta el teclado, si estaba: la ficha se mira con la pantalla entera.
  entrada.disabled = true;
  teclado.salir();
  zonaPartida.classList.add('partida--revelada');
  cajaBuscador.hidden = true;
  hoja.querySelector('.sello-cae')?.remove();

  /*
   * El papel se pliega a un renglon: **el ultimo verso que leiste**, con la marca chica que
   * dejo el sello, y el canto de los dobleces abajo. El titulo va solo en la ficha (ronda 3:
   * antes "Era …" salia dos veces, en el papel y en la ficha). Asi la ficha entra en la
   * pantalla sin bajar. **Los versos no se pierden**: el papel se vuelve a abrir, porque el
   * momento en que aparece la respuesta es cuando mas ganas dan de releerlos.
   */
  const ultimoLeido = el('p', 'hoja-ultimo');
  const marca = el('span', `hoja-sello hoja-sello--${acerto ? 'ok' : 'no'}`, acerto ? '✔︎' : '✕︎');
  marca.setAttribute('aria-hidden', 'true');
  ultimoLeido.append(el('span', 'hoja-ultimo-texto', versosDelTema[versos - 1] ?? ''), marca);
  const plegado = armarDobleces(INTENTOS_VERSOS - 1);
  plegado.classList.add('dobleces--plegado');
  hoja.append(plegado);
  hoja.insertBefore(ultimoLeido, plegado);
  const releer = el('button', 'hoja-releer', PARTIDA.releer);
  releer.type = 'button';
  releer.setAttribute('aria-expanded', 'false');
  const papel = hoja;
  releer.addEventListener('click', () => {
    const abierto = papel.classList.toggle('hoja-versos--plegada') === false;
    releer.setAttribute('aria-expanded', String(abierto));
    releer.textContent = abierto ? PARTIDA.plegar : PARTIDA.releer;
    sonarEfecto('tecla');
    pegar(papel);
  });
  hoja.insertBefore(releer, plegado);
  hoja.classList.add('hoja-versos--plegada');
  hoja.scrollTop = 0;
  pegar(hoja);

  /*
   * La respuesta viste **la tinta real del disco de ese tema** (`paleta.ts`).
   *
   * Va con `.revelacion` y no con `.feedback` pelado, y eso es una condición y no un
   * gusto: `.feedback` trae `background: var(--fondo-elevado)`, y `contraste.test.ts` deja
   * escrito que las tintas de disco **no llegan a AA sobre el elevado**. `.revelacion`
   * pisa el fondo a `--fondo` justo por eso.
   */
  const disco = claseDisco(ficha?.disco ?? '');
  const panel = el('div', `revelacion feedback ${acerto ? 'ok' : 'no'}${disco ? ` ${disco}` : ''}`);
  if (hazana) panel.classList.add('revelacion--hazana');
  panel.setAttribute('role', 'status');

  /*
   * El grito, estampado (`D-33`), igual que en el hermano: "¡Lo sacaste!" cae como un sello
   * de goma y al lado otro con lo que sumaste. Al errar la linea queda quieta y en su tinta.
   */
  const cabeza = el('div', 'revelacion-cabeza');
  cabeza.append(el('p', 'micro', hazana ? PARTIDA.hazana : acerto ? PARTIDA.ok : PARTIDA.no));
  if (acerto) {
    const sello = el('span', 'revelacion-suma', PARTIDA.suma(suma));
    // El numero ya lo lee entero el renglon de puntos de mas abajo.
    sello.setAttribute('aria-hidden', 'true');
    cabeza.append(sello);
  }
  panel.append(cabeza);

  /*
   * **La tapa del disco, impresa por pasadas** (`sacar-temas.ts`). Al acertar entran las tres
   * tintas y la foto; al errar, la clave sola. Y lo que se ve se acredita (`D-21`, condicion 1).
   */
  const estampa = ficha ? armarEstampa(ficha, acerto) : null;
  if (estampa && ficha) {
    panel.append(estampa);
    acreditarTapas([ficha.discoTitulo]);
  }
  panel.append(el('h2', 'revelacion-titulo', PARTIDA.era(item.titulo)));
  if (ficha) panel.append(el('p', 'revelacion-ficha', PARTIDA.deDonde(ficha.discoTitulo, ficha.anio)));
  // Lo que costo: registro 3, tenue, como el "costo" del hermano.
  panel.append(el('p', 'revelacion-costo', PARTIDA.puntos(suma, versos)));

  // La salida a la letra: la tecla secundaria de la ficha, del ancho de "Seguí".
  const verLetra = el('a', 'revelacion-letra', PARTIDA.verLetra);
  verLetra.href = `/letras-y-acordes/${item.slug}/`;
  panel.append(verLetra);

  // El último tema no sigue nada: entrega el resultado, y el botón lo dice.
  const ultimo = indice + 1 >= ronda.length;
  const seguir = el('button', 'seguir', ultimo ? PARTIDA.ultimo : PARTIDA.seguir);
  seguir.type = 'button';
  seguir.addEventListener('click', avanzar, { once: true });
  panel.append(seguir);
  zonaPartida.append(panel);

  /*
   * El pie de la ficha, en un renglon: de donde salio la letra (`T-145`, `D-25`) y la puerta
   * para corregirla (`UX-09`). Van afuera del panel, que es `role="status"`, y juntas: antes
   * la fuente estaba chocada contra un boton y "Corregí esto" flotaba sola debajo de todo.
   */
  const pie = el('div', 'ficha-pie');
  const linea = el('p', 'fuente-verso');
  const enlace = el('a', 'fuente-verso-enlace', PARTIDA.fuenteDe(item.fuente.sitio));
  enlace.href = item.fuente.url;
  enlace.target = '_blank';
  enlace.rel = 'noopener';
  linea.append(enlace);
  const correccion = botonCorreccion(() => ({
    juego: 'por-la-letra',
    itemId: item.slug,
    ubicacion: 'los versos',
    dice: `${versosDelTema.slice(0, versos).join(' / ')} → ${item.titulo}`,
    fuente: { sitio: item.fuente.sitio, url: item.fuente.url },
    banco: { contrato: 'CTR-09', version: 1 },
  }));
  pie.append(linea, correccion);
  zonaPartida.append(pie);

  if (acerto) {
    /*
     * Lo que sumaste vuela desde el sello de la ficha hasta la cuenta de la cabecera, que sube
     * recien cuando llega. Espera a que el sello termine de apoyar.
     */
    const sumaEl = panel.querySelector('.revelacion-suma');
    const cual = indice;
    const destino = restantesEl;
    window.setTimeout(
      () => {
        if (indice !== cual || !destino.isConnected) return;
        const llegar = (): void => {
          if (indice !== cual || !destino.isConnected) return;
          contar(destino, puntaje - suma, puntaje, PARTIDA.llevas);
          estampar(destino);
        };
        if (sumaEl) volar(PARTIDA.suma(suma), 'suma-vuela', sumaEl, destino, llegar);
        else llegar();
      },
      duracionDe('--duracion-pasada') + duracionDe('--escalon-pasada'),
    );
  }

  /*
   * El foco va a "Seguí" sin arrastrar la vista (`UX-22` §1.4), y la pantalla solo baja si el
   * boton no entra. **El anillo de foco se dibuja si se llego con el teclado, y no si se llego
   * con el dedo**: la caja de texto siempre cuenta como "foco visible" para el navegador, asi
   * que al pasarle el foco desde ahi "Seguí" salia con el anillo amarillo puesto aunque nadie
   * hubiera tocado una tecla de navegar. Se le saca solo a este foco: al salir del boton la
   * clase se va, y un foco posterior por teclado lo dibuja como siempre.
   */
  if (conPuntero) {
    seguir.classList.add('seguir--sin-anillo');
    seguir.addEventListener('blur', () => seguir.classList.remove('seguir--sin-anillo'), { once: true });
  }
  seguir.focus({ preventScroll: true });
  seguir.scrollIntoView({ block: 'nearest' });
}

function avanzar(): void {
  sonarEfecto('tecla');
  /*
   * El pase es una sola historia (ronda 3): **el papel usado se guarda** —baja torcido y se
   * mete debajo del dobladillo— y en cuanto se fue, **sale el nuevo del bolsillo**. Un sub-paso
   * cada uno, sin pantalla vacia en el medio: mientras el viejo baja, la ficha sigue ahi. Con
   * movimiento reducido el sub-paso vale cero y el tema nuevo aparece puesto.
   */
  const viejo = hoja;
  const ms = duracionDe('--duracion-umbral');
  if (ms > 0 && viejo?.isConnected) {
    // La pantalla venia desplazada por la ficha: se sube para que el papel se vea irse.
    window.scrollTo(0, 0);
    // Una pieza lleva una sola animacion: sale la que tuviera.
    viejo.classList.remove('jugo-pega', 'jugo-golpe', 'jugo-sello');
    viejo.classList.add('hoja-versos--se-guarda');
    window.setTimeout(pasarDeTema, ms);
  } else {
    pasarDeTema();
  }
}

function pasarDeTema(): void {
  indice += 1;
  if (indice >= ronda.length) {
    pintarResultado();
    return;
  }
  abrirTema();
  const papel = hoja;
  papel.classList.add('hoja-versos--sale');
  // Cuando termina de salir, la clase se va: el golpe de un error no la vuelve a disparar.
  papel.addEventListener('animationend', (ev) => {
    if (ev.target === papel) papel.classList.remove('hoja-versos--sale');
  });
  estampar(cabecera.querySelector('.vuelta-casilla--actual'));
  window.scrollTo(0, 0);
}

/** El renglón chico de un tema en el resumen y en la tarjeta. Registro 3. */
function pieDeTema(h: TemaHecho): string {
  return h.acerto
    ? RESULTADO.pieAcierto(h.discoTitulo, RESULTADO.versos(h.versos))
    : RESULTADO.pieFallo(h.discoTitulo);
}

/**
 * El resultado, que hasta hoy decía un número y se callaba.
 *
 * Tenía "0 de 500" y "Cómo te fue", y nada más: ni qué temas salieron, ni con cuánta letra
 * — o sea, **ninguna de las dos cosas que distinguen una vuelta de otra**.
 *
 * ## Qué es el número grande acá, y por qué no es un reloj
 *
 * En el hermano de audio el número grande es el tiempo, porque escuchar una décima de
 * segundo y decidir es una carrera. Copiarlo acá sería el error más caro disponible: **leer
 * ocho versos tarda lo que tarde cada uno**, así que un cronómetro castigaría al lector
 * lento sin medir nada del juego — y eso es cerrar un molinete (`D-14`) en el juego que se
 * lee.
 *
 * La moneda de `US-07` es la de `BR-20`: **con cuántos versos lo sacaste**. Es el
 * equivalente exacto del "cuánto audio te hizo falta" del hermano, y es lo único que la
 * vuelta produce y que antes se tiraba.
 *
 * El tramo se calcula sobre **temas sacados, nunca sobre puntos**: cinco de cinco sacados
 * siempre en el último escalón dan 200 sobre 500, o sea 40%, y el que los sacó todos se
 * llevaría la línea del que sacó la mitad.
 */
function pintarResultado(): void {
  const maximo = puntajeMaximoVersos(ronda.length);
  const aciertos = hechos.filter((h) => h.acerto).length;
  const t = tramo(aciertos, ronda.length);
  const versosTotal = hechos.reduce((suma, h) => suma + h.versos, 0);

  zonaResultado.replaceChildren();

  /*
   * El resultado tiene su momento (ronda de pulida, 2026-11-18), con las mismas piezas que el
   * hermano: las partes se apoyan una atras de la otra —`--orden` marca el turno—, el sello de
   * la vuelta cae al lado de la linea que canta, la cifra cuenta hasta los versos que gastaste
   * y cada tema se pega como un papel. Con movimiento reducido todo aparece puesto.
   */
  let orden = 0;
  const entra = <T extends HTMLElement>(pieza: T, clase = 'jugo-entra'): T => {
    pieza.classList.add(clase);
    pieza.style.setProperty('--orden', String(orden++));
    return pieza;
  };

  // Registro 3 arriba de todo, y la línea que canta como encabezado. Antes el único h2
  // llevaba el rótulo, o sea que el sitio se sacaba la voz justo cuando le tocaba usarla.
  zonaResultado.append(entra(el('p', 'rotulo-desenlace', RESULTADO.titulo)));
  const cabezaDesenlace = entra(el('div', 'desenlace-cabeza'));
  const encabezado = el('h2', `tramo tramo--${t}`, TRAMOS[t]);
  // El renglon de abajo de la cifra dice lo mismo con palabras: el sello va escondido del lector.
  const selloVuelta = el('span', `sello-vuelta tramo--${t}`, RESULTADO.selloVuelta(aciertos, ronda.length));
  selloVuelta.setAttribute('aria-hidden', 'true');
  cabezaDesenlace.append(encabezado, selloVuelta);
  zonaResultado.append(cabezaDesenlace);
  // Y suena cuando cae: el mismo sello de goma del acierto.
  window.setTimeout(() => sonarEfecto('sello'), duracionDe('--escalon-umbral') * 9);

  const cifra = el('div', 'cifra');
  cifra.append(el('p', 'cifra-rotulo', RESULTADO.rotuloVersos));
  const cifraNumero = el('p', 'cifra-numero');
  contar(cifraNumero, 0, versosTotal, RESULTADO.versos);
  cifra.append(cifraNumero);
  cifra.append(el('p', 'cifra-pie', `${RESULTADO.sacaste(aciertos, ronda.length)} · ${RESULTADO.de(puntaje, maximo)}`));
  zonaResultado.append(entra(cifra));

  zonaResultado.append(entra(el('h3', 'resumen-titulo', RESULTADO.detalle)));
  /*
   * Los papeles de la vuelta (ronda 2). El resumen era la lista del hermano; ahora es **el
   * bolsillo vaciado sobre el jean**: un papel por tema, doblado hasta donde lo abriste. Cada
   * intento gastado es un quiebre abierto, con su marca —la cruz si arriesgaste y no era, el
   * punto si pasaste—, y abajo queda el canto de los dobleces que no hizo falta abrir. El
   * sello dice como salio. Es la misma informacion que daba la escalerita, dicha con el
   * objeto del juego. Las marcas van escondidas del lector de pantalla: el pie lo dice con
   * palabras.
   */
  const detalle = el('ol', 'resumen resumen--papeles');
  for (const h of hechos) {
    const li = el('li', `resumen-fila resumen-fila--${h.acerto ? 'ok' : 'no'} papelito`);
    const cara = el('span', 'papelito-cara');
    // La tapa del tamano de un sello, a color si lo sacaste y en una tinta si no.
    const estampita = armarEstampita(h.disco, h.acerto);
    if (estampita) cara.append(estampita);
    const cuerpo = el('span', 'resumen-cuerpo');
    cuerpo.append(el('span', 'resumen-tema', h.titulo));
    cuerpo.append(el('span', 'resumen-pie', pieDeTema(h)));
    cara.append(cuerpo);
    li.append(cara);
    const sello = el('span', `hoja-sello hoja-sello--${h.acerto ? 'ok' : 'no'}`, h.acerto ? '✔︎' : '✕︎');
    sello.setAttribute('aria-hidden', 'true');
    li.append(sello);
    for (const gastado of h.recorrido) {
      // Lo mismo que queda anotado en el papel de la partida: la cruz con su tachon si
      // arriesgaste y no era, y "pasaste" escrito si pasaste. El punto solo no se veia.
      const quiebre = el('span', `papelito-quiebre papelito-quiebre--${gastado}`);
      quiebre.setAttribute('aria-hidden', 'true');
      if (gastado === 'fallo') {
        quiebre.append(el('span', 'papelito-marca', '✕︎'), el('span', 'papelito-tachon'));
      } else {
        quiebre.append(el('span', 'papelito-marca', '·'), el('span', 'papelito-paso', PARTIDA.paso));
      }
      li.append(quiebre);
    }
    li.append(armarDobleces(Math.max(0, INTENTOS_VERSOS - 1 - h.recorrido.length)));
    entra(li, 'jugo-pega');
    detalle.append(li);
  }
  zonaResultado.append(detalle);
  // Las estampitas son tapas, y lo que se ve se acredita (`D-21`, condicion 1).
  acreditarTapas(hechos.map((h) => h.discoTitulo));

  /*
   * El pie del resultado (`.pie-resultado`, ronda 3): la misma pieza y el mismo orden que
   * "Adiviná el tema" y "¿Qué tipo de ricotero sos?" — la tarjeta que asoma, "Compartí", lo que
   * compartir tenga para decir, la otra vuelta y, al final, la vuelta al fichín. Cada juego
   * pone sus textos.
   */
  const pie = entra(el('div', 'pie-resultado'));
  const compartir = el('button', 'primario firma', RESULTADO.compartir);
  compartir.type = 'button';
  compartir.addEventListener('click', () => void compartirResultado(compartir));

  // La tarjeta asoma: lo que vas a compartir se ve antes de tocar el boton. Se dibuja una
  // sola vez, aca, y "Compartí" usa esa misma imagen. Si el dibujo falla, el hueco se va.
  const asoma = el('div', 'tarjeta-asoma');
  asoma.setAttribute('aria-hidden', 'true');
  asoma.addEventListener('click', () => compartir.click());
  if (urlDeLaTarjeta) URL.revokeObjectURL(urlDeLaTarjeta);
  urlDeLaTarjeta = '';
  const estaTarjeta = dibujarLaTarjeta();
  tarjetaDeLaVuelta = estaTarjeta;
  void estaTarjeta.then((imagen) => {
    if (tarjetaDeLaVuelta !== estaTarjeta || !asoma.isConnected) return;
    if (!imagen) {
      asoma.remove();
      return;
    }
    urlDeLaTarjeta = URL.createObjectURL(imagen);
    const foto = el('img', 'jugo-pega');
    foto.alt = '';
    foto.src = urlDeLaTarjeta;
    asoma.append(foto);
  });

  // La caja donde cae lo que compartir tenga para decir. Existe vacía desde el arranque
  // para que cada intento REEMPLACE al anterior.
  salidaCompartir = el('div', 'compartir-salida');
  salidaCompartir.setAttribute('aria-live', 'polite');

  const denuevo = el('button', 'secundario', RESULTADO.deNuevo);
  denuevo.type = 'button';
  denuevo.addEventListener('click', comenzar);
  pie.append(asoma, compartir, salidaCompartir, denuevo);
  zonaResultado.append(pie);

  const salida = el('p', 'salida-resultado');
  const alArcade = el('a', 'volver', `← ${RESULTADO.volver}`);
  alArcade.href = '/';
  salida.append(alArcade);
  zonaResultado.append(salida);

  mostrar(zonaResultado);
  enfocar(encabezado);
}

/**
 * Compartir: la dirección para jugarla y la tarjeta para mirarla.
 *
 * La dirección ahora es un **desafío de verdad** (`armarLink`, `ADR-02`) y no la portada
 * pelada: antes se compartía `location.origin + pathname`, así que el "¿Vos cuántos
 * sacás?" del texto llegaba sin ningún número contra el cual jugar. La otra punta —leer el
 * desafío que llega— está arriba de todo en este archivo; media copia de `ADR-02` produce
 * un enlace decorativo.
 *
 * La tarjeta es la misma pieza del hermano (`lib/tarjeta/plan.ts`), que no sabe de qué
 * juego es: recibe el nombre, el token que lo viste y un número grande con su rótulo. Acá
 * ese número son **versos**, no minutos.
 *
 * La escalera de salidas es la del hermano, y nunca se corta antes de tiempo: si la
 * tarjeta no se puede dibujar, se comparte igual sin ella.
 */
/**
 * La tarjeta de la vuelta, en el idioma del resultado: un papel por tema, con su sello, lo que
 * se gasto en cada quiebre y el canto de los dobleces que quedaron sin abrir (`papeles`, en
 * `lib/tarjeta/plan.ts`). Nunca tira: si no se puede dibujar, devuelve `null`.
 */
async function dibujarLaTarjeta(): Promise<Blob | null> {
  const maximo = puntajeMaximoVersos(ronda.length);
  const aciertos = hechos.filter((h) => h.acerto).length;
  const t = tramo(aciertos, ronda.length);
  const versosTotal = hechos.reduce((suma, h) => suma + h.versos, 0);
  try {
    return await dibujarTarjeta({
      juego: TARJETA.juego,
      tinteJuego: '--disco-momo-sampler-tinta',
      tramo: TRAMOS[t],
      papeles: true,
      filas: hechos.map((h) => ({
        acerto: h.acerto,
        titulo: h.titulo,
        pie: pieDeTema(h),
        disco: h.disco,
        recorrido: h.recorrido,
      })),
      rotuloHero: TARJETA.rotuloHero,
      hero: RESULTADO.versos(versosTotal),
      puntaje: RESULTADO.de(puntaje, maximo),
      sitio: location.host + location.pathname,
    });
  } catch {
    // La tarjeta es el premio, no el camino.
    return null;
  }
}

async function compartirResultado(boton: HTMLButtonElement): Promise<void> {
  const maximo = puntajeMaximoVersos(ronda.length);

  const url = armarLink(location.origin + location.pathname, {
    forma: 'marcador',
    juego: JUEGO,
    puntaje,
    total: maximo,
  });
  const texto = RESULTADO.paraCompartir(puntaje, maximo);

  const rotuloOriginal = boton.textContent ?? RESULTADO.compartir;
  boton.disabled = true;
  boton.textContent = RESULTADO.armando;

  // La misma imagen que ya asoma arriba del boton; si no estaba, se dibuja ahora.
  const imagen = await (tarjetaDeLaVuelta ?? dibujarLaTarjeta());

  boton.disabled = false;
  boton.textContent = rotuloOriginal;

  const archivo = imagen ? new File([imagen], nombreArchivo(JUEGO), { type: 'image/png' }) : null;

  if (archivo && navigator.canShare?.({ files: [archivo] })) {
    try {
      await navigator.share({ files: [archivo], text: texto, url });
      return;
    } catch {
      // Canceló, o el navegador la rechazó. Cae al escalón siguiente.
    }
  }
  if (navigator.share) {
    try {
      await navigator.share({ text: texto, url });
      return;
    } catch {
      // Ídem.
    }
  }

  mostrarSalidaDeCompartir(url, imagen);
}

/** El respaldo de escritorio: el aviso de copiado, y la tarjeta a mano para bajarla. */
function mostrarSalidaDeCompartir(url: string, imagen: Blob | null): void {
  const caja = salidaCompartir;
  if (!caja) return;
  caja.replaceChildren();

  void navigator.clipboard
    ?.writeText(url)
    .then(() => {
      caja.prepend(el('p', 'compartir-aviso', RESULTADO.copiado));
    })
    .catch(() => {
      caja.prepend(el('p', 'link', url));
      caja.prepend(el('p', 'compartir-aviso', RESULTADO.aManoTitulo));
    });

  if (!imagen) return;
  const bajar = el('a', 'secundario compartir-bajar', RESULTADO.bajarTarjeta);
  bajar.href = URL.createObjectURL(imagen);
  bajar.download = nombreArchivo(JUEGO);
  bajar.addEventListener('click', () => {
    setTimeout(() => URL.revokeObjectURL(bajar.href), 60_000);
  });
  caja.append(bajar);
}

// La escalera se declara acá para que el test de la página pueda leerla del DOM si algún
// día hace falta; el motor la toma de `escalera.ts`, que es su única fuente.
void ESCALERA_VERSOS;

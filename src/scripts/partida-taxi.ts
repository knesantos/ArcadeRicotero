/**
 * La isla de "Toxi Taxi" (`D-95`).
 *
 * Tres trabajos y ninguno más: **escuchar** el mando (la cruz y el toque en pantalla, un dedo
 * que se desliza sobre el área, o el teclado), **pasarle el tiempo** al mundo (`taxi/mundo.ts`,
 * que es el que decide todo) y **mostrar** lo que quedó: el área la pinta `taxi/pintor.ts` en el
 * canvas, y lo que se lee —el marcador, el rumbo, los avisos, las tarjetas— va en HTML, encima o
 * al lado, con el texto de `taxi/copy.ts`.
 *
 * Acá no hay regla de juego. Si algo de esto falla, la partida se ve o se oye mal; cuánto vale un
 * viaje o cuándo alcanza la sombra está en el mundo, y lo juegan los tests.
 *
 * El recorte del tema suena una vez, cuando se acaba la noche. Durante la partida hay efectos y
 * un pulso de bajo sintetizado. Lo que salta y no cuenta (monedas, humo, números) es de
 * `taxi/jugo.ts`, que avanza al lado del mundo.
 *
 * **La portada se juega sola**: maneja el piloto de los tests, callado, y se ve el juego en vez de
 * leerlo. Con movimiento reducido no arranca, y el sello «Pará» la frena.
 *
 * **La pantalla completa** es el modo del último bondi (`bondi/pantalla.ts`) con el atributo de
 * este juego: en un teléfono se entra con "Jugá", y en cualquier lado con su sello.
 *
 * No se escribe nada con `innerHTML`, como en el resto de las islas.
 */

import { despertarSalida } from '../lib/audio/contexto.ts';
import { montarPantalla, type ModoDePantalla } from '../lib/bondi/pantalla.ts';
import { armarCiudad, type Banco, type Dir } from '../lib/taxi/ciudad.ts';
import { AVISOS, FINAL, LUGARES, MARCADOR, PORTADA, RESULTADO, RUMBO, SELLOS } from '../lib/taxi/copy.ts';
import { animarJugo, crearJugo, type Jugo } from '../lib/taxi/jugo.ts';
import { PASOS_POR_SEG, TOPE_PASOS, avanzar, crearMundo, segundosQueQuedan, type Evento, type Mundo } from '../lib/taxi/mundo.ts';
import { ATRIBUTO, medidaEnElMueble, medidaEnPantalla } from '../lib/taxi/pantalla.ts';
import { mandoDelPiloto } from '../lib/taxi/piloto.ts';
import { armarPlano, pintarCuadro, type Hoja } from '../lib/taxi/pintor.ts';
import { alimentarMusica, armarSonido, callar, cargarTema, cortarTema, estaCallado, sonar, tocarTema } from '../lib/taxi/sonido.ts';
import { MOTORPSICO, prepararMusica } from '../lib/audio/ocho-bits.ts';
import { leerPaleta } from '../lib/taxi/tintas.ts';
import { botonCompartir } from './compartir.ts';

type Estado = 'portada' | 'jugando' | 'pausa' | 'final';

const CLAVE_MARCA = 'fichin.taxi.marca';
const CLAVE_SONIDO = 'fichin.taxi.sonido';

/** Cuánto se queda un aviso a la vista, y a cuántos segundos el reloj apura. */
const AVISO_MS = 1800;
const APURA_SEG = 10;
/** Cuánto hay que correr el dedo sobre el área para que cuente como doblar. */
const DESLIZ_PX = 18;
/** Y cuánto tiene que ganarle un eje al otro: en diagonal no se dobla, se espera a ver para dónde va. */
const DESLIZ_CLARO = 1.4;
/** Un toque: el dedo se apoya y se levanta sin deslizar, en menos de esto. */
const TOQUE_MS = 280;
/** Dos toques son bocina si el segundo llega antes de esto y cerca del primero. */
const DOBLE_MS = 340;
const DOBLE_PX = 60;
/** La muestra de la portada, en pasos: la primera noche, y vuelve a empezar. */
const MUESTRA_PASOS = 45 * PASOS_POR_SEG;
const MUESTRA_PREVIA = 5 * PASOS_POR_SEG;

const PASO = 1 / PASOS_POR_SEG;

function $(id: string): HTMLElement | null {
  return document.getElementById(id);
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, clase: string, texto?: string): HTMLElementTagNameMap[K] {
  const n = document.createElement(tag);
  n.className = clase;
  if (texto !== undefined) n.textContent = texto;
  return n;
}

function guardado(clave: string): string | null {
  try {
    return localStorage.getItem(clave);
  } catch {
    return null;
  }
}

function guardar(clave: string, valor: string): void {
  try {
    localStorage.setItem(clave, valor);
  } catch {
    /* sin lugar donde guardar, se juega igual */
  }
}

function arrancar(): void {
  const canvas = $('juego') as HTMLCanvasElement | null;
  const tubo = $('tubo');
  const sembrado = $('banco-taxi');
  const tarjeta = $('tarjeta');
  if (!canvas || !tubo || !sembrado || !tarjeta) return;

  const pincel = canvas.getContext('2d', { alpha: false });
  const paleta = leerPaleta((nombre) => getComputedStyle(document.documentElement).getPropertyValue(nombre));
  if (!pincel || !paleta) {
    tarjeta.replaceChildren(el('p', 'taxi-tarjeta-linea', PORTADA.sinDibujo));
    return;
  }
  pincel.imageSmoothingEnabled = false;

  const banco = JSON.parse(sembrado.textContent ?? '{}') as Banco & { recorte?: string | null };
  const ciudad = armarCiudad(banco);
  if (ciudad.paradas.length === 0) return;
  const RECORTE: string | null = banco.recorte ?? null;

  const plano: Hoja = armarPlano(ciudad, paleta, (ancho, alto) => {
    const lienzo = document.createElement('canvas');
    lienzo.width = ancho;
    lienzo.height = alto;
    const p = lienzo.getContext('2d')!;
    p.imageSmoothingEnabled = false;
    return { lienzo, pincel: p, ancho, alto };
  });

  const quietud = window.matchMedia('(prefers-reduced-motion: reduce)');

  const hudReloj = $('hud-reloj');
  const hudGuita = $('hud-guita');
  const hudNoche = $('hud-noche');
  const hudToques = $('hud-toques');
  const marcador = $('marcador');
  const rumbo = $('rumbo');
  const sello = $('racha');
  const avisoVisible = $('aviso-visible');
  const avisoLector = $('aviso-juego');
  const fichin = canvas.closest<HTMLElement>('.taxi-fichin');
  const botonPausa = $('pausa');
  const botonSonido = $('sonido');
  const cruz = $('mando-cruz');
  const teclaToque = $('tecla-toque');

  // ---- Lo que cambia ---------------------------------------------------------------------

  let estado: Estado = 'portada';
  let mundo: Mundo = crearMundo(ciudad, 1);
  let jugo: Jugo = crearJugo();
  let ancho = 0;
  let alto = 0;
  /** Si la portada se está jugando sola. */
  let muestra = !quietud.matches;
  let sobra = 0;
  let antes = 0;
  /** El reloj en sexagésimos de segundo: mueve titileos y moscas igual a 60 que a 120 Hz. */
  let cuadros = 0;
  let pintado = -Infinity;
  /** Para dónde pidió doblar el mando desde el último paso, y si tocó bocina. */
  let pedida: Dir | null = null;
  let toquePendiente = false;
  let finDelAviso = 0;
  let rumboDicho = '';
  let marcadorDicho = '';
  /** La racha que traía antes del último paso: si la sombra la corta, hay que poder decirlo. */
  let rachaCortada = 0;

  // ---- El tamaño del área ----------------------------------------------------------------

  /** La pantalla completa. Se monta más abajo, cuando ya está la pausa. */
  let modo: ModoDePantalla | null = null;

  function medir(): void {
    const dpr = window.devicePixelRatio || 1;
    const apaisado = window.innerWidth > window.innerHeight;
    // Acostado, el área se queda con lo que dejan el marcador, el rumbo, los sellos y el pie:
    // con un porcentaje fijo los sellos caían bajo el pliegue, y ahí el dedo no corre la página.
    const resto = fichin ? fichin.getBoundingClientRect().height - canvas!.getBoundingClientRect().height : 0;
    const medida = modo?.enElModo()
      ? medidaEnPantalla(tubo!.clientWidth, tubo!.clientHeight, dpr)
      : medidaEnElMueble(tubo!.clientWidth, apaisado ? window.innerHeight - resto - 12 : window.innerHeight * 0.5, dpr);
    canvas!.style.width = `${medida.ancho}px`;
    canvas!.style.height = `${medida.alto}px`;
    if (medida.nativo === ancho && medida.nativoAlto === alto) return;
    ancho = medida.nativo;
    alto = medida.nativoAlto;
    canvas!.width = ancho;
    canvas!.height = alto;
    pincel!.imageSmoothingEnabled = false;
    // Cambiar de tamaño borra el canvas: se pinta en este mismo cuadro, aunque esté en pausa.
    pintado = -Infinity;
  }

  // ---- Lo que se lee ---------------------------------------------------------------------

  function ponerEstado(nuevo: Estado): void {
    estado = nuevo;
    document.body.dataset.taxi = nuevo;
    if (botonPausa) {
      // En la portada frena la muestra, y frenada no hace falta.
      botonPausa.hidden = nuevo === 'final' || (nuevo === 'portada' && !muestra);
      botonPausa.textContent = nuevo === 'pausa' ? SELLOS.seguir : SELLOS.pausa;
    }
  }

  /** En el área entra uno; el lector oye todo lo que pasó en el paso (`lector`). */
  function avisar(texto: string, fijo = false, lector = texto): void {
    if (avisoVisible) {
      avisoVisible.textContent = texto;
      avisoVisible.hidden = false;
    }
    if (avisoLector) avisoLector.textContent = lector;
    finDelAviso = fijo ? Infinity : performance.now() + AVISO_MS;
  }

  function callarAviso(): void {
    if (avisoVisible) avisoVisible.hidden = true;
    finDelAviso = 0;
  }

  function actualizarMarcador(): void {
    const segundos = segundosQueQuedan(mundo);
    const dicho = `${segundos}|${mundo.guita}|${mundo.toques}|${mundo.noche}|${mundo.racha}`;
    if (dicho !== marcadorDicho) {
      marcadorDicho = dicho;
      if (hudReloj) {
        hudReloj.textContent = String(segundos);
        hudReloj.classList.toggle('taxi-valor--apura', mundo.arranco && segundos <= APURA_SEG);
      }
      if (hudGuita) hudGuita.textContent = String(mundo.guita);
      if (hudNoche) hudNoche.textContent = String(mundo.noche);
      if (hudToques) {
        Array.from(hudToques.children).forEach((pip, i) => pip.classList.toggle('taxi-toque--tenido', i < mundo.toques));
      }
      marcador?.setAttribute('aria-label', MARCADOR.dicho(segundos, mundo.guita, mundo.toques, mundo.noche, mundo.racha));
      // La racha se sella desde el segundo viaje seguido: recién ahí hace valer más el que viene.
      if (sello) {
        sello.hidden = mundo.racha < 2;
        sello.textContent = MARCADOR.racha(mundo.racha);
      }
    }

    const lugarDe = (parada: number) => LUGARES[ciudad.paradas[parada]!.lugar];
    const fiera = mundo.esperan.find((p) => p.fiera);
    const linea =
      mundo.fase === 'lleva'
        ? (mundo.fiera ? RUMBO.llevaFiera : RUMBO.lleva)(lugarDe(mundo.destino).a)
        : fiera
          ? RUMBO.conFiera(lugarDe(fiera.origen).en)
          : mundo.esperan.length > 0
            ? RUMBO.elegi
            : RUMBO.nadie;
    if (linea !== rumboDicho && rumbo) {
      rumboDicho = linea;
      rumbo.textContent = linea;
    }
  }

  /** Lo que el mundo dijo que pasó en este paso: se oye, y lo que importa se avisa. */
  function atender(eventos: readonly Evento[]): void {
    // Un cobro trae la noche, y en la misma parada puede subir otro: que no se pisen para el lector.
    const dichos: string[] = [];
    for (const evento of eventos) {
      sonar(evento);
      if (evento === 'sube') dichos.push(AVISOS.sube);
      else if (evento === 'fiera') dichos.push(AVISOS.fiera);
      else if (evento === 'cobra' || evento === 'propina') {
        const total = mundo.cobro.tarifa + mundo.cobro.propina + mundo.cobro.racha;
        dichos.push(evento === 'propina' ? AVISOS.propina(total) : AVISOS.cobra(total));
        rachaCortada = mundo.racha;
      } else if (evento === 'sombra') {
        dichos.push(rachaCortada > 1 ? AVISOS.sombraCorta : AVISOS.sombra);
        rachaCortada = 0;
        if (!quietud.matches) window.navigator.vibrate?.(70);
      } else if (evento === 'seFue') dichos.push(AVISOS.seFue);
      else if (evento === 'moscas') dichos.push(AVISOS.moscas);
      else if (evento === 'topa') dichos.push(mundo.frenado > TOPE_PASOS ? AVISOS.topaColectivo : AVISOS.topa);
      else if (evento === 'sinToques') dichos.push(AVISOS.sinToques);
      else if (evento === 'noche') dichos.push(AVISOS.noche);
      else if (evento === 'obra') dichos.push(AVISOS.obra);
    }
    // La obra cae con la noche y su aviso ya dice que se ve menos.
    if (eventos.includes('obra')) dichos.splice(dichos.indexOf(AVISOS.noche), 1);
    if (dichos.length > 0) avisar(dichos.at(-1)!, false, dichos.join(' '));
  }

  // ---- La partida ------------------------------------------------------------------------

  /**
   * iOS suspende la salida cuando el teléfono se bloquea o se cambia de app, y no la devuelve
   * sola: se la vuelve a pedir en cada toque que retoma el juego (Seguí, Jugá de nuevo).
   */
  function redespertar(): void {
    if (despierto) void despertarSalida();
  }

  function empezar(): void {
    redespertar();
    cortarTema();
    desde = null;
    mundo = crearMundo(ciudad, (Date.now() ^ (Math.random() * 0x7fffffff)) | 0);
    jugo = crearJugo();
    rachaCortada = 0;
    sobra = 0;
    pedida = null;
    toquePendiente = false;
    tarjeta!.hidden = true;
    callarAviso();
    ponerEstado('jugando');
    actualizarMarcador();
    canvas!.focus({ preventScroll: true });
    // Sin cruz, el que juega con el dedo tiene que saber cómo se dobla.
    if (conElDedo.matches) avisar(AVISOS.dedo);
    // En el celular el encabezado empuja la cruz bajo el pliegue: al empezar, el fichín sube entero.
    if (!modo?.enElModo()) fichin?.scrollIntoView({ block: 'start', behavior: quietud.matches ? 'auto' : 'smooth' });
  }

  function pausar(si: boolean): void {
    if (si && estado === 'jugando') {
      ponerEstado('pausa');
      desde = null;
      avisar(SELLOS.enPausa, true);
    } else if (!si && estado === 'pausa') {
      redespertar();
      ponerEstado('jugando');
      desde = null;
      callarAviso();
      sobra = 0;
    }
  }

  function terminar(): void {
    ponerEstado('final');
    callarAviso();
    // Ya no hay a dónde ir: el rumbo se calla, y la próxima partida lo vuelve a decir.
    rumboDicho = '';
    if (rumbo) rumbo.textContent = '';
    // La racha ya está en la tarjeta como la mejor de la noche: el sello de abajo se va.
    if (sello) sello.hidden = true;
    const guita = mundo.guita;
    const viajes = mundo.viajes;
    const marcaVieja = Number(guardado(CLAVE_MARCA) ?? 0) || 0;
    const esMarca = guita > marcaVieja;
    if (esMarca) guardar(CLAVE_MARCA, String(guita));
    if (RECORTE) void tocarTema(RECORTE, 1);

    const titulo = el('h2', 'taxi-tarjeta-titulo', FINAL.titulo);
    titulo.id = 'tarjeta-titulo';
    const chapa = FINAL.chapa(guita);
    const sellada = el('p', 'taxi-chapa', chapa);
    const lineas = [FINAL.cuenta(guita, viajes), FINAL.noche(mundo.noche, mundo.mejorRacha)];
    if (esMarca) lineas.push(FINAL.marcaNueva);
    else if (marcaVieja > 0) lineas.push(FINAL.marca(marcaVieja));

    const { boton, salida } = botonCompartir(RESULTADO, () => ({
      texto: RESULTADO.paraCompartir(guita, viajes, chapa),
      url: new URL(window.location.pathname, window.location.origin).href,
    }));
    const deNuevo = el('button', 'secundario', RESULTADO.deNuevo);
    deNuevo.type = 'button';
    deNuevo.addEventListener('click', empezar);
    const volver = el('a', 'secundario taxi-salir', RESULTADO.volver);
    volver.href = '/';
    const botones = el('div', 'taxi-tarjeta-botones');
    botones.append(boton, deNuevo, volver);

    tarjeta!.classList.remove('taxi-tarjeta--portada');
    tarjeta!.replaceChildren(titulo, sellada, ...lineas.map((l) => el('p', 'taxi-tarjeta-linea', l)), botones, salida);
    tarjeta!.hidden = false;
    if (avisoLector) avisoLector.textContent = `${FINAL.titulo} ${chapa}. ${lineas.join(' ')}`;
    // El foco va a la tarjeta y no al botón: la barra apretada del último bocinazo lo tocaba solo.
    tarjeta!.tabIndex = -1;
    tarjeta!.focus({ preventScroll: true });
  }

  /** La muestra abre con la calle andando: el taxi ya salió de la terminal, que queda en una punta. */
  function prepararMuestra(semilla: number): void {
    mundo = crearMundo(ciudad, semilla);
    jugo = crearJugo();
    for (let i = 0; i < MUESTRA_PREVIA; i++) {
      avanzar(mundo, mandoDelPiloto(mundo));
      animarJugo(jugo, mundo);
    }
  }

  function cuadro(ahora: number): void {
    window.requestAnimationFrame(cuadro);
    const dt = Math.min(0.1, Math.max(0, (ahora - antes) / 1000));
    antes = ahora;
    if (estado === 'jugando') {
      sobra += dt;
      while (sobra >= PASO && !mundo.terminado) {
        sobra -= PASO;
        avanzar(mundo, { dir: pedida, toque: toquePendiente });
        pedida = null;
        toquePendiente = false;
        atender(mundo.eventos);
        animarJugo(jugo, mundo);
      }
      actualizarMarcador();
      if (mundo.terminado) terminar();
      else if (mundo.arranco && !document.hidden) alimentarMusica(segundosQueQuedan(mundo) <= APURA_SEG);
    }
    if (estado === 'portada' && muestra && !document.hidden) {
      sobra += dt;
      while (sobra >= PASO) {
        sobra -= PASO;
        avanzar(mundo, mandoDelPiloto(mundo));
        animarJugo(jugo, mundo);
      }
      if (mundo.terminado || mundo.pasos > MUESTRA_PASOS) {
        prepararMuestra(mundo.semilla);
      }
    }
    if (finDelAviso !== 0 && ahora > finDelAviso) callarAviso();
    // Quieto no se mueve nada que importe: se pinta a 15 cuadros. La muestra, a la mitad de los de la partida.
    if (estado !== 'jugando' && ahora - pintado < (estado === 'portada' && muestra ? 30 : 66)) return;
    pintado = ahora;
    cuadros = Math.floor(ahora / (1000 / 60));
    pintarCuadro(pincel!, plano, mundo, paleta!, ancho, cuadros, quietud.matches, jugo, alto);
  }

  // ---- El mando --------------------------------------------------------------------------

  const TECLAS_DE_DOBLAR: Readonly<Record<string, Dir>> = {
    ArrowUp: 0,
    ArrowRight: 1,
    ArrowDown: 2,
    ArrowLeft: 3,
    w: 0,
    d: 1,
    s: 2,
    a: 3,
  };

  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tecla = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (tecla === 'p' || tecla === 'Escape') {
      if (e.repeat) return;
      // Escape solo frena: en pantalla completa además sale del modo, y volver a arrancar ahí sería una trampa.
      if (estado === 'jugando') pausar(true);
      else if (estado === 'pausa' && tecla === 'p') pausar(false);
      return;
    }
    const dir = TECLAS_DE_DOBLAR[tecla];
    // En pausa las flechas no corren la página: se está por seguir.
    if (estado === 'pausa' && dir !== undefined) e.preventDefault();
    if (estado !== 'jugando') return;
    if (dir !== undefined) {
      pedida = dir;
      e.preventDefault();
    } else if (tecla === ' ' || tecla === 'x') {
      if (!e.repeat) toquePendiente = true;
      e.preventDefault();
    }
  });

  // La cruz: una sola zona. El dedo se corre de una punta a la otra sin levantarse.
  if (cruz) {
    const teclas = Array.from(cruz.querySelectorAll<HTMLElement>('.taxi-tecla'));
    const marcar = (dir: Dir | null): void => {
      teclas.forEach((t) => t.classList.toggle('taxi-tecla--apretada', dir !== null && t.dataset.dir === String(dir)));
    };
    const leer = (e: PointerEvent): void => {
      const caja = cruz.getBoundingClientRect();
      const dx = e.clientX - (caja.left + caja.width / 2);
      const dy = e.clientY - (caja.top + caja.height / 2);
      if (Math.hypot(dx, dy) < 8) return;
      const dir: Dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0;
      marcar(dir);
      if (estado === 'jugando') pedida = dir;
    };
    let dedo = -1;
    cruz.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      dedo = e.pointerId;
      cruz.setPointerCapture(e.pointerId);
      leer(e);
    });
    cruz.addEventListener('pointermove', (e) => {
      if (cruz.hasPointerCapture(e.pointerId)) leer(e);
    });
    for (const fin of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
      cruz.addEventListener(fin, (e) => {
        // Si apoyaste otro dedo, manda ese: soltar el viejo no apaga la tecla.
        if (e.pointerId === dedo) marcar(null);
      });
    }
    cruz.addEventListener('contextmenu', (e) => e.preventDefault());
    for (const t of teclas) {
      t.addEventListener('click', (e) => {
        if (e.detail === 0 && estado === 'jugando' && t.dataset.dir) pedida = Number(t.dataset.dir) as Dir;
      });
    }
  }

  if (teclaToque) {
    teclaToque.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      teclaToque.classList.add('taxi-tecla--apretada');
      if (estado === 'jugando') toquePendiente = true;
    });
    for (const fin of ['pointerup', 'pointercancel', 'pointerleave'] as const) {
      teclaToque.addEventListener(fin, () => teclaToque.classList.remove('taxi-tecla--apretada'));
    }
    teclaToque.addEventListener('contextmenu', (e) => e.preventDefault());
    // Un lector de pantalla o el teclado aprietan con un clic sin puntero (`detail` 0).
    teclaToque.addEventListener('click', (e) => {
      if (e.detail === 0 && estado === 'jugando') toquePendiente = true;
    });
  }

  // El dedo sobre el área: deslizarlo dobla, y dos toques seguidos tocan bocina (`T-552`). En el celu
  // es todo el mando: no hay cruz. En pantalla completa vale cualquier lugar de la pantalla menos
  // los sellos y la tarjeta; en el mueble, el área (el resto de la caja deja correr la página).
  let desde: { id: number; x: number; y: number; t: number; doblo: boolean } | null = null;
  let toqueAnterior = { t: -Infinity, x: 0, y: 0 };
  const superficie = fichin ?? canvas;
  const esDeOtro = (e: PointerEvent): boolean => e.target instanceof Element && e.target.closest('button, a, .taxi-tarjeta, .taxi-mando') !== null;
  superficie.addEventListener('pointerdown', (e) => {
    // Un segundo dedo no le corta el deslizamiento al primero.
    if (estado !== 'jugando' || desde || esDeOtro(e)) return;
    if (!modo?.enElModo() && !(e.target instanceof Element && e.target.closest('.taxi-tubo'))) return;
    desde = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), doblo: false };
  });
  superficie.addEventListener('pointermove', (e) => {
    if (!desde || desde.id !== e.pointerId || estado !== 'jugando') return;
    const dx = e.clientX - desde.x;
    const dy = e.clientY - desde.y;
    const largo = Math.max(Math.abs(dx), Math.abs(dy));
    if (largo < DESLIZ_PX || largo < Math.min(Math.abs(dx), Math.abs(dy)) * DESLIZ_CLARO) return;
    pedida = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0;
    desde = { id: e.pointerId, x: e.clientX, y: e.clientY, t: desde.t, doblo: true };
  });
  superficie.addEventListener('pointerup', (e) => {
    if (desde?.id !== e.pointerId) return;
    const tocó = !desde.doblo && performance.now() - desde.t < TOQUE_MS;
    desde = null;
    if (!tocó || estado !== 'jugando') return;
    const ahora = performance.now();
    if (ahora - toqueAnterior.t < DOBLE_MS && Math.hypot(e.clientX - toqueAnterior.x, e.clientY - toqueAnterior.y) < DOBLE_PX) {
      toquePendiente = true;
      toqueAnterior = { t: -Infinity, x: 0, y: 0 };
    } else toqueAnterior = { t: ahora, x: e.clientX, y: e.clientY };
  });
  for (const fin of ['pointercancel', 'pointerleave'] as const) {
    superficie.addEventListener(fin, (e) => {
      if (desde?.id === e.pointerId) desde = null;
    });
  }

  // ---- Los sellos ------------------------------------------------------------------------

  function pintarSonido(): void {
    if (!botonSonido) return;
    botonSonido.textContent = estaCallado() ? SELLOS.conSonido : SELLOS.sinSonido;
  }

  callar(guardado(CLAVE_SONIDO) === 'no');
  pintarSonido();
  botonSonido?.addEventListener('click', () => {
    callar(!estaCallado());
    guardar(CLAVE_SONIDO, estaCallado() ? 'no' : 'si');
    pintarSonido();
  });
  botonPausa?.addEventListener('click', () => {
    if (estado === 'portada') {
      muestra = false;
      ponerEstado('portada');
      // El sello se esconde: el foco no se puede quedar en algo que ya no está.
      $('jugar')?.focus();
    } else pausar(estado === 'jugando');
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return;
    pausar(true);
    cortarTema();
  });
  window.addEventListener('blur', () => pausar(true));

  // ---- La pantalla completa --------------------------------------------------------------

  const agrandar = $('agrandar') as HTMLButtonElement | null;
  const achicar = $('achicar') as HTMLButtonElement | null;
  if (fichin && agrandar && achicar) {
    modo = montarPantalla({
      documento: document,
      ventana: window,
      orientacion: screen.orientation,
      fichin,
      agrandar,
      achicar,
      atributo: ATRIBUTO,
      // El mando cambió de lugar abajo de los dedos: se frena.
      alCambiar: () => {
        pausar(true);
        medir();
      },
    });
  }
  /** Donde se juega con el dedo, "Jugá" ya ocupa la ventana. */
  const conElDedo = window.matchMedia('(pointer: coarse)');

  // ---- La portada ------------------------------------------------------------------------

  /** El audio se despierta adentro del toque, que es el único lugar donde se puede. */
  let despierto = false;
  $('jugar')?.addEventListener('click', () => {
    prepararMusica(MOTORPSICO);
    if (!despierto) {
      despierto = true;
      void despertarSalida().then(() => {
        armarSonido();
        // El recorte se pide recién acá: nadie lo baja sin tocar.
        if (RECORTE) void cargarTema(RECORTE);
      });
    }
    if (conElDedo.matches) modo?.entrar();
    empezar();
  });

  window.addEventListener('resize', medir);
  window.addEventListener('orientationchange', () => {
    pausar(true);
    medir();
  });
  // En el modo la caja del área cambia sin que cambie la ventana: la barra del navegador, un renglón de más.
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => {
      if (modo?.enElModo()) medir();
    }).observe(tubo);
  }
  medir();
  ponerEstado('portada');
  actualizarMarcador();
  prepararMuestra(1);
  window.requestAnimationFrame(cuadro);

  if (import.meta.env.DEV) {
    // Para mirar el juego sin manejarlo: solo en desarrollo, no llega a lo publicado.
    let piloto: number | null = null;
    (window as unknown as { taxi: unknown }).taxi = {
      mundo: () => mundo,
      estado: () => estado,
      /** Maneja el piloto de los tests, a `pasos` pasos del mundo por tanda. */
      pilotar: (pasos = 1) => {
        if (piloto !== null) window.clearInterval(piloto);
        piloto = window.setInterval(() => {
          // Maneja una partida sola: la que sigue la juega quien la empiece.
          if (estado === 'final' && piloto !== null) {
            window.clearInterval(piloto);
            piloto = null;
          }
          if (estado !== 'jugando') return;
          for (let i = 0; i < pasos && !mundo.terminado; i++) {
            avanzar(mundo, mandoDelPiloto(mundo));
            atender(mundo.eventos);
            animarJugo(jugo, mundo);
          }
        }, 16);
      },
    };
  }
}

arrancar();

/**
 * La isla de "Un pacman en el Savoy" (`D-112`).
 *
 * Escucha el mando (el dedo que se arrastra por el laberinto, la cruz de abajo o el teclado), le
 * pasa el tiempo al mundo (`savoy/mundo.ts`, que decide todo) y muestra lo que quedó: el área la
 * pinta `savoy/pintor.ts`; lo que se lee va en HTML, con el texto de `savoy/copy.ts`.
 *
 * **El mando es uno solo para todos:** una dirección pedida. Queda anotada hasta que se pueda
 * doblar, así que se puede pedir antes de llegar a la esquina.
 */

import { despertarSalida } from '../lib/audio/contexto.ts';
import { ASCENSOR, AVISOS, BANG, CASETE, CUENTA, GANASTE, MARCADOR, PERDISTE, PISOS, PORTADA, QUIENES, RESULTADO, SELLOS } from '../lib/savoy/copy.ts';
import { ESPERA, apurar, crearMundo, jugarTiempo, pisoDe, type Dir, type Evento, type Hotel, type Mundo } from '../lib/savoy/mundo.ts';
import { escalaDe, rumbo } from '../lib/savoy/pantalla.ts';
import { ALTO, ANCHO } from '../lib/savoy/plano.ts';
import { armarTaller, pintarCuadro, pintarVida, type Hoja } from '../lib/savoy/pintor.ts';
import {
  CORCHEA, armarSonido, callar, cargarTema, cortarTema, estaCallado, latirTema, mascar, parteQueSuena, prepararEntero, sonar,
  tocarCompas, tocarParte, tocarTema, type Tramo,
} from '../lib/savoy/sonido.ts';
import { leerPaleta } from '../lib/savoy/tintas.ts';
import { nombreArchivo } from '../lib/tarjeta/plan.ts';
import { botonCompartir } from './compartir.ts';
import { dibujarInvaders } from './tarjeta-invaders.ts';

type Estado = 'portada' | 'jugando' | 'pausa' | 'fin';

const CLAVE_MARCA = 'fichin.savoy.marca';
const CLAVE_SONIDO = 'fichin.savoy.sonido';

const $ = (id: string): HTMLElement | null => document.getElementById(id);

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
  const sembrado = $('hotel-savoy');
  const tarjeta = $('tarjeta');
  if (!canvas || !tubo || !sembrado || !tarjeta) return;

  const pincel = canvas.getContext('2d', { alpha: false });
  const paleta = leerPaleta((nombre) => getComputedStyle(document.documentElement).getPropertyValue(nombre));
  if (!pincel || !paleta) {
    tarjeta.replaceChildren(el('p', 'bondi-tarjeta-linea', PORTADA.sinDibujo));
    return;
  }

  const hotel = JSON.parse(sembrado.textContent ?? '{}') as Hotel;
  const audio = JSON.parse($('audio-savoy')?.textContent ?? '{}') as { entero?: string | null; pedazo?: string; partes?: Record<string, Tramo> };
  /** El tema entero, o `null` si el sitio no lo tiene: ahí suena el pedazo. */
  const ENTERO = audio.entero ?? null;
  const PEDAZO = audio.pedazo ?? null;
  const TOTAL = hotel.pisos.length;

  const fabrica = (ancho: number, alto: number): Hoja => {
    const lienzo = document.createElement('canvas');
    lienzo.width = ancho;
    lienzo.height = alto;
    return { lienzo, pincel: lienzo.getContext('2d')!, ancho, alto };
  };
  const taller = armarTaller(paleta, fabrica);
  const quietud = window.matchMedia('(prefers-reduced-motion: reduce)');

  // ---- Lo que cambia ---------------------------------------------------------------------

  let estado: Estado = 'portada';
  let desdePiso = 0;
  let mundo: Mundo = crearMundo(hotel, semillaNueva());
  let sobra = 0;
  let antes = 0;
  let compas = -1;
  /** La dirección pedida en este momento; `null` si nadie pidió nada nuevo. */
  let pedido: Dir | null = null;

  function semillaNueva(): number {
    return (Date.now() & 0x7fffffff) | 1;
  }

  // ---- El tamaño del área -------------------------------------------------------------------

  const cruz = $('cruz');
  const sellos = $('sellos');
  const marcador = $('marcador');

  /** Entra a lo ancho, y a lo alto con el marcador y la cruz a la vista. */
  function medir(): void {
    const aLoLargo = window.matchMedia('(orientation: landscape) and (max-height: 32rem) and (pointer: coarse)').matches;
    const resto = aLoLargo ? 24 : (marcador?.offsetHeight ?? 0) + (cruz?.offsetHeight ?? 0) + (sellos?.offsetHeight ?? 0) + 40;
    const ancho = aLoLargo ? window.innerWidth * 0.6 : tubo!.clientWidth - 6;
    const e = escalaDe(ancho, window.innerHeight - resto, window.devicePixelRatio || 1);
    canvas!.style.width = `${ANCHO * e}px`;
    canvas!.style.height = `${ALTO * e}px`;
  }

  // ---- El marcador ---------------------------------------------------------------------------

  const hudPuntos = $('hud-puntos');
  const hudVidas = $('hud-vidas');
  const hudCabezas = $('hud-cabezas');
  const hudMarca = $('hud-marca');
  const hudPiso = $('hud-piso');
  let pintado = '';
  const marcaGuardada = (): number => Number(guardado(CLAVE_MARCA) ?? '0') || 0;

  function actualizarMarcador(): void {
    const firma = `${mundo.vidas}|${mundo.puntos}|${mundo.piso}`;
    if (firma === pintado) return;
    pintado = firma;
    if (hudPuntos) hudPuntos.textContent = String(mundo.puntos).padStart(5, '0');
    if (hudVidas) hudVidas.textContent = String(mundo.vidas);
    if (hudPiso) hudPiso.textContent = `${mundo.piso + 1}/${TOTAL}`;
    if (hudMarca) hudMarca.textContent = String(marcaGuardada());
    if (hudCabezas && hudCabezas.childElementCount !== mundo.vidas) {
      hudCabezas.replaceChildren(
        ...Array.from({ length: mundo.vidas }, () => {
          const c = document.createElement('canvas');
          c.width = c.height = 16;
          const p = c.getContext('2d');
          if (p) pintarVida(p, taller);
          return c;
        }),
      );
    }
    marcador?.setAttribute('aria-label', MARCADOR.dicho(mundo.vidas, mundo.puntos, mundo.piso + 1, TOTAL));
  }

  // ---- Los avisos y los rótulos ----------------------------------------------------------------

  const avisoVisible = $('aviso-visible');
  const avisoLector = $('aviso-juego');
  const rotulo = $('rotulo-piso');
  let relojAviso = 0;

  function decir(texto: string): void {
    if (!avisoLector) return;
    avisoLector.textContent = '';
    window.setTimeout(() => {
      avisoLector.textContent = texto;
    }, 60);
  }

  function avisar(texto: string): void {
    decir(texto);
    if (!avisoVisible) return;
    avisoVisible.textContent = texto;
    avisoVisible.hidden = false;
    window.clearTimeout(relojAviso);
    relojAviso = window.setTimeout(() => {
      avisoVisible.hidden = true;
    }, 1900);
  }

  function rotular(numero: string, nombre: string): void {
    decir(`${numero}: ${nombre}.`);
    rotulo?.replaceChildren(el('span', 'bondi-rotulo-cuadra-numero', numero), el('span', 'bondi-rotulo-cuadra-nombre', nombre));
  }
  function rotularPiso(): void {
    const texto = PISOS[pisoDe(mundo).id];
    if (texto) rotular(`${MARCADOR.piso(mundo.piso + 1, TOTAL)} · ${texto.lugar}`, texto.verso);
  }

  /** El rótulo se ve al entrar al piso y en el ascensor; lo decide la fase, no un reloj aparte. */
  function mostrarRotulo(): void {
    const ascensor = mundo.fase === 'ascensor';
    const entra = mundo.fase === 'lista' && mundo.quedan === mundo.plano.total;
    const seVe = (estado === 'jugando' || estado === 'pausa') && (ascensor || entra);
    if (rotulo && rotulo.hidden === seVe) rotulo.hidden = !seVe;
    const escena = ascensor ? 'ascensor' : 'piso';
    if (document.body.dataset.savoyEscena !== escena) document.body.dataset.savoyEscena = escena;
  }

  // ---- La tarjeta del final ------------------------------------------------------------------

  function boton(texto: string, clase: string, alTocar: () => void): HTMLButtonElement {
    const b = el('button', clase, texto);
    b.type = 'button';
    b.addEventListener('click', alTocar);
    return b;
  }

  function tarjetaFinal(): void {
    const ganada = mundo.fase === 'ganado';
    const { puntos, piso } = mundo;
    const texto = PISOS[pisoDe(mundo).id]!;
    // Una partida que arrancó por la mitad no anota marca: no es la misma cuenta.
    const entera = desdePiso === 0;
    const vieja = marcaGuardada();
    const esMarca = entera && puntos > vieja;
    if (esMarca) guardar(CLAVE_MARCA, String(puntos));
    pintado = '';
    const titulo = ganada ? GANASTE.titulo : PERDISTE.titulo;
    const marca = esMarca ? '' : entera ? CUENTA.marca(vieja) : CUENTA.sinMarca;

    // La imagen se arma ya: cuando toquen "Compartí", el archivo tiene que estar en la mano.
    let archivo: File | null = null;
    pintarCuadro(pincel!, taller, mundo, { quieto: quietud.matches });
    const pantalla = document.createElement('canvas');
    pantalla.width = ANCHO;
    pantalla.height = ALTO;
    pantalla.getContext('2d')?.drawImage(canvas!, 0, 0);
    void dibujarInvaders({
      juego: CASETE.titulo,
      titulo,
      puntos,
      rotuloPuntos: MARCADOR.puntos,
      oleada: MARCADOR.piso(piso + 1, TOTAL),
      canta: `«${texto.verso}»`,
      marca,
      bichos: CUENTA.comidas(mundo.comidas),
      marcaNueva: esMarca ? CUENTA.sello : null,
      pantalla,
      sitio: location.host + location.pathname,
      escala: 2,
      disco: '--disco-bang-bang-estas-liquidado-apoyo',
    })
      .then((b) => {
        if (b) archivo = new File([b], nombreArchivo('un-pacman-en-el-savoy'), { type: 'image/png' });
      })
      .catch(() => undefined);

    const { boton: compartir, salida } = botonCompartir(RESULTADO, () => ({
      texto: ganada ? RESULTADO.paraCompartirCompleta(puntos) : RESULTADO.paraCompartir(puntos, piso + 1),
      url: new URL(window.location.pathname, window.location.origin).href,
      archivo,
    }));
    compartir.className = 'secundario firma';

    const cabeza = el('h2', 'bondi-tarjeta-titulo', titulo);
    cabeza.id = 'tarjeta-titulo';
    const lineas = [
      ganada ? '' : PERDISTE.hasta(piso + 1, texto.lugar),
      `${CUENTA.redonditos(mundo.redonditos)} ${CUENTA.comidas(mundo.comidas)}`,
      marca,
    ].filter((l) => l !== '');
    const fila = el('div', 'bondi-tarjeta-botones');
    const otra = boton(RESULTADO.deNuevo, 'primario', () => empezar(0));
    const volver = el('a', 'secundario bondi-salir', RESULTADO.volver);
    volver.href = '/';
    fila.append(otra);
    if (!ganada && piso > 0) fila.append(boton(RESULTADO.seguirDesde(piso + 1), 'secundario', () => empezar(piso)));
    fila.append(compartir, volver);

    const piezas: HTMLElement[] = [cabeza];
    if (esMarca) piezas.push(el('p', 'savoy-sello', CUENTA.sello));
    piezas.push(...lineas.map((l) => el('p', 'bondi-tarjeta-linea', l)), fila, salida);
    tarjeta!.replaceChildren(...piezas);
    tarjeta!.hidden = false;
    otra.focus({ preventScroll: true });
    decir([titulo, CUENTA.puntos(puntos), ...lineas, ...(esMarca ? [`${CUENTA.sello}.`] : [])].join(' '));
  }

  // ---- El sonido -------------------------------------------------------------------------------

  /** El tramo que se pidió y todavía no arrancó. */
  let tramoPendiente: Tramo | null = null;
  function tocarTramo(cual: string): void {
    if (ENTERO) tramoPendiente = audio.partes?.[cual] ?? null;
    else if (PEDAZO) tocarTema(PEDAZO);
  }
  function callarTema(seg: number): void {
    tramoPendiente = null;
    cortarTema(seg);
  }
  function sostenerTramo(): void {
    if (tramoPendiente && tocarParte(tramoPendiente)) tramoPendiente = null;
    latirTema();
  }

  let despierto = false;
  function despertar(): void {
    if (despierto) return;
    despierto = true;
    // Antes de cualquier espera: en un iPhone el permiso sale de este mismo toque.
    if (ENTERO) prepararEntero(ENTERO);
    void despertarSalida().then(() => {
      armarSonido();
      if (!ENTERO && PEDAZO) void cargarTema(PEDAZO);
    });
  }

  const botonSonido = $('sonido') as HTMLButtonElement | null;
  const pintarSonido = (): void => {
    if (botonSonido) botonSonido.textContent = estaCallado() ? SELLOS.conSonido : SELLOS.sinSonido;
  };
  callar(guardado(CLAVE_SONIDO) === 'no');
  pintarSonido();
  botonSonido?.addEventListener('click', () => {
    callar(!estaCallado());
    guardar(CLAVE_SONIDO, estaCallado() ? 'no' : 'si');
    pintarSonido();
  });

  /** Una corchea de música cada tantos cuadros del mundo: con la pausa se calla sola. */
  function llevarElCompas(): void {
    if (mundo.fase !== 'jugando' && mundo.fase !== 'lista') return;
    const n = Math.floor((mundo.cuadro - arranqueDeMusica) / CORCHEA);
    if (n === compas) return;
    compas = n;
    tocarCompas(n, mundo.fase === 'jugando' && mundo.hambre > 0);
  }
  let arranqueDeMusica = 0;
  function musicaDesdeElPrincipio(): void {
    arranqueDeMusica = mundo.cuadro;
    compas = -1;
  }

  // ---- Empezar, parar, seguir --------------------------------------------------------------------

  const botonPausa = $('pausa') as HTMLButtonElement | null;
  function ponerEstado(nuevo: Estado): void {
    estado = nuevo;
    document.body.dataset.savoy = nuevo;
    if (botonPausa) {
      botonPausa.hidden = !(nuevo === 'jugando' || nuevo === 'pausa');
      botonPausa.textContent = nuevo === 'pausa' ? SELLOS.seguir : SELLOS.pausa;
    }
  }

  let yaDijoHambre = false;
  function empezar(piso: number): void {
    despertar();
    callarTema(0.2);
    desdePiso = piso;
    mundo = crearMundo(hotel, semillaNueva(), piso);
    sobra = 0;
    antes = 0;
    pintado = '';
    pedido = null;
    yaDijoHambre = false;
    musicaDesdeElPrincipio();
    tarjeta!.hidden = true;
    if (avisoVisible) avisoVisible.hidden = true;
    ponerEstado('jugando');
    rotularPiso();
    canvas!.focus({ preventScroll: true });
    medir();
    document.querySelector('.bondi-fichin')?.scrollIntoView({ block: 'start', behavior: 'auto' });
  }

  function pausar(si: boolean): void {
    if (si && estado === 'jugando') {
      ponerEstado('pausa');
      soltar();
      callarTema(0.1);
      avisar(SELLOS.enPausa);
      // En pausa el cartel se queda: es lo que dice por qué está todo quieto.
      window.clearTimeout(relojAviso);
    } else if (!si && estado === 'pausa') {
      ponerEstado('jugando');
      antes = 0;
      if (avisoVisible) avisoVisible.hidden = true;
      decir(SELLOS.sigue);
    }
  }

  // ---- Lo que pasó en el cuadro -------------------------------------------------------------------

  function atender(eventos: readonly Evento[]): void {
    for (const e of eventos) {
      if (e === 'redondito') mascar(mundo.redonditos);
      else sonar(e);
      switch (e) {
        case 'ojo':
          if (!yaDijoHambre) avisar(AVISOS.hambre);
          yaDijoHambre = true;
          break;
        case 'come':
          avisar(BANG[Math.min(mundo.seguidas, BANG.length) - 1]!);
          break;
        case 'golpe':
          avisar(AVISOS.tocaron(mundo.vidas));
          if (!quietud.matches) navigator.vibrate?.(60);
          break;
        case 'asomaMono':
        case 'mono':
        case 'monoPaga':
        case 'ficha':
          avisar(AVISOS[e]);
          break;
        case 'ascensor': {
          const ultimo = mundo.piso + 1 >= TOTAL;
          rotular(ultimo ? ASCENSOR.azotea : ASCENSOR.rotulo, QUIENES[pisoDe(mundo).quien] ?? '');
          if (avisoVisible) avisoVisible.hidden = true;
          tocarTramo(pisoDe(mundo).id);
          break;
        }
        case 'piso':
          callarTema(0.4);
          musicaDesdeElPrincipio();
          rotularPiso();
          break;
      }
    }
  }

  // ---- El cuadro -------------------------------------------------------------------------------

  function cuadro(ahora: number): void {
    window.requestAnimationFrame(cuadro);
    const dt = antes === 0 ? 0 : Math.min(0.1, (ahora - antes) / 1000);
    antes = ahora;
    if (estado === 'jugando') {
      const jugado = jugarTiempo(mundo, pedido, sobra, dt);
      sobra = jugado.sobra;
      atender(jugado.eventos);
      llevarElCompas();
      if (mundo.fase === 'terminado' || mundo.fase === 'ganado') {
        ponerEstado('fin');
        soltar();
        // Al ganar, el tema sigue hasta el final atrás de la tarjeta; al perder, entra el suyo.
        if (mundo.fase === 'terminado') tocarTramo('perdiste');
        tarjetaFinal();
      }
    }
    sostenerTramo();
    pintarCuadro(pincel!, taller, mundo, { quieto: quietud.matches });
    actualizarMarcador();
    mostrarRotulo();
  }

  // ---- El mando ----------------------------------------------------------------------------------

  /** Un toque en el ascensor lo apura, pero no el dedo que venía corriendo. */
  function apurarElAscensor(): boolean {
    if (estado !== 'jugando' || mundo.fase !== 'ascensor' || mundo.espera > ESPERA.ascensor - 50) return false;
    apurar(mundo);
    return true;
  }

  const TECLAS: Readonly<Record<string, Dir>> = {
    ArrowUp: 0, KeyW: 0, ArrowLeft: 1, KeyA: 1, ArrowDown: 2, KeyS: 2, ArrowRight: 3, KeyD: 3,
  };
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'KeyP' || e.code === 'Escape') {
      if (!e.repeat) pausar(estado === 'jugando');
      return;
    }
    const enBoton = e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement;
    if ((e.code === 'Enter' || e.code === 'Space') && !enBoton && apurarElAscensor()) {
      e.preventDefault();
      return;
    }
    const d = TECLAS[e.code];
    if (d === undefined || (estado !== 'jugando' && estado !== 'pausa')) return;
    e.preventDefault();
    if (estado === 'pausa') pausar(false);
    pedido = d;
  });

  const flechas = [...(cruz?.querySelectorAll('.savoy-flecha') ?? [])];
  function marcarFlecha(d: Dir | null): void {
    flechas.forEach((f, i) => f.classList.toggle('savoy-flecha--apretada', i === d));
  }

  let dedo: number | null = null;
  let desdeX = 0;
  let desdeY = 0;
  function soltar(): void {
    dedo = null;
    marcarFlecha(null);
  }

  function apoyar(e: PointerEvent, donde: HTMLElement): boolean {
    if (estado === 'pausa') pausar(false);
    if (estado !== 'jugando') return false;
    e.preventDefault();
    if (apurarElAscensor()) return false;
    try {
      donde.setPointerCapture(e.pointerId);
    } catch {
      /* un puntero que ya se fue */
    }
    // El dedo nuevo manda: con dos pulgares, el último que se apoyó.
    dedo = e.pointerId;
    desdeX = e.clientX;
    desdeY = e.clientY;
    return true;
  }

  // La cruz: la dirección sale de dónde está el dedo contra el medio, y se puede correr.
  function leerCruz(e: PointerEvent): void {
    const r = cruz!.getBoundingClientRect();
    const d = rumbo(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2), 10);
    if (d === null) return;
    pedido = d;
    marcarFlecha(d);
  }
  cruz?.addEventListener('pointerdown', (e) => {
    if (apoyar(e, cruz)) leerCruz(e);
  });
  cruz?.addEventListener('pointermove', (e) => {
    if (e.pointerId === dedo) leerCruz(e);
  });

  // El arrastre sobre el laberinto: cada tirón es un pedido, sin levantar el dedo.
  canvas.addEventListener('pointerdown', (e) => {
    apoyar(e, canvas);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerId !== dedo) return;
    const d = rumbo(e.clientX - desdeX, e.clientY - desdeY, 12);
    if (d === null) return;
    pedido = d;
    marcarFlecha(d);
    desdeX = e.clientX;
    desdeY = e.clientY;
  });
  for (const donde of [cruz, canvas]) {
    donde?.addEventListener('contextmenu', (e) => e.preventDefault());
    for (const fin of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
      donde?.addEventListener(fin, (e) => {
        if ((e as PointerEvent).pointerId === dedo) soltar();
      });
    }
  }

  // ---- Los sellos ----------------------------------------------------------------------------------

  botonPausa?.addEventListener('click', () => {
    pausar(estado === 'jugando');
    // El foco vuelve al juego: si se queda en el sello, el espacio lo aprieta otra vez.
    if (estado === 'jugando') canvas.focus({ preventScroll: true });
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return;
    pausar(true);
    callarTema(0.1);
  });
  $('jugar')?.addEventListener('click', () => empezar(0));

  window.addEventListener('resize', medir);
  window.addEventListener('orientationchange', medir);
  ponerEstado('portada');
  medir();
  actualizarMarcador();
  window.requestAnimationFrame(cuadro);

  if (import.meta.env.DEV) {
    // Para mirar el juego sin jugarlo entero: solo en desarrollo, no llega a lo publicado.
    (window as unknown as { savoy: unknown }).savoy = { mundo: () => mundo, estado: () => estado, tramo: () => parteQueSuena(), empezar, pedir: (d: Dir | null) => (pedido = d) };
  }
}

arrancar();

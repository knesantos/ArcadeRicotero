/**
 * La isla de "Alien Duce invaders" (`D-96`, `UX-41`).
 *
 * Tres trabajos y ninguno más, como la del plataformas: **escuchar** el mando (la tira o el
 * teclado), **pasarle el tiempo** al mundo (`invaders/mundo.ts`, que decide todo) y
 * **mostrar** lo que quedó: el área la pinta `invaders/pintor.ts`, y lo que se lee —el
 * marcador, el rótulo de oleada, los avisos, la tarjeta— va en HTML, con el texto de
 * `invaders/copy.ts`.
 *
 * **La tira** (`UX-41` §1) es relativa: el dedo que se corre lleva la nave tanto como se
 * corrió (el ancho de la tira es el ancho del campo), y mientras está apoyado, dispara. La
 * nave va a su velocidad, aunque el dedo vaya más rápido.
 *
 * **El sonido** (`invaders/sonido.ts`) se despierta en el toque de `Jugá`, que es el único lugar
 * donde un navegador deja sonar algo: los efectos en 8 bits, la marcha y *Alien Duce* de fondo
 * (`D-96` punto 2). Nada de eso es un aviso único: todo tiene su par a la vista.
 *
 * No se escribe nada con `innerHTML`, como en el resto de las islas.
 */

import { despertarSalida } from '../lib/audio/contexto.ts';
import { leerPaleta } from '../lib/bondi/tintas.ts';
import { AVISOS, CAMBIO, CASETE, GANASTE, JEFE, MARCA, MARCADOR, OLEADAS, PERDISTE, PORTADA, RESULTADO, SELLOS } from '../lib/invaders/copy.ts';
import {
  ANCHO,
  ANCHO_NAVE,
  ALTO,
  ESPERA,
  crearMundo,
  multiplicador,
  jugarTiempo,
  type Curva,
  type Evento,
  type Mando,
  type Mundo,
} from '../lib/invaders/mundo.ts';
import { cortarFondo, crearFondo, pasoDelFondo, pedirFondo, seguirFondo } from '../lib/invaders/fondo.ts';
import { armarTaller, pintarCuadro, pintarNaveSuelta, type Hoja, type Taller } from '../lib/invaders/pintor.ts';
import {
  armarSonido,
  caer,
  callar,
  cargarTema,
  cortarTema,
  estaCallado,
  latirTema,
  marchar,
  prepararEntero,
  sonar,
  suenaElTema,
  suspenderTema,
  tocarParte,
  tocarTema,
} from '../lib/invaders/sonido.ts';
import { nombreArchivo } from '../lib/tarjeta/plan.ts';
import { botonCompartir } from './compartir.ts';
import { dibujarInvaders } from './tarjeta-invaders.ts';

type Estado = 'portada' | 'jugando' | 'pausa' | 'fin';

const CLAVE_MARCA = 'fichin.invaders.marca';
const CLAVE_SONIDO = 'fichin.invaders.sonido';

interface AudioDelJuego {
  /** El tema entero, si el sitio lo tiene. */
  readonly entero: string | null;
  /** El pedazo de diez segundos, el repuesto. */
  readonly pedazo: string;
}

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
  const sembrado = $('curva-invaders');
  const tarjeta = $('tarjeta');
  if (!canvas || !tubo || !sembrado || !tarjeta) return;

  const pincel = canvas.getContext('2d', { alpha: false });
  const paleta = leerPaleta((nombre) => getComputedStyle(document.documentElement).getPropertyValue(nombre));
  if (!pincel || !paleta) {
    tarjeta.replaceChildren(el('p', 'bondi-tarjeta-linea', PORTADA.sinDibujo));
    return;
  }
  pincel.imageSmoothingEnabled = false;

  const curva = JSON.parse(sembrado.textContent ?? '{}') as Curva;
  const audio = JSON.parse($('audio-invaders')?.textContent ?? '{}') as Partial<AudioDelJuego>;
  const ENTERO = audio.entero ?? null;
  const PEDAZO = audio.pedazo ?? null;
  const TOTAL = curva.oleadas.length;

  const fabrica = (ancho: number, alto: number): Hoja => {
    const lienzo = document.createElement('canvas');
    lienzo.width = ancho;
    lienzo.height = alto;
    const p = lienzo.getContext('2d')!;
    p.imageSmoothingEnabled = false;
    return { lienzo, pincel: p, ancho, alto };
  };
  const taller: Taller = armarTaller(paleta, fabrica);
  const quietud = window.matchMedia('(prefers-reduced-motion: reduce)');

  // ---- Lo que cambia ---------------------------------------------------------------------

  let estado: Estado = 'portada';
  let mundo: Mundo = crearMundo(curva, semillaNueva());
  let sobra = 0;
  let antes = 0;
  const mando: Mando = { izquierda: false, derecha: false, disparo: false, hacia: null };
  const teclado = { izquierda: false, derecha: false, disparo: false };
  /** Adónde lleva el dedo a la nave, en píxeles del área; `null` sin dedo apoyado. */
  let objetivo: number | null = null;
  let dedoX = 0;
  let dedo: number | null = null;

  /** Cada partida, una semilla: el mundo es puro, pero dos partidas no tienen por qué ser iguales. */
  function semillaNueva(): number {
    return (Date.now() & 0x7fffffff) | 1;
  }

  // ---- El tamaño del área (`UX-41` §2: escalas enteras) ---------------------------------

  function medir(): void {
    const disponible = Math.max(160, tubo!.clientWidth - 8);
    const tope = window.innerHeight >= 800 ? 3 : 2;
    const entera = Math.min(tope, Math.floor(disponible / ANCHO));
    const escala = entera >= 2 ? entera : Math.max(1, disponible / ANCHO);
    canvas!.style.width = `${ANCHO * escala}px`;
    canvas!.style.height = `${ALTO * escala}px`;
  }

  // ---- El marcador -----------------------------------------------------------------------

  const hudPuntos = $('hud-puntos');
  const hudPor = $('hud-por');
  const hudVidas = $('hud-vidas');
  const hudNaves = $('hud-naves');
  const hudMarca = $('hud-marca');
  const hudOleada = $('hud-oleada');
  const marcador = $('marcador');
  let pintado = '';

  function marcaGuardada(): number {
    return Number(guardado(CLAVE_MARCA) ?? '0') || 0;
  }

  function actualizarMarcador(): void {
    const por = multiplicador(mundo.racha);
    const firma = `${mundo.vidas}|${mundo.puntos}|${mundo.indice}|${por}|${mundo.jefe ? 'j' : ''}`;
    if (firma === pintado) return;
    pintado = firma;
    if (hudPuntos) hudPuntos.textContent = String(mundo.puntos).padStart(5, '0');
    if (hudPor) {
      hudPor.hidden = por === 1;
      hudPor.textContent = MARCADOR.por(por);
    }
    if (hudVidas) hudVidas.textContent = String(mundo.vidas);
    if (hudOleada) hudOleada.textContent = mundo.jefe ? JEFE.corto : `${mundo.indice + 1}/${TOTAL}`;
    if (hudMarca) hudMarca.textContent = String(Math.max(marcaGuardada(), 0));
    if (hudNaves) {
      const naves = Array.from({ length: Math.max(0, mundo.vidas) }, () => {
        const c = document.createElement('canvas');
        c.width = ANCHO_NAVE;
        c.height = 12;
        const p = c.getContext('2d');
        if (p) pintarNaveSuelta(p, taller);
        return c;
      });
      hudNaves.replaceChildren(...naves);
    }
    marcador?.setAttribute(
      'aria-label',
      mundo.jefe ? JEFE.dicho(mundo.vidas, mundo.puntos) : MARCADOR.dicho(mundo.vidas, mundo.puntos, mundo.indice + 1, TOTAL),
    );
  }

  // ---- Los avisos y el rótulo de la oleada ----------------------------------------------

  const avisoVisible = $('aviso-visible');
  const avisoLector = $('aviso-juego');
  const rotulo = $('rotulo-oleada');
  let relojAviso = 0;
  let relojRotulo = 0;

  /** Dice algo por el lector. Vacía antes: un `aria-live` no vuelve a leer un texto idéntico. */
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
    }, 2000);
  }

  /**
   * El número y el verso de la oleada que entra (`UX-41` §3.3): aparece y se va, sin fundido.
   * Después de la última viene el jefe.
   */
  function rotular(indice: number): void {
    const oleada = curva.oleadas[indice];
    const numero = oleada ? CAMBIO.entra(indice + 1, TOTAL) : JEFE.numero;
    const verso = oleada ? (OLEADAS[oleada.tema] ?? '') : JEFE.titulo;
    if (avisoLector) avisoLector.textContent = oleada ? `${numero}: ${verso}.` : `${numero} ${verso}.`;
    if (!rotulo) return;
    rotulo.replaceChildren(el('span', 'bondi-rotulo-cuadra-numero', numero), el('span', 'bondi-rotulo-cuadra-nombre', verso));
    rotulo.hidden = false;
    window.clearTimeout(relojRotulo);
    relojRotulo = window.setTimeout(() => {
      rotulo.hidden = true;
    }, ((ESPERA.cambio + ESPERA.entrada) / 60) * 1000 + 200);
  }

  // ---- La tarjeta ------------------------------------------------------------------------

  const sellos = $('sellos');
  const botonPausa = $('pausa') as HTMLButtonElement | null;

  function boton(texto: string, clase: string, alTocar: () => void): HTMLButtonElement {
    const b = el('button', clase, texto);
    b.type = 'button';
    b.addEventListener('click', alTocar);
    return b;
  }

  function tarjetaFinal(): void {
    const ganada = mundo.fase === 'ganado';
    const puntos = mundo.puntos;
    const oleada = mundo.indice + 1;
    const bichos = mundo.abatidos;
    const conJefe = mundo.jefe !== null;
    // La marca se guarda en el momento del fin, no en el toque de un botón (`UX-41` §3.7).
    const vieja = marcaGuardada();
    const esMarca = puntos > vieja;
    if (esMarca) guardar(CLAVE_MARCA, String(puntos));
    pintado = '';

    // La tarjeta se dibuja ya, con la última pantalla tal cual quedó: cuando toquen "Compartí",
    // el archivo tiene que estar en la mano (`compartir.ts`).
    const temaFinal = curva.oleadas[mundo.indice]?.tema ?? '';
    let archivo: File | null = null;
    // El último cuadro se pinta antes de copiarlo: la tarjeta muestra cómo terminó, no el anterior.
    pintarCuadro(pincel!, taller, mundo, { quieto: quietud.matches });
    const pantalla = document.createElement('canvas');
    pantalla.width = ANCHO;
    pantalla.height = ALTO;
    pantalla.getContext('2d')?.drawImage(canvas!, 0, 0);
    void dibujarInvaders({
      juego: CASETE.titulo,
      titulo: ganada ? GANASTE.titulo : PERDISTE.titulo,
      puntos,
      rotuloPuntos: MARCADOR.puntos,
      oleada: conJefe ? JEFE.lugar : MARCADOR.oleada(oleada, TOTAL),
      // La línea que canta (`CNT-43` §4): la bajada del casete si llegó a la séptima o la limpió;
      // si no, el verso de la oleada donde cayó.
      canta: ganada || oleada === TOTAL ? CASETE.baja : `«${OLEADAS[temaFinal] ?? ''}»`,
      marca: MARCA.marca(Math.max(vieja, puntos)),
      bichos: PERDISTE.bichos(bichos),
      marcaNueva: esMarca ? MARCA.sello : null,
      pantalla,
      sitio: location.host + location.pathname,
    })
      .then((b) => {
        if (b) archivo = new File([b], nombreArchivo('alien-duce-invaders'), { type: 'image/png' });
      })
      .catch(() => undefined);

    const { boton: compartir, salida } = botonCompartir(RESULTADO, () => ({
      texto: ganada
        ? RESULTADO.paraCompartirCompleta(puntos)
        : conJefe
          ? RESULTADO.paraCompartirJefe(bichos)
          : RESULTADO.paraCompartirCorta(bichos, oleada),
      url: new URL(window.location.pathname, window.location.origin).href,
      archivo,
    }));
    compartir.className = 'secundario firma';

    const titulo = el('h2', 'bondi-tarjeta-titulo', ganada ? GANASTE.titulo : PERDISTE.titulo);
    titulo.id = 'tarjeta-titulo';
    const tema = temaFinal;
    // La racha se cuenta si llegó a multiplicar: antes de eso no dice nada.
    const racha = multiplicador(mundo.mejorRacha) > 1 ? [PERDISTE.racha(mundo.mejorRacha)] : [];
    const lineas = ganada
      ? [GANASTE.jefe, GANASTE.puntos(puntos), PERDISTE.bichos(bichos), ...racha]
      : [
          ...(mundo.motivo === 'invasion' ? [conJefe ? AVISOS.bajoElJefe : AVISOS.bajaron] : []),
          conJefe ? PERDISTE.hastaElJefe : PERDISTE.hasta(oleada, OLEADAS[tema] ?? ''),
          PERDISTE.bichos(bichos),
          ...racha,
          PERDISTE.puntos(puntos),
        ];
    lineas.push(esMarca ? MARCA.marcaNueva : MARCA.marca(vieja));

    const fila = el('div', 'bondi-tarjeta-botones');
    const otra = boton(RESULTADO.deNuevo, 'primario', empezar);
    const volver = el('a', 'secundario bondi-salir', RESULTADO.volver);
    volver.href = '/';
    fila.append(otra, compartir, volver);

    const piezas: HTMLElement[] = [titulo];
    if (esMarca) piezas.push(el('p', 'invaders-sello', MARCA.sello));
    piezas.push(...lineas.map((l) => el('p', 'bondi-tarjeta-linea', l)), fila, salida);
    tarjeta!.replaceChildren(...piezas);
    tarjeta!.hidden = false;
    otra.focus({ preventScroll: true });
    if (avisoLector) avisoLector.textContent = lineas.join(' ');
  }

  // ---- El sonido -------------------------------------------------------------------------

  /** El audio se despierta adentro del toque de `Jugá`, que es el único lugar donde se puede. */
  let despierto = false;
  function despertar(): void {
    if (despierto) return;
    despierto = true;
    // El `<audio>` del tema se habilita acá, antes de cualquier espera: en un iPhone el permiso
    // del toque no pasa a través de una promesa.
    if (ENTERO) prepararEntero(ENTERO);
    void despertarSalida().then(() => {
      armarSonido();
      if (!ENTERO && PEDAZO) void cargarTema(PEDAZO);
    });
  }

  /** La música: el tema entero o, si no arranca en cinco segundos, el pedazo (`invaders/fondo.ts`). */
  const fondo = crearFondo(!!ENTERO);

  /** Arranca el tema desde el principio del tramo; si todavía no puede, lo prueba cada cuadro. */
  function arrancarTema(): void {
    cortarTema(0.1);
    pedirFondo(fondo);
  }

  /** Lo llama cada cuadro de juego: arranca lo pendiente y sostiene el tramo o el pedazo. */
  function sostenerTema(): void {
    const orden = pasoDelFondo(fondo, suenaElTema());
    if (orden === 'entero' && tocarParte(curva.suena)) fondo.pendiente = false;
    if (orden === 'cargar' && PEDAZO) void cargarTema(PEDAZO);
    if (orden === 'pedazo' && PEDAZO) tocarTema(PEDAZO);
    if (!fondo.repuesto) latirTema();
  }

  function callarTema(seg: number): void {
    cortarFondo(fondo);
    cortarTema(seg);
  }

  const botonSonido = $('sonido') as HTMLButtonElement | null;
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

  // ---- Empezar, parar, seguir ------------------------------------------------------------

  function ponerEstado(nuevo: Estado): void {
    estado = nuevo;
    document.body.dataset.invaders = nuevo;
    // El sello de sonido se ve siempre, también antes de jugar y en la tarjeta (`US-13` criterio 6);
    // el de pausa, solo mientras se juega.
    if (sellos) sellos.hidden = false;
    if (botonPausa) {
      botonPausa.hidden = !(nuevo === 'jugando' || nuevo === 'pausa');
      botonPausa.textContent = nuevo === 'pausa' ? SELLOS.seguir : SELLOS.pausa;
    }
  }

  function empezar(): void {
    despertar();
    mundo = crearMundo(curva, semillaNueva());
    sobra = 0;
    antes = 0;
    pintado = '';
    tarjeta!.hidden = true;
    rachaDicha = false;
    chapaDicha = false;
    abollaDicha = false;
    // El aviso de la partida anterior no sigue en esta.
    if (avisoVisible) avisoVisible.hidden = true;
    ponerEstado('jugando');
    rotular(0);
    arrancarTema();
    canvas!.focus({ preventScroll: true });
    // El área y la tira a la vista: en un teléfono es lo que se mira y lo que se toca.
    document.querySelector('.bondi-fichin')?.scrollIntoView({ block: 'start', behavior: 'auto' });
  }

  function pausar(si: boolean): void {
    if (si && estado === 'jugando') {
      ponerEstado('pausa');
      avisar(SELLOS.enPausa);
      soltarDedo();
      // El tema entero se para donde iba; el pedazo, que dura diez segundos, vuelve a empezar.
      if (fondo.repuesto) callarTema(0.1);
      else suspenderTema(true);
    } else if (!si && estado === 'pausa') {
      ponerEstado('jugando');
      antes = 0;
      if (fondo.repuesto) seguirFondo(fondo);
      else suspenderTema(false);
      if (avisoVisible) avisoVisible.hidden = true;
      decir(SELLOS.sigue);
    }
  }

  // ---- Lo que pasó en el cuadro ----------------------------------------------------------

  /** Si en esta partida ya se explicó la racha: se dice una vez, la primera que sube. */
  let rachaDicha = false;
  /** Lo mismo con la chapa del jefe. */
  let chapaDicha = false;
  /** Y con el bondi que pasa. */
  let abollaDicha = false;

  function atender(eventos: readonly Evento[]): void {
    for (const e of eventos) {
      if (e === 'marcha') marchar(mundo.formacion.pasos, suenaElTema());
      else if (e === 'cae') caer(mundo.racha);
      else sonar(e);
      switch (e) {
        case 'golpe':
          // En los teléfonos que vibran, la nave rota también se siente en la mano.
          if (!quietud.matches) navigator.vibrate?.(60);
          if (mundo.vidas > 0) avisar(AVISOS.tocaron(mundo.vidas));
          break;
        case 'racha':
          if (!rachaDicha) avisar(AVISOS.racha);
          rachaDicha = true;
          break;
        case 'invasion':
          avisar(mundo.jefe ? AVISOS.bajoElJefe : AVISOS.bajaron);
          break;
        case 'chapa':
          if (!chapaDicha) avisar(AVISOS.chapa);
          chapaDicha = true;
          break;
        case 'abolla':
          if (!abollaDicha) avisar(AVISOS.abolla);
          abollaDicha = true;
          break;
        case 'limpia':
          rotular(mundo.indice + 1);
          break;
        default:
          break;
      }
    }
  }

  // ---- El cuadro -------------------------------------------------------------------------

  const tiraNave = $('tira-nave') as HTMLCanvasElement | null;
  const tira = $('tira');
  const pincelTira = tiraNave?.getContext('2d') ?? null;
  if (pincelTira) {
    pincelTira.imageSmoothingEnabled = false;
    pintarNaveSuelta(pincelTira, taller);
  }

  function correrEstampa(): void {
    if (!tiraNave || !tira) return;
    const util = tira.clientWidth - 48;
    const fraccion = (mundo.nave.x + ANCHO_NAVE / 2 - ANCHO / 2) / (ANCHO - ANCHO_NAVE);
    tiraNave.style.transform = `translateX(${Math.round(fraccion * util)}px)`;
  }

  /**
   * La sacudida: con la nave rota, el área se corre un pixel nativo para un lado y para el otro
   * durante un quinto de segundo. Con movimiento reducido no hay.
   */
  const SACUDIDA = 12;
  let corrida = 0;
  function sacudir(): void {
    const van = ESPERA.golpe - mundo.espera;
    const si = estado === 'jugando' && mundo.fase === 'golpeado' && van < SACUDIDA && !quietud.matches;
    const ahora = si ? (Math.floor(van / 3) % 2 === 0 ? 1 : -1) : 0;
    if (ahora === corrida) return;
    corrida = ahora;
    canvas!.style.transform = ahora === 0 ? '' : `translateX(${(ahora * canvas!.clientWidth) / ANCHO}px)`;
  }

  function cuadro(ahora: number): void {
    window.requestAnimationFrame(cuadro);
    const dt = antes === 0 ? 0 : Math.min(0.1, (ahora - antes) / 1000);
    antes = ahora;

    if (estado === 'jugando') {
      mando.izquierda = teclado.izquierda;
      mando.derecha = teclado.derecha;
      mando.disparo = teclado.disparo || dedo !== null;
      mando.hacia = objetivo;
      const jugado = jugarTiempo(mundo, mando, sobra, dt);
      sobra = jugado.sobra;
      atender(jugado.eventos);
      sostenerTema();
      // Al perder, la música se corta en el golpe; al ganar, se va cuando cae el jefe (`UX-41` §3.5).
      if (jugado.eventos.includes('invasion') || (jugado.eventos.includes('golpe') && mundo.vidas === 0)) callarTema(0.15);
      if (jugado.eventos.includes('derrumbe')) callarTema(0.4);
      if (mundo.fase === 'terminado' || mundo.fase === 'ganado') {
        callarTema(0.15);
        ponerEstado('fin');
        soltarDedo();
        tarjetaFinal();
      }
    }

    pintarCuadro(pincel!, taller, mundo, { quieto: quietud.matches });
    actualizarMarcador();
    sacudir();
    correrEstampa();
  }

  // ---- El teclado ------------------------------------------------------------------------

  const TECLAS: Readonly<Record<string, 'izquierda' | 'derecha' | 'disparo'>> = {
    ArrowLeft: 'izquierda',
    KeyA: 'izquierda',
    ArrowRight: 'derecha',
    KeyD: 'derecha',
    Space: 'disparo',
  };

  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyP' || e.code === 'Escape') {
      if (estado === 'jugando') pausar(true);
      else if (estado === 'pausa') pausar(false);
      return;
    }
    const cual = TECLAS[e.code];
    if (!cual) return;
    if (estado === 'pausa') pausar(false);
    if (estado !== 'jugando') return;
    // Un botón enfocado toma su espacio: la barra dispara solo con el foco en el juego.
    if (e.code === 'Space' && e.target instanceof HTMLButtonElement) return;
    e.preventDefault();
    teclado[cual] = true;
  });
  window.addEventListener('keyup', (e) => {
    const cual = TECLAS[e.code];
    if (cual) teclado[cual] = false;
  });
  window.addEventListener('blur', () => {
    teclado.izquierda = teclado.derecha = teclado.disparo = false;
    soltarDedo();
  });

  // ---- La tira: el dedo que se corre mueve, el apoyado dispara ---------------------------

  function soltarDedo(): void {
    dedo = null;
    objetivo = null;
    tira?.classList.remove('invaders-tira--apoyada');
  }

  if (tira) {
    tira.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (estado === 'pausa') pausar(false);
      if (estado !== 'jugando' || dedo !== null) return;
      try {
        tira.setPointerCapture(e.pointerId);
      } catch {
        /* un puntero que ya se fue */
      }
      dedo = e.pointerId;
      dedoX = e.clientX;
      objetivo = mundo.nave.x + ANCHO_NAVE / 2;
      tira.classList.add('invaders-tira--apoyada');
    });
    tira.addEventListener('pointermove', (e) => {
      if (e.pointerId !== dedo || objetivo === null) return;
      // Ganancia 1 : 1: el ancho de la tira es el ancho del campo (`UX-41` §1).
      const ganancia = ANCHO / Math.max(1, tira.clientWidth);
      objetivo = Math.max(ANCHO_NAVE / 2, Math.min(ANCHO - ANCHO_NAVE / 2, objetivo + (e.clientX - dedoX) * ganancia));
      dedoX = e.clientX;
    });
    for (const fin of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
      tira.addEventListener(fin, (e) => {
        if (e.pointerId === dedo) soltarDedo();
      });
    }
    tira.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  // Volvé a jugar tocando el área cuando la tarjeta está arriba (`UX-41` §3.9).
  canvas.addEventListener('pointerup', () => {
    if (estado === 'fin') empezar();
  });

  // ---- Los sellos ------------------------------------------------------------------------

  botonPausa?.addEventListener('click', () => pausar(estado === 'jugando'));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pausar(true);
  });

  $('jugar')?.addEventListener('click', empezar);

  window.addEventListener('resize', medir);
  window.addEventListener('orientationchange', medir);
  medir();
  ponerEstado('portada');
  actualizarMarcador();
  window.requestAnimationFrame(cuadro);

  if (import.meta.env.DEV) {
    // Para mirar el juego sin jugarlo entero: solo en desarrollo, no llega a lo publicado.
    (window as unknown as { invaders: unknown }).invaders = {
      mundo: () => mundo,
      estado: () => estado,
      empezar,
      oleada: (i: number) => {
        mundo.indice = Math.max(0, i - 1);
        for (const b of mundo.bichos) b.vivo = false;
      },
    };
  }
}

arrancar();

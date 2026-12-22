/**
 * La isla de "Último bondi a Finisterre" (`D-94`).
 *
 * Tres trabajos y ninguno más: **escuchar** el mando (tres teclas en pantalla, o el teclado),
 * **pasarle el tiempo** al mundo (`bondi/mundo.ts`, que es el que decide todo) y **mostrar** lo
 * que quedó: el área la pinta `bondi/pintor.ts` en el canvas, y lo que se lee —el marcador, los
 * avisos, las tarjetas— va en HTML, encima o al lado, con el texto de `bondi/copy.ts`.
 *
 * Acá no hay regla de juego. Si algo de esto falla, la partida se ve o se oye mal; lo que vale
 * un naipe o cuándo arranca el bondi está en el mundo, y lo juegan los tests.
 *
 * **Las cinemáticas** (`bondi/cine.ts`, `T-540`) son un estado más: antes de cada cuadra y al
 * final, la isla le pasa el tiempo a la función en vez de al mundo, y escribe la línea del
 * plano abajo del área. Se pasan de a un plano ("Seguí") o enteras ("Pasá de largo"). La
 * entrada se ve sola la primera vez; después "Jugá" va derecho a la vereda y la historia queda
 * en su botón. Con movimiento reducido cada plano se queda quieto hasta que se lo pasa.
 *
 * **El tema** suena por tramos, si el sitio lo tiene entero: el arranque en el menú (la portada,
 * después del primer toque, y las tarjetas de cuadra pasada y de vereda) y un tramo distinto en
 * cada cinemática; el del final sigue hasta que el tema termina, atrás de la tarjeta. Qué tramo
 * va dónde está en `bondi.json`. Durante la partida suena la música sintetizada, no el tema.
 *
 * **La pantalla completa** (`bondi/pantalla.ts`, `T-541`) es un modo de la página: en un teléfono
 * se entra con "Jugá", y en cualquier lado con su sello. La isla solo le pasa lo de verdad, mide
 * el área con la caja que el modo le deja y frena la partida cuando el mueble cambia de lugar.
 *
 * No se escribe nada con `innerHTML`, como en el resto de las islas.
 */

import { despertarSalida } from '../lib/audio/contexto.ts';
import { urlDeFragmento, urlDeRecorteBestia } from '../lib/audio/rutas-de-audio.ts';
import {
  abrirFuncion,
  armarTelon,
  cineAntesDe,
  pasarCuadro,
  pasarPlano,
  pintarPlano,
  planoDe,
  type Clip,
  type CualCine,
  type Funcion,
  type Telon,
} from '../lib/bondi/cine.ts';
import { AVISOS, CARTELES, CINE, CUADRAS, FINAL, MARCADOR, PASASTE, PERDISTE, PORTADA, RESULTADO, SELLOS } from '../lib/bondi/copy.ts';
import {
  ALTO,
  ALTO_ZUMBA,
  ANCHO_ZUMBA,
  PUNTOS,
  VIENTO_CICLO,
  crearMundo,
  jugarTiempo,
  segundosQueQuedan,
  type Evento,
  type Mando,
  type Mundo,
  type Nivel,
} from '../lib/bondi/mundo.ts';
import { armarNivel, type Banco, type Momento, type ParteDelTema } from '../lib/bondi/niveles.ts';
import { medidaEnElMueble, medidaEnPantalla, montarPantalla, type ModoDePantalla } from '../lib/bondi/pantalla.ts';
import { armarEscena, armarTaller, camaraDe, pintarCuadro, type Chispa, type Escena, type Hoja, type Taller } from '../lib/bondi/pintor.ts';
import {
  alimentarMusica,
  armarSonido,
  callar,
  cargarTema,
  cortarTema,
  estaCallado,
  latirTema,
  parteQueSuena,
  prepararEntero,
  sonar,
  suenaElTema,
  tocarParte,
  tocarTema,
} from '../lib/bondi/sonido.ts';
import { prepararMusica } from '../lib/audio/ocho-bits.ts';
import { leerPaleta, type Tinta } from '../lib/bondi/tintas.ts';
import { botonCompartir } from './compartir.ts';

type Estado = 'portada' | 'cine' | 'jugando' | 'pausa' | 'pasaste' | 'perdiste' | 'final';

const CLAVE_MARCA = 'fichin.bondi.marca';
const CLAVE_SONIDO = 'fichin.bondi.sonido';
/** Si la entrada ya se vio en este aparato: ahí "Jugá" va derecho a la vereda. */
const CLAVE_HISTORIA = 'fichin.bondi.historia';

/**
 * Los dos pedazos de «Gualicho» que el sitio ya tiene grabados: el riff de entrada (el fragmento
 * de "Adiviná el tema") y el verso del Zumba (el recorte del bestiario). Diez segundos cada uno.
 */
const PEDAZOS: Readonly<Record<Clip, string>> = {
  riff: urlDeFragmento('gualicho'),
  verso: urlDeRecorteBestia('el-zumba'),
};
/** Cuántos cuadros se espera a que un pedazo termine de bajar antes de dejarlo pasar. */
const ESPERA_DEL_PEDAZO = 150;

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
  const sembrado = $('banco-bondi');
  const tarjeta = $('tarjeta');
  if (!canvas || !tubo || !sembrado || !tarjeta) return;

  const pincel = canvas.getContext('2d', { alpha: false });
  const paleta = leerPaleta((nombre) => getComputedStyle(document.documentElement).getPropertyValue(nombre));
  if (!pincel || !paleta) {
    tarjeta.replaceChildren(el('p', 'bondi-tarjeta-linea', PORTADA.sinDibujo));
    return;
  }
  pincel.imageSmoothingEnabled = false;

  const banco = JSON.parse(sembrado.textContent ?? '{}') as Banco & { entero?: string | null };
  /** Dónde está el tema entero, o `null` si el sitio no lo tiene: ahí suenan los dos pedazos. */
  const ENTERO: string | null = banco.entero ?? null;
  /** El tramo del tema que se pidió y todavía no arrancó (falta el audio, o el primer toque). */
  let partePendiente: ParteDelTema | null = null;

  function pedirParte(momento: Momento): void {
    if (ENTERO && banco.partes?.[momento]) partePendiente = banco.partes[momento];
  }
  const niveles: Nivel[] = banco.niveles.map(armarNivel);
  if (niveles.length === 0) return;

  const fabrica = (ancho: number, alto: number): Hoja => {
    const lienzo = document.createElement('canvas');
    lienzo.width = ancho;
    lienzo.height = alto;
    const p = lienzo.getContext('2d')!;
    p.imageSmoothingEnabled = false;
    return { lienzo, pincel: p, ancho, alto };
  };
  const taller: Taller = armarTaller(paleta, fabrica, CARTELES);

  const quietud = window.matchMedia('(prefers-reduced-motion: reduce)');

  // ---- Lo que cambia ---------------------------------------------------------------------

  let estado: Estado = 'portada';
  let indice = 0;
  let mundo: Mundo = crearMundo(niveles[0]!);
  let ancho = 0;
  let escena: Escena | null = null;
  let camara: number | null = null;
  let sobra = 0;
  let antes = 0;
  let destello = 0;
  let chispas: Chispa[] = [];
  const mando: Mando = { izquierda: false, derecha: false, salto: false };
  const teclado: Mando = { izquierda: false, derecha: false, salto: false };
  const dedos: Mando = { izquierda: false, derecha: false, salto: false };
  /** Una partida grabada, para mirar el juego entero sin jugarlo. Solo la arma el desarrollo. */
  let guion: { traza: readonly Mando[]; i: number; pasos: number } | null = null;

  // Las cinemáticas: lo armado para pintarlas, la que se está viendo, y qué pasa cuando termina.
  let telon: Telon | null = null;
  let funcion: Funcion | null = null;
  let alTerminarCine: (() => void) | null = null;
  let sobraCine = 0;
  /** El pedazo del tema que este plano pidió y todavía no arrancó. */
  let pedazoPendiente: string | null = null;
  /** El último plano del final, que se queda de fondo atrás de la tarjeta. */
  let fondo: Funcion | null = null;

  // ---- El tamaño del área ----------------------------------------------------------------

  /** La pantalla completa. Se monta más abajo, cuando ya están las teclas y la pausa. */
  let modo: ModoDePantalla | null = null;

  function medir(): void {
    const dpr = window.devicePixelRatio || 1;
    // En el modo, el tubo mide lo que la hoja le deja y el área lo llena; en el mueble es al
    // revés: el tubo mide lo que mide el área, y el tope lo pone la ventana.
    const medida = modo?.enElModo()
      ? medidaEnPantalla(tubo!.clientWidth, tubo!.clientHeight, dpr)
      : medidaEnElMueble(tubo!.clientWidth, { ancho: window.innerWidth, alto: window.innerHeight }, dpr);
    canvas!.style.width = `${medida.ancho}px`;
    canvas!.style.height = `${medida.alto}px`;
    if (medida.nativo === ancho && escena) return;
    ancho = medida.nativo;
    canvas!.width = ancho;
    canvas!.height = ALTO;
    pincel!.imageSmoothingEnabled = false;
    escena = armarEscena(taller, mundo.nivel, ancho);
    telon = armarTelon(niveles, ancho);
    camara = null;
  }

  // ---- El marcador -----------------------------------------------------------------------

  const hudVidas = $('hud-vidas');
  const hudPuntos = $('hud-puntos');
  const hudReloj = $('hud-reloj');
  const hudNaipes = $('hud-naipes');
  const hudCuenta = $('hud-naipes-cuenta');
  const marcador = $('marcador');
  let pintado = '';

  function actualizarMarcador(): void {
    const segundos = segundosQueQuedan(mundo);
    const naipes = mundo.naipes.filter(Boolean).length;
    const firma = `${mundo.vidas}|${mundo.puntos}|${mundo.naipes.join('')}|${segundos}`;
    if (firma === pintado) return;
    pintado = firma;
    if (hudVidas) hudVidas.textContent = String(mundo.vidas);
    if (hudPuntos) hudPuntos.textContent = String(mundo.puntos).padStart(5, '0');
    if (hudReloj) {
      hudReloj.textContent = `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, '0')}`;
      hudReloj.classList.toggle('bondi-valor--apura', segundos <= 15 && estado === 'jugando');
    }
    if (hudCuenta) hudCuenta.textContent = `${naipes}/5`;
    if (hudNaipes) {
      [...hudNaipes.children].forEach((casilla, i) => casilla.classList.toggle('bondi-naipe--tenido', mundo.naipes[i] === true));
    }
    marcador?.setAttribute('aria-label', MARCADOR.dicho(mundo.vidas, mundo.puntos, naipes, segundos));
  }

  // ---- Los avisos y el rótulo de la cuadra -----------------------------------------------

  const avisoVisible = $('aviso-visible');
  const avisoLector = $('aviso-juego');
  const rotuloCuadra = $('rotulo-cuadra');
  let relojAviso = 0;
  let relojRotulo = 0;

  function avisar(texto: string): void {
    if (avisoLector) avisoLector.textContent = texto;
    if (!avisoVisible) return;
    avisoVisible.textContent = texto;
    avisoVisible.hidden = false;
    window.clearTimeout(relojAviso);
    relojAviso = window.setTimeout(() => {
      avisoVisible.hidden = true;
    }, 2200);
  }

  function rotularCuadra(): void {
    const cuadra = CUADRAS[indice];
    const numero = MARCADOR.cuadra(indice + 1, niveles.length);
    if (avisoLector && cuadra) avisoLector.textContent = `${numero}: ${cuadra.nombre}.`;
    if (!rotuloCuadra || !cuadra) return;
    rotuloCuadra.replaceChildren(el('span', 'bondi-rotulo-cuadra-numero', numero), el('span', 'bondi-rotulo-cuadra-nombre', cuadra.nombre));
    rotuloCuadra.hidden = false;
    window.clearTimeout(relojRotulo);
    relojRotulo = window.setTimeout(() => {
      rotuloCuadra.hidden = true;
    }, 2600);
  }

  // ---- Las tarjetas ----------------------------------------------------------------------

  const botonPausa = $('pausa') as HTMLButtonElement | null;
  const botonSonido = $('sonido') as HTMLButtonElement | null;

  function mostrarTarjeta(titulo: string, lineas: readonly string[], botones: readonly HTMLElement[], salida?: HTMLElement): void {
    const cabeza = el('h2', 'bondi-tarjeta-titulo', titulo);
    cabeza.id = 'tarjeta-titulo';
    const fila = el('div', 'bondi-tarjeta-botones');
    fila.append(...botones);
    tarjeta!.replaceChildren(cabeza, ...lineas.map((l) => el('p', 'bondi-tarjeta-linea', l)), fila);
    if (salida) tarjeta!.append(salida);
    tarjeta!.hidden = false;
    const primero = botones[0];
    if (primero instanceof HTMLButtonElement) primero.focus({ preventScroll: true });
  }

  function boton(texto: string, clase: string, alTocar: () => void): HTMLButtonElement {
    const b = el('button', clase, texto);
    b.type = 'button';
    b.addEventListener('click', alTocar);
    return b;
  }

  function enlaceAlFichin(): HTMLAnchorElement {
    const a = el('a', 'secundario bondi-salir', RESULTADO.volver);
    a.href = '/';
    return a;
  }

  function direccion(): string {
    return new URL(window.location.pathname, window.location.origin).href;
  }

  function tarjetaDeCuadraPasada(): void {
    pedirParte('menu');
    const premio = mundo.enTecho ? PUNTOS.techo : PUNTOS.colgado;
    mostrarTarjeta(
      mundo.enTecho ? PASASTE.techo : PASASTE.colgado,
      [
        mundo.enTecho ? PASASTE.porElTecho(premio) : PASASTE.porColgarte(premio),
        PASASTE.porElReloj(mundo.premioReloj),
        PASASTE.llevas(mundo.puntos),
      ],
      [
        boton(PASASTE.seguir, 'primario', () => {
          const sigue = indice + 1;
          const trae = mundo;
          const cual = cineAntesDe(sigue);
          if (cual) abrirCine(cual, () => empezarCuadra(sigue, trae));
          else empezarCuadra(sigue, trae);
        }),
      ],
    );
  }

  function tarjetaFinal(): void {
    const marcaVieja = Number(guardado(CLAVE_MARCA) ?? '0') || 0;
    const esMarca = mundo.puntos > marcaVieja;
    if (esMarca) guardar(CLAVE_MARCA, String(mundo.puntos));
    const puntos = mundo.puntos;
    const { boton: compartir, salida } = botonCompartir(RESULTADO, () => ({
      texto: RESULTADO.paraCompartirFinal(puntos),
      url: direccion(),
    }));
    mostrarTarjeta(
      FINAL.titulo,
      [FINAL.puntos(puntos), FINAL.birras(mundo.birras), esMarca ? FINAL.marcaNueva : FINAL.marca(marcaVieja)],
      [compartir, boton(RESULTADO.deNuevo, 'secundario', () => empezarCuadra(0, null)), enlaceAlFichin()],
      salida,
    );
  }

  function tarjetaDeVereda(): void {
    pedirParte('menu');
    const puntos = mundo.puntos;
    const cuadra = indice + 1;
    const marcaVieja = Number(guardado(CLAVE_MARCA) ?? '0') || 0;
    if (puntos > marcaVieja) guardar(CLAVE_MARCA, String(puntos));
    const { boton: compartir, salida } = botonCompartir(RESULTADO, () => ({
      texto: RESULTADO.paraCompartirVereda(puntos, cuadra),
      url: direccion(),
    }));
    mostrarTarjeta(
      PERDISTE.titulo,
      [PERDISTE.hasta(cuadra, CUADRAS[indice]?.nombre ?? ''), indice > 0 ? PERDISTE.puntosYSeguir(puntos) : PERDISTE.puntos(puntos)],
      // Desde la segunda cuadra se puede seguir donde se perdió: con tres vidas y los puntos en
      // cero, para que la marca siga siendo la de una noche entera. La cinemática no se repite.
      // No lleva "Volvé al fichín": con cuatro botones no entra en un teléfono, y el enlace ya
      // está arriba de todo.
      indice > 0
        ? [
            boton(PERDISTE.desdeAca, 'primario', () => empezarCuadra(cuadra - 1, null)),
            boton(RESULTADO.deNuevo, 'secundario', () => empezarCuadra(0, null)),
            compartir,
          ]
        : [boton(RESULTADO.deNuevo, 'primario', () => empezarCuadra(0, null)), compartir, enlaceAlFichin()],
      salida,
    );
  }

  // ---- Empezar, parar, seguir ------------------------------------------------------------

  const cineMando = $('cine-mando');
  const cineTexto = $('cine-texto');
  const botonHistoria = $('historia') as HTMLButtonElement | null;

  function ponerEstado(nuevo: Estado): void {
    estado = nuevo;
    document.body.dataset.bondi = nuevo;
    const seJuega = nuevo === 'jugando' || nuevo === 'pausa';
    if (cineMando) cineMando.hidden = nuevo !== 'cine';
    if (botonPausa) {
      botonPausa.hidden = !seJuega;
      botonPausa.textContent = nuevo === 'pausa' ? SELLOS.seguir : SELLOS.pausa;
    }
    pintado = '';
  }

  function empezarCuadra(cual: number, trae: Mundo | null): void {
    indice = cual;
    mundo = crearMundo(niveles[indice]!, trae ? { vidas: trae.vidas, puntos: trae.puntos, birras: trae.birras } : {});
    escena = armarEscena(taller, mundo.nivel, ancho);
    camara = null;
    chispas = [];
    destello = 0;
    sobra = 0;
    funcion = null;
    fondo = null;
    pedazoPendiente = null;
    partePendiente = null;
    cortarTema();
    tarjeta!.hidden = true;
    ponerEstado('jugando');
    rotularCuadra();
    canvas!.focus({ preventScroll: true });
  }

  // ---- Las cinemáticas -------------------------------------------------------------------

  /** Escribe la línea del plano que empieza, y deja pedido su pedazo del tema si trae uno. */
  function mostrarPlano(): void {
    if (!funcion) return;
    const plano = planoDe(funcion);
    const linea = CINE.planos[plano.id];
    if (cineTexto) cineTexto.textContent = linea;
    if (avisoLector) avisoLector.textContent = linea;
    // Con el tema entero, la función ya trae su tramo: los pedazos sueltos son el repuesto.
    if (plano.suena && !ENTERO) pedazoPendiente = PEDAZOS[plano.suena];
  }

  function abrirCine(cual: CualCine, alTerminar: () => void): void {
    funcion = abrirFuncion(cual);
    alTerminarCine = alTerminar;
    fondo = null;
    sobraCine = 0;
    pedazoPendiente = null;
    pedirParte(cual);
    tarjeta!.hidden = true;
    if (avisoVisible) avisoVisible.hidden = true;
    if (rotuloCuadra) rotuloCuadra.hidden = true;
    ponerEstado('cine');
    mostrarPlano();
    $('cine-seguir')?.focus({ preventScroll: true });
  }

  function cerrarCine(): void {
    const vista = funcion;
    const sigue = alTerminarCine;
    funcion = null;
    alTerminarCine = null;
    pedazoPendiente = null;
    if (vista?.cual === 'intro') {
      guardar(CLAVE_HISTORIA, 'vista');
      if (botonHistoria) botonHistoria.hidden = false;
    }
    if (vista?.cual === 'final') {
      // El último plano se queda atrás de la tarjeta, y el tema termina de sonar solo.
      const ultimo = vista.planos.length - 1;
      fondo = { ...vista, plano: ultimo, cuadro: vista.planos[ultimo]!.cuadros - 1, terminada: false };
    } else {
      partePendiente = null;
      cortarTema(0.6);
    }
    if (avisoLector) avisoLector.textContent = CINE.fin;
    sigue?.();
  }

  /** "Seguí": el plano que sigue, ya. */
  function seguirCine(): void {
    if (estado !== 'cine' || !funcion) return;
    pasarPlano(funcion);
    if (funcion.terminada) cerrarCine();
    else mostrarPlano();
  }

  /** "Pasá de largo": la función entera. */
  function pasarCine(): void {
    if (estado !== 'cine' || !funcion) return;
    cerrarCine();
  }

  /** Un cuadro de pantalla de una cinemática: le pasa el tiempo, hace sonar lo pedido y la pinta. */
  function cuadroDeCine(dt: number): void {
    if (!funcion || !telon) return;
    if (!quietud.matches) {
      sobraCine = Math.min(0.1, sobraCine + dt);
      const pasos = Math.min(3, Math.floor(sobraCine * 60));
      sobraCine -= pasos / 60;
      for (let i = 0; i < pasos && funcion && !funcion.terminada; i++) {
        if (pasarCuadro(funcion) && !funcion.terminada) mostrarPlano();
      }
      if (funcion.terminada) {
        cerrarCine();
        return;
      }
    }
    if (pedazoPendiente) {
      // El pedazo puede estar bajando todavía: se prueba cada cuadro, y si tarda mucho, pasa.
      if (tocarTema(pedazoPendiente) || funcion.cuadro > ESPERA_DEL_PEDAZO) pedazoPendiente = null;
    }
    if (!suenaElTema() && !partePendiente) alimentarMusica(false);
    pintarPlano(pincel!, taller, telon, funcion, quietud.matches);
  }

  function pausar(si: boolean): void {
    if (si && estado === 'jugando') {
      ponerEstado('pausa');
      avisar(SELLOS.enPausa);
    } else if (!si && estado === 'pausa') {
      ponerEstado('jugando');
      antes = 0;
      if (avisoVisible) avisoVisible.hidden = true;
    }
  }

  // ---- Lo que salpica --------------------------------------------------------------------

  function chispa(x: number, y: number, vx: number, vy: number, vida: number, tinta: Tinta, tam = 1): void {
    if (chispas.length < 90) chispas.push({ x, y, vx, vy, vida, tinta, tam });
  }

  function rafaga(x: number, y: number, cuantas: number, tintas: readonly Tinta[], fuerza: number): void {
    for (let i = 0; i < cuantas; i++) {
      const ang = (i / cuantas) * Math.PI * 2 + mundo.cuadro;
      chispa(x, y, Math.cos(ang) * fuerza, Math.sin(ang) * fuerza - 0.6, 22 + (i % 3) * 5, tintas[i % tintas.length]!, 1 + (i % 2));
    }
  }

  function atender(eventos: readonly Evento[], puntosAntes: number): void {
    const z = mundo.zumba;
    const cx = z.x + ANCHO_ZUMBA / 2;
    const pies = z.y + ALTO_ZUMBA;
    for (const e of eventos) {
      sonar(e);
      switch (e) {
        case 'salto':
          chispa(cx - 4, pies - 1, -0.5, -0.2, 12, 'baldosa-luz');
          chispa(cx + 3, pies - 1, 0.5, -0.2, 12, 'baldosa-luz');
          break;
        case 'rebote':
          rafaga(cx, pies, 6, ['blanco', 'rojo-luz'], 0.9);
          break;
        case 'birra':
          rafaga(cx, z.y + 6, 5, ['espuma', 'ambar-luz'], 0.8);
          break;
        case 'naipe':
          rafaga(cx, z.y + 6, 8, ['blanco', 'rojo'], 1);
          break;
        case 'full':
          rafaga(cx, z.y + 6, 16, ['blanco', 'rojo', 'amarillo'], 1.5);
          avisar(AVISOS.full);
          break;
        case 'faso':
          rafaga(cx, z.y + 8, 8, ['humo', 'yerba'], 0.7);
          avisar(AVISOS.faso);
          break;
        case 'gualicho':
          rafaga(cx, z.y + 8, 12, ['violeta-luz', 'amarillo'], 1.2);
          avisar(AVISOS.gualicho);
          break;
        case 'pisa':
          rafaga(cx, pies, 6, ['gris', 'blanco'], 0.9);
          break;
        case 'golpe':
        case 'pozo':
          rafaga(cx, z.y + 8, 10, ['rojo-luz', 'blanco'], 1.3);
          break;
        case 'fueguito':
          rafaga(cx, pies - 12, 10, ['fuego-luz', 'fuego'], 1);
          avisar(AVISOS.fueguito);
          break;
        case 'bocina':
          avisar(AVISOS.bocina);
          break;
        case 'colgado':
        case 'techo':
          rafaga(cx, z.y + 4, 16, ['amarillo', 'blanco', 'rojo-luz'], 1.6);
          break;
        case 'seFue':
          avisar(AVISOS.seFue);
          break;
        case 'rayo':
          destello = 1;
          break;
        case 'viento':
          // Se dice una vez por cuadra: después se aprende solo.
          if (mundo.cuadro < VIENTO_CICLO) avisar(AVISOS.viento);
          break;
        case 'amor':
          avisar(AVISOS.amor);
          break;
        default:
          break;
      }
    }
    const ganados = mundo.puntos - puntosAntes;
    if (ganados > 0 && chispas.length < 96) {
      const tinta: Tinta = ganados >= 1000 ? 'amarillo' : ganados >= 500 ? 'blanco' : 'ambar-luz';
      chispas.push({ x: cx - 8, y: z.y - 8, vx: 0, vy: -0.45, vida: 46, tinta, tam: 1, texto: `+${ganados}` });
    }
  }

  function moverChispas(): void {
    const z = mundo.zumba;
    const b = mundo.bondi;
    if (estado === 'jugando') {
      // El polvo de la corrida y el humo del escape.
      if (mundo.fase === 'jugando' && z.enPiso && Math.abs(z.vx) > 70 && mundo.cuadro % 9 === 0) {
        chispa(z.x + (z.vx > 0 ? 0 : ANCHO_ZUMBA), z.y + ALTO_ZUMBA - 1, -Math.sign(z.vx) * 0.3, -0.25, 14, 'baldosa-luz');
      }
      if (b.estado === 'rueda' && mundo.cuadro % 5 === 0) {
        chispa(b.x - 5, mundo.nivel.pisoBondi - 5, -0.5, -0.45, 30, mundo.cuadro % 10 === 0 ? 'humo' : 'gris-sombra', 2);
      }
      if (b.estado === 'arranca' && mundo.cuadro % 8 === 0) chispa(b.x - 5, mundo.nivel.pisoBondi - 5, -0.3, -0.3, 22, 'gris-sombra', 2);
    }
    for (const c of chispas) {
      c.x += c.vx;
      c.y += c.vy;
      if (!c.texto) c.vy += 0.035;
      c.vida--;
    }
    chispas = chispas.filter((c) => c.vida > 0);
    if (destello > 0) destello = Math.max(0, destello - 0.07);
  }

  // ---- El cuadro -------------------------------------------------------------------------

  function cuadro(ahora: number): void {
    window.requestAnimationFrame(cuadro);
    if (!escena) return;
    const dt = antes === 0 ? 0 : Math.min(0.1, (ahora - antes) / 1000);
    antes = ahora;

    // El tramo pedido arranca apenas hay con qué; y el que suena se corta donde termina.
    if (partePendiente && tocarParte(partePendiente)) partePendiente = null;
    latirTema();

    if (estado === 'cine') {
      cuadroDeCine(dt);
      // Si la función terminó en este cuadro, lo que sigue ya cambió el estado: se pinta abajo.
      if ((estado as Estado) === 'cine') return;
    }
    if (estado === 'final' && fondo && telon) {
      // Atrás de la tarjeta del final, el último plano sigue vivo: el mar, y el corazón que late.
      if (!quietud.matches) fondo.total++;
      pintarPlano(pincel!, taller, telon, fondo, quietud.matches);
      actualizarMarcador();
      return;
    }

    if (estado === 'jugando') {
      mando.izquierda = teclado.izquierda || dedos.izquierda;
      mando.derecha = teclado.derecha || dedos.derecha;
      mando.salto = teclado.salto || dedos.salto;
      const puntosAntes = mundo.puntos;
      if (guion) {
        // Una partida grabada (solo en desarrollo): un paso del mundo por tecla de la traza.
        const eventos: Evento[] = [];
        for (let k = 0; k < guion.pasos && guion.i < guion.traza.length; k++) {
          eventos.push(...jugarTiempo(mundo, guion.traza[guion.i++]!, 0, 1 / 60).eventos);
        }
        if (guion.i >= guion.traza.length) guion = null;
        atender(eventos, puntosAntes);
      } else {
        const jugado = jugarTiempo(mundo, mando, sobra, dt);
        sobra = jugado.sobra;
        atender(jugado.eventos, puntosAntes);
      }
      moverChispas();
      alimentarMusica(mundo.bondi.estado === 'rueda' || mundo.amor.activo);
      if (mundo.fase === 'pasado') {
        if (indice + 1 >= niveles.length) {
          // La última cuadra no da tarjeta: da el final de la historia, y la tarjeta después.
          abrirCine('final', () => {
            ponerEstado('final');
            tarjetaFinal();
          });
          return;
        } else {
          ponerEstado('pasaste');
          tarjetaDeCuadraPasada();
        }
      } else if (mundo.fase === 'terminado') {
        ponerEstado('perdiste');
        tarjetaDeVereda();
      }
    } else if (estado !== 'pausa') {
      // En la portada y en las tarjetas el mundo está quieto, pero la noche sigue: el fuego,
      // la lluvia y las birras se mueven con la cuenta de cuadros, y nada más.
      mundo.cuadro++;
      moverChispas();
    }

    camara = camaraDe(mundo, ancho, camara);
    pintarCuadro(pincel!, taller, escena, mundo, camara, { destello, chispas, quieto: quietud.matches });
    actualizarMarcador();
  }

  // ---- El mando --------------------------------------------------------------------------

  const TECLAS_DEL_TECLADO: Readonly<Record<string, keyof Mando>> = {
    ArrowLeft: 'izquierda',
    KeyA: 'izquierda',
    ArrowRight: 'derecha',
    KeyD: 'derecha',
    ArrowUp: 'salto',
    KeyW: 'salto',
    Space: 'salto',
  };

  function pintarTecla(cual: keyof Mando, apretada: boolean): void {
    document.querySelector(`.bondi-tecla--${cual}`)?.classList.toggle('bondi-tecla--apretada', apretada);
  }

  window.addEventListener('keydown', (e) => {
    if (estado === 'cine') {
      // Escape la pasa entera; Enter, la barra o la flecha, de a un plano. Un botón enfocado
      // ya hace lo suyo con Enter y con la barra.
      if (e.code === 'Escape') pasarCine();
      else if ((e.code === 'Enter' || e.code === 'Space' || e.code === 'ArrowRight') && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        seguirCine();
      }
      return;
    }
    if (e.code === 'KeyP' || e.code === 'Escape') {
      if (estado === 'jugando') pausar(true);
      else if (estado === 'pausa') pausar(false);
      return;
    }
    const cual = TECLAS_DEL_TECLADO[e.code];
    if (!cual || (estado !== 'jugando' && estado !== 'pausa')) return;
    // Un botón enfocado toma su espacio: la barra salta solo cuando el foco está en el juego.
    if (e.code === 'Space' && e.target instanceof HTMLButtonElement) return;
    e.preventDefault();
    teclado[cual] = true;
    pintarTecla(cual, true);
  });
  window.addEventListener('keyup', (e) => {
    const cual = TECLAS_DEL_TECLADO[e.code];
    if (!cual) return;
    teclado[cual] = false;
    pintarTecla(cual, dedos[cual]);
  });
  // Las dos de caminar son una sola zona: el pulgar se corre de una a otra sin levantarse.
  const zonaCaminar = $('mando-caminar');
  const dedosEnCaminar = new Map<number, 'izquierda' | 'derecha'>();
  const dedosEnSalto = new Set<number>();

  /** Ninguna tecla queda apretada cuando la ventana se va o el mueble cambia de lugar. */
  function soltarTodas(): void {
    dedosEnCaminar.clear();
    dedosEnSalto.clear();
    for (const cual of ['izquierda', 'derecha', 'salto'] as const) {
      teclado[cual] = false;
      dedos[cual] = false;
      pintarTecla(cual, false);
    }
  }
  window.addEventListener('blur', soltarTodas);

  function ladoDelDedo(e: PointerEvent): 'izquierda' | 'derecha' {
    const caja = zonaCaminar!.getBoundingClientRect();
    return e.clientX < caja.left + caja.width / 2 ? 'izquierda' : 'derecha';
  }

  function repintarCaminar(): void {
    const lados = [...dedosEnCaminar.values()];
    dedos.izquierda = lados.includes('izquierda');
    dedos.derecha = lados.includes('derecha');
    pintarTecla('izquierda', dedos.izquierda || teclado.izquierda);
    pintarTecla('derecha', dedos.derecha || teclado.derecha);
  }

  if (zonaCaminar) {
    zonaCaminar.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try {
        zonaCaminar.setPointerCapture(e.pointerId);
      } catch {
        /* un puntero que ya se fue */
      }
      dedosEnCaminar.set(e.pointerId, ladoDelDedo(e));
      repintarCaminar();
    });
    zonaCaminar.addEventListener('pointermove', (e) => {
      if (!dedosEnCaminar.has(e.pointerId)) return;
      dedosEnCaminar.set(e.pointerId, ladoDelDedo(e));
      repintarCaminar();
    });
    for (const fin of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
      zonaCaminar.addEventListener(fin, (e) => {
        dedosEnCaminar.delete(e.pointerId);
        repintarCaminar();
      });
    }
    zonaCaminar.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  const teclaSalto = $('tecla-salto');
  if (teclaSalto) {
    teclaSalto.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try {
        teclaSalto.setPointerCapture(e.pointerId);
      } catch {
        /* un puntero que ya se fue */
      }
      dedosEnSalto.add(e.pointerId);
      dedos.salto = true;
      pintarTecla('salto', true);
    });
    for (const fin of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
      teclaSalto.addEventListener(fin, (e) => {
        dedosEnSalto.delete(e.pointerId);
        dedos.salto = dedosEnSalto.size > 0;
        pintarTecla('salto', dedos.salto || teclado.salto);
      });
    }
    teclaSalto.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  // ---- Los sellos ------------------------------------------------------------------------

  function pintarSonido(): void {
    if (!botonSonido) return;
    botonSonido.textContent = estaCallado() ? SELLOS.conSonido : SELLOS.sinSonido;
    botonSonido.setAttribute('aria-pressed', String(estaCallado()));
  }

  callar(guardado(CLAVE_SONIDO) === 'no');
  pintarSonido();
  botonSonido?.addEventListener('click', () => {
    callar(!estaCallado());
    guardar(CLAVE_SONIDO, estaCallado() ? 'no' : 'si');
    pintarSonido();
  });
  botonPausa?.addEventListener('click', () => pausar(estado === 'jugando'));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pausar(true);
    // Un `<audio>` sigue sonando con la pestaña escondida: el tema se corta, no se queda atrás.
    if (document.hidden) {
      partePendiente = null;
      cortarTema();
    }
  });

  // ---- La pantalla completa --------------------------------------------------------------

  const fichin = document.querySelector<HTMLElement>('.bondi-fichin');
  const selloAgrandar = $('agrandar') as HTMLButtonElement | null;
  const selloAchicar = $('achicar') as HTMLButtonElement | null;
  if (fichin && selloAgrandar && selloAchicar) {
    modo = montarPantalla({
      documento: document,
      ventana: window,
      orientacion: screen.orientation,
      fichin,
      agrandar: selloAgrandar,
      achicar: selloAchicar,
      // El mueble cambió de lugar con la partida andando: las teclas se sueltan y se frena.
      alCambiar: () => {
        soltarTodas();
        pausar(true);
        medir();
      },
    });
  }

  /** Donde se juega con el dedo, "Jugá" ya ocupa la ventana: nadie juega en un recuadro. */
  const conElDedo = window.matchMedia('(pointer: coarse)');
  function ocuparLaVentana(): void {
    if (conElDedo.matches) modo?.entrar();
  }

  // ---- La portada ------------------------------------------------------------------------

  /** El audio se despierta adentro del toque, que es el único lugar donde se puede. */
  let despierto = false;
  function despertar(): void {
    if (despierto) return;
    despierto = true;
    // El `<audio>` del tema se habilita acá, antes de cualquier espera: en un iPhone el permiso
    // del toque no pasa a través de una promesa.
    if (ENTERO) prepararEntero(ENTERO);
    prepararMusica();
    void despertarSalida().then(() => {
      armarSonido();
        // Sin el tema entero, los dos pedazos se piden recién acá: nadie los baja sin tocar.
      if (!ENTERO) {
        void cargarTema(PEDAZOS.riff);
        void cargarTema(PEDAZOS.verso);
      }
    });
  }

  // El menú: el arranque del tema, desde el primer toque adentro del juego. Antes no se puede
  // (ningún navegador deja sonar sin un toque) y afuera del juego nadie pidió música.
  const alPrimerToque = (): void => {
    fichin?.removeEventListener('pointerup', alPrimerToque);
    if (estado !== 'portada') return;
    despertar();
    pedirParte('menu');
  };
  fichin?.addEventListener('pointerup', alPrimerToque);

  function contarLaHistoria(): void {
    ocuparLaVentana();
    despertar();
    abrirCine('intro', () => empezarCuadra(0, null));
  }

  $('jugar')?.addEventListener('click', () => {
    // La primera vez, la historia va primero: es la que dice de qué se raja y cómo se juega.
    if (guardado(CLAVE_HISTORIA) !== 'vista') {
      contarLaHistoria();
      return;
    }
    ocuparLaVentana();
    despertar();
    empezarCuadra(0, null);
  });
  if (botonHistoria) {
    botonHistoria.hidden = guardado(CLAVE_HISTORIA) !== 'vista';
    botonHistoria.addEventListener('click', contarLaHistoria);
  }
  $('cine-seguir')?.addEventListener('click', seguirCine);
  $('cine-pasar')?.addEventListener('click', pasarCine);

  window.addEventListener('resize', medir);
  window.addEventListener('orientationchange', () => {
    // Al girar el teléfono las teclas cambian de lugar abajo de los dedos: se sueltan y se frena.
    soltarTodas();
    pausar(true);
    medir();
  });
  // En el modo la caja del área cambia sin que cambie la ventana: entra o sale la línea de la
  // cinemática, el sistema da su pantalla, la barra del navegador se esconde.
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => medir()).observe(tubo);
  medir();
  ponerEstado('portada');
  actualizarMarcador();
  window.requestAnimationFrame(cuadro);

  if (import.meta.env.DEV) {
    // Para mirar el juego sin jugarlo entero: solo en desarrollo, no llega a lo publicado.
    (window as unknown as { bondi: unknown }).bondi = {
      mundo: () => mundo,
      estado: () => estado,
      empezar: (cual: number) => empezarCuadra(cual, null),
      llevar: (x: number, y?: number) => {
        mundo.zumba.x = x;
        if (y !== undefined) mundo.zumba.y = y;
        mundo.zumba.vy = 0;
        camara = null;
      },
      teclado,
      /** Le pide la cuadra al piloto y la juega sola, a `pasos` cuadros del mundo por cuadro. */
      pilotar: async (pasos = 1) => {
        const { pilotear } = await import('../lib/bondi/piloto.ts');
        const corrida = pilotear(mundo, { punto: null }, (w) => w.fase === 'colgado');
        guion = { traza: corrida.traza, i: 0, pasos };
        return corrida.traza.length;
      },
      guion: () => (guion ? guion.traza.length - guion.i : 0),
      /** Abre una cinemática suelta; al terminar vuelve a la cuadra en la que estaba. */
      cine: (cual: CualCine) => abrirCine(cual, () => (cual === 'final' ? (ponerEstado('final'), tarjetaFinal()) : empezarCuadra(indice, null))),
      /** Lleva la cinemática abierta a un plano y a un cuadro, para mirarlo quieto. */
      plano: (cual: number, cuadro = 0) => {
        if (!funcion) return null;
        funcion.plano = Math.min(cual, funcion.planos.length - 1);
        funcion.cuadro = cuadro;
        mostrarPlano();
        return planoDe(funcion).id;
      },
      funcion: () => funcion,
      /** Qué tramo del tema suena y por qué segundo va. */
      tema: () => parteQueSuena(),
      /** Pide un tramo del tema suelto, para oírlo sin llegar hasta su momento. */
      parte: (momento: Momento) => {
        despertar();
        pedirParte(momento);
        return banco.partes?.[momento] ?? null;
      },
    };
  }
}

arrancar();

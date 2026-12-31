/**
 * La isla de la ficha de un tema: transportar, bajar solo, acomodar la letra a la pantalla y mostrar
 * cómo se hace un acorde.
 *
 * Todo depende de quién está mirando, así que no se pueden resolver en build:
 *
 *  · **Transportar** existe porque el que canta no siempre llega al tono del disco.
 *    Un cancionero que obliga a cantar en el tono original le pide al que entra que
 *    tenga la voz del Indio, y eso es un molinete cerrado (`D-14`).
 *  · **Bajar solo** existe porque cuando estás tocando tenés las dos manos ocupadas.
 *    Es la función de autoscroll de cualquier cancionero que se use de verdad.
 *  · **Partir los versos** al ancho que hay, con sus acordes encima (`pliegue.ts`, `D-128`).
 *  · **Tocar un acorde** abre la mano (`mano.ts`) con todas sus variantes (`D-127`), y cada una suena.
 *  · **El capo** que saca más cejillas, para el que recién arranca (`capo.ts`, `D-129`).
 *
 * Si el JavaScript no carga, la página sigue sirviendo: la letra y los acordes ya están
 * en el HTML, en el tono del disco. La isla agrega, no habilita (`D-02`).
 */

import { transportarTono } from '../lib/cancionero/acordes.ts';
import { guardarElegidos, guardarLectura, leerElegidos, leerLectura, TAMANOS } from '../lib/cancionero/aparato.ts';
import { conCapo, mejorCapo } from '../lib/cancionero/capo.ts';
import { armaloCon, CAPO, capoEn, ponerCapo, TEMA } from '../lib/cancionero/copy.ts';
import { fichaDeAcorde } from '../lib/cancionero/diagrama.ts';
import { partir, ubicar, type Celda, type Ubicada } from '../lib/cancionero/pliegue.ts';
import { posicionesDe } from '../lib/cancionero/posiciones.ts';
import { guardadoDelAparato } from '../lib/memoria.ts';
import { crearMano } from './mano.ts';

const tema = document.querySelector<HTMLElement>('.tema');
if (tema) {
  const tonoOriginal = tema.dataset.tono || null;
  const guardado = guardadoDelAparato();
  let lectura = leerLectura(guardado);
  const cancion = tema.querySelector<HTMLElement>('.cancion')!;

  // ---------------------------------------------------------------- transportar

  const versos = [...cancion.querySelectorAll<HTMLElement>('.verso')].map((nodo) => {
    const arriba = nodo.querySelector<HTMLElement>('.renglon-acordes, .renglon-anotado');
    return {
      nodo,
      celdas: JSON.parse(nodo.dataset.celdas ?? '[]') as Celda[],
      claseArriba: arriba?.className ?? '',
      abajo: nodo.querySelector('.renglon-letra')?.textContent ?? '',
    };
  });
  const grilla = [...tema.querySelectorAll<HTMLElement>('.acordes-del-tema li:not([data-capo])')].map((li) => ({
    li,
    original: li.querySelector<HTMLElement>('[data-acorde]')?.dataset.acorde ?? li.textContent ?? '',
  }));
  const salidaSemitonos = tema.querySelector<HTMLElement>('[data-semitonos]');
  const salidaTono = tema.querySelector<HTMLElement>('[data-tono-actual]');
  const botonDisco = tema.querySelector<HTMLButtonElement>('[data-tono-disco]');

  const botonCapo = tema.querySelector<HTMLButtonElement>('[data-capo] button');
  const usados = grilla.map((g) => g.original);

  let semitonos = 0;
  /** Lo pidió, y el traste que le toca al tono de ahora. Con el capo puesto suena igual y se hace más fácil. */
  let quiereCapo = false;
  let capo = 0;
  /** Cuánto se corren los dibujos y las cifras: lo que suena, menos lo que sube el capo. */
  const corrido = (): number => semitonos - capo;
  const tonoDeLaMano = (): string | null => transportarTono(tonoOriginal, corrido());
  const enLaMano = (original: string): string => conCapo([original], semitonos, tonoOriginal, capo)[0]!;

  /** El acorde abierto, con la cifra del disco: si se transporta, se mueve con el resto. */
  let abierto: string | null = null;

  const mano = crearMano(tema, () => {
    abierto = null;
    marcarAbierto();
  });

  /** Todas las apariciones del acorde abierto quedan marcadas: se ve dónde vuelve en el tema. */
  function marcarAbierto(): void {
    for (const b of tema!.querySelectorAll<HTMLElement>('button[data-acorde]')) {
      b.setAttribute('aria-expanded', String(b.dataset.acorde === abierto));
    }
  }

  /** Cuántos caracteres entran en un renglón con el tamaño de letra de ahora. */
  function columnas(): number {
    const regla = document.createElement('span');
    regla.style.cssText = 'position:absolute;visibility:hidden;white-space:pre';
    regla.textContent = 'M'.repeat(100);
    cancion.append(regla);
    const ancho = regla.getBoundingClientRect().width / 100;
    regla.remove();
    return ancho > 0 ? Math.max(12, Math.floor(cancion.clientWidth / ancho)) : Infinity;
  }

  /**
   * Un renglón de arriba con cada acorde tocable.
   *
   * No entran en el orden del tabulador: un tema tiene sesenta y serían sesenta paradas para llegar
   * al pie. Con el teclado se abren los mismos desde las fichas de arriba.
   */
  function renglonDeArriba(celdas: readonly Ubicada[], clase: string): HTMLElement {
    const renglon = document.createElement('div');
    renglon.className = clase;
    let col = 0;
    for (const c of celdas) {
      if (c.col > col) renglon.append(' '.repeat(c.col - col));
      renglon.append(c.original === null ? c.texto : acordeSuelto(c.original, c.texto));
      col = c.col + c.texto.length;
    }
    return renglon;
  }

  function pintarVersos(): void {
    const entran = columnas();
    const tonoAhora = tonoDeLaMano();
    for (const v of versos) {
      const nodos: HTMLElement[] = [];
      for (const t of partir(ubicar(v.celdas, corrido(), tonoAhora), v.abajo, entran)) {
        if (t.arriba.length > 0) nodos.push(renglonDeArriba(t.arriba, v.claseArriba));
        if (!t.abajo) continue;
        const letra = document.createElement('div');
        letra.className = 'renglon renglon-letra';
        letra.textContent = t.abajo;
        nodos.push(letra);
      }
      v.nodo.replaceChildren(...nodos);
    }
    marcarAbierto();
  }

  function acordeSuelto(original: string, acorde: string): Node {
    if (posicionesDe(acorde).length === 0) return document.createTextNode(acorde);
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'acorde-suelto';
    boton.dataset.acorde = original;
    boton.tabIndex = -1;
    boton.textContent = acorde;
    return boton;
  }

  function repintar(): void {
    const tonoAhora = transportarTono(tonoOriginal, semitonos);

    const conviene = mejorCapo(usados, semitonos, tonoOriginal);
    capo = quiereCapo && conviene ? conviene : 0;
    if (botonCapo) {
      botonCapo.parentElement!.hidden = conviene === null;
      if (conviene) {
        botonCapo.firstElementChild!.textContent = capoEn(conviene);
        botonCapo.lastElementChild!.textContent = capo > 0 ? CAPO.puesto : CAPO.facil;
        botonCapo.setAttribute('aria-label', ponerCapo(conviene));
      }
      botonCapo.setAttribute('aria-pressed', String(capo > 0));
    }

    pintarVersos();
    for (const { li, original } of grilla) {
      li.innerHTML = fichaDeAcorde(original, enLaMano(original));
    }
    marcarAbierto();
    if (abierto) mano.mostrar(enLaMano(abierto), capo);

    if (salidaSemitonos) {
      // El signo importa: "+2" y "−2" se leen de un vistazo, "2" no dice para dónde.
      const signo = semitonos > 0 ? `+${semitonos}` : `−${-semitonos}`;
      salidaSemitonos.textContent = semitonos === 0 ? (tonoOriginal ? '' : '0') : signo;
    }
    if (botonDisco) botonDisco.disabled = semitonos === 0;
    if (salidaTono && tonoAhora) salidaTono.textContent = tonoAhora;
  }

  for (const boton of tema.querySelectorAll<HTMLButtonElement>('[data-transportar]')) {
    boton.addEventListener('click', () => {
      // Se da la vuelta a la octava: más de doce semitonos es el mismo tono otra vez.
      semitonos = (((semitonos + Number(boton.dataset.transportar) + 6) % 12) + 12) % 12 - 6;
      repintar();
    });
  }

  botonDisco?.addEventListener('click', () => {
    semitonos = 0;
    repintar();
  });

  botonCapo?.addEventListener('click', () => {
    quiereCapo = !quiereCapo;
    repintar();
  });

  // ---------------------------------------------------------------- la letra a gusto

  const botonTablatura = tema.querySelector<HTMLButtonElement>('[data-tablatura]');
  const botonesTamano = [...tema.querySelectorAll<HTMLButtonElement>('[data-tamano]')];

  function acomodar(): void {
    cancion.style.fontSize = `${TAMANOS[lectura.tamano]}rem`;
    for (const b of botonesTamano) b.disabled = TAMANOS[lectura.tamano + Number(b.dataset.tamano)] === undefined;
    tema!.classList.toggle('sin-tablatura', !!botonTablatura && !lectura.tablatura);
    if (botonTablatura) {
      botonTablatura.textContent = lectura.tablatura ? TEMA.conTablatura : TEMA.tablatura;
      botonTablatura.setAttribute('aria-pressed', String(lectura.tablatura));
    }
  }

  function cambiarLectura(cambio: Partial<typeof lectura>): void {
    lectura = { ...lectura, ...cambio };
    guardarLectura(guardado, lectura);
    acomodar();
  }

  for (const boton of botonesTamano) {
    boton.addEventListener('click', () => {
      cambiarLectura({ tamano: lectura.tamano + Number(boton.dataset.tamano) });
      pintarVersos();
    });
  }
  botonTablatura?.addEventListener('click', () => cambiarLectura({ tablatura: !lectura.tablatura }));

  acomodar();
  repintar();
  cancion.classList.add('plegada');
  tema.querySelector<HTMLElement>('[data-lectura]')?.removeAttribute('hidden');

  // Girar el teléfono cambia cuánto entra. El alto no importa: la barra del navegador lo mueve sola.
  let anchoPintado = cancion.clientWidth;
  window.addEventListener('resize', () => {
    if (cancion.clientWidth === anchoPintado) return;
    anchoPintado = cancion.clientWidth;
    pintarVersos();
  });

  // ---------------------------------------------------------------- tu cancionero

  const botonSumar = tema.querySelector<HTMLButtonElement>('[data-sumar]');
  const enlaceArmar = tema.querySelector<HTMLAnchorElement>('[data-armar-con]');

  function pintarSumado(): void {
    if (!botonSumar || !enlaceArmar) return;
    const elegidos = leerElegidos(guardado);
    const esta = elegidos.includes(botonSumar.dataset.sumar!);
    botonSumar.setAttribute('aria-pressed', String(esta));
    botonSumar.textContent = esta ? TEMA.sumado : TEMA.suma;
    enlaceArmar.hidden = elegidos.length === 0;
    enlaceArmar.textContent = armaloCon(elegidos.length);
  }

  botonSumar?.addEventListener('click', () => {
    const slug = botonSumar.dataset.sumar!;
    const elegidos = leerElegidos(guardado);
    guardarElegidos(guardado, elegidos.includes(slug) ? elegidos.filter((s) => s !== slug) : [...elegidos, slug]);
    pintarSumado();
  });
  pintarSumado();
  // Volver con el botón de atrás trae la página congelada, con la cuenta vieja.
  window.addEventListener('pageshow', (e) => e.persisted && pintarSumado());

  // ---------------------------------------------------------------- tocar un acorde

  tema.addEventListener('click', (e) => {
    const boton = (e.target as Element).closest<HTMLElement>('button[data-acorde]');
    if (!boton) return;
    const original = boton.dataset.acorde!;
    if (original === abierto) {
      mano.cerrar();
      return;
    }
    abierto = original;
    marcarAbierto();
    mano.mostrar(enLaMano(original), capo, boton);
  });

  // ---------------------------------------------------------------- bajar solo

  const botonScroll = tema.querySelector<HTMLButtonElement>('[data-autoscroll]');
  const ritmo = tema.querySelector<HTMLElement>('[data-ritmo]');
  const salidaVelocidad = tema.querySelector<HTMLElement>('[data-velocidad-valor]');

  /** 1 es apenas un arrastre; 5 ya es rápido para un tema movido. */
  let velocidad = lectura.velocidad;
  if (salidaVelocidad) salidaVelocidad.textContent = String(velocidad);
  let andando = false;
  let ultimo = 0;
  /** El resto de píxel que sobra de cada cuadro: sin esto, a velocidad baja no se mueve. */
  let resto = 0;

  function paso(ahora: number): void {
    if (!andando) return;
    const delta = ultimo ? ahora - ultimo : 16;
    ultimo = ahora;

    // ~12 px por segundo por unidad de velocidad. Independiente de los Hz de la pantalla.
    const avance = (velocidad * 12 * delta) / 1000 + resto;
    const entero = Math.floor(avance);
    resto = avance - entero;

    const antes = window.scrollY;
    if (entero > 0) window.scrollBy(0, entero);

    // Llegó al final: se apaga solo en vez de quedar corriendo contra el tope.
    if (window.scrollY === antes && entero > 0) {
      detener();
      return;
    }
    requestAnimationFrame(paso);
  }

  /** Que la pantalla no se apague a mitad del tema: nadie la está tocando. */
  let despierta: WakeLockSentinel | null = null;
  async function desvelar(): Promise<void> {
    try {
      const candado = await navigator.wakeLock?.request('screen');
      if (!candado) return;
      if (andando && !despierta) despierta = candado;
      else await candado.release();
    } catch {
      // Batería baja o navegador que no lo tiene: baja igual.
    }
  }

  /** Mientras baja, el lugar del tono lo ocupa la velocidad: es lo único que se toca ahí. */
  function pintarAndando(): void {
    tema!.classList.toggle('bajando', andando);
    if (ritmo) ritmo.hidden = !andando;
    botonScroll?.setAttribute('aria-pressed', String(andando));
    if (botonScroll) botonScroll.textContent = andando ? TEMA.frena : TEMA.bajaSolo;
  }

  function arrancar(): void {
    andando = true;
    ultimo = 0;
    resto = 0;
    pintarAndando();
    void desvelar();
    requestAnimationFrame(paso);
  }

  function detener(): void {
    andando = false;
    pintarAndando();
    void despierta?.release().catch(() => {});
    despierta = null;
  }

  botonScroll?.addEventListener('click', () => (andando ? detener() : arrancar()));

  for (const boton of tema.querySelectorAll<HTMLButtonElement>('[data-velocidad]')) {
    boton.addEventListener('click', () => {
      velocidad = Math.min(6, Math.max(1, velocidad + Number(boton.dataset.velocidad)));
      if (salidaVelocidad) salidaVelocidad.textContent = String(velocidad);
      cambiarLectura({ velocidad });
    });
  }

  /**
   * Volver a la pestaña no tiene que tirarte al final del tema.
   *
   * `requestAnimationFrame` se congela cuando la pestaña deja de estar a la vista. Al
   * volver, el primer cuadro traería un `delta` de todo el tiempo que estuvo escondida
   * —minutos, si el que toca se fue a atender el teléfono— y el avance calculado con ese
   * delta manda la página al fondo de un salto. Se pone `ultimo` en cero para que el
   * primer cuadro después de volver mida desde ahí, y se vuelve a pedir el cuadro, que
   * si no la animación queda muerta con el botón diciendo "Frená".
   */
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || !andando) return;
    ultimo = 0;
    resto = 0;
    // El navegador suelta el candado al esconder la pestaña: hay que pedirlo de nuevo.
    despierta = null;
    void desvelar();
    requestAnimationFrame(paso);
  });

  // Si el que lee toca la pantalla para leer otra cosa, el scroll automático estorba.
  // Se frena solo ante cualquier gesto de scroll propio, que es lo que uno espera.
  // Los botones no cuentan: el toque en «Frená» frenaba acá y el clic que venía atrás arrancaba de vuelta.
  for (const evento of ['wheel', 'touchstart'] as const) {
    window.addEventListener(
      evento,
      (e) => {
        if (andando && !(e.target instanceof Element && e.target.closest('.herramientas, .mano'))) detener();
      },
      { passive: true },
    );
  }

  // `prefers-reduced-motion`: no se arranca solo nunca, pero el botón sigue estando.
  // Quien lo pide explícitamente lo tiene; lo que no hay es movimiento no pedido.
}

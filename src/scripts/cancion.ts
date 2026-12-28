/**
 * La isla de la ficha de un tema: transportar, bajar solo y mostrar cómo se hace un acorde.
 *
 * Las tres cosas dependen de quién está mirando, así que no se pueden resolver en build:
 *
 *  · **Transportar** existe porque el que canta no siempre llega al tono del disco.
 *    Un cancionero que obliga a cantar en el tono original le pide al que entra que
 *    tenga la voz del Indio, y eso es un molinete cerrado (`D-14`).
 *  · **Bajar solo** existe porque cuando estás tocando tenés las dos manos ocupadas.
 *    Es la función de autoscroll de cualquier cancionero que se use de verdad.
 *  · **Tocar un acorde** abre la mano (`mano.ts`) con todas sus variantes (`D-125`).
 *
 * Si el JavaScript no carga, la página sigue sirviendo: la letra y los acordes ya están
 * en el HTML, en el tono del disco. La isla agrega, no habilita (`D-02`).
 */

import { acordesEnTexto, transportar, transportarTono, renglonDeAcordes, type Marca } from '../lib/cancionero/acordes.ts';
import { fichaDeAcorde } from '../lib/cancionero/diagrama.ts';
import { posicionesDe } from '../lib/cancionero/posiciones.ts';
import { crearMano } from './mano.ts';

const tema = document.querySelector<HTMLElement>('.tema');
if (tema) {
  const tonoOriginal = tema.dataset.tono || null;

  // ---------------------------------------------------------------- transportar

  const renglones = [...tema.querySelectorAll<HTMLElement>('.renglon-acordes')];
  const grilla = [...tema.querySelectorAll<HTMLElement>('.acordes-del-tema li')].map((li) => ({
    li,
    original: li.querySelector<HTMLElement>('[data-acorde]')?.dataset.acorde ?? li.textContent ?? '',
  }));
  const salidaSemitonos = tema.querySelector<HTMLElement>('[data-semitonos]');
  const salidaTono = tema.querySelector<HTMLElement>('[data-tono-actual]');

  let semitonos = 0;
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

  /**
   * El renglón de acordes con cada acorde tocable, contando los mismos espacios que en build.
   *
   * No entran en el orden del tabulador: un tema tiene sesenta y serían sesenta paradas para llegar
   * al pie. Con el teclado se abren los mismos desde las fichas de arriba.
   */
  function pintarRenglon(renglon: HTMLElement, tonoAhora: string | null): void {
    const marcas = (JSON.parse(renglon.dataset.marcas ?? '[]') as Marca[]).sort((a, b) => a[1] - b[1]);
    const nodos = renglonDeAcordes(marcas, semitonos, tonoAhora).flatMap((c, i) => {
      const hueco = ' '.repeat(c.hueco);
      return [hueco, acordeSuelto(marcas[i]![0], c.acorde)];
    });
    renglon.replaceChildren(...nodos);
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

  /**
   * Los renglones donde el que transcribió escribió los acordes como texto (`D    G    RIFF`).
   * También se tocan y se transportan: si no, medio tema queda en el tono viejo.
   */
  const escritos = [...tema.querySelectorAll<HTMLElement>('.renglon-anotacion, .renglon-letra')].flatMap((renglon) => {
    const usados = grilla.map((g) => g.original);
    const trozos = acordesEnTexto(renglon.textContent ?? '', usados, renglon.matches('.renglon-letra'));
    return trozos ? [{ renglon, trozos }] : [];
  });

  function pintarEscritos(tonoAhora: string | null): void {
    for (const { renglon, trozos } of escritos) {
      // Un acorde que se alarga (`D` a `Eb`) le come un espacio al hueco que sigue, y al revés.
      let corrido = 0;
      renglon.replaceChildren(
        ...trozos.map((t) => {
          if (t.esAcorde) {
            const acorde = transportar(t.texto, semitonos, tonoAhora);
            corrido += acorde.length - t.texto.length;
            return acordeSuelto(t.texto, acorde);
          }
          if (!/^\s+$/.test(t.texto)) return document.createTextNode(t.texto);
          const largo = Math.max(1, t.texto.length - corrido);
          corrido -= t.texto.length - largo;
          return document.createTextNode(' '.repeat(largo));
        }),
      );
    }
  }

  function repintar(): void {
    const tonoAhora = transportarTono(tonoOriginal, semitonos);

    for (const renglon of renglones) pintarRenglon(renglon, tonoAhora);
    pintarEscritos(tonoAhora);
    for (const { li, original } of grilla) {
      li.innerHTML = fichaDeAcorde(original, transportar(original, semitonos, tonoAhora));
    }
    marcarAbierto();
    if (abierto) mano.mostrar(transportar(abierto, semitonos, tonoAhora));

    if (salidaSemitonos) {
      // El signo importa: "+2" y "-2" se leen de un vistazo, "2" no dice para dónde.
      salidaSemitonos.textContent = semitonos > 0 ? `+${semitonos}` : String(semitonos);
    }
    if (salidaTono && tonoAhora) salidaTono.textContent = tonoAhora;
  }

  for (const boton of tema.querySelectorAll<HTMLButtonElement>('[data-transportar]')) {
    boton.addEventListener('click', () => {
      // Se da la vuelta a la octava: más de doce semitonos es el mismo tono otra vez.
      semitonos = (((semitonos + Number(boton.dataset.transportar) + 6) % 12) + 12) % 12 - 6;
      repintar();
    });
  }

  repintar();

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
    mano.mostrar(transportar(original, semitonos, transportarTono(tonoOriginal, semitonos)), boton);
  });

  // ---------------------------------------------------------------- bajar solo

  const botonScroll = tema.querySelector<HTMLButtonElement>('[data-autoscroll]');
  const salidaVelocidad = tema.querySelector<HTMLElement>('[data-velocidad-valor]');

  /** 1 es apenas un arrastre; 5 ya es rápido para un tema movido. */
  let velocidad = 2;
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

  function arrancar(): void {
    andando = true;
    ultimo = 0;
    resto = 0;
    botonScroll?.setAttribute('aria-pressed', 'true');
    if (botonScroll) botonScroll.textContent = 'Frenar';
    requestAnimationFrame(paso);
  }

  function detener(): void {
    andando = false;
    botonScroll?.setAttribute('aria-pressed', 'false');
    if (botonScroll) botonScroll.textContent = 'Bajar solo';
  }

  botonScroll?.addEventListener('click', () => (andando ? detener() : arrancar()));

  for (const boton of tema.querySelectorAll<HTMLButtonElement>('[data-velocidad]')) {
    boton.addEventListener('click', () => {
      velocidad = Math.min(6, Math.max(1, velocidad + Number(boton.dataset.velocidad)));
      if (salidaVelocidad) salidaVelocidad.textContent = String(velocidad);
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
   * si no la animación queda muerta con el botón diciendo "Frenar".
   */
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || !andando) return;
    ultimo = 0;
    resto = 0;
    requestAnimationFrame(paso);
  });

  // Si el que lee toca la pantalla para leer otra cosa, el scroll automático estorba.
  // Se frena solo ante cualquier gesto de scroll propio, que es lo que uno espera.
  for (const evento of ['wheel', 'touchstart'] as const) {
    window.addEventListener(evento, () => andando && detener(), { passive: true });
  }

  // `prefers-reduced-motion`: no se arranca solo nunca, pero el botón sigue estando.
  // Quien lo pide explícitamente lo tiene; lo que no hay es movimiento no pedido.
}

/**
 * Pasá el teléfono (`D-121`): un aparato en la mesa y un pulsador por cabeza.
 *
 * Suena, alguien toca, la cinta se frena y le toca escribir. Si le erra queda afuera de ese
 * tema, el teléfono vuelve a la mesa y una cuenta regresiva larga de nuevo desde donde quedó.
 */
import { armarCasete, correrCasete, frenarCasete, ponerAvance, ponerContador } from '../../lib/tema/casete.ts';
import { PARTIDA } from '../../lib/tema/copy.ts';
import { MESA, VARIANTES } from '../../lib/tema/variantes/copy.ts';
import { acierta } from '../../lib/tema/buscador.ts';
import { armarCola } from '../../lib/tema/sin-fin.ts';
import { LARGO, SR, type Onda } from '../../lib/tema/variantes/cuentas.ts';
import { Aparato, fragmento } from '../../lib/tema/variantes/sonido.ts';
import { sonarEfecto } from '../../lib/audio/efectos.ts';
import { vibrarAcierto } from '../sacar-temas.ts';
import { el, armarBuscador, fichaDe, memoria, POZO, type Tema } from './comun.ts';
import { cabezal } from './partida.ts';

const PARA_GANAR = 5;
const PARA_ESCRIBIR = 20;
const LARGADA = 3;
const VUELVE = 5;
type Fase = 'espera' | 'cuenta' | 'suena' | 'escribe' | 'silencio' | 'revela' | 'final';

const aparato = new Aparato();
const zona = document.getElementById('partida')!;
let turno = 0;
let reloj = 0;

export function callarMesa(): void {
  turno++;
  window.clearInterval(reloj);
  aparato.parar();
}

export function armarMesa(alVolver: () => void): void {
  callarMesa();
  zona.className = 'pantalla sobre-tapa telefono';
  const elegir = el('div', 'mesa-cuantos');
  for (let n = 2; n <= 6; n++) {
    const b = el('button', 'mesa-cuanto', String(n));
    b.type = 'button';
    b.setAttribute('aria-label', MESA.jugadores(n));
    b.addEventListener('click', () => {
      aparato.despertar();
      jugarMesa(n, alVolver);
    });
    elegir.append(b);
  }
  const pasos = el('ol', 'mesa-reglas');
  for (const r of MESA.reglas(PARA_GANAR)) pasos.append(el('li', '', r));
  zona.replaceChildren(cabezal('mesa', alVolver), pasos, el('h2', 'mesa-pregunta', MESA.cuantos), elegir);
}

function jugarMesa(n: number, alVolver: () => void): void {
  callarMesa();
  const puntos = Array.from({ length: n }, () => 0);
  let cola = armarCola(POZO, Math.random, memoria.oidos()).reverse();
  let tema: Tema;
  let onda: Onda | null = null;
  let fase: Fase = 'espera';
  let afuera = new Set<number>();
  let errados: Tema[] = [];
  let donde = 0;

  const cab = cabezal('mesa', alVolver);
  const tablero = el('div', `t-tablero`);
  const centro = el('div', 'centro');
  const casete = armarCasete();
  const cartel = el('p', 'centro-cartel');
  cartel.setAttribute('aria-live', 'assertive');
  const numero = el('p', 'centro-numero');
  numero.setAttribute('aria-hidden', 'true');
  const largar = el('button', 'escuchar');
  largar.type = 'button';
  const otra = el('button', 'arriesgar', PARTIDA.rendirse);
  otra.type = 'button';
  otra.hidden = true;
  centro.append(casete, numero, cartel, largar, otra);

  const arriba = Math.floor(n / 2);
  const pulsadores = puntos.map((_, i) => {
    const b = el('button', `pulsador jug-${i + 1}`);
    b.type = 'button';
    const marcas = el('span', 'pulsador-puntos');
    b.append(el('span', 'pulsador-numero', String(i + 1)), marcas);
    // El dedo manda al bajar, no al levantar: acá se juega por quién tocó primero.
    b.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      tocar(i);
    });
    b.addEventListener('click', (ev) => ev.detail === 0 && tocar(i));
    return { b, marcas };
  });
  const lados = [el('div', 't-lado t-enfrente'), el('div', 't-lado')];
  pulsadores.forEach(({ b }, i) => lados[i < arriba ? 0 : 1]!.append(b));
  tablero.append(lados[0]!, centro, lados[1]!);

  // La hoja donde escribe el que tocó.
  const hoja = el('div', 'turno');
  hoja.hidden = true;
  const quien = el('h2', 'turno-quien');
  const mecha = el('div', 'turno-mecha');
  const fuego = el('div', 'turno-fuego');
  mecha.append(fuego);
  const resta = el('p', 'turno-resta');
  let escribe = -1;
  const buscador = armarBuscador({
    idLista: 'sugerencias-mesa',
    // Con una letra sola la lista regala temas: acá hay que saber cómo se llama.
    minimo: 3,
    vacio: () => MESA.noLaSe,
    probado: (t) => errados.some((x) => x.slug === t.slug),
    alPasar: () => fallo(MESA.noLaSupo),
    alArriesgar: (t) => (acierta(t, tema) ? acierto() : fallo(MESA.noEra(t.titulo), t)),
  });
  hoja.append(quien, mecha, resta, buscador.caja);
  zona.className = 'pantalla sobre-tapa telefono telefono--jugando';
  zona.replaceChildren(cab, tablero, hoja);

  function pintar(): void {
    tablero.dataset.fase = fase;
    pulsadores.forEach(({ b, marcas }, i) => {
      const f = afuera.has(i);
      b.classList.toggle('pulsador--afuera', f);
      b.classList.toggle('pulsador--vivo', fase === 'suena' && !f);
      b.setAttribute('aria-disabled', String(fase !== 'suena' || f));
      b.setAttribute('aria-label', MESA.pulsador(i + 1, puntos[i]!, PARA_GANAR, f));
      marcas.replaceChildren(
        ...Array.from({ length: PARA_GANAR }, (_, k) => el('i', k < puntos[i]! ? 'lleno' : '')),
      );
    });
  }
  const boton = (texto: string | null, hacer?: () => void): void => {
    largar.hidden = !texto;
    largar.textContent = texto ?? '';
    largar.onclick = hacer ?? null;
  };
  const decir = (texto: string): void => {
    cartel.textContent = texto;
  };

  async function nuevo(): Promise<void> {
    callarMesa();
    const mio = turno;
    if (!cola.length) cola = armarCola(POZO, Math.random, memoria.oidos()).reverse();
    tema = cola.pop()!;
    memoria.anotar(tema.slug);
    onda = null;
    afuera = new Set();
    errados = [];
    donde = 0;
    fase = 'espera';
    otra.hidden = true;
    centro.querySelector('.ficha-tema')?.remove();
    casete.hidden = false;
    ponerAvance(casete, 0);
    ponerContador(casete, 0);
    boton(null);
    decir(VARIANTES.cargando);
    pintar();
    try {
      onda = await fragmento(tema);
    } catch {
      if (mio !== turno) return;
      decir(VARIANTES.noCargo);
      boton(MESA.probaOtro, () => void nuevo());
      return;
    }
    if (mio !== turno) return;
    decir(MESA.enLaMesa);
    boton(MESA.larga, () => cuenta(LARGADA, MESA.atentos));
    // El que viene se baja mientras juegan este.
    const sigue = cola[cola.length - 1];
    if (sigue) void fragmento(sigue).catch(() => {});
  }

  function cuenta(desde: number, texto: string): void {
    aparato.despertar();
    window.clearInterval(reloj);
    fase = 'cuenta';
    boton(null);
    otra.hidden = true;
    decir(texto);
    pintar();
    let k = desde;
    const poner = (): void => {
      numero.textContent = String(k);
      numero.classList.remove('late');
      void numero.offsetWidth;
      numero.classList.add('late');
      sonarEfecto('tecla');
    };
    poner();
    reloj = window.setInterval(() => {
      k--;
      if (k > 0) return poner();
      window.clearInterval(reloj);
      numero.textContent = '';
      sonar();
    }, 1000);
  }

  function sonar(): void {
    if (!onda) return;
    fase = 'suena';
    decir(MESA.toca);
    pintar();
    correrCasete(casete);
    const hasta = Math.min(LARGO, onda.length / SR);
    if (donde > hasta - 0.5) donde = 0;
    void aparato.tocar([onda], [1], donde, hasta, (t) => {
      donde = t;
      ponerAvance(casete, t / LARGO);
      ponerContador(casete, t);
    }, () => {
      frenarCasete(casete);
      fase = 'silencio';
      donde = 0;
      decir(MESA.nadie);
      boton(MESA.otraVez, () => cuenta(LARGADA, MESA.vaDeNuevo));
      otra.hidden = false;
      pintar();
    });
  }

  function tocar(i: number): void {
    if (fase !== 'suena' || afuera.has(i)) return;
    aparato.parar();
    frenarCasete(casete);
    fase = 'escribe';
    escribe = i;
    navigator.vibrate?.(60);
    sonarEfecto('golpe');
    pintar();
    hoja.className = `turno jug-${i + 1}`;
    quien.textContent = MESA.cual(i + 1);
    tablero.hidden = true;
    hoja.hidden = false;
    buscador.limpiar();
    buscador.input.focus();
    const cierre = performance.now() + PARA_ESCRIBIR * 1000;
    const andar = (): void => {
      const f = Math.max(0, cierre - performance.now()) / 1000;
      fuego.style.transform = `scaleX(${f / PARA_ESCRIBIR})`;
      resta.textContent = MESA.quedan(Math.ceil(f));
      hoja.classList.toggle('turno--apuro', f <= 5);
      if (f <= 0) fallo(MESA.seFueElTiempo);
    };
    andar();
    window.clearInterval(reloj);
    reloj = window.setInterval(andar, 100);
  }

  function volverALaMesa(): void {
    window.clearInterval(reloj);
    buscador.input.blur();
    hoja.hidden = true;
    tablero.hidden = false;
    scrollTo(0, 0);
  }

  function fallo(que: string, t?: Tema): void {
    if (fase !== 'escribe') return;
    if (t) errados.push(t);
    afuera.add(escribe);
    volverALaMesa();
    sonarEfecto('sello');
    if (afuera.size === n) return revelar(null);
    // Vuelve un cachito antes, para que nadie pierda el hilo.
    donde = Math.max(0, donde - 0.5);
    cuenta(VUELVE, MESA.aLaMesa(que));
  }

  function acierto(): void {
    if (fase !== 'escribe') return;
    puntos[escribe]!++;
    vibrarAcierto();
    volverALaMesa();
    revelar(escribe);
  }

  function revelar(quienGano: number | null): void {
    window.clearInterval(reloj);
    const gano = quienGano !== null && puntos[quienGano]! >= PARA_GANAR;
    fase = gano ? 'final' : 'revela';
    casete.hidden = true;
    otra.hidden = true;
    centro.prepend(fichaDe(tema, quienGano !== null));
    decir(gano ? MESA.gano(quienGano! + 1) : quienGano !== null ? MESA.punto(quienGano + 1) : MESA.noLaSaco);
    boton(gano ? MESA.otraPartida : MESA.elQueSigue, () => (gano ? jugarMesa(n, alVolver) : void nuevo()));
    pintar();
    if (onda) void aparato.tocar([onda], [1], 0, onda.length / SR, () => {}, () => {});
  }

  otra.addEventListener('click', () => revelar(null));
  void nuevo();
}

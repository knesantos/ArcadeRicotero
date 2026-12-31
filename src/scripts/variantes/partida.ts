/** La partida de los cuatro modos de a uno (`D-121`): una vuelta de cuatro, con la pantalla del juego. */
import { PARTIDA, REVELACION, RESULTADO, TRAMOS } from '../../lib/tema/copy.ts';
import { MODOS_COPY, PASOS, VARIANTES } from '../../lib/tema/variantes/copy.ts';
import { acierta } from '../../lib/tema/buscador.ts';
import { claseDisco } from '../../lib/tema/paleta.ts';
import { LARGO_VUELTA as VUELTA } from '../../lib/tema/vuelta.ts';
import { sonarEfecto } from '../../lib/audio/efectos.ts';
import { LARGO, PICADO_SEG, SR, alReves, armarRondas, fuerza, ordenPicado, picar, sumar, type IdModo, type Onda } from '../../lib/tema/variantes/cuentas.ts';
import { Aparato, fragmento, pistasDe } from '../../lib/tema/variantes/sonido.ts';
import { armarCasillas, pintarCasillas, vibrarAcierto, modoTeclado } from '../sacar-temas.ts';
import { botonCompartir } from '../compartir.ts';
import { el, armarBuscador, fichaDe, memoria, POZO, POZO_PISTAS, type Tema } from './comun.ts';
import { tituloDe, urlDeModo } from './tarjeta-modo.ts';
import { vistaReves, vistaDos, vistaPicado, vistaPistas, type Vista } from './vistas.ts';

const PEDAZOS = [32, 16, 8, 4, 2, 1];
const coma = (n: number): string => String(n).replace('.', ',');

/** Lo que sale por el parlante en un paso: capas, qué tan fuerte cada una y hasta dónde. */
interface Sonido {
  capas: Onda[];
  volumen: number[];
  hasta: number;
}
interface Armado {
  vista: Vista;
  sonido(paso: number): Sonido;
  /** Cómo suena cuando ya se supo cuál era. */
  derecho: Onda[];
}
export interface Modo {
  id: Exclude<IdModo, 'mesa'>;
  pozo: readonly Tema[];
  porRonda: number;
  puntos: readonly number[];
  tenes: (p: number) => string;
  dame: (p: number) => string;
  armar(temas: readonly Tema[], volver: (i: number, v: number) => void): Promise<Armado>;
}

const REVES = [1, 2, 3.5, 5, 7.5, 10];
const DOS = [1, 2, 4, 6, 8, 10];

export const MODOS: readonly Modo[] = [
  {
    id: 'reves',
    pozo: POZO, porRonda: 1, puntos: [100, 80, 60, 40, 20, 10],
    tenes: (p) => PASOS.reves.tenes(coma(REVES[p]!)),
    dame: (p) => PASOS.dameMas(coma(REVES[p]! - REVES[p - 1]!)),
    async armar([t]) {
      const x = await fragmento(t!);
      const r = alReves(x);
      return { vista: vistaReves(REVES), sonido: (p) => ({ capas: [r], volumen: [1], hasta: REVES[p]! }), derecho: [x] };
    },
  },
  {
    id: 'dos',
    pozo: POZO, porRonda: 2, puntos: [50, 40, 30, 20, 10, 5],
    tenes: (p) => PASOS.dos.tenes(coma(DOS[p]!)),
    dame: (p) => PASOS.dameMas(coma(DOS[p]! - DOS[p - 1]!)),
    async armar(ts) {
      const xs = await Promise.all(ts.map((t) => fragmento(t)));
      return { vista: vistaDos(DOS), sonido: (p) => ({ capas: xs, volumen: [0.8, 0.8], hasta: DOS[p]! }), derecho: xs };
    },
  },
  {
    id: 'picado',
    pozo: POZO, porRonda: 1, puntos: [100, 80, 60, 40, 20, 10],
    tenes: (p) => PASOS.picado.tenes(PEDAZOS[p]!),
    dame: (p) => PASOS.picado.dame(PEDAZOS[p]!),
    async armar([t]) {
      const x = await fragmento(t!);
      const ordenes = PEDAZOS.map((n) => ordenPicado(n));
      const cortes = ordenes.map((o) => picar(x, o, PICADO_SEG));
      return {
        vista: vistaPicado(x, PICADO_SEG, ordenes),
        sonido: (p) => ({ capas: [cortes[p]!], volumen: [1], hasta: PICADO_SEG }),
        derecho: [cortes[5]!],
      };
    },
  },
  {
    id: 'pistas',
    pozo: POZO_PISTAS, porRonda: 1, puntos: [100, 70, 40, 10],
    tenes: (p) => (p === 0 ? PASOS.pistas.solaBateria : p === 3 ? PASOS.pistas.todas : PASOS.pistas.entro[p]!),
    dame: (p) => PASOS.pistas.dame[p]!,
    async armar([t], volver) {
      const capas = await pistasDe(t!.slug);
      // Con pocas pistas la mezcla queda floja: se levanta todo parejo, con un tope.
      const alza = [0, 1, 2, 3].map((p) => Math.min(4, 0.13 / (fuerza(sumar(...capas.slice(0, p + 1))) || 1)));
      const calladas = new Set<number>();
      let ahora = 0;
      const nivel = (i: number, p: number): number => (i <= p && !calladas.has(i) ? alza[p]! : 0);
      const vista = vistaPistas(capas, (i, si) => {
        if (si) calladas.add(i);
        else calladas.delete(i);
        volver(i, nivel(i, ahora));
      });
      return {
        vista,
        sonido(p) {
          ahora = p;
          return { capas, volumen: capas.map((_, i) => nivel(i, p)), hasta: LARGO };
        },
        get derecho() {
          calladas.clear();
          return capas;
        },
      };
    },
  },
];

const aparato = new Aparato();
const zona = document.getElementById('partida')!;
const zonaFin = document.getElementById('resultado')!;
const teclado = modoTeclado(zona);
let turno = 0;

export function callar(): void {
  turno++;
  aparato.parar();
}

/** El renglón de arriba: volver a los modos, y el nombre del modo escrito a su manera. */
export function cabezal(id: IdModo, alVolver: () => void): HTMLElement {
  const c = el('header', 'cabezal');
  const v = el('button', 'volver', VARIANTES.volverALosModos);
  v.type = 'button';
  v.addEventListener('click', alVolver);
  c.append(v, tituloDe(id, 'h1'));
  return c;
}

export function jugar(modo: Modo, alVolver: () => void): void {
  const rondas = armarRondas(modo.pozo, modo.porRonda, Math.random, memoria.oidos());
  const salieron: boolean[] = [];
  const cuenta: { tema: Tema; puntos: number }[] = [];
  let puntaje = 0;

  function ronda(n: number): void {
    callar();
    const mio = turno;
    const temas = rondas[n]!;
    const ultimo = modo.puntos.length - 1;
    let p = 0;
    let armado: Armado | null = null;
    let cerrada = false;
    let intentos: (Tema | null)[] = [];
    const sacados = temas.map(() => false);
    temas.forEach((t) => memoria.anotar(t.slug));

    const cab = el('div', 'cabecera');
    const vuelta = el('div', 'vuelta');
    const casillas = armarCasillas(VUELTA);
    pintarCasillas(casillas, salieron, n);
    vuelta.append(el('p', 'paso', PARTIDA.progreso(n + 1, VUELTA)), casillas);
    const quedan = el('p', 'restantes');
    quedan.setAttribute('aria-live', 'polite');
    cab.append(vuelta, quedan);

    const caja = el('div', 'reproductor');
    const cabina = el('div', 'cabina');
    const cabeza = el('div', 'reproductor-cabeza');
    const tenes = el('p', 'barra-etiqueta', VARIANTES.cargando);
    tenes.setAttribute('aria-live', 'polite');
    const vale = el('span', 'reproductor-vale');
    cabeza.append(tenes, vale);
    const hueco = el('div', 'cabina-hueco');
    cabina.append(hueco, cabeza);
    const fila = el('div', 'cinta-fila');
    const escuchar = el('button', 'escuchar');
    escuchar.type = 'button';
    const rotulo = el('span', 'escuchar-texto', PARTIDA.escuchar);
    escuchar.append(rotulo);
    escuchar.disabled = true;
    caja.append(cabina, fila, escuchar);

    const renglones = el('ol', 'intentos');
    const revelacion = el('div', 'revelacion');
    revelacion.hidden = true;
    const buscador = armarBuscador({
      idLista: 'sugerencias',
      minimo: 1,
      vacio: () => (p === ultimo ? PARTIDA.rendirse : modo.dame(p + 1)),
      probado: (t) => intentos.some((x) => x?.slug === t.slug) || temas.some((x, i) => sacados[i] && x.slug === t.slug),
      alPasar: () => gastar(null),
      alArriesgar: arriesgar,
    });
    teclado.vigilar(buscador.input);
    buscador.boton.disabled = true;
    zona.className = `pantalla sobre-tapa partida-${modo.id}`;
    zona.replaceChildren(cabezal(modo.id, alVolver), cab, caja, renglones, revelacion, buscador.caja);

    const luz = (si: boolean): void => {
      caja.classList.toggle('reproductor--sonando', si);
      escuchar.classList.toggle('escuchar--sonando', si);
      rotulo.textContent = si ? PARTIDA.parar : PARTIDA.escuchar;
      if (si) armado?.vista.correr();
      else armado?.vista.frenar();
    };
    function sonar(solo: number | null = null): void {
      if (!armado) return;
      if (cerrada) armado.vista.solo?.(solo);
      const s = armado.sonido(cerrada ? ultimo : p);
      const capas = cerrada ? armado.derecho : s.capas;
      const vol = cerrada && modo.id !== 'pistas' ? capas.map((_, i) => (solo !== null ? Number(i === solo) : capas.length > 1 ? 0.8 : 1)) : s.volumen.map((v, i) => (!cerrada && sacados[i] ? 0 : v));
      const hasta = cerrada ? capas[0]!.length / SR : Math.min(s.hasta, Math.max(...capas.map((x) => x.length)) / SR);
      luz(true);
      void aparato.tocar(capas, vol, 0, hasta, armado.vista.pintar, () => luz(false));
    }
    escuchar.addEventListener('click', () => {
      aparato.despertar();
      if (aparato.sonando) {
        aparato.parar();
        luz(false);
      } else sonar();
    });

    function pintar(): void {
      tenes.textContent = modo.tenes(p);
      vale.textContent = modo.porRonda > 1 && !sacados.some(Boolean) ? VARIANTES.cadaUno(modo.puntos[p]!) : PARTIDA.vale(modo.puntos[p]!);
      quedan.textContent = p === ultimo ? PARTIDA.ultimoIntento : PARTIDA.intentosRestantes(ultimo + 1 - p);
      quedan.classList.toggle('restantes--ultimo', p === ultimo);
      renglones.hidden = intentos.length === 0;
      renglones.replaceChildren(
        ...intentos.map((t, i) => {
          const li = el('li', `intento intento--${t ? 'fallado' : 'pasado'}${i === intentos.length - 1 ? ' intento--ultimo' : ''}`);
          li.append(el('span', 'intento-marca', t ? '✕︎' : '·'), el('span', 'intento-texto', t ? t.titulo : PARTIDA.pasado));
          return li;
        }),
      );
      buscador.pintarBoton();
    }
    function gastar(t: Tema | null): void {
      if (!armado || cerrada) return;
      intentos.push(t);
      buscador.limpiar();
      if (p === ultimo) return cerrar();
      const seguia = aparato.sonando;
      p++;
      armado.vista.paso(p, intentos);
      pintar();
      // Una pista nueva entra con la banda tocando: no hace falta arrancar de cero.
      if (modo.id === 'pistas' && seguia) armado.sonido(p).volumen.forEach((v, i) => aparato.volumen(i, v));
      else {
        buscador.input.blur();
        sonar();
      }
    }
    function arriesgar(t: Tema): void {
      if (!armado || cerrada) return;
      const i = temas.findIndex((x, k) => !sacados[k] && acierta(t, x));
      if (i < 0) return gastar(t);
      sacados[i] = true;
      puntaje += modo.puntos[p]!;
      cuenta.push({ tema: temas[i]!, puntos: modo.puntos[p]! });
      vibrarAcierto();
      if (sacados.every(Boolean)) return cerrar();
      buscador.limpiar();
      armado.vista.sacar?.(i, temas[i]!);
      aparato.volumen(i, 0);
      pintar();
      tenes.textContent = VARIANTES.quedaElOtro;
    }
    function cerrar(): void {
      if (!armado) return;
      cerrada = true;
      const ok = sacados.every(Boolean);
      const mitad = !ok && sacados.some(Boolean);
      temas.forEach((t, i) => !sacados[i] && cuenta.push({ tema: t, puntos: 0 }));
      salieron[n] = ok;
      aparato.parar();
      luz(false);
      if (!aparato.sonando) sonarEfecto(ok ? 'golpe' : 'sello');
      buscador.input.blur();
      buscador.caja.hidden = true;
      renglones.hidden = true;
      pintarCasillas(casillas, salieron, n);
      quedan.classList.remove('restantes--ultimo');
      quedan.textContent = PARTIDA.llevas(puntaje);
      tenes.textContent = VARIANTES.derecho[modo.id];
      vale.textContent = '';
      zona.classList.add('partida-cerrada');
      armado.vista.revelar(temas, ok ? p : -1);

      const cabezaR = el('div', 'revelacion-cabeza');
      cabezaR.append(el('p', 'micro', ok ? (temas.length > 1 ? VARIANTES.losDos : REVELACION.acerto) : mitad ? VARIANTES.sacasteUno : VARIANTES.seEscapo));
      const suma = cuenta.slice(-temas.length).reduce((a, c) => a + c.puntos, 0);
      if (suma) cabezaR.append(el('span', 'revelacion-suma', REVELACION.suma(suma)));
      const fichas = el('div', `fichas fichas--${temas.length}`);
      temas.forEach((t, i) => {
        const f = fichaDe(t, sacados[i]!);
        if (temas.length > 1) {
          const b = el('button', 'ficha-solo', VARIANTES.solo);
          b.type = 'button';
          b.addEventListener('click', () => sonar(i));
          f.append(b);
        }
        fichas.append(f);
      });
      const seguir = el('button', 'seguir', n === VUELTA - 1 ? REVELACION.ultimo : REVELACION.seguir);
      seguir.type = 'button';
      seguir.addEventListener('click', () => (n === VUELTA - 1 ? fin() : ronda(n + 1)));
      revelacion.className = `revelacion feedback ${ok ? 'ok' : 'no'}`;
      revelacion.append(cabezaR, fichas, seguir);
      revelacion.hidden = false;
      // El premio: el tema como es, después de que cae el sello.
      window.setTimeout(() => {
        if (mio === turno && !aparato.sonando) sonar();
      }, 750);
    }

    void modo
      .armar(temas, (i, v) => aparato.volumen(i, v))
      .then((a) => {
        if (mio !== turno) return;
        armado = a;
        hueco.append(a.vista.cabina);
        fila.append(a.vista.tira);
        a.vista.paso(0, []);
        a.vista.pintar(0);
        escuchar.disabled = false;
        buscador.boton.disabled = false;
        pintar();
        // Los que siguen se bajan mientras tanto.
        const siguiente = rondas[n + 1];
        if (siguiente) siguiente.forEach((t) => void (modo.id === 'pistas' ? pistasDe(t.slug) : fragmento(t)).catch(() => {}));
      })
      .catch(() => {
        if (mio !== turno) return;
        tenes.textContent = VARIANTES.noCargo;
        escuchar.disabled = false;
        rotulo.textContent = VARIANTES.probaDeNuevo;
        escuchar.addEventListener('click', () => ronda(n), { once: true });
      });
  }

  function fin(): void {
    callar();
    const tope = VUELTA * modo.porRonda * modo.puntos[0]!;
    const n = cuenta.filter((c) => c.puntos).length;
    const f = puntaje / tope;
    zona.hidden = true;
    const canta = n === 0 ? TRAMOS.bajo : f >= 0.75 ? TRAMOS.alto : f >= 0.35 ? TRAMOS.medio : TRAMOS.oido;
    const lista = el('ul', 'fin-temas');
    cuenta.forEach(({ tema, puntos }) => {
      const li = el('li', claseDisco(tema.disco));
      li.append(el('span', 'fin-marca', puntos ? '✔︎' : '✕︎'), el('span', 'fin-titulo', tema.titulo), el('span', 'fin-puntos', puntos ? `+${puntos}` : VARIANTES.noSalio));
      lista.append(li);
    });
    const { boton: compartir, salida } = botonCompartir(RESULTADO, () => ({
      texto: VARIANTES.paraCompartir(n, cuenta.length, MODOS_COPY[modo.id].titulo),
      url: location.origin + urlDeModo(modo.id),
    }));
    const otra = el('button', 'secundario', RESULTADO.denuevo);
    otra.type = 'button';
    otra.addEventListener('click', () => {
      zonaFin.hidden = true;
      zona.hidden = false;
      jugar(modo, alVolver);
    });
    const cambiar = el('button', 'secundario', VARIANTES.otroModo);
    cambiar.type = 'button';
    cambiar.addEventListener('click', alVolver);
    zonaFin.replaceChildren(
      cabezal(modo.id, alVolver),
      el('h2', 'fin-canta', canta),
      el('p', 'fin-puntaje', RESULTADO.puntos(puntaje, tope)),
      lista, compartir, salida, otra, cambiar,
    );
    zonaFin.hidden = false;
    scrollTo(0, 0);
  }
  ronda(0);
}

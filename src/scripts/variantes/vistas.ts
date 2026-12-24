/** La vuelta de tuerca de cada modo (`D-121`): qué se ve en la cabina y en la tira de papel. */
import { armarCasete, correrCasete, frenarCasete, ponerAvance, ponerContador } from '../../lib/tema/casete.ts';
import { claseDisco } from '../../lib/tema/paleta.ts';
import { REVELACION } from '../../lib/tema/copy.ts';
import { PASOS } from '../../lib/tema/variantes/copy.ts';
import { LARGO, SR, perfil, type Onda } from '../../lib/tema/variantes/cuentas.ts';
import { el, type Tema } from './comun.ts';

export interface Vista {
  readonly cabina: HTMLElement;
  readonly tira: HTMLElement;
  /** Cambió el paso: `gastados` dice qué se hizo con cada escalón anterior. */
  paso(n: number, gastados: readonly (Tema | null)[]): void;
  pintar(t: number): void;
  correr(): void;
  frenar(): void;
  revelar(temas: readonly Tema[], acertadoEn: number): void;
  /** Solo en "Dos a la vez": uno de los dos ya salió. */
  sacar?(cual: number, tema: Tema): void;
  /** Y al final: cuál de los dos corre, o los dos (`null`). */
  solo?(cual: number | null): void;
}

const color = (v: string): string => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const quieto = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;

function caseteConSello(): HTMLElement {
  const c = armarCasete();
  c.append(el('span', 'casete-estado sello-sonando', REVELACION.sonando));
  return c;
}
const vestir = (c: HTMLElement, t: Tema): void => {
  const d = claseDisco(t.disco);
  if (d) c.classList.add(d);
};
const coma = (n: number): string => String(n).replace('.', ',');

/** La regla de papel del juego, con los escalones que pida cada modo. */
function armarRegla(pasos: readonly number[]) {
  const pista = el('div', 'barra-pista');
  const barra = el('div', 'barra');
  const escala = el('div', 'barra-escala');
  pista.setAttribute('aria-hidden', 'true');
  let previo = 0;
  const tramos = pasos.map((s, i) => {
    const largo = s - previo;
    const tramo = el('div', 'barra-tramo');
    tramo.style.flexGrow = String(largo);
    const medios = Math.round(largo * 2);
    if (medios >= 2) {
      tramo.dataset.marcas = String(medios);
      tramo.style.setProperty('--marcas', String(medios));
    }
    const relleno = el('div', 'barra-relleno');
    tramo.append(relleno);
    barra.append(tramo);
    const marca = el('span', 'barra-marca');
    marca.style.flexGrow = String(largo);
    marca.append(el('span', 'barra-valor', i === pasos.length - 1 ? `${coma(s)} s` : coma(s)));
    escala.append(marca);
    const datos = { tramo, relleno, marca, desde: previo, largo };
    previo = s;
    return datos;
  });
  const aguja = el('span', 'barra-aguja');
  aguja.append(el('span', 'barra-aguja-fiel'));
  pista.append(barra, escala);
  return {
    pista,
    paso(n: number, gastados: readonly (Tema | null)[]): void {
      tramos.forEach(({ tramo, marca }, i) => {
        tramo.classList.toggle('barra-tramo--abierto', i <= n);
        tramo.classList.toggle('barra-tramo--fallo', !!gastados[i]);
        tramo.classList.toggle('barra-tramo--pasado', gastados[i] === null);
        marca.classList.toggle('barra-marca--abierta', i <= n);
        marca.classList.toggle('barra-marca--actual', i === n);
      });
    },
    acierto(n: number): void {
      tramos[n]?.tramo.classList.add('barra-tramo--acierto');
    },
    pintar(t: number): void {
      let donde = tramos[0]!;
      for (const x of tramos) {
        x.relleno.style.setProperty('--lleno', String(Math.min(Math.max((t - x.desde) / x.largo, 0), 1)));
        if (t > x.desde) donde = x;
      }
      if (aguja.parentElement !== donde.tramo) donde.tramo.append(aguja);
      aguja.style.setProperty('--donde', String(Math.min(Math.max((t - donde.desde) / donde.largo, 0), 1)));
    },
  };
}

// ------------------------------------------------------------------ al revés

/** Todo está del otro lado: el casete, la cinta y sus números. Al revelar, se da vuelta. */
export function vistaReves(pasos: readonly number[]): Vista {
  const cabina = el('div', 'espejo');
  const casete = caseteConSello();
  cabina.append(casete);
  const regla = armarRegla(pasos);
  const tira = el('div', 'espejo espejo--tira');
  tira.append(regla.pista);
  let derecho = false;
  const pintar = (t: number): void => {
    regla.pintar(t);
    ponerAvance(casete, t / LARGO);
    // Va para atrás: el contador también.
    ponerContador(casete, derecho ? t : LARGO - t);
  };
  return {
    cabina,
    tira,
    pintar,
    paso: (n, g) => regla.paso(n, g),
    correr: () => correrCasete(casete),
    frenar: () => frenarCasete(casete),
    revelar([t], n) {
      derecho = true;
      vestir(casete, t!);
      regla.paso(pasos.length - 1, []);
      if (n >= 0) regla.acierto(n);
      cabina.classList.add('espejo--derecho');
      tira.classList.add('espejo--derecho');
      pintar(0);
    },
  };
}

// ------------------------------------------------------------------ dos a la vez

/** Dos casetes en dos tintas, y dos cintas cruzadas. El que sacás, se frena. */
export function vistaDos(pasos: readonly number[]): Vista {
  const cabina = el('div', 'yunta');
  const casetes = [caseteConSello(), caseteConSello()];
  casetes.forEach((c, i) => c.classList.add(`yunta-${i}`));
  cabina.append(...casetes);
  const reglas = [armarRegla(pasos), armarRegla(pasos)];
  const tira = el('div', 'cruce');
  reglas.forEach((r, i) => {
    r.pista.classList.add(`cruce-${i}`);
    tira.append(r.pista);
  });
  const fuera = [false, false];
  return {
    cabina,
    tira,
    paso: (n, g) => reglas.forEach((r) => r.paso(n, g)),
    pintar(t) {
      reglas.forEach((r, i) => {
        if (fuera[i]) return;
        r.pintar(t);
        ponerAvance(casetes[i]!, t / LARGO);
        ponerContador(casetes[i]!, t);
      });
    },
    correr: () => casetes.forEach((c, i) => !fuera[i] && correrCasete(c)),
    frenar: () => casetes.forEach((c) => frenarCasete(c)),
    sacar(i, t) {
      fuera[i] = true;
      vestir(casetes[i]!, t);
      frenarCasete(casetes[i]!);
      casetes[i]!.classList.add('yunta-sacado');
      const cartel = el('span', `cruce-nombre ${claseDisco(t.disco)}`, `✔︎ ${t.titulo}`);
      reglas[i]!.pista.append(cartel);
    },
    solo(i) {
      casetes.forEach((c, k) => {
        fuera[k] = i !== null && k !== i;
        if (fuera[k]) frenarCasete(c);
      });
    },
    revelar(temas) {
      temas.forEach((t, i) => {
        vestir(casetes[i]!, t);
        fuera[i] = false;
        casetes[i]!.classList.remove('yunta-sacado');
        reglas[i]!.pista.querySelector('.cruce-nombre')?.remove();
        reglas[i]!.paso(pasos.length - 1, []);
      });
    },
  };
}

// ------------------------------------------------------------------ los lienzos

/** Un lienzo que se redibuja solo cuando cambia de ancho. */
function lienzo(clase: string, dibujar: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
  const n = el('canvas', clase);
  n.setAttribute('aria-hidden', 'true');
  const pintar = (): void => {
    const w = n.clientWidth;
    const h = n.clientHeight;
    if (!w || !h) return;
    const k = Math.min(devicePixelRatio || 1, 2);
    if (n.width !== Math.round(w * k)) n.width = Math.round(w * k);
    if (n.height !== Math.round(h * k)) n.height = Math.round(h * k);
    const c = n.getContext('2d')!;
    c.setTransform(k, 0, 0, k, 0, 0);
    c.clearRect(0, 0, w, h);
    dibujar(c, w, h);
  };
  new ResizeObserver(pintar).observe(n);
  return { n, pintar };
}

// ------------------------------------------------------------------ picado

const TAJADAS = 32;
const RAYAS = 4;

/** La cinta cortada con tijera. En cada paso los pedazos se corren y se pegan de a dos. */
export function vistaPicado(x: Onda, segundos: number, ordenes: readonly (readonly number[])[]): Vista {
  const cabina = el('div', 'tijera');
  const mitades = [caseteConSello(), caseteConSello()];
  mitades.forEach((m, i) => m.classList.add(`tijera-${i}`));
  cabina.append(...mitades, el('span', 'tijera-cinta'));

  const dibujo = perfil(x.slice(0, segundos * SR), TAJADAS * RAYAS);
  const papel = color('--papel');
  const renglon = color('--papel-tenue');
  const fondo = color('--fondo');
  const tinta = color('--cat-mitologia');
  let n = 0;
  let t = 0;
  let mezcla = 1;
  let antes = 0;
  let mov = 0;

  /** Dónde está cada tajada en un paso: su lugar, su pedazo, cuánto se torció y cuánto se corrió. */
  const lugares = ordenes.map((orden) => {
    const por = TAJADAS / orden.length;
    const suelto = orden.length === 1 ? 0 : 1;
    const o: { lugar: number; giro: number; alto: number; centro: number; punta: boolean; cola: boolean; union: boolean }[] = [];
    orden.forEach((pedazo, j) => {
      const giro = suelto * (((j * 7) % 5) - 2) * Math.min(0.03, 0.09 / por);
      const alto = suelto * (((j * 11) % 7) - 3) * 1.3;
      for (let k = 0; k < por; k++) {
        o[pedazo * por + k] = {
          lugar: j * por + k, giro, alto, centro: (j + 0.5) * por,
          punta: k === 0, cola: k === por - 1, union: por > 1 && k === por / 2,
        };
      }
    });
    return o;
  });

  const cinta = lienzo('picado-tira', (c, w, h) => {
    const u = w / TAJADAS;
    const alto = h - 16;
    const donde = (t / segundos) * TAJADAS;
    for (let s = 0; s < TAJADAS; s++) {
      const a = lugares[antes]![s]!;
      const b = lugares[n]![s]!;
      const m = (p: number, q: number): number => p + (q - p) * mezcla;
      const lugar = m(a.lugar, b.lugar);
      const centro = m(a.centro, b.centro) * u;
      c.save();
      c.translate(centro, h / 2 + m(a.alto, b.alto));
      c.rotate(m(a.giro, b.giro));
      const izq = lugar * u - centro + (b.punta ? 1.2 : 0);
      const ancho = u - (b.punta ? 1.2 : 0) - (b.cola ? 1.2 : 0) + (b.cola ? 0 : 0.6);
      c.fillStyle = papel;
      c.fillRect(izq, -alto / 2, ancho, alto);
      const lleno = Math.min(Math.max(donde - lugar, 0), 1);
      if (lleno > 0 && mezcla === 1) {
        c.fillStyle = tinta;
        c.fillRect(izq, -alto / 2, ancho * lleno, alto);
      }
      c.fillStyle = lleno > 0 && mezcla === 1 ? fondo : renglon;
      for (let r = 0; r < RAYAS; r++) {
        const v = Math.max(2, dibujo[s * RAYAS + r]! * alto * 0.82);
        c.fillRect(izq + ((r + 0.25) * ancho) / RAYAS, -v / 2, Math.max(1, (ancho / RAYAS) * 0.5), v);
      }
      if (b.union && mezcla === 1) {
        // La cinta adhesiva del último empalme.
        c.globalAlpha = 0.55;
        c.fillStyle = color('--papel-borde');
        c.fillRect(izq - 6, -alto / 2 - 3, 12, alto + 6);
      }
      c.restore();
    }
    c.fillStyle = papel;
    c.fillRect((donde / TAJADAS) * w - 2.5, 0, 5, h);
    c.fillStyle = fondo;
    c.fillRect((donde / TAJADAS) * w - 1.5, 1, 3, h - 2);
  });

  const acomodar = (): void => {
    cancelAnimationFrame(mov);
    if (quieto()) {
      mezcla = 1;
      cinta.pintar();
      return;
    }
    const cero = performance.now();
    const mover = (ahora: number): void => {
      const f = Math.min(Math.max((ahora - cero) / 420, 0), 1);
      mezcla = 1 - (1 - f) ** 3;
      if (f === 1) mezcla = 1;
      cinta.pintar();
      if (f < 1) mov = requestAnimationFrame(mover);
    };
    mov = requestAnimationFrame(mover);
  };
  const poner = (k: number): void => {
    antes = n;
    n = k;
    mezcla = antes === n ? 1 : 0;
    cabina.style.setProperty('--corte', String(1 - k / (ordenes.length - 1)));
    cabina.classList.toggle('tijera--pegada', k === ordenes.length - 1);
    acomodar();
  };
  return {
    cabina,
    tira: cinta.n,
    paso: poner,
    pintar(s) {
      t = s;
      cinta.pintar();
      mitades.forEach((m) => {
        ponerAvance(m, s / LARGO);
        ponerContador(m, s);
      });
    },
    correr: () => mitades.forEach(correrCasete),
    frenar: () => mitades.forEach(frenarCasete),
    revelar([tema]) {
      mitades.forEach((m) => vestir(m, tema!));
      if (n !== ordenes.length - 1) poner(ordenes.length - 1);
    },
  };
}

// ------------------------------------------------------------------ pista por pista

const { nombres: NOMBRES, callar: CALLAR, soltar: SOLTAR } = PASOS.pistas;

/** Una grabadora de cuatro pistas. Las que ya entraron se pueden callar con el dedo. */
export function vistaPistas(pistas: readonly Onda[], alCallar: (i: number, callada: boolean) => void): Vista {
  const casete = caseteConSello();
  const cabina = el('div', 'cuatro');
  const bandas = el('span', 'cuatro-bandas');
  NOMBRES.forEach((_, i) => bandas.append(el('i', `tinta-${i}`)));
  casete.append(bandas);
  cabina.append(casete);
  const tira = el('div', 'grabadora');
  let n = 0;
  let t = 0;
  const callada = [false, false, false, false];
  const filas = pistas.map((x, i) => {
    const dibujo = perfil(x, 90);
    const fila = el('button', `canal tinta-${i}`);
    fila.type = 'button';
    const nombre = el('span', 'canal-nombre', NOMBRES[i]);
    const estado = el('span', 'canal-estado');
    const papel = lienzo('canal-papel', (c, w, h) => {
      if (i > n) return;
      const tinta = getComputedStyle(fila).getPropertyValue('--tinta-canal').trim();
      const u = w / dibujo.length;
      const donde = (t / LARGO) * w;
      if (!callada[i]) {
        c.fillStyle = tinta;
        c.fillRect(0, 0, donde, h);
      }
      dibujo.forEach((v, k) => {
        c.fillStyle = k * u < donde && !callada[i] ? color('--fondo') : color('--papel-tenue');
        const a = callada[i] ? 2 : Math.max(2, v * h * 0.8);
        c.fillRect(k * u + u * 0.2, (h - a) / 2, u * 0.6, a);
      });
      c.fillStyle = color('--fondo');
      c.fillRect(donde - 1, 0, 2.5, h);
    });
    fila.append(nombre, papel.n, estado);
    const vestirFila = (): void => {
      const abierta = i <= n;
      fila.disabled = !abierta;
      fila.classList.toggle('canal--abierto', abierta);
      fila.classList.toggle('canal--callado', callada[i]!);
      estado.textContent = !abierta ? '' : callada[i] ? SOLTAR : CALLAR;
      fila.setAttribute('aria-pressed', String(abierta && !callada[i]));
      papel.pintar();
    };
    fila.addEventListener('click', () => {
      callada[i] = !callada[i];
      vestirFila();
      alCallar(i, callada[i]!);
    });
    tira.append(fila);
    return { papel, vestirFila };
  });
  const poner = (k: number): void => {
    n = k;
    casete.style.setProperty('--abiertas', String(k + 1));
    [...bandas.children].forEach((b, i) => b.classList.toggle('banda--abierta', i <= k));
    filas.forEach((f) => f.vestirFila());
  };
  return {
    cabina,
    tira,
    paso: poner,
    pintar(s) {
      t = s;
      filas.forEach((f) => f.papel.pintar());
      ponerAvance(casete, s / LARGO);
      ponerContador(casete, s);
    },
    correr: () => correrCasete(casete),
    frenar: () => frenarCasete(casete),
    revelar([tema]) {
      vestir(casete, tema!);
      callada.fill(false);
      poner(3);
    },
  };
}

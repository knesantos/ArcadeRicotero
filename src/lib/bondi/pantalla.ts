/**
 * La pantalla completa de "Último bondi a Finisterre" (`D-94`, `T-541`): cuánto mide el área en
 * cada caso, y el modo que la lleva a ocupar la ventana entera.
 *
 * Sigue el camino que ya abrió Skayboy (`ADR-10`, `skayboy/modo-pantalla.ts`) y por las mismas
 * razones: el modo es **un atributo en `<html>`** —`data-bondi-pantalla="completa"`— que la hoja
 * lee para clavar `.bondi-fichin` a la ventana, cortar los gestos del navegador y poner el
 * marcador, los sellos y las teclas **encima** del área cuando el teléfono va de costado. Además,
 * cuando se lo piden con el sello, se le pide al sistema la suya **sobre el mueble, nunca sobre
 * el canvas** (el canvas solo dejaría afuera las teclas), y la orientación horizontal si el
 * sistema la dio. En un iPhone no existe ninguna de las dos: el modo es todo lo que hay, y
 * alcanza para jugar con la ventana entera.
 *
 * Este módulo **no lee ningún global**: el documento, la ventana, la orientación, el mueble y
 * los dos sellos le llegan en `EntornoDePantalla`. La isla le pasa los de verdad; la prueba
 * (`pantalla.test.ts`), los de utilería.
 */

import { PANTALLA_COMPLETA } from './copy.ts';
import { ALTO } from './mundo.ts';

/** El ancho nativo más grande antes de agrandar el pixel, el tope del mueble y el piso. */
export const ANCHO_COMODO = 232;
export const ANCHO_TOPE = 320;
export const ANCHO_PISO = 168;
/**
 * En pantalla completa el área se estira hasta acá: un teléfono de costado es más ancho que
 * `ANCHO_TOPE` (20:9 a 176 de alto son 391), y con el tope del mueble quedaban dos bandas.
 */
export const ANCHO_TOPE_COMPLETA = 400;
/** Cuánto del alto se resigna para que el pixel caiga entero en el aparato. Más que eso, no. */
const RESIGNA = 0.94;

/** Lo que mide el área: el ancho del canvas en pixeles propios, y su caja en px de CSS. */
export interface Medida {
  readonly nativo: number;
  readonly ancho: number;
  readonly alto: number;
}

function entre(piso: number, tope: number, valor: number): number {
  return Math.max(piso, Math.min(tope, valor));
}

/**
 * En el mueble (la página de siempre): el pixel entero más grande que entra a lo ancho del
 * tubo, sin pasar de media ventana de alto parado ni de tres cuartos de costado.
 */
export function medidaEnElMueble(anchoDelTubo: number, ventana: { ancho: number; alto: number }, dpr: number): Medida {
  const d = Math.min(3, dpr || 1);
  const anchoCss = Math.max(160, anchoDelTubo);
  const apaisado = ventana.ancho > ventana.alto;
  const altoCss = Math.max(150, ventana.alto * (apaisado ? 0.78 : 0.5));
  let grano = Math.max(1, Math.ceil((anchoCss * d) / ANCHO_COMODO));
  const granoPorAlto = Math.max(1, Math.floor((altoCss * d) / ALTO));
  if (grano > granoPorAlto) grano = granoPorAlto;
  const nativo = entre(ANCHO_PISO, ANCHO_TOPE, Math.floor((anchoCss * d) / grano));
  return { nativo, ancho: (nativo * grano) / d, alto: (ALTO * grano) / d };
}

/**
 * En pantalla completa: el área ocupa la caja que le dejan. Manda el alto —de costado, la
 * ventana entera—, y el ancho se estira para llenar, entre el piso y `ANCHO_TOPE_COMPLETA`.
 * Parado manda el ancho: con menos de `ANCHO_PISO` no se ve venir nada.
 *
 * El pixel cae entero en el aparato si eso cuesta menos del seis por ciento del alto; si no,
 * se llena la caja y el navegador reparte (`image-rendering: pixelated`). A seis o siete
 * puntos por pixel la diferencia no se ve, y una banda de medio centímetro sí.
 */
export function medidaEnPantalla(anchoDeLaCaja: number, altoDeLaCaja: number, dpr: number): Medida {
  const d = Math.min(3, dpr || 1);
  const a = Math.max(1, anchoDeLaCaja);
  const h = Math.max(1, altoDeLaCaja);
  let escala = Math.min(h / ALTO, a / ANCHO_PISO);
  const enElAparato = escala * d;
  const entera = Math.floor(enElAparato);
  if (entera >= 1 && entera / enElAparato >= RESIGNA) escala = entera / d;
  const nativo = entre(ANCHO_PISO, ANCHO_TOPE_COMPLETA, Math.floor(a / escala));
  return { nativo, ancho: nativo * escala, alto: ALTO * escala };
}

/* ---- El modo ---- */

/** Safari de iPad anterior a 16.4 la tiene con prefijo y sin promesa. */
type ConPrefijo = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };
type DocumentoConPrefijo = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};
/** `lock` no está en los tipos de todas las versiones de TypeScript: se lee como opcional. */
type Orientacion = ScreenOrientation & { lock?: (o: string) => Promise<void>; unlock?: () => void };

/** Todo lo de afuera que el modo toca. */
export interface EntornoDePantalla {
  readonly documento: Document;
  readonly ventana: Pick<Window, 'scrollX' | 'scrollY' | 'scrollTo'>;
  /** `screen.orientation`, que en Safari de iPhone anterior a 16.4 no existe. */
  readonly orientacion: ScreenOrientation | undefined;
  /** El contenedor del modo: el área, el marcador, los sellos y las teclas. */
  readonly fichin: HTMLElement;
  /** El sello que agranda: entra al modo y le pide al sistema la pantalla completa. */
  readonly agrandar: HTMLButtonElement;
  /** El sello que achica: sale del modo, y de la del sistema si estaba. */
  readonly achicar: HTMLButtonElement;
  /**
   * El atributo que se pone en `<html>`, como clave de `dataset`. Lo comparte "Toxi Taxi"
   * (`taxi/pantalla.ts`), que trae el suyo para que cada hoja lea solo su modo.
   */
  readonly atributo?: string;
  /** Después de entrar o de salir: la isla suelta las teclas, frena la partida y mide de nuevo. */
  readonly alCambiar: () => void;
}

export interface ModoDePantalla {
  readonly enElModo: () => boolean;
  /** Entra al modo sin pedirle nada al sistema: es lo que hace "Jugá" en un teléfono. */
  readonly entrar: () => void;
  readonly salir: () => void;
}

export function montarPantalla(entorno: EntornoDePantalla): ModoDePantalla {
  const { documento, ventana, fichin, agrandar, achicar, alCambiar } = entorno;
  const atributo = entorno.atributo ?? 'bondiPantalla';
  const d = documento as DocumentoConPrefijo;
  const orientacion = entorno.orientacion as Orientacion | undefined;
  const contenedor = fichin as ConPrefijo;
  const pedirAlSistema = contenedor.requestFullscreen ?? contenedor.webkitRequestFullscreen;

  /** Si el modo llegó a tener la pantalla del sistema: solo entonces que el sistema la termine saca del modo. */
  let entroPorElSistema = false;
  /** Dónde estaba la página al entrar: al salir se vuelve al mueble, no al título. */
  let dondeEstaba = { x: 0, y: 0 };

  const enElModo = (): boolean => documento.documentElement.dataset[atributo] === 'completa';
  const enPantallaDelSistema = (): Element | null => d.fullscreenElement ?? d.webkitFullscreenElement ?? null;

  /**
   * Qué sello se ve. Afuera del modo, el que agranda. Adentro, el que achica; y el que agranda
   * sigue a la vista mientras al sistema todavía se le pueda pedir la suya (en un teléfono se
   * entra al modo con "Jugá", sin pedirla).
   */
  function pintarSellos(): void {
    const adentro = enElModo();
    achicar.hidden = !adentro;
    agrandar.hidden = adentro && (typeof pedirAlSistema !== 'function' || enPantallaDelSistema() !== null);
    agrandar.textContent = adentro ? PANTALLA_COMPLETA.masGrande : PANTALLA_COMPLETA.ventana;
    agrandar.setAttribute('aria-label', adentro ? PANTALLA_COMPLETA.agrandar : PANTALLA_COMPLETA.entrar);
    achicar.textContent = PANTALLA_COMPLETA.completa;
    achicar.setAttribute('aria-label', PANTALLA_COMPLETA.salir);
  }

  function entrar(): void {
    if (enElModo()) return;
    dondeEstaba = { x: ventana.scrollX, y: ventana.scrollY };
    documento.documentElement.dataset[atributo] = 'completa';
    pintarSellos();
    alCambiar();
  }

  function salir(): void {
    entroPorElSistema = false;
    if (enPantallaDelSistema() !== null) {
      const soltar = d.exitFullscreen ?? d.webkitExitFullscreen;
      try {
        Promise.resolve(soltar?.call(d)).catch(() => {});
      } catch {
        /* ya no estaba: sigue la salida */
      }
    }
    try {
      orientacion?.unlock?.();
    } catch {
      /* sin orientación que soltar */
    }
    const estaba = enElModo();
    delete documento.documentElement.dataset[atributo];
    pintarSellos();
    if (!estaba) return;
    ventana.scrollTo(dondeEstaba.x, dondeEstaba.y);
    alCambiar();
  }

  /**
   * El toque del sello que agranda, en este orden: el modo, siempre; la pantalla del sistema
   * sobre el mueble, en este mismo manejador y sin esperar nada antes —el navegador la da solo
   * con el toque todavía vivo—; y la orientación, solo si el sistema la dio. Cada rechazo se
   * traga y el modo sigue igual.
   */
  function pedirPantallaCompleta(): void {
    entrar();
    if (typeof pedirAlSistema !== 'function') return;
    try {
      Promise.resolve(pedirAlSistema.call(contenedor))
        .then(() => {
          if (enPantallaDelSistema() !== contenedor) return;
          try {
            Promise.resolve(orientacion?.lock?.('landscape')).catch(() => {});
          } catch {
            /* sin orientación que fijar */
          }
        })
        .catch(() => {});
    } catch {
      /* sin permiso: sigue el modo */
    }
  }

  pintarSellos();

  agrandar.addEventListener('click', pedirPantallaCompleta);
  // Puerta 1: el sello que achica.
  achicar.addEventListener('click', salir);
  // Puerta 2: `Escape`. Con la del sistema, el navegador la consume y avisa por la puerta 3.
  documento.addEventListener('keydown', (e) => {
    if ((e as KeyboardEvent).key === 'Escape' && enElModo() && enPantallaDelSistema() === null) salir();
  });
  // Puerta 3: el sistema la terminó (el gesto de volver, cambiar de aplicación, `Escape`).
  for (const evento of ['fullscreenchange', 'webkitfullscreenchange']) {
    documento.addEventListener(evento, () => {
      if (enPantallaDelSistema() === fichin) {
        entroPorElSistema = true;
        pintarSellos();
      } else if (entroPorElSistema && enElModo()) salir();
    });
  }

  return { enElModo, entrar, salir };
}

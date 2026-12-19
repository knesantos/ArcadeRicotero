import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PANTALLA_COMPLETA } from './copy.ts';
import { ALTO } from './mundo.ts';
import {
  ANCHO_PISO,
  ANCHO_TOPE,
  ANCHO_TOPE_COMPLETA,
  medidaEnElMueble,
  medidaEnPantalla,
  montarPantalla,
  type EntornoDePantalla,
} from './pantalla.ts';

/**
 * La pantalla completa del bondi (`T-541`): cuánto mide el área, y el modo jugado con utilería.
 * Lo que la hoja hace con el atributo lo mira `estilos.test.ts`; cómo se ve, el navegador.
 */

/** Ventanas de verdad: ancho, alto y densidad. Las cuatro primeras, un teléfono de costado. */
const DE_COSTADO = [
  [844, 390, 3],
  [932, 430, 3],
  [667, 375, 2],
  [568, 320, 2],
  [812, 354, 3],
] as const;
const PARADAS = [
  [390, 520, 3],
  [360, 420, 2],
  [430, 600, 3],
] as const;

test('en el mueble el pixel cae entero en el aparato, y el área entra en el tubo', () => {
  for (const [tubo, ancho, alto, dpr] of [
    [368, 390, 844, 3],
    [338, 360, 640, 2],
    [700, 1280, 800, 1],
    [500, 844, 390, 3],
  ] as const) {
    const m = medidaEnElMueble(tubo, { ancho, alto }, dpr);
    assert.ok(m.nativo >= ANCHO_PISO && m.nativo <= ANCHO_TOPE, `${tubo}: ${m.nativo} pixeles de ancho`);
    const grano = (m.ancho * dpr) / m.nativo;
    assert.ok(Math.abs(grano - Math.round(grano)) < 1e-9, `${tubo}: un pixel de ${grano} puntos del aparato`);
    assert.ok(Math.abs(m.alto / m.ancho - ALTO / m.nativo) < 1e-9, 'el área se deforma');
  }
});

test('en pantalla completa el área entra en su caja y no se deforma', () => {
  for (const [a, h, dpr] of [...DE_COSTADO, ...PARADAS, [1920, 1080, 1], [1366, 768, 1]] as const) {
    const m = medidaEnPantalla(a, h, dpr);
    assert.ok(m.ancho <= a + 1e-9 && m.alto <= h + 1e-9, `${a}x${h}: el área mide ${m.ancho}x${m.alto} y se sale`);
    assert.ok(m.nativo >= ANCHO_PISO && m.nativo <= ANCHO_TOPE_COMPLETA, `${a}x${h}: ${m.nativo} pixeles de ancho`);
    assert.ok(Math.abs(m.alto / m.ancho - ALTO / m.nativo) < 1e-9, `${a}x${h}: el área se deforma`);
  }
});

test('de costado el área ocupa la ventana: casi todo el alto, y el ancho sin bandas', () => {
  for (const [a, h, dpr] of DE_COSTADO) {
    const m = medidaEnPantalla(a, h, dpr);
    assert.ok(m.alto >= h * 0.94, `${a}x${h}: usa ${m.alto} de ${h} de alto`);
    assert.ok(m.ancho >= a * 0.97, `${a}x${h}: usa ${m.ancho} de ${a} de ancho, y quedan bandas`);
  }
});

test('parado manda el ancho: el área va de borde a borde con el piso de pixeles', () => {
  for (const [a, h, dpr] of PARADAS) {
    const m = medidaEnPantalla(a, h, dpr);
    assert.ok(m.ancho >= a * 0.94, `${a}x${h}: usa ${m.ancho} de ${a} de ancho`);
  }
});

test('el pixel cae entero en el aparato cuando cuesta poco, y si no se llena la caja', () => {
  // 1080 de alto a densidad 1: 6,13 puntos por pixel. Se resigna el 2% y queda en 6.
  const monitor = medidaEnPantalla(1920, 1080, 1);
  assert.equal(monitor.alto, ALTO * 6);
  // 390 de alto a densidad 3: 6,65. Bajar a 6 sería tirar el 10% de la ventana.
  const telefono = medidaEnPantalla(844, 390, 3);
  assert.ok(Math.abs(telefono.alto - 390) < 1e-9);
});

/* ---- El modo, con utilería ---- */

type Oyente = (e: unknown) => void;

function utileria(opciones: { conApi?: boolean; rechaza?: boolean } = {}) {
  const conApi = opciones.conApi ?? true;
  const oyentes = new Map<string, Oyente[]>();
  const pedidos: string[] = [];
  let cambios = 0;
  let corrida = { x: 0, y: 0 };

  const boton = () => {
    const propios: Oyente[] = [];
    const atributos = new Map<string, string>();
    return {
      hidden: false,
      textContent: '',
      setAttribute: (n: string, v: string) => void atributos.set(n, v),
      getAttribute: (n: string) => atributos.get(n) ?? null,
      addEventListener: (_tipo: string, fn: Oyente) => void propios.push(fn),
      tocar: () => propios.forEach((fn) => fn({})),
    };
  };
  const agrandar = boton();
  const achicar = boton();

  const documento = {
    documentElement: { dataset: {} as Record<string, string> },
    fullscreenElement: null as unknown,
    addEventListener: (tipo: string, fn: Oyente) => void oyentes.set(tipo, [...(oyentes.get(tipo) ?? []), fn]),
    exitFullscreen: () => {
      pedidos.push('soltar');
      documento.fullscreenElement = null;
      return Promise.resolve();
    },
  };
  const avisar = (tipo: string, e: unknown = {}) => (oyentes.get(tipo) ?? []).forEach((fn) => fn(e));

  const fichin: Record<string, unknown> = { nombre: 'fichin' };
  if (conApi) {
    fichin.requestFullscreen = function (this: unknown) {
      pedidos.push(this === fichin ? 'pedir sobre el mueble' : 'pedir sobre otra cosa');
      if (opciones.rechaza) return Promise.reject(new Error('sin permiso'));
      documento.fullscreenElement = fichin;
      avisar('fullscreenchange');
      return Promise.resolve();
    };
  }

  const orientacion = {
    lock: (como: string) => {
      pedidos.push(`fijar ${como}`);
      return Promise.resolve();
    },
    unlock: () => void pedidos.push('soltar orientación'),
  };

  const entorno = {
    documento,
    ventana: { scrollX: 0, scrollY: 640, scrollTo: (x: number, y: number) => void (corrida = { x, y }) },
    orientacion,
    fichin,
    agrandar,
    achicar,
    alCambiar: () => void cambios++,
  } as unknown as EntornoDePantalla;

  return {
    modo: montarPantalla(entorno),
    agrandar,
    achicar,
    documento,
    avisar,
    pedidos,
    cambios: () => cambios,
    corrida: () => corrida,
    atributo: () => documento.documentElement.dataset.bondiPantalla,
  };
}

/** Deja correr las promesas pendientes: el pedido al sistema se contesta en otra vuelta. */
const unaVuelta = () => new Promise((listo) => setTimeout(listo, 0));

test('afuera del modo se ve el sello que agranda, con su estampa adentro del nombre', () => {
  const u = utileria();
  assert.equal(u.modo.enElModo(), false);
  assert.equal(u.agrandar.hidden, false);
  assert.equal(u.achicar.hidden, true);
  for (const [sello, estampa, nombre] of [
    [u.agrandar, PANTALLA_COMPLETA.ventana, PANTALLA_COMPLETA.entrar],
    [u.achicar, PANTALLA_COMPLETA.completa, PANTALLA_COMPLETA.salir],
  ] as const) {
    assert.equal(sello.textContent, estampa);
    assert.equal(sello.getAttribute('aria-label'), nombre);
    assert.ok(nombre.toLowerCase().includes(estampa.toLowerCase()), `«${nombre}» no contiene «${estampa}»`);
  }
});

test('"Jugá" en un teléfono: entra al modo sin pedirle nada al sistema, y agrandar sigue a mano', () => {
  const u = utileria();
  u.modo.entrar();
  assert.equal(u.atributo(), 'completa');
  assert.deepEqual(u.pedidos, []);
  assert.equal(u.cambios(), 1, 'la isla no se enteró: no suelta las teclas ni mide');
  assert.equal(u.achicar.hidden, false);
  assert.equal(u.agrandar.hidden, false, 'al sistema todavía se le puede pedir la suya');
  // Adentro, la estampa corta: va encima del área, y sigue contenida en su nombre.
  assert.equal(u.agrandar.textContent, PANTALLA_COMPLETA.masGrande);
  assert.equal(u.agrandar.getAttribute('aria-label'), PANTALLA_COMPLETA.agrandar);
  assert.ok(PANTALLA_COMPLETA.agrandar.includes(PANTALLA_COMPLETA.masGrande));
  // Entrar dos veces no es entrar dos veces.
  u.modo.entrar();
  assert.equal(u.cambios(), 1);
});

test('el sello que agranda pide la del sistema sobre el mueble, y de costado si la dieron', async () => {
  const u = utileria();
  u.agrandar.tocar();
  assert.equal(u.atributo(), 'completa', 'el modo va primero, en el mismo toque');
  assert.equal(u.pedidos[0], 'pedir sobre el mueble');
  await unaVuelta();
  assert.ok(u.pedidos.includes('fijar landscape'));
  assert.equal(u.agrandar.hidden, true, 'ya no hay nada más grande que pedir');
  assert.equal(u.achicar.hidden, false);
});

test('si el sistema la niega, queda el modo y nadie fija la orientación', async () => {
  const u = utileria({ rechaza: true });
  u.agrandar.tocar();
  await unaVuelta();
  assert.equal(u.atributo(), 'completa');
  assert.ok(!u.pedidos.includes('fijar landscape'));
});

test('sin pantalla del sistema (un iPhone) el modo alcanza, y el sello que agranda se va', () => {
  const u = utileria({ conApi: false });
  u.agrandar.tocar();
  assert.equal(u.atributo(), 'completa');
  assert.equal(u.agrandar.hidden, true);
  assert.equal(u.achicar.hidden, false);
});

test('las tres puertas de salida: el sello, Escape sin sistema, y el sistema cuando termina la suya', async () => {
  // 1. El sello que achica: suelta la del sistema, la orientación, y vuelve adonde estaba la página.
  const conSello = utileria();
  conSello.agrandar.tocar();
  await unaVuelta();
  conSello.achicar.tocar();
  assert.equal(conSello.atributo(), undefined);
  assert.ok(conSello.pedidos.includes('soltar') && conSello.pedidos.includes('soltar orientación'));
  assert.deepEqual(conSello.corrida(), { x: 0, y: 640 });
  assert.equal(conSello.cambios(), 2, 'entrar y salir: dos avisos a la isla');
  assert.equal(conSello.agrandar.hidden, false);
  assert.equal(conSello.achicar.hidden, true);

  // 2. Escape, cuando no hay pantalla del sistema que lo consuma.
  const conEscape = utileria({ conApi: false });
  conEscape.modo.entrar();
  conEscape.avisar('keydown', { key: 'a' });
  assert.equal(conEscape.atributo(), 'completa');
  conEscape.avisar('keydown', { key: 'Escape' });
  assert.equal(conEscape.atributo(), undefined);

  // 3. El sistema terminó la suya: el gesto de volver, o Escape con la API.
  const conSistema = utileria();
  conSistema.agrandar.tocar();
  await unaVuelta();
  conSistema.documento.fullscreenElement = null;
  conSistema.avisar('fullscreenchange');
  assert.equal(conSistema.atributo(), undefined);
});

test('un cambio de pantalla ajeno no saca del modo al que entró sin el sistema', () => {
  const u = utileria();
  u.modo.entrar();
  u.avisar('fullscreenchange');
  assert.equal(u.atributo(), 'completa');
});

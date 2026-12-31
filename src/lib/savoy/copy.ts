/**
 * El texto de "Un pacman en el Savoy" (`D-119`). Todo lo que el juego dice vive acá, que es donde
 * `voz.test.ts` lo audita.
 *
 * Los títulos de los pisos son versos de *Un Pacman en el Savoy* (¡Bang! ¡Bang!… Estás liquidado,
 * 1989), citados: el pie dice de dónde son.
 */

export const CASETE = {
  titulo: 'Un pacman en el Savoy',
  baja: 'Nuestro pac-man no es de nadie.',
} as const;

/** Por `id` de piso en `savoy.json`: cómo se llama y el verso que lo titula. */
export const PISOS: Readonly<Record<string, { readonly lugar: string; readonly verso: string }>> = {
  hall: { lugar: 'El hall', verso: 'Todo lo que está en mi nube' },
  salon: { lugar: 'El salón', verso: 'Toda esa batería de risa rubia' },
  cocina: { lugar: 'La cocina', verso: 'Todo el hambre del nuevo pac-man' },
  casino: { lugar: 'El casino', verso: 'A veces gana, a veces pierde' },
  habitaciones: { lugar: 'Las piezas', verso: 'Si tu grito es un ladrido' },
  galeria: { lugar: 'La galería', verso: 'Un buen par de ojos de vidrio' },
  azotea: { lugar: 'La azotea', verso: 'Y mi cuchillo es un rayo cruel' },
};

/** Quién va en el ascensor cuando limpiás el piso. */
export const QUIENES: Readonly<Record<string, string>> = {
  poli: 'Poli, en la puerta',
  walter: 'Walter, en la batería',
  semilla: 'Semilla, en el bajo',
  skay: 'Skay, en la guitarra',
  dawi: 'Dawi, en el saxo',
  rocambole: 'Rocambole, con los pinceles',
  indio: 'El Indio, en la voz',
};

export const ASCENSOR = {
  rotulo: 'Sube el ascensor',
  /** El último viaje: están los siete en la azotea. */
  azotea: 'Están todos arriba',
} as const;

export const PORTADA = {
  acotacion: 'Un buen par de ojos de vidrio.',
  como: 'Comé todos los redonditos de ricota y que no te agarren las supersticiones.',
  dedo: 'Arrastrá el dedo o usá la cruz.',
  teclas: 'Flechas para moverte y P para parar.',
  boton: 'Jugá',
  sinDibujo: 'Este navegador no deja dibujar el juego.',
} as const;

export const MARCADOR = {
  vidas: 'Vidas',
  puntos: 'Puntos',
  marca: 'Marca',
  pisoRotulo: 'Piso',
  piso: (n: number, total: number) => `Piso ${n} de ${total}`,
  dicho: (vidas: number, puntos: number, n: number, total: number) => `${vidas} vidas, ${puntos} puntos, piso ${n} de ${total}.`,
} as const;

/** El grito por cada superstición que te comés con el mismo ojo: el nombre del disco, de a poco. */
export const BANG = ['¡Bang!', '¡Bang! ¡Bang!', '¡Bang! ¡Bang! Estás', '¡Bang! ¡Bang! Estás liquidado'] as const;

export const AVISOS = {
  tocaron: (quedan: number) => (quedan === 0 ? 'Te agarraron.' : quedan === 1 ? 'Te agarraron. Te queda una vida.' : `Te agarraron. Te quedan ${quedan} vidas.`),
  /** La primera vez que comés un ojo: ahí se aprende la regla. */
  hambre: 'Ahora las corrés vos.',
  asomaMono: 'Anda un mono suelto. Agarralo.',
  mono: 'El mono va con vos.',
  monoPaga: 'El mono la pagó por vos.',
  ficha: 'Una vida más.',
} as const;

export const SELLOS = {
  pausa: 'Pará',
  seguir: 'Seguí',
  enPausa: 'En pausa.',
  sigue: 'Sigue la partida.',
  sinSonido: 'Sacá el sonido',
  conSonido: 'Poné el sonido',
  cruz: 'Cruz de mando: apoyá el dedo para el lado que quieras ir',
} as const;

export const PERDISTE = {
  titulo: 'A veces gana, a veces pierde.',
  hasta: (n: number, lugar: string) => `Llegaste al piso ${n}: ${lugar}.`,
} as const;

export const GANASTE = {
  titulo: 'El Savoy quedó pelado.',
} as const;

export const CUENTA = {
  redonditos: (n: number) => (n === 1 ? 'Un redondito.' : `${n} redonditos.`),
  comidas: (n: number) => (n === 0 ? 'Ninguna superstición.' : n === 1 ? 'Una superstición comida.' : `${n} supersticiones comidas.`),
  puntos: (p: number) => `${p} puntos.`,
  marca: (p: number) => `Tu marca: ${p}.`,
  sello: 'Marca nueva',
  /** La partida que arrancó por la mitad no anota marca. */
  sinMarca: 'Arrancaste por la mitad: no anota marca.',
} as const;

export const RESULTADO = {
  compartir: 'Compartí',
  deNuevo: 'Jugá de nuevo',
  seguirDesde: (n: number) => `Seguí desde el piso ${n}`,
  volver: 'Volvé al fichín',
  copiado: 'Se copió el enlace.',
  aManoTitulo: 'Copiá esto y mandalo',
  paraCompartir: (puntos: number, n: number) => `Hice ${puntos} puntos en el Savoy y me agarraron en el piso ${n}. ¿Llegás más arriba?`,
  paraCompartirCompleta: (puntos: number) => `Dejé pelado el Savoy: ${puntos} puntos. ¿Llegás a la azotea?`,
} as const;

export const PIE = 'Sobre «Un Pacman en el Savoy», de ¡Bang! ¡Bang!… Estás liquidado (1989).';

export const AREA = 'El juego: un laberinto con redonditos para comer, cuatro supersticiones que te corren y un ascensor en el medio.';

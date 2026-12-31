/**
 * Las reglas de "El impostor" (`D-120`): un teléfono, de tres a ocho personas, sin red.
 *
 * Todos ven la misma carta (un bicho, un tema o un disco) menos uno. Después cada cual tira una palabra y señalan a quien creen
 * que no lo vio. Es puro: el azar entra por parámetro y lo prueba `reglas.test.ts`.
 *
 * **La mesa de nueve** es la respuesta a dos problemas. Al que se olvidó del dibujo le alcanza con
 * mirar la mesa, donde está el suyo con ocho más; y el impostor, que mira la misma mesa, tiene con
 * qué disimular. Lo único que él no sabe es cuál de los nueve es.
 */
/** Con qué se juega: los bichos del bestiario, los temas del cancionero o los diez discos. */
export const MAZOS = ['bichos', 'temas', 'discos'] as const;
export type Mazo = (typeof MAZOS)[number];

export interface Carta {
  readonly id: string;
  readonly nombre: string;
  readonly src: string;
}

export interface Ronda {
  readonly mesa: readonly Carta[];
  readonly secreto: Carta;
  /** El lugar en la ronda de quien no lo ve. */
  readonly impostor: number;
  /** Quién tira la primera palabra. Puede ser el impostor: si nunca lo fuera, delataría. */
  readonly arranca: number;
}

export const MINIMO = 3;
export const MAXIMO = 8;
export const EN_LA_MESA = 9;
export const LARGO_NOMBRE = 14;

/**
 * Los tiempos del reparto, en segundos. **Son iguales para todos y ningún botón los acorta**: si
 * se pudiera cerrar antes, el que no tiene nada que mirar cerraría primero.
 */
export const TIEMPOS = {
  /** Lo que espera el botón del que sigue: lo que tarda el teléfono en cambiar de mano. */
  pase: 3,
  /** La cuenta antes de mostrar, para tapar la pantalla. */
  tapar: 3,
  /** Lo que queda a la vista la tarjeta. */
  ver: 5,
  /** La cuenta para señalar todos juntos. */
  senalar: 3,
} as const;

export type Azar = () => number;

const entero = (n: number, azar: Azar): number => Math.min(n - 1, Math.floor(azar() * n));

function mezclar<T>(cosas: readonly T[], azar: Azar): T[] {
  const salida = [...cosas];
  for (let i = salida.length - 1; i > 0; i--) {
    const j = entero(i + 1, azar);
    [salida[i], salida[j]] = [salida[j]!, salida[i]!];
  }
  return salida;
}

/**
 * Sortea una ronda. `gastados` son los secretos que salieron hace poco, y no entran **ni a la
 * mesa**: si estuvieran de relleno, el impostor con memoria los descartaría. Vienen del más nuevo al
 * más viejo, y quedan afuera los que se pueda sin que falten nueve: con diez discos, el último.
 */
export function sortear(
  cartas: readonly Carta[],
  jugadores: number,
  gastados: ReadonlySet<string>,
  azar: Azar = Math.random,
): Ronda {
  const afuera = new Set([...gastados].slice(0, Math.max(0, cartas.length - EN_LA_MESA)));
  const mesa = mezclar(cartas.filter((c) => !afuera.has(c.id)), azar).slice(0, EN_LA_MESA);
  return {
    mesa,
    secreto: mesa[entero(mesa.length, azar)]!,
    impostor: entero(jugadores, azar),
    arranca: entero(jugadores, azar),
  };
}

/** Cómo terminó: se escapó, lo cazaron, o lo cazaron y sacó la carta igual. */
export type Final = 'escapo' | 'cazado' | 'robo';

export function finalDe(ronda: Ronda, senalado: number, dijo?: string): Final {
  if (senalado !== ronda.impostor) return 'escapo';
  return dijo === ronda.secreto.id ? 'robo' : 'cazado';
}

/** Lo que suma cada uno: escaparse vale 2, sacar la carta cazado vale 1, y cazarlo, 1 al resto. */
export function puntosDe(final: Final, impostor: number, jugadores: number): number[] {
  return Array.from({ length: jugadores }, (_, i) => {
    if (i === impostor) return final === 'escapo' ? 2 : final === 'robo' ? 1 : 0;
    return final === 'cazado' ? 1 : 0;
  });
}

/** Los nombres como los escribieron, sin vacíos ni repetidos: dos iguales no se podrían señalar. */
export function nombrar(crudos: readonly string[], porDefecto: (n: number) => string): string[] {
  const usados = new Set<string>();
  return crudos.map((crudo, i) => {
    const base = crudo.replace(/\s+/g, ' ').trim().slice(0, LARGO_NOMBRE) || porDefecto(i + 1);
    let nombre = base;
    for (let n = 2; usados.has(nombre.toLowerCase()); n++) nombre = `${base} ${n}`;
    usados.add(nombre.toLowerCase());
    return nombre;
  });
}

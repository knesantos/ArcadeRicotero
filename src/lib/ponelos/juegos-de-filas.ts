/**
 * Los juegos de filas ya escritos de «Ponelos en fila» (`D-118`): nombres para las filas que se
 * sortean al empezar y se pueden rechazar. Las cuatro de siempre (`filas.ts`) siguen siendo con
 * las que abre el tablero.
 *
 * **Ninguno ordena de mejor a peor** (`BR-22`): son momentos o maneras, no notas. Los nombres
 * entran en la misma lista blanca que los que escribe el jugador (`limpiarNombreFila`), y los
 * lee `voz.test.ts`. Módulo hoja.
 */

export interface JuegoDeFilas {
  readonly id: string;
  readonly filas: readonly string[];
}

export const JUEGOS_DE_FILAS: readonly JuegoDeFilas[] = [
  { id: 'ratos', filas: ['PARA LA RUTA', 'PARA LA PREVIA', 'PARA LLORAR'] },
  { id: 'horas', filas: ['A LA MAÑANA', 'A LA TARDE', 'DE MADRUGADA'] },
  { id: 'volumen', filas: ['AL PALO', 'BAJITO', 'CON AURICULARES'] },
  { id: 'compania', filas: ['CON LA BANDA', 'CON LOS DE CASA', 'SOLO EN LA PIEZA'] },
  { id: 'viaje', filas: ['EN LA IDA', 'EN LA CANCHA', 'EN LA VUELTA'] },
  { id: 'clima', filas: ['CON SOL', 'CON LLUVIA', 'CON FRÍO'] },
  { id: 'casa', filas: ['PARA COCINAR', 'PARA LIMPIAR', 'PARA NO HACER NADA'] },
  { id: 'fuego', filas: ['PRENDE EL FUEGO', 'ASADO LISTO', 'QUEDAN LAS BRASAS'] },
  { id: 'garganta', filas: ['LA GRITÁS', 'LA TARAREÁS', 'NI RESPIRÁS'] },
  { id: 'memoria', filas: ['ME SÉ TODO', 'ME SÉ EL ESTRIBILLO', 'NI LA PRIMERA LÍNEA'] },
  { id: 'colectivo', filas: ['EN EL BONDI', 'EN EL LABURO', 'EN LA DUCHA'] },
  { id: 'amor', filas: ['PARA EL AMOR', 'PARA LA BRONCA', 'PARA LOS AMIGOS'] },
  { id: 'fiesta', filas: ['ABRE LA FIESTA', 'LA LEVANTA', 'LA CIERRA'] },
  { id: 'remera', filas: ['EN LA REMERA', 'EN LA BANDERA', 'EN EL CUADERNO'] },
  { id: 'edad', filas: ['A LOS QUINCE', 'A LOS TREINTA', 'PARA SIEMPRE'] },
];

/** Los del bestiario: hablan de bichos y de gente, no de temas. Unos no se proponen para lo otro. */
export const JUEGOS_DEL_BESTIARIO: readonly JuegoDeFilas[] = [
  { id: 'b-asado', filas: ['LO INVITO AL ASADO', 'LO SALUDO DE LEJOS', 'CRUZO LA CALLE'] },
  { id: 'b-puerta', filas: ['LE ABRO LA PUERTA', 'MIRO POR LA MIRILLA', 'APAGO LA LUZ'] },
  { id: 'b-pieza', filas: ['DUERME EN MI CAMA', 'DUERME EN EL PATIO', 'NI EN LA VEREDA'] },
  { id: 'b-viaje', filas: ['VA DE COPILOTO', 'VA EN EL BAÚL', 'SE QUEDA EN LA RUTA'] },
];

/** El juego que tiene exactamente estos nombres, o `null`. */
export function juegoDe(nombres: readonly string[]): JuegoDeFilas | null {
  return (
    [...JUEGOS_DE_FILAS, ...JUEGOS_DEL_BESTIARIO].find((j) => j.filas.length === nombres.length && j.filas.every((f, i) => f === nombres[i])) ?? null
  );
}

/** Sortea uno que no sea de los que ya salieron hace poco ni el que está puesto. */
export function sortearJuego(
  hace: ReadonlySet<string>,
  puestas: readonly string[],
  rnd: () => number = Math.random,
  juegos: readonly JuegoDeFilas[] = JUEGOS_DE_FILAS,
): JuegoDeFilas {
  const puesto = juegoDe(puestas)?.id;
  const otros = juegos.filter((j) => j.id !== puesto);
  const frescos = otros.filter((j) => !hace.has(j.id));
  const pozo = frescos.length > 0 ? frescos : otros;
  return pozo[Math.min(pozo.length - 1, Math.floor(rnd() * pozo.length))]!;
}

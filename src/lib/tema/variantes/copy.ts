/**
 * El texto de «Otros modos», las variantes de «Adiviná el tema» (`D-121`).
 *
 * Mismo criterio que `tema/copy.ts`: lo visible vive acá, con la voz de `CNT-02` y `D-17`, y lo
 * audita `voz.test.ts`. Lo que ya dice el juego de siempre (Escuchá, Seguí, los intentos) se lee
 * de aquel módulo y no se repite. Deuda declarada: lo puso el hilo principal; cuando `contenido`
 * pase por este juego, se transcribe de su `CNT-XX`.
 */
export const VARIANTES = {
  titulo: 'Otros modos',
  /** El botón de la portada del juego y lo que hay adentro, en un renglón. */
  puerta: 'Otros modos',
  puertaQue: 'Al revés, picado o en ronda.',
  canta: 'La misma cinta, tocada a mano.',
  descripcion: 'Cinco maneras de jugar a Adiviná el tema: al revés, dos a la vez, picado, pista por pista y en ronda.',
  volverAlJuego: 'Adiviná el tema',
  volverALosModos: '← Modos',

  /** La recomendación al que sacó toda la vuelta en menos de 45 segundos. */
  veloz: 'Volaste. Probá con estos.',
  verTodos: 'Mirá los cinco modos',

  cargando: 'Cargando la cinta',
  noCargo: 'No cargó. Fijate la conexión.',
  probaDeNuevo: 'Probá de nuevo',
  frenado: 'El navegador frenó el sonido. Tocá otra vez.',

  cadaUno: (n: number) => `${n} cada uno`,
  quedaElOtro: 'Te queda el otro, solo',
  derecho: { reves: 'Así va, derecho', picado: 'Así iba, entera', dos: 'Eran estos dos', pistas: 'Así suena' },
  losDos: '¡Los dos!',
  sacasteUno: 'Sacaste uno',
  seEscapo: 'Se te escapó',
  solo: 'Escuchalo solo',
  noSalio: 'no salió',
  otroModo: 'Probá otro modo',
  paraCompartir: (sacados: number, total: number, modo: string) =>
    `Saqué ${sacados} de ${total} en «${modo}», de Adiviná el tema. ¿Te da el oído?`,
} as const;

export const MODOS_COPY = {
  reves: { titulo: 'Al revés', canta: 'La cinta te vuelve encima.', nombra: 'El tema suena de atrás para adelante.' },
  dos: { titulo: 'Dos a la vez', canta: 'Dos casetes en la misma boca.', nombra: 'Suenan dos temas juntos. Sacá los dos.' },
  picado: { titulo: 'Picado', canta: 'Le pasaron la tijera a la cinta.', nombra: 'El tema está cortado y desordenado.' },
  pistas: { titulo: 'Pista por pista', canta: 'Arranca la batería sola.', nombra: 'Después entran el bajo, la guitarra y la voz.' },
  mesa: { titulo: 'Pasá el teléfono', canta: 'Todos los dedos arriba de la mesa.', nombra: 'De dos a seis, con un solo teléfono.' },
} as const;

export const PASOS = {
  reves: { tenes: (s: string) => `Tenés ${s} s al revés` },
  dos: { tenes: (s: string) => `Tenés ${s} s de audio` },
  dameMas: (s: string) => `Dame ${s} s más`,
  picado: {
    tenes: (n: number) => (n === 1 ? 'Tenés la cinta entera' : `Tenés ${n} pedazos`),
    dame: (n: number) => (n === 1 ? 'Pegala entera' : `Pegala en ${n}`),
  },
  pistas: {
    solaBateria: 'Tenés la batería',
    todas: 'Tenés la banda entera',
    entro: ['Entró la batería', 'Entró el bajo', 'Entró la guitarra', 'Entró la voz'],
    dame: ['Que entre la batería', 'Que entre el bajo', 'Que entre la guitarra', 'Que entre la voz'],
    nombres: ['Batería', 'Bajo', 'Guitarra', 'Voz'],
    callar: 'Callala',
    soltar: 'Soltala',
  },
} as const;

export const MESA = {
  reglas: (paraGanar: number) => [
    'Pongan el teléfono en el medio.',
    'El que lo sabe toca su número y escribe el tema.',
    'Si le erra, queda afuera y se larga de nuevo.',
    `Gana el que llega a ${paraGanar}.`,
  ],
  cuantos: '¿Cuántos son?',
  jugadores: (n: number) => `${n} jugadores`,
  pulsador: (n: number, puntos: number, tope: number, afuera: boolean) =>
    `Jugador ${n}, ${puntos} de ${tope}${afuera ? ', afuera de este tema' : ''}`,
  enLaMesa: 'Teléfono en la mesa.',
  larga: 'Largá',
  atentos: 'Atentos',
  toca: 'Tocá tu número',
  nadie: 'Nadie la cantó.',
  otraVez: 'Otra vez',
  vaDeNuevo: 'Va de nuevo',
  probaOtro: 'Probá con otro',
  cual: (n: number) => `Jugador ${n}, ¿cuál es?`,
  quedan: (s: number) => `Te quedan ${s} s`,
  noLaSe: 'No la sé',
  noLaSupo: 'No la supo',
  noEra: (titulo: string) => `No era ${titulo}`,
  seFueElTiempo: 'Se le fue el tiempo',
  aLaMesa: (que: string) => `${que}. Teléfono a la mesa.`,
  gano: (n: number) => `Ganó el jugador ${n}.`,
  punto: (n: number) => `Punto para el jugador ${n}.`,
  noLaSaco: 'No la sacó nadie.',
  elQueSigue: 'El que sigue',
  otraPartida: 'Otra partida',
} as const;

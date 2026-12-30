/**
 * El texto de "El impostor" (`D-120`). Lo audita `voz.test.ts`.
 *
 * Le habla a la ronda ("señalen") y, cuando el teléfono está en una sola mano, a quien lo tiene
 * ("tapá la pantalla"). Las reglas se dicen en el momento en que hacen falta, no antes (`D-93`).
 */
export const CASETE = {
  titulo: 'El impostor',
  baja: 'Uno de la ronda no sabe nada. Un solo teléfono para todos: lo van pasando, ven un bicho, un tema o un disco, tiran una palabra cada uno y sacan quién no lo vio.',
} as const;

export const PORTADA = {
  subtitulo: 'Un solo teléfono, de tres a ocho. Todos ven lo mismo, menos uno.',
  mazo: 'Con qué mazo',
  mazos: { bichos: 'Bichos', temas: 'Temas', discos: 'Discos' },
  quienes: 'Quiénes juegan',
  jugador: (n: number) => `Jugador ${n}`,
  nombreDe: (n: number) => `Nombre del jugador ${n}`,
  sumar: 'Sumá a otro',
  sacar: (nombre: string) => `Sacá a ${nombre}`,
  boton: 'Repartí',
} as const;

export const REPARTO = {
  pase: 'Pasale el teléfono a',
  cara: 'Que no te lean la cara.',
  soy: (nombre: string) => `Soy ${nombre}`,
  espera: (n: number) => `Esperá ${n}`,
  tapa: 'Tapá la pantalla',
  /** Las dos tarjetas tienen las mismas líneas y casi el mismo largo: de reojo son iguales. */
  sello: 'Solo para vos',
  recorda: 'Quedátelo en la cabeza.',
  impostor: 'Sos el impostor',
  disimula: 'Escuchá y disimulá.',
  cierra: (n: number) => `Se cierra sola en ${n}`,
} as const;

export const MESA = {
  arranca: (nombre: string) => `Arranca ${nombre}`,
  como: {
    bichos: 'Una palabra cada uno sobre el bicho, sin nombrarlo. Dos vueltas.',
    temas: 'Una palabra cada uno sobre el tema, y ninguna del título. Dos vueltas.',
    discos: 'Una palabra cada uno sobre el disco, y ninguna del título. Dos vueltas.',
  },
  nueve: 'Los nueve de la mesa',
  senalen: 'Señalen',
  olvido: 'Me olvidé cuál era',
  quien: '¿Quién se olvidó?',
  nadieSabe: 'El impostor también puede entrar: volver a mirar no canta a nadie.',
  volver: 'Volvé a la mesa',
} as const;

export const SENALAR = {
  cuenta: 'A la cuenta de tres, todos señalan',
  ya: 'Señalen a uno',
  dedos: '¿Quién juntó más dedos?',
  empate: 'Empataron: otra vuelta',
} as const;

export const FINAL = {
  era: (nombre: string) => `Era ${nombre}`,
  ultima: {
    bichos: 'Te queda una: ¿cuál era el bicho?',
    temas: 'Te queda una: ¿cuál era el tema?',
    discos: 'Te queda una: ¿cuál era el disco?',
  },
  escapo: 'Se les escapó',
  cazado: 'Lo cazaron',
  robo: 'Lo cazaron, y sabía igual',
  impostor: (nombre: string) => `El impostor era ${nombre}.`,
  carta: { bichos: 'El bicho era', temas: 'El tema era', discos: 'El disco era' },
  tabla: 'La tabla de la noche',
  suma: (n: number) => `+${n}`,
  puntos: (n: number) => (n === 1 ? '1 punto' : `${n} puntos`),
  otra: 'Otra ronda',
  cambiar: 'Cambien jugadores o mazo',
} as const;

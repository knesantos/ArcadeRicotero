/**
 * El texto de "Más o menos" (`US-10`).
 *
 * Lo escribió `contenido` en `CNT-25` y el hilo principal lo transcribe acá. Lo audita
 * `voz.test.ts`, que entra con el juego y no después (la lección de `dos-ejes`: un módulo
 * que llega tarde al barrido pasa un tiempo pareciendo auditado sin estarlo).
 *
 * La mecánica: una pregunta con respuesta de número y una referencia de la misma unidad.
 * El jugador dice si la respuesta real es más o menos (para años: antes o después) que la
 * referencia. Se juega hasta el primer error (`D-48`).
 */

import type { Familia, Tramo } from './partida.ts';
import type { Plantillas } from './datos.ts';

export const PANTALLA_0 = {
  /** Fijo: es la mecánica dicha en rioplatense (`D-48`). */
  titulo: 'Más o menos',
  /**
   * Regla de las dos líneas: el título ya nombra el juego, así que el subtítulo es el que
   * canta. Una frase sola desde `D-93`.
   */
  subtitulo: 'Más o menos, hasta que le erres una.',
  /** Registro 3: de dónde salen los números (`UX-34` §3.1). Desde `D-93` va en los créditos del pie. */
  fuentes: 'Los números salen de Wikipedia, del libro del Indio, del cancionero del sitio y de setlist.fm, donde la gente anota qué sonó en cada recital.',
  boton: 'Jugá',
  /**
   * Lo que dice la entrada cuando alguien llega por el desafío de un amigo. La racha es
   * abierta: no hay un "de T" que leer, así que `total` queda en la firma y no se nombra.
   */
  desafio: (puntaje: number, _total: number, nombre?: string) =>
    nombre ? `${nombre} llegó a una racha de ${puntaje}. ¿La superás?` : `Te desafiaron con una racha de ${puntaje}. ¿La superás?`,
} as const;

/** Lo más largo que entra entero en dos renglones de la tecla, a 375 px. */
export const LARGO_DE_TECLA = 24;

export type RotuloBoton = 'Más' | 'Menos' | 'Antes' | 'Después';

export const PARTIDA = {
  mas: 'Más',
  menos: 'Menos',
  antes: 'Antes',
  despues: 'Después',
  /**
   * El renglón de abajo de cada tecla, que dice contra qué se compara: "que «gato»", "que 12
   * años", "de 1990". `antes`/`después` van con "de" cuando enfrente hay un año pelado
   * ("antes de 1990") y con "que" cuando hay algo con nombre ("antes que «Oktubre»").
   */
  contraQue: (boton: RotuloBoton, contra: string, conNombre: boolean): string =>
    // Un nombre que no entra en la tecla no se corta: queda la palabra sola (`D-116`).
    contra.length > LARGO_DE_TECLA
      ? ''
      : `${!conNombre && (boton === 'Antes' || boton === 'Después') ? 'de' : 'que'} ${contra}`.trim(),
  /** La racha en curso, chica y siempre a la vista. */
  racha: (n: number) => `Racha: ${n}`,
  /** El único grito del sitio es el acierto (`D-33`). */
  acierto: '¡La diste!',
  /** No dice "mal" ni "perdiste": el texto acompaña, no marca. */
  error: 'Ahí se cortó la racha.',
  seguir: 'Seguí',
  /** Registro 3: la fuente de un dato. */
  fuente: (texto: string) => `Fuente: ${texto}`,
  /** Para `firmeza: "segun"`: "Según Clarín". */
  segun: (quien: string) => `Según ${quien}`,
} as const;

/**
 * La pregunta de un duelo entre dos datos con nombre, por medida (`CTR-20.2`): las dos cosas
 * van nombradas en la frase, así se entiende qué se compara contra qué sin mirar la mesa.
 * `a` es la ficha tapada y `b` la que está a la vista; ya llegan con sus comillas si las llevan.
 * Cortas: ninguna pregunta pasa de 100 letras (`D-116`), y los nombres que no entran no se
 * cruzan. `pozo.test.ts` falla si una medida compartida no tiene la suya.
 */
export const DUELO: Readonly<Record<string, (a: string, b: string) => string>> = {
  'anio-disco': (a, b) => `¿El disco ${a} salió antes o después que ${b}?`,
  'temas-disco': (a, b) => `¿El disco ${a} tiene más o menos temas que ${b}?`,
  duracion: (a, b) => `¿El tema ${a} dura más o menos que ${b}?`,
  'en-vivo': (a, b) => `¿${a} está en más o menos listas de recitales que ${b}?`,
  palabra: (a, b) => `¿La palabra ${a} está en más o menos temas que ${b}?`,
  'anio-nacimiento': (a, b) => `¿Nació ${a} antes o después que ${b}?`,
  'edad-lozanazo': (a, b) => `En el Lozanazo, ¿${a} tenía más o menos años que ${b}?`,
  'edad-gulp': (a, b) => `En 1985, ¿${a} cumplió más o menos años que ${b}?`,
  'anio-show': (a, b) => `¿${mayuscula(a)} fue antes o después que ${b}?`,
  'asistentes-recital': (a, b) => `¿Fue más o menos gente a ${a} que a ${b}?`,
  'anio-hito': (a, b) => `¿${mayuscula(a)} fue antes o después que ${b}?`,
  'anio-despues': (a, b) => `¿${mayuscula(a)} llegó antes o después que ${b}?`,
  'anio-nombre': (a, b) => `¿El nombre ${a} llegó antes o después que ${b}?`,
  'anio-ingreso': (a, b) => `¿${a} entró a los Redondos antes o después que ${b}?`,
  'anio-solista': (a, b) => `¿${a} salió antes o después que ${b}?`,
  'temas-solista': (a, b) => `¿${a} tiene más o menos temas que ${b}?`,
  'anio-tema': (a, b) => `¿El tema ${a} salió antes o después que ${b}?`,
  'duracion-disco': (a, b) => `¿El disco ${a} dura más o menos que ${b}?`,
  'tema-largo': (a, b) => `¿El tema más largo de ${a} dura más o menos que el de ${b}?`,
  'temas-largos': (a, b) => `¿${a} tiene más o menos temas de más de 4 minutos que ${b}?`,
  'tope-disco': (a, b) => `¿El hit en vivo de ${a} está en más o menos listas que el de ${b}?`,
  'palabras-letra': (a, b) => `¿${a} usa más o menos palabras distintas que ${b}?`,
};

function mayuscula(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/** Las medidas cuyo sujeto es un título o una palabra: van entre comillas. */
export const ENTRE_COMILLAS: ReadonlySet<string> = new Set([
  'anio-disco',
  'temas-disco',
  'duracion',
  'en-vivo',
  'palabra',
  'anio-tema',
  'duracion-disco',
  'tema-largo',
  'temas-largos',
  'tope-disco',
  'palabras-letra',
]);

/** Cómo se conoce un título largo. Lo que no está acá va como está en el disco. */
const NOMBRES_CORTOS: Readonly<Record<string, string>> = {
  'Las increíbles andanzas del Capitán Buscapina en Cybersiberia': 'Capitán Buscapina',
  'Una piba con la remera de Greenpeace…': 'La piba de Greenpeace',
  'Mariposa Pontiac - Rock del país': 'Mariposa Pontiac',
  'El infierno está encantador esta noche': 'El infierno está encantador',
  '¡Es hora de levantarse querido!': 'Es hora de levantarse',
  'Último bondi a Finisterre': 'Último bondi',
  'Un baión para el ojo idiota': 'Un baión',
  '¡Bang! ¡Bang!… Estás liquidado': '¡Bang! ¡Bang!',
  'El tesoro de los inocentes (Bingo Fuel)': 'El tesoro de los inocentes',
  'Pajaritos, bravos muchachitos': 'Pajaritos',
  'El ruiseñor, el amor y la muerte': 'El ruiseñor',
  'A través del mar de los sargazos': 'Sargazos',
};

export function nombreCorto(titulo: string): string {
  return NOMBRES_CORTOS[titulo] ?? titulo;
}

/** El nombre corto de cada familia: el sello neutro de la cabecera (`UX-34` §3.2). */
export const FAMILIAS: Readonly<Record<Familia, string>> = {
  'la-banda': 'LA BANDA',
  'la-gente': 'LA GENTE',
  'los-recitales': 'LOS RECITALES',
  'los-discos': 'LOS DISCOS',
  'lo-que-dura': 'LO QUE DURA',
  'en-vivo': 'EN VIVO',
  'las-palabras': 'LAS PALABRAS',
};

/** Los tres encabezados del resultado, según la racha (0–2, 3–7, 8+). Registro 1. */
export const TRAMOS: Readonly<Record<Tramo, string>> = {
  bajo: 'Tirás la carta y cruzás los dedos.',
  medio: 'Le vas agarrando la mano.',
  alto: 'Se lo cantás de memoria.',
};

export const RESULTADO = {
  rotulo: 'Se terminó.',
  /** El rótulo de la cifra grande del resultado. */
  rotuloRacha: 'Tu racha',
  /** `localStorage`, clave `arcade.mas-o-menos.mejor` (`D-48`). */
  mejor: (n: number) => `Tu mejor racha: ${n}`,
  /** El encabezado de la pregunta que cortó la racha. */
  teCorto: 'Te cortó acá',
  /** Cuando se acaban las preguntas del pozo sin errar ninguna. */
  victoria: 'Se acabaron las preguntas. No le erraste a ninguna.',
  compartir: 'Compartí',
  deNuevo: 'Jugá de nuevo',
  volver: 'Volvé al fichín',
  /** `ADR-02`, forma `marcador`: `p` la racha, `t` la cantidad de preguntas del pozo. */
  paraCompartir: (racha: number) =>
    `Llegué a una racha de ${racha} en Más o menos, en el fichín ricotero. ¿La superás?`,
  copiado: 'Se copió el enlace.',
  aManoTitulo: 'Copiá esto y mandalo',
} as const;

/**
 * Las fichas (ronda de pulida, 2026-11-20). El objeto del juego es la ficha boca abajo de la
 * acotación de la portada: la racha es la pila de las que ganaste, y la respuesta es darla
 * vuelta. Lo audita `voz.test.ts` con el resto del módulo.
 */
export const FICHAS = {
  /** El nombre del juego, para la tarjeta. */
  juego: PANTALLA_0.titulo,
  /** El rótulo del contador de la cabecera y de la tarjeta. Registro 3. */
  racha: 'Racha',
  /** Lo que suma un acierto: vuela de la ficha de la respuesta al contador. */
  suma: '+1',
  /** El paso al resultado, cuando esa respuesta cortó la racha. */
  alResultado: 'Mirá cómo te fue',
  /** El interruptor de los ruidos: la frase entera en la portada, la tecla en la cabecera. */
  ruidosApagar: 'Apagá los ruidos',
  ruidosPrender: 'Prendé los ruidos',
  ruidosTecla: 'Ruidos',
  /** La hazaña: pasar tu mejor racha de este aparato. */
  hazana: '¡Tu mejor racha!',
  /** La puerta de lo que se plegó en la ficha de la respuesta, en ventanas bajas. */
  leerMas: 'Leé más',
  /** La chapa de la cabecera: la marca a pasar, en corto. Registro 3. */
  mejorCorta: (n: number) => `Mejor: ${n}`,
  /** Entre las dos fichas, mientras la tuya está boca abajo. */
  contra: 'contra',
  /** El nombre de tu ficha cuando el dato no tiene uno propio: es el número que se pregunta. */
  laRespuesta: 'La respuesta',
  /** El nombre de la otra ficha cuando el número lo pone el juego. */
  laMesa: 'La mesa dice',
  /** Lo que lee el lector de pantalla donde la vista ve el dorso de la ficha. */
  tapada: 'Ficha boca abajo.',
  /** Lo que lee el lector de la pila de la cabecera. */
  pila: (n: number) => (n === 1 ? '1 ficha ganada' : `${n} fichas ganadas`),
} as const;

/**
 * El detalle auditable de una palabra (`UX-34` §3.4): en el revelado de cada paso y en el
 * panel de lo que te cortó. No empieza con "Ver": `voz.test.ts` lo lee como infinitivo.
 */
export const DETALLE_PALABRA = {
  formasContadas: (formas: readonly string[]) => `Formas contadas: ${formas.join(', ')}.`,
  verEnCuales: 'EN CUÁLES TEMAS',
} as const;

/**
 * El bloque de setlist.fm al revelar un dato de `en-vivo` (`RNF-CTR-19-A`, `RNF-CTR-20-B`):
 * qué mide ya lo dice la pregunta y la fuente; esto suma el enlace a la página y la fecha,
 * en el mismo bloque. La enmienda de `BR-18` (b) para `US-10` deja el número grande porque
 * es la respuesta, a condición de que estas dos piezas estén al lado.
 */
export const EN_VIVO = {
  /**
   * La línea chica de la caja de referencia cuando la referencia es un dato de setlist.fm.
   * Sin enlace, a propósito: la página de estadísticas lista todos los conteos, y un enlace
   * antes de responder le regalaría la respuesta al que lo toca (`REV-16`, `FIND-84`; la
   * enmienda de `BR-18` (b) en `PRD-mas-o-menos.md`).
   */
  enCaja: (fecha: string) => `Son las listas de temas que la gente carga en setlist.fm. Consultado el ${fecha}.`,
  enlace: 'Mirá el conteo en setlist.fm',
  /** `fecha` ya viene como día-mes-año. */
  consultado: (fecha: string) => `Consultado el ${fecha}.`,
} as const;

/** Cómo se dice el número con su unidad, cuidando el singular (`CNT-25`). */
export const UNIDADES = {
  temas: ['tema', 'temas'],
  listas: ['lista', 'listas'],
  palabras: ['palabra', 'palabras'],
} as const satisfies Record<string, readonly [string, string]>;

/** Las líneas de fuente (registro 3) de las familias derivadas. */
export const FUENTES = {
  discos: 'Wikipedia, la lista de temas de cada disco.',
  duracion: 'Wikipedia, lo que dura cada tema en el disco.',
  duracionSumada: 'Wikipedia, sumando lo que dura cada tema del disco.',
  letra: 'Del cancionero del sitio, contando cada palabra una sola vez.',
  /** El total real cargado en setlist.fm, no un número fijo (256 hoy, `RES-90`). */
  enVivo: (totalSetlists: number) => `Según setlist.fm, sobre ${totalSetlists} listas de recitales de los Redondos que cargó la gente.`,
  /** Cuántos de los 105 tienen letra en el cancionero (hoy, 100). */
  palabra: (temasContados: number, total: number) =>
    `Del cancionero del sitio, sobre ${temasContados} de los ${total} temas.`,
  /** Un dato con fuente: "Fuente: Wikipedia." */
  hecho: (nombres: string) => `${PARTIDA.fuente(nombres)}.`,
  /** Un dato `segun`: nombra a quien lo dijo, y dónde. */
  segun: (quien: string, nombres: string) => `${PARTIDA.segun(quien)} (${nombres}).`,
} as const;

/**
 * Las plantillas de las familias derivadas, en la forma que pide `datos.ts`.
 *
 * El nombre del disco, del tema o de la palabra va entre comillas latinas, como en el resto
 * del sitio: «Jijiji».
 */
export const PLANTILLAS: Plantillas = {
  duelo: DUELO,
  conComillas: ENTRE_COMILLAS,
  corto: nombreCorto,
  anioDisco: {
    pregunta: (disco) => `¿En qué año salió el disco «${disco}»?`,
    fuente: PARTIDA.fuente(FUENTES.discos),
  },
  temasDisco: {
    pregunta: (disco) => `¿Cuántos temas tiene el disco «${disco}»?`,
    fuente: PARTIDA.fuente(FUENTES.discos),
    unidad: UNIDADES.temas,
  },
  duracion: {
    pregunta: (tema) => `¿Cuánto dura el tema «${tema}», en el disco?`,
    fuente: PARTIDA.fuente(FUENTES.duracion),
  },
  anioTema: {
    pregunta: (tema) => `¿En qué año salió el disco que trae «${tema}»?`,
    fuente: PARTIDA.fuente(FUENTES.discos),
  },
  duracionDisco: {
    pregunta: (disco) => `¿Cuánto dura el disco «${disco}», sumando todos sus temas?`,
    fuente: PARTIDA.fuente(FUENTES.duracionSumada),
  },
  temaLargo: {
    pregunta: (disco) => `¿Cuánto dura el tema más largo del disco «${disco}»?`,
    fuente: PARTIDA.fuente(FUENTES.duracion),
    explicacion: (tema) => `Es «${tema}».`,
  },
  temasLargos: {
    pregunta: (disco) => `¿Cuántos temas del disco «${disco}» duran más de cuatro minutos?`,
    fuente: PARTIDA.fuente(FUENTES.duracion),
    unidad: UNIDADES.temas,
  },
  topeDisco: {
    pregunta: (disco) => `¿En cuántas listas de recitales figura el tema más anotado de «${disco}»?`,
    explicacion: (tema) => `Es «${tema}».`,
  },
  anioSolista: {
    pregunta: (disco) => `¿En qué año salió el disco ${disco}?`,
  },
  temasSolista: {
    pregunta: (disco) => `¿Cuántos temas tiene el disco ${disco}?`,
    unidad: UNIDADES.temas,
  },
  palabrasLetra: {
    pregunta: (tema) => `¿Cuántas palabras distintas tiene la letra de «${tema}»?`,
    fuente: FUENTES.letra,
    unidad: UNIDADES.palabras,
  },
  sujetoSolista: (titulo, de) => `«${titulo}» ${de}`,
  enVivo: {
    /** "Figura en" y no "se tocó": son setlists que carga la gente (`D-48`, `RES-90`). */
    pregunta: (tema) => `¿En cuántas listas de recitales de los Redondos figura «${tema}»?`,
    fuente: FUENTES.enVivo,
    unidad: UNIDADES.listas,
  },
  palabra: {
    pregunta: (palabra) => `¿En cuántos temas de los Redondos aparece la palabra «${palabra}»?`,
    fuente: FUENTES.palabra,
    unidad: UNIDADES.temas,
  },
  fuenteHecho: FUENTES.hecho,
  fuenteSegun: FUENTES.segun,
};

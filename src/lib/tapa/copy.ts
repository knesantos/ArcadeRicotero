/**
 * El texto de "adivinar la tapa" (`US-04`).
 *
 * **Deuda declarada:** el quiz saca sus cadenas de `CNT-05`, escrita por `contenido`.
 * Para este juego todavía no existe la `CNT-XX` equivalente, así que estas cadenas las
 * puso el hilo principal siguiendo `CNT-02` (guía de tono) y `D-17` (voseo, sin
 * anglicismos). Cuando `contenido` escriba la suya, este archivo se transcribe de ahí y
 * deja de ser criterio propio. Está anotado en `Docs/SUGERENCIAS/`.
 */

export const PANTALLA_0 = {
  titulo: 'Adiviná la tapa',
  subtitulo:
    'Rocambole dibujó; vos ponés el disco. Arranca fácil y se pone bravo.',
  boton: 'Empezá',
  /** Lo que va arriba de los cuatro modos: una instrucción, registro 3. */
  elegi: 'Elegí cómo la mirás',
  /**
   * Lo que lee el que llega por el enlace de un amigo, en lugar de la bajada (`ADR-02`,
   * forma `marcador`). El puntaje es lo que **dice** el otro: cualquiera edita la URL.
   */
  desafio: (aciertos: number, total: number, nombre?: string) =>
    nombre
      ? `${nombre} dice que adivinó ${aciertos} de ${total} tapas. Arranca fácil: a ver cuántas te salen.`
      : `Te desafiaron con ${aciertos} de ${total} tapas. Arranca fácil: a ver cuántas te salen.`,
} as const;

/**
 * Los cuatro modos (`modos.ts`), del más fácil al más bravo. El botón nombra en voseo
 * imperativo (`D-17`) y la bajada dice seco qué se ve. `nombre` es como lo dice el
 * resultado y el texto para compartir.
 */
export const MODOS_COPY = {
  imprenta: {
    boton: 'Mirala imprimirse',
    bajada: 'Entera, tinta por tinta. La más fácil.',
    nombre: 'en la imprenta',
    pregunta: '¿De qué disco es esta tapa?',
  },
  detalle: {
    boton: 'Mirá un pedazo',
    bajada: 'Un recorte que se achica.',
    nombre: 'por un pedazo',
    pregunta: '¿De qué disco es este pedazo de tapa?',
  },
  remolino: {
    boton: 'Desenroscala',
    bajada: 'Entera, retorcida como un trapo.',
    nombre: 'en remolino',
    pregunta: '¿Qué tapa quedó retorcida acá?',
  },
  colores: {
    boton: 'Leé los colores',
    bajada: 'Solo sus tintas, por lo que ocupa cada una. La más brava.',
    nombre: 'por los colores',
    pregunta: '¿De qué tapa son estas tintas?',
  },
} as const;

export const PARTIDA = {
  /** No nombra el disco: nombrarlo sería contar la respuesta. */
  altImagen: 'Arte de tapa sin identificar: es lo que hay que adivinar.',
  seguir: 'Seguí',
  /** Imprenta: pedir la tinta siguiente, y cuando ya están las tres. */
  otraTinta: 'Pedí otra tinta',
  sinTinta: 'Ya están las tres tintas',
  altRemolino: 'Tapa sin identificar, retorcida: es lo que hay que adivinar.',
  altColores: 'Las tintas de una tapa sin identificar, cada una del ancho de lo que ocupa.',
  ok: '¡La tenías!',
  no: 'No era esa.',
  eraLa: 'Era',
  /**
   * `CNT-14` §3: al fallar, la tapa entera se imprime en una sola tinta (`T-206`) y la
   * frase lo dice con las mismas palabras que "Adiviná el tema" — es el mismo efecto.
   * Se compone: `${no} ${eraLa} ${disco}, ${enClave}` → "No era esa. Era Oktubre, en una tinta."
   */
  enClave: 'en una tinta.',
  /**
   * Lo que lee quien no ve la tapa que se terminó de imprimir (`T-206`). Acá sí nombra el
   * disco: la respuesta ya se dio, y `altImagen` —la del recorte, que la calla— queda para
   * mientras se juega. La de la clave dice que llegó una sola tinta, que es la diferencia
   * que se ve.
   */
  altTapaEntera: (disco: string) => `Tapa de ${disco}`,
  altTapaClave: (disco: string) => `Tapa de ${disco}, en una tinta`,
  credito: (autor: string) => `Tapa: ${autor}, en baja resolución.`,

  edicion: (e: string) => `La imagen es de: ${e}.`,
  progreso: (n: number, total: number) => `${n} de ${total}`,
} as const;

export const RESULTADO = {
  titulo: 'Cómo te fue',
  puntaje: (aciertos: number, total: number) => `${aciertos} de ${total}`,
  denuevo: 'Otra vuelta',
  otroModo: 'Probá de otra manera',
  /** Bajo el puntaje: de qué manera se jugó. */
  modo: (nombre: string) => `Jugaste ${nombre}.`,
  volver: 'Volvé al fichín',
  /** Compartir (`CNT-26`): texto y enlace, sin tarjeta, como "Más o menos". */
  compartir: 'Compartí',
  paraCompartir: (aciertos: number, total: number, modo?: string) =>
    `Adiviné ${aciertos} de ${total} tapas${modo ? ` ${modo}` : ''} en el fichín ricotero. ¿Vos cuántas adivinás?`,
  copiado: 'Se copió el enlace.',
  aManoTitulo: 'Copiá esto y mandalo',
} as const;

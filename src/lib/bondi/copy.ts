/**
 * El texto de "Último bondi a Finisterre" (`D-94`).
 *
 * Todo lo que el juego dice vive acá, que es donde `voz.test.ts` lo audita: ni la isla ni la
 * página escriben una palabra propia. Tres registros (`.claude/rules/voz-ricotera.md` §5):
 *
 * - **Canta** el título de cada tarjeta: ocho palabras o menos, y no explica.
 * - **Nombra** todo lo demás: qué hay que hacer, cuánto vale, qué pasó. Seco.
 * - Los botones, en voseo y sin infinitivo (`D-17`).
 *
 * Los nombres de las tres primeras cuadras son tres pedazos de la letra de «Gualicho», el tema
 * del que sale el juego entero: el Zumba, el bondi a Finisterre, el amor del que raja, el full
 * que cuesta armar, el chaparrón y la tormenta. El sitio no le pone palabras en la boca a nadie:
 * las cita, y dice de dónde son en el pie. Las otras seis cuadras y las cinemáticas (`CINE`,
 * `T-540`) cuentan esa historia **con palabras propias**: no hay ni un verso copiado ahí, y
 * nadie habla en primera persona.
 */

/** El casete del portal: el título nombra y la primera frase de la bajada canta. */
export const CASETE = {
  titulo: 'Último bondi a Finisterre',
  baja: 'Rajá del amor y colgate del último. Plataformas por la vereda, de noche: nueve cuadras, tres vidas y una historia.',
} as const;

/** Las nueve cuadras, en el orden en que se juegan. El `id` es el del nivel en `bondi.json`. */
export const CUADRAS = [
  { id: 'BON-01', nombre: 'Rajando del amor' },
  { id: 'BON-02', nombre: 'Puede ser chaparrón' },
  { id: 'BON-03', nombre: 'Pero también tormenta' },
  { id: 'BON-06', nombre: 'El barrio a oscuras' },
  { id: 'BON-04', nombre: 'Atrás del beso nuevo' },
  { id: 'BON-07', nombre: 'Por arriba de los techos' },
  { id: 'BON-08', nombre: 'La feria todavía dormida' },
  { id: 'BON-05', nombre: 'Antes de que aclare' },
  { id: 'BON-09', nombre: 'Con el viento en la cara' },
] as const;

export const PORTADA = {
  /** La que canta. */
  acotacion: 'El último pasa una sola vez.',
  /** La que nombra: qué hay que hacer. */
  como: 'Corré y saltá hasta la parada. El bondi arranca apenas te ve: colgate de atrás, o caele al techo.',
  junta: 'Cinco naipes arman un full, y un full es una vida más.',
  teclas: 'En la computadora: flechas o A y D para correr; espacio, W o flecha arriba para saltar.',
  boton: 'Jugá',
  /** El segundo botón de la portada, para el que ya la vio y la quiere ver de nuevo. */
  historia: 'Mirá la historia',
  /** Lo que se ve si el navegador no deja dibujar. */
  sinDibujo: 'Este navegador no deja dibujar el juego.',
} as const;

/** Los rótulos del marcador. Registro 3. */
export const MARCADOR = {
  vidas: 'Vidas',
  puntos: 'Puntos',
  naipes: 'Naipes',
  reloj: 'Reloj',
  cuadra: (numero: number, total: number) => `Cuadra ${numero} de ${total}`,
  /** Para el lector de pantalla: el marcador entero, en una frase. */
  dicho: (vidas: number, puntos: number, naipes: number, segundos: number) =>
    `${vidas} vidas, ${puntos} puntos, ${naipes} de 5 naipes, ${segundos} segundos.`,
} as const;

/** Las tres teclas en pantalla. Son `aria-label`: a la vista son formas. */
export const TECLAS = {
  grupo: 'Mando',
  izquierda: 'Andá a la izquierda',
  derecha: 'Andá a la derecha',
  salto: 'Saltá',
} as const;

/** Los dos sellos del mueble. Dicen lo que hace el toque. */
export const SELLOS = {
  pausa: 'Pará',
  seguir: 'Seguí',
  sinSonido: 'Sacá el sonido',
  conSonido: 'Poné el sonido',
  enPausa: 'En pausa.',
} as const;

/**
 * Los dos sellos de la pantalla completa (`T-541`). Dicen lo que hace el toque, y cada estampa
 * está contenida en su `aria-label`, que trae el verbo entero. El que achica no dice "Salí":
 * al lado de "Pará" se leería como irse del juego.
 *
 * El que agranda tiene dos estampas. Afuera del modo dice `Pantalla completa`, que es como se
 * la busca. Adentro —en un teléfono se entra con "Jugá", y ahí el sello pide la del sistema—
 * dice `Agrandá`: va encima del área, al lado de `Achicá`, y la estampa larga tapaba la tarjeta.
 */
export const PANTALLA_COMPLETA = {
  ventana: 'Pantalla completa',
  entrar: 'Entrá a pantalla completa',
  masGrande: 'Agrandá',
  agrandar: 'Agrandá a pantalla completa',
  completa: 'Achicá',
  salir: 'Achicá la pantalla',
} as const;

/** Lo que el juego avisa mientras se juega: una línea, y se va sola. */
export const AVISOS = {
  full: 'Full. Una vida más.',
  gualicho: 'Gualicho: nada te toca.',
  faso: 'Faso: caés despacio.',
  fueguito: 'Si te tocan, volvés acá.',
  bocina: 'Arrancó. Colgate.',
  amor: 'Se acabó el reloj: te corre el amor.',
  seFue: 'Se fue sin vos.',
  viento: 'Viene viento: en el salto te lleva.',
} as const;

/** La tarjeta de fin de cuadra. */
export const PASASTE = {
  colgado: 'Te colgaste del bondi.',
  techo: 'Viajás arriba del techo.',
  porColgarte: (puntos: number) => `Colgado de atrás: ${puntos}`,
  porElTecho: (puntos: number) => `Arriba del techo: ${puntos}`,
  porElReloj: (puntos: number) => `Lo que sobró del reloj: ${puntos}`,
  llevas: (puntos: number) => `Llevás ${puntos} puntos.`,
  seguir: 'Seguí',
} as const;

/** La tarjeta de cuando se acaban las vidas. */
export const PERDISTE = {
  titulo: 'Te quedaste en la vereda.',
  hasta: (numero: number, nombre: string) => `Llegaste a la cuadra ${numero}: ${nombre}.`,
  puntos: (puntos: number) => `${puntos} puntos.`,
  /** Volver a la cuadra en la que se perdió, con tres vidas y los puntos en cero. */
  desdeAca: 'Seguí desde acá',
  /** Los puntos y lo que cuesta seguir, en un renglón: la tarjeta tiene que entrar en el tubo. */
  puntosYSeguir: (puntos: number) => `${puntos} puntos. Si seguís, van a cero.`,
} as const;

/** La tarjeta del final: las nueve cuadras pasadas, después de la última cinemática. */
export const FINAL = {
  titulo: 'Llegaste a Finisterre. No la olvidaste.',
  puntos: (puntos: number) => `${puntos} puntos.`,
  birras: (birras: number) => (birras === 1 ? 'Una birra en el camino.' : `${birras} birras en el camino.`),
  marca: (puntos: number) => `Tu marca en este aparato: ${puntos}.`,
  marcaNueva: 'Es tu marca en este aparato.',
} as const;

export const RESULTADO = {
  compartir: 'Compartí',
  deNuevo: 'Jugá de nuevo',
  volver: 'Volvé al fichín',
  copiado: 'Se copió el enlace.',
  aManoTitulo: 'Copiá esto y mandalo',
  paraCompartirFinal: (puntos: number) => `Me colgué del último bondi a Finisterre con ${puntos} puntos. ¿Llegás?`,
  paraCompartirVereda: (puntos: number, cuadra: number) =>
    `Hice ${puntos} puntos rajando del amor y el último bondi se me fue en la cuadra ${cuadra}. ¿Llegás?`,
} as const;

/**
 * Lo que está escrito adentro del área, en la letra de pixel: es dibujo, pero se lee. El bondi
 * lleva el nombre en la franja y el destino en el cartel de arriba.
 */
export const CARTELES = {
  kiosco: 'KIOSCO',
  bar: 'BAR',
  verduleria: 'VERDULERÍA',
  obra: 'OBRA',
  bondi: 'ÚLTIMO BONDI',
  destino: 'FINISTERRE',
} as const;

/**
 * Las cinemáticas (`cine.ts`): una línea por plano, abajo del área. Cuentan lo que se ve, en
 * segunda persona y en presente, como el resto del juego. Registro 2: frases cortas, y ninguna
 * explica la anterior. La entrada además dice cómo se juega, sin salirse de la historia.
 */
export const CINE = {
  seguir: 'Seguí',
  pasar: 'Pasá de largo',
  /** Para el lector de pantalla, cuando la función termina o se la pasa de largo. */
  fin: 'Terminó la historia.',
  planos: {
    // La entrada.
    pieza: 'Ella, vos y la tele prendida.',
    ventana: 'Una noche te fuiste sin mirar para arriba.',
    raje: 'Del amor se raja corriendo. Se acaba el reloj y te alcanza.',
    gualicho: 'Llevás un gualicho para olvidarla. Cinco naipes arman un full.',
    ultimo: 'El último a Finisterre pasa una sola vez. Colgate.',
    // Los entreactos.
    frenazo: 'El chofer te bajó de un frenazo. Y encima llueve.',
    atras: 'Mirás para atrás y te viene siguiendo. Te soltás.',
    rama: 'Se cortó la luz. La rama no la viste.',
    refugio: 'Paró de llover. Bajo el refugio, un beso nuevo.',
    seFue: 'Ella se fue a tomar el último. Corré.',
    corte: 'La calle está cortada. Cortás camino por los techos.',
    chancho: 'Subió el chancho a pedir boleto. No tenés.',
    alfajor: 'Bajaste al kiosco por un alfajor para ella. Arrancó.',
    rafaga: 'Hay olor a mar. Una ráfaga te arranca de la baranda.',
    // El final.
    llegada: 'Finisterre. Acá da la vuelta el último.',
    hombro: 'Ella apoya la cabeza. Vos mirás el agua.',
    mano: 'Abrís la mano. El gualicho no hizo nada.',
    otra: 'Abrazás a una. La otra no se baja.',
  },
} as const;

/** El pie del mueble: de dónde sale todo esto. Registro 3. */
export const PIE = 'Sobre la letra de «Gualicho», de Último bondi a Finisterre (1998).';

/** El `aria-label` del área. */
export const AREA = 'El juego: una vereda de noche y un bondi que espera al final. Entre cuadra y cuadra, la historia.';

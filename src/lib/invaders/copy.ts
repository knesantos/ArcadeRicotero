/**
 * El texto de "Alien Duce invaders" (`D-96`, `CNT-43`).
 *
 * Todo lo que el juego dice vive acá, que es donde `voz.test.ts` lo audita: ni la isla ni la
 * página escriben una palabra propia. Los textos son los de `CNT-43` §2 y §4, de `contenido`.
 *
 * - **Canta** el título de cada tarjeta y el de cada oleada: ocho palabras o menos.
 * - **Nombra** lo demás, seco.
 * - Los botones, en voseo y sin infinitivo (`D-17`).
 *
 * **El nombre es provisorio y lo eligió el usuario** (`D-96`, "Lo que queda"): *invaders* es un
 * anglicismo y `D-17` los veta; va como excepción declarada, a sabiendas, y la palabra no se
 * suma al glosario de `voz.test.ts`.
 *
 * Los títulos de las oleadas son versos de una línea, uno de cada tema del disco (`CNT-43`
 * §3), con la ortografía del corpus corregida donde le faltaba una tilde o una coma. El sitio
 * los cita: el pie dice de dónde son.
 */

/** El casete del portal: el título nombra, la bajada canta y es una sola línea (`CNT-43` §2). */
export const CASETE = {
  titulo: 'Alien Duce invaders',
  baja: 'Estás frito, angelito.',
} as const;

/** El verso que titula cada oleada, por el `tema` de `invaders.json`. */
export const OLEADAS: Readonly<Record<string, string>> = {
  'alien-duce': 'Alien Duce dice desde la TV',
  'estas-frito-angelito': 'Hay buitres en la tele',
  'el-arbol-del-gran-bonete': 'Su cuchillo de herrero afiló',
  drogocop: 'Su chumbo ya venía con la bronca',
  'la-pequena-novia-del-carioca': 'La barca pasó',
  'las-increibles-andanzas-del-capitan-buscapina-en-cybersiberia': 'Wálter invade la Tierra',
  gualicho: 'El zumba se colgó',
};

/**
 * El jefe (`D-96`, enmienda del 2026-12-21). El título es el verso que sigue al de la séptima:
 * «El zumba se colgó / del Bondi a Finisterre».
 */
export const JEFE = {
  numero: 'Queda uno.',
  titulo: 'Del Bondi a Finisterre',
  /** En el marcador, donde va la oleada. */
  corto: 'Final',
  lugar: 'El último bondi',
  dicho: (vidas: number, puntos: number) => `${vidas} vidas, ${puntos} puntos, el último bondi.`,
} as const;

export const PORTADA = {
  /** La que canta. */
  acotacion: 'Bajan de a uno y de a muchos.',
  /** La que nombra: qué hay que hacer. */
  como: 'Movete de lado y disparale a los bichos antes de que lleguen a la vereda.',
  /** Los controles van en la tarjeta de «Jugá», y cada aparato lee solo los suyos. En el teléfono: */
  dedo: 'Corré el dedo por la tira de abajo para moverte. Mientras lo apoyás, disparás.',
  /** En la computadora: */
  teclas: 'Flechas para moverte, espacio para disparar y P para parar.',
  boton: 'Jugá',
  sinDibujo: 'Este navegador no deja dibujar el juego.',
} as const;

/** Los rótulos del marcador. Registro 3. */
export const MARCADOR = {
  vidas: 'Vidas',
  puntos: 'Puntos',
  marca: 'Marca',
  oleadaRotulo: 'Oleada',
  oleada: (n: number, total: number) => `Oleada ${n} de ${total}`,
  /** Para el lector de pantalla: el marcador entero, en una frase. */
  dicho: (vidas: number, puntos: number, n: number, total: number) =>
    `${vidas} vidas, ${puntos} puntos, oleada ${n} de ${total}.`,
  /** Por cuánto vale cada bicho con la racha que llevás. */
  por: (n: number) => `×${n}`,
} as const;

/** El rótulo que se ve entre oleada y oleada. */
export const CAMBIO = {
  entra: (n: number, total: number) => `Oleada ${n} de ${total}`,
} as const;

/** Lo que el juego avisa mientras se juega: una línea, y se va sola. */
export const AVISOS = {
  tocaron: (quedan: number) => (quedan === 1 ? 'Te tocaron. Te queda una vida.' : `Te tocaron. Te quedan ${quedan} vidas.`),
  bajaron: 'Bajaron hasta la vereda.',
  bajoElJefe: 'El bondi llegó a la vereda.',
  /** La primera vez en la partida que la racha sube: ahí se aprende la regla. */
  racha: 'Sin errar, cada bicho vale doble.',
  /** La primera vez que le das al bondi que pasa por arriba. */
  abolla: 'Lo abollaste para la final.',
  /** La primera vez que un tiro da en el bondi del jefe. */
  chapa: 'La chapa aguanta. Tirale al zumba.',
} as const;

/** Los sellos del mueble. Dicen lo que hace el toque. */
export const SELLOS = {
  pausa: 'Pará',
  seguir: 'Seguí',
  enPausa: 'En pausa.',
  /** Lo que oye el lector cuando la partida sigue después de una pausa. */
  sigue: 'Sigue la partida.',
  sinSonido: 'Sacá el sonido',
  conSonido: 'Poné el sonido',
  /** El `aria-label` de la tira de mando. */
  tira: 'Tira de mando: arrastrá para moverte, apoyá para disparar',
} as const;

/** La tarjeta de cuando se acaba la partida sin bajar al jefe. */
export const PERDISTE = {
  titulo: 'Se acabó la función.',
  hasta: (n: number, titulo: string) => `Llegaste a la oleada ${n}: ${titulo}.`,
  hastaElJefe: 'Llegaste al último bondi.',
  bichos: (b: number) => (b === 0 ? 'Ningún bicho abajo.' : b === 1 ? 'Un bicho abajo.' : `${b} bichos abajo.`),
  puntos: (p: number) => `${p} puntos.`,
  racha: (n: number) => `${n} seguidos sin errar.`,
} as const;

/** La tarjeta de cuando se limpian las siete y cae el jefe. */
export const GANASTE = {
  titulo: 'Limpiaste el disco.',
  jefe: 'El zumba se bajó del bondi.',
  puntos: (p: number) => `${p} puntos.`,
} as const;

export const MARCA = {
  marca: (p: number) => `Tu marca en este aparato: ${p}.`,
  marcaNueva: 'Marca nueva en este aparato.',
  /** El sello de goma de la tarjeta (`UX-41` §3.7). */
  sello: 'Marca nueva',
} as const;

export const RESULTADO = {
  compartir: 'Compartí',
  deNuevo: 'Jugá de nuevo',
  volver: 'Volvé al fichín',
  copiado: 'Se copió el enlace.',
  aManoTitulo: 'Copiá esto y mandalo',
  paraCompartirCorta: (bichos: number, n: number) => `Bajé ${bichos} bichos del último bondi y caí en la oleada ${n}. ¿Llegás más lejos?`,
  paraCompartirJefe: (bichos: number) => `Bajé ${bichos} bichos y me pasó por arriba el último bondi. ¿Lo parás vos?`,
  paraCompartirCompleta: (p: number) => `Limpié el disco: ${p} puntos. ¿Llegás?`,
} as const;

/** El pie del mueble: de dónde sale todo esto. Registro 3 (`CNT-43` §5). */
export const PIE = 'Sobre los temas de Último bondi a Finisterre (1998). Efectos en 8 bits y «Alien duce».';

/** El `aria-label` del área. */
export const AREA = 'El juego: una formación de bichos que baja de a pasos y, en la vereda, la nave y dos paradas de bondi que la cubren.';

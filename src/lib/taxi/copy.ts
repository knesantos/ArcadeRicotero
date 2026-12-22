/**
 * El texto de "Toxi Taxi" (`D-95`).
 *
 * Todo lo que el juego dice vive acá, que es donde `voz.test.ts` lo audita: ni la isla ni la
 * página escriben una palabra propia. Tres registros (`.claude/rules/voz-ricotera.md` §5):
 *
 * - **Canta** el título de cada tarjeta: ocho palabras o menos, y no explica.
 * - **Nombra** todo lo demás: qué hay que hacer, cuánto se cobró, qué pasó. Seco.
 * - Los botones, en voseo y sin infinitivo (`D-17`).
 *
 * El juego sale de la letra de «Toxi-Taxi» —el taxi que va y viene, la sombra atrás, las moscas,
 * el toque, la fiera, el que cada día ve menos— pero **no copia un verso**: lo cuenta con
 * palabras propias, y el pie dice de qué tema sale. Nadie habla en primera persona.
 */

import type { LugarId } from './ciudad.ts';

/** El casete del portal: el título nombra y la primera frase de la bajada canta. */
export const CASETE = {
  titulo: 'Toxi Taxi',
  baja: 'No frenes: tu sombra viene pegada. Elegí pasaje, cobrá y seguí, de taxi por una ciudad que cada noche se ve menos.',
} as const;

export const PORTADA = {
  /** La que canta. */
  acotacion: 'Bandera libre y noche cerrada.',
  /** Las que nombran: qué hay que hacer. */
  como: 'Levantá gente y llevala antes de que se acabe el reloj. Si frenás o volvés sobre tus pasos, te alcanza tu sombra.',
  teclas: 'En la computadora: flechas o W, A, S y D para doblar; espacio para el toque de bocina.',
  /** En el celu no hay cruz: se juega con el dedo sobre el área (`T-552`). */
  dedo: 'En el celu: deslizá el dedo para doblar; dos toques seguidos, bocina.',
  boton: 'Jugá',
  /** Lo que se ve si el navegador no deja dibujar. */
  sinDibujo: 'Este navegador no deja dibujar el juego.',
} as const;

/** Los lugares de la ciudad, con su preposición puesta: dónde espera el pasaje y adónde va. */
export const LUGARES: Readonly<Record<LugarId, { readonly en: string; readonly a: string }>> = {
  terminal: { en: 'en la terminal', a: 'a la terminal' },
  zoo: { en: 'en el zoológico', a: 'al zoológico' },
  optica: { en: 'en la óptica', a: 'a la óptica' },
  bodegon: { en: 'en el bodegón', a: 'al bodegón' },
  plaza: { en: 'en la plaza', a: 'a la plaza' },
  kiosco: { en: 'en el kiosco', a: 'al kiosco' },
  cancha: { en: 'en la cancha', a: 'a la cancha' },
  mercado: { en: 'en el mercado', a: 'al mercado' },
};

/** El renglón de arriba del área: adónde hay que ir ahora. Registro 3. */
export const RUMBO = {
  elegi: 'Elegí a quién levantás.',
  conFiera: (donde: string) => `La fiera espera ${donde}.`,
  nadie: 'No espera nadie.',
  lleva: (adonde: string) => `Llevalo ${adonde}.`,
  llevaFiera: (adonde: string) => `La fiera va ${adonde}.`,
} as const;

/** Los rótulos del marcador. Registro 3. */
export const MARCADOR = {
  reloj: 'Reloj',
  guita: 'Guita',
  toques: 'Toques',
  noche: 'Noche',
  /** El sello de la racha: viajes cobrados seguidos sin que alcance la sombra. */
  racha: (seguidos: number) => `Racha ${seguidos}`,
  /** Para el lector de pantalla: el marcador entero, en una frase. */
  dicho: (segundos: number, guita: number, toques: number, noche: number, racha = 0) =>
    `${segundos} segundos, ${guita} de guita, ${toques} toques de bocina, noche ${noche}${racha > 1 ? `, racha de ${racha}` : ''}.`,
} as const;

/** Las teclas en pantalla. Las de doblar son `aria-label`: a la vista son formas. */
export const TECLAS = {
  grupo: 'Mando',
  arriba: 'Doblá para arriba',
  derecha: 'Doblá a la derecha',
  abajo: 'Doblá para abajo',
  izquierda: 'Doblá a la izquierda',
  toque: 'Tocá bocina',
  /** La única que lleva letra a la vista. */
  toqueVisible: 'Toque',
} as const;

/** Los dos sellos del mueble. Dicen lo que hace el toque. */
export const SELLOS = {
  pausa: 'Pará',
  seguir: 'Seguí',
  sinSonido: 'Sacá el sonido',
  conSonido: 'Poné el sonido',
  enPausa: 'En pausa.',
} as const;

/** Lo que el juego avisa mientras se juega: una línea, y se va sola. */
export const AVISOS = {
  sube: 'Subió. Arrancá.',
  fiera: 'Subió la fiera. Agarrate.',
  cobra: (guita: number) => `Cobraste ${guita}.`,
  propina: (guita: number) => `Cobraste ${guita}, con propina.`,
  sombra: 'Te alcanzó tu sombra.',
  sombraCorta: 'Te alcanzó tu sombra. Se cortó la racha.',
  seFue: 'Uno se cansó de esperar.',
  moscas: 'Moscas. Tocá bocina.',
  topa: 'Te topaste con uno.',
  topaColectivo: 'Te topaste con un colectivo.',
  sinToques: 'No quedan toques.',
  noche: 'Se cierra la noche: ves menos.',
  /** Cae junto con la noche: un aviso dice las dos cosas. */
  obra: 'Ves menos, y cortaron una calle.',
  /** Al empezar, en el celu: cómo se maneja sin cruz. */
  dedo: 'Deslizá para doblar. Dos toques: bocina.',
} as const;

/** La tarjeta del final: se acabó el reloj. Tres líneas y un sello: tiene que entrar en el área. */
export const FINAL = {
  titulo: 'Ya no queda noche.',
  cuenta: (guita: number, viajes: number) => (viajes === 1 ? `${guita} de guita en un viaje.` : `${guita} de guita en ${viajes} viajes.`),
  noche: (noche: number, racha: number) => (racha > 1 ? `Noche ${noche}. Mejor racha: ${racha}.` : `Llegaste a la noche ${noche}.`),
  /** La chapa: cómo te fue, en un sello. Va de menos a más plata. */
  chapa: (guita: number) =>
    guita < 1500 ? 'Peón de una noche' : guita < 4000 ? 'Tachero de parada' : guita < 8000 ? 'Tachero de la noche' : guita < 14000 ? 'Dueño de la chapa' : 'El que no frena',
  marca: (guita: number) => `Tu marca en este aparato: ${guita}.`,
  marcaNueva: 'Es tu marca en este aparato.',
} as const;

export const RESULTADO = {
  compartir: 'Compartí',
  deNuevo: 'Jugá de nuevo',
  volver: 'Volvé al fichín',
  copiado: 'Se copió el enlace.',
  aManoTitulo: 'Copiá esto y mandalo',
  paraCompartir: (guita: number, viajes: number, chapa: string) =>
    `${chapa}: hice ${guita} de guita en ${viajes} viajes con el Toxi Taxi, y la sombra atrás. ¿La pasás?`,
} as const;

/** El pie del mueble: de dónde sale todo esto. Registro 3. */
export const PIE = 'Sobre la letra de «Toxi-Taxi», de La mosca y la sopa (1991).';

/** El `aria-label` del área. */
export const AREA = 'El juego: una ciudad de noche vista desde arriba, un taxi y la sombra que lo sigue.';

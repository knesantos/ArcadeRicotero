/**
 * Los siete del Savoy (`D-119`): quién está en cada piso, dibujado en 24 × 38 cuadraditos.
 *
 * Son caricaturas de pocos bloques: el que manda es el instrumento. Quién hace qué en la banda sale
 * de la Redondopedia (Poli en la organización, Walter Sidotti en la batería, Semilla Bucciarelli en
 * el bajo, Skay Beilinson en la guitarra, Sergio Dawi en el saxo, Rocambole en las tapas y el Indio
 * Solari en la voz). La ropa es invento.
 */

import type { Tinta } from './tintas.ts';

type Trazo = (tinta: Tinta, x: number, y: number, w: number, h: number) => void;

interface Pinta {
  readonly ropa: Tinta;
  readonly mangas: Tinta;
  readonly pantalon: Tinta;
  readonly pelo: Tinta | null;
}

/** El cuerpo de todos: parado, de frente. `baja` es el cabeceo al ritmo. */
function cuerpo(t: Trazo, { ropa, mangas, pantalon, pelo }: Pinta, baja: number): void {
  // Piernas y zapatos.
  t(pantalon, 8, 23 + baja, 4, 11 - baja);
  t(pantalon, 13, 23 + baja, 4, 11 - baja);
  t('negro', 7, 34, 5, 2);
  t('negro', 13, 34, 5, 2);
  // Torso y mangas.
  t(ropa, 7, 12 + baja, 11, 12);
  t(mangas, 5, 13 + baja, 3, 7);
  t(mangas, 17, 13 + baja, 3, 7);
  // Cuello y cabeza.
  t('piel-sombra', 11, 11 + baja, 3, 2);
  t('piel', 9, 3 + baja, 7, 8);
  t('piel', 8, 5 + baja, 9, 3);
  t('piel-sombra', 12, 7 + baja, 1, 2);
  if (pelo) {
    t(pelo, 9, 2 + baja, 7, 2);
    t(pelo, 8, 3 + baja, 1, 3);
    t(pelo, 16, 3 + baja, 1, 3);
  }
}
const ojos = (t: Trazo, y: number): void => {
  t('negro', 10, y, 1, 1);
  t('negro', 14, y, 1, 1);
};
const boca = (t: Trazo, y: number, ancho = 3): void => t('rojo-sombra', 12 - Math.floor(ancho / 2), y, ancho, 1);

const QUIEN: Readonly<Record<string, (t: Trazo, b: number) => void>> = {
  poli(t, b) {
    cuerpo(t, { ropa: 'violeta', mangas: 'violeta', pantalon: 'negro', pelo: 'pelo' }, b);
    // El pelo largo y negro.
    t('pelo', 8, 1 + b, 9, 3);
    t('pelo', 6, 3 + b, 3, 13);
    t('pelo', 16, 3 + b, 3, 13);
    t('pelo-luz', 7, 5 + b, 1, 8);
    ojos(t, 6 + b);
    boca(t, 9 + b);
    // Un manojo de entradas en la mano.
    t('piel', 17, 19 + b, 3, 2);
    t('ricota', 16, 15 - b, 7, 5);
    t('rojo', 17, 16 - b, 5, 1);
    t('ricota-sombra', 17, 18 - b, 4, 1);
    t('piel', 5, 20 + b, 3, 2);
  },
  walter(t, b) {
    cuerpo(t, { ropa: 'rojo', mangas: 'piel', pantalon: 'azul', pelo: 'pelo' }, b);
    t('pelo', 7, 2 + b, 2, 7);
    t('pelo', 16, 2 + b, 2, 7);
    ojos(t, 6 + b);
    boca(t, 9 + b, 4);
    // Los palillos: uno arriba y el otro abajo.
    t('madera-luz', 2, b ? 8 : 15, 1, 7);
    t('madera-luz', 22, b ? 15 : 8, 1, 7);
    t('piel', 3, b ? 14 : 19, 3, 2);
    t('piel', 19, b ? 19 : 14, 3, 2);
    // El bombo, los tambores y los platillos.
    t('oro', 0, 15 + b, 6, 1);
    t('oro', 18, 15 + (1 - b), 6, 1);
    t('gris-sombra', 2, 16, 1, 19);
    t('gris-sombra', 21, 16, 1, 19);
    t('blanco', 4, 21, 6, 1);
    t('rojo-sombra', 4, 22, 6, 4);
    t('blanco', 14, 21, 6, 1);
    t('rojo-sombra', 14, 22, 6, 4);
    t('oro', 6, 25, 12, 11);
    t('blanco', 7, 26, 10, 9);
    t('negro', 10, 29, 4, 3);
  },
  semilla(t, b) {
    cuerpo(t, { ropa: 'negro', mangas: 'negro', pantalon: 'gris-sombra', pelo: 'pelo-luz' }, b);
    t('pelo-luz', 7, 3 + b, 2, 10);
    t('pelo-luz', 16, 3 + b, 2, 10);
    ojos(t, 6 + b);
    boca(t, 9 + b, 2);
    // El bajo, largo: el mástil se va de cuadro.
    t('azul', 4, 18 + b, 3, 7);
    t('azul', 3, 20 + b, 9, 4);
    t('azul', 9, 17 + b, 3, 3);
    t('gris', 7, 20 + b, 2, 2);
    t('gorra-luz', 11, 19 + b, 11, 2);
    t('negro', 21, 18 + b, 3, 4);
    t('gris', 22, 17 + b, 1, 1);
    t('piel', 7 + b, 19 + b, 3, 2);
    t('piel', 17, 18 + b, 2, 3);
  },
  skay(t, b) {
    cuerpo(t, { ropa: 'blanco', mangas: 'blanco', pantalon: 'negro', pelo: 'pelo' }, b);
    // Flaco, chaleco negro y el pelo para arriba.
    t('negro', 7, 12 + b, 3, 11);
    t('negro', 15, 12 + b, 3, 11);
    t('pelo', 8, 0 + b, 9, 4);
    t('pelo', 7, 2 + b, 2, 8);
    t('pelo', 16, 2 + b, 2, 8);
    ojos(t, 6 + b);
    boca(t, 9 + b, 2);
    t('rojo', 4, 19 + b, 4, 6);
    t('rojo', 3, 20 + b, 9, 4);
    t('rojo', 9, 18 + b, 3, 7);
    t('rojo-sombra', 4, 24 + b, 7, 1);
    t('blanco', 7, 20 + b, 2, 3);
    t('gorra-luz', 11, 19 + b, 9, 1);
    t('gorra-luz', 11, 18 + b, 9, 1);
    t('oro', 20, 17 + b, 3, 3);
    t('piel', 7, 19 + b + b, 3, 2);
    t('piel', 16, 17 + b, 2, 3);
  },
  dawi(t, b) {
    cuerpo(t, { ropa: 'verde', mangas: 'verde', pantalon: 'negro', pelo: 'pelo' }, b);
    t('negro', 9, 6 + b, 7, 1);
    // El saxo, de la boca a la rodilla.
    t('negro', 12, 9 + b, 2, 1);
    t('oro', 13, 10 + b, 2, 2);
    t('oro', 14, 12 + b, 3, 12);
    t('oro-sombra', 14, 14 + b, 1, 9);
    t('oro', 15, 23 + b, 6, 3);
    t('oro', 19, 18 + b, 3, 6);
    t('oro', 18, 17 + b, 5, 2);
    t('piel', 12, 14 + b, 3, 2);
    t('piel', 16, 19 + b, 3, 2);
  },
  rocambole(t, b) {
    cuerpo(t, { ropa: 'gris-sombra', mangas: 'gris-sombra', pantalon: 'azul', pelo: 'cana' }, 0);
    // Barba cana y el delantal manchado.
    t('cana', 9, 8, 7, 4);
    t('piel', 11, 8, 3, 1);
    ojos(t, 6);
    t('ricota', 8, 14, 9, 11);
    t('rojo', 9, 17, 2, 2);
    t('violeta', 13, 20, 2, 1);
    t('oro', 11, 22, 1, 2);
    // La tela: el marco colorado de la tapa y un sol a medio hacer.
    t('madera-luz', 19, 34, 1, 2);
    t('rojo', 17, 8, 8, 13);
    t('noche', 18, 9, 6, 11);
    t('pac', 20, 12, 3, 3);
    t('noche', 22, 13, 1, 1);
    t('madera-luz', 17, 21, 8, 1);
    // El pincel.
    t('piel', 14, 16 + b, 3, 2);
    t('madera-luz', 16, 15 + b, 3, 1);
    t('violeta', 18, 14 + b, 2, 2);
  },
  indio(t, b) {
    // Pelado, de anteojos negros y camisa oscura: no hace falta más.
    cuerpo(t, { ropa: 'pelo-luz', mangas: 'pelo-luz', pantalon: 'negro', pelo: null }, b);
    t('piel', 10, 2 + b, 5, 1);
    t('negro', 9, 5 + b, 3, 2);
    t('negro', 13, 5 + b, 3, 2);
    t('negro', 8, 5 + b, 9, 1);
    t('blanco', 9, 5 + b, 1, 1);
    t('rojo-sombra', 11, 9 + b, 3, 1 + b);
    // El micrófono y su pie.
    t('gris', 16, 9 + b, 2, 3);
    t('gris-sombra', 18, 12, 1, 23);
    t('gris-sombra', 15, 35, 7, 1);
    t('gris-sombra', 17, 11 + b, 2, 1);
    t('piel', 17, 14 + b, 3, 2);
    // La otra mano, arriba.
    t('pelo-luz', 3, 9 - b * 2, 3, 7);
    t('piel', 3, 6 - b * 2, 3, 3);
  },
};

export const PERSONAS = Object.keys(QUIEN);

export function pintarPersona(t: Trazo, quien: string, paso: number): void {
  QUIEN[quien]?.(t, paso);
}

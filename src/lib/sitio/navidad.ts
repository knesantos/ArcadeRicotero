/**
 * Los gorros de Navidad (`D-123`): cuándo se ven.
 *
 * La temporada se prende y se apaga sola en el navegador, sin otro deploy: desde el 24 de
 * diciembre de 2026 hasta el 6 de enero de 2027 inclusive, hora de Argentina, mire quien mire.
 * Son instantes con el huso escrito, así que no dependen del reloj local.
 *
 * Para probarla: `?navidad=si` la prende y `?navidad=no` la apaga, solo en esa carga.
 */

export const DESDE = Date.parse('2026-12-24T00:00:00-03:00');
/** El primer instante sin gorros: la medianoche después de Reyes. */
export const HASTA = Date.parse('2027-01-07T00:00:00-03:00');

/**
 * ¿Van los gorros? **Tiene que valerse sola**: `GUION_NAVIDAD` manda su texto al navegador, y ahí
 * no existe nada de este módulo. Por eso los límites entran por parámetro.
 */
export function vanLosGorros(ahora: number, busqueda: string, desde: number, hasta: number): boolean {
  const pedido = new URLSearchParams(busqueda).get('navidad');
  if (pedido === 'si') return true;
  if (pedido === 'no') return false;
  return ahora >= desde && ahora < hasta;
}

/** Lo que `Cabeza.astro` imprime en línea: la misma función que se prueba, no una copia. */
export const GUION_NAVIDAD = `if((${vanLosGorros.toString()})(Date.now(),location.search,${DESDE},${HASTA}))document.documentElement.dataset.navidad='';`;

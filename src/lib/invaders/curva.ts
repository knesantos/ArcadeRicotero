/**
 * La curva de "Alien Duce invaders" (`BR-42`): lo que el schema no puede mirar.
 *
 * `invaders.schema.json` dice qué campos hay y de qué tipo. Acá se mira lo que cruza campos o
 * archivos: que cada fila pida una figura dibujada, que la formación entre en el área con aire
 * para marchar, que arranque lejos de la nave, y que una oleada con picada tenga quién se tire.
 * Una curva con problemas rompe el build con el renglón exacto, como `bondi/niveles.ts`.
 */

import { ALTO_ZUMBA, ANCHO, CELDA, CUELGA, LINEA_INVASION, type Curva } from './mundo.ts';

export function problemasDeLaCurva(curva: Curva, figuras: ReadonlySet<string>): string[] {
  const problemas: string[] = [];
  if (curva.oleadas.length === 0) problemas.push('no hay oleadas');
  curva.oleadas.forEach((o, i) => {
    const donde = `oleada ${i + 1} (${o.tema})`;
    if (o.filas.length < 1 || o.filas.length > 5) problemas.push(`${donde}: de 1 a 5 filas, tiene ${o.filas.length}`);
    if (o.columnas * CELDA > ANCHO - 32) problemas.push(`${donde}: ${o.columnas} columnas no dejan recorrido`);
    if (o.arriba + o.filas.length * CELDA > LINEA_INVASION - 3 * CELDA) {
      problemas.push(`${donde}: arranca a menos de tres filas de la nave`);
    }
    if (o.intervaloMin > o.intervalo) problemas.push(`${donde}: el intervalo mínimo es mayor que el de arranque`);
    for (const f of o.filas) if (!figuras.has(f.figura)) problemas.push(`${donde}: la figura «${f.figura}» no está dibujada`);
    const pica = o.filas.some((f) => f.mueve === 'picada');
    if (pica && o.picada <= 0) problemas.push(`${donde}: una fila pica y la oleada no dice cada cuánto`);
    if (!pica && o.picada > 0) problemas.push(`${donde}: dice cada cuánto pican y ninguna fila pica`);
  });
  const j = curva.jefe;
  const golpeado = curva.oleadas.filter((o) => o.pasa > 0).length * curva.bondi.abolla;
  if (golpeado >= j.vida / j.tramos.length) problemas.push('bondi: con todas las abolladuras, el jefe se saltea un tramo');
  if (j.arriba + CUELGA + ALTO_ZUMBA > LINEA_INVASION - 3 * CELDA) problemas.push('jefe: arranca a menos de tres filas de la nave');
  if (j.vida % j.tramos.length !== 0) problemas.push(`jefe: ${j.vida} de vida no se reparten entre ${j.tramos.length} tramos`);
  for (let i = 1; i < j.tramos.length; i++) {
    if (j.tramos[i]!.velocidad < j.tramos[i - 1]!.velocidad || j.tramos[i]!.cadencia > j.tramos[i - 1]!.cadencia) {
      problemas.push(`jefe: el tramo ${i + 1} aprieta menos que el anterior`);
    }
  }
  return problemas;
}

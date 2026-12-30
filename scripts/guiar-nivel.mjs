/**
 * Graba la traza de uno de un nivel que la búsqueda no alcanza a resolver (`CTR-18`).
 *
 *   node scripts/guiar-nivel.mjs              ← juega todos los guiones e informa; no escribe nada
 *   node scripts/guiar-nivel.mjs NIV-17       ← uno solo
 *   node scripts/guiar-nivel.mjs NIV-17 --grabar
 *
 * `resolver-niveles.mjs` busca a ciegas, y un nivel largo con una caja pasa su presupuesto: la caja
 * multiplica los estados. Acá la ruta la escribe quien dibujó el nivel, en tramos —quién, para qué
 * lado, hasta dónde, dónde salta—, y la máquina hace el resto igual que siempre: la juega con la
 * física de verdad, la ensancha (`robustecer()`) y mide su tolerancia contra `BR-29`. Los tramos se
 * dicen en columnas y no en cuadros, así que **si cambia una constante de la física, se vuelve a
 * correr y la traza se rehace sola**.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CUADRO_SEG, CUERPO_ANCHO, QUIETO, TILE, crearMundo, paso } from '../src/lib/skayboy/mundo.ts';
import { robustecer } from '../src/lib/skayboy/solucionador.ts';
import { compactar, diagnosticar, escribirTraza, largoDe, repetir, tolerancia, toleranciaMinima } from '../src/lib/skayboy/soluciones.ts';

/** Cuánto se sostiene la tecla de saltar: cubre el perdón y deja margen para los dos lados. */
const CUADROS_DEL_SALTO = 12;

/**
 * Un tramo: `s` o `p`, el lado, la columna donde suelta (al medio del cuerpo; 3.5 es el centro de
 * la columna 3) y las columnas donde salta. Con `puerta`, camina hasta entrar a la suya; con `pared`,
 * hasta quedar contra una y sostener, que es lo que hace cualquiera y es lo que más margen da.
 */
const t = (quien, lado, hasta, ...saltos) => ({ quien: quien === 's' ? 'skayboy' : 'poligirl', lado, hasta, saltos });

export const GUIONES = {
  // Poligirl sube al bloque y de ahí a su cornisa: cruza la palanca y le abre la reja a Skayboy.
  'NIV-16': [
    t('p', '>', 6.8, 4.5), t('p', '>', 'puerta', 7.6),
    t('s', '>', 6.8, 4.5), t('s', '<', 'puerta', 6.4),
  ],
  // La caja contra la pared. Uno sube y pisa la placa; el otro pasa, entra y pisa la de adentro.
  'NIV-17': [
    t('s', '>', 5.4), t('p', '>', 7.9, 4.6, 6.4),
    t('p', '>', 10.5), t('s', '>', 7.9, 4.6, 6.4), t('s', '>', 13.5), t('s', '<', 8.5),
    t('p', '>', 13.5), t('p', '<', 'puerta'), t('s', '>', 'puerta'),
  ],
  // Abajo: uno sostiene, el otro cruza y deja la palanca. Arriba: la caja hasta la placa.
  'NIV-18': [
    t('p', '>', 7.5, 3.6), t('s', '>', 11.9, 3.6), t('s', '>', 'pared', 11.9), t('s', '<', 10.5, 13.3),
    t('s', '<', 6.45), t('s', '<', 'puerta', 6.6),
    t('p', '>', 11.9), t('p', '>', 'pared', 11.9), t('p', '<', 10.5, 13.3), t('p', '<', 'puerta', 6.6),
  ],
};

const centro = (c) => (c.x + CUERPO_ANCHO / 2) / TILE;

/** Juega el guion con la física del teléfono y devuelve los mandos, cuadro por cuadro. */
export function jugarGuion(banco, nivel, guion) {
  const mundo = crearMundo(banco, nivel);
  const cuadros = [];
  const donde = () => `Skayboy en ${centro(mundo.cuerpos.skayboy).toFixed(2)},${(mundo.cuerpos.skayboy.y / TILE).toFixed(1)} y Poligirl en ${centro(mundo.cuerpos.poligirl).toFixed(2)},${(mundo.cuerpos.poligirl.y / TILE).toFixed(1)}`;
  const jugar = (quien, mando, n) => {
    const mandos = { skayboy: QUIETO, poligirl: QUIETO };
    if (quien !== null) mandos[quien] = mando;
    const sucesos = paso(mundo, mandos, CUADRO_SEG);
    cuadros.push(mandos);
    if (sucesos.some((s) => s.tipo === 'vuelta')) throw new Error(`${nivel.id}, tramo ${n + 1}: volvió a la entrada. ${donde()}`);
  };
  guion.forEach((tramo, n) => {
    const c = mundo.cuerpos[tramo.quien];
    const signo = tramo.lado === '>' ? 1 : -1;
    const saltos = [...tramo.saltos];
    let sostiene = 0;
    let contraLaPared = 0;
    const llego = () => (tramo.hasta === 'puerta' ? c.enPuerta : tramo.hasta === 'pared' ? c.enSuelo && contraLaPared >= CUADROS_DEL_SALTO : (centro(c) - tramo.hasta) * signo >= 0);
    for (let i = 0; !llego() && !mundo.terminado; i++) {
      if (i > 900) throw new Error(`${nivel.id}, tramo ${n + 1}: no llega. ${donde()}`);
      if (saltos.length > 0 && c.enSuelo && sostiene === 0 && (centro(c) - saltos[0]) * signo >= 0) {
        saltos.shift();
        sostiene = CUADROS_DEL_SALTO;
      }
      const antes = c.x;
      jugar(tramo.quien, { izquierda: signo < 0, derecha: signo > 0, saltar: sostiene > 0 }, n);
      contraLaPared = c.x === antes ? contraLaPared + 1 : 0;
      if (sostiene > 0) sostiene--;
    }
    // Nadie cambia de columna con alguien en el aire ni con una caja andando (`CTR-18.6`).
    for (let i = 0; i < 300 && !mundo.terminado; i++) {
      const quieto = [mundo.cuerpos.skayboy, mundo.cuerpos.poligirl].every((q) => q.enSuelo && q.saltoGuardado === 0);
      if (quieto && mundo.cajas.every((k) => k.estado === 'quieta')) break;
      jugar(null, QUIETO, n);
    }
  });
  if (!mundo.terminado) throw new Error(`${nivel.id}: el guion se terminó y no ganó. ${donde()}`);
  return compactar(cuadros);
}

const args = process.argv.slice(2);
const pedido = args.find((a) => /^NIV-\d{2}$/.test(a));
const grabar = args.includes('--grabar');
const BANCO = join('src', 'data', 'skayboy.json');
const SOLUCIONES = join('src', 'data', 'skayboy-soluciones.json');
const banco = JSON.parse(readFileSync(BANCO, 'utf-8'));
let rojos = 0;

for (const [id, guion] of Object.entries(GUIONES)) {
  if (pedido !== undefined && id !== pedido) continue;
  const nivel = banco.niveles.find((n) => n.id === id);
  if (nivel === undefined) {
    console.error(`${id}: hay guion y no hay nivel`);
    rojos++;
    continue;
  }
  try {
    const cruda = jugarGuion(banco, nivel, guion);
    const { traza } = robustecer(banco, nivel, cruda, { modo: 'uno', maxEvaluaciones: 300 });
    const medida = tolerancia(banco, nivel, traza);
    const renglones = escribirTraza(traza);
    const { problemas } = diagnosticar(banco, nivel, renglones);
    const { paridad } = repetir(banco, nivel, traza);
    console.log(
      `${id}: ${(largoDe(traza) / 60).toFixed(2)} s, tolerancia ${medida.minimo} (pide ${toleranciaMinima(nivel.escalon)}), ` +
        `paridad ${paridad.skayboyAPoligirl}/${paridad.poligirlASkayboy}. Borde más apretado: ${JSON.stringify(medida.masApretado)}`,
    );
    console.log(`  ${renglones.join(' · ')}`);
    if (problemas.length > 0) {
      rojos++;
      console.error(`  ${problemas.join('\n  ')}`);
    } else if (grabar) {
      const archivo = JSON.parse(readFileSync(SOLUCIONES, 'utf-8'));
      archivo.soluciones[id] = { deUno: renglones };
      archivo.soluciones = Object.fromEntries(Object.entries(archivo.soluciones).sort(([a], [b]) => a.localeCompare(b)));
      archivo.actualizado = new Date().toLocaleDateString('sv-SE');
      writeFileSync(SOLUCIONES, `${JSON.stringify(archivo, null, 2)}\n`);
      console.log(`  Grabada en ${SOLUCIONES}.`);
    }
  } catch (error) {
    rojos++;
    console.error(error.message);
  }
}
process.exit(rojos > 0 ? 1 : 0);

/**
 * La tabla de todos (`D-104`): arma lo que el Worker necesita saber del juego.
 *
 *   node scripts/tabla-global.mjs pozo      escribe servicios/tabla-global/src/pozo.json (tema → disco)
 *   node scripts/tabla-global.mjs armar     deja el Worker en un solo archivo: servicios/tabla-global/dist/worker.js
 *
 * El despliegue está contado en `servicios/tabla-global/README.md`.
 */
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { build } from 'esbuild';
import { catalogo } from '../src/lib/tema/catalogo.ts';

const que = process.argv[2];
const DIR = 'servicios/tabla-global';

/** Los temas que pueden salir en una vuelta, con su disco: lo único que el Worker valida. */
export function discoDeCadaTema() {
  const manifiesto = JSON.parse(readFileSync('src/data/adivinar-tema.json', 'utf-8'));
  const cat = catalogo(manifiesto);
  return Object.fromEntries(cat.temas.filter((t) => t.jugable).map((t) => [t.slug, t.disco]).sort());
}

if (que === 'pozo') {
  writeFileSync(`${DIR}/src/pozo.json`, JSON.stringify(discoDeCadaTema(), null, 2) + '\n');
  console.log(`listo: ${DIR}/src/pozo.json`);
} else if (que === 'armar') {
  mkdirSync(`${DIR}/dist`, { recursive: true });
  await build({ entryPoints: [`${DIR}/src/index.ts`], bundle: true, format: 'esm', target: 'es2022', outfile: `${DIR}/dist/worker.js`, minify: false });
  console.log(`listo: ${DIR}/dist/worker.js`);
} else {
  console.error('Uso: node scripts/tabla-global.mjs <pozo|armar>');
  process.exit(1);
}

// Baja el código de cada juego de su rama a una carpeta temporal y arma `juegos.ts` para node y para la página.
//
// Los cuatro están en ramas sin integrar. Se toma lo **commiteado** de cada una, no lo que haya a medias en su worktree.
// Cuando estén en `main`, REEL_RAMA=main los toma todos de ahí.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { REPO } from '../motor.mjs';

const RAMAS = {
  taxi: 'worktree-toxi-taxi',
  invaders: 'worktree-matamarcianos',
  bondi: 'worktree-ultimo-bondi',
  skayboy: 'worktree-skayboy-niveles',
};
const AUDIOS = { taxi: ['public/audio/8bits/motorpsico.mp3'], invaders: ['public/audio/temas/alien-duce.mp3'] };

export async function armar(T) {
  const src = {};
  for (const [juego, rama] of Object.entries(RAMAS)) {
    const ref = process.env.REEL_RAMA ?? rama;
    const dir = join(T, juego);
    mkdirSync(dir);
    const tar = join(T, `${juego}.tar`);
    execFileSync('git', ['-C', REPO, 'archive', '-o', tar, ref, 'src', 'public/sprites', ...(AUDIOS[juego] ?? [])]);
    execFileSync(process.platform === 'win32' ? 'C:/Windows/System32/tar.exe' : 'tar', ['-xf', tar, '-C', dir]);
    src[juego] = dir;
  }
  const comun = {
    entryPoints: [`${REPO}/scripts/reels/estreno/juegos.ts`], bundle: true, logLevel: 'error',
    alias: Object.fromEntries(Object.keys(RAMAS).map((j) => [`@${j}`, `${src[j]}/src`])),
    define: { 'import.meta.env': '{}' }, loader: { '.json': 'json' },
  };
  await build({ ...comun, format: 'esm', platform: 'node', outfile: join(T, 'node.mjs') });
  await build({ ...comun, format: 'iife', globalName: 'JUEGOS', platform: 'browser', outfile: join(T, 'pagina.js') });
  // Las tintas de cada juego salen de la hoja de su rama: la del taxi trae las suyas y las demás no.
  const tintas = Object.values(src).flatMap((d) => [...readFileSync(`${d}/src/styles/tokens.css`, 'utf-8').matchAll(/^\s*(--(?:tx|bn|px)-[\w-]+:[^;]+;)/gm)].map((m) => m[1]));
  const juegos = await import(pathToFileURL(join(T, 'node.mjs')).href);
  const atlas = Object.fromEntries(Object.entries(juegos.atlasQuePide()).map(([pieza, n]) => {
    const base = `${src.skayboy}/public/sprites/${n}`;
    return [pieza, { json: JSON.parse(readFileSync(`${base}.json`, 'utf-8')), png: `data:image/png;base64,${readFileSync(`${base}.png`).toString('base64')}` }];
  }));
  return { juegos, src, atlas, css: `:root{${[...new Set(tintas)].join('')}}`, js: readFileSync(join(T, 'pagina.js'), 'utf-8') };
}

/**
 * Recorta los fragmentos de "Por fuera de la banda" (`D-109`): el Indio con los
 * Fundamentalistas, Skay y los inéditos, desde los discos que están en la máquina.
 *
 *   npm run generar-por-fuera -- "<carpeta>" [--sin=<texto de la ruta a ignorar>] [--rehacer]
 *
 * `generar-fragmentos.mjs` solo acepta los 105 temas de `RES-20` (`D-13`); este lee la lista
 * de `src/data/por-fuera.json`. Deja los mp3 en `public/audio/fragmentos/`, el manifiesto
 * `adivinar-tema-por-fuera.json` (`CTR-03` v3) y sus envolventes: con ffmpeg no hace falta
 * pasar después por `ingerir-fragmentos` ni por el navegador de `medir-fragmentos`.
 *
 * ## El arranque
 *
 * Los 95 fragmentos viejos se recortaron a mano y el silencio de adelante se saltea al
 * reproducir (`T-533`), a costa de los segundos que quedan. Acá está el original, así que se
 * mide el tema entero con la misma regla (`src/lib/tema/arranque.ts`) y se corta **desde el
 * primer sonido**: quedan los 10 s enteros. Después se vuelve a medir el mp3 que salió, y de
 * esa medición salen `inicioSeg` y `sorteo`, igual que en `CTR-03` v3.
 *
 * El volumen se empareja a −14 LUFS con una ganancia fija medida sobre el tema entero, y no
 * con `loudnorm` de una pasada, que va cambiando la ganancia y deforma justo la entrada. Si el
 * tema empieza tranquilo, se le suma lo que le falte a **esos 10 s** para sonar como los demás,
 * hasta `REFUERZO_MAX_DB`: sin eso, una entrada suave cuenta como silencio y se saltea música
 * (17 s en *Nike es la cultura*). El tope está para no levantar el soplido de un casete.
 */

import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { basename, extname, join } from 'node:path';
import { codificarEnvolvente, decidirArranque, decodificarEnvolvente, medirInicio, nivelDb, PISO_DB, UMBRAL_DB, VENTANA_MS } from '../src/lib/tema/arranque.ts';
import { DURACION_FRAGMENTO_SEG } from '../src/lib/tema/escalera.ts';
import { leerTemas } from '../src/lib/letra/temas.ts';
import { normalizarDuro, slugDeTitulo } from '../src/lib/texto.ts';

const LISTA = 'src/data/por-fuera.json';
const MANIFIESTO = 'src/data/adivinar-tema-por-fuera.json';
const ENVOLVENTE = 'scripts/fragmentos-envolvente-por-fuera.json';
const DESTINO = 'public/audio/fragmentos';
const ENTEROS = 'public/audio/temas';
const EXTENSIONES = new Set(['.mp3', '.flac', '.m4a', '.wav', '.ogg', '.opus', '.aac', '.wma', '.aiff']);
const HZ = 44100;
const LUFS = -14;
/** El nivel RMS medio al que se lleva una entrada tranquila: el de un fragmento normal. */
const NIVEL_DB = -18;
const REFUERZO_MAX_DB = 12;
/** Holgura sobre el umbral: el mp3 mueve los niveles unas décimas y el arranque no puede caer. */
const HOLGURA_DB = 1;

/** Nombres de archivo que no coinciden con el título del catálogo. Cada fila es un juicio. */
const ALIAS = {
  'Tomasito podés oírme Tomasito': 'Tomasito podés oírme? Tomasito podés verme?',
  'Chante Noir': 'Chante Noire',
  'El fantasma del 5to piso': 'El fantasma del 5º piso',
  'Roxana Porcelana': 'Roxana Porcellana',
  'Reina Momo (00)': 'Reina Momo (La Tomatita)',
};

const args = process.argv.slice(2);
const carpeta = args.find((a) => !a.startsWith('--'));
const ignorar = args.filter((a) => a.startsWith('--sin=')).map((a) => a.slice(6).toLowerCase());
const REHACER = args.includes('--rehacer');
if (!carpeta || !existsSync(carpeta)) {
  console.error('Falta la carpeta con los temas: npm run generar-por-fuera -- "<carpeta>"');
  process.exit(1);
}

// ---------------------------------------------------------------- catálogo y emparejado

const lista = JSON.parse(readFileSync(LISTA, 'utf-8'));
const porTitulo = new Map();
const slugs = new Set(leerTemas().map((t) => slugDeTitulo(t.titulo)));
for (const titulo of [...lista.bandas.flatMap((b) => b.discos.flatMap((d) => d.temas)), ...lista.ineditos.map((i) => i.titulo)]) {
  const slug = slugDeTitulo(titulo);
  if (slugs.has(slug)) throw new Error(`slug repetido: ${slug}`);
  slugs.add(slug);
  porTitulo.set(normalizarDuro(titulo), { slug, titulo });
  // Los archivos suelen venir sin el subtítulo: "No es Dios todo lo que reluce (Lux…)".
  const corto = normalizarDuro(titulo.replace(/\s*\([^)]*\)\s*$/, ''));
  if (!porTitulo.has(corto)) porTitulo.set(corto, { slug, titulo });
}

function tituloDeArchivo(ruta) {
  return basename(ruta, extname(ruta))
    .replace(/\.(flac|wav)$/i, '')
    .replace(/^Patricio Rey Y Sus Redonditos De Ricota\s+/i, '')
    .replace(/^Disc \d+\s*-\s*/i, '')
    .replace(/^#\s*/, '')
    .replace(/^(\d{1,2}\s*[-._)]*\s*)+(?=\D)/, '')
    .replace(/^skay( beilinson)?\s*-?\s+/i, '')
    .replace(/^-\s*/, '')
    .trim();
}

function* archivosDe(dir) {
  for (const e of readdirSync(dir)) {
    const ruta = join(dir, e);
    if (statSync(ruta).isDirectory()) yield* archivosDe(ruta);
    else if (EXTENSIONES.has(extname(e).toLowerCase())) yield ruta;
  }
}

const trabajo = new Map();
const sinPareja = [];
const ignorados = [];
for (const ruta of archivosDe(carpeta)) {
  if (ignorar.some((t) => ruta.toLowerCase().includes(t))) { ignorados.push(ruta); continue; }
  const t = tituloDeArchivo(ruta);
  const tema = porTitulo.get(normalizarDuro(ALIAS[t] ?? t));
  if (!tema) { sinPareja.push(ruta); continue; }
  const previo = trabajo.get(tema.slug);
  if (previo) throw new Error(`"${tema.titulo}" está dos veces:\n  ${previo.ruta}\n  ${ruta}\nSacá una con --sin=`);
  trabajo.set(tema.slug, { ...tema, ruta });
}

// ---------------------------------------------------------------- audio

function ffmpeg(argumentos) {
  return new Promise((ok, mal) => {
    const p = spawn('ffmpeg', ['-hide_banner', '-nostdin', '-threads', '1', ...argumentos]);
    const salida = [];
    let error = '';
    p.stdout.on('data', (b) => salida.push(b));
    p.stderr.on('data', (b) => (error += b));
    p.on('error', mal);
    p.on('close', (c) => (c === 0 ? ok({ pcm: Buffer.concat(salida), error }) : mal(new Error(error.trim().split('\n').pop()))));
  });
}

/** Decodifica a mono y mide el nivel RMS por ventana, más la sonoridad del tema entero. */
async function medir(ruta) {
  const { pcm, error } = await ffmpeg(['-i', ruta, '-map', '0:a:0', '-af',
    `ebur128=framelog=quiet,aresample=${HZ},aformat=channel_layouts=mono`, '-f', 'f32le', 'pipe:1']);
  const x = new Float32Array(pcm.buffer, pcm.byteOffset, Math.floor(pcm.length / 4));
  const paso = Math.round((HZ * VENTANA_MS) / 1000);
  const env = [];
  let pico = 0;
  for (let i = 0; i + paso <= x.length; i += paso) {
    let suma = 0;
    for (let k = i; k < i + paso; k++) { suma += x[k] * x[k]; pico = Math.max(pico, Math.abs(x[k])); }
    env.push(suma > 0 ? Math.max(PISO_DB, 10 * Math.log10(suma / paso)) : PISO_DB);
  }
  const lufs = Number([...error.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop()?.[1]);
  return { env, lufs, duracionSeg: x.length / HZ, picoDb: pico > 0 ? 20 * Math.log10(pico) : PISO_DB };
}

/**
 * El primer instante que sirve de arranque con esta ganancia: la regla de `arranque.ts`, y
 * además que lo que agrega el paso de 0,5 s también se oiga (lo que pide `arranque.test.ts`).
 */
function buscarCorte(env, ganancia) {
  const e = env.map((v) => v + ganancia - HOLGURA_DB);
  const seg = 1000 / VENTANA_MS;
  for (let desde = 0; desde < e.length; ) {
    const i = medirInicio(e.slice(desde, desde + 60 * seg));
    if (i === null) { desde += 59 * seg; continue; }
    const corte = desde / seg + i;
    if (nivelDb(e, corte + 0.1, corte + 0.5) >= UMBRAL_DB - 5) return corte;
    desde = Math.round(corte * seg) + 1;
  }
  return null;
}

/** El corte y la ganancia, que dependen uno del otro: se arranca del refuerzo máximo y se baja. */
function decidirCorte(m) {
  const base = LUFS - m.lufs;
  let refuerzo = REFUERZO_MAX_DB;
  for (;;) {
    const corte = buscarCorte(m.env, base + refuerzo);
    if (corte === null) return null;
    const nivel = nivelDb(m.env, corte, corte + DURACION_FRAGMENTO_SEG) + base;
    const falta = Math.max(0, Math.min(REFUERZO_MAX_DB, NIVEL_DB - nivel));
    if (falta >= refuerzo - 0.1) return { corte, ganancia: base + refuerzo };
    refuerzo = falta;
  }
}

mkdirSync(DESTINO, { recursive: true });
const manifiesto = JSON.parse(readFileSync(MANIFIESTO, 'utf-8'));
const viejoEnv = existsSync(ENVOLVENTE) ? JSON.parse(readFileSync(ENVOLVENTE, 'utf-8')).fragmentos : {};
const fragmentos = new Map(manifiesto.fragmentos.map((f) => [f.slug, f]));
const envolventes = { ...viejoEnv };
/** En qué segundo del original empieza cada corte: se informa, no se guarda. */
const cortes = [];
const fallados = [];

async function hacer({ slug, titulo, ruta }) {
  const destino = join(DESTINO, `${slug}.mp3`);
  if (fragmentos.has(slug) && existsSync(destino) && !REHACER) return;
  const m = await medir(ruta);
  if (!Number.isFinite(m.lufs)) throw new Error('no se pudo medir la sonoridad');
  const decidido = decidirCorte(m);
  if (!decidido) throw new Error('nunca suena sobre el umbral');
  const { corte, ganancia } = decidido;
  if (m.duracionSeg - corte < DURACION_FRAGMENTO_SEG) throw new Error('quedan menos de 10 s');
  await ffmpeg(['-y', '-i', ruta, '-map', '0:a:0', '-af',
    `atrim=start=${corte}:duration=${DURACION_FRAGMENTO_SEG},asetpts=PTS-STARTPTS,volume=${ganancia.toFixed(2)}dB,` +
      `aresample=${HZ},aformat=channel_layouts=mono,alimiter=limit=0.89:level=false`,
    '-codec:a', 'libmp3lame', '-b:a', '96k', '-map_metadata', '-1', destino]);
  const f = await medir(destino);
  // Se decide sobre la envolvente guardada (medio dB de resolución), que es la que relee el test.
  const env = codificarEnvolvente(f.env);
  const a = decidirArranque(decodificarEnvolvente(env), f.duracionSeg);
  fragmentos.set(slug, {
    slug,
    titulo,
    duracionSeg: Number(f.duracionSeg.toFixed(2)),
    entero: existsSync(join(ENTEROS, `${slug}.mp3`)),
    inicioSeg: a.inicioSeg,
    sorteo: a.sorteo,
    ...(a.motivo ? { motivo: a.motivo } : {}),
  });
  cortes.push({ titulo, corte });
  envolventes[slug] = {
    sha1: createHash('sha1').update(readFileSync(destino)).digest('hex'),
    duracionSeg: Number(f.duracionSeg.toFixed(3)),
    picoDb: Number(f.picoDb.toFixed(1)),
    env,
  };
}

// La mitad de los núcleos: el tema entero va a memoria y la PC sigue usable.
const cola = [...trabajo.values()];
await Promise.all(Array.from({ length: Math.max(1, Math.min(8, availableParallelism() >> 1)) }, async () => {
  for (let t = cola.shift(); t; t = cola.shift()) {
    try { await hacer(t); } catch (e) { fallados.push(`${t.titulo}: ${e.message}`); }
  }
}));

// ---------------------------------------------------------------- manifiesto

const hoy = new Date().toISOString().slice(0, 10);
const orden = [...fragmentos.values()].sort((a, b) => a.slug.localeCompare(b.slug));
writeFileSync(MANIFIESTO, `${JSON.stringify({
  ...manifiesto,
  actualizado: hoy,
  medicion: { medido: hoy, umbralDb: UMBRAL_DB, ventanaMs: VENTANA_MS, con: 'scripts/generar-por-fuera.mjs' },
  fragmentos: orden,
}, null, 2)}\n`);
writeFileSync(ENVOLVENTE, `${JSON.stringify({
  nota: 'Envolvente de cada fragmento de "Por fuera de la banda": nivel RMS por ventana. La escribe scripts/generar-por-fuera.mjs (con ffmpeg) o medir-fragmentos.mjs --por-fuera (en un navegador); no se edita a mano.',
  medido: hoy,
  ventanaMs: VENTANA_MS,
  codificacion: 'base64, un byte por ventana: dB = byte / 2 - 100',
  fragmentos: Object.fromEntries(orden.map((f) => [f.slug, envolventes[f.slug]])),
}, null, 1)}\n`);

console.log(`Emparejados: ${trabajo.size} · en el manifiesto: ${orden.length} · fuera del sorteo: ${orden.filter((f) => !f.sorteo).length}`);
const listar = (rotulo, xs) => xs.length && console.log(`\n${rotulo} (${xs.length}):\n${xs.map((x) => `  · ${x}`).join('\n')}`);
listar('Sin emparejar', sinPareja.map((r) => basename(r)));
listar('Ignorados', ignorados.map((r) => basename(r)));
listar('Fallaron', fallados);
listar('Se les salteó más de 1 s de entrada', cortes.filter((c) => c.corte > 1).sort((a, b) => b.corte - a.corte).map((c) => `${c.corte.toFixed(2)} s  ${c.titulo}`));

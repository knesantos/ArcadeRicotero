/**
 * Cuatro historias de Instagram para jugar ahí mismo, con la pegatina de **prueba** (quiz) de Instagram (`DIF-35`).
 *
 *   NAVEGADOR=<chrome-headless-shell> FFMPEG=<ffmpeg> node scripts/redes/historias-juga.mjs
 *
 *   1-tema.mp4    Adiviná el tema: la escalera de audio del juego (0,1 · 0,5 · 2 · 4 s), sin decir cuál es
 *   2-verso.jpg   Completá la letra: el verso con el hueco
 *   3-tapa.jpg    Adiviná la tapa: el recorte del juego, nunca la tapa entera
 *   4-cierre.jpg  Las tres respuestas y el hueco para la pegatina de enlace al sitio
 *
 * Dejan `public/redes/historias/`. Las opciones de cada pegatina las saca de los bancos (`letra.json`, `tapa.json`);
 * el texto para cargarlas a mano está en `Docs/DIFUSION/DIF-35-historias-para-jugar.md`.
 *
 * Mismo idioma que `salida.mjs`: tinta plana de `tokens.css`, borde grueso, cinta y giro, sin sombras ni degradados.
 * Las pegatinas no se dibujan: se les deja el hueco, y arriba y abajo quedan libres los 250 y 340 px que tapa Instagram.
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';

const DESTINO = 'public/redes/historias';
const raiz = pathToFileURL(resolve('.')).href;
const escapar = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const datos = (a) => JSON.parse(readFileSync(`src/data/${a}`, 'utf-8'));
const requerida = (n) => process.env[n] ?? (() => { throw new Error(`Falta la variable ${n}`); })();

/** Lo que se juega. El tema no está en un banco con opciones: los distractores son de acá, de la misma época. */
const TEMA = { slug: 'vencedores-vencidos', opciones: ['Ropa sucia', 'Vencedores vencidos', 'Mi perro dinamita', 'Rock para los dientes'] };
const VERSO = datos('letra.json').items.find((i) => i.id === 'CL-267');
const ITEM_TAPA = datos('tapa.json').items.find((i) => i.id === 'TP-004');
/** El banco no trae las opciones armadas (`D-115`): la buena y los tres discos más parecidos. */
const TAPA = {
  ...ITEM_TAPA,
  opciones: [
    { texto: ITEM_TAPA.imagen.disco, correcta: true },
    ...ITEM_TAPA.parecidos.slice(0, 3).map((texto) => ({ texto, correcta: false })),
  ],
};
if (VERSO.estado !== 'listo' || TAPA.estado !== 'listo') throw new Error('El verso y la tapa tienen que estar listos en su banco');
const TITULO_TEMA = datos('cancionero.json').temas.find((t) => t.slug === TEMA.slug).titulo;
const correcta = (it) => it.opciones.find((o) => o.correcta).texto;

/** La escalera de "Adiviná el tema" (`src/lib/tema/escalera.ts`): cuánto suena cada escalón y cuándo arranca. */
const ESCALONES = [
  { s: 0.1, t: 1.2, rotulo: '0,1 s' },
  { s: 0.5, t: 3.0, rotulo: '0,5 s' },
  { s: 2, t: 5.2, rotulo: '2 s' },
  { s: 4, t: 9.0, rotulo: '4 s' },
];
const DURACION = 16;

function cabeza(tinta, css) {
  const f = (familia, archivo) => `@font-face{font-family:'${familia}';src:url('${raiz}/public/fuentes/${archivo}')}`;
  return `<!doctype html><html lang="es"><head><meta charset="utf-8">
<link rel="stylesheet" href="${raiz}/src/styles/tokens.css">
<style>
${f('Archivo Black', 'archivo-black.woff2')}
${f('Patricio Rey Fan', 'patricio-rey.woff')}
${f('Lobo Suelto Fan', 'lobo-suelto.woff')}
${f('Redonditos de Ricota Fan', 'redonditos-de-ricota.woff')}
*{box-sizing:border-box;margin:0}
html,body{width:1080px;height:1920px;overflow:hidden}
body{background:var(--fondo);color:var(--texto);font-family:var(--fuente);position:relative;
  border:14px solid ${tinta};padding:250px 84px 340px;display:flex;flex-direction:column;gap:34px}
body::after{content:'';position:absolute;inset:0;background-image:var(--textura-grano);background-size:140px;opacity:.2;pointer-events:none}
.arriba{display:flex;justify-content:space-between;align-items:center}
.sello{font-family:var(--fuente-rotulada);letter-spacing:.12em;border:3px solid currentColor;border-radius:3px;padding:6px 14px;display:inline-block;transform:rotate(-2deg);font-size:26px;color:${tinta}}
.paso{font-family:var(--fuente-rotulada);letter-spacing:.1em;font-size:24px;color:var(--texto-tenue)}
h1{font-weight:400;line-height:1;color:${tinta};transform:rotate(-2deg);transform-origin:left}
.canta{font-family:var(--fuente-rotulada);font-size:44px;line-height:1.15}
.hueco{flex:none;height:430px;border:4px dashed var(--borde);border-radius:3px;display:grid;place-items:center;
  font-family:var(--fuente-rotulada);letter-spacing:.12em;font-size:22px;color:var(--borde)}
.hueco.limpio{border-color:transparent;color:transparent}
.pie{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;margin-top:auto}
.pie .firma{font-family:var(--fuente-marca-firma);white-space:nowrap;transform:rotate(-3deg);transform-origin:left bottom;font-size:52px;color:var(--marca-rojo)}
.pie .url{font-family:var(--fuente-rotulada);letter-spacing:.06em;font-size:22px}
${css}
</style></head><body>`;
}

const arriba = (n, que) => `<div class="arriba"><span class="sello">${que}</span><span class="paso">${n} DE 4</span></div>`;
const pie = `<div class="pie"><span class="firma">FICHÍN RICOTERO</span><span class="url">FICHINRICOTERO.COM.AR</span></div>`;
// Con BORRADOR=1 el hueco se ve punteado, para ver dónde cae la pegatina; la pieza que se sube lo lleva limpio.
const hueco = (que) => `<div class="hueco${process.env.BORRADOR ? '' : ' limpio'}">${que}</div>`;

/** 1 · Adiviná el tema. `paso` es cuántos escalones ya sonaron (0 a 4); con `suena`, el último está sonando. */
const barras = Array.from({ length: 44 }, (_, i) => 24 + Math.round(70 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.43))));
function tema(paso) {
  const tinta = 'var(--cat-mitologia)';
  // Hasta dónde llega lo que sonó, sobre los 4 s del último escalón.
  const hasta = paso ? ESCALONES[paso - 1].s / 4 : 0;
  const prendidas = Math.max(paso ? 1 : 0, Math.round(hasta * barras.length));
  const grito = ['Una décima te tiene que alcanzar.', 'Una décima te tiene que alcanzar.', 'Medio segundo.', 'Dos segundos.', 'Cuatro. Ya la tenés.'][paso];
  return `${cabeza(tinta, `
h1{font-family:var(--fuente-lobo-suelto);font-size:118px}
.grito{font-family:var(--fuente-lobo-suelto);font-size:62px;line-height:1.05;color:var(--texto);min-height:140px}
.cuenta{font-family:var(--fuente-rotulada);font-size:150px;line-height:1;color:var(--texto);letter-spacing:-.02em}
.surco{display:flex;align-items:center;gap:5px;height:110px}
.surco i{flex:1;background:var(--borde);border-radius:1px}
.surco i.si{background:${tinta}}
.escalera{display:flex;gap:14px}
.escalera span{font-family:var(--fuente-rotulada);font-size:28px;border:3px solid var(--borde);border-radius:3px;padding:6px 12px;color:var(--texto-tenue)}
.escalera span.si{border-color:${tinta};color:${tinta}}
`)}${arriba(1, 'SUBÍ EL VOLUMEN')}
<h1>Adiviná el tema</h1>
<p class="grito">${escapar(grito)}</p>
<div class="cuenta">${paso ? ESCALONES[paso - 1].rotulo : '0 s'}</div>
<div class="surco">${barras.map((h, i) => `<i class="${i < prendidas ? 'si' : ''}" style="height:${h}px"></i>`).join('')}</div>
<div class="escalera">${ESCALONES.map((e, i) => `<span class="${i < paso ? 'si' : ''}">${e.rotulo}</span>`).join('')}</div>
${hueco('PEGATINA DE PRUEBA')}
${pie}</body></html>`;
}

/** 2 · Completá la letra: el verso en la hoja con renglones, y lo que viene antes. */
function verso() {
  const tinta = 'var(--cat-letras)';
  const v = VERSO;
  return `${cabeza(tinta, `
h1{font-family:var(--fuente-marca-firma);font-size:96px}
.hoja{position:relative;background:var(--papel);color:var(--fondo);border:3px solid var(--papel-borde);border-radius:3px;padding:44px 48px 40px;transform:rotate(1.4deg);
  background-image:repeating-linear-gradient(transparent 0 71px,var(--papel-borde) 71px 73px);background-position:0 30px}
.hoja::before{content:'';position:absolute;top:-22px;left:40%;width:170px;height:40px;background:var(--papel-borde);opacity:.85;transform:rotate(-4deg)}
.hoja p{font-family:var(--fuente-luzbelito);font-size:46px;line-height:72px}
.hoja p.antes{opacity:.55}
.hoja .falta{display:inline-block;min-width:230px;border-bottom:8px solid ${tinta};margin:0 8px;transform:translateY(-6px)}
.de{font-family:var(--fuente-rotulada);font-size:26px;letter-spacing:.1em;color:var(--texto-tenue)}
`)}${arriba(2, 'FALTA UNA PALABRA')}
<h1>Completá la letra</h1>
<div class="hoja">
${v.contexto.antes.map((l) => `<p class="antes">${escapar(l)}</p>`).join('')}
<p>${escapar(v.hueco.antes)}<span class="falta"></span>${escapar(v.hueco.despues)}</p>
</div>
<p class="de">DE «${escapar(v.tema.titulo.toUpperCase())}»</p>
${hueco('PEGATINA DE PRUEBA')}
${pie}</body></html>`;
}

/** 3 · Adiviná la tapa: el recorte del juego en un cuadro con cinta. */
function tapa() {
  const tinta = 'var(--cat-discos)';
  return `${cabeza(tinta, `
h1{font-family:var(--fuente-marca-firma);font-size:96px}
.cuadro{position:relative;align-self:center;width:620px;height:620px;border:8px solid ${tinta};border-radius:3px;transform:rotate(-1.6deg);flex:none}
.cuadro img{display:block;width:100%;height:100%;object-fit:cover}
.cuadro::before{content:'';position:absolute;top:-24px;left:50%;width:170px;height:42px;transform:translateX(-50%) rotate(-4deg);background:var(--papel-borde);opacity:.85;z-index:2}
.cuadro::after{content:'';position:absolute;inset:0;background-image:var(--textura-grano);background-size:140px;opacity:.15}
`)}${arriba(3, 'UN PEDAZO, NADA MÁS')}
<h1>Adiviná la tapa</h1>
<div class="cuadro"><img src="${raiz}/public/tapas/detalle/${TAPA.imagen.encuadres[0].archivo}.jpg" alt=""></div>
${hueco('PEGATINA DE PRUEBA')}
${pie}</body></html>`;
}

/** 4 · Las respuestas, y el hueco del enlace. */
function cierre() {
  const tinta = 'var(--marca-rojo)';
  const fila = (n, juego, r) => `<li><b>${n}</b><span>${escapar(juego)}</span><strong>${escapar(r)}</strong></li>`;
  return `${cabeza(tinta, `
h1{font-family:var(--fuente-rotulada);font-size:112px;color:var(--acento-2)}
ol{list-style:none;padding:0;display:flex;flex-direction:column;gap:30px}
li{display:grid;grid-template-columns:70px 1fr;gap:4px 18px;align-items:baseline}
li b{grid-row:span 2;font-family:var(--fuente-rotulada);font-size:56px;color:${tinta};border:4px solid currentColor;border-radius:3px;text-align:center;transform:rotate(-3deg)}
li span{font-family:var(--fuente-rotulada);font-size:24px;letter-spacing:.1em;color:var(--texto-tenue)}
li strong{font-family:var(--fuente-rotulada);font-weight:400;font-size:52px;line-height:1.05}
.canta{color:var(--texto-tenue)}
.hueco{height:280px}
`)}${arriba(4, 'LAS RESPUESTAS')}
<h1>¿Cuántas sacaste?</h1>
<ol>
${fila(1, 'EL TEMA', TITULO_TEMA)}
${fila(2, 'LA PALABRA', correcta(VERSO))}
${fila(3, 'LA TAPA', correcta(TAPA))}
</ol>
<p class="canta">Adentro siguen. Sin ficha.</p>
${hueco('PEGATINA DE ENLACE')}
${pie}</body></html>`;
}

// ---------------------------------------------------------------- impresión

const tmp = mkdtempSync(join(tmpdir(), 'historias-'));
const nav = await puppeteer.launch({ executablePath: requerida('NAVEGADOR'), headless: 'shell', args: ['--allow-file-access-from-files', '--hide-scrollbars'] });
async function foto(html, destino) {
  const page = await nav.newPage();
  await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
  const archivo = join(tmp, `p${Math.random().toString(36).slice(2)}.html`);
  writeFileSync(archivo, html);
  await page.goto(pathToFileURL(archivo).href, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  const png = await page.screenshot({ type: 'png' });
  await page.close();
  await sharp(png).jpeg({ quality: 92, mozjpeg: true }).toFile(destino);
  return destino;
}

function ff(args) {
  const r = spawnSync(requerida('FFMPEG'), ['-y', '-hide_banner', '-loglevel', 'error', ...args], { encoding: 'utf-8' });
  if (r.status !== 0) throw new Error(r.stderr);
}

try {
  mkdirSync(DESTINO, { recursive: true });
  if (process.env.SOLO_FOTOS) {
    // Las cinco caras del video sueltas, para mirarlas antes de grabar.
    for (let p = 0; p <= 4; p++) console.log(await foto(tema(p), `${DESTINO}/1-tema-paso${p}.jpg`));
  }
  console.log(await foto(verso(), `${DESTINO}/2-verso.jpg`));
  console.log(await foto(tapa(), `${DESTINO}/3-tapa.jpg`));
  console.log(await foto(cierre(), `${DESTINO}/4-cierre.jpg`));

  // 1 · el video: cada cara dura hasta que arranca el escalón siguiente, y el audio son los escalones solos.
  const caras = [];
  for (let p = 0; p <= 4; p++) caras.push(await foto(tema(p), join(tmp, `tema${p}.jpg`)));
  const cortes = [0, ...ESCALONES.map((e) => e.t), DURACION];
  const lista = caras.map((c, i) => `file '${c.replace(/\\/g, '/')}'\nduration ${(cortes[i + 1] - cortes[i]).toFixed(3)}`).join('\n');
  writeFileSync(join(tmp, 'caras.txt'), `${lista}\nfile '${caras.at(-1).replace(/\\/g, '/')}'\n`);
  const frag = `public/audio/fragmentos/${TEMA.slug}.mp3`;
  const entradas = ESCALONES.flatMap(() => ['-i', frag]);
  const filtro = ESCALONES.map((e, i) => `[${i + 1}:a]atrim=0:${e.s},afade=t=out:st=${Math.max(0, e.s - 0.03)}:d=0.03,adelay=${Math.round(e.t * 1000)}|${Math.round(e.t * 1000)}[a${i}]`).join(';')
    + `;${ESCALONES.map((_, i) => `[a${i}]`).join('')}amix=inputs=${ESCALONES.length}:normalize=0,apad=whole_dur=${DURACION}[aud]`;
  ff(['-f', 'concat', '-safe', '0', '-i', join(tmp, 'caras.txt'), ...entradas, '-filter_complex', filtro,
    '-map', '0:v', '-map', '[aud]', '-r', '30', '-vf', 'scale=out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-t', String(DURACION), '-movflags', '+faststart', `${DESTINO}/1-tema.mp4`]);
  console.log(`${DESTINO}/1-tema.mp4`);
} finally {
  await nav.close();
  rmSync(tmp, { recursive: true, force: true });
}

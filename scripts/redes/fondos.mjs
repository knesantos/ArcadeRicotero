/**
 * Fondos de historia con la marca, para subir algo simple sin armar una pieza entera (`DIF-37`).
 *
 *   node scripts/redes/fondos.mjs [filtro]
 *
 * Dejan `public/redes/fondos/`, en 1080x1920. Son lienzos: el texto, la foto o la pegatina
 * (pregunta, encuesta, enlace) se ponen en Instagram encima. Por eso el medio queda vacío y la
 * marca se queda arriba, debajo de los 250 px que tapa la cabecera, y la dirección abajo, arriba
 * de los 340 px que tapa la barra de respuesta.
 *
 *   tinta / papel / rojo          las tres tintas de la marca, sin nada más
 *   gulp / lobo-suelto /          la tinta con el borde y el recorte vacío del disco de cada
 *   la-mosca / ultimo-bondi       sección (`D-19`): para hablar de un juego, viste su disco
 *   ideas                         el buzón: una línea que canta y el hueco para la pegatina de pregunta
 *   encuesta                      el sello VOTÁ y el hueco para la pegatina de encuesta
 *   juga                          el logo entero, JUGÁ y el hueco para la pegatina de enlace
 *
 * Mismo idioma que `salida.mjs`: tinta plana de `tokens.css`, borde grueso, cinta y giro, sin
 * sombras ni degradados. La marca sale de `public/marca/` (`D-82`): acá no se dibuja, se monta.
 */
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';

const DESTINO = 'public/redes/fondos';
const A = 1080;
const AL = 1920;
const raiz = pathToFileURL(resolve('.')).href;

/** El chrome-headless-shell que deja Playwright, el más nuevo; Edge con ventana no arranca bajo puppeteer. */
function cascaron() {
  const base = join(homedir(), 'AppData/Local/ms-playwright');
  if (!existsSync(base)) return null;
  const dir = readdirSync(base).filter((d) => d.startsWith('chromium_headless_shell-')).sort().pop();
  return dir ? join(base, dir, 'chrome-headless-shell-win64/chrome-headless-shell.exe') : null;
}

function navegador() {
  const hallado = [
    process.env.NAVEGADOR,
    cascaron(),
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    '/usr/bin/chromium',
  ].filter(Boolean).find((c) => existsSync(c));
  if (!hallado) throw new Error('No encontré Edge ni Chrome. Pasá la ruta en la variable NAVEGADOR.');
  return hallado;
}

const fuente = (familia, archivo) => `@font-face{font-family:'${familia}';src:url('${raiz}/public/fuentes/${archivo}')}`;

/** La página base: tinta, grano, borde, la marca arriba y la dirección abajo. */
function pagina({ fondo = 'var(--fondo)', tinta = 'var(--texto)', borde = 'var(--marca-rojo)', logo = 'fr.svg', grano = 0.2, css = '', cuerpo = '', pie = true }) {
  return `<!doctype html><html lang="es"><head><meta charset="utf-8">
<link rel="stylesheet" href="${raiz}/src/styles/tokens.css">
<style>
${fuente('Archivo Black', 'archivo-black.woff2')}
${fuente('Patricio Rey Fan', 'patricio-rey.woff')}
*{box-sizing:border-box;margin:0}
html,body{width:${A}px;height:${AL}px;overflow:hidden}
body{background:${fondo};color:${tinta};font-family:var(--fuente);position:relative;border:14px solid ${borde}}
body::after{content:'';position:absolute;inset:0;background-image:var(--textura-grano);background-size:140px;opacity:${grano};pointer-events:none;z-index:5}
.logo{position:absolute;left:50%;top:262px;width:250px;transform:translateX(-50%) rotate(-2deg)}
.pie{position:absolute;left:0;right:0;bottom:362px;text-align:center;font-family:var(--fuente-rotulada);font-size:26px;letter-spacing:.1em}
.sello{font-family:var(--fuente-rotulada);letter-spacing:.12em;border:5px solid currentColor;border-radius:3px;padding:10px 24px;display:inline-block;transform:rotate(-3deg)}
.firma{font-family:var(--fuente-marca-firma);line-height:1.05;text-align:center}
.recorte{position:absolute;left:110px;right:110px;border:8px solid currentColor;border-radius:3px}
.recorte::before,.recorte::after{content:'';position:absolute;top:-26px;width:170px;height:46px;background:var(--papel-borde);opacity:.85}
.recorte::before{left:-40px;transform:rotate(-24deg)}
.recorte::after{right:-40px;transform:rotate(22deg)}
${css}
</style></head><body>
<img class="logo" src="${raiz}/public/marca/${logo}" alt="">
${cuerpo}
${pie ? '<div class="pie">FICHINRICOTERO.COM.AR</div>' : ''}
</body></html>`;
}

/** Los renglones del papel: líneas de tinta plana, una cada 72 px, en el SVG y no en un degradado. */
function renglones() {
  const lineas = [];
  for (let y = 600; y < AL - 420; y += 72) lineas.push(`<line x1="0" x2="${A}" y1="${y}" y2="${y}"/>`);
  return `<svg class="renglones" width="${A}" height="${AL}" viewBox="0 0 ${A} ${AL}"><g stroke="var(--papel-borde)" stroke-width="3">${lineas.join('')}</g></svg>`;
}

/** Un fondo por disco de sección: borde y recorte en la tinta del disco (`D-19`, `TINTA` de `salida.mjs`). */
const disco = (token, giro) => pagina({
  borde: `var(${token})`,
  css: `.recorte{color:var(${token});top:620px;bottom:520px;transform:rotate(${giro}deg)}`,
  cuerpo: '<div class="recorte"></div>',
});

const FONDOS = {
  tinta: pagina({}),
  papel: pagina({
    fondo: 'var(--papel)', tinta: 'var(--fondo)', borde: 'var(--fondo)', logo: 'fr-tinta.svg', grano: 0.12,
    css: '.renglones{position:absolute;inset:-14px}', cuerpo: renglones(),
  }),
  rojo: pagina({ fondo: 'var(--marca-rojo)', tinta: 'var(--fondo)', borde: 'var(--fondo)', logo: 'fr-tinta.svg', grano: 0.15 }),
  gulp: disco('--cat-historia', -1.2),
  'lobo-suelto': disco('--cat-mitologia', 1),
  'la-mosca': disco('--cat-letras', -0.8),
  'ultimo-bondi': disco('--cat-discos', 1.3),
  ideas: pagina({
    css: `.arriba{position:absolute;top:600px;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:34px}
.arriba .sello{font-size:34px;color:var(--acento-2)}
.arriba .firma{font-size:104px;color:var(--marca-rojo);transform:rotate(-3deg)}
.recorte{color:var(--texto);top:1010px;bottom:450px;transform:rotate(1.2deg)}`,
    cuerpo: '<div class="arriba"><span class="sello">BUZÓN DE IDEAS</span><p class="firma">¿QUÉ JUEGO<br>TE FALTA?</p></div><div class="recorte"></div>',
  }),
  encuesta: pagina({
    borde: 'var(--acento-2)',
    css: `.arriba{position:absolute;top:620px;left:0;right:0;text-align:center}
.arriba .sello{font-size:120px;color:var(--acento-2);border-width:10px;padding:10px 46px}
.recorte{color:var(--texto);top:930px;bottom:470px;transform:rotate(-1deg)}`,
    cuerpo: '<div class="arriba"><span class="sello">VOTÁ</span></div><div class="recorte"></div>',
  }),
  // Sin la dirección al pie: la pegatina de enlace ya la dice. La tilde va dibujada, como en
  // `stickers.mjs`: la derivada de la fuente queda corrida a este tamaño.
  juga: pagina({
    logo: 'fichin-ricotero.svg', pie: false,
    css: `.logo{width:560px;top:270px}
.grito{position:absolute;top:850px;left:0;right:0;font-size:290px;color:var(--acento-2);transform:rotate(-4deg)}
.a{position:relative;display:inline-block}
.a::after{content:'';position:absolute;left:83%;top:.11em;width:.085em;height:.2em;margin-left:-.0425em;background:currentColor;border-radius:.02em;transform:rotate(36deg)}
.recorte{color:var(--texto);left:190px;right:190px;top:1270px;height:250px;transform:rotate(1.2deg)}`,
    cuerpo: '<p class="firma grito">JUG<span class="a">A</span></p><div class="recorte"></div>',
  }),
};

const filtro = process.argv[2];
mkdirSync(DESTINO, { recursive: true });
const nav = await puppeteer.launch({ executablePath: navegador(), headless: 'shell', args: ['--allow-file-access-from-files', '--hide-scrollbars'] });
try {
  const page = await nav.newPage();
  const tmp = mkdtempSync(join(tmpdir(), 'fondos-'));
  await page.setViewport({ width: A, height: AL, deviceScaleFactor: 1 });
  for (const [nombre, html] of Object.entries(FONDOS)) {
    if (filtro && !nombre.includes(filtro)) continue;
    const archivo = join(tmp, `${nombre}.html`);
    writeFileSync(archivo, html);
    await page.goto(pathToFileURL(archivo).href, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const png = await page.screenshot({ type: 'png' });
    const destino = `${DESTINO}/${nombre}.jpg`;
    await sharp(png).jpeg({ quality: 90, mozjpeg: true }).toFile(destino);
    console.log(`  ${destino}`);
  }
  rmSync(tmp, { recursive: true, force: true });
} finally {
  await nav.close();
}

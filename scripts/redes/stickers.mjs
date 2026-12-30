/**
 * Stickers con QR para pegar en bares y lugares así.
 *
 *   NAVEGADOR=<chrome-headless-shell> node scripts/redes/stickers.mjs
 *
 * Cinco piezas, cada una en dos tintas:
 *   adivina-el-tema, bestiario, fichin-ricotero   logo · pregunta · QR · grito · pie
 *   simple-bestiario, simple-fichin-ricotero      logo · QR · FICHÍN RICOTERO, lo más grande
 *   redondo                                       la marca, el Instagram y la dirección, sin QR: 6 cm
 *
 *   negro/   fondo de tinta con grano: el sticker de imprenta.
 *   blanco/  sobre el papel, sin fondo ni grano ni rellenos: para una impresora de casa, que con
 *            todo el fondo negro se queda sin tinta. Solo los bordes, las letras y el QR; las letras
 *            rojas llevan un contorno de tinta, que sobre el blanco solas quedaban flojas.
 *
 * Por pieza deja `<nombre>.pdf` (106 × 156 mm: 100 × 150 de corte más 3 mm de sangrado por lado,
 * vectorial) y `<nombre>.png` (300 ppp, para mirarlo o mandarlo por chat).
 *
 * El QR va oscuro sobre claro, nunca al revés: hay lectores que no leen un QR invertido.
 * Corrección Q (aguanta ~25 % tapado o rayado) y su margen de cuatro módulos, que la cinta y el
 * giro no pisan. La dirección es la final, con `www`, para no pasar por la redirección.
 *
 * La Á no sale de la fuente: la tilde derivada de Patricio Rey y de Redonditos queda corrida a
 * esta escala, así que se dibuja como un trazo sobre la A (`tildar`). Las otras vocales con tilde
 * sí salen de la fuente.
 *
 * Mismo idioma que `salida.mjs` e `historias-juga.mjs`: tinta plana de `tokens.css`, borde
 * grueso, cinta y giro, sin sombras ni degradados (`diseno-marca.md`). La pregunta va en la letra
 * de Luzbelito (`--fuente-luzbelito`) y dice sola qué hay del otro lado: no lleva bajada.
 */
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';
import QRCode from 'qrcode';

const DESTINO = 'public/redes/stickers';
const SITIO = 'https://www.fichinricotero.com.ar';
const raiz = pathToFileURL(resolve('.')).href;
const requerida = (n) => process.env[n] ?? (() => { throw new Error(`Falta la variable ${n}`); })();

const CORTE = { ancho: 100, alto: 150 };
const SANGRADO = 3;
const PPP = 300;

const STICKERS = [
  {
    nombre: 'adivina-el-tema',
    url: `${SITIO}/juegos/adivinar-el-tema`,
    tinta: 'var(--cat-mitologia)',
    sello: 'ADIVINÁ EL TEMA',
    canta: '¿Podés adivinar un tema de los Redondos en menos de un segundo?',
    grito: 'JUGÁ',
  },
  {
    nombre: 'bestiario',
    url: `${SITIO}/redondopedia/bestiario`,
    tinta: 'var(--cat-historia)',
    sello: 'BESTIARIO REDONDO',
    canta: 'Conocé el universo de Patricio Rey.',
    grito: 'PASÁ',
  },
  {
    nombre: 'fichin-ricotero',
    url: `${SITIO}/`,
    tinta: 'var(--papel)',
    sello: 'GRATIS · SIN CUENTA',
    canta: '¿Cuánto sabés de los Redondos?',
    grito: 'JUGÁ',
  },
  { nombre: 'simple-bestiario', simple: true, url: `${SITIO}/redondopedia/bestiario`, tinta: 'var(--cat-historia)' },
  { nombre: 'simple-fichin-ricotero', simple: true, url: `${SITIO}/`, tinta: 'var(--papel)' },
];

/** Lo que cambia entre la tinta llena y la que ahorra. */
const VERSIONES = {
  negro: {
    fondo: 'var(--fondo)', texto: 'var(--texto)', grano: true, borde: 2.4,
    tinta: (t) => t, papelQr: 'var(--papel)', cinta: true,
  },
  blanco: {
    fondo: 'white', texto: 'var(--fondo)', grano: false, borde: 1.2,
    // El papel no se ve sobre el papel: esa pieza pasa a la tinta del fondo.
    tinta: (t) => (t === 'var(--papel)' ? 'var(--fondo)' : t), papelQr: 'transparent', cinta: false, contorno: true,
  },
};

/** La marca, con la corona a la tinta del texto: en el papel la corona color papel desaparece. */
const marca = (archivo, version) => {
  const svg = readFileSync(`public/marca/${archivo}`, 'utf-8').replace(/<\?xml[^>]*>/, '');
  if (version !== 'blanco') return svg;
  // La corona a la tinta del texto, y lo rojo con el mismo contorno que las letras rojas.
  return svg.replaceAll('#ede4ce', '#14100e')
    .replaceAll('fill="#f8360d"', 'fill="#f8360d" stroke="#14100e" stroke-width="22" stroke-linejoin="round" paint-order="stroke fill"');
};

/** La Á con la tilde dibujada encima, centrada sobre la A. */
const tildar = (texto) => texto.replaceAll('Á', '<span class="a">A</span>').replaceAll('á', '<span class="a">a</span>');

/** El QR como un solo trazado SVG, módulo a módulo, con su margen de cuatro módulos. */
function qrSvg(texto, claro) {
  const qr = QRCode.create(texto, { errorCorrectionLevel: 'Q' });
  const n = qr.modules.size;
  const m = 4;
  let d = '';
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) if (qr.modules.get(x, y)) d += `M${x + m} ${y + m}h1v1h-1z`;
  }
  const lado = n + 2 * m;
  const base = claro ? `<rect width="${lado}" height="${lado}" fill="#ede4ce"/>` : '';
  return {
    version: qr.version,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${lado} ${lado}" shape-rendering="crispEdges">${base}<path fill="#14100e" d="${d}"/></svg>`,
  };
}

const IG = '<svg viewBox="0 0 24 24" aria-label="Instagram"><rect x="2" y="2" width="20" height="20" rx="5.5" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="4.6" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="17.6" cy="6.4" r="1.4" fill="currentColor"/></svg>';

function pagina(s, nombreVersion) {
  const v = VERSIONES[nombreVersion];
  const tinta = v.tinta(s.tinta);
  const { svg } = qrSvg(s.url, nombreVersion === 'negro');
  const f = (familia, archivo) => `@font-face{font-family:'${familia}';src:url('${raiz}/public/fuentes/${archivo}')}`;
  const A = CORTE.ancho + 2 * SANGRADO;
  const H = CORTE.alto + 2 * SANGRADO;
  const cuerpo = s.simple
    ? `<div class="logo logo--fr">${marca('fr.svg', nombreVersion)}</div>
  <div class="qr qr--grande">${svg}</div>
  <div class="nombre">FICHÍN<br>RICOTERO</div>`
    : `<div class="logo">${marca('fichin-ricotero.svg', nombreVersion)}</div>
  <div>
    <span class="sello">${s.sello}</span>
    <p class="canta">${tildar(s.canta)}</p>
  </div>
  <div class="qr">${svg}</div>
  <div class="grito">${tildar(s.grito)}</div>
  <div class="pie"><span class="ig">${IG}@FICHINRICOTERO</span><span>FICHINRICOTERO.COM.AR</span></div>`;
  return `<!doctype html><html lang="es"><head><meta charset="utf-8">
<link rel="stylesheet" href="${raiz}/src/styles/tokens.css">
<style>
${f('Archivo Black', 'archivo-black.woff2')}
${f('Patricio Rey Fan', 'patricio-rey.woff')}
${f('Redonditos de Ricota Fan', 'redonditos-de-ricota.woff')}
@page{size:${A}mm ${H}mm;margin:0}
*{box-sizing:border-box;margin:0}
html,body{width:${A}mm;height:${H}mm;overflow:hidden}
body{background:${v.fondo};color:${v.texto};position:relative;-webkit-print-color-adjust:exact;print-color-adjust:exact}
${v.grano ? `body::after{content:'';position:absolute;inset:0;background-image:var(--textura-grano);background-size:12mm;opacity:.2;pointer-events:none;z-index:0}` : ''}
/* El borde grueso cae adentro del corte, para que la cuchilla no se lo coma. */
.corte{position:absolute;z-index:1;inset:${SANGRADO + 2.2}mm;border:${v.borde}mm solid ${tinta};border-radius:1mm;
  display:flex;flex-direction:column;align-items:center;justify-content:${s.simple ? 'center' : 'space-between'};gap:${s.simple ? '4.5mm' : '0'};padding:4mm 5mm 3.5mm;text-align:center}
.logo svg{height:27mm;width:auto;display:block}
.logo--fr svg{height:24mm}
.sello{font-family:var(--fuente-rotulada);letter-spacing:.12em;font-size:3.3mm;border:.45mm solid ${tinta};color:${tinta};
  border-radius:.6mm;padding:.8mm 2.2mm;transform:rotate(-2deg);display:inline-block}
/* El trazo de Luzbelito es de pluma fina: un contorno de su mismo color lo engorda sin cambiar la letra. */
.canta{font-family:var(--fuente-luzbelito);font-size:${(s.canta ?? "").length > 50 ? 5.9 : 7}mm;line-height:1.16;letter-spacing:.02em;-webkit-text-stroke:.045em currentColor;paint-order:stroke fill;margin-top:2.6mm;text-wrap:balance}
.qr{position:relative;flex:none;width:52mm;margin-top:3mm;transform:rotate(-1.2deg);border:${nombreVersion === 'negro' ? 1.2 : 0.6}mm solid ${tinta};border-radius:.6mm;background:${v.papelQr}}
.qr--grande{width:58mm;margin-top:0}
.qr svg{display:block;width:100%;height:auto}
${v.cinta ? `.qr::before{content:'';position:absolute;top:-2.6mm;left:50%;width:17mm;height:4.4mm;margin-left:-8.5mm;background:var(--papel-borde);opacity:.9;transform:rotate(-4deg)}` : ''}
.grito,.nombre{font-family:var(--fuente-marca-firma);line-height:1;color:var(--marca-rojo);transform:rotate(-3deg)}
.grito{font-size:14mm;margin-top:2mm}
.nombre{font-size:15mm;line-height:.95;white-space:nowrap}
${v.contorno ? `/* El contorno va detrás del relleno, para que no se coma la letra. */
.grito,.nombre{-webkit-text-stroke:.07em var(--fondo);paint-order:stroke fill}
.grito .a::after{outline:.035em solid var(--fondo)}` : ''}
/* La tilde: un trazo corto e inclinado, centrado sobre la A y en su misma tinta. */
.a{position:relative;display:inline-block}
.a::after{content:'';position:absolute;left:var(--tx,50%);top:var(--ty,0);width:.085em;height:.2em;margin-left:-.0425em;background:currentColor;border-radius:.02em;transform:rotate(36deg)}
/* Dónde cae la punta de la A en cada letra: en Patricio Rey es un triángulo con la punta a la derecha. */
.grito .a{--tx:83%;--ty:.11em}
.canta .a{--tx:52%;--ty:.01em}
.pie{display:flex;justify-content:space-between;align-items:center;width:100%;white-space:nowrap;font-family:var(--fuente-rotulada);font-size:2.7mm;letter-spacing:.05em}
.ig{display:inline-flex;align-items:center;gap:1.2mm}
.ig svg{width:4.2mm;height:4.2mm;display:block}
</style></head><body>
<div class="corte${s.simple ? ' simple' : ''}">
  ${cuerpo}
</div>
</body></html>`;
}

/**
 * El redondo: el más simple y el más chico. 6 cm de diámetro al corte, 2 mm de sangrado, sin QR:
 * la marca, el Instagram y la dirección en el arco de abajo. En el blanco el borde negro es la
 * línea de corte, para recortarlo con tijera.
 */
const REDONDO = { diametro: 60, sangrado: 2 };
function redondo(nombreVersion) {
  const v = VERSIONES[nombreVersion];
  const L = REDONDO.diametro + 2 * REDONDO.sangrado;
  const c = L / 2;
  const R = REDONDO.diametro / 2;
  const negro = nombreVersion === 'negro';
  const logo = marca('fichin-ricotero.svg', nombreVersion).replace('<svg ', `<svg x="${c - 15.5}" y="7.6" width="31" height="29.2" `);
  const ra = R - 4.6; // la línea de base del arco
  const ig = IG.replace('<svg ', `<svg x="${c - 17.6}" y="40.95" width="3.6" height="3.6" `);
  return `<!doctype html><html lang="es"><head><meta charset="utf-8">
<link rel="stylesheet" href="${raiz}/src/styles/tokens.css">
<style>
@font-face{font-family:'Archivo Black';src:url('${raiz}/public/fuentes/archivo-black.woff2')}
@page{size:${L}mm ${L}mm;margin:0}
*{margin:0}
html,body{width:${L}mm;height:${L}mm;overflow:hidden;background:${v.fondo}}
body{-webkit-print-color-adjust:exact;print-color-adjust:exact;color:${v.texto}}
svg.todo{display:block;width:${L}mm;height:${L}mm}
text{font-family:'Archivo Black',sans-serif;fill:currentColor;letter-spacing:.06em}
</style></head><body>
<svg class="todo" viewBox="0 0 ${L} ${L}" xmlns="http://www.w3.org/2000/svg">
  ${negro ? `<rect width="${L}" height="${L}" fill="var(--fondo)"/>
  <circle cx="${c}" cy="${c}" r="${R - 2}" fill="none" stroke="var(--marca-rojo)" stroke-width="1.4"/>`
    : `<circle cx="${c}" cy="${c}" r="${R}" fill="none" stroke="var(--fondo)" stroke-width=".35"/>
  <circle cx="${c}" cy="${c}" r="${R - 2}" fill="none" stroke="var(--marca-rojo)" stroke-width=".8"/>`}
  ${logo}
  ${ig}
  <text x="${c - 12.9}" y="43.75" font-size="3.1" textLength="30.5" lengthAdjust="spacingAndGlyphs">@FICHINRICOTERO</text>
  <path id="arco" d="M ${c - ra} ${c} A ${ra} ${ra} 0 0 0 ${c + ra} ${c}" fill="none"/>
  <text font-size="3"><textPath href="#arco" startOffset="50%" text-anchor="middle">FICHINRICOTERO.COM.AR</textPath></text>
</svg>
</body></html>`;
}

const tmp = mkdtempSync(join(tmpdir(), 'stickers-'));
const nav = await puppeteer.launch({ executablePath: requerida('NAVEGADOR'), headless: 'shell', args: ['--allow-file-access-from-files', '--hide-scrollbars'] });
try {
  const page = await nav.newPage();
  // A 96 px por pulgada, que es lo que el navegador toma por "mm"; la escala lo lleva a 300 ppp.
  const px = (mm) => Math.round((mm / 25.4) * 96);
  await page.setViewport({ width: px(CORTE.ancho + 2 * SANGRADO), height: px(CORTE.alto + 2 * SANGRADO), deviceScaleFactor: PPP / 96 });
  for (const version of Object.keys(VERSIONES)) {
    const dir = join(DESTINO, version);
    mkdirSync(dir, { recursive: true });
    for (const s of STICKERS) {
      const archivo = join(tmp, `${version}-${s.nombre}.html`);
      writeFileSync(archivo, pagina(s, version));
      await page.goto(pathToFileURL(archivo).href, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      await page.pdf({ path: join(dir, `${s.nombre}.pdf`), preferCSSPageSize: true, printBackground: true });
      // El PNG del blanco va sobre blanco, como sale de la impresora.
      await page.screenshot({ path: join(dir, `${s.nombre}.png`), type: 'png', omitBackground: false });
      console.log(`${version}/${s.nombre} → ${s.url}`);
    }
  }
  const lado = REDONDO.diametro + 2 * REDONDO.sangrado;
  await page.setViewport({ width: px(lado), height: px(lado), deviceScaleFactor: PPP / 96 });
  for (const version of Object.keys(VERSIONES)) {
    const archivo = join(tmp, `${version}-redondo.html`);
    writeFileSync(archivo, redondo(version));
    await page.goto(pathToFileURL(archivo).href, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.pdf({ path: join(DESTINO, version, 'redondo.pdf'), preferCSSPageSize: true, printBackground: true });
    await page.screenshot({ path: join(DESTINO, version, 'redondo.png'), type: 'png' });
    console.log(`${version}/redondo`);
  }
} finally {
  await nav.close();
  rmSync(tmp, { recursive: true, force: true });
}

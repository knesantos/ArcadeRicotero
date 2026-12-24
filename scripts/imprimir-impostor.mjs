/**
 * Imprime un retrato quieto de cada bicho del bestiario para "El impostor".
 *
 *   node --experimental-strip-types scripts/imprimir-impostor.mjs [--hoja <archivo.png>]
 *
 * En el bestiario un bicho son varias piezas con ids propios que la isla mueve. En la mesa del
 * impostor hay nueve juntos y quietos: acá se arma cada uno con `retrato()`, el mismo dibujo de su
 * ficha, y se guarda en `public/impostor/<id>.webp`, cuadrado y sin fondo.
 *
 * `--hoja` arma además una plancha con todos, para mirarlos de una. Necesita Edge (`EDGE` cambia
 * la ruta), como las capturas de `scripts/reels`.
 */
import { createServer } from 'node:http';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import { retrato } from '../src/lib/bestiario/titeres.ts';

const EDGE = process.env.EDGE ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const DESTINO = 'public/impostor';
const LADO = 360;

const { bestias } = JSON.parse(readFileSync('src/data/bestiario.json', 'utf-8'));
const conRetrato = bestias.map((b) => ({ ...b, r: retrato(b.id) })).filter((b) => b.r);
const sin = bestias.filter((b) => !conRetrato.some((c) => c.id === b.id)).map((b) => b.id);
if (sin.length) console.log(`Sin retrato, quedan afuera: ${sin.join(', ')}`);

const css = ['tokens', 'sitio'].map((h) => readFileSync(`src/styles/${h}.css`, 'utf-8')).join('\n');
const html = `<!doctype html><meta charset="utf-8"><style>${css}
html,body{background:transparent!important;margin:0}
body::before,body::after{display:none!important}
*{animation:none!important;transition:none!important}
.r{width:${LADO}px;height:${LADO}px;display:block;overflow:hidden}</style>
${conRetrato.map((b) => `<svg class="r" id="r-${b.id}" viewBox="${b.r.caja}">${b.r.svg}</svg>`).join('\n')}`;

const TIPOS = { '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const servidor = createServer((pedido, res) => {
  const ruta = decodeURIComponent(pedido.url.split('?')[0]);
  if (ruta === '/') return res.writeHead(200, { 'content-type': 'text/html' }).end(html);
  const archivo = join('public', ruta);
  if (!existsSync(archivo)) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': TIPOS[extname(archivo)] ?? 'application/octet-stream' }).end(readFileSync(archivo));
});
await new Promise((listo) => servidor.listen(0, '127.0.0.1', listo));

const navegador = await puppeteer.launch({
  executablePath: EDGE,
  headless: true,
  userDataDir: mkdtempSync(join(tmpdir(), 'impostor-')),
});
try {
  const pagina = await navegador.newPage();
  await pagina.setViewport({ width: LADO, height: LADO });
  await pagina.goto(`http://127.0.0.1:${servidor.address().port}/`, { waitUntil: 'networkidle0', timeout: 60000 });
  mkdirSync(DESTINO, { recursive: true });
  let peso = 0;
  const hechos = [];
  for (const b of conRetrato) {
    const nodo = await pagina.$(`[id="r-${b.id}"]`);
    const png = await nodo.screenshot({ omitBackground: true });
    const webp = await sharp(png).webp({ quality: 80, alphaQuality: 90 }).toBuffer();
    writeFileSync(`${DESTINO}/${b.id}.webp`, webp);
    peso += webp.length;
    hechos.push({ id: b.id, png });
  }
  console.log(`${hechos.length} retratos, ${(peso / 1024).toFixed(0)} KB en total`);

  const i = process.argv.indexOf('--hoja');
  if (i > 0) {
    const [celda, columnas] = [150, 14];
    const piezas = await Promise.all(
      hechos.map(async ({ png }, n) => ({
        input: await sharp(png).resize(celda, celda).toBuffer(),
        left: (n % columnas) * celda,
        top: Math.floor(n / columnas) * celda,
      })),
    );
    await sharp({
      create: { width: columnas * celda, height: Math.ceil(hechos.length / columnas) * celda, channels: 4, background: '#1f1815' },
    })
      .composite(piezas)
      .png()
      .toFile(process.argv[i + 1]);
  }
} finally {
  await navegador.close();
  servidor.close();
}

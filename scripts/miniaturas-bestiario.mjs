/**
 * Las miniaturas del bestiario para las fichas de «Ponelos en fila» (`D-118`).
 *
 *   npm run build && npm run preview      # en otra terminal
 *   node scripts/miniaturas-bestiario.mjs [http://localhost:4321]
 *
 * No dibuja nada nuevo: abre el índice del bestiario en un navegador sin ventana, toma el
 * retrato (o la figura) de cada ficha tal como lo pinta la página, con su CSS, y lo imprime a
 * `public/bestiario-mini/<id>.webp` sobre transparente. Se vuelve a correr si cambia un dibujo
 * o se suma una ficha. El navegador es Edge o el que diga `NAVEGADOR`.
 */
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const salida = resolve(raiz, 'public/bestiario-mini');
const base = process.argv[2] ?? 'http://localhost:4321';
const navegador = process.env.NAVEGADOR ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const PUERTO = 9334;
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

const proceso = spawn(
  navegador,
  ['--headless=new', `--remote-debugging-port=${PUERTO}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'mini-'))}`, '--mute-audio', '--hide-scrollbars', 'about:blank'],
  { stdio: 'ignore' },
);

try {
  let pagina;
  for (let i = 0; i < 50 && !pagina; i++) {
    await dormir(300);
    try {
      pagina = (await (await fetch(`http://127.0.0.1:${PUERTO}/json/list`)).json()).find((t) => t.type === 'page');
    } catch {}
  }
  if (!pagina) throw new Error('el navegador no abrió');
  const ws = new WebSocket(pagina.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  let n = 0;
  const esperan = new Map();
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    esperan.get(m.id)?.(m);
  });
  const cdp = (method, params = {}) =>
    new Promise((r) => {
      esperan.set(++n, r);
      ws.send(JSON.stringify({ id: n, method, params }));
    });
  const js = async (expression) => {
    const r = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description);
    return r.result?.result?.value;
  };

  await cdp('Emulation.setDeviceMetricsOverride', { width: 800, height: 600, deviceScaleFactor: 1, mobile: false });
  await cdp('Page.navigate', { url: `${base}/redondopedia/bestiario/` });
  await dormir(5000);
  await cdp('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });

  const ids = await js(`[...document.querySelectorAll('.bestiario-item')].map((li) => li.dataset.id)`);
  await js(`(() => {
    const estilo = document.createElement('style');
    estilo.textContent = 'html,body{background:transparent!important}body::before,body::after{display:none!important}body>*:not(#mini){visibility:hidden!important;animation:none!important}#mini{position:fixed;left:0;top:0;width:128px;height:128px;z-index:99999}#mini svg{width:128px!important;height:128px!important;display:block;margin:0;transform:none;rotate:none;border:0;background:none;visibility:visible}';
    document.head.append(estilo);
    const caja = document.createElement('div');
    caja.id = 'mini';
    document.body.append(caja);
  })()`);

  mkdirSync(salida, { recursive: true });
  let peso = 0;
  const faltan = [];
  for (const id of new Set(ids)) {
    const hay = await js(`(async () => {
      const li = document.querySelector('.bestiario-item[data-id="${id}"]');
      // El retrato que todavía espera es un svg vacío, con el entero guardado en su noscript
      // (carga.ts): va primero el guardado.
      const molde = document.createElement('template');
      molde.innerHTML = li.querySelector('summary noscript')?.textContent ?? '';
      const svg = molde.content.querySelector('svg') ?? li.querySelector('summary > svg');
      if (!svg) return false;
      document.getElementById('mini').replaceChildren(svg.cloneNode(true));
      await Promise.all([...document.querySelectorAll('#mini image')].map((i) => {
        const img = new Image();
        img.src = i.getAttribute('href');
        return img.decode().catch(() => {});
      }));
      await new Promise((r) => setTimeout(r, 120));
      return true;
    })()`);
    if (!hay) {
      faltan.push(id);
      continue;
    }
    const foto = await cdp('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 128, height: 128, scale: 1 } });
    const webp = await sharp(Buffer.from(foto.result.data, 'base64')).resize(112, 112).webp({ quality: 78 }).toBuffer();
    writeFileSync(join(salida, `${id}.webp`), webp);
    peso += webp.length;
  }
  console.log(`${new Set(ids).size - faltan.length} miniaturas, ${(peso / 1024).toFixed(0)} KB`);
  if (faltan.length) console.log('sin dibujo:', faltan.join(', '));
  ws.close();
} finally {
  proceso.kill();
}

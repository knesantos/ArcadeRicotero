// Prueba el sonido de la dirección de prueba en Safari de iPhone simulado, con toques de verdad.
import { spawn, execSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
const B = 'https://fichin-ricotero-prueba.santiagocanedo123.workers.dev';
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const sh = (c) => execSync(c, { encoding: 'utf8' });
mkdirSync('capturas', { recursive: true });

const lista = JSON.parse(sh('xcrun simctl list devices available -j')).devices;
const version = (k) => k.match(/iOS-(\d+)-(\d+)/)?.slice(1).map(Number);
const ios = Object.entries(lista)
  .filter(([k, v]) => version(k) && v.some((d) => /^iPhone/.test(d.name)))
  .sort(([a], [b]) => { const x = version(a), y = version(b); return y[0] - x[0] || y[1] - x[1]; });
console.log('iOS disponibles:', ios.map(([k]) => version(k).join('.')).join(', '));
const [clave, aparatos] = ios.find(([k]) => version(k)[0] === Number(process.env.IOS)) ?? ios[0];
const aparato = aparatos.find((d) => /^iPhone \d+$/.test(d.name)) ?? aparatos.find((d) => /^iPhone/.test(d.name));
console.log('Se usa', aparato.name, 'iOS', version(clave).join('.'));
sh(`xcrun simctl boot ${aparato.udid} || true`);
sh(`xcrun simctl bootstatus ${aparato.udid}`);
sh('sudo safaridriver --enable');
const chofer = spawn('safaridriver', ['-p', '4455'], { stdio: 'inherit' });
for (let i = 0; i < 60; i++) { if (await fetch('http://localhost:4455/status').then(() => true, () => false)) break; await espera(1000); }

async function wd(metodo, ruta, cuerpo) {
  const r = await fetch('http://localhost:4455' + ruta, {
    method: metodo,
    ...(cuerpo ? { body: JSON.stringify(cuerpo), headers: { 'content-type': 'application/json' } } : {}),
    signal: AbortSignal.timeout(240000),
  });
  const { value } = await r.json();
  if (value?.error) throw new Error(`${value.error}: ${value.message}`);
  return value;
}
// Safari se abre antes: en una máquina recién prendida tarda más que el plazo del chofer.
sh(`xcrun simctl openurl ${aparato.udid} ${B}/redondopedia/ || true`);
await espera(15000);
const abrirSesion = async (cuerpo) => { for (let i = 1; ; i++) {
  try { return await wd('POST', '/session', cuerpo); }
  catch (e) { console.log('sesión, intento', i, e.message.slice(0, 160)); if (i === 4) throw e; await espera(5000); } } };
const ses = await abrirSesion({ capabilities: { alwaysMatch: {
  browserName: 'Safari', platformName: 'iOS', 'safari:useSimulator': true, 'safari:deviceUDID': aparato.udid } } });
const s = `/session/${ses.sessionId}`;
const js = (script, ...args) => wd('POST', `${s}/execute/sync`, { script, args });
const foto = async (n) => writeFileSync(`capturas/${n}.png`, Buffer.from(await wd('GET', `${s}/screenshot`), 'base64'));

/** Anota cada etiqueta que pide sonar, sin cambiarle nada. */
const ANOTAR = `
  window.__a = []; window.__no = []; window.__err = [];
  addEventListener('error', e => __err.push(e.message));
  const p = HTMLMediaElement.prototype, play = p.play;
  p.play = function () { if (!__a.includes(this)) __a.push(this);
    const r = play.call(this); r?.catch(e => __no.push(e.name + ' ' + this.src.slice(0, 5))); return r; };`;
async function abrir(ruta) {
  await wd('POST', `${s}/url`, { url: B + ruta });
  await espera(2500);
  await js(ANOTAR);
}
const ver = () => js(`return { e: __a.map(a => ({ src: a.src.startsWith('blob:') ? 'memoria' : new URL(a.src).pathname,
  t: +a.currentTime.toFixed(2), dur: +(a.duration || 0).toFixed(1), pausa: a.paused, mudo: a.muted,
  loop: a.loop, bytes: a.webkitAudioDecodedByteCount })), no: __no, err: __err }`);
let corrido = { x: 0, y: 0 };
const dedo = (x, y) => wd('POST', `${s}/actions`, { actions: [{ type: 'pointer', id: 'dedo', parameters: { pointerType: 'touch' }, actions: [
  { type: 'pointerMove', duration: 0, x: Math.round(x), y: Math.round(y) }, { type: 'pointerDown', button: 0 },
  { type: 'pause', duration: 80 }, { type: 'pointerUp', button: 0 }] }] });
/** Mide dónde cae el dedo contra dónde se lo mandó. */
async function calibrar() {
  await abrir('/redondopedia/');
  await js(`document.body.innerHTML = '<button id="todo" style="position:fixed;inset:0;width:100%;height:100%">x</button>'; window.__t = [];
    for (const n of ['touchstart', 'pointerdown', 'click']) addEventListener(n, e => { const q = e.touches?.[0] ?? e;
      __t.push({ n, x: q.clientX, y: q.clientY, real: e.isTrusted }); }, true);`);
  await dedo(200, 300); await espera(1500);
  const v = await js('return { t: __t, alto: innerHeight, vv: visualViewport.offsetTop }');
  console.log('calibración, dedo en 200,300:', JSON.stringify(v));
  const q = v.t.find((x) => x.n === 'click') ?? v.t[0];
  if (!q) throw new Error('los toques no llegan a la página');
  corrido = { x: q.x - 200, y: q.y - 300 };
}
/** Toca el primer elemento visible que cumpla el selector y el texto. */
async function tocar(sel, texto = '') {
  const e = await js(`const re = new RegExp(arguments[1], 'i');
    const b = [...document.querySelectorAll(arguments[0])].find(b => b.offsetParent && !b.disabled && re.test(b.innerText));
    b?.scrollIntoView({ block: 'center' }); return b ?? null;`, sel, texto);
  if (!e) return false;
  await espera(400);
  const r = await js('const r = arguments[0].getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }', e);
  await dedo(r.x - corrido.x, r.y - corrido.y);
  return true;
}
const pedir = async (sel, texto) => { if (!(await tocar(sel, texto))) {
  throw new Error(`no está "${sel}" ${texto ?? ''}. Hay: ` + JSON.stringify(await js(`return [...document.querySelectorAll('main button')]
    .filter(b => b.offsetParent).slice(0, 14).map(b => b.className + '|' + b.innerText.slice(0, 25))`))); } };
/** Suena de verdad: una etiqueta sin pausa, sin mudo, que avanza y no es el silencio en loop. */
async function suena(filtro = () => true) {
  let a = await ver();
  for (let i = 0; i < 12; i++) {
    await espera(700);
    const b = await ver();
    const k = b.e.findIndex((x, n) => !x.pausa && !x.mudo && x.dur > 1 && filtro(x) && a.e[n] && x.src === a.e[n].src && x.t > a.e[n].t);
    if (k >= 0) return b.e[k];
    a = b;
  }
  throw new Error('no suena ' + JSON.stringify(a));
}
const lento = (ms) => js(`const f = window.fetch; window.fetch = async (...a) => {
  if (String(a[0]?.url ?? a[0]).includes('/audio/')) await new Promise(r => setTimeout(r, ${ms})); return f(...a); }`);
const enMemoria = (x) => x.src === 'memoria';

const resultados = [];
async function prueba(nombre, f) {
  try { resultados.push(['OK', nombre, JSON.stringify(await f())]); }
  catch (e) { resultados.push(['FALLA', nombre, e.message]); }
  await foto(nombre.replace(/\W+/g, '-')).catch(() => {});
  console.log(...resultados.at(-1));
}

const idb = (() => { try { return sh('which idb').trim(); } catch { return ''; } })();
const E = ['touchstart','touchmove','touchend','touchcancel','pointerdown','pointerup','pointercancel','mousedown','click'];
await abrir('/redondopedia/');
await js(`document.body.innerHTML = '<button id="todo" style="position:fixed;inset:0;width:100%;height:100%">x</button>'; window.__t = [];
  todo.onclick = () => {};
  for (const n of ${JSON.stringify(E)}) addEventListener(n, e => __t.push([n, Math.round(e.timeStamp), e.isTrusted, Math.round((e.changedTouches?.[0] ?? e).clientY), navigator.userActivation?.isActive]), true);`);
const punto = (acciones) => wd('POST', `${s}/actions`, { actions: [{ type: 'pointer', id: 'd' + Math.random(), parameters: { pointerType: 'touch' }, actions: acciones }] });
const M = { type: 'pointerMove', duration: 0, x: 200, y: 300 }, D = { type: 'pointerDown', button: 0 }, U = { type: 'pointerUp', button: 0 };
const modos = {
  'sin pausa': () => punto([M, D, U]),
  'pausa 80': () => punto([M, D, { type: 'pause', duration: 80 }, U]),
  'y soltar': async () => { await punto([M, D, U]); await wd('DELETE', `${s}/actions`); },
  'clic del chofer': async () => { const e = await js('return document.getElementById("todo")'); await wd('POST', `${s}/element/${Object.values(e)[0]}/click`, {}); },
  'idb': () => { if (!idb) throw new Error('no hay idb'); sh(`idb ui tap --udid ${aparato.udid} 200 400`); },
};
for (const [n, f] of Object.entries(modos)) {
  await js('__t.length = 0'); let err = '';
  try { await f(); } catch (e) { err = String(e.stderr || e.message).slice(0, 300); }
  await espera(2500);
  console.log('DIAG', n, err, JSON.stringify(await js('return __t')));
}
sh(`xcrun simctl io ${aparato.udid} screenshot capturas/pantalla.png`);
await wd('DELETE', s).catch(() => {});
chofer.kill(); process.exit(0);

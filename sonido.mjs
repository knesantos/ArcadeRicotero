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
  if (!nativo) await js(PUENTE);
}
const ver = () => js(`return { e: __a.map(a => ({ src: a.src.startsWith('blob:') ? 'memoria' : new URL(a.src).pathname,
  t: +a.currentTime.toFixed(2), dur: +(a.duration || 0).toFixed(1), pausa: a.paused, mudo: a.muted,
  loop: a.loop, bytes: a.webkitAudioDecodedByteCount })), no: __no, err: __err }`);
let corrido = { x: 0, y: 0 };
/** El simulador deja el dedo apoyado hasta que se lo sueltan aparte. */
const dedo = async (x, y) => {
  await wd('POST', `${s}/actions`, { actions: [{ type: 'pointer', id: 'dedo', parameters: { pointerType: 'touch' }, actions: [
    { type: 'pointerMove', duration: 0, x: Math.round(x), y: Math.round(y) }, { type: 'pointerDown', button: 0 }] }] });
  await wd('DELETE', `${s}/actions`);
};
let nativo = true;
/** Si el simulador no arma el clic, se arma al levantar el dedo: adentro del mismo toque real. */
const PUENTE = `let de = null;
  addEventListener('touchstart', e => { de = e.target; }, { capture: true, passive: true });
  addEventListener('touchend', e => { if (!e.isTrusted || !de) return; e.preventDefault(); const b = de.closest('button, a, summary, input') ?? de; de = null; b.click(); }, { passive: false });`;
/** Mide dónde cae el dedo contra dónde se lo mandó. */
async function calibrar() {
  await abrir('/redondopedia/');
  await js(`document.body.innerHTML = '<button id="todo" style="position:fixed;inset:0;width:100%;height:100%">x</button>'; window.__t = [];
    for (const n of ['touchstart', 'touchend', 'pointerdown', 'click']) addEventListener(n, e => { const q = e.touches?.[0] ?? e;
      __t.push({ n, x: q.clientX, y: q.clientY, ms: Math.round(e.timeStamp), real: e.isTrusted }); }, true);`);
  await dedo(200, 300); await espera(1500);
  const v = await js('return { t: __t, alto: innerHeight, vv: visualViewport.offsetTop }');
  console.log('calibración, dedo en 200,300:', JSON.stringify(v));
  const q = v.t[0];
  if (!q) throw new Error('los toques no llegan a la página');
  nativo = v.t.some((x) => x.n === 'click');
  console.log('calibración, clic nativo:', nativo);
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
await calibrar();
const MP3 = '/audio/fragmentos/alien-duce.mp3';
const boton = (cuerpo) => js(`document.body.innerHTML = '<main><button id="b" style="font-size:40px">TOCAR</button></main>';
  document.getElementById('b').onclick = async () => { const u = '${MP3}'; ${cuerpo} };`);

await prueba('control: sin toque Safari lo frena', async () => {
  await abrir('/redondopedia/');
  await js(`setTimeout(() => { window.__c = 'esperando'; const a = new Audio('${MP3.replace('/audio', '/suena')}');
    a.play().then(() => __c = 'sono', e => __c = e.name); }, 50)`);
  await espera(4000);
  const c = await js('return window.__c');
  if (c !== 'NotAllowedError') throw new Error('se esperaba NotAllowedError y dio ' + c);
  return c;
});
await prueba('control: con toque suena', async () => {
  await abrir('/redondopedia/');
  await boton(`const a = new Audio(u.replace('/audio', '/suena')); a.play().catch(() => {});`);
  await pedir('#b');
  return await suena();
});
await prueba('control: bajar 3 s y recien ahi play', async () => {
  await abrir('/redondopedia/');
  await boton(`await new Promise(r => setTimeout(r, 3000)); const r = await fetch(u); const a = new Audio(URL.createObjectURL(await r.blob())); a.play().catch(() => {});`);
  await pedir('#b'); await espera(6000);
  return await ver();
});
await prueba('ponelos en fila', async () => {
  await abrir('/juegos/ponelos-en-fila/');
  for (let i = 0; i < 6 && !(await js(`return !!document.querySelector('.carta-escuchar')`)); i++) { await pedir(i ? 'main button:not(#pila):not(.ruidos)' : '#empezar'); await espera(1500); }
  await espera(1500);
  if (!(await ver()).e.some((x) => !x.pausa)) await pedir('.carta-escuchar');
  return await suena(enMemoria);
});
await prueba('en vivo un tema con red lenta', async () => {
  await abrir('/redondopedia/en-vivo/'); await lento(3000);
  await js(`document.querySelectorAll('details').forEach(d => d.open = true)`);
  await pedir('.en-vivo-play');
  return await suena(enMemoria);
});
await prueba('en vivo la lista pasa sola', async () => {
  await abrir('/redondopedia/en-vivo/');
  await js(`document.querySelectorAll('details').forEach(d => d.open = true)`);
  await pedir('.en-vivo-escuchar');
  const uno = await suena(enMemoria);
  const src = await js('return __a[0].src');
  await espera(11500);
  const dos = await suena(enMemoria);
  if ((await js('return __a[0].src')) === src) throw new Error('no cambió de tema');
  return { uno, dos };
});
await prueba('bestiario', async () => {
  await abrir('/redondopedia/bestiario/');
  await js(`document.querySelectorAll('details').forEach(d => d.open = true)`);
  await pedir('[data-recorte]');
  return await suena(enMemoria);
});
await prueba('arma tu recital', async () => {
  await abrir('/juegos/arma-tu-recital/');
  await pedir('#empezar'); await espera(1500);
  await pedir('.recital-entrada'); await espera(2000);
  if (!(await js(`return [...document.querySelectorAll('.recital-tema-cajon')].some(b => b.offsetParent)`))) { await pedir('.recital-funda-boton'); await espera(1200); }
  await pedir('.recital-tema-cajon'); await espera(2000);
  if ((await ver()).e.some((x) => !x.pausa)) return await suena(enMemoria);
  await pedir('.recital-renglon-boton'); await espera(800);
  await pedir('[data-clave="accion-escuchar"]');
  return await suena(enMemoria);
});
await prueba('adivina el tema: entero y adelantar', async () => {
  await abrir('/juegos/adivinar-el-tema/');
  await pedir('#jugar'); await espera(3000);
  await pedir('.escuchar'); await espera(2500);
  for (let i = 0; i < 12 && !(await js(`return !!document.querySelector('.entero-tecla')`)); i++) { await pedir('main button', '^(dame|mirá cuál)'); await espera(1800); }
  await espera(1500);
  await pedir('.entero-tecla');
  const antes = await suena((x) => x.dur > 60);
  await js(`const r = document.querySelector('.entero-avance'); r.value = 600; r.dispatchEvent(new Event('input', { bubbles: true }))`);
  await espera(1500);
  const despues = await suena((x) => x.dur > 60);
  if (despues.t < despues.dur * 0.55) throw new Error('no adelantó ' + JSON.stringify({ antes, despues }));
  return { antes, despues };
});
await prueba('ultimo bondi', async () => {
  await abrir('/juegos/ultimo-bondi/');
  await pedir('#jugar'); await espera(2500);
  for (let i = 0; i < 4 && (await tocar('#cine-pasar, #cine-seguir')); i++) await espera(1500);
  return await suena();
});

console.log('\n==== RESUMEN ====');
for (const r of resultados) console.log(...r);
await wd('DELETE', s).catch(() => {});
chofer.kill();
process.exit(resultados.some((r) => r[0] === 'FALLA') ? 1 : 0);

// Reel — Jugá sin fin (`DIF-38`): el modo de «Adiviná el tema» que sigue hasta gastar cinco fichas (`D-98`).
//
//   npm run reels -- sinfin DIF-38
//
// Pedido del usuario (2026-12-21): *"hace un reel anunciando el modo infinito para los mas manijas"*. La manija es la
// polilla del templo de Momo (*"otra polilla en busca de la luz"*): dice «Un tema más y me voy» a la una de la mañana y
// sigue a las seis menos cuarto. Los temas pasan cada vez más rápido; cada error es un golpe contra el foco y una ficha
// menos, como en el juego. La pose sale de `marcas()` (`rig-polilla.ts`), la misma que la mueve en el bestiario.
import { conSerie } from './serie.mjs';
import { CSS_BASE, JS_BASE, cartel, datos, estilosDeTiteres, golpesDelCierre } from './comun.mjs';
import { FPS, REPO, grabar, juntar, trabajo } from './motor.mjs';
import { ficha } from './mueble.mjs';
import { bandaDeSonido, ruidosDeSalon } from './tubo.mjs';
import { polillaEn } from '../../src/lib/bestiario/arte-polilla.ts';
import { FOCO, MAREO, QUIETO, SUELTAS, marcas } from '../../src/lib/bestiario/rig-polilla.ts';

const DESTINO = process.argv[2];
if (!DESTINO) throw new Error('Uso: npm run reels -- sinfin <destino.mp4>');
const T = trabajo();
const temas = new Map(datos('cancionero.json').temas.map((t) => [t.slug, t.titulo]));
const titulo = (slug) => {
  if (!temas.has(slug)) throw new Error(`No está en el cancionero: ${slug}`);
  return temas.get(slug);
};

/** La corrida: tandas de temas cada vez más cortos, y al final de cada una, lo que arriesgó mal. */
const TANDAS = [
  { cada: 1.25, slugs: ['jijiji', 'la-bestia-pop', 'un-angel-para-tu-soledad'], era: 'yo-canibal', piensa: 0.35 },
  { cada: 0.62, slugs: ['el-pibe-de-los-astilleros', 'vencedores-vencidos', 'preso-en-mi-ciudad', 'superlogico', 'ya-nadie-va-a-escuchar-tu-remera', 'maldicion-va-a-ser-un-dia-hermoso'], era: 'toxi-taxi', piensa: 0.3 },
  { cada: 0.45, slugs: ['el-infierno-esta-encantador-esta-noche', 'esa-estrella-era-mi-lujo', 'todo-preso-es-politico', 'ropa-sucia', 'nueva-roma', 'queso-ruso', 'rock-para-los-dientes'], era: 'nam-fri-frufi-fali-fru', piensa: 0.3 },
  { cada: 0.36, slugs: ['fuegos-de-octubre', 'un-pacman-en-el-savoy', 'semen-up', 'fusilados-por-la-cruz-roja', 'capricho-magyar', 'espejismo', 'scaramanzia'], era: 'sheriff', piensa: 0.3 },
  { cada: 0, slugs: [], era: 'pogo', piensa: 1.15 },
];
const ARRANCA = 1.4;
const TRAS_ERROR = 0.75;

const SUENAN = [];
const ERRORES = [];
{
  let t = ARRANCA;
  for (const { cada, slugs, era, piensa } of TANDAS) {
    for (const slug of slugs) { SUENAN.push({ slug, titulo: titulo(slug), t, dura: cada }); t += cada; }
    t += piensa;
    ERRORES.push({ t, titulo: titulo(era) });
    t += TRAS_ERROR;
  }
}
const ULTIMO = ERRORES.at(-1).t;
const LLEGO = ULTIMO + 0.95;
const OTRA_VEZ = LLEGO + 2.1;
const CARTEL = OTRA_VEZ + 1.3;
const DURACION = CARTEL + 3.6;

/** Lo que dice la polilla. Cambia después de cada error. */
const DICE = [
  [0, 'Un tema más y me voy.'],
  [ERRORES[0].t + 0.45, 'El último.'],
  [ERRORES[1].t + 0.45, 'Ahora sí, el último.'],
  [ERRORES[2].t + 0.45, 'Este no cuenta.'],
  [ERRORES[3].t + 0.35, 'Queda una ficha.'],
  [LLEGO, 'Hasta el último bis.'],
  [OTRA_VEZ, 'Un tema más y me voy.'],
];

/* ------------------------------------------------------------------ la polilla */
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suave = (x) => { const k = cl(x); return k * k * (3 - 2 * k); };
const rampa = (t, a, b) => suave((t - a) / (b - a));
const [FX, FY] = FOCO.centro;

/** Cuánto giró alrededor de la luz: cada vez más rápido, como los temas. */
const giro = (t) => 0.1 + 2.1 * t + 0.075 * t * t + 0.5 * Math.sin(1.9 * t);
function ronda(t) {
  // Se demora a los costados y cruza rápido por el medio: ahí el foco le tapa la cara.
  const a = giro(t) - 0.42 * Math.sin(2 * giro(t));
  const r = 50 + 7 * Math.sin(1.3 * t) + 4 * Math.sin(3.1 * t);
  let x = FX + r * Math.cos(a) + 2.4 * Math.sin(13 * t) + 1.5 * Math.sin(23 * t + 1);
  let y = FY + 9 + 0.28 * r * Math.sin(a) + 2.4 * Math.sin(17 * t + 2) + 1.2 * Math.sin(29 * t);
  // Los golpes son de costado, uno de cada lado, para que se vean enteros: va derecho al vidrio y rebota.
  ERRORES.forEach(({ t: h }, i) => {
    const w = rampa(t, h - 0.32, h) * (1 - rampa(t, h + 0.25, h + 0.9));
    if (!w) return;
    const lado = i % 2 ? -1 : 1;
    const lejos = FOCO.contacto + 26 * rampa(t, h + 0.02, h + 0.22);
    x += (FX + lado * lejos * 0.97 - x) * w;
    y += (FY + lejos * 0.25 - y) * w;
  });
  const d = Math.hypot(x - FX, y - FY);
  return d >= FOCO.contacto ? [x, y] : [FX + ((x - FX) / d) * FOCO.contacto, FY + ((y - FY) / d) * FOCO.contacto];
}

const MOTAS = [[-24, -2], [22, 2], [-16, 14], [18, 16]];
function momento(t) {
  const m = { ...QUIETO, parpados: [0, 0], patas: [SUELTAS * 0.55, SUELTAS * 0.4], cuelga: 14 };
  const cae = rampa(t, ULTIMO + 0.1, ULTIMO + 0.8);
  const vuelve = rampa(t, OTRA_VEZ, OTRA_VEZ + 0.7);
  const mareada = cae * (1 - vuelve);
  // El último golpe la tira; cuando se prende la luz, vuelve a la ronda donde la había dejado.
  const [vx, vy] = ronda(t);
  const [ux, uy] = ronda(Math.min(t, ULTIMO));
  const suelo = [MAREO[0] - 8, MAREO[1] - 42 + 2 * Math.sin(3 * t)];
  const [bx, by] = t < OTRA_VEZ ? [ux, uy] : [vx, vy];
  m.donde = [bx + (suelo[0] - bx) * mareada, by + (suelo[1] - by) * mareada];
  m.ladeo = (1 - mareada) * 14 * Math.sin(giro(t) + 1.2) + mareada * 9 * Math.sin(2.4 * t);
  m.alas = 0.9 - 0.35 * mareada;
  m.aleteo = (1 - mareada) * (16 + 24 * Math.sin(44 * t)) - 6 * mareada;
  m.antenas = [-20 + 10 * Math.sin(7 * t), 14 + 10 * Math.sin(6 * t + 1)];
  m.mareo = mareada;
  m.giroMareo = 260 * (t - ULTIMO);
  m.respira = Math.sin(5 * t);
  // La luz: parpadea con cada golpe, se apaga con el último y se prende sola.
  let brillo = 0.85, golpe = 0, foco = 2 * Math.sin(1.7 * t);
  const polvo = MOTAS.map(() => [0, 0, 0]);
  for (const { t: h } of ERRORES) {
    const u = t - h;
    if (u < 0 || u > 1.6) continue;
    golpe = Math.max(golpe, u < 0.05 ? 1 : 1 - rampa(u, 0.05, 0.4));
    if (u < 0.5) brillo = Math.floor(u * 16) % 2 ? 0.3 : 1;
    foco += 16 * Math.exp(-u / 0.45) * Math.sin(12 * u);
    const [hx, hy] = ronda(h);
    MOTAS.forEach(([dx, dy], k) => { polvo[k] = [hx + dx + 3 * Math.sin(5 * u + k), hy + dy + (26 + 6 * k) * u, 0.9 * (1 - u / 1.6)]; });
  }
  const apagada = rampa(t, ULTIMO + 0.5, ULTIMO + 0.6) * (1 - rampa(t, OTRA_VEZ - 0.1, OTRA_VEZ));
  m.brillo = brillo * (1 - apagada);
  m.golpe = golpe;
  m.foco = foco;
  m.polvo = polvo;
  return { m, apagada };
}

const VISTA = { x: FX - 120, y: 8, ancho: 240 };
const ALTO = 300;
const cuadros = Array.from({ length: Math.round(DURACION * FPS) }, (_, i) => {
  const t = i / FPS;
  const { m, apagada } = momento(t);
  let [sx, sy] = [0, 0];
  for (const { t: h } of ERRORES) { const u = t - h; if (u > 0 && u < 0.35) { const f = (1 - u / 0.35) * 3; sx += Math.sin(u * 97) * f; sy += Math.cos(u * 83) * f; } }
  return { ...marcas(m), apagada: +apagada.toFixed(2), vista: `${(VISTA.x + sx).toFixed(1)} ${(VISTA.y + sy).toFixed(1)} ${VISTA.ancho} ${(VISTA.ancho * ALTO) / 360}` };
});

/* ------------------------------------------------------------------ la pieza */
const css = `
${estilosDeTiteres()}
#escena{position:absolute;left:0;top:0;width:360px;height:${ALTO}px;display:block;border-bottom:4px solid var(--papel)}
#noche{position:absolute;left:0;top:0;width:360px;height:${ALTO - 4}px;background:var(--fondo);opacity:0}
.cab{position:absolute;left:22px;right:22px;top:88px;display:flex;align-items:center;gap:10px}
.cab img{width:42px;rotate:-4deg}
.cab b{font-family:var(--fuente-lobo-suelto);font-weight:400;font-size:1.95rem;line-height:1;color:var(--texto)}
#dice{position:absolute;left:0;right:0;top:${ALTO - 24}px;text-align:center}
#dice p{position:absolute;left:50%;translate:-50% 0;white-space:nowrap;background:var(--papel);color:var(--fondo);padding:7px 14px 8px;border-radius:2px;font-family:var(--fuente-luzbelito);font-size:1.45rem;line-height:1;opacity:0}
#fichas{position:absolute;left:32px;top:334px;display:flex;gap:5px}
#fichas span{display:block;width:32px;height:32px;position:relative}
#fichas svg{width:32px;height:32px;display:block;position:absolute;inset:0}
#fichas span::before{content:'';position:absolute;inset:3px;border:2px dashed var(--borde);border-radius:50%}
#hora{position:absolute;left:226px;top:337px;width:87px;height:27px;image-rendering:pixelated}
#van{position:absolute;left:32px;width:284px;top:358px;text-align:center;font-family:var(--fuente-marca-firma);font-size:7rem;line-height:1;color:var(--cat-mitologia)}
#van small{font-size:2.6rem;margin-left:.2em}
#cual{position:absolute;left:32px;width:284px;top:466px;height:52px;display:grid;place-content:center;text-align:center;font-family:var(--fuente-luzbelito);font-size:1.4rem;line-height:1.05;color:var(--texto);text-wrap:balance}
#cual p{text-wrap:balance}
#cual i{margin-right:.4em;font-style:normal;font-family:var(--fuente);font-weight:700;color:var(--acento-3)}
#cual.no i{color:var(--acento-4)}
#cual.no b{font-weight:400;text-decoration:line-through 2px var(--acento-4)}
#cual b{font-weight:400}
`;

const cuerpo = `
<svg id="escena" viewBox="0 0 10 10" preserveAspectRatio="xMidYMid slice">
<image href="/bestiario/templo-lejos.webp" x="-300" y="0" width="1500" height="640" preserveAspectRatio="none"/>
<g id="polilla">${polillaEn(QUIETO)}</g></svg>
<div id="noche"></div>
<div class="cab"><img src="/marca/fr.svg" alt=""><b>ADIVINÁ EL TEMA</b></div>
<div id="dice">${DICE.map(([, x]) => `<p>${x}</p>`).join('')}</div>
<div id="fichas">${ERRORES.map(() => `<span>${ficha({ tam: 32 })}</span>`).join('')}</div>
<canvas id="hora" width="29" height="9"></canvas>
<div id="van"></div>
<div id="cual"></div>
${/* La U de Lobo suelto se dibuja como W: «Jugá» va en la letra de la banda. */ cartel({ titulo: 'Jugá<br>sin fin', fuente: 'var(--fuente-marca-firma)', color: 'var(--cat-mitologia)', canta: 'Cinco fichas.<br>¿Hasta dónde llegás?', url: 'fichinricotero.com.ar' })}`;

const js = `${JS_BASE}
const CUADROS=${JSON.stringify(cuadros)},SUENAN=${JSON.stringify(SUENAN)},ERRORES=${JSON.stringify(ERRORES)},DICE=${JSON.stringify(DICE)};
const LLEGO=${LLEGO},OTRA=${OTRA_VEZ},ULTIMO=${ULTIMO};
const piezas={};
$('#polilla').querySelectorAll('[data-parte]').forEach(el=>{(piezas[el.dataset.parte]??=[]).push(el)});
const globos=[...document.querySelectorAll('#dice p')],fichas=[...document.querySelectorAll('#fichas svg')];
/* La hora: de la una y doce a las seis menos cuarto, un salto por tema. */
function hora(t,sacados){
  const min=72+Math.round((345-72)*sacados/SUENAN.length)+(t>=OTRA?2:0),g=$('#hora').getContext('2d');
  g.clearRect(0,0,29,9);
  const s=String(Math.floor(min/60)).padStart(2,'0')+(Math.floor(t*2)%2?' ':':')+String(min%60).padStart(2,'0');
  const c=tinta('--acento-2');
  letrasPx(g,s.slice(0,2),0,1,1,c);if(s[2]===':'){g.fillStyle=c;g.fillRect(13,3,2,2);g.fillRect(13,6,2,2)}letrasPx(g,s.slice(3),17,1,1,c);
}
window.__cuadro=t=>{
  const c=CUADROS[Math.min(CUADROS.length-1,Math.round(t*${FPS}))];
  $('#escena').setAttribute('viewBox',c.vista);
  for(const [k,v] of Object.entries(c.transform))piezas[k]?.forEach(el=>el.setAttribute('transform',v));
  for(const [k,v] of Object.entries(c.opacity))piezas[k]?.forEach(el=>el.setAttribute('opacity',v));
  $('#noche').style.opacity=c.apagada*.48;
  DICE.forEach(([a],i)=>{const b=DICE[i+1]?.[0]??1e9;if(i===0&&t<b){globos[0].style.opacity=1;globos[0].style.transform='rotate(-1.5deg)'}else sellar(globos[i],t,a,i%2?1.2:-1.5,b)});
  // Un tema está sacado cuando se dice cuál era: a la mitad de lo que suena.
  const cuando=s=>s.t+s.dura*.45;
  const sacados=SUENAN.filter(s=>t>=cuando(s)).length;
  const van=$('#van'),ultimo=SUENAN[sacados-1];
  van.innerHTML=t>=LLEGO?sacados+'<small>temas</small>':sacados;
  const golpe=t>=LLEGO?LLEGO:ultimo?cuando(ultimo):-9,k=suave((t-golpe)/.16);
  van.style.transform='rotate(-1.5deg) scale('+(1.22-.22*k)+')';
  hora(t,sacados);
  // La ficha que se come el error: salta, gira y cae.
  fichas.forEach((el,i)=>{
    const u=t-ERRORES[fichas.length-1-i].t;
    if(u<0){el.style.transform='';el.style.opacity=1;return}
    el.style.transform='translate('+(-18*u)+'px,'+(-150*u+520*u*u)+'px) rotate('+(-420*u)+'deg)';
    el.style.opacity=u<.55?1:0;
  });
  const cual=$('#cual'),error=ERRORES.findLast(e=>t>=e.t&&t<e.t+${TRAS_ERROR}+(e.t===ULTIMO?.2:0));
  const s=SUENAN.findLast(x=>t>=x.t);
  let html='',no=false;
  if(error){html='<p><i>✕</i><b>'+error.titulo+'</b></p>';no=true}
  else if(s&&t<s.t+s.dura&&t>=cuando(s))html='<p><i>✔</i><b>'+s.titulo+'</b></p>';
  else if(s&&t<s.t+s.dura&&s.dura<1&&s!==SUENAN[0]){const p=SUENAN[SUENAN.indexOf(s)-1];if(p.t+p.dura>s.t-.01)html='<p><i>✔</i><b>'+p.titulo+'</b></p>'}
  if(cual.dataset.h!==html){cual.innerHTML=html;cual.dataset.h=html}
  cual.className=no?'no':'';
  cierre(t,${CARTEL});
};`;

const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=360,initial-scale=1"><style>${CSS_BASE}${css}</style></head><body>${cuerpo}<script>${js}</script></body></html>`;
const video = `${T}/video.mp4`;
await grabar({ html, local: true, duracion: DURACION, salida: video });

// El sonido: los temas de verdad, uno pegado al otro; cada error los corta en seco. El 8 bits abre y vuelve con la cuenta.
const ru = await ruidosDeSalon(T);
const golpes = [
  ...SUENAN.map((s) => [ru.blip, s.t + s.dura * 0.45, 0.28]),
  ...ERRORES.flatMap(({ t }) => [[ru.tacho, t, 0.8], [ru.no, t + 0.03, 0.75]]),
  [ru.si, LLEGO, 0.8],
  ...golpesDelCierre(CARTEL, ru),
];
const musica = SUENAN.map((s) => ({ archivo: `${REPO}/public/audio/fragmentos/${s.slug}.mp3`, desde: s.t, dura: s.dura, sale: 0.04, vol: 1 }));
const audio = `${T}/audio.m4a`;
await bandaDeSonido({ golpes, musica, duracion: DURACION, salida: audio });
await juntar(video, await conSerie({ serie: 'juegos', reel: DESTINO, responde: [...SUENAN.map((s) => s.slug)], audio, suena: [[ARRANCA, LLEGO + 0.3]], duracion: DURACION }), DESTINO);
console.log(`listo: ${DESTINO} (${DURACION.toFixed(1)} s) · ${SUENAN.length} temas · ${ERRORES.map((e) => e.t.toFixed(2)).join(' ')} · llegó ${LLEGO.toFixed(2)} · cartel ${CARTEL.toFixed(2)}`);

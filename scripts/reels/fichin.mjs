// Reel — Sin ficha (`DIF-27`, la salida de las cuentas, `DIF-04`): el sitio es un fichín (`D-41`), y el reel lo dice
// de una. El mueble serigrafiado está en modo demo: Skayboy y Poligirl corren por la pantalla y titila INSERT COIN, el
// único anglicismo del sitio (es el intruso de `voz-ricotera.md` 4.5, lo pidió el usuario, y el cierre lo tacha).
// Entra una ficha y la máquina la escupe. Después, la pantalla de elegir jugador: el cursor pasa por cuatro bestias del
// bestiario y con cada una suena su tema, desde el verso que la nombra (`public/audio/bestiario/<id>.mp3`). Elige al
// perro y *Mi perro dinamita* sigue sonando hasta el cierre.
//
// Pixel adentro, imprenta afuera: lo que se ve en el tubo es un lienzo chico agrandado sin suavizar, y cada cuadro se
// lleva a las quince tintas `--px-*` de `tokens.css` (la hoja 14). Los sprites de Skayboy y Poligirl son los del juego;
// los títeres se pixelan de sus recortes, solos (sin la escena del recinto), con la silueta cortada a pelo y un contorno
// claro, como un sprite. La ficha, la tarjeta y el mueble son impresos.
// Los jugadores y su juego salen de `Docs/DIFUSION/salida.json`; los temas, del bestiario y del cancionero.
import { existsSync, readFileSync } from 'node:fs';
import { CSS_BASE, JS_BASE, estilosDeTiteres } from './comun.mjs';
import { FFMPEG, REPO, correr, grabar, trabajo } from './motor.mjs';
import { DEVOLUCION, PANTALLA, RANURA, TARJETA, ficha, mueble } from './mueble.mjs';
import { JUEGOS } from '../../src/lib/sitio/copy.ts';
import { retrato } from '../../src/lib/bestiario/titeres.ts';
import { TINTA, titereSolo } from '../redes/salida.mjs';

const DESTINO = process.argv[2];
if (!DESTINO) throw new Error('Uso: npm run reels -- fichin <destino.mp4>');
const T = trabajo();

const salida = JSON.parse(readFileSync('Docs/DIFUSION/salida.json', 'utf-8'));
const bestias = new Map(JSON.parse(readFileSync('src/data/bestiario.json', 'utf-8')).bestias.map((b) => [b.id, b]));
const temas = new Map(JSON.parse(readFileSync('src/data/cancionero.json', 'utf-8')).temas.map((t) => [t.slug, t]));
// El recorte del bestiario arranca en el verso que nombra a la bestia; si todavía no lo tiene, va el fragmento del tema.
const audioDe = (bestia, tema) => [`bestiario/${bestia}`, `fragmentos/${tema}`].map((r) => `${REPO}/public/audio/${r}.mp3`).find(existsSync);
const JUG = salida.jugadores.lista.map((p) => {
  const juego = JUEGOS.find((j) => j.href === p.juego);
  const b = bestias.get(p.bestia);
  const r = retrato(p.bestia);
  return { ...p, nombre: b.nombre, tema: temas.get(b.tema).titulo, audio: audioDe(p.bestia, b.tema), titulo: juego.titulo, tinta: TINTA[juego.variante] ?? '--marca-rojo', caja: r.caja, svg: titereSolo(r.svg) };
});
const ELEGIDO = JUG.findIndex((j) => j.bestia === 'mi-perro-dinamita');

// El reloj. Cada jugador, dos segundos con su tema; el elegido sigue sonando hasta el final.
const FICHA_ENTRA = 4.4, CLINC = 5.3, ESCUPE = 5.6, ELEGIR = 6.7, PASO = 2.0;
const CURSOR = JUG.map((_, i) => [ELEGIR + 0.2 + i * PASO, i]);
const VUELVE = ELEGIR + 0.2 + JUG.length * PASO;
CURSOR.push([VUELVE, ELEGIDO]);
const CONFIRMA = VUELVE + 0.35, ELEGIDO_T = CONFIRMA + 0.6, CARTEL = ELEGIDO_T + 1.6;
const TACHA = CARTEL + 1.1, URL = TACHA + 0.5, DURACION = CARTEL + 4.2;

// El tubo: 134x102 pixeles de verdad, agrandados al doble (cada uno son 6 del video).
const W = PANTALLA.ancho / 2, H = PANTALLA.alto / 2;

const css = `
.mueble{position:absolute;left:0;top:0;width:360px;height:640px}
#tubo{position:absolute;left:${PANTALLA.x}px;top:${PANTALLA.y}px;width:${PANTALLA.ancho}px;height:${PANTALLA.alto}px;image-rendering:pixelated}
#tarjeta{position:absolute;left:${TARJETA.x}px;top:${TARJETA.y}px;width:${TARJETA.ancho}px;height:${TARJETA.alto}px;padding:8px 12px;display:flex;flex-direction:column;justify-content:center;gap:3px}
#tarjeta .t1{font-family:var(--fuente-rotulada);font-size:.6rem;letter-spacing:.12em;color:var(--texto-tenue)}
#tarjeta .t2{font-family:var(--fuente-rotulada);font-size:1.15rem;line-height:1.05}
#tarjeta .t3{font-family:var(--fuente-marca-firma);font-size:.95rem;rotate:-1.5deg;transform-origin:left}
#ficha{position:absolute;left:0;top:0;width:34px;height:34px;opacity:0}
#ficha svg{display:block}
#cartel{position:absolute;inset:0;background:var(--fondo);opacity:0;z-index:20;padding:190px 30px 0}
#cartel .logo{position:static;width:84px;display:block;margin-bottom:44px}
.coin{position:relative;display:inline-block}
#coin{font-family:var(--fuente-rotulada);font-size:2.35rem;line-height:1;color:var(--papel);letter-spacing:.02em;white-space:nowrap}
.coin svg{position:absolute;left:-8px;top:-6px;width:calc(100% + 16px);height:calc(100% + 12px);overflow:visible}
#tachon{fill:none;stroke:var(--marca-rojo);stroke-width:9;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1}
#url{display:block;width:max-content;margin-top:44px;font-family:var(--fuente-rotulada);font-size:1.02rem;padding:10px 14px;border:3px solid var(--acento-2);color:var(--acento-2);border-radius:3px;rotate:-2deg;opacity:0}
/* Para fotografiar a los títeres: todo lo demás se esconde y el fondo queda transparente. */
#retratos{position:absolute;left:0;top:700px;z-index:200}
#retratos div{width:160px;height:160px}
#retratos svg{width:100%;height:100%;display:block}
html.foto,html.foto body{background:transparent!important}
html.foto body::after{display:none}
html.foto body>*:not(#retratos){visibility:hidden}
${estilosDeTiteres()}
`;

const cuerpo = `
${mueble()}
<canvas id="tubo" width="${W}" height="${H}"></canvas>
<div id="tarjeta"><span class="t1" id="t1">MODO DEMO</span><span class="t2" id="t2">Fichín Ricotero</span><span class="t3" id="t3"></span></div>
<div id="ficha">${ficha({ tam: 34 })}</div>
<div id="retratos">${JUG.map((j, i) => `<div id="r${i}"><svg viewBox="${j.caja}" preserveAspectRatio="xMidYMid meet">${j.svg}</svg></div>`).join('')}</div>
<section id="cartel">
  <img class="logo" src="/marca/fr.svg" alt="">
  <div class="coin"><span id="coin">INSERT COIN</span>
    <svg viewBox="0 0 300 70" preserveAspectRatio="none"><path id="tachon" d="M4 52 C 70 40, 150 30, 296 14" pathLength="1"/></svg></div>
  <div class="url" id="url">fichinricotero.com.ar</div>
</section>`;

const js = `
const W=${W},H=${H};
const JUG=${JSON.stringify(JUG.map(({ nombre, tema, titulo, tinta, oido, apuro, paciencia }) => ({ nombre, tema, titulo, tinta, oido, apuro, paciencia })))};
const CURSOR=${JSON.stringify(CURSOR)}, ELEGIDO=${ELEGIDO};
const tubo=$('#tubo'), ctx=tubo.getContext('2d');
ctx.imageSmoothingEnabled=false;
const raiz=getComputedStyle(document.documentElement);
const tok=n=>raiz.getPropertyValue(n).trim();
// Las quince de la hoja 14: lo único que puede salir del tubo.
const NOMBRES=['--px-clave','--px-luz','--px-cielo','--px-cielo-2','--px-blanco-gulp','--px-infierno','--px-infierno-2','--px-infierno-3','--px-skay-1','--px-skay-2','--px-skay-3','--px-poli-1','--px-poli-2','--px-poli-3','--px-tesoro'];
const hex=h=>{const c=document.createElement('canvas').getContext('2d');c.fillStyle=h;const v=c.fillStyle;return [parseInt(v.slice(1,3),16),parseInt(v.slice(3,5),16),parseInt(v.slice(5,7),16)]};
const PAL=NOMBRES.map(n=>hex(tok(n)));
const C=Object.fromEntries(NOMBRES.map((n,i)=>[n.slice(5),'rgb('+PAL[i].join(',')+')']));
const cerca=(r,g,b,sinClave)=>{let m=1e9,k=0;for(let p=sinClave?1:0;p<PAL.length;p++){const a=r-PAL[p][0],c=g-PAL[p][1],e=b-PAL[p][2],d=a*a*2+c*c*4+e*e*3;if(d<m){m=d;k=p}}return PAL[k]};
function cuantizar(){
  const im=ctx.getImageData(0,0,W,H),d=im.data;
  for(let i=0;i<d.length;i+=4){const p=cerca(d[i],d[i+1],d[i+2]);d[i]=p[0];d[i+1]=p[1];d[i+2]=p[2];d[i+3]=255}
  ctx.putImageData(im,0,0);
}
// La letra del tubo: la rotulada a pocos pixeles, cortada a pelo.
const aux=document.createElement('canvas');aux.width=W;aux.height=H;const ax=aux.getContext('2d');
function texto(s,x,y,tam,color,al='center'){
  ax.clearRect(0,0,W,H);ax.font=tam+'px "Archivo Black"';ax.textAlign=al;ax.textBaseline='top';ax.fillStyle='#fff';ax.fillText(s,x,y);
  const im=ax.getImageData(0,0,W,H),d=im.data;ctx.fillStyle=color;
  for(let i=0;i<d.length;i+=4) if(d[i+3]>110){const p=i/4;ctx.fillRect(p%W,(p/W)|0,1,1)}
}
/*
 * Un títere hecho sprite: se achica promediando, la silueta se corta a pelo (sin medio tono contra el
 * fondo), se le levanta la luz para que el oscuro no se coma contra la clave, se lleva a la paleta sin
 * usar la clave adentro, y se le pone un contorno de luz de un pixel, como a los sprites de salón.
 */
function sprite(img,lado){
  const c=document.createElement('canvas');c.width=lado;c.height=lado;const x=c.getContext('2d');
  x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(img,1,1,lado-2,lado-2);
  const im=x.getImageData(0,0,lado,lado),d=im.data,lleno=new Uint8Array(lado*lado);
  for(let i=0;i<d.length;i+=4){
    if(d[i+3]<128){d[i+3]=0;continue}
    lleno[i/4]=1;
    // Solo se levanta lo oscuro: el azul del cordero sube; el rosa de la rana se queda donde está.
    const lum=.3*d[i]+.59*d[i+1]+.11*d[i+2], k=lum<100?1+(100-lum)/100*.9:1, luz=(v)=>Math.min(255,v*k+(lum<100?18:0));
    const p=cerca(luz(d[i]),luz(d[i+1]),luz(d[i+2]),true);d[i]=p[0];d[i+1]=p[1];d[i+2]=p[2];d[i+3]=255;
  }
  const L=PAL[1];
  for(let y=0;y<lado;y++)for(let x0=0;x0<lado;x0++){const k=y*lado+x0;if(lleno[k])continue;
    if((x0>0&&lleno[k-1])||(x0<lado-1&&lleno[k+1])||(y>0&&lleno[k-lado])||(y<lado-1&&lleno[k+lado])){const i=k*4;d[i]=L[0];d[i+1]=L[1];d[i+2]=L[2];d[i+3]=255}}
  x.putImageData(im,0,0);return c;
}
const SP={chico:[],grande:[]};
window.__prepararSprites=()=>{for(const img of window.__retratos){SP.chico.push(sprite(img,26));SP.grande.push(sprite(img,58))}};
const hoja={skay:new Image(),poli:new Image()};hoja.skay.src='/sprites/skayboy.v2.png';hoja.poli.src='/sprites/poligirl.v2.png';
function corre(img,x,y,t){const c=Math.floor(t*10)%4;ctx.drawImage(img,c*16,24,16,24,Math.round(x),Math.round(y),16,24)}
const caja=(x,y,w,h,col,g=1)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,g);ctx.fillRect(x,y+h-g,w,g);ctx.fillRect(x,y,g,h);ctx.fillRect(x+w-g,y,g,h)};

function demo(t){
  ctx.fillStyle=C.clave;ctx.fillRect(0,0,W,H);
  ctx.fillStyle=C.infierno;ctx.fillRect(0,86,W,16);
  ctx.fillStyle=C['infierno-2'];for(let x=(-Math.floor(t*24))%8;x<W;x+=8)ctx.fillRect(x,86,4,4),ctx.fillRect(x+4,90,4,4);
  ctx.fillStyle=C.cielo;for(let i=0;i<6;i++){const x=((i*37-t*6)%(W+20)+W+20)%(W+20)-10;ctx.fillRect(Math.round(x),8+(i*13)%20,10,3)}
  texto('FICHÍN',W/2,14,22,C.tesoro);texto('RICOTERO',W/2,40,13,C.luz);
  if(Math.floor(t*2.5)%2===0)texto('INSERT COIN',W/2,57,10,C.luz);
  const x=-20+((t*34)%(W+60));corre(hoja.skay,x,62,t);corre(hoja.poli,x-26,62,t+.05);
}
function aviso(){ctx.fillStyle=C.clave;ctx.fillRect(0,0,W,H);texto('NO HACE',W/2,28,17,C.luz);texto('FALTA',W/2,52,17,C.luz)}
// Elegir: la fila de los cuatro arriba; abajo, grande, el que tiene el cursor, con sus barras al lado.
function elegir(t){
  ctx.fillStyle=C.clave;ctx.fillRect(0,0,W,H);
  let cur=-1;for(const [t0,i] of CURSOR) if(t>=t0) cur=i;
  JUG.forEach((j,i)=>{const x=8+i*31,y=4;caja(x,y,28,28,C['skay-3']);if(SP.chico[i])ctx.drawImage(SP.chico[i],x+1,y+1)});
  if(cur<0)return cur;
  const ve=t<${CONFIRMA}||Math.floor(t*12)%2===0;
  if(ve){const x=8+cur*31;caja(x-2,2,32,32,C.tesoro,2)}
  if(SP.grande[cur])ctx.drawImage(SP.grande[cur],4,38);
  const j=JUG[cur];
  [['OÍDO',j.oido],['APURO',j.apuro],['PACIENCIA',j.paciencia]].forEach(([n,v],k)=>{const y=40+k*20;texto(n,68,y,9,C.luz,'left');for(let b=0;b<5;b++){const x=68+b*12;if(b<v){ctx.fillStyle=C.tesoro;ctx.fillRect(x,y+11,9,6)}else caja(x,y+11,9,6,C['skay-3'])}});
  return cur;
}
function elegido(){
  ctx.fillStyle=C.clave;ctx.fillRect(0,0,W,H);
  if(SP.grande[ELEGIDO])ctx.drawImage(SP.grande[ELEGIDO],W/2-29,4);
  texto('JUGADOR 1',W/2,68,11,C.tesoro);texto('LISTO',W/2,84,10,C.luz);
}
const fichaEl=$('#ficha');
const R=${JSON.stringify(RANURA)}, D=${JSON.stringify(DEVOLUCION)};
function moverFicha(t){
  if(t<${FICHA_ENTRA}||(t>=${CLINC}&&t<${ESCUPE})){fichaEl.style.opacity=0;return}
  fichaEl.style.opacity=1;
  if(t<${CLINC}){
    const k=suave((t-${FICHA_ENTRA})/(${CLINC}-${FICHA_ENTRA}));
    const x=380+(R.x+4-17-380)*k, y=560+(R.y-17-560)*k-Math.sin(k*Math.PI)*60;
    fichaEl.style.transform='translate('+x+'px,'+y+'px) rotate('+(k*300)+'deg) scaleX('+(1-.75*cl((k-.8)/.2))+')';
    return;
  }
  // La escupe: cae en la boca de la devolución y rebota dos veces.
  const u=t-${ESCUPE};
  const rebote=u<.25?0:Math.abs(Math.sin((u-.25)*9))*Math.exp(-(u-.25)*5)*10;
  fichaEl.style.transform='translate('+(D.x-17)+'px,'+(D.y-17-rebote-(u<.25?(1-u/.25)*30:0))+'px) rotate('+(-8+u*40*Math.exp(-u*2))+'deg)';
}
const t1=$('#t1'),t2=$('#t2'),t3=$('#t3');
function tarjeta(t,cur){
  let a='MODO DEMO',b='Fichín Ricotero',c='',col='var(--marca-rojo)';
  if(t>=${ESCUPE})a='';
  if(t>=${ELEGIR}&&t<${ELEGIDO_T}&&cur>=0){const j=JUG[cur];a='JUGADOR '+(cur+1)+' DE '+JUG.length;b=j.nombre;c=j.tema;col='var('+j.tinta+')'}
  else if(t>=${ELEGIDO_T}){const j=JUG[ELEGIDO];a='JUEGA';b=j.titulo;c=j.tema;col='var('+j.tinta+')'}
  t1.textContent=a;t2.textContent=b;t3.textContent=c;t2.style.color=col;t3.style.color=col;
}
window.__cuadro=t=>{
  let cur=-1;
  if(t<${CLINC}+.3) demo(t);
  else if(t<${CLINC}+.42){ctx.fillStyle=C.infierno;ctx.fillRect(0,0,W,H)}
  else if(t<${ELEGIR}) aviso();
  else if(t<${ELEGIDO_T}) cur=elegir(t);
  else elegido();
  cuantizar();
  moverFicha(t);
  tarjeta(t,cur);
  $('#cartel').style.opacity=t>=${CARTEL}?1:0;
  // El cierre: INSERT COIN titila como en el salón y una raya roja lo tacha.
  $('#coin').style.opacity=t<${TACHA}&&Math.floor((t-${CARTEL})*3)%2===1?0:1;
  $('#tachon').style.strokeDashoffset=1-suave((t-${TACHA})/.22);
  $('#tachon').style.opacity=t>=${TACHA}?1:0;
  ver($('#url'),t,${URL});
};`;

const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=360,initial-scale=1"><style>${CSS_BASE}${css}</style></head><body>${cuerpo}<script>${JS_BASE}${js}</script></body></html>`;

// Antes de grabar: se fotografía cada títere solo, con el fondo transparente, y se lo vuelve sprite.
async function antes(page) {
  await page.evaluate(() => document.fonts.load('20px "Archivo Black"'));
  await page.evaluate(() => { document.documentElement.classList.add('foto'); document.getElementById('retratos').style.top = '0px'; });
  const fotos = [];
  for (let i = 0; i < JUG.length; i++) {
    const el = await page.$(`#r${i}`);
    fotos.push(`data:image/png;base64,${await el.screenshot({ encoding: 'base64', omitBackground: true })}`);
  }
  await page.evaluate(async (fotos) => {
    document.documentElement.classList.remove('foto');
    document.getElementById('retratos').remove();
    window.__retratos = await Promise.all(fotos.map((src) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.src = src; })));
    window.__prepararSprites();
    await Promise.all([...document.images].map((im) => (im.complete ? 0 : new Promise((ok) => (im.onload = ok)))));
  }, fotos);
}

const video = `${T}/video.mp4`;
await grabar({ html, local: true, duracion: DURACION, salida: video, antes });

// El sonido: la musiquita del demo, la ficha, el rechazo, el blip del cursor y, en cada jugador, su tema.
const ond = (expr, d) => `aevalsrc='${expr}':s=44100:d=${d}`;
const cuadrada = (f) => `gt(sin(2*PI*${f}*t),0)*2-1`;
const NOTA = '220*pow(2,(eq(mod(floor(t*8),8),1)*4+eq(mod(floor(t*8),8),2)*7+eq(mod(floor(t*8),8),3)*12+eq(mod(floor(t*8),8),4)*7+eq(mod(floor(t*8),8),5)*4+eq(mod(floor(t*8),8),6)*9+eq(mod(floor(t*8),8),7)*7)/12)';
const sonidos = {
  demo: ond(`0.07*(${cuadrada(NOTA)})*(0.6+0.4*exp(-mod(t,0.125)*30))+0.06*(${cuadrada('55*pow(2,eq(mod(floor(t*2),2),1)*5/12)')})`, CLINC - 0.1),
  clinc: ond('0.5*sin(2*PI*3100*t)*exp(-t*25)+0.35*sin(2*PI*4700*t)*exp(-t*35)', 0.4),
  no: ond(`0.16*(${cuadrada('98')})*lt(t,0.18)+0.16*(${cuadrada('82')})*gte(t,0.2)`, 0.45),
  cae: ond('0.4*sin(2*PI*2600*t)*exp(-t*40)+0.3*(random(0)*2-1)*exp(-t*90)', 0.25),
  blip: ond(`0.12*(${cuadrada('880')})*exp(-t*18)`, 0.12),
  si: ond(`0.13*(${cuadrada('660')})*lt(t,0.1)+0.13*(${cuadrada('990')})*gte(t,0.1)*exp(-(t-0.1)*5)`, 0.5),
  tacho: ond('0.5*(random(0)*2-1)*exp(-t*9)*(0.6+0.4*sin(2*PI*40*t))', 0.3),
};
const ruta = {};
for (const [n, src] of Object.entries(sonidos)) {
  ruta[n] = `${T}/${n}.wav`;
  await correr(FFMPEG, ['-y', '-f', 'lavfi', '-i', src, '-af', n === 'demo' ? 'lowpass=f=3500' : 'anull', '-ac', '2', ruta[n]]);
}
// Los temas: dos segundos de cada uno con el cursor encima; el elegido, del regreso del cursor hasta el final.
const temasQueSuenan = [
  ...JUG.map((j, i) => ({ archivo: j.audio, desde: ELEGIR + 0.2 + i * PASO, dura: PASO - 0.05 })),
  { archivo: JUG[ELEGIDO].audio, desde: VUELVE, dura: DURACION - VUELVE - 0.1 },
];
const golpes = [
  [ruta.demo, 0, 1], [ruta.clinc, CLINC, 1], [ruta.no, CLINC + 0.3, 1], [ruta.cae, ESCUPE + 0.25, 0.9], [ruta.cae, ESCUPE + 0.5, 0.5],
  ...CURSOR.map(([t0]) => [ruta.blip, t0, 0.8]), [ruta.si, CONFIRMA, 1], [ruta.tacho, TACHA, 0.9],
];
const entradas = [...golpes.map(([r]) => r), ...temasQueSuenan.map((x) => x.archivo)];
const ultimo = temasQueSuenan.length - 1;
const capas = [
  ...golpes.map(([, s, vol], i) => { const ms = Math.round(s * 1000); return `[${i + 1}:a]volume=${vol},adelay=${ms}|${ms}[g${i}]`; }),
  ...temasQueSuenan.map((x, k) => {
    const i = golpes.length + k + 1;
    const ms = Math.round(x.desde * 1000);
    const sale = k === ultimo ? 1.2 : 0.12;
    return `[${i}:a]atrim=0:${x.dura.toFixed(2)},asetpts=PTS-STARTPTS,afade=t=in:d=0.06,afade=t=out:st=${(x.dura - sale).toFixed(2)}:d=${sale},volume=0.85,adelay=${ms}|${ms}[m${k}]`;
  }),
];
const etiquetas = [...golpes.map((_, i) => `[g${i}]`), ...temasQueSuenan.map((_, k) => `[m${k}]`)];
const audio = `${T}/audio.m4a`;
await correr(FFMPEG, ['-y', '-f', 'lavfi', '-i', `anullsrc=r=44100:cl=stereo:d=${DURACION}`, ...entradas.flatMap((r) => ['-i', r]),
  '-filter_complex', `${capas.join(';')};[0:a]${etiquetas.join('')}amix=inputs=${etiquetas.length + 1}:normalize=0:duration=first,alimiter=limit=0.95[out]`,
  '-map', '[out]', '-ac', '2', '-c:a', 'aac', '-b:a', '192k', audio]);
await correr(FFMPEG, ['-y', '-i', video, '-i', audio, '-vf', 'scale=out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', '18', '-c:a', 'aac', '-b:a', '192k',
  '-shortest', '-movflags', '+faststart', DESTINO]);
console.log(`listo: ${DESTINO} (${DURACION.toFixed(1)} s)`);

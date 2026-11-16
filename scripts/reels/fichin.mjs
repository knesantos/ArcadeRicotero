// Reel — Sin ficha (`DIF-27`, la salida de las cuentas, `DIF-04`): el sitio es un fichín (`D-41`), y el reel lo dice
// de una. El mueble serigrafiado está en modo demo: Skayboy y Poligirl corren por la pantalla y titila INSERT COIN, el único anglicismo del sitio: es
// el intruso de `voz-ricotera.md` 4.5, lo pidió el usuario, y el cierre lo tacha.
// Entra una ficha, la máquina la escupe, la pantalla dice que no hace falta y se pone en juego libre. Después, la
// pantalla de elegir jugador con cuatro bestias del bestiario; el cursor las recorre y elige al cordero.
//
// Pixel adentro, imprenta afuera: lo que se ve en el tubo es un lienzo chico agrandado sin suavizar, y cada cuadro se
// lleva a las quince tintas `--px-*` de `tokens.css` (la hoja 14). Los sprites son los del juego (`public/sprites/`);
// los títeres se pixelan de sus recortes reales en el momento. La ficha, la tarjeta y el mueble son impresos.
// Los jugadores, lo que dicen y su juego salen de `Docs/DIFUSION/salida.json`; los títulos, del portal.
import { readFileSync } from 'node:fs';
import { CSS_BASE, JS_BASE, estilosDeTiteres } from './comun.mjs';
import { FFMPEG, correr, grabar, trabajo } from './motor.mjs';
import { DEVOLUCION, PANTALLA, RANURA, TARJETA, ficha, mueble } from './mueble.mjs';
import { JUEGOS } from '../../src/lib/sitio/copy.ts';
import { retrato } from '../../src/lib/bestiario/titeres.ts';
import { TINTA } from '../redes/salida.mjs';

const DESTINO = process.argv[2];
if (!DESTINO) throw new Error('Uso: npm run reels -- fichin <destino.mp4>');
const T = trabajo();

const salida = JSON.parse(readFileSync('Docs/DIFUSION/salida.json', 'utf-8'));
const bestias = new Map(JSON.parse(readFileSync('src/data/bestiario.json', 'utf-8')).bestias.map((b) => [b.id, b]));
const JUG = salida.jugadores.lista.map((p) => {
  const juego = JUEGOS.find((j) => j.href === p.juego);
  return { ...p, nombre: bestias.get(p.bestia).nombre, titulo: juego.titulo, tinta: TINTA[juego.variante] ?? '--marca-rojo', retrato: retrato(p.bestia) };
});
const ELEGIDO = JUG.findIndex((j) => j.bestia === 'el-cordero-atado');

// El reloj.
const FICHA_ENTRA = 4.6, CLINC = 5.5, ESCUPE = 5.8, LIBRE = 7.3, ELEGIR = 8.6;
const CURSOR = [[9.0, 0], [9.7, 1], [10.4, 2], [11.1, 3], [11.8, ELEGIDO]];
const CONFIRMA = 12.4, ELEGIDO_T = 13.3, CARTEL = 15.0, TACHA = CARTEL + 1.1, SELLA = TACHA + 0.45, DURACION = 19.5;

// El tubo: 134x102 pixeles de verdad, agrandados al doble (cada uno son 6 del video).
const W = PANTALLA.ancho / 2, H = PANTALLA.alto / 2;

const css = `
.mueble{position:absolute;left:0;top:0;width:360px;height:640px}
#tubo{position:absolute;left:${PANTALLA.x}px;top:${PANTALLA.y}px;width:${PANTALLA.ancho}px;height:${PANTALLA.alto}px;image-rendering:pixelated}
#tarjeta{position:absolute;left:${TARJETA.x}px;top:${TARJETA.y}px;width:${TARJETA.ancho}px;height:${TARJETA.alto}px;padding:8px 12px;display:flex;flex-direction:column;justify-content:center;gap:2px}
#tarjeta .t1{font-family:var(--fuente-rotulada);font-size:.6rem;letter-spacing:.12em;color:var(--texto-tenue)}
#tarjeta .t2{font-family:var(--fuente-rotulada);font-size:1.15rem;line-height:1.05}
#tarjeta .t3{font-family:var(--fuente-marca-firma);font-size:.95rem;rotate:-1.5deg;transform-origin:left}
#ficha{position:absolute;left:0;top:0;width:34px;height:34px;opacity:0}
#ficha svg{display:block}
#cartel{position:absolute;inset:0;background:var(--fondo);opacity:0;z-index:20;padding:170px 30px 0}
#cartel .logo{position:static;width:84px;display:block;margin-bottom:40px}
.coin{position:relative;display:inline-block}
#coin{font-family:var(--fuente-rotulada);font-size:2.35rem;line-height:1;color:var(--papel);letter-spacing:.02em;white-space:nowrap}
.coin svg{position:absolute;left:-8px;top:-6px;width:calc(100% + 16px);height:calc(100% + 12px);overflow:visible}
#tachon{fill:none;stroke:var(--marca-rojo);stroke-width:9;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1}
#libre{position:static;display:inline-block;margin-top:34px;font-size:1.5rem;color:var(--acento-2);border-width:3px;padding:6px 12px}
#url{display:block;width:max-content;margin-top:40px;font-family:var(--fuente-rotulada);font-size:1.02rem;padding:10px 14px;border:3px solid var(--acento-2);color:var(--acento-2);border-radius:3px;rotate:-2deg;opacity:0}
#retratos{position:absolute;left:0;top:700px;z-index:200}
#retratos div{width:120px;height:120px;background:var(--fondo)}
#retratos svg{width:100%;height:100%;display:block}
${estilosDeTiteres()}
`;

const cuerpo = `
${mueble()}
<canvas id="tubo" width="${W}" height="${H}"></canvas>
<div id="tarjeta"><span class="t1" id="t1">MODO DEMO</span><span class="t2" id="t2">Fichín Ricotero</span><span class="t3" id="t3"></span></div>
<div id="ficha">${ficha({ tam: 34 })}</div>
<div id="retratos">${JUG.map((j, i) => `<div id="r${i}"><svg viewBox="${j.retrato.caja}" preserveAspectRatio="xMidYMid meet">${j.retrato.svg}</svg></div>`).join('')}</div>
<section id="cartel">
  <img class="logo" src="/marca/fr.svg" alt="">
  <div class="coin"><span id="coin">INSERT COIN</span>
    <svg viewBox="0 0 300 70" preserveAspectRatio="none"><path id="tachon" d="M4 52 C 70 40, 150 30, 296 14" pathLength="1"/></svg></div>
  <span class="sello" id="libre">JUEGO LIBRE</span>
  <div class="url" id="url">fichinricotero.com.ar</div>
</section>`;

const js = `
const W=${W},H=${H};
const JUG=${JSON.stringify(JUG.map(({ nombre, dice, titulo, tinta, oido, apuro, paciencia }) => ({ nombre, dice, titulo, tinta, oido, apuro, paciencia })))};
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
function cuantizar(){
  const im=ctx.getImageData(0,0,W,H),d=im.data;
  for(let i=0;i<d.length;i+=4){let m=1e9,k=0;for(let p=0;p<PAL.length;p++){const a=d[i]-PAL[p][0],b=d[i+1]-PAL[p][1],c=d[i+2]-PAL[p][2],e=a*a*2+b*b*4+c*c*3;if(e<m){m=e;k=p}}d[i]=PAL[k][0];d[i+1]=PAL[k][1];d[i+2]=PAL[k][2];d[i+3]=255}
  ctx.putImageData(im,0,0);
}
// La letra del tubo: la rotulada a pocos pixeles, cortada a pelo (nada de medio tono en el borde).
const aux=document.createElement('canvas');aux.width=W;aux.height=H;const ax=aux.getContext('2d');
function texto(s,x,y,tam,color,al='center'){
  ax.clearRect(0,0,W,H);ax.font=tam+'px "Archivo Black"';ax.textAlign=al;ax.textBaseline='top';ax.fillStyle='#fff';ax.fillText(s,x,y);
  const im=ax.getImageData(0,0,W,H),d=im.data;ctx.fillStyle=color;
  for(let i=0;i<d.length;i+=4) if(d[i+3]>110){const p=i/4;ctx.fillRect(p%W,(p/W)|0,1,1)}
}
const sprite={skay:new Image(),poli:new Image()};sprite.skay.src='/sprites/skayboy.v2.png';sprite.poli.src='/sprites/poligirl.v2.png';
function corre(img,x,y,t,fila=1){const c=Math.floor(t*10)%4;ctx.drawImage(img,c*16,fila*24,16,24,Math.round(x),Math.round(y),16,24)}
const caja=(x,y,w,h,col,g=1)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,g);ctx.fillRect(x,y+h-g,w,g);ctx.fillRect(x,y,g,h);ctx.fillRect(x+w-g,y,g,h)};
const ret=i=>window.__retratos?.[i];
// El títere se achica promediando (si no, el muestreo lo vuelve ruido) y recién después va a la paleta.
function pintar(img,x,y,w,h){ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(img,x,y,w,h);ctx.imageSmoothingEnabled=false}
const lugar=i=>({x:6+i*32,y:22});

function demo(t){
  ctx.fillStyle=C.clave;ctx.fillRect(0,0,W,H);
  // El cielo y el infierno de Skayboy y Poligirl: arriba crema, abajo el piso rojo con su ajedrez.
  ctx.fillStyle=C.infierno;ctx.fillRect(0,86,W,16);
  ctx.fillStyle=C['infierno-2'];for(let x=(-Math.floor(t*24))%8;x<W;x+=8)ctx.fillRect(x,86,4,4),ctx.fillRect(x+4,90,4,4);
  ctx.fillStyle=C.cielo;for(let i=0;i<6;i++){const x=((i*37-t*6)%(W+20)+W+20)%(W+20)-10;ctx.fillRect(Math.round(x),8+(i*13)%20,10,3)}
  texto('FICHÍN',W/2,14,22,C.tesoro);texto('RICOTERO',W/2,40,13,C.luz);
  if(Math.floor(t*2.5)%2===0)texto('INSERT COIN',W/2,57,10,C.luz);
  const x=-20+((t*34)%(W+60));corre(sprite.skay,x,62,t);corre(sprite.poli,x-26,62,t+.05);
}
function aviso(l1,l2,col){ctx.fillStyle=C.clave;ctx.fillRect(0,0,W,H);texto(l1,W/2,28,17,col);if(l2)texto(l2,W/2,52,17,col)}
function libre(t){
  ctx.fillStyle=C.clave;ctx.fillRect(0,0,W,H);
  texto('JUEGO',W/2,20,21,C.tesoro);texto('LIBRE',W/2,46,21,C.tesoro);
  if(Math.floor(t*3)%2===0)texto('CRÉDITOS 99',W/2,80,10,C.luz);
}
function elegir(t){
  ctx.fillStyle=C.clave;ctx.fillRect(0,0,W,H);
  texto('ELEGÍ JUGADOR',W/2,5,11,C.luz);
  let cur=-1;for(const [t0,i] of CURSOR) if(t>=t0) cur=i;
  JUG.forEach((j,i)=>{const {x,y}=lugar(i);caja(x,y,28,28,C['skay-3']);const r=ret(i);if(r)pintar(r,x+1,y+1,26,26)});
  const ve=t<${CONFIRMA}||Math.floor(t*12)%2===0;
  if(cur>=0&&ve){const {x,y}=lugar(cur);caja(x-2,y-2,32,32,C.tesoro,2);texto('1P',x+14,y+31,8,C.tesoro)}
  if(cur>=0){const j=JUG[cur];[['OÍDO',j.oido],['APURO',j.apuro],['PACIENCIA',j.paciencia]].forEach(([n,v],k)=>{const y=66+k*12;texto(n,8,y,9,C.luz,'left');for(let b=0;b<5;b++){if(b<v){ctx.fillStyle=C.tesoro;ctx.fillRect(86+b*9,y+1,7,7)}else caja(86+b*9,y+1,7,7,C['skay-3'])}})}
  return cur;
}
function elegido(t){
  ctx.fillStyle=C.clave;ctx.fillRect(0,0,W,H);
  const r=ret(ELEGIDO);if(r)pintar(r,W/2-30,6,60,60);
  texto('JUGADOR 1',W/2,70,10,C.tesoro);texto('LISTO',W/2,84,10,C.luz);
}
const ficha=$('#ficha');
const R=${JSON.stringify(RANURA)}, D=${JSON.stringify(DEVOLUCION)};
function moverFicha(t){
  if(t<${FICHA_ENTRA}){ficha.style.opacity=0;return}
  ficha.style.opacity=1;
  if(t<${CLINC}){
    // Entra desde el borde, gira de canto y se mete en la ranura.
    const k=suave((t-${FICHA_ENTRA})/(${CLINC}-${FICHA_ENTRA}));
    const x=380+(R.x+4-17-380)*k, y=560+(R.y-17-560)*k-Math.sin(k*Math.PI)*60;
    ficha.style.transform='translate('+x+'px,'+y+'px) rotate('+(k*300)+'deg) scaleX('+(1-.75*cl((k-.8)/.2))+')';
    return;
  }
  if(t<${ESCUPE}){ficha.style.opacity=0;return}
  // La escupe: cae en la boca de la devolución y rebota dos veces.
  const u=t-${ESCUPE};const y0=D.y-17;
  const rebote=u<.25?-(1-Math.pow(1-u/.25,2))*0:Math.abs(Math.sin((u-.25)*9))*Math.exp(-(u-.25)*5)*10;
  ficha.style.transform='translate('+(D.x-17)+'px,'+(y0-rebote-(u<.25?(1-u/.25)*30:0))+'px) rotate('+(-8+u*40*Math.exp(-u*2))+'deg)';
}
const t1=$('#t1'),t2=$('#t2'),t3=$('#t3'),tarj=$('#tarjeta');
function tarjeta(t,cur){
  let a='MODO DEMO',b='Fichín Ricotero',c='',col='var(--marca-rojo)';
  // Lo que el tubo ya dice (NO HACE FALTA, JUEGO LIBRE) la tarjeta no lo repite.
  if(t>=${ESCUPE}) a='';
  if(t>=${ELEGIR}&&t<${ELEGIDO_T}){if(cur>=0){const j=JUG[cur];a='JUGADOR '+(cur+1)+' DE '+JUG.length;b=j.nombre;c=j.dice;col='var('+j.tinta+')'}else{a='ELEGÍ JUGADOR';b='';}}
  else if(t>=${ELEGIDO_T}){const j=JUG[ELEGIDO];a='JUEGA';b=j.titulo;c=j.dice;col='var('+j.tinta+')'}
  t1.textContent=a;t2.textContent=b;t3.textContent=c;t2.style.color=col;t3.style.color=col;
}
window.__cuadro=t=>{
  let cur=-1;
  if(t<${CLINC}+.3) demo(t);
  else if(t<${CLINC}+.42){ctx.fillStyle=C.infierno;ctx.fillRect(0,0,W,H)}
  else if(t<${LIBRE}) aviso('NO HACE','FALTA',C.luz);
  else if(t<${ELEGIR}) libre(t);
  else if(t<${ELEGIDO_T}) cur=elegir(t);
  else elegido(t);
  cuantizar();
  moverFicha(t);
  tarjeta(t,cur);
  $('#cartel').style.opacity=t>=${CARTEL}?1:0;
  // El cierre: INSERT COIN titila como en el salón, una raya roja lo tacha y cae el sello.
  $('#coin').style.opacity=t<${TACHA}&&Math.floor((t-${CARTEL})*3)%2===1?0:1;
  $('#tachon').style.strokeDashoffset=1-suave((t-${TACHA})/.22);$('#tachon').style.opacity=t>=${TACHA}?1:0;
  sellar($('#libre'),t,${SELLA},-4);
  ver($('#url'),t,${SELLA}+.5);
};`;

const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=360,initial-scale=1"><style>${CSS_BASE}${css}</style></head><body>${cuerpo}<script>${JS_BASE}${js}</script></body></html>`;

// Antes de grabar: se fotografía cada títere recortado y la foto entra al tubo, donde se pixela.
async function antes(page) {
  await page.evaluate(() => document.fonts.load('20px "Archivo Black"'));
  const fotos = [];
  for (let i = 0; i < JUG.length; i++) {
    const el = await page.$(`#r${i}`);
    await page.evaluate((e) => { e.parentElement.style.top = '0px'; }, el);
    fotos.push(`data:image/png;base64,${await el.screenshot({ encoding: 'base64', omitBackground: true })}`);
  }
  await page.evaluate(async (fotos) => {
    document.getElementById('retratos').remove();
    window.__retratos = await Promise.all(fotos.map((src) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.src = src; })));
    await Promise.all([...document.images].map((im) => (im.complete ? 0 : new Promise((ok) => (im.onload = ok)))));
  }, fotos);
}

const video = `${T}/video.mp4`;
await grabar({ html, local: true, duracion: DURACION, salida: video, antes });

// El sonido del fichín, hecho con ffmpeg: la musiquita del demo, el clinc de la ficha, el rechazo, la ficha que
// cae, el arpegio del juego libre, el blip del cursor, la confirmación y el sello del cartel.
const ond = (expr, d) => `aevalsrc='${expr}':s=44100:d=${d}`;
const cuadrada = (f) => `gt(sin(2*PI*${f}*t),0)*2-1`;
const NOTA = '220*pow(2,(eq(mod(floor(t*8),8),1)*4+eq(mod(floor(t*8),8),2)*7+eq(mod(floor(t*8),8),3)*12+eq(mod(floor(t*8),8),4)*7+eq(mod(floor(t*8),8),5)*4+eq(mod(floor(t*8),8),6)*9+eq(mod(floor(t*8),8),7)*7)/12)';
const sonidos = {
  demo: ond(`0.07*(${cuadrada(NOTA)})*(0.6+0.4*exp(-mod(t,0.125)*30))+0.06*(${cuadrada('55*pow(2,eq(mod(floor(t*2),2),1)*5/12)')})`, CLINC - 0.1),
  clinc: ond('0.5*sin(2*PI*3100*t)*exp(-t*25)+0.35*sin(2*PI*4700*t)*exp(-t*35)', 0.4),
  no: ond(`0.16*(${cuadrada('98')})*lt(t,0.18)+0.16*(${cuadrada('82')})*gte(t,0.2)`, 0.45),
  cae: ond('0.4*sin(2*PI*2600*t)*exp(-t*40)+0.3*(random(0)*2-1)*exp(-t*90)', 0.25),
  libre: ond(`0.12*(${cuadrada('440*pow(2,floor(t*12)*4/12)')})*lt(t,0.42)`, 0.5),
  blip: ond(`0.12*(${cuadrada('880')})*exp(-t*18)`, 0.12),
  si: ond(`0.13*(${cuadrada('660')})*lt(t,0.1)+0.13*(${cuadrada('990')})*gte(t,0.1)*exp(-(t-0.1)*5)`, 0.5),
  tacho: ond('0.5*(random(0)*2-1)*exp(-t*9)*(0.6+0.4*sin(2*PI*40*t))', 0.3),
  sello: ond('0.8*sin(2*PI*t*(95-50*t))*exp(-t*9)+0.35*(random(0)*2-1)*exp(-t*60)', 0.5),
};
const ruta = {};
for (const [n, src] of Object.entries(sonidos)) {
  ruta[n] = `${T}/${n}.wav`;
  await correr(FFMPEG, ['-y', '-f', 'lavfi', '-i', src, '-af', n === 'demo' ? 'lowpass=f=3500' : 'anull', '-ac', '2', ruta[n]]);
}
const golpes = [
  [ruta.demo, 0, 1], [ruta.clinc, CLINC, 1], [ruta.no, CLINC + 0.3, 1], [ruta.cae, ESCUPE + 0.25, 0.9], [ruta.cae, ESCUPE + 0.5, 0.5],
  [ruta.libre, LIBRE, 1], ...CURSOR.map(([t0]) => [ruta.blip, t0, 1]), [ruta.si, CONFIRMA, 1], [ruta.libre, ELEGIDO_T, 0.8], [ruta.tacho, TACHA, 0.9], [ruta.sello, SELLA, 1],
];
const capas = golpes.map(([, s, vol], i) => { const ms = Math.round(s * 1000); return `[${i + 1}:a]volume=${vol},adelay=${ms}|${ms}[g${i}]`; });
const audio = `${T}/audio.m4a`;
await correr(FFMPEG, ['-y', '-f', 'lavfi', '-i', `anullsrc=r=44100:cl=stereo:d=${DURACION}`, ...golpes.flatMap(([r]) => ['-i', r]),
  '-filter_complex', `${capas.join(';')};[0:a]${golpes.map((_, i) => `[g${i}]`).join('')}amix=inputs=${golpes.length + 1}:normalize=0:duration=first,alimiter=limit=0.95[out]`,
  '-map', '[out]', '-c:a', 'aac', '-b:a', '192k', audio]);
await correr(FFMPEG, ['-y', '-i', video, '-i', audio, '-vf', 'scale=out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', '18', '-c:a', 'aac', '-b:a', '192k',
  '-shortest', '-movflags', '+faststart', DESTINO]);
console.log(`listo: ${DESTINO} (${DURACION} s)`);

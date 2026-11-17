// La base de los reels que pasan en el fichín (`DIF-04`): el mueble, el tubo en pixel, la tarjeta impresa, el
// cierre con INSERT COIN tachado y el sonido de salón. La usan los reels de cada jugador (`jugador.mjs`).
// `fichin.mjs`, el reel de presentación, nació antes y trae su propia copia de estas piezas.
//
// Pixel adentro, imprenta afuera (`D-41`): el tubo es un lienzo de 134x102 agrandado sin suavizar, y cada cuadro se
// lleva a las quince tintas `--px-*` de `tokens.css`. Los títeres entran como sprites: solos, con la silueta cortada
// a pelo, un contorno de luz y la luz levantada solo en lo oscuro.
import { existsSync } from 'node:fs';
import { estilosDeTiteres } from './comun.mjs';
import { FFMPEG, REPO, correr } from './motor.mjs';
import { PANTALLA, TARJETA, mueble } from './mueble.mjs';

export const W = PANTALLA.ancho / 2;
export const H = PANTALLA.alto / 2;

/** El recorte del bestiario arranca en el verso que nombra a la bestia; si todavía no lo tiene, va el fragmento del tema. */
export const audioDe = (bestia, tema) => [`bestiario/${bestia}`, `fragmentos/${tema}`].map((r) => `${REPO}/public/audio/${r}.mp3`).find(existsSync);

export const CSS_TUBO = `
.mueble{position:absolute;left:0;top:0;width:360px;height:640px}
#tubo{position:absolute;left:${PANTALLA.x}px;top:${PANTALLA.y}px;width:${PANTALLA.ancho}px;height:${PANTALLA.alto}px;image-rendering:pixelated}
#tarjeta{position:absolute;left:${TARJETA.x}px;top:${TARJETA.y}px;width:${TARJETA.ancho}px;height:${TARJETA.alto}px;padding:7px 12px;display:flex;flex-direction:column;justify-content:center;gap:3px;overflow:hidden}
#tarjeta .t1{font-family:var(--fuente-rotulada);font-size:.58rem;letter-spacing:.12em;color:var(--texto-tenue)}
#tarjeta .t2{font-family:var(--fuente-rotulada);font-size:1.1rem;line-height:1.05}
#tarjeta .t2.largo{font-family:var(--fuente);font-size:.74rem;line-height:1.25;color:var(--texto)!important}
#tarjeta .t3{font-family:var(--fuente-marca-firma);font-size:.9rem;rotate:-1.5deg;transform-origin:left}
/* Un verso tachado: cada palabra es una barra de tinta, menos la que queda a la vista. */
#tarjeta .verso{display:flex;flex-wrap:wrap;align-items:center;gap:3px 5px;font-family:var(--fuente);font-size:.68rem;line-height:1.1;margin-bottom:4px}
#tarjeta .verso i{font-style:normal;color:transparent;background:var(--texto-tenue);border-radius:2px}
#tarjeta .verso i.ve{color:var(--texto);background:none}
#cartel{position:absolute;inset:0;background:var(--fondo);opacity:0;z-index:20;padding:190px 30px 0}
#cartel .logo{position:static;width:84px;display:block;margin-bottom:44px}
.coin{position:relative;display:inline-block}
#coin{font-family:var(--fuente-rotulada);font-size:2.35rem;line-height:1;color:var(--papel);letter-spacing:.02em;white-space:nowrap}
.coin svg{position:absolute;left:-8px;top:-6px;width:calc(100% + 16px);height:calc(100% + 12px);overflow:visible}
#tachon{fill:none;stroke:var(--marca-rojo);stroke-width:9;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1}
#juego{font-family:var(--fuente-rotulada);font-size:1.7rem;line-height:1.05;margin-top:30px;opacity:0;text-wrap:balance}
#url{display:block;width:max-content;margin-top:30px;font-family:var(--fuente-rotulada);font-size:1.02rem;padding:10px 14px;border:3px solid var(--acento-2);color:var(--acento-2);border-radius:3px;rotate:-2deg;opacity:0}
/* Para fotografiar a los títeres: todo lo demás se esconde y el fondo queda transparente. */
#retratos{position:absolute;left:0;top:700px;z-index:200}
#retratos div{width:160px;height:160px}
#retratos svg{width:100%;height:100%;display:block}
html.foto,html.foto body{background:transparent!important}
html.foto body::after{display:none}
html.foto body>*:not(#retratos){visibility:hidden}
${estilosDeTiteres()}
`;

/** `retratos`: [{ caja, svg }] de los títeres que van al tubo. `juego`: el título que nombra el cierre, en `tinta`. */
export function cuerpoTubo({ retratos, juego, tinta }) {
  return `
${mueble()}
<canvas id="tubo" width="${W}" height="${H}"></canvas>
<div id="tarjeta"><span class="t1" id="t1"></span><span class="t2" id="t2"></span><span class="t3" id="t3"></span></div>
<div id="retratos">${retratos.map((r, i) => `<div id="r${i}"><svg viewBox="${r.caja}" preserveAspectRatio="xMidYMid meet">${r.svg}</svg></div>`).join('')}</div>
<section id="cartel">
  <img class="logo" src="/marca/fr.svg" alt="">
  <div class="coin"><span id="coin">INSERT COIN</span>
    <svg viewBox="0 0 300 70" preserveAspectRatio="none"><path id="tachon" d="M4 52 C 70 40, 150 30, 296 14" pathLength="1"/></svg></div>
  <div id="juego" style="color:var(${tinta})">${juego}</div>
  <div class="url" id="url">fichinricotero.com.ar</div>
</section>`;
}

/** Lo que el tubo sabe hacer: la paleta, la letra cortada a pelo, los sprites y el cierre. Va después de `JS_BASE`. */
export const JS_TUBO = `
const W=${W},H=${H};
const tubo=$('#tubo'), ctx=tubo.getContext('2d');
ctx.imageSmoothingEnabled=false;
const raizCss=getComputedStyle(document.documentElement);
const NOMBRES=['--px-clave','--px-luz','--px-cielo','--px-cielo-2','--px-blanco-gulp','--px-infierno','--px-infierno-2','--px-infierno-3','--px-skay-1','--px-skay-2','--px-skay-3','--px-poli-1','--px-poli-2','--px-poli-3','--px-tesoro'];
const hex=h=>{const c=document.createElement('canvas').getContext('2d');c.fillStyle=h;const v=c.fillStyle;return [parseInt(v.slice(1,3),16),parseInt(v.slice(3,5),16),parseInt(v.slice(5,7),16)]};
const PAL=NOMBRES.map(n=>hex(raizCss.getPropertyValue(n).trim()));
const C=Object.fromEntries(NOMBRES.map((n,i)=>[n.slice(5),'rgb('+PAL[i].join(',')+')']));
const cerca=(r,g,b,sinClave)=>{let m=1e9,k=0;for(let p=sinClave?1:0;p<PAL.length;p++){const a=r-PAL[p][0],c=g-PAL[p][1],e=b-PAL[p][2],d=a*a*2+c*c*4+e*e*3;if(d<m){m=d;k=p}}return PAL[k]};
function cuantizar(){
  const im=ctx.getImageData(0,0,W,H),d=im.data;
  for(let i=0;i<d.length;i+=4){const p=cerca(d[i],d[i+1],d[i+2]);d[i]=p[0];d[i+1]=p[1];d[i+2]=p[2];d[i+3]=255}
  ctx.putImageData(im,0,0);
}
const limpiar=()=>{ctx.fillStyle=C.clave;ctx.fillRect(0,0,W,H)};
const aux=document.createElement('canvas');aux.width=W;aux.height=H;const ax=aux.getContext('2d');
function texto(s,x,y,tam,color,al='center'){
  ax.clearRect(0,0,W,H);ax.font=tam+'px "Archivo Black"';ax.textAlign=al;ax.textBaseline='top';ax.fillStyle='#fff';ax.fillText(s,x,y);
  const im=ax.getImageData(0,0,W,H),d=im.data;ctx.fillStyle=color;
  for(let i=0;i<d.length;i+=4) if(d[i+3]>110){const p=i/4;ctx.fillRect(p%W,(p/W)|0,1,1)}
}
/* Un texto en renglones de hasta \`largo\` letras. Devuelve cuántos renglones ocupó. */
function parrafo(s,x,y,tam,color,largo,al='left'){
  const rs=[];let r='';for(const p of s.split(' ')){if((r+' '+p).trim().length>largo){rs.push(r);r=p}else r=(r+' '+p).trim()}if(r)rs.push(r);
  rs.forEach((l,i)=>texto(l,x,y+i*(tam+2),tam,color,al));return rs.length;
}
const caja=(x,y,w,h,col,g=1)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,g);ctx.fillRect(x,y+h-g,w,g);ctx.fillRect(x,y,g,h);ctx.fillRect(x+w-g,y,g,h)};
function sprite(img,lado){
  const c=document.createElement('canvas');c.width=lado;c.height=lado;const x=c.getContext('2d');
  x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(img,1,1,lado-2,lado-2);
  const im=x.getImageData(0,0,lado,lado),d=im.data,lleno=new Uint8Array(lado*lado);
  for(let i=0;i<d.length;i+=4){
    if(d[i+3]<128){d[i+3]=0;continue}
    lleno[i/4]=1;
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
/* El títere reacciona: salta cuando acierta (desde \`si\`) y se sacude cuando erra (cada tiempo de \`no\`). */
function titere(i,x,y,t,{si=1e9,no=[]}={}){
  let dx=0,dy=0;
  if(t>=si){const u=t-si;dy=-Math.abs(Math.sin(u*9))*9*Math.exp(-u*1.6)}
  for(const n of no){const u=t-n;if(u>=0&&u<.45)dx=Math.round(Math.sin(u*60)*2.5*(1-u/.45))}
  if(SP.grande[i])ctx.drawImage(SP.grande[i],Math.round(x+dx),Math.round(y+dy));
}
const t1=$('#t1'),t2=$('#t2'),t3=$('#t3');
function tarjeta(a,b,c,col,largo){
  t1.textContent=a;t3.textContent=c||'';
  if(typeof b==='string'){t2.textContent=b}else if(t2.dataset.k!==b.k){t2.innerHTML=b.html;t2.dataset.k=b.k}
  if(typeof b==='string')t2.dataset.k='';
  t2.className='t2'+(largo?' largo':'');t2.style.color=col;t3.style.color=col;
}
/* El cierre: INSERT COIN titila, una raya roja lo tacha, y abajo el juego y la dirección. */
function cierre(t,t0){
  $('#cartel').style.opacity=t>=t0?1:0;
  const tacha=t0+1;
  $('#coin').style.opacity=t<tacha&&Math.floor((t-t0)*3)%2===1?0:1;
  $('#tachon').style.strokeDashoffset=1-suave((t-tacha)/.22);
  $('#tachon').style.opacity=t>=tacha?1:0;
  ver($('#juego'),t,tacha+.45);ver($('#url'),t,tacha+.9);
}
`;

/** Antes de grabar: se fotografía cada títere solo, con el fondo transparente, y se lo vuelve sprite. */
export const antesDeGrabar = (cuantos) => async (page) => {
  await page.evaluate(() => document.fonts.load('20px "Archivo Black"'));
  await page.evaluate(() => { document.documentElement.classList.add('foto'); document.getElementById('retratos').style.top = '0px'; });
  const fotos = [];
  for (let i = 0; i < cuantos; i++) {
    const el = await page.$(`#r${i}`);
    fotos.push(`data:image/png;base64,${await el.screenshot({ encoding: 'base64', omitBackground: true })}`);
  }
  await page.evaluate(async (fotos) => {
    document.documentElement.classList.remove('foto');
    document.getElementById('retratos').remove();
    window.__retratos = await Promise.all(fotos.map((src) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.src = src; })));
    window.__prepararSprites();
  }, fotos);
};

/** Los ruidos de salón, hechos con ffmpeg. Devuelve la ruta de cada uno. */
export async function ruidosDeSalon(dir) {
  const ond = (expr, d) => `aevalsrc='${expr}':s=44100:d=${d}`;
  const cuadrada = (f) => `gt(sin(2*PI*${f}*t),0)*2-1`;
  const sonidos = {
    blip: ond(`0.12*(${cuadrada('880')})*exp(-t*18)`, 0.12),
    no: ond(`0.16*(${cuadrada('98')})*lt(t,0.18)+0.16*(${cuadrada('82')})*gte(t,0.2)`, 0.45),
    si: ond(`0.13*(${cuadrada('660')})*lt(t,0.1)+0.13*(${cuadrada('990')})*gte(t,0.1)*exp(-(t-0.1)*5)`, 0.5),
    listo: ond(`0.12*(${cuadrada('440*pow(2,floor(t*12)*4/12)')})*lt(t,0.42)`, 0.5),
    tacho: ond('0.5*(random(0)*2-1)*exp(-t*9)*(0.6+0.4*sin(2*PI*40*t))', 0.3),
  };
  const ruta = {};
  for (const [n, src] of Object.entries(sonidos)) {
    ruta[n] = `${dir}/${n}.wav`;
    await correr(FFMPEG, ['-y', '-f', 'lavfi', '-i', src, '-ac', '2', ruta[n]]);
  }
  return ruta;
}

/**
 * La banda de sonido: `golpes` son [ruta, segundo, volumen]; `musica` son { archivo, desde, dura, corte?, sale? },
 * donde `corte` es desde qué segundo del archivo se toma.
 */
export async function bandaDeSonido({ golpes, musica, duracion, salida }) {
  const entradas = [...golpes.map(([r]) => r), ...musica.map((m) => m.archivo)];
  const capas = [
    ...golpes.map(([, s, vol], i) => { const ms = Math.round(s * 1000); return `[${i + 1}:a]volume=${vol ?? 1},adelay=${ms}|${ms}[g${i}]`; }),
    ...musica.map((m, k) => {
      const i = golpes.length + k + 1;
      const ms = Math.round(m.desde * 1000);
      const sale = Math.min(m.sale ?? 0.05, m.dura / 2);
      const c = m.corte ?? 0;
      return `[${i}:a]atrim=${c}:${(c + m.dura).toFixed(2)},asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st=${(m.dura - sale).toFixed(2)}:d=${sale},volume=${m.vol ?? 0.85},adelay=${ms}|${ms}[m${k}]`;
    }),
  ];
  const etiquetas = [...golpes.map((_, i) => `[g${i}]`), ...musica.map((_, k) => `[m${k}]`)];
  await correr(FFMPEG, ['-y', '-f', 'lavfi', '-i', `anullsrc=r=44100:cl=stereo:d=${duracion}`, ...entradas.flatMap((r) => ['-i', r]),
    '-filter_complex', `${capas.join(';')};[0:a]${etiquetas.join('')}amix=inputs=${etiquetas.length + 1}:normalize=0:duration=first,alimiter=limit=0.95[out]`,
    '-map', '[out]', '-ac', '2', '-c:a', 'aac', '-b:a', '192k', salida]);
}

export async function juntarConSonido(video, audio, destino) {
  await correr(FFMPEG, ['-y', '-i', video, '-i', audio, '-vf', 'scale=out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', '18', '-c:a', 'aac', '-b:a', '192k',
    '-shortest', '-movflags', '+faststart', destino]);
}

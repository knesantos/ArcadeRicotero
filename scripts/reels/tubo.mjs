// La base de los reels que pasan en el fichín (`DIF-04`): el mueble de tubo alto, la pantalla en pixel con la
// consigna arriba y la partida abajo, el cierre con INSERT COIN cruzado en pixel y el sonido de salón. La usan los reels de cada jugador (`jugador.mjs`).
// `fichin.mjs`, el reel de presentación, nació antes y trae su propia copia de estas piezas.
//
// Todo el juego pasa en la pantalla (pedido del usuario, 2026-11-26: con la consigna impresa abajo y la partida arriba
// no se entendía qué pasaba). Pixel adentro, imprenta afuera (`D-41`): el tubo es un lienzo de 134x162 agrandado sin
// suavizar; las 58 filas de arriba son la consigna y las 102 de abajo la partida, y cada cuadro se
// lleva a las quince tintas `--px-*` de `tokens.css`. Los títeres entran como sprites: solos, con la silueta cortada
// a pelo, un contorno de luz y la luz levantada solo en lo oscuro.
import { existsSync } from 'node:fs';
import { estilosDeTiteres } from './comun.mjs';
import { FFMPEG, REPO, correr, juntar } from './motor.mjs';
import { PANTALLA_ALTA as PANTALLA, mueble } from './mueble.mjs';

export const W = PANTALLA.ancho / 2;
/** Alto de la pantalla entera, y de la partida: la partida dibuja en 0..H y se corre `GY` filas hacia abajo. */
export const HT = PANTALLA.alto / 2;
export const H = 102;
export const GY = HT - H;

/** El mueble va corrido hacia abajo: el nombre de la marquesina queda a la vista, debajo de la cámara del teléfono. */
export const BAJA = 32;

/** El recorte del bestiario arranca en el verso que nombra a la bestia; si todavía no lo tiene, va el fragmento del tema. */
export const audioDe = (bestia, tema) => [`bestiario/${bestia}`, `fragmentos/${tema}`].map((r) => `${REPO}/public/audio/${r}.mp3`).find(existsSync);

export const CSS_TUBO = `
.mueble{position:absolute;left:0;top:${BAJA}px;width:360px;height:640px}
#tubo{position:absolute;left:${PANTALLA.x}px;top:${PANTALLA.y + BAJA}px;width:${PANTALLA.ancho}px;height:${PANTALLA.alto}px;image-rendering:pixelated}
.mueble #palanca,.mueble #boton1,.mueble #boton2{transform-box:view-box}
/* Para fotografiar a los títeres: todo lo demás se esconde y el fondo queda transparente. */
#retratos{position:absolute;left:0;top:700px;z-index:200}
#retratos div{width:160px;height:160px}
#retratos svg{width:100%;height:100%;display:block}
html.foto,html.foto body{background:transparent!important}
html.foto body::after{display:none}
html.foto body>*:not(#retratos){visibility:hidden}
${estilosDeTiteres()}
`;

/** `retratos`: [{ caja, svg }] de los títeres que van al tubo. El cierre lo escribe el tubo; acá va el calco. */
export function cuerpoTubo({ retratos }) {
  return `
${mueble({ alta: true })}
<canvas id="tubo" width="${W}" height="${HT}"></canvas>
<div id="retratos">${retratos.map((r, i) => `<div id="r${i}"><svg viewBox="${r.caja}" preserveAspectRatio="xMidYMid meet">${r.svg}</svg></div>`).join('')}</div>
`;
}

/** Lo que el tubo sabe hacer: la paleta, la letra cortada a pelo, los sprites y el cierre. Va después de `JS_BASE`. */
export const JS_TUBO = `
const W=${W},H=${H},HT=${HT},GY=${GY};
const tubo=$('#tubo'), ctx=tubo.getContext('2d');
ctx.imageSmoothingEnabled=false;
const raizCss=getComputedStyle(document.documentElement);
const NOMBRES=['--px-clave','--px-luz','--px-cielo','--px-cielo-2','--px-blanco-gulp','--px-infierno','--px-infierno-2','--px-infierno-3','--px-skay-1','--px-skay-2','--px-skay-3','--px-poli-1','--px-poli-2','--px-poli-3','--px-tesoro'];
const hex=h=>{const c=document.createElement('canvas').getContext('2d');c.fillStyle=h;const v=c.fillStyle;return [parseInt(v.slice(1,3),16),parseInt(v.slice(3,5),16),parseInt(v.slice(5,7),16)]};
const PAL=NOMBRES.map(n=>hex(raizCss.getPropertyValue(n).trim()));
const C=Object.fromEntries(NOMBRES.map((n,i)=>[n.slice(5),'rgb('+PAL[i].join(',')+')']));
const cerca=(r,g,b,sinClave)=>{let m=1e9,k=0;for(let p=sinClave?1:0;p<PAL.length;p++){const a=r-PAL[p][0],c=g-PAL[p][1],e=b-PAL[p][2],d=a*a*2+c*c*4+e*e*3;if(d<m){m=d;k=p}}return PAL[k]};
function cuantizar(){
  const im=ctx.getImageData(0,0,W,HT),d=im.data;
  for(let i=0;i<d.length;i+=4){const p=cerca(d[i],d[i+1],d[i+2]);d[i]=p[0];d[i+1]=p[1];d[i+2]=p[2];d[i+3]=255}
  ctx.putImageData(im,0,0);
}
const limpiar=()=>{ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=C.clave;ctx.fillRect(0,0,W,HT);ctx.restore()};
const aux=document.createElement('canvas');aux.width=W;aux.height=HT;const ax=aux.getContext('2d');
/*
 * Todo lo que se lee en el tubo va en las letras de pixel de 5x7 (\`letrasPx\`, en comun.mjs): una fuente común
 * achicada a pixel se empastaba. \`tam\` es el tamaño de antes: de 30 para arriba va a pixel cuádruple (el número
 * grande), de 12 a 29 en negrita y lo demás en la letra simple. \`f\` quedó por compatibilidad y no se usa.
 */
const LEER='';
const escalaDe=tam=>tam>=30?{e:4,n:false}:tam>=12?{e:1,n:true}:{e:1,n:false};
const medir=(s,tam)=>{const {e,n}=escalaDe(tam);return anchoPx(s,e,n)};
function texto(s,x,y,tam,color,al='center',f){
  const {e,n}=escalaDe(tam),an=anchoPx(s,e,n),x0=al==='center'?x-an/2:al==='right'?x-an:x;
  letrasPx(ctx,s,Math.round(x0),y+2,e,color,n);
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
const SP={chico:[],grande:[],enorme:[]};
window.__prepararSprites=()=>{for(const img of window.__retratos){SP.chico.push(sprite(img,26));SP.grande.push(sprite(img,58));SP.enorme.push(sprite(img,78))}};
/* El títere reacciona: salta cuando acierta (desde \`si\`) y se sacude cuando erra (cada tiempo de \`no\`). */
function titere(i,x,y,t,{si=1e9,no=[],enorme=false,alto=9}={}){
  let dx=0,dy=0;
  if(t>=si){const u=t-si;dy=-Math.abs(Math.sin(u*9))*alto*Math.exp(-u*1.6)}
  for(const n of no){const u=t-n;if(u>=0&&u<.45)dx=Math.round(Math.sin(u*60)*2.5*(1-u/.45))}
  const sp=(enorme?SP.enorme:SP.grande)[i];if(sp)ctx.drawImage(sp,Math.round(x+dx),Math.round(y+dy));
}
/* Renglones medidos: corta por ancho real de la letra, no por cantidad de letras. */
function renglones(s,tam,ancho,f){
  const rs=[];let r='';
  for(const p of s.split(' ')){const prueba=(r+' '+p).trim();if(r&&medir(prueba,tam)>ancho){rs.push(r);r=p}else r=prueba}
  if(r)rs.push(r);return rs;
}
/*
 * La consigna, en las filas de arriba del tubo: un rótulo chico, lo que hay que leer y, si hace falta, una tercera
 * línea. \`b\` es un texto corto (va grande), { texto } (un enunciado, va en renglones) o { versos } (tachados, con
 * una palabra a la vista). La partida queda abajo de una raya.
 */
let CONSIGNA=null;
/* El paso entre renglones de la consigna: 12 si entran arriba de la raya, y si no, se aprietan hasta 9. */
const paso_=(n,y)=>Math.max(9,Math.min(12,Math.floor((GY-5-y)/Math.max(1,n))));
const tarjeta=(a,b,c,col)=>{CONSIGNA={a,b,c,tenue:typeof col==='string'&&col.includes('tenue')}};
function consigna(){
  if(!CONSIGNA)return;const {a,b,c,tenue}=CONSIGNA, X=5, ANCHO=W-10;
  ctx.save();ctx.setTransform(1,0,0,1,0,0);
  for(let x=2;x<W-2;x+=3){ctx.fillStyle=C['skay-3'];ctx.fillRect(x,GY-3,2,1)}
  // El rótulo va en renglones: un nombre de juego largo se cortaba contra el borde del tubo.
  const ra=a?renglones(a,10,ANCHO):[];ra.forEach((l,i)=>texto(l,X,2+i*10,10,C['skay-3'],'left',LEER));
  let y=a?6+ra.length*10:4;
  if(typeof b==='string'){const rs=renglones(b,12,ANCHO);rs.forEach((l,i)=>texto(l,X,y+i*14,12,tenue?C['skay-3']:C.tesoro,'left'));y+=rs.length*14}
  else if(b.texto){const rs=renglones(b.texto,10,ANCHO),paso=paso_(rs.length,y);rs.forEach((l,i)=>texto(l,X,y+i*paso,10,C.luz,'left'));y+=rs.length*paso}
  else if(b.versos){
    // Primero se acomodan las palabras en filas y después se elige el paso: si no entran a 12, se aprietan.
    const esp=4,filas=[];
    for(const [ps,ve] of b.versos){let x=X,f=[];filas.push(f);
      ps.forEach((w,i)=>{const an=medir(w,10);if(x+an>X+ANCHO&&f.length){x=X;f=[];filas.push(f)}f.push([w,x,an,i===ve||ve<0,ve<0]);x+=an+esp})}
    const paso=paso_(filas.length,y);
    filas.forEach((f,k)=>{const yy=y+k*paso;for(const [w,x,an,ver,oro] of f){
      if(ver)texto(w,x,yy,10,oro?C.tesoro:C.luz,'left');else{ctx.fillStyle=C['skay-2'];ctx.fillRect(x,yy+3,an,5)}}});
    y+=filas.length*paso;
  }
  if(c){const rs=renglones(c,10,ANCHO,LEER);rs.forEach((l,i)=>texto(l,X,Math.min(y+1+i*12,GY-14),10,C.tesoro,'left',LEER))}
  ctx.restore();
}
/*
 * El cierre, adentro del fichín, así el último cuadro empalma con el primero cuando el reel da la vuelta: INSERT COIN
 * titila en el tubo en letras de pixel y una barra roja lo cruza de a saltos, como en DIF-32 (los molinetes abiertos: acá
 * no se paga); el jugador queda
 * parado con el nombre de su juego y abajo la cuenta de Instagram y la dirección, todo en la pantalla, arriba de donde tapa el texto del posteo.
 */
function cierreTubo(t,t0,juego){
  if(t<t0)return false;
  limpiar();
  // En dos renglones, INSERT arriba y COIN abajo, como en la placa de un fichín: en uno solo no entra a pixel doble.
  for(const [pal,y] of [['INSERT',4],['COIN',21]])insertCoin(ctx,t-t0,Math.round((W-anchoPx(pal,2))/2),y,2,C.luz,C['skay-3'],C.infierno,pal);
  const fin=t0+CRUZA+PASOS_BARRA*PASO_BARRA;
  // Salta apenas: más alto, pisaba COIN.
  titere(0,W/2-29,40,t,{si:fin+.05,alto:2});
  if(t>=fin+.3){const rs=renglones(juego.toUpperCase(),12,W-12);rs.forEach((l,i)=>texto(l,W/2,99+i*14,12,C.tesoro))}
  if(t>=fin+.6)texto('fichinricotero.com.ar',W/2,HT-15,10,C.luz,'center',LEER);
  if(t>=fin+.9){
    // La cuenta de Instagram, con la camarita en pixel: cuadrado de esquinas comidas, lente y punto.
    const an=medir('@fichinricotero',10),x0=Math.round((W-an-13)/2),y0=HT-29;
    ctx.fillStyle=C.luz;
    ctx.fillRect(x0+2,y0,5,1);ctx.fillRect(x0+2,y0+8,5,1);ctx.fillRect(x0,y0+2,1,5);ctx.fillRect(x0+8,y0+2,1,5);
    ctx.fillRect(x0+1,y0+1,1,1);ctx.fillRect(x0+7,y0+1,1,1);ctx.fillRect(x0+1,y0+7,1,1);ctx.fillRect(x0+7,y0+7,1,1);
    ctx.fillRect(x0+3,y0+3,3,1);ctx.fillRect(x0+3,y0+5,3,1);ctx.fillRect(x0+3,y0+4,1,1);ctx.fillRect(x0+5,y0+4,1,1);
    ctx.fillRect(x0+6,y0+2,1,1);
    texto('@fichinricotero',x0+13,y0-1,10,C.luz,'left',LEER);
  }
  return true;
}
/* El tubo reacciona a la partida: se enmarca en oro cuando acierta y en rojo, temblando, cuando erra. */
function temblor(t,no){for(const n of no){const u=t-n;if(u>=0&&u<.35)return Math.round(Math.sin(u*70)*2*(1-u/.35))}return 0}
function marco(t,si,no){
  let col=null;
  if(t>=si&&t<si+.6&&Math.floor((t-si)*10)%2===0)col=C.tesoro;
  for(const n of no)if(t>=n&&t<n+.45&&Math.floor((t-n)*12)%2===0)col=C.infierno;
  if(col)caja(0,0,W,HT,col,2);
}
/* El mueble también juega: la palanca se inclina y el botón 1 se hunde cuando el jugador hace algo. */
function mandos(t,palanca,boton){
  let ang=0;for(const [t0,dir] of palanca)if(t>=t0&&t<t0+.22)ang=dir*18;
  const pa=$('#palanca'),b1=$('#boton1'),bx=+b1.dataset.x,by=+b1.dataset.y;
  pa.setAttribute('transform','rotate('+ang+' '+pa.dataset.x+' '+pa.dataset.y+')');
  const hundido=boton.some(b=>t>=b&&t<b+.18);
  b1.setAttribute('transform',hundido?'translate('+bx+' '+by+') scale(.82) translate('+(-bx)+' '+(-by)+')':'');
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
    '-filter_complex', `${capas.join(';')};[0:a]${etiquetas.join('')}amix=inputs=${etiquetas.length + 1}:normalize=0:duration=first,alimiter=limit=0.9:level=disabled,loudnorm=I=-14:TP=-2:LRA=11,aresample=44100[out]`,
    '-map', '[out]', '-ac', '2', '-c:a', 'aac', '-b:a', '192k', salida]);
}

export async function juntarConSonido(video, audio, destino) {
  await juntar(video, audio, destino);
}

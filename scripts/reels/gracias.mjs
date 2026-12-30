// Reel — Gracias por jugar (`DIF-32`): el número sube y cuanto más crece menos importa. Es el pogo más grande del mundo.
//
//   npm run reels -- gracias DIF-32
//
// Pedido del usuario (2026-12-17): *"explotó Fichín Ricotero, entre ayer y hoy tuvimos 20 mil visitantes. Armá un video
// que diga gracias por jugar"*, *"con la drácula con tacones"*. Segunda vuelta, el mismo día: *"que no importe el número,
// que cuanto más crezca menos importe y sea más ricotero, como que no importa si somos pocos o muchos, es el pogo más
// grande del mundo"*.
//
// Así que el contador sube y se achica y se apaga a medida que crece, mientras abajo se va juntando la gente del
// bestiario. Cuando llega, una raya de bloques rojos lo tacha: pocos o muchos, da lo mismo. Entra *Jijiji*, el drácula abre la capa
// en el medio y salta todo el mundo. Cierra en la pantallita del fichín: una barra roja de pixeles cruza INSERT COIN y
// queda tachado, porque acá no se paga.
//
// El número va escrito acá y no sale de ningún dato del repo: lo contó el usuario mirando las visitas.
import { CAMARITA, CSS_BASE, JS_BASE, SEGURO, estilosDeTiteres } from './comun.mjs';
import { REPO, grabar, trabajo } from './motor.mjs';
import { conSerie } from './serie.mjs';
import { bandaDeSonido, juntarConSonido, ruidosDeSalon } from './tubo.mjs';
import { retrato } from '../../src/lib/bestiario/titeres.ts';
import { titereSolo } from '../redes/salida.mjs';

const [DESTINO] = process.argv.slice(2);
if (!DESTINO) throw new Error('Uso: npm run reels -- gracias DIF-XX');
const T = trabajo();
const CUANTOS = 20000;
const TEMA = `${REPO}/public/audio/fragmentos/jijiji.mp3`;

const SUBE = 0.3;
const LLEGA = 3.3;
const TACHA = 3.45;
/** La raya del número: cuántos bloques y cada cuánto se prende uno. */
const BLOQUES = 10;
const PASO_RAYA = 0.035;
const DA_IGUAL = 3.85;
const SUENA = 4.35;
/** El cierre: cuándo empieza a cruzar la barra (desde CIERRE) y en cuántos saltos. */
const CRUZA = 0.75;
const PASOS_BARRA = 8;
const PASO_BARRA = 0.06;
const POGO = 5.0;
const GRACIAS = 8.6;
const CIERRE = 11.0;
const DURACION = CIERRE + 3.6;

/**
 * Adelante, tres del bestiario: [bestia, x del centro, piso, alto]. El drácula, en el medio, está desde el principio.
 * Son los que ya andan recortados en los reels del fichín; los retratos de otras escenas traen pedazos de su fondo.
 */
const GENTE = [
  ['la-dracula-con-tacones', 180, 590, 250],
  ['barbazul', 56, 588, 190],
  ['mi-perro-dinamita', 306, 590, 118],
];
const quienes = GENTE.map(([id, x, piso, alto], i) => {
  const r = retrato(id);
  if (!r) throw new Error(`sin retrato: ${id}`);
  const [, , w, h] = r.caja.split(' ').map(Number);
  const ancho = (alto * w) / h;
  const llega = i === 0 ? -1 : SUBE + 0.4 + i * 0.5;
  return { id, x, piso, alto, ancho, fila: 0, llega, fase: (i * 0.37) % 1, r };
});
const ORDEN = quienes.slice(1).concat(quienes[0]);

/**
 * Atrás, la gente: la multitud del naufragio (`nau-multitud`, `nau-multitud-brazos`, de `arte-nau.ts`), en filas que se
 * suman mientras sube el número, de atrás hacia adelante. Cuando entra el tema, levantan los brazos.
 * Cada fila: [arriba, ancho, izquierda, espejada]. Las dos imágenes comparten el origen de su caja (−262, …): los brazos
 * arrancan 38 unidades más arriba que los cuerpos.
 */
const FILAS = [
  [356, 300, -30, false], [364, 300, 150, true], [384, 330, 60, false], [404, 360, -90, true],
  [410, 340, 170, false], [432, 400, 0, true], [456, 430, -110, false], [462, 400, 110, true],
];
const filas = FILAS.map(([arriba, ancho, izq, espejo], i) => ({
  arriba, ancho, izq, espejo, s: ancho / 394,
  llega: SUBE + ((LLEGA - SUBE - 0.3) * i) / (FILAS.length - 1),
  fase: (i * 0.29 + 0.13) % 1,
}));

const css = `
.cab{position:absolute;left:24px;right:24px;top:86px;display:flex;align-items:center;gap:12px;z-index:5}
.cab img{width:46px;rotate:-4deg}
.cab b{font-family:var(--fuente-titular);font-weight:400;font-size:1.7rem;line-height:1;color:var(--marca-rojo)}
#numero{position:absolute;left:0;right:0;top:142px;text-align:center}
#numero .chico{font-family:var(--fuente-luzbelito);font-size:1.7rem;letter-spacing:.04em;color:var(--texto-tenue)}
.cuenta{position:relative;display:inline-block;transform-origin:center top}
#cuenta{font-family:var(--fuente-marca-firma);font-size:5.4rem;line-height:1.05;color:var(--texto)}
/* La raya del número, en el idioma del cierre: bloques de pixel que se prenden de a uno, sin trazo a mano. */
#raya{position:absolute;left:-16px;right:-16px;top:calc(50% + 4px);height:20px;display:flex;gap:5px}
#raya i{flex:1;background:var(--marca-rojo);opacity:0}
#daigual{position:absolute;left:24px;right:24px;top:240px;text-align:center;font-family:var(--fuente-luzbelito);font-size:1.9rem;line-height:1.1;color:var(--texto);opacity:0}
#pogo,#gracias{position:absolute;left:22px;right:22px;top:140px;font-family:var(--fuente-marca-firma);font-weight:400;line-height:.95}
#pogo{line-height:1.2}
#pogo span,#gracias span{display:block;opacity:0;transform-origin:left center}
#pogo span{font-size:2.75rem;color:var(--texto);white-space:nowrap}
#pogo span:nth-child(2){font-size:2.75rem;color:var(--marca-rojo)}
#gracias span{font-size:3.7rem;color:var(--marca-rojo)}
#gracias span:nth-child(2){font-size:3.2rem;color:var(--texto);margin-left:46px}
#piso{position:absolute;left:0;right:0;top:590px;height:3px;background:var(--borde)}
.b{position:absolute;overflow:visible;opacity:0}
.fila{position:absolute;opacity:0}
.fila img{position:absolute;left:0;width:100%}
.cab,#numero,#daigual,#pogo,#gracias{z-index:10}
#fin{position:absolute;inset:0;background:var(--fondo);opacity:0;z-index:20;padding:${SEGURO.arriba + 6}px ${360 - SEGURO.derecha}px 0 30px}
#fin img{width:62px;display:block;margin-bottom:14px;rotate:-4deg}
/* La pantallita del fichín: un lienzo de 100x25 pixeles agrandado de a tres, sin suavizar. */
#pantalla{display:block;width:300px;height:75px;image-rendering:pixelated;border:4px solid var(--papel);border-radius:3px;rotate:-1deg;background:var(--fondo)}
#nombre{font-family:var(--fuente-titular);font-size:2.7rem;line-height:1;color:var(--marca-rojo);margin-top:18px;opacity:0}
#sigue{font-family:var(--fuente-luzbelito);font-size:1.45rem;line-height:1.1;color:var(--texto);margin-top:10px;opacity:0}
#url{display:inline-block;margin-top:16px;font-family:var(--fuente-rotulada);font-size:1.2rem;padding:8px 12px;border:3px solid var(--acento-2);color:var(--acento-2);border-radius:3px;rotate:-2deg;opacity:0}
#ig{display:flex;align-items:center;gap:10px;margin-top:14px;font-family:var(--fuente-rotulada);font-size:1.25rem;color:var(--texto);opacity:0}
#ig svg{width:30px;height:30px;flex:none;fill:none;stroke:currentColor;stroke-width:2.6}
${estilosDeTiteres()}
`;

const titere = (q) => `<svg class="b" id="b-${q.id}" viewBox="${q.r.caja}" preserveAspectRatio="xMidYMax meet" style="left:${(q.x - q.ancho / 2).toFixed(1)}px;top:${(q.piso - q.alto).toFixed(1)}px;width:${q.ancho.toFixed(1)}px;height:${q.alto}px"><g>${titereSolo(q.r.svg)}</g></svg>`;

const cuerpo = `
<div class="cab"><img src="/marca/fr.svg" alt=""><b>FICHÍN RICOTERO</b></div>
<div id="numero">
  <div class="chico">EN DOS DÍAS</div>
  <div class="cuenta"><span id="cuenta">0</span><div id="raya">${'<i></i>'.repeat(BLOQUES)}</div></div>
</div>
<div id="daigual">Pocos o muchos,<br>da lo mismo.</div>
<div id="pogo"><span>ES EL POGO</span><span>MÁS GRANDE</span><span>DEL MUNDO</span></div>
<div id="gracias"><span>GRACIAS</span><span>POR</span><span>JUGAR</span></div>
<div id="piso"></div>
${filas.map((f, i) => `<div class="fila" id="f${i}" style="top:${f.arriba - 40}px;left:${f.izq}px;width:${f.ancho}px;height:${(134 * f.s).toFixed(1)}px"><img class="brazos" src="/bestiario/nau-multitud-brazos.webp" alt="" style="top:0;height:${(134 * f.s).toFixed(1)}px"><img src="/bestiario/nau-multitud.webp" alt="" style="top:${(38 * f.s).toFixed(1)}px;height:${(98 * f.s).toFixed(1)}px"></div>`).join('\n')}
${ORDEN.map(titere).join('\n')}
<section id="fin">
  <img src="/marca/fr.svg" alt="">
  <canvas id="pantalla" width="100" height="25"></canvas>
  <div id="nombre">FICHÍN RICOTERO</div>
  <div id="sigue">El molinete sigue abierto.</div>
  <div id="url">fichinricotero.com.ar</div>
  <div id="ig">${CAMARITA}<span>@fichinricotero</span></div>
</section>`;

const js = `
const CUANTOS=${CUANTOS},SUBE=${SUBE},LLEGA=${LLEGA},TACHA=${TACHA},DA_IGUAL=${DA_IGUAL},SUENA=${SUENA},POGO=${POGO},GRACIAS=${GRACIAS},CIERRE=${CIERRE};
const GENTE=${JSON.stringify(quienes.map(({ id, llega, fase }) => ({ id, llega, fase })))};
const FILAS=${JSON.stringify(filas.map(({ llega, fase, espejo }) => ({ llega, fase, espejo })))};
const dra=document.getElementById('b-la-dracula-con-tacones');
const pieza=n=>[...dra.querySelectorAll('image')].find(i=>i.getAttribute('href').includes('dracula-'+n));
const P={};['mandibula','boca','forro-1','forro-2'].forEach(n=>P[n]=pieza(n));
const miles=n=>String(n).replace(/\\B(?=(\\d{3})+(?!\\d))/g,'.');
/* El salto del pogo: un golpe por pulso de Jijiji, cada uno con su fase; antes del tema, apenas se mecen. */
const PULSO=.47;
/* CRUZA, PASOS_BARRA, PASO_BARRA y tinta vienen de JS_BASE (comun.mjs), el mismo cierre que usan los reels de juegos. */
/* Texto en pixel: letras de 5x7 dibujadas a mano, como las de una placa de fichín. Solo las que hacen falta. */
const lienzo=document.getElementById('pantalla'),px=lienzo.getContext('2d');
const LETRAS={
  I:['#####','..#..','..#..','..#..','..#..','..#..','#####'],N:['#...#','##..#','#.#.#','#..##','#...#','#...#','#...#'],
  S:['.####','#....','#....','.###.','....#','....#','####.'],E:['#####','#....','#....','####.','#....','#....','#####'],
  R:['####.','#...#','#...#','####.','#.#..','#..#.','#...#'],T:['#####','..#..','..#..','..#..','..#..','..#..','..#..'],
  C:['.###.','#...#','#....','#....','#....','#...#','.###.'],O:['.###.','#...#','#...#','#...#','#...#','#...#','.###.'],
  J:['..###','...#.','...#.','...#.','#..#.','#..#.','.##..'],U:['#...#','#...#','#...#','#...#','#...#','#...#','.###.'],
  G:['.###.','#...#','#....','#.###','#...#','#...#','.###.'],A:['.###.','#...#','#...#','#####','#...#','#...#','#...#'],
  F:['#####','#....','#....','####.','#....','#....','#....'],H:['#...#','#...#','#...#','#####','#...#','#...#','#...#'],
};
const anchoDe=s=>s.length*6-1;
function pixel(s,y,color){
  px.fillStyle=color;let x=Math.round((100-anchoDe(s))/2);
  for(const ch of s){
    const g=LETRAS[ch.normalize('NFD')[0]];
    if(g)g.forEach((fila,r)=>{for(let c=0;c<5;c++)if(fila[c]==='#')px.fillRect(x+c,y+r,1,1)});
    if(ch!==ch.normalize('NFD')[0]){px.fillRect(x+3,y-3,1,1);px.fillRect(x+2,y-2,1,1)}
    x+=6;
  }
}
function pantalla(u){
  px.clearRect(0,0,100,25);
  if(u<0)return;
  const cruzando=u>=CRUZA, k=Math.min(PASOS_BARRA,Math.floor((u-CRUZA)/PASO_BARRA)+1);
  // Antes de cruzarlo titila como en el salón; cruzado, queda quieto y apagado.
  if(cruzando||Math.floor(u*4)%2===0)pixel('INSERT COIN',9,cruzando?tinta('--texto-tenue'):tinta('--papel'));
  // La raya: un pixel de alto por el medio de las letras, de a saltos, para que se siga leyendo lo que tacha.
  if(cruzando){const x0=Math.round((100-anchoDe('INSERT COIN'))/2)-3,an=anchoDe('INSERT COIN')+6;px.fillStyle=tinta('--marca-rojo');px.fillRect(x0,12,Math.round(an*k/PASOS_BARRA),1)}
}
window.__cuadro=t=>{
  FILAS.forEach((f,i)=>{
    const el=document.getElementById('f'+i);
    if(t<f.llega){el.style.opacity=0;return}
    const entra=suave((t-f.llega)/.25);
    el.style.opacity=entra;
    const y=-(t<SUENA?3:14)*Math.abs(Math.sin(Math.PI*((t/PULSO)+f.fase)))+(1-entra)*24;
    el.style.transform=(f.espejo?'scaleX(-1) ':'')+'translateY('+y.toFixed(1)+'px)';
    el.querySelector('.brazos').style.opacity=t<SUENA?0:1;
  });
  GENTE.forEach(g=>{
    const el=document.getElementById('b-'+g.id);
    if(t<g.llega){el.style.opacity=0;return}
    const entra=suave((t-g.llega)/.25);
    el.style.opacity=entra;
    const fuerza=t<SUENA?.12:1;
    const alto=30*fuerza;
    const y=-alto*Math.abs(Math.sin(Math.PI*((t/PULSO)+g.fase)))+(1-entra)*-40;
    const giro=Math.sin(t*2.3+g.fase*9)*(t<SUENA?2:6);
    el.style.transform='translateY('+y.toFixed(1)+'px) rotate('+giro.toFixed(1)+'deg)';
  });
  // La capa: cerrada hasta que entra el tema; ahí se abre de un golpe y adentro es el rojo.
  const a=t<SUENA?.06:.06+.94*suave((t-SUENA)/.28);
  const ala=t>=SUENA?Math.sin((t-SUENA)*5.2)*.035:0;
  P['forro-1'].setAttribute('transform','translate(-60 0) scale('+(a+ala)+' 1) translate(60 0)');
  P['forro-2'].setAttribute('transform','translate(60 0) scale('+(a-ala)+' 1) translate(-60 0)');
  const boca=t>=SUENA?Math.max(0,Math.sin((t-SUENA)*13))*9:0;
  P['mandibula'].setAttribute('transform','translate(0 '+boca+')');
  P['boca'].setAttribute('transform','translate(0 '+(boca*.6-459)+') scale(1 '+(1+boca/14)+') translate(0 459)');
  // El número: cuanto más crece, más chico y más apagado. Cuando llega, se tacha.
  const k=suave(cl((t-SUBE)/(LLEGA-SUBE)));
  $('#cuenta').textContent=miles(Math.round(CUANTOS*k));
  document.querySelector('.cuenta').style.transform='scale('+(1-.5*k)+')';$('#cuenta').style.opacity=1-.55*k;
  const prendidos=t<TACHA?0:Math.floor((t-TACHA)/${PASO_RAYA})+1;
  document.querySelectorAll('#raya i').forEach((b,i)=>b.style.opacity=i<prendidos?1:0);
  $('#numero').style.opacity=t<POGO-.12?1:0;
  ver($('#daigual'),t,DA_IGUAL,POGO-.12);
  // ES EL POGO / MÁS GRANDE / DEL MUNDO, y después GRACIAS / POR / JUGAR: de a una línea, como sellos.
  [...document.querySelectorAll('#pogo span')].forEach((s,i)=>sellar(s,t,POGO+i*.35,i===1?2:-2,GRACIAS-.1));
  [...document.querySelectorAll('#gracias span')].forEach((s,i)=>sellar(s,t,GRACIAS+i*.32,i===1?2:-3));
  // El cierre, en la pantallita del fichín: INSERT COIN titila y una raya roja de pixeles lo cruza de a saltos.
  // Después el sitio y la dirección.
  $('#fin').style.opacity=t>=CIERRE?1:0;
  pantalla(t-CIERRE);
  const fin=CIERRE+CRUZA+PASOS_BARRA*PASO_BARRA;
  ver($('#nombre'),t,fin+.5);ver($('#sigue'),t,fin+.85);ver($('#url'),t,fin+1.2);ver($('#ig'),t,fin+1.55);
};`;

const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=360,initial-scale=1"><style>${CSS_BASE}${css}</style></head><body>${cuerpo}<script>${JS_BASE}${js}</script></body></html>`;
const video = `${T}/video.mp4`;
await grabar({ html, local: true, duracion: DURACION, salida: video });
if (process.env.FOTOS) process.exit(0);

// El sonido: Jijiji en 8 bits y blips que se frenan mientras sube el número; la raya roja golpea, y entra Jijiji, que
// sigue hasta el final y se apaga con el cierre.
const ru = await ruidosDeSalon(T);
const golpes = [];
for (let t = SUBE; t < LLEGA - 0.1; t += 0.11 + 0.2 * ((t - SUBE) / (LLEGA - SUBE)) ** 2) golpes.push([ru.blip, t, 0.35]);
for (let i = 0; i < BLOQUES; i++) golpes.push([ru.blip, TACHA + i * PASO_RAYA, 0.45]);
golpes.push([ru.no, TACHA + BLOQUES * PASO_RAYA, 0.7]);
for (let i = 0; i < PASOS_BARRA; i++) golpes.push([ru.blip, CIERRE + CRUZA + i * PASO_BARRA, 0.5]);
golpes.push([ru.si, CIERRE + CRUZA + PASOS_BARRA * PASO_BARRA + 0.05, 0.7]);
const audio = `${T}/audio.m4a`;
await bandaDeSonido({
  golpes,
  musica: [
    { archivo: TEMA, desde: SUENA, dura: Math.min(10, DURACION - SUENA), sale: 1.4, vol: 0.9 },
  ],
  duracion: DURACION,
  salida: audio,
});
await juntarConSonido(video, await conSerie({ serie: 'gracias', audio, suena: [[SUENA, DURACION]], duracion: DURACION }), DESTINO);
console.log(`listo: ${DESTINO} (${DURACION.toFixed(1)} s)`);

// Reel — El brindis (`DIF-43`): Barbazul cuenta los diez segundos que le quedan al año, y cada segundo prende un puesto
// de los diez mejores de todos (`D-104`), del diez al uno.
//
//   npm run reels -- brindis DIF-43
//
// Pedido del usuario (2026-12-31): *"arma un reel de feliz año nuevo con barbaazul y presentacion del top y el detalle de
// los numeros, que juegue con eso para una cuenta regresiva para fin de año"*.
//
// El chiste es el reloj al milisegundo (`D-103`): 2026 y 2027 se escriben 2,026 s y 2,027 s, y entre uno y otro hay un
// milisegundo, el mismo que después decide quién queda primero. Los números salen de `partirDuracion` y los textos de la
// tabla, de `RECORDS`. La cuenta dura diez segundos de verdad. Las iniciales son de ejemplo: no son de nadie.
import { SEGURO, cartel, estilosDeTiteres, golpesDelCierre, pagina } from './comun.mjs';
import { FFMPEG, REPO, correr, grabar, trabajo } from './motor.mjs';
import { conSerie } from './serie.mjs';
import { bandaDeSonido, juntarConSonido, ruidosDeSalon } from './tubo.mjs';
import { LETRA } from '../../src/lib/bondi/figuras.ts';
import { retrato } from '../../src/lib/bestiario/titeres.ts';
import { RECORDS } from '../../src/lib/tema/copy.ts';
import { partirDuracion } from '../../src/lib/tema/reloj.ts';

const DESTINO = process.argv[2];
if (!DESTINO) throw new Error('Uso: npm run reels -- brindis DIF-XX');
const T = trabajo();

/* ------------------------------------------------------------------ los tiempos */
const CUENTA = 2.4, CERO = CUENTA + 10, DUELO = CERO + 3.3, LETRAS = DUELO + 0.45, GANA = LETRAS + 1.0;
const CARTEL = DUELO + 3.9, DURACION = CARTEL + 3.7;

/* ------------------------------------------------------------------ la tabla, en la letra de 3 x 5 del juego */
const EXTRA = { Ñ: [7, 0, 6, 5, 5], ',': [0, 0, 0, 2, 4], ' ': [0, 0, 0, 0, 0], _: [0, 0, 0, 0, 7] };
function pixel(texto, px, clase = '') {
  let d = '';
  const letras = [...texto.toUpperCase()];
  letras.forEach((l, i) => (EXTRA[l] ?? LETRA[l] ?? LETRA['-']).forEach((fila, y) => {
    for (let x = 0; x < 3; x++) if (fila & (4 >> x)) d += `M${i * 4 + x} ${y}h1v1h-1z`;
  }));
  const n = letras.length * 4 - 1;
  return `<svg class="${clase}" viewBox="0 0 ${n} 5" width="${(px * n).toFixed(2)}" height="${(px * 5).toFixed(2)}" shape-rendering="crispEdges"><path fill="currentColor" d="${d}"/></svg>`;
}
const cifra = (ms) => { const p = partirDuracion(ms); return p.grande + p.chico; };
const SEGUNDO = 9412, PRIMERO = SEGUNDO - 1;
/** Del dos al diez, ordenados por el reloj. El uno lo ocupa el que mira. */
const TABLA = [['LOB', SEGUNDO], ['MOS', 9870], ['LIM', 10336], ['PIE', 11027], ['COR', 11468], ['BUS', 12234], ['MOM', 13170], ['TOX', 14905], ['ANG', 15702]];
if (TABLA.some(([, ms], i) => i && ms <= TABLA[i - 1][1])) throw new Error('La tabla no está ordenada');
/** Diez pixeles de video por cuadradito: entero, así la letra no se deforma. */
const PX = 10 / 3, PXG = 14 / 3;
const puesto = (n) => pixel(String(n).padStart(2, '0'), PX);

/* ------------------------------------------------------------------ Barbazul */
// La cabeza gira entera, con la barba y los ojos, encima de la levita y los brazos (como en `reto.mjs`).
const barba = retrato('barbazul').svg;
const CABEZA = /<image href="\/bestiario\/barbazul-(?:cabeza|barba)\.webp"[^>]*\/>|<circle[^>]*bt-barbazul-pupila[^>]*\/>/g;
const barbazul = `${barba.replace(CABEZA, '')}<g id="cabezon">${(barba.match(CABEZA) ?? []).join('')}</g>`;

const ANCHO = SEGURO.derecha - 44;
const css = `
${estilosDeTiteres()}
#escena{position:absolute;left:0;top:0;width:360px;height:640px;overflow:hidden}
#escena svg{display:block}
#fuegos{position:absolute;left:0;top:0;width:360px;height:640px;image-rendering:pixelated}
#telon{position:absolute;left:0;right:0;top:252px;bottom:0;background:var(--fondo);border-top:4px solid var(--cat-mitologia)}
#reloj{position:absolute;left:26px;width:308px;top:184px;background:var(--papel);color:var(--fondo);border:4px solid var(--papel-borde);border-radius:3px;padding:7px 10px 9px;text-align:center;z-index:5}
#reloj small{display:block;font-family:var(--fuente-rotulada);font-size:.78rem;letter-spacing:.12em;text-transform:uppercase;color:var(--papel-tenue)}
#cifra{font-family:var(--fuente-rotulada);font-variant-numeric:tabular-nums;font-size:3.5rem;line-height:1;white-space:nowrap}
#cifra i{font-style:normal;font-size:.5em}
.grita{position:absolute;left:44px;width:${ANCHO}px;font-family:var(--fuente-luzbelito);line-height:1.02;text-align:center;color:var(--texto);opacity:0;z-index:4}
#tabla{position:absolute;left:44px;width:${ANCHO}px;top:286px;opacity:0;z-index:4}
#tabla h2{font-family:var(--fuente-rotulada);font-weight:400;font-size:.8rem;letter-spacing:.06em;text-transform:uppercase;text-align:center;margin-bottom:6px;color:var(--cat-mitologia)}
.renglon{display:grid;grid-template-columns:44px 74px 1fr;align-items:center;height:20.6px;padding:0 10px;color:var(--texto)}
.renglon svg{display:block}
.renglon .t{justify-self:end}
.renglon.falta .i,.renglon.falta .t{visibility:hidden}
.renglon.falta{color:var(--texto-tenue)}
.renglon.ahora{background:var(--cat-mitologia);color:var(--fondo)}
#duelo{position:absolute;left:36px;width:280px;top:300px;opacity:0;z-index:4}
#duelo .fila{display:flex;justify-content:space-between;align-items:center;height:50px;padding:0 10px;border:3px solid var(--texto-tenue);border-radius:3px;color:var(--texto)}
#duelo .fila+.fila{margin-top:8px}
#duelo .fila.uno{background:var(--cat-mitologia);border-color:var(--cat-mitologia);color:var(--fondo)}
#duelo .letra{display:inline-block;margin-right:5px}
#duelo .letra svg{display:block}
#puesto{position:static;display:block;width:max-content;margin:0 auto;color:var(--acento-2);font-size:1.02rem}
#sello{position:absolute;left:36px;width:280px;top:478px;z-index:4}
`;

const letra = (l, i) => `<span class="letra" id="v${i}">${pixel(l, PXG)}</span>`;
const cuerpo = `
<div id="escena"><svg viewBox="0 0 360 640" width="360" height="640"><image href="/bestiario/prision-lejos.webp" x="-170" y="-30" width="700" height="320" preserveAspectRatio="none"/></svg></div>
<canvas id="fuegos" width="90" height="160"></canvas>
<div class="capa"><svg viewBox="0 0 360 640" width="360" height="640"><g id="barbazul">${barbazul}</g></svg></div>
<div id="telon"></div>
<div id="reloj"><small id="rotulo"></small><div id="cifra"></div></div>
<p class="grita" id="g1" style="top:324px;font-size:3rem">Al año<br>le quedan<br>diez.</p>
<div id="tabla"><h2>${RECORDS.tituloTodos}</h2>
<div class="renglon falta" id="r1">${puesto(1)}<span class="i">${pixel('___', PX)}</span><span class="t"></span></div>
${TABLA.map(([ini, ms], i) => `<div class="renglon falta" id="r${i + 2}">${puesto(i + 2)}<span class="i">${pixel(ini, PX)}</span><span class="t">${pixel(cifra(ms), PX)}</span></div>`).join('')}</div>
<p class="grita" id="g2" style="top:318px;font-size:3.7rem">Feliz<br>año<br>nuevo.</p>
<div id="duelo"><div class="fila uno">${pixel('01', PXG)}<span style="display:flex">${['V', 'O', 'S'].map(letra).join('')}</span>${pixel(cifra(PRIMERO), PXG)}</div>
<div class="fila">${pixel('02', PXG)}${pixel('LOB', PXG)}${pixel(cifra(SEGUNDO), PXG)}</div></div>
<p class="grita" id="g3" style="top:418px;font-size:1.5rem">Por un milisegundo.</p>
<div id="sello"><div class="sello" id="puesto">${RECORDS.puestoTodos(1)}</div></div>
${cartel({ titulo: 'Adiviná el tema', fuente: 'var(--fuente-lobo-suelto)', color: 'var(--cat-mitologia)', canta: 'Arrancá el año en el uno.', url: 'fichinricotero.com.ar' })}`;

const js = `
const CUENTA=${CUENTA},CERO=${CERO},DUELO=${DUELO},LETRAS=${LETRAS},GANA=${GANA},CARTEL=${CARTEL};
const rampa=(t,a,b)=>{const k=cl((t-a)/(b-a));return k*k*(3-2*k)};
const bar=$('#barbazul'),cab=$('#cabezon'),ojos=[...cab.querySelectorAll('circle')].map(c=>[c,+c.getAttribute('cx'),+c.getAttribute('cy')]);
/* Sostiene el reloj: cabecea en cada segundo, tiembla en los últimos tres y salta cuando cambia el año. */
function elBarbazul(t){
  const u=t-CERO,contando=t>=CUENTA&&t<CERO,s=(t-CUENTA)%1;
  const nervio=contando?rampa(t,CERO-3.2,CERO-.4):0,golpe=contando?Math.exp(-s*7)*9:0;
  const salto=u>0&&t<DUELO?-Math.abs(Math.sin(u*6.2))*26*Math.exp(-u*.55):0;
  const gana=t-GANA,brinco=gana>0?-Math.abs(Math.sin(gana*8))*12*Math.exp(-gana*1.5):0;
  bar.setAttribute('transform','translate('+(180+Math.sin(t*61)*1.6*nervio).toFixed(2)+' '+(442+salto+brinco+Math.sin(t*1.9)*1.2).toFixed(2)+') scale(.58)');
  const giro=Math.sin(t*1.6)*2.4*(1-nervio)+(u>0&&t<DUELO?Math.sin(u*9)*9*Math.exp(-u*.5):0)+(t>=DUELO&&t<GANA?-7:0);
  cab.setAttribute('transform','translate(0 '+golpe.toFixed(1)+') rotate('+giro.toFixed(2)+' 0 -430)');
  const baja=contando||t>=DUELO&&t<GANA+.8?2:0,lado=t<CUENTA?Math.sin(t*3)*4:0;
  const guino=[.9,4.1,7.6].some(p=>t>p&&t<p+.12);
  ojos.forEach(([c,x,y])=>{c.setAttribute('cx',x+lado);c.setAttribute('cy',y+baja);c.setAttribute('opacity',guino?0:1)});
}
const pintar=ms=>{const s=Math.floor(ms/1000);return s+','+String(Math.floor(ms%1000)).padStart(3,'0')+'<i> s</i>'};
function elReloj(t){
  let r,ms;
  if(t<CUENTA){r='El año que se va';ms=2026}
  else if(t<CERO){r='Le quedan';ms=Math.max(0,Math.round((CERO-t)*1000))}
  else if(t<DUELO){r='El año que llega';ms=2027}
  else {r='La diferencia';ms=1}
  $('#rotulo').textContent=r;$('#cifra').innerHTML=pintar(ms);
  // Cada segundo le pega un golpe al display, más fuerte cuanto menos falta.
  const s=(t-CUENTA)%1,fuerza=t>=CUENTA&&t<CERO?.03+.07*rampa(t,CERO-4,CERO-1):0;
  const cambio=[CERO,DUELO].map(g=>t>=g?1-suave((t-g)/.2):0);
  $('#reloj').style.transform='rotate(-1.2deg) scale('+(1+fuerza*Math.exp(-s*8)+.28*cambio[0]+.1*cambio[1]).toFixed(3)+')';
}
function laTabla(t){
  const el=$('#tabla');el.style.opacity=t>=CUENTA&&t<CERO?1:0;
  for(let n=1;n<=10;n++){
    const en=CUENTA+10-n,r=$('#r'+n),u=t-en;
    r.className='renglon'+(u<0?' falta':u<1?' ahora':'');
    r.style.transform=u>=0?'scale('+(1.14-.14*suave(u/.18)).toFixed(3)+')':'';
  }
  // El uno queda sin nombre: tres rayas que titilan.
  $('#r1 .i').style.opacity=((t-CUENTA)%.25)<.15?1:0;
}
/* Los fuegos: cuadraditos de fichín, siempre los mismos. Cada uno: [segundo, x, y, tinta]. */
const lz=$('#fuegos').getContext('2d'),TINTAS=['--acento-2','--cat-mitologia','--marca-rojo','--papel','--cat-mitologia-apoyo'].map(tinta);
const FUEGOS=[[0,16,30,0],[.12,74,26,2],[.5,30,14,1],[.75,66,44,4],[1.1,12,48,3],[1.3,78,12,0],[1.7,22,24,2],[2,70,32,1],[2.4,14,36,0],[2.6,76,42,3]];
function losFuegos(t){
  lz.clearRect(0,0,90,160);
  if(t<CERO||t>=DUELO)return;
  for(const [d,x,y,c] of FUEGOS){
    const u=t-CERO-d;if(u<0||u>1.1)continue;
    for(let k=0;k<28;k++){
      const a=k/14*Math.PI*2+(k>13?.22:0),v=(k>13?12:23)*(1-Math.exp(-u*3.4));
      // Se apagan de a uno, no se desvanecen: tinta plana.
      if(u>.55+((k*37)%50)/100)continue;
      lz.fillStyle=TINTAS[k>13?(c+1)%5:c];const w=u<.3?2:1;
      lz.fillRect(Math.round(x+Math.cos(a)*v),Math.round(y+Math.sin(a)*v+u*u*9),w,w);
    }
  }
}
window.__cuadro=t=>{
  elBarbazul(t);elReloj(t);laTabla(t);losFuegos(t);
  sellar($('#g1'),t,.25,-2,CUENTA);sellar($('#g2'),t,CERO+.05,-3,DUELO);
  $('#duelo').style.opacity=t>=DUELO?1:0;
  for(let i=0;i<3;i++){const u=t-LETRAS-i*.22,e=$('#v'+i);e.style.opacity=u>=0?1:0;e.style.transform='translateY('+(u<.05?-12:u<.1?-5:0)+'px)'}
  sellar($('#g3'),t,GANA,-2);sellar($('#puesto'),t,GANA+.55,-3);
  cierre(t,CARTEL);
};`;

const video = `${T}/video.mp4`;
await grabar({ html: pagina(css, cuerpo, js), local: true, duracion: DURACION, salida: process.env.FOTOS ? (process.env.SALIDA_FOTOS ?? video) : video });

/* ------------------------------------------------------------------ el sonido */
// El 8 bits corre por debajo de la cuenta, con un tic por segundo que sube de tono; en el último segundo se calla todo, y
// cuando cambia el año entra el tema de Barbazul.
const ru = await ruidosDeSalon(T);
const hacer = async (nombre, expr, d) => { await correr(FFMPEG, ['-y', '-f', 'lavfi', '-i', `aevalsrc='${expr}':s=44100:d=${d}`, '-ac', '2', `${T}/${nombre}.wav`]); return `${T}/${nombre}.wav`; };
const tics = [];
for (let i = 0; i < 10; i++) tics.push(await hacer(`tic${i}`, `(0.2*(gt(sin(2*PI*${Math.round(392 * 2 ** (i / 12))}*t),0)*2-1)+0.25*(random(0)*2-1)*exp(-t*60))*exp(-t*${i > 6 ? 8 : 16})`, 0.4));
const pum = await hacer('pum', '0.7*(random(0)*2-1)*exp(-t*7)+0.7*sin(2*PI*(75-30*t)*t)*exp(-t*5)', 1);
const audio = `${T}/audio.m4a`;
await bandaDeSonido({
  golpes: [
    [ru.listo, 0.25, 0.7], ...tics.map((r, i) => [r, CUENTA + i, i > 6 ? 1 : 0.8]),
    [pum, CERO, 1], [pum, CERO + 0.5, 0.35], [pum, CERO + 1.1, 0.35], [pum, CERO + 1.7, 0.3], [pum, CERO + 2.4, 0.3],
    [ru.blip, DUELO, 0.6], ...[0, 1, 2].map((i) => [ru.blip, LETRAS + i * 0.22, 0.8]), [ru.si, GANA, 0.8], [ru.blip, GANA + 0.55, 0.8],
    ...golpesDelCierre(CARTEL, ru),
  ],
  musica: [{ archivo: `${REPO}/public/audio/fragmentos/barbazul-versus-el-amor-letal.mp3`, desde: CERO + 0.05, dura: Math.min(9.9, DURACION - CERO - 0.1), sale: 1.2, vol: 1 }],
  duracion: DURACION, salida: audio,
});
await juntarConSonido(video, await conSerie({
  serie: 'juegos', reel: DESTINO, responde: ['barbazul-versus-el-amor-letal'], audio,
  suena: [[CERO - 1, DURACION]], duracion: DURACION,
}), DESTINO);
console.log(`listo: ${DESTINO} (${DURACION.toFixed(1)} s)`);

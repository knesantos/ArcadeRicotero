// Reel — El reto (`DIF-34`): el drácula con tacones reta a Barbazul a «Adiviná el tema», en la prisión de Barbazul.
//
//   npm run reels -- reto DIF-34
//
// Pedido del usuario (2026-12-18): *"grabá el reel de presentación de los retos con un reel de el drácula con tacones
// desafiando a barbazul"*. Cuenta la mecánica de `D-97` tal como es: el reto trae la vuelta entera del otro (los mismos
// cuatro temas, en el mismo orden, y su marca), «Largá» dispara 3, 2, 1, Ya, y si empatan en puntos decide el reloj. El
// que juega es Barbazul: la columna del drácula ya viene llena de antes, como en el link de verdad.
//
// Lo que se lee va en la zona segura (`SEGURO`, en comun.mjs) y centrado; la escena sigue arriba y abajo.
// Los carteles («te reta», «Largá», «Devolvele el reto», el veredicto) son los del juego: `RETO`, en `src/lib/tema/copy.ts`.
import { conSerie } from './serie.mjs';
import { CSS_BASE, JS_BASE, SEGURO, cartel, datos, estilosDeTiteres, golpesDelCierre } from './comun.mjs';
import { FFMPEG, REPO, correr, grabar, trabajo } from './motor.mjs';
import { bandaDeSonido, juntarConSonido, ruidosDeSalon } from './tubo.mjs';
import { retrato } from '../../src/lib/bestiario/titeres.ts';
import { puntos } from '../../src/lib/tema/escalera.ts';

const [DESTINO] = process.argv.slice(2);
if (!DESTINO) throw new Error('Uso: npm run reels -- reto DIF-XX');
const T = trabajo();
const titulo = (slug) => datos('cancionero.json').temas.find((t) => t.slug === slug).titulo;
const frag = (slug) => `${REPO}/public/audio/fragmentos/${slug}.mp3`;

/**
 * La vuelta: cuatro temas que suenan desde el arranque, y lo que tardó cada uno, en décimas. Los dos los sacan con medio
 * segundo (el paso 2 de la escalera), así que empatan en puntos y decide el reloj. Barbazul gana el suyo y pierde el del drácula.
 */
const VUELTA = [
  ['jijiji', 59, 64],
  ['la-bestia-pop', 72, 68],
  ['barbazul-versus-el-amor-letal', 81, 76],
  ['preso-en-mi-ciudad', 62, 69],
].map(([slug, dracula, barbazul]) => ({ slug, titulo: titulo(slug), dracula, barbazul }));
const PUNTOS = VUELTA.length * puntos(2);
const suma = (k) => VUELTA.reduce((s, v) => s + v[k], 0);
if (suma('dracula') >= suma('barbazul')) throw new Error('El veredicto dice que gana el drácula: revisá los tiempos');
const seg = (d) => `${Math.floor(d / 10)},${d % 10} s`;

/* El reloj de la pieza. */
const RETA = 0.05, LINEA = 0.8, MARCA = 1.7, LARGA = 3.1;
const CUENTA = LARGA + 0.25, GOLPE = 0.55;
const CARRERA = CUENTA + 4 * GOLPE;
const PASO = 1.65, SUENA = 0.5, SACA = 1.05;
const FALLO = CARRERA + VUELTA.length * PASO + 0.5;
const DEVUELVE = FALLO + 2.9, VOS = DEVUELVE + 0.35;
const CARTEL = VOS + 1.8, DURACION = CARTEL + 3.4;

/* ------------------------------------------------------------------ la escena */
const ALTO = 326;
/** Los dos, de la cintura para arriba: [x, piso, escala]. El piso queda detrás del panel. */
const DRACULA = [98, 408, 0.42], BARBAZUL = [266, 414, 0.42];
const dracula = retrato('la-dracula-con-tacones').svg;
// La cabeza de Barbazul gira entera, con la barba y los ojos: se agrupan esas piezas y van encima de la levita y los brazos.
const barba = retrato('barbazul').svg;
const CABEZA = /<image href="\/bestiario\/barbazul-(?:cabeza|barba)\.webp"[^>]*\/>|<circle[^>]*bt-barbazul-pupila[^>]*\/>/g;
const barbazul = `${barba.replace(CABEZA, '')}<g id="cabezon">${(barba.match(CABEZA) ?? []).join('')}</g>`;

const css = `
${estilosDeTiteres()}
#escena{position:absolute;left:0;top:0;width:360px;height:${ALTO}px;overflow:hidden;border-bottom:4px solid var(--cat-mitologia);background:var(--fondo)}
#escena svg,#abajo svg{display:block;width:100%;height:100%}
#abajo{position:absolute;left:0;right:0;top:532px;bottom:0;border-top:4px solid var(--cat-mitologia);overflow:hidden;background:var(--fondo)}
.cab{position:absolute;left:0;right:0;top:${SEGURO.arriba}px;display:flex;align-items:center;justify-content:center;gap:10px;z-index:5}
.cab img{width:40px;rotate:-4deg}
.cab b{font-family:var(--fuente-lobo-suelto);font-weight:400;font-size:1.9rem;line-height:1;color:var(--cat-mitologia)}
.panel{position:absolute;left:44px;width:272px;top:${ALTO + 14}px;height:${SEGURO.abajo - ALTO - 14}px;opacity:0;text-align:center}
.reta{display:inline-block;margin-top:6px;padding:4px 11px;border:4px solid var(--marca-rojo);border-radius:3px;color:var(--marca-rojo);font-family:var(--fuente-rotulada);font-size:1.28rem;line-height:1.2;text-transform:uppercase;white-space:nowrap;opacity:0}
.canta{font-family:var(--fuente-luzbelito);font-size:1.25rem;line-height:1.1;color:var(--texto);margin-top:12px}
.marca{font-family:var(--fuente-rotulada);font-size:1.05rem;line-height:1.1;color:var(--acento-2);margin-top:8px}
.boton{position:absolute;left:0;right:0;bottom:2px;height:44px;border-radius:var(--radio);background:var(--cat-mitologia);color:var(--fondo);font-family:var(--fuente-rotulada);font-size:1.15rem;display:flex;align-items:center;justify-content:center}
.boton.apretado{scale:.95;background:var(--papel)}
#numero{position:absolute;left:0;right:0;top:${ALTO + 14}px;height:180px;display:flex;align-items:center;justify-content:center;font-family:var(--fuente-marca-firma);font-size:10rem;line-height:1;color:var(--texto);opacity:0}
#numero.ya{color:var(--cat-mitologia);font-size:7.6rem}
.relojes{display:flex;justify-content:space-between;align-items:flex-end;height:42px;border-bottom:3px solid var(--borde);padding-bottom:5px}
.relojes div{font-family:var(--fuente-rotulada);font-size:1.4rem;line-height:1;text-align:left;font-variant-numeric:tabular-nums}
.relojes div:last-child{text-align:right}
.relojes small{display:block;font-family:var(--fuente);font-weight:700;font-size:.68rem;letter-spacing:.08em;margin-bottom:3px;color:var(--texto-tenue)}
.tema{display:grid;grid-template-columns:66px 1fr 66px;align-items:center;height:34px;border-bottom:1px dashed var(--borde);font-family:var(--fuente-rotulada);font-size:.92rem;opacity:0}
.tema span{color:var(--texto-tenue);white-space:nowrap}
.tema span:first-child{text-align:left}
.tema span:last-child{text-align:right}
.tema span.gana{color:var(--acento-3)}
.tema b{font-family:var(--fuente-luzbelito);font-weight:400;font-size:1rem;line-height:.95;color:var(--texto);text-wrap:balance}
.tema b.largo{font-size:.82rem}
.ondas{display:flex;align-items:center;justify-content:center;gap:3px;height:24px}
.ondas i{width:5px;background:var(--cat-mitologia)}
.fallo{font-family:var(--fuente-marca-firma);font-size:2.15rem;line-height:1.05;color:var(--texto);opacity:0}
#vos{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:var(--fuente-marca-firma);font-size:2.7rem;line-height:1.1;color:var(--acento-2);opacity:0}
`;

const fondo = (y) => `<image href="/bestiario/prision-lejos.webp" x="-169" y="${y}" width="700" height="320" preserveAspectRatio="none"/>`;
const cuerpo = `
<div id="escena"><svg viewBox="0 0 360 ${ALTO}">${fondo(64)}
<!-- La lamparita del fondo caía justo detrás del título: se tapa. -->
<rect x="196" y="56" width="90" height="58" fill="var(--fondo)"/>
<g id="barbazul">${barbazul}</g><g id="dracula">${dracula}</g></svg></div>
<div class="cab"><img src="/marca/fr.svg" alt=""><b>ADIVINÁ EL TEMA</b></div>
<div class="panel" id="p-reta"><div class="reta" id="reta">El drácula te reta</div>
  <p class="canta" id="linea">Los mismos cuatro temas.</p><p class="marca" id="marca">Dice que hizo<br>${seg(suma('dracula'))} y ${PUNTOS} puntos</p>
  <div class="boton" id="largar">Largá</div></div>
<div id="numero"></div>
<div class="panel" id="p-carrera"><div class="relojes"><div><small>EL DRÁCULA</small>${seg(suma('dracula'))}</div><div><small>BARBAZUL</small><span id="reloj"></span></div></div>
${VUELTA.map((v, i) => `<div class="tema" id="t${i}"><span class="d"></span><b></b><span class="b"></span></div>`).join('')}</div>
<div class="panel" id="p-fallo"><div class="fallo" id="fallo">Te ganó<br>el drácula.</div><p class="canta" id="porque">Mismos puntos:<br>decidió el reloj.</p><div class="boton" id="devolver">Devolvele el reto</div></div>
<div class="panel" id="p-vos"><div id="vos">¿Y vos<br>a quién retás?</div></div>
<div id="abajo"><svg viewBox="0 264 360 104" preserveAspectRatio="xMidYMid slice">${fondo(64)}</svg></div>
${cartel({ titulo: 'Adiviná el tema', fuente: 'var(--fuente-lobo-suelto)', color: 'var(--cat-mitologia)', canta: 'Retá al que dice que sabe.', url: 'fichinricotero.com.ar' })}`;

const js = `${JS_BASE}
const V=${JSON.stringify(VUELTA)}, DRA=${JSON.stringify(DRACULA)}, BAR=${JSON.stringify(BARBAZUL)};
const RETA=${RETA},LINEA=${LINEA},MARCA=${MARCA},LARGA=${LARGA},CUENTA=${CUENTA},GOLPE=${GOLPE},CARRERA=${CARRERA},PASO=${PASO},SUENA=${SUENA},SACA=${SACA},FALLO=${FALLO},DEVUELVE=${DEVUELVE},VOS=${VOS},CARTEL=${CARTEL};
const seg=d=>Math.floor(d/10)+','+Math.floor(d%10)+' s';
const rampa=(t,a,b)=>{const k=cl((t-a)/(b-a));return k*k*(3-2*k)};
const meseta=(t,a,b,c,d)=>Math.min(rampa(t,a,b),1-rampa(t,c,d));
const dra=$('#dracula'),bar=$('#barbazul'),cab=$('#cabezon');
const P={};['mandibula','boca','forro-1','forro-2'].forEach(n=>P[n]=[...dra.querySelectorAll('image')].find(i=>i.getAttribute('href').includes('dracula-'+n)));
const ojos=[...cab.querySelectorAll('circle')].map(c=>[c,+c.getAttribute('cx'),+c.getAttribute('cy')]);
const enSuelo=(el,[x,y,s],dy,giro)=>el.setAttribute('transform','translate('+x+' '+(y+dy).toFixed(2)+') scale('+s+') rotate('+giro.toFixed(2)+')');
/* El drácula: abre la capa para retar y de nuevo cuando gana; habla con la mandíbula y espera meciéndose. */
function elDracula(t){
  const capa=.07+.4*meseta(t,RETA-.1,RETA+.15,LARGA-.3,LARGA)+.55*rampa(t,FALLO,FALLO+.25)-.5*rampa(t,VOS,VOS+.4)+Math.sin(t*5)*.015;
  P['forro-1'].setAttribute('transform','translate(-60 0) scale('+capa+' 1) translate(60 0)');
  P['forro-2'].setAttribute('transform','translate(60 0) scale('+capa+' 1) translate(-60 0)');
  const habla=(t>RETA&&t<LINEA+1.4)||(t>FALLO+.2&&t<FALLO+1.6)?Math.max(0,Math.sin(t*15))*9:0;
  P.mandibula.setAttribute('transform','translate(0 '+habla+')');
  P.boca.setAttribute('transform','translate(0 '+(habla*.6-459)+') scale(1 '+(1+habla/14)+') translate(0 459)');
  const u=t-FALLO, salto=u>0?-Math.abs(Math.sin(u*7))*16*Math.exp(-u*.9):0;
  enSuelo(dra,DRA,salto+Math.sin(t*2.1)*1.2,Math.sin(t*1.7)*1.4+3*meseta(t,RETA,RETA+.2,LARGA-.3,LARGA));
}
/* Barbazul: lo mira de reojo, ladea la cabeza cuando suena, cabecea cuando la saca, y la baja cuando pierde. */
function elBarbazul(t){
  let giro=Math.sin(t*1.3)*1.2, dy=0;
  V.forEach((v,i)=>{const a=CARRERA+i*PASO;giro+=-7*meseta(t,a-.05,a+.12,a+SUENA+.1,a+SACA-.1);const u=t-a-SACA;if(u>0&&u<.4)dy+=Math.sin(u/.4*Math.PI)*12});
  const pierde=meseta(t,FALLO,FALLO+.35,DEVUELVE-.3,DEVUELVE);
  giro+=9*pierde+Math.sin(t*26)*5*meseta(t,FALLO,FALLO+.05,FALLO+.35,FALLO+.55);dy+=16*pierde;
  cab.setAttribute('transform','translate(0 '+dy.toFixed(1)+') rotate('+giro.toFixed(2)+' 0 -430)');
  const reojo=t<LARGA||t>=FALLO?-5:(t<CARRERA?0:Math.sin(t*3)>.4?-5:1), baja=pierde*3, parpadea=[.8,4.4,7.1,10,13.6].some(p=>t>p&&t<p+.12);
  ojos.forEach(([c,x,y])=>{c.setAttribute('cx',x+reojo);c.setAttribute('cy',y+baja);c.setAttribute('opacity',parpadea?0:1)});
  enSuelo(bar,BAR,Math.sin(t*1.9+1)*1.2,0);
}
const filas=V.map((_,i)=>{const f=$('#t'+i);return {f,d:f.querySelector('.d'),b:f.querySelector('b'),e:f.querySelector('.b')}});
const onda=t=>'<div class="ondas">'+Array.from({length:9},(_,b)=>'<i style="height:'+(5+Math.abs(Math.sin(t*23+b*1.7))*19).toFixed(1)+'px"></i>').join('')+'</div>';
function carrera(t){
  let reloj=0;
  V.forEach((v,i)=>{
    const a=CARRERA+i*PASO, {f,d,b,e}=filas[i];
    f.style.opacity=t>=a-.05?1:0;
    // El reloj corre apurado: la cuenta de cada tema entra en lo que dura su turno.
    reloj+=v.barbazul*cl((t-a)/SACA);
    d.textContent=seg(v.dracula);d.className='d';
    if(t<a+SACA){b.className='';b.innerHTML=t<a+SUENA?onda(t):'¿Cuál es?';e.textContent='';return}
    b.textContent=v.titulo;b.className=v.titulo.length>20?'largo':'';
    // Quién se lo llevó: tilde y verde, nunca solo el color.
    const suyo=v.dracula<v.barbazul;
    d.textContent=seg(v.dracula)+(suyo?' ✔':'');d.className=suyo?'d gana':'d';
    e.textContent=(suyo?'':'✔ ')+seg(v.barbazul);e.className=suyo?'b':'b gana';
  });
  $('#reloj').textContent=seg(Math.min(reloj,${suma('barbazul')}));
}
window.__cuadro=t=>{
  elDracula(t);elBarbazul(t);
  $('#p-reta').style.opacity=t<CUENTA?1:0;
  sellar($('#reta'),t,RETA,-2.5);ver($('#linea'),t,LINEA);ver($('#marca'),t,MARCA);ver($('#largar'),t,MARCA+.5);
  $('#largar').className='boton'+(t>=LARGA?' apretado':'');
  const n=$('#numero'),k=Math.floor((t-CUENTA)/GOLPE);
  if(k>=0&&k<4){n.textContent=['3','2','1','¡Ya!'][k];n.className=k===3?'ya':'';sellar(n,t,CUENTA+k*GOLPE,k%2?3:-3)}else n.style.opacity=0;
  $('#p-carrera').style.opacity=t>=CARRERA&&t<FALLO?1:0;carrera(t);
  $('#p-fallo').style.opacity=t>=FALLO&&t<VOS?1:0;
  sellar($('#fallo'),t,FALLO,-2);ver($('#porque'),t,FALLO+.6);ver($('#devolver'),t,FALLO+1.4);
  $('#devolver').className='boton'+(t>=DEVUELVE?' apretado':'');
  $('#p-vos').style.opacity=t>=VOS?1:0;sellar($('#vos'),t,VOS,-2);
  cierre(t,CARTEL);
};`;

const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=360,initial-scale=1"><style>${CSS_BASE}${css}</style></head><body>${cuerpo}<script>${js}</script></body></html>`;
const video = `${T}/video.mp4`;
await grabar({ html, local: true, duracion: DURACION, salida: video });

// El sonido: el tema de la serie mientras lo reta y entre tema y tema, la cuenta, medio segundo de cada tema con su tic-tac, y cuando gana, el tema del drácula.
const ru = await ruidosDeSalon(T);
const tic = `${T}/tic.wav`;
await correr(FFMPEG, ['-y', '-f', 'lavfi', '-i', "aevalsrc='0.22*(random(0)*2-1)*exp(-t*90)+0.12*sin(2*PI*1800*t)*exp(-t*60)':s=44100:d=0.08", '-ac', '2', tic]);
const turnos = VUELTA.map((v, i) => CARRERA + i * PASO);
await bandaDeSonido({
  golpes: [
    [ru.listo, RETA, 0.9], [ru.blip, MARCA, 0.5], [ru.blip, LARGA, 0.9],
    ...[0, 1, 2].map((i) => [ru.blip, CUENTA + i * GOLPE, 1]), [ru.si, CUENTA + 3 * GOLPE, 1],
    ...turnos.flatMap((a) => [[tic, a + SUENA + 0.08, 0.7], [tic, a + SUENA + 0.3, 0.7], [ru.si, a + SACA, 0.6]]),
    [ru.no, FALLO, 0.8], [ru.blip, DEVUELVE, 0.9], ...golpesDelCierre(CARTEL, ru),
  ],
  musica: [
    ...VUELTA.map((v, i) => ({ archivo: frag(v.slug), desde: turnos[i], dura: SUENA, sale: 0.02, vol: 1 })),
    { archivo: frag('preso-en-mi-ciudad'), desde: FALLO + 0.25, dura: Math.min(9.9, DURACION - FALLO - 0.35), sale: 1.4, vol: 0.9 },
  ],
  duracion: DURACION,
  salida: `${T}/audio.m4a`,
});
const suena = [...turnos.map((a) => [a, a + SUENA]), [FALLO, DURACION]];
await juntarConSonido(video, await conSerie({ serie: 'juegos', reel: DESTINO, responde: VUELTA.map((v) => v.slug), audio: `${T}/audio.m4a`, suena, duracion: DURACION }), DESTINO);
console.log(`listo: ${DESTINO} (${DURACION.toFixed(1)} s)`);

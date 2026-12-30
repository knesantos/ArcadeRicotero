// Reel — Pasá el teléfono (`DIF-42`): Barbazul, el drácula con tacones, el perro dinamita y Limón juegan en la mesa.
//
//   npm run reels -- mesa DIF-42
//
// Pedido del usuario (2026-12-28): *"un reel de barbazul, el dracula con tacones, el perro dinamita y el limon jugando al
// adivina el tema en modo pasa el telefono, cada uno adivina rapidamente su tema [...] y luego hay un quinto tema que nadie
// sabe [...] debe incitar a jugar ese modo y diga conoce a las bestias en el bestiario tambien"*.
//
// Es el modo de `D-121`: gana el que llega a cinco. Arrancan con tres, cada uno saca el tema del que sale y quedan los
// cuatro en cuatro: el quinto tema decide. Nadie lo canta, y el teléfono se da vuelta con un 5 para el que mira. El reel no
// dice cuál es. Los textos del teléfono son los del juego (`MESA`, en `variantes/copy.ts`).
import { cartel, datos, estilosDeTiteres, golpesDelCierre, pagina } from './comun.mjs';
import { correr, FFMPEG, grabar, REPO, trabajo } from './motor.mjs';
import { conSerie } from './serie.mjs';
import { bandaDeSonido, juntarConSonido, ruidosDeSalon } from './tubo.mjs';
import { titereSolo } from '../redes/salida.mjs';
import { retrato } from '../../src/lib/bestiario/titeres.ts';
import { MESA, MODOS_COPY } from '../../src/lib/tema/variantes/copy.ts';

const DESTINO = process.argv[2];
if (!DESTINO) throw new Error('Uso: npm run reels -- mesa DIF-XX');
const T = trabajo();
const BESTIAS = new Map(datos('bestiario.json').bestias.map((b) => [b.id, b]));
const TITULOS = new Map(datos('cancionero.json').temas.map((t) => [t.slug, t.titulo]));
const frag = (slug) => `${REPO}/public/audio/fragmentos/${slug}.mp3`;

/** El quinto, el que nadie sabe: no se nombra en ningún lado de la pieza. */
const QUINTO_TEMA = 'rock-para-los-dientes';

/* ------------------------------------------------------------------ los tiempos */
const CAE = 1.0, CUENTA = 1.2, GOLPE = 0.27, EMPIEZA = 2.05;
/** Lo que suena antes de que alguien toque; cada uno tarda menos que el anterior. */
const DURAN = [2.3, 2.2, 2.1, 2.1], TARDAN = [0.8, 0.7, 0.6, 0.5];
const DECIDE = EMPIEZA + DURAN.reduce((a, b) => a + b, 0);
const QUINTO = DECIDE + 1.0, NADIE = QUINTO + 3.5, VOS = NADIE + 1.15, BESTIARIO = VOS + 3.1, CARTEL = BESTIARIO + 3.4;
const DURACION = CARTEL + 3.7;

/** Los cuatro, en el orden de los números. `x` e `y` son el centro y el piso del dibujo; `carta`, dónde canta el tema. */
const MESA_PUESTA = [
  { id: 'barbazul', tinta: '--cat-mitologia', x: 84, y: 450, alto: 372, carta: [168, 222] },
  { id: 'la-dracula-con-tacones', tinta: '--disco-un-baion-para-el-ojo-idiota-tinta', x: 262, y: 424, alto: 348, carta: [180, 222] },
  { id: 'limon', tinta: '--cat-historia', x: 66, y: 580, alto: 146, carta: [164, 372] },
  // El perro mira para la izquierda y lleva su rótulo escrito: va a la derecha del teléfono, sin espejarlo.
  { id: 'mi-perro-dinamita', tinta: '--disco-gulp-apoyo', x: 282, y: 588, alto: 158, carta: [172, 372] },
].map((q, i) => {
  const r = retrato(q.id), [, , w, h] = r.caja.split(' ').map(Number), bestia = BESTIAS.get(q.id);
  const en = EMPIEZA + DURAN.slice(0, i).reduce((a, b) => a + b, 0);
  return { ...q, r, ancho: (q.alto * w) / h, nombre: bestia.nombre, tema: bestia.tema, titulo: TITULOS.get(bestia.tema), en, toca: en + TARDAN[i], fin: en + DURAN[i] };
});

// La cabeza de Barbazul gira entera, con la barba y los ojos, encima de la levita y los brazos (como en `reto.mjs`).
const CABEZA = /<image href="\/bestiario\/barbazul-(?:cabeza|barba)\.webp"[^>]*\/>|<circle[^>]*bt-barbazul-pupila[^>]*\/>/g;
const dibujo = (q) => {
  const svg = titereSolo(q.r.svg);
  return q.id === 'barbazul' ? `${svg.replace(CABEZA, '')}<g class="cabezon">${(svg.match(CABEZA) ?? []).join('')}</g>` : svg;
};
const titere = (q, i, clase = 'b', estilo = `left:${(q.x - q.ancho / 2).toFixed(1)}px;top:${q.y - q.alto}px;width:${q.ancho.toFixed(1)}px;height:${q.alto}px`) =>
  `<svg class="${clase} q${i}" viewBox="${q.r.caja}" preserveAspectRatio="xMidYMax meet" style="${estilo}">${dibujo(q)}</svg>`;

const css = `
${estilosDeTiteres()}
#atras{position:absolute;left:0;top:0;width:360px;height:212px;overflow:hidden}
.b{position:absolute;overflow:visible;transform-origin:50% 100%}
#atras>img{position:absolute;left:-60px;top:-24px;width:480px;height:250px;opacity:.75}
.duda{position:absolute;font:400 3.1rem/1 var(--fuente-rotulada);color:var(--acento-2);z-index:6;opacity:0}
#tabla{position:absolute;left:-10px;right:-10px;top:212px;bottom:-10px;background:var(--cat-letras-apoyo);border-top:6px solid var(--papel)}
#tabla i{position:absolute;left:0;right:0;height:3px;background:var(--fondo);opacity:.35}
#nombre{position:absolute;left:180px;top:250px;translate:-50% 0;background:var(--papel);color:var(--fondo);border-radius:3px;padding:12px 16px 14px;font:400 2.5rem/1.02 var(--fuente-rotulada);text-align:center;white-space:nowrap}
#tel{position:absolute;left:78px;top:224px;width:204px;height:226px;background:var(--fondo);border:6px solid var(--papel);border-radius:16px;z-index:4;opacity:0}
.boton{position:absolute;width:86px;height:70px;border:4px solid var(--jug);border-radius:8px;background:var(--fondo);color:var(--jug);display:grid;place-content:center;justify-items:center;gap:4px}
.boton b{font:400 2.1rem/1 var(--fuente-rotulada)}.boton span{display:flex;gap:3px}.boton i{width:9px;height:9px;border:2px solid currentColor;border-radius:2px}.boton i.l{background:currentColor}
.boton.vivo{background:var(--jug);color:var(--fondo)}.boton.toco{background:var(--papel);border-color:var(--papel);color:var(--fondo)}
#medio{position:absolute;left:0;right:0;top:83px;height:48px;display:grid;place-content:center;text-align:center;color:var(--texto);font:400 .98rem/1.1 var(--fuente-rotulada)}
#medio.num{font-size:2.6rem;color:var(--cat-mitologia)}
.ondas{display:flex;align-items:center;justify-content:center;gap:4px;height:44px}.ondas i{width:7px;background:var(--cat-mitologia)}
.carta{position:absolute;translate:-50% 0;max-width:270px;width:max-content;background:var(--papel);color:var(--fondo);border:5px solid var(--jug);border-radius:3px;padding:9px 13px 11px;font-family:var(--fuente-luzbelito);font-size:1.62rem;line-height:1.05;text-align:center;text-wrap:balance;z-index:12;opacity:0}
.linea{position:absolute;left:172px;translate:-50% 0;white-space:nowrap;background:var(--papel);color:var(--fondo);border-radius:3px;padding:10px 15px 12px;font-family:var(--fuente-luzbelito);font-size:1.75rem;line-height:1.05;text-align:center;z-index:13;opacity:0}
#vos{position:absolute;inset:0;background:var(--fondo);z-index:15;opacity:0;--jug:var(--disco-luzbelito-tinta)}
#vos .marco{position:absolute;left:44px;top:96px;width:272px;height:412px;border:8px solid var(--papel);border-radius:22px;padding:22px 20px;text-align:center;color:var(--texto)}
#vos h2{font:400 1.75rem/1.1 var(--fuente-rotulada);margin-bottom:18px}
#vos .gran{height:196px;border-radius:12px;background:var(--acento-2);color:var(--fondo);display:grid;place-content:center;font:400 9rem/1 var(--fuente-rotulada)}
#vos .ondas{height:62px;margin-top:18px}#vos .ondas i{width:11px;background:var(--acento-2)}
#bichos{position:absolute;inset:0;background:var(--fondo);z-index:16;opacity:0}
#bichos h2{position:absolute;left:20px;width:300px;top:84px;text-align:center;font:400 2.1rem/1.08 var(--fuente-marca-firma);color:var(--marca-rojo)}
.estampa{position:absolute;width:136px;height:142px;background:var(--papel);color:var(--fondo);border:4px solid var(--jug);border-radius:3px;overflow:hidden;opacity:0}
.estampa svg{position:absolute;left:6px;top:6px;width:116px;height:96px}
.estampa b{position:absolute;left:0;right:0;bottom:0;height:34px;display:grid;place-content:center;background:var(--fondo);color:var(--papel);font:400 .86rem/1 var(--fuente-luzbelito);text-align:center}
#donde{top:474px;font-size:1.42rem;z-index:17}
`;
const cuerpo = `
<div id="atras"><img src="/bestiario/prision-lejos.webp" alt="">${titere(MESA_PUESTA[0], 0)}${titere(MESA_PUESTA[1], 1)}</div>
<div id="tabla">${[70, 160, 262, 372].map((y) => `<i style="top:${y}px"></i>`).join('')}</div>
<div id="nombre">Pasá el<br>teléfono</div>
<div id="tel">${MESA_PUESTA.map((q, i) => `<div class="boton" id="b${i}" style="--jug:var(${q.tinta});left:${i % 2 ? 100 : 6}px;top:${i < 2 ? 8 : 136}px;rotate:${i < 2 ? 180 : 0}deg"><b>${i + 1}</b><span>${'<i></i>'.repeat(5)}</span></div>`).join('')}<div id="medio"></div></div>
${titere(MESA_PUESTA[2], 2)}${titere(MESA_PUESTA[3], 3)}
${MESA_PUESTA.map((q, i) => `<div class="carta" id="c${i}" style="--jug:var(${q.tinta});left:${q.carta[0]}px;top:${q.carta[1]}px">${q.titulo}</div>`).join('')}
${[[136, 88], [226, 70], [22, 398], [300, 398]].map(([x, y], i) => `<div class="duda" id="d${i}" style="left:${x}px;top:${y}px">?</div>`).join('')}
<p class="linea" id="l-decide" style="top:300px">El que la saca,<br>gana.</p>
<p class="linea" id="l-nadie" style="top:306px">${MESA.nadie}</p>
<section id="vos"><div class="marco"><h2>${MESA.cual(5).replace(', ', ',<br>')}</h2><div class="gran">5</div><div class="ondas"></div></div></section>
<section id="bichos"><h2>Conocé<br>a las bestias</h2>${MESA_PUESTA.map((q, i) => `<div class="estampa" id="e${i}" style="--jug:var(${q.tinta});left:${i % 2 ? 172 : 26}px;top:${i < 2 ? 166 : 320}px">${titere(q, i, 'r', '')}<b>${q.nombre}</b></div>`).join('')}</section>
<p class="linea" id="donde">Están en el bestiario.</p>
${cartel({ titulo: MODOS_COPY.mesa.titulo, fuente: 'var(--fuente-rotulada)', color: 'var(--cat-mitologia)', canta: MODOS_COPY.mesa.canta, url: 'fichinricotero.com.ar' })}`;

const js = `
const Q=${JSON.stringify(MESA_PUESTA.map(({ en, toca, fin }) => ({ en, toca, fin })))},TXT=${JSON.stringify({ mesa: MESA.enLaMesa, toca: MESA.toca, gana: 'Cuatro a cuatro' })},PUNTO=${JSON.stringify([1, 2, 3, 4].map((n) => `Punto<br>para el ${n}`))};
const CAE=${CAE},CUENTA=${CUENTA},GOLPE=${GOLPE},EMPIEZA=${EMPIEZA},DECIDE=${DECIDE},QUINTO=${QUINTO},NADIE=${NADIE},VOS=${VOS},BESTIARIO=${BESTIARIO},CARTEL=${CARTEL};
const B=[0,1,2,3].map(i=>$('.b.q'+i));
const cab=B[0].querySelector('.cabezon'),ojos=[...cab.querySelectorAll('circle')].map(c=>[c,+c.getAttribute('cx')]);
const P={};['mandibula','boca','forro-1','forro-2'].forEach(n=>P[n]=[...B[1].querySelectorAll('image')].find(i=>i.getAttribute('href').includes('dracula-'+n)));
const quijada=B[3].querySelector('[data-parte=quijada]'),hoja=B[2].querySelector('[data-parte=hoja]'),boca3=B[2].querySelector('[data-parte=boca]'),pup3=[1,2].map(n=>{const c=B[2].querySelector('[data-parte=pupila-'+n+']');return [c,+c.getAttribute('cx')]});
const rampa=(t,a,b)=>{const k=cl((t-a)/(b-a));return k*k*(3-2*k)};
const ondas=(t,n,alto)=>Array.from({length:n},(_,b)=>'<i style="height:'+(alto*.18+Math.abs(Math.sin(t*19+b*1.7)*Math.cos(t*7+b*.6))*alto*.82).toFixed(1)+'px"></i>').join('');
/* Hacia dónde queda el teléfono desde cada silla: ahí se tira el que toca. */
const VA=[[16,20],[-16,20],[24,-22],[-24,-22]];
const suenaAhora=t=>(t>=QUINTO&&t<NADIE)||Q.some(q=>t>=q.en&&t<q.toca);
function bestias(t){
  // Nadie la canta: se miran entre ellos y se desinflan.
  const duda=rampa(t,QUINTO+1.1,QUINTO+1.5),cae=rampa(t,NADIE,NADIE+.3);
  Q.forEach((q,i)=>{
    const u=t-q.toca,manotazo=u>=0&&u<.22?Math.sin(u/.22*Math.PI):0,festeja=u>=.2&&t<q.fin?Math.abs(Math.sin((u-.2)*9))*13*Math.exp(-(u-.2)*.9):0;
    const pulso=suenaAhora(t)?Math.abs(Math.sin(t*6.7+i*.8))*3.5*(1-duda):0;
    const x=VA[i][0]*manotazo+(duda&&!cae?Math.sin(t*5+i*2)*2.5:0),y=VA[i][1]*manotazo-festeja-pulso+(i<2?10:0)*cae;
    const giro=(Math.sin(t*1.9+i*1.7)*1.4)+(duda-cae)*Math.sin(t*3.2+i*1.9)*5+cae*(i%2?6:-6)+(festeja?Math.sin(u*13)*4:0);
    B[i].style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) rotate('+giro.toFixed(2)+'deg) scale(1,'+(1-.07*cae).toFixed(3)+')';
  });
  const canta=i=>t>=Q[i].toca+.1&&t<Q[i].toca+1?Math.max(0,Math.sin((t-Q[i].toca)*19)):0;
  // Barbazul ladea la cabeza cuando escucha y mira de reojo al que tiene al lado cuando no la sabe.
  cab.setAttribute('transform','rotate('+(Math.sin(t*1.3)*1.4-7*(t>=Q[0].en&&t<Q[0].toca?1:0)+duda*6-canta(0)*4).toFixed(2)+' 0 -430)');
  ojos.forEach(([c,x])=>c.setAttribute('cx',x+(duda?Math.sin(t*4)>0?5:-4:t>=Q[1].en&&t<Q[1].fin?5:0)));
  // El drácula habla con la mandíbula y abre la capa cuando la saca.
  const m=canta(1)*9,capa=.07+.7*(rampa(t,Q[1].toca+.1,Q[1].toca+.3)-rampa(t,Q[1].fin-.3,Q[1].fin));
  P.mandibula.setAttribute('transform','translate(0 '+m+')');P.boca.setAttribute('transform','translate(0 '+(m*.6-459)+') scale(1 '+(1+m/14)+') translate(0 459)');
  P['forro-1'].setAttribute('transform','translate(-60 0) scale('+capa+' 1) translate(60 0)');P['forro-2'].setAttribute('transform','translate(60 0) scale('+capa+' 1) translate(-60 0)');
  quijada.setAttribute('transform','rotate('+(-27*(canta(3)||(t<Q[3].en?.25:.1))).toFixed(1)+' -58 -97)');
  hoja.setAttribute('transform','rotate('+(Math.sin(t*4)*4).toFixed(1)+' -16 -100)');
  boca3.setAttribute('transform','translate(14 -57) scale(1 '+(.45+.7*canta(2)).toFixed(2)+') translate(-14 57)');
  pup3.forEach(([c,x])=>c.setAttribute('cx',x-(duda&&Math.sin(t*4.6)>0?6:0)));
}
function telefono(t){
  const tel=$('#tel'),u=t-CAE;
  tel.style.opacity=u>=0?1:0;
  const cayo=suave(u/.16),golpe=[...Q.map(q=>q.toca),CAE+.15].reduce((s,g)=>{const v=t-g;return v>=0&&v<.3?s+Math.sin(v*70)*4*(1-v/.3):s},0);
  tel.style.transform='translate('+golpe.toFixed(1)+'px,0) scale('+(2.1-1.1*cayo).toFixed(3)+') rotate('+(-9*(1-cayo)-1.2).toFixed(2)+'deg)';
  const suena=suenaAhora(t);
  for(let i=0;i<4;i++){const b=$('#b'+i),el=t>=Q[i].toca&&t<Q[i].fin-.15;b.className='boton'+(suena?' vivo':'')+(el?' toco':'');
    const n=3+(t>=Q[i].toca+.35?1:0);b.querySelectorAll('span i').forEach((x,k)=>x.className=k<n?'l':'')}
  const m=$('#medio'),k=Math.floor((t-CUENTA)/GOLPE),tocado=Q.findIndex(q=>t>=q.toca&&t<q.fin);
  m.className=k>=0&&k<3?'num':'';
  if(k<0)m.textContent='';else if(k<3)m.textContent=3-k;
  else if(suena)m.innerHTML='<div class="ondas">'+ondas(t,13,42)+'</div>';
  else if(tocado>=0)m.innerHTML=PUNTO[tocado];
  else m.textContent=t>=DECIDE&&t<QUINTO?TXT.gana:'';
}
window.__cuadro=t=>{
  bestias(t);telefono(t);
  const n=$('#nombre');n.style.opacity=t<CAE+.08?1:0;n.style.transform='rotate(-3deg) scale('+(1+.04*Math.sin(t*5)).toFixed(3)+')';
  Q.forEach((q,i)=>sellar($('#c'+i),t,q.toca+.12,[-2.5,2,-2,2.5][i],q.fin-.06));
  sellar($('#l-decide'),t,DECIDE+.02,-2,QUINTO);sellar($('#l-nadie'),t,NADIE,2,VOS);
  for(let i=0;i<4;i++)sellar($('#d'+i),t,QUINTO+1.2+i*.32,[-10,9,-8,10][i],NADIE);
  const v=$('#vos'),u=t-VOS;v.style.opacity=u>=0&&t<BESTIARIO?1:0;
  if(u>=0){const mar=v.querySelector('.marco');mar.style.transform='rotate('+(-14*(1-suave(u/.25))-1).toFixed(2)+'deg) scale('+(.45+.55*suave(u/.25)).toFixed(3)+')';
    v.querySelector('.gran').style.transform='scale('+(1+.035*Math.sin(u*13)).toFixed(3)+')';v.querySelector('.ondas').innerHTML=ondas(t,15,60)}
  $('#bichos').style.opacity=t>=BESTIARIO&&t<CARTEL?1:0;
  for(let i=0;i<4;i++)sellar($('#e'+i),t,BESTIARIO+.12+i*.17,[-2.5,2,1.6,-2][i]);
  sellar($('#donde'),t,BESTIARIO+1.05,-1.5,CARTEL);
  cierre(t,CARTEL);
};`;

const video = `${T}/video.mp4`;
await grabar({ html: pagina(css, cuerpo, js), local: true, duracion: DURACION, salida: process.env.FOTOS ? (process.env.SALIDA_FOTOS ?? video) : video });

/* ------------------------------------------------------------------ el sonido */
const ru = await ruidosDeSalon(T);
const pum = `${T}/pum.wav`;
await correr(FFMPEG, ['-y', '-f', 'lavfi', '-i', "aevalsrc='0.5*(random(0)*2-1)*exp(-t*26)+0.6*sin(2*PI*82*t)*exp(-t*13)':s=44100:d=0.4", '-ac', '2', pum]);
const audio = `${T}/audio.m4a`;
const callado = NADIE - QUINTO;
await bandaDeSonido({
  golpes: [
    [pum, CAE + 0.12, 1], ...[0, 1, 2].map((i) => [ru.blip, CUENTA + i * GOLPE, 0.8]),
    ...MESA_PUESTA.flatMap((q) => [[pum, q.toca, 0.9], [ru.si, q.toca + 0.12, 0.55]]),
    [ru.listo, DECIDE, 0.8], [ru.no, NADIE, 0.9], [pum, VOS, 0.8],
    ...MESA_PUESTA.map((_, i) => [ru.blip, BESTIARIO + 0.12 + i * 0.17, 0.7]), [ru.tacho, BESTIARIO, 0.4], [ru.tacho, CARTEL, 0.5],
    ...golpesDelCierre(CARTEL, ru),
  ],
  musica: [
    // El tema de cada uno larga, se frena un instante cuando toca y sigue mientras festeja.
    ...MESA_PUESTA.flatMap((q) => [
      { archivo: frag(q.tema), desde: q.en, dura: q.toca - q.en, sale: 0.02, vol: 1 },
      { archivo: frag(q.tema), desde: q.toca + 0.2, corte: q.toca - q.en, dura: q.fin - q.toca - 0.27, sale: 0.1, vol: 0.95 },
    ]),
    { archivo: frag(QUINTO_TEMA), desde: QUINTO, dura: callado, sale: 0.03, vol: 1 },
    { archivo: frag(QUINTO_TEMA), desde: VOS + 0.1, corte: callado, dura: BESTIARIO - VOS - 0.15, sale: 0.1, vol: 1 },
  ],
  duracion: DURACION, salida: audio,
});
await juntarConSonido(video, await conSerie({
  serie: 'juegos', reel: DESTINO, responde: [...MESA_PUESTA.map((q) => q.tema), QUINTO_TEMA], audio,
  suena: [[EMPIEZA, DECIDE], [QUINTO, BESTIARIO]], duracion: DURACION,
}), DESTINO);
console.log(`listo: ${DESTINO} (${DURACION.toFixed(1)} s)`);

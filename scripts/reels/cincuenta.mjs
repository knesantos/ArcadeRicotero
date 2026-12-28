// Reel — Los cincuenta (`DIF-41`): se soplan las velitas y, en lo oscuro, se prende el fichín.
//
//   npm run reels -- cincuenta DIF-41
//
// Pedido del usuario (2026-12-28): *"Hoy es el aniversario de la banda, arma un reel que diga para festejar el aniversario
// pasar un rato en el fichin"*. La fecha (28 de diciembre de 1976) circula y nadie la confirmó: es `leyenda` en
// `la-formacion` (`RES-05`), así que lleva el rótulo a la vista, igual que en el almanaque del portal, y la línea de las
// velitas es la de ahí (`src/lib/sitio/copy.ts`). La torta es una pila de buñuelos de ricota, los de la primera noche.
//
// En el tubo no hay capturas: cada pedazo es el juego corriendo con su piloto (`estreno/juegos.ts` y `regalo/savoy.ts`).
import { readFileSync } from 'node:fs';
import { build } from 'esbuild';
import { cartel, estilosDeTiteres, golpesDelCierre, pagina } from './comun.mjs';
import { correr, FFMPEG, grabar, REPO, trabajo } from './motor.mjs';
import { PANTALLA_ALTA as TUBO, mueble } from './mueble.mjs';
import { conSerie } from './serie.mjs';
import { bandaDeSonido, juntarConSonido, ruidosDeSalon } from './tubo.mjs';
import { titereSolo } from '../redes/salida.mjs';
import { retrato } from '../../src/lib/bestiario/titeres.ts';

// Los juegos ya están todos en `main`: se arman con el código de este mismo commit.
process.env.REEL_RAMA ??= 'HEAD';
const { armar } = await import('./estreno/armar.mjs');

const DESTINO = process.argv[2];
if (!DESTINO) throw new Error('Uso: npm run reels -- cincuenta DIF-XX');
const T = trabajo();
const { juegos, atlas, css: tintas, js: codigo } = await armar(T);
await build({ entryPoints: [`${REPO}/scripts/reels/regalo/savoy.ts`], bundle: true, logLevel: 'error', define: { 'import.meta.env': '{}' }, loader: { '.json': 'json' }, format: 'iife', globalName: 'SAVOY', platform: 'browser', outfile: `${T}/savoy.js` });

/* ------------------------------------------------------------------ los tiempos */
const SOPLA_LINEA = 1.9, SOPLA = 3.5, APAGA = 3.95, PRENDE = 4.75, JUEGAN = 5.35, CADA = 1.4;
/** Cada pedazo: el juego, desde qué segundo de la partida y su lienzo. El tubo mide 268 x 324 y todos entran a escala pareja. */
const TOMAS = [
  { clip: { juego: 'savoy', piso: 0, semilla: 7 }, desde: 20.3, ancho: 152, alto: 168, w: 268, h: 296 },
  { clip: { juego: 'taxi', semilla: 32, ancho: 134, alto: 162 }, desde: 13.9, ancho: 134, alto: 162, w: 268, h: 324 },
  { clip: { juego: 'invaders', semilla: 7, oleada: 2 }, desde: 4, ancho: 160, alto: 208, w: 249, h: 324 },
  { clip: { juego: 'bondi', nivel: 'BON-07', ancho: 134, alto: 176 }, desde: 8, ancho: 134, alto: 176, w: 268, h: 352 },
  { clip: { juego: 'skayboy', nivel: 'NIV-15', ancho: 240, alto: 144 }, desde: 1.4, ancho: 240, alto: 144, w: 268, h: 161, y: 8 },
].map((x, i) => ({ ...x, en: JUEGAN + i * CADA, dura: CADA }));
for (const x of TOMAS) if (x.clip.juego === 'bondi') x.clip.traza = juegos.grabarBondi(x.clip.nivel, Math.round((x.desde + x.dura) * 60) + 2);
const CARTEL = JUEGAN + TOMAS.length * CADA, DURACION = CARTEL + 3.9;

/* ------------------------------------------------------------------ la pieza */
/** Los que festejan adelante del mueble: [bestia, x del centro, piso, alto]. */
const GENTE = [['limon', 118, 636, 112], ['mi-perro-dinamita', 238, 640, 124], ['barbazul', 50, 650, 214], ['la-dracula-con-tacones', 318, 652, 206]].map(([id, x, piso, alto]) => {
  const r = retrato(id), [, , w, h] = r.caja.split(' ').map(Number), ancho = (alto * w) / h;
  return { id, svg: `<svg class="b" viewBox="${r.caja}" preserveAspectRatio="xMidYMax meet" style="left:${(x - ancho / 2).toFixed(1)}px;top:${piso - alto}px;width:${ancho.toFixed(1)}px;height:${alto}px">${titereSolo(r.svg)}</svg>` };
});
/** La pila de buñuelos: [x, y, radio], de abajo para arriba, y el azúcar que les cae. */
const BUNUELOS = [[70, 214, 33], [128, 218, 35], [188, 217, 34], [246, 213, 33], [98, 168, 33], [158, 170, 35], [218, 167, 33], [130, 124, 31], [188, 124, 32]];
const bunuelo = ([x, y, r], i) => {
  const pts = Array.from({ length: 11 }, (_, k) => { const a = (k / 11) * Math.PI * 2, q = r * (1 + 0.07 * Math.sin(k * 2.7 + i * 1.9)); return [x + Math.cos(a) * q, y + Math.sin(a) * q * 0.93]; });
  const migas = Array.from({ length: 9 }, (_, k) => { const a = k * 2.4 + i, q = r * (0.2 + 0.065 * k); return `<rect x="${(x + Math.cos(a) * q - 1.5).toFixed(1)}" y="${(y - r * 0.22 + Math.sin(a) * q * 0.6).toFixed(1)}" width="3" height="3" transform="rotate(${k * 31} ${x} ${y})"/>`; }).join('');
  return `<path d="M${pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}Z" fill="var(--cat-letras)" stroke="var(--fondo)" stroke-width="5" stroke-linejoin="round"/>
<path d="M${x - r * 0.62} ${y + r * 0.42}Q${x} ${y + r * 0.86} ${x + r * 0.62} ${y + r * 0.42}" fill="none" stroke="var(--fondo)" stroke-width="3" stroke-linecap="round" opacity=".55"/><g fill="var(--papel)">${migas}</g>`;
};
/** Las velas con número: un 5 y un 0 de cera, a rayas, cada una con su mecha. */
const CINCO = 'M8 0H60V18H28V34C52 28 66 42 66 62C66 86 48 98 28 98C16 98 6 93 0 86L11 71C16 77 22 80 29 80C39 80 46 74 46 63C46 52 38 47 28 47C21 47 16 49 12 53H8Z';
const CERO = 'M35 0C56 0 68 18 68 49C68 80 56 98 35 98C14 98 2 80 2 49C2 18 14 0 35 0ZM35 19C26 19 22 29 22 49C22 69 26 79 35 79C44 79 48 69 48 49C48 29 44 19 35 19Z';
const vela = (d, x, i, y = 6) => `<g transform="translate(${x} ${y}) rotate(${i ? 4 : -4} 34 98)">
<clipPath id="v${i}"><path d="${d}" clip-rule="evenodd"/></clipPath><path d="${d}" fill="var(--papel)" fill-rule="evenodd" stroke="var(--fondo)" stroke-width="7" stroke-linejoin="round"/>
<g clip-path="url(#v${i})" stroke="var(--marca-rojo)" stroke-width="8">${Array.from({ length: 9 }, (_, k) => `<path d="M-20 ${k * 22 - 20}L90 ${k * 22 - 70}"/>`).join('')}</g>
<path d="M35 0V-13" stroke="var(--papel)" stroke-width="4" stroke-linecap="round"/>
<g class="llama" transform="translate(35 -11)"><g><path d="M0 4C-13 2-15-13-7-23C-4-28-2-33-1-41C8-32 15-22 14-11C13-1 8 4 0 4Z" fill="var(--acento)"/><path d="M0 2C-7 1-8-8-4-14C-1-17 0-20 0-24C6-17 8-12 7-7C6-1 4 2 0 2Z" fill="var(--acento-2)"/></g></g>
<g class="humo" fill="none" stroke="var(--texto-tenue)" stroke-width="4" stroke-linecap="round" opacity="0"><path d="M35-16C27-27 44-36 35-48C27-59 43-67 37-80"/></g></g>`;

const css = `
${estilosDeTiteres()}
${tintas}
#velas{position:absolute;inset:0}
#cincuenta{position:absolute;left:14px;right:14px;top:88px;text-align:center;font:400 3.75rem/1 var(--fuente-titular);color:var(--marca-rojo);white-space:nowrap}
#fecha{position:absolute;left:0;right:0;top:158px;display:flex;justify-content:center;align-items:center;gap:9px;font:400 .95rem/1 var(--fuente-rotulada);color:var(--texto)}
#fecha b{font-weight:400;border:2px solid var(--papel);border-radius:3px;padding:5px 8px 6px;color:var(--papel)}
#torta{position:absolute;left:32px;top:206px;width:296px;height:303px;overflow:visible}
.linea{position:absolute;left:172px;translate:-50% 0;white-space:nowrap;background:var(--papel);color:var(--fondo);border-radius:3px;padding:10px 14px 12px;font-family:var(--fuente-luzbelito);font-size:1.6rem;line-height:1.08;text-align:center;z-index:12;opacity:0}
#negro{position:absolute;inset:0;background:var(--fondo);z-index:11;opacity:0}
#salon{position:absolute;inset:0;opacity:0}
#salon .mueble{position:absolute;left:0;top:32px;width:360px;height:640px}
#tubo{position:absolute;left:${TUBO.x}px;top:${TUBO.y + 32}px;width:${TUBO.ancho}px;height:${TUBO.alto}px;overflow:hidden;background:var(--px-clave,var(--fondo))}
#tubo canvas{position:absolute;image-rendering:pixelated}
#nieve{left:0;top:0;width:100%;height:100%}
.b{position:absolute;overflow:visible;transform-origin:50% 100%;opacity:0;z-index:6}
`;
const cuerpo = `
<section id="velas"><div id="cincuenta">CINCUENTA</div><div id="fecha"><b>◆ LEYENDA</b>28 de diciembre de 1976</div>
<svg id="torta" viewBox="0 0 316 324"><g transform="translate(0 46)">${vela(CINCO, 82, 0, 2)}${vela(CERO, 164, 1, 2)}
<ellipse cx="158" cy="246" rx="150" ry="22" fill="var(--papel)" stroke="var(--fondo)" stroke-width="4"/><ellipse cx="158" cy="242" rx="118" ry="13" fill="none" stroke="var(--papel-borde)" stroke-width="3"/>
${BUNUELOS.map(bunuelo).join('')}</g></svg></section>
<p class="linea" id="l-sopla" style="top:466px">Soplá las velitas,<br>por las dudas.</p>
<div id="negro"></div>
<section id="salon">${mueble({ alta: true })}<div id="tubo"><canvas id="juego"></canvas><canvas id="nieve" width="67" height="81"></canvas></div>${GENTE.map((g) => g.svg).join('')}</section>
<p class="linea" id="l-festejar" style="top:330px;font-size:2.35rem">Para festejar,</p><p class="linea" id="l-rato" style="top:326px;font-size:1.95rem">pasá un rato<br>en el fichín.</p>
${cartel({ titulo: 'CINCUENTA', fuente: 'var(--fuente-titular)', color: 'var(--marca-rojo)', canta: 'Festejalos en el fichín.', url: 'fichinricotero.com.ar' })}
<script>${codigo.replaceAll('</script', '<\\/script')}</script><script>${readFileSync(`${T}/savoy.js`, 'utf-8').replaceAll('</script', '<\\/script')}</script>`;

const js = `
const TOMAS=${JSON.stringify(TOMAS)},SOPLA_LINEA=${SOPLA_LINEA},SOPLA=${SOPLA},APAGA=${APAGA},PRENDE=${PRENDE},JUEGAN=${JUEGAN},CARTEL=${CARTEL};
window.__preparar=async atlas=>{
  await JUEGOS.cargarAtlas(atlas);
  for(const x of TOMAS){x.p=x.clip.juego==='savoy'?SAVOY.abrir(x.clip):JUEGOS.abrir(x.clip);x.n=0;const h=Math.round(x.desde*60);while(x.n<h){x.p.paso();x.n++}}
};
const LL=[...document.querySelectorAll('.llama>g')],HU=[...document.querySelectorAll('.humo')],G=[...document.querySelectorAll('.b')];
const DRA={};['forro-1','forro-2'].forEach(n=>DRA[n]=[...G[3].querySelectorAll('image')].find(i=>i.getAttribute('href').includes('dracula-'+n)));
function velas(t){
  const s=cl((t-SOPLA)/(APAGA-SOPLA));
  LL.forEach((g,i)=>{const muere=t>=APAGA+i*.12;
    g.style.opacity=muere?0:1;
    // Titilan; cuando las soplan se acuestan para la derecha y se achican.
    g.setAttribute('transform','rotate('+(Math.sin(t*9+i*2)*5+s*(66+Math.sin(t*40)*9)).toFixed(1)+') scale('+(1+.07*Math.sin(t*13+i)-.35*s).toFixed(3)+' '+(1+.12*Math.sin(t*11+i*1.7)-.3*s).toFixed(3)+')');
    const u=t-APAGA-i*.12;HU[i].setAttribute('opacity',u>0?Math.max(0,.9-u*1.1):0);HU[i].setAttribute('transform','translate('+(u*16).toFixed(1)+' '+(-u*34).toFixed(1)+')')});
  $('#torta').style.transform='rotate('+(Math.sin(t*2.2)*.8).toFixed(2)+'deg)';
}
function nieve(t,va){
  const z=$('#nieve');z.style.opacity=va?1:0;if(!va)return;
  const g=z.getContext('2d'),ti=[tinta('--fondo'),tinta('--fondo'),tinta('--papel'),tinta('--texto-tenue'),tinta('--marca-rojo')];
  let s=Math.round(t*30)*7919+17,c=0;for(let y=0;y<81;y++)for(let x=0;x<67;x++){s=(s*1103515245+12345)&0x7fffffff;if((s>>8)%3===0)c=(s>>12)%5;g.fillStyle=ti[c];g.fillRect(x,y,1,1)}
}
window.__cuadro=t=>{
  velas(t);$('#velas').style.opacity=t<PRENDE?1:0;
  $('#negro').style.opacity=t<APAGA+.12?0:t<PRENDE?cl((t-APAGA-.12)/.28):0;
  sellar($('#l-sopla'),t,SOPLA_LINEA,-1.5,APAGA+.1);
  const prende=t>=PRENDE&&t<CARTEL;$('#salon').style.opacity=prende?(t<PRENDE+.2&&Math.floor((t-PRENDE)*15)%2?.35:1):0;
  // Entran de a uno y saltan con el pulso del tema.
  G.forEach((g,i)=>{const u=t-PRENDE-.45-i*.16,entra=suave(u/.25);g.style.opacity=u>=0?1:0;
    g.style.transform='translateY('+((1-entra)*90-Math.abs(Math.sin((t-PRENDE)*6.4+i*.9))*17).toFixed(1)+'px) rotate('+(Math.sin((t-PRENDE)*3.2+i*2)*5).toFixed(1)+'deg)'});
  const capa=.12+.3*Math.abs(Math.sin((t-PRENDE)*3.2));DRA['forro-1'].setAttribute('transform','translate(-60 0) scale('+capa+' 1) translate(60 0)');DRA['forro-2'].setAttribute('transform','translate(60 0) scale('+capa+' 1) translate(-60 0)');
  const pa=$('#palanca');pa.setAttribute('transform','rotate('+(t>JUEGAN?Math.round(Math.sin(t*5))*16:0)+' '+pa.dataset.x+' '+pa.dataset.y+')');
  const cv=$('#juego');let va=null;
  for(const x of TOMAS){if(t<x.en-.001||t>=x.en+x.dura-.001)continue;va=x;
    if(cv.width!==x.ancho||cv.height!==x.alto){cv.width=x.ancho;cv.height=x.alto}
    // El bondi es más alto que el tubo: se le corta el cielo.
    cv.style.cssText='left:'+(${TUBO.ancho}-x.w)/2+'px;top:'+(x.y??(x.h>${TUBO.alto}?${TUBO.alto}-x.h:(${TUBO.alto}-x.h)/2))+'px;width:'+x.w+'px;height:'+x.h+'px';
    const h=Math.round((x.desde+t-x.en)*60);while(x.n<h){x.p.paso();x.n++}
    const g=cv.getContext('2d');g.imageSmoothingEnabled=false;x.p.pintar(g)}
  if(!va)cv.style.opacity=0;
  nieve(t,prende&&(!va||t<va.en+.1));
  sellar($('#l-festejar'),t,PRENDE+.25,-2,JUEGAN+.75);sellar($('#l-rato'),t,JUEGAN+.75,-2,CARTEL);
  cierre(t,CARTEL);
};`;

const video = `${T}/video.mp4`;
await grabar({ html: pagina(css, cuerpo, js), local: true, duracion: DURACION, salida: process.env.FOTOS ? (process.env.SALIDA_FOTOS ?? video) : video, antes: (p) => p.evaluate((a) => window.__preparar(a), atlas) });

/* ------------------------------------------------------------------ el sonido */
const ru = await ruidosDeSalon(T);
const soplido = `${T}/soplido.wav`;
await correr(FFMPEG, ['-y', '-f', 'lavfi', '-i', "aevalsrc='0.9*(random(0)*2-1)*sin(PI*min(t/0.75,1))':s=44100:d=0.75", '-af', 'highpass=f=350,lowpass=f=2600', '-ac', '2', soplido]);
const audio = `${T}/audio.m4a`;
await bandaDeSonido({
  golpes: [
    [ru.blip, SOPLA_LINEA, 0.6], [soplido, SOPLA - 0.05, 0.9], [ru.listo, PRENDE, 0.9],
    ...TOMAS.map((x) => [ru.tacho, x.en, 0.3]), ...golpesDelCierre(CARTEL, ru),
  ],
  // Cuando se prende el fichín entra la banda con el mismo tema que venía en 8 bits.
  musica: [{ archivo: `${REPO}/public/audio/fragmentos/la-bestia-pop.mp3`, desde: PRENDE + 0.35, dura: 9.8, sale: 1.4, vol: 1 }],
  duracion: DURACION, salida: audio,
});
await juntarConSonido(video, await conSerie({ serie: 'juegos', reel: DESTINO, responde: [], audio, suena: [[SOPLA, DURACION]], duracion: DURACION }), DESTINO);
console.log(`listo: ${DESTINO} (${DURACION.toFixed(1)} s)`);

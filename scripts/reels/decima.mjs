// Reel — ¿La sacás? (`DIF-13`, `DIF-10`): Adiviná el tema jugado desde el teléfono del que mira.
//
//   npm run reels -- decima DIF-13 la-bestia-pop
//
// Pedido del usuario (2026-12-03): *"no se entiende bien las letras, que quede más claro, el juego estrella es adiviná
// el tema"*. Así que nada de fichín en pixel: letra grande y nítida, la escalera del juego tal como la ve el que juega
// (el casete con su barra y sus marcas), y el que mira juega también. Suena una décima, se le pregunta, medio segundo,
// dos segundos, y se destapa: el tema, su disco y el bicho del bestiario que vive en esa letra. Cierra con INSERT COIN
// tachado, que es lo que el sitio promete: acá no se paga.
//
// El tema tiene que sonar desde la primera décima (hay fragmentos que arrancan callados): se mide antes de grabar.
import { conSerie } from './serie.mjs';
import { CSS_BASE, JS_BASE, cartel, datos, estilosDeTiteres, golpesDelCierre } from './comun.mjs';
import { FFMPEG, REPO, correr, grabar, juntar, trabajo } from './motor.mjs';
import { ruidosDeSalon } from './tubo.mjs';
import { retrato } from '../../src/lib/bestiario/titeres.ts';
import { titereSolo } from '../redes/salida.mjs';
import { spawnSync } from 'node:child_process';

const [DESTINO, SLUG] = process.argv.slice(2);
const tema = datos('cancionero.json').temas.find((t) => t.slug === SLUG);
if (!DESTINO || !tema) throw new Error('Uso: npm run reels -- decima DIF-XX <slug-del-tema>');
const T = trabajo();
const FRAG = `${REPO}/public/audio/fragmentos/${SLUG}.mp3`;

// La primera décima tiene que sonar: si el fragmento arranca callado, el primer escalón es silencio y no hay juego.
const media = spawnSync(FFMPEG, ['-hide_banner', '-t', '0.1', '-i', FRAG, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf-8' }).stderr;
const db = Number((/mean_volume: (-?[\d.]+)/.exec(media) ?? [])[1] ?? -99);
if (db < -35) throw new Error(`${SLUG} arranca callado (${db} dB en la primera décima): elegí otro tema`);

const DISCOS = { gulp: 'Gulp!', oktubre: 'Oktubre', 'un-baion-para-el-ojo-idiota': 'Un baión para el ojo idiota', 'bang-bang-estas-liquidado': '¡Bang! ¡Bang!… estás liquidado',
  'la-mosca-y-la-sopa': 'La mosca y la sopa', 'lobo-suelto': 'Lobo suelto', 'cordero-atado': 'Cordero atado', luzbelito: 'Luzbelito',
  'ultimo-bondi-a-finisterre': 'Último bondi a Finisterre', 'momo-sampler': 'Momo Sampler' };
const bicho = datos('bestiario.json').bestias.find((b) => b.tema === SLUG);
const r = bicho ? retrato(bicho.id) : null;

/** Tres escalones de la escalera del juego (`src/lib/tema/escalera.ts`), y entre uno y otro el que mira piensa. */
const PASOS = [
  { s: 0.1, t: 0.9, rotulo: '0,1' },
  { s: 0.5, t: 3.3, rotulo: '0,5' },
  { s: 2, t: 6.0, rotulo: '2' },
];
const ESPERA = 2.1;
const ERA = PASOS[2].t + PASOS[2].s + ESPERA;
const CARTEL = ERA + 5.4;
const DURACION = CARTEL + 3.2;
/** Las marcas del casete: las seis de la escalera, en raíz para que la décima no quede pegada al cero. */
const MARCAS = [0.1, 0.5, 2, 4, 8, 10];
const pos = (s) => Math.sqrt(s / 10);

/** Si el título entra en un renglón, la tapa y el bicho suben: el nombre de algunos bichos son tres renglones. */
const SUBE = tema.titulo.length <= 10 ? 46 : 0;

const css = `
.cab{position:absolute;left:24px;right:24px;top:86px;display:flex;align-items:center;gap:12px}
.cab img{width:46px;rotate:-4deg}
.cab b{font-family:var(--fuente-lobo-suelto);font-weight:400;font-size:2.05rem;line-height:1;color:var(--cat-mitologia)}
#juego{position:absolute;inset:0}
#tenes{position:absolute;left:0;right:0;top:150px;text-align:center;font-family:var(--fuente-luzbelito);font-size:1.6rem;color:var(--texto-tenue)}
#cuenta{position:absolute;left:0;right:0;top:172px;text-align:center;font-family:var(--fuente-marca-firma);font-size:7rem;line-height:1;color:var(--texto)}
#cuenta small{font-size:2.6rem;margin-left:.08em}
#casete{position:absolute;left:44px;width:272px;top:304px;height:64px;background:var(--papel);border:3px solid var(--papel-borde);rotate:-.8deg}
#lleno{position:absolute;left:0;top:0;bottom:0;width:0;background:var(--cat-mitologia)}
#casete i{position:absolute;top:0;bottom:0;width:2px;background:var(--fondo)}
#aguja{position:absolute;top:-10px;bottom:-10px;width:4px;background:var(--texto);border:1px solid var(--fondo)}
#marcas{position:absolute;left:44px;width:272px;top:380px;height:26px;font-family:var(--fuente-luzbelito);font-size:1.3rem;color:var(--texto-tenue)}
#marcas span{position:absolute;translate:-50% 0}
#marcas span.ahora{color:var(--fondo);background:var(--cat-mitologia);padding:0 5px;border-radius:3px}
#pregunta{position:absolute;left:24px;right:24px;top:428px;text-align:center;font-family:var(--fuente-marca-firma);font-size:2.5rem;line-height:1;color:var(--texto);opacity:0}
#reloj{position:absolute;left:70px;right:70px;top:484px;height:10px;background:var(--borde);opacity:0}
#reloj i{display:block;height:100%;background:var(--texto);width:100%}
#era{position:absolute;left:24px;right:24px;top:132px;opacity:0}
#era .chico{font-family:var(--fuente-luzbelito);font-size:1.6rem;color:var(--texto-tenue)}
#era h2{font-family:${/[Ññ:]/.test(tema.titulo) ? 'var(--fuente-luzbelito)' : 'var(--fuente-marca-firma)'};font-weight:400;font-size:${tema.titulo.length > 18 ? 2.5 : 3.1}rem;line-height:1;color:var(--cat-mitologia);margin:6px 0 10px;text-wrap:balance}
#era .disco{font-family:var(--fuente-luzbelito);font-size:1.5rem;color:var(--texto)}
#tapa{position:absolute;left:28px;top:${330 - SUBE}px;width:118px;height:118px;object-fit:cover;border:3px solid var(--papel);rotate:-3deg;opacity:0}
#bicho{position:absolute;left:172px;top:${322 - SUBE}px;width:140px;opacity:0}
#bicho svg{width:140px;height:96px;display:block}
#bicho p{font-family:var(--fuente-luzbelito);font-size:1.15rem;line-height:1.1;color:var(--texto);text-align:center;margin-top:4px}
#bicho p span{display:block;font-size:.72rem;letter-spacing:.08em;color:var(--texto-tenue)}
#vos{position:absolute;left:24px;right:44px;top:466px;font-family:var(--fuente-luzbelito);font-size:1.55rem;line-height:1.05;color:var(--texto);opacity:0}
${estilosDeTiteres()}
`;

const cuerpo = `
<div class="cab"><img src="/marca/fr.svg" alt=""><b>ADIVINÁ EL TEMA</b></div>
<div id="juego">
  <div id="tenes">SUENAN</div>
  <div id="cuenta"></div>
  <div id="casete"><div id="lleno"></div>${MARCAS.map((s) => `<i style="left:${(pos(s) * 100).toFixed(2)}%"></i>`).join('')}<div id="aguja"></div></div>
  <div id="marcas">${MARCAS.map((s, i) => `<span id="m${i}" style="left:${(pos(s) * 100).toFixed(2)}%">${String(s).replace('.', ',')}</span>`).join('')}</div>
  <div id="pregunta">¿La sacás?</div>
  <div id="reloj"><i></i></div>
</div>
<div id="era">
  <div class="chico">ERA</div>
  <h2>${tema.titulo}</h2>
  <div class="disco">${DISCOS[tema.disco] ?? tema.disco}, ${tema.anio}</div>
</div>
<img id="tapa" src="/tapas/${tema.disco}.jpg" alt="">
${r ? `<div id="bicho"><svg viewBox="${r.caja}" preserveAspectRatio="xMidYMid meet">${titereSolo(r.svg)}</svg><p><span>EN EL BESTIARIO</span>${bicho.nombre}</p></div>` : ''}
<div id="vos">¿En cuántos segundos la sacaste?</div>
${cartel({ titulo: 'Adiviná el tema', fuente: 'var(--fuente-lobo-suelto)', color: 'var(--cat-mitologia)', url: 'fichinricotero.com.ar' })}`;

const js = `
const PASOS=${JSON.stringify(PASOS)}, MARCAS=${JSON.stringify(MARCAS)}, ESPERA=${ESPERA}, ERA=${ERA}, CARTEL=${CARTEL};
const pos=s=>Math.sqrt(s/10);
window.__cuadro=t=>{
  // El escalón vigente: el último que ya empezó, con un respiro antes de sonar para que se lea.
  let k=0;PASOS.forEach((p,i)=>{if(t>=p.t-.45)k=i});
  const enJuego=t<ERA;
  $('#juego').style.opacity=enJuego?1:0;
  const c=$('#cuenta');
  if(k===0&&t<PASOS[0].t){c.style.opacity=1;c.style.transform='rotate(-1.5deg)'}else sellar(c,t,PASOS[k].t-.45,-1.5);c.innerHTML=PASOS[k].rotulo+'<small>s</small>';
  MARCAS.forEach((s,i)=>$('#m'+i).className=s===PASOS[k].s?'ahora':'');
  // Lo que ya sonó del escalón en curso, en la barra del casete.
  let sono=0;if(k>=0){const p=PASOS[k];sono=cl(t-p.t,0,p.s)}
  const x=sono>0?pos(sono):0;
  $('#lleno').style.width=(x*100)+'%';$('#aguja').style.left='calc('+(x*100)+'% - 2px)';
  // Después de cada escalón: la pregunta y un reloj que se achica. El que mira tiene ese rato para decirla.
  let espera=null;PASOS.forEach(p=>{const a=p.t+p.s+.15;if(t>=a&&t<a+ESPERA-.2)espera=[a,a+ESPERA-.2]});
  $('#pregunta').style.opacity=espera?1:0;$('#reloj').style.opacity=espera?1:0;
  if(espera)$('#reloj i').style.width=((1-(t-espera[0])/(espera[1]-espera[0]))*100)+'%';
  // Se destapa: el tema, el disco, la tapa y el bicho que vive en esa letra.
  sellar($('#era'),t,ERA,-1);
  sellar($('#tapa'),t,ERA+.5,-3);
  const b=$('#bicho');if(b)sellar(b,t,ERA+1.2,2);
  ver($('#vos'),t,ERA+2.4);
  // El cierre: el cartel común, con INSERT COIN cruzado en la pantallita (DIF-32).
  cierre(t,CARTEL);
};`;

const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=360,initial-scale=1"><style>${CSS_BASE}${css}</style></head><body>${cuerpo}<script>${JS_BASE}${js}</script></body></html>`;
const video = `${T}/video.mp4`;
await grabar({ html, local: true, duracion: DURACION, salida: video });
if (process.env.FOTOS) process.exit(0);

// El sonido: cada escalón es el mismo archivo del juego, cortado; entre uno y otro, un tic-tac que apura; al destapar,
// el tema desde el principio y sigue bajo el cierre.
const ru = await ruidosDeSalon(T);
const tic = `${T}/tic.wav`;
await correr(FFMPEG, ['-y', '-f', 'lavfi', '-i', "aevalsrc='0.22*(random(0)*2-1)*exp(-t*90)+0.12*sin(2*PI*1800*t)*exp(-t*60)':s=44100:d=0.08", '-ac', '2', tic]);
const golpes = [];
for (const p of PASOS) {
  golpes.push([ru.blip, p.t - 0.4, 0.6]);
  const a = p.t + p.s + 0.15;
  for (let x = a; x < a + ESPERA - 0.25; x += 0.5) golpes.push([tic, x, 0.7]);
}
golpes.push([ru.si, ERA - 0.05, 0.8], ...golpesDelCierre(CARTEL, ru));
const entradas = [...golpes.map(([g]) => g), FRAG];
const capas = golpes.map(([, s, v], i) => { const ms = Math.round(s * 1000); return `[${i + 1}:a]volume=${v},adelay=${ms}|${ms}[g${i}]`; });
const f = golpes.length + 1;
const cortes = PASOS.map((p, i) => { const ms = Math.round(p.t * 1000); return `[f${i}]atrim=0:${p.s},asetpts=PTS-STARTPTS,afade=t=out:st=${Math.max(0, p.s - 0.02)}:d=0.02,adelay=${ms}|${ms}[p${i}]`; });
const dura = Math.min(10, DURACION - ERA - 0.1);
const msEra = Math.round(ERA * 1000);
const entero = `[f${PASOS.length}]atrim=0:${dura},asetpts=PTS-STARTPTS,afade=t=in:d=0.05,afade=t=out:st=${dura - 1.4}:d=1.4,adelay=${msEra}|${msEra}[todo]`;
const etiquetas = [...golpes.map((_, i) => `[g${i}]`), ...PASOS.map((_, i) => `[p${i}]`), '[todo]'];
const filtro = `[${f}:a]asplit=${PASOS.length + 1}${[...PASOS, 0].map((_, i) => `[f${i}]`).join('')};${capas.join(';')};${cortes.join(';')};${entero};`
  + `[0:a]${etiquetas.join('')}amix=inputs=${etiquetas.length + 1}:normalize=0:duration=first,alimiter=limit=0.9:level=disabled,loudnorm=I=-13:TP=-2:LRA=11,aresample=44100,alimiter=limit=0.82:level=disabled[out]`;
const audio = `${T}/audio.m4a`;
await correr(FFMPEG, ['-y', '-f', 'lavfi', '-i', `anullsrc=r=44100:cl=stereo:d=${DURACION}`, ...entradas.flatMap((x) => ['-i', x]), '-filter_complex', filtro, '-map', '[out]', '-ac', '2', '-c:a', 'aac', '-b:a', '192k', audio]);
const suena = [...PASOS.map((p) => [p.t, p.t + p.s]), [ERA, ERA + dura - 1]];
await juntar(video, await conSerie({ serie: 'juegos', reel: DESTINO, responde: [SLUG], audio, suena, duracion: DURACION }), DESTINO);
console.log(`listo: ${DESTINO} (${DURACION.toFixed(1)} s) · ${tema.titulo}`);

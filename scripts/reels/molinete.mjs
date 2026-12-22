// Reel — El molinete (`DIF-18`, la salida de las cuentas, `DIF-03`): un molinete de cancha, dibujado en tinta,
// gira solo, y en cada vuelta pasa un juego. El contador de la caja cuenta como el de un molinete de verdad.
// Es el lema del sitio vuelto cosa: "Entrá, que los molinetes van abiertos" (`D-14`, los molinetes).
//
// No se graba el sitio: se compone de cero con lo que ya está en `public/` (el arte de cada casete del portal) y
// el arte pasa por `conRecorteReal`, como en el portal (si no, sale el dibujo de repuesto). Los títulos salen del catálogo del portal (`JUEGOS`, `LADO_B` de `src/lib/sitio/copy.ts`), no se escriben acá.
// Sin música: el sonido es el clac del molinete, hecho con ffmpeg.
import { CSS_BASE, JS_BASE, cartel } from './comun.mjs';
import { FFMPEG, correr, grabar, trabajo } from './motor.mjs';
import { JUEGOS, LADO_B } from '../../src/lib/sitio/copy.ts';
import { conRecorteReal } from '../../src/lib/sitio/arte.ts';

const DESTINO = process.argv[2];
if (!DESTINO) throw new Error('Uso: npm run reels -- molinete <destino.mp4>');
const T = trabajo();

/** La tinta de cada variante del portal (`sitio.css`, mapa de variantes): solo nombres de token. */
const TINTA = {
  marca: '--marca-rojo',
  historia: '--cat-historia',
  discos: '--cat-discos',
  letras: '--cat-letras',
  mitologia: '--cat-mitologia',
  momo: '--disco-momo-sampler-tinta',
  bang: '--disco-bang-bang-estas-liquidado-tinta',
  baion: '--disco-un-baion-para-el-ojo-idiota-tinta',
  luzbelito: '--disco-luzbelito-tinta',
};

const lectura = LADO_B.filter((c) => /Redondopedia|Bestiario/.test(c.titulo));
const PASAN = [...JUEGOS, ...lectura].map((c, i) => ({ titulo: c.titulo, arte: conRecorteReal(c.arte), tinta: TINTA[c.variante] ?? '--marca-rojo', lee: i >= JUEGOS.length }));

// El reloj: la primera vuelta al segundo y medio, los juegos de a 0,85 s, lo que se lee con más aire.
const VUELTA = 0.32;
const vueltas = [];
let t = 1.5;
for (const p of PASAN) {
  vueltas.push(t);
  t += p.lee ? 1.35 : 0.85;
}
const CARTEL = t + 0.15;
const DURACION = CARTEL + 4.2;
const FIN_JUEGOS = vueltas[JUEGOS.length];

const css = `
#canta{position:absolute;left:96px;right:18px;top:26px;height:44px}
#canta p{position:absolute;font-family:var(--fuente-rotulada);font-size:1.02rem;line-height:1.15;color:var(--texto);opacity:0}
#molinete{position:absolute;left:30px;top:84px;width:300px;height:190px}
#molinete .caja{fill:none;stroke:var(--papel);stroke-width:5}
#molinete .tapa{fill:var(--papel)}
#molinete .brazo{stroke:var(--papel);stroke-width:10;stroke-linecap:square}
#molinete .eje{fill:var(--fondo);stroke:var(--papel);stroke-width:5}
#contador{position:absolute;left:52px;top:214px;font-family:var(--fuente-rotulada);font-size:1.15rem;letter-spacing:.18em;
  color:var(--fondo);background:var(--papel);border:2px solid var(--papel-borde);border-radius:3px;padding:3px 6px 3px 9px;rotate:-1.5deg}
.pasa{position:absolute;left:28px;right:28px;top:300px;height:250px;border:4px solid currentColor;border-radius:3px;
  display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:20px 14px 16px;opacity:0;background:var(--fondo)}
.pasa img{max-height:150px;max-width:220px;object-fit:contain}
.pasa .tit{font-family:var(--fuente-rotulada);font-size:1.45rem;line-height:1.05;text-align:center;text-wrap:balance}
.pasa .lado{position:absolute;top:-13px;left:14px;font-family:var(--fuente-rotulada);font-size:.62rem;letter-spacing:.1em;
  background:var(--fondo);padding:0 6px;border:2px solid currentColor;border-radius:3px}
`;

const tarjetas = PASAN.map((p, i) => `<div class="pasa" id="p${i}" style="color:var(${p.tinta})">
  <span class="lado">${p.lee ? 'LADO B · PARA LEER' : `JUEGO ${i + 1} DE ${JUEGOS.length}`}</span>
  <img src="${p.arte}" alt="">
  <span class="tit">${p.titulo}</span>
</div>`).join('');

// El molinete de frente: la caja, la tapa, y los tres brazos que giran en el eje.
const molinete = `<svg id="molinete" viewBox="0 0 300 190">
  <rect class="caja" x="12" y="40" width="120" height="146"/>
  <rect class="tapa" x="4" y="28" width="136" height="14"/>
  <rect class="tapa" x="132" y="70" width="40" height="16"/>
  <g id="brazos" transform="rotate(0 205 78)">
    <line class="brazo" x1="205" y1="78" x2="292" y2="78"/>
    <line class="brazo" x1="205" y1="78" x2="161.5" y2="2.7"/>
    <line class="brazo" x1="205" y1="78" x2="161.5" y2="153.3"/>
  </g>
  <circle class="eje" cx="205" cy="78" r="17"/>
</svg>`;

const cuerpo = `
<img class="logo" src="/marca/fr.svg" alt="">
<div id="canta"><p id="c1">Los molinetes van abiertos.</p><p id="c2">Cada vuelta, pasa un juego.</p><p id="c3">Y del otro lado, para leer.</p></div>
${molinete}
<div id="contador">0000</div>
${tarjetas}
${cartel({
  titulo: 'Pasá, que está abierto',
  fuente: 'var(--fuente-marca-firma)',
  color: 'var(--marca-rojo)',
  canta: `${JUEGOS.length} juegos, la Redondopedia y un bestiario.`,
  nombra: 'Sobre Patricio Rey y sus Redonditos de Ricota. Gratis, sin cuenta, desde el teléfono, sepas lo que sepas.',
  url: 'fichinricotero.com.ar',
})}`;

const js = `
const V=${JSON.stringify(vueltas)}, G=${VUELTA}, C=${CARTEL};
const brazos=$('#brazos'), cont=$('#contador');
const tarj=[...document.querySelectorAll('.pasa')];
window.__cuadro=t=>{
  // Cada vuelta son 120 grados que arrancan lento y frenan de golpe contra el tope: el clac.
  let giro=0, pasaron=0;
  for(const v of V){ const k=cl((t-v)/G); giro+=120*(k<1?k*k*(3-2*k):1); if(t>=v+G) pasaron++; }
  brazos.setAttribute('transform','rotate('+giro+' 205 78)');
  cont.textContent=String(pasaron).padStart(4,'0');
  // La tarjeta entra de un golpe cuando el brazo hace tope y se queda hasta la vuelta siguiente.
  tarj.forEach((el,i)=>{
    const a=V[i]+G, b=i+1<V.length?V[i+1]+G:C;
    if(t<a||t>=b){el.style.opacity=0;return}
    const k=suave((t-a)/.16);
    el.style.opacity=1;
    el.style.transform='rotate('+((i%2?1.6:-1.4)+(1-k)*3)+'deg) scale('+(1.12-.12*k)+')';
  });
  ver($('#c1'),t,.15,V[0]+.6); ver($('#c2'),t,V[0]+.7,${FIN_JUEGOS}); ver($('#c3'),t,${FIN_JUEGOS}+.05,C);
  $('#cartel').style.opacity=t>=C?1:0;
};`;

const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=360,initial-scale=1"><style>${CSS_BASE}${css}</style></head><body>${cuerpo}<script>${JS_BASE}${js}</script></body></html>`;
const video = `${T}/video.mp4`;
await grabar({ html, local: true, duracion: DURACION, salida: video });

// El sonido: el clac de cada vuelta (hierro contra el tope, con su golpe sordo) y un sello al cartel final.
const clac = `${T}/clac.wav`;
const sello = `${T}/sello.wav`;
await correr(FFMPEG, ['-y', '-f', 'lavfi', '-i', "aevalsrc='0.5*sin(2*PI*2300*t)*exp(-t*80)+0.45*(random(0)*2-1)*exp(-t*260)+0.55*sin(2*PI*120*t)*exp(-t*28)':s=44100:d=0.3", '-ac', '2', clac]);
await correr(FFMPEG, ['-y', '-f', 'lavfi', '-i', "aevalsrc='0.8*sin(2*PI*t*(95-50*t))*exp(-t*9)+0.35*(random(0)*2-1)*exp(-t*60)':s=44100:d=0.5", '-af', 'lowpass=f=1800', '-ac', '2', sello]);
const golpes = [...vueltas.map((v) => [clac, v + VUELTA - 0.01, 0.9]), [sello, CARTEL, 1]];
const capas = golpes.map(([, s, vol], i) => {
  const ms = Math.round(s * 1000);
  return `[${i + 1}:a]volume=${vol},adelay=${ms}|${ms}[g${i}]`;
});
const audio = `${T}/audio.m4a`;
await correr(FFMPEG, ['-y', '-f', 'lavfi', '-i', `anullsrc=r=44100:cl=stereo:d=${DURACION}`, ...golpes.flatMap(([r]) => ['-i', r]),
  '-filter_complex', `${capas.join(';')};[0:a]${golpes.map((_, i) => `[g${i}]`).join('')}amix=inputs=${golpes.length + 1}:normalize=0:duration=first,alimiter=limit=0.95[out]`,
  '-map', '[out]', '-c:a', 'aac', '-b:a', '192k', audio]);
await correr(FFMPEG, ['-y', '-i', video, '-i', audio, '-vf', 'scale=out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', '18', '-c:a', 'aac', '-b:a', '192k',
  '-shortest', '-movflags', '+faststart', DESTINO]);
console.log(`listo: ${DESTINO} (${DURACION.toFixed(1)} s)`);

// Reel — El regalo (`DIF-40`): a las doce del 24, el drácula con tacones abre la capa y adentro hay un paquete.
//
//   npm run reels -- regalo DIF-40
//
// Pedido del usuario (2026-12-24): *"quiero que armes un reel anunciando lo que sale en el release como un regalo del
// dracula con tacones con gorrito navideño"*, *"navidad argentina, nada de nieve ni cosas asi"*. Por eso son las doce, hay
// cañitas voladoras y nada más. Del paquete salen los tres estrenos: el pacman, jugado por su piloto (`regalo/savoy.ts`);
// El impostor, con sus tarjetas; y los otros modos de «Adiviná el tema», con un tema que suena al revés de verdad.
import { existsSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';
import { build } from 'esbuild';
import { cartel, estilosDeTiteres, golpesDelCierre, pagina } from './comun.mjs';
import { correr, FFMPEG, grabar, juntar, REPO, trabajo } from './motor.mjs';
import { conSerie } from './serie.mjs';
import { bandaDeSonido, ruidosDeSalon } from './tubo.mjs';
import { retrato } from '../../src/lib/bestiario/titeres.ts';
import { CASETE as SAVOY } from '../../src/lib/savoy/copy.ts';
import { REPARTO } from '../../src/lib/impostor/copy.ts';
import { MODOS_COPY } from '../../src/lib/tema/variantes/copy.ts';

const DESTINO = process.argv[2];
if (!DESTINO) throw new Error('Uso: npm run reels -- regalo DIF-XX');
const T = trabajo();

/* ------------------------------------------------------------------ el reloj */
const DOCE = 0.7, ABRE = 2.0, REVIENTA = 4.0;
const PACMAN = 4.3, IMPOSTOR = PACMAN + 5.6, MODOS = IMPOSTOR + 4.6, CARTEL = MODOS + 4.6;
const DURACION = CARTEL + 3.9;
/** El pacman: tres pisos, cada uno en el momento en que se las come. [piso, semilla, desde, dura] */
const TOMAS = [[0, 7, 20.3, 2.1], [3, 3, 20.95, 1.8], [2, 7, 20.05, 1.7]].map(([piso, semilla, desde, dura], i, a) => (
  { clip: { piso, semilla }, desde, dura, en: PACMAN + a.slice(0, i).reduce((s, x) => s + x[3], 0) }));

/* ------------------------------------------------------------------ el pacman, para node y para la página */
const comun = { entryPoints: [`${REPO}/scripts/reels/regalo/savoy.ts`], bundle: true, logLevel: 'error', define: { 'import.meta.env': '{}' }, loader: { '.json': 'json' } };
await build({ ...comun, format: 'esm', platform: 'node', outfile: `${T}/node.mjs` });
await build({ ...comun, format: 'iife', globalName: 'SAVOY', platform: 'browser', outfile: `${T}/pagina.js` });
const juego = await import(pathToFileURL(`${T}/node.mjs`).href);
const NOTAS = [];
for (const x of TOMAS) {
  const p = juego.abrir(x.clip);
  for (let i = 1; i <= Math.round((x.desde + x.dura) * 60); i++) {
    const s = i / 60 - x.desde, notas = p.paso();
    if (s >= 0) NOTAS.push(...notas.map(([onda, de, a, arranca, dura, nivel]) => [onda, de, a, x.en + s + arranca, dura, nivel]));
  }
}

/* ------------------------------------------------------------------ el drácula y su gorro */
const dracula = retrato('la-dracula-con-tacones');
const cabeza = /<image href="\/bestiario\/dracula-cabeza\.webp"[^>]*>/.exec(dracula.svg)[0];
const num = (k) => Number(new RegExp(` ${k}="(-?[\\d.]+)"`).exec(cabeza)[1]);
const [hx, hy, hw] = [num('x') + num('width') / 2, num('y'), num('width')];
/** El gorro, en anchos de cabeza: tinta plana y canto grueso, con la punta vencida para un costado. */
const gorro = `<g id="gorro" transform="translate(${hx} ${hy + hw * 0.17}) rotate(-5) scale(${hw})" stroke="var(--fondo)" stroke-width=".022" stroke-linejoin="round">
<path d="M-.4 0C-.38-.3-.2-.54.06-.58C.3-.61.52-.42.6-.1L.5-.06C.44-.2.38-.27.3-.28C.36-.2.4-.1.4 0Z" fill="var(--marca-rojo)"/>
<path d="M.3-.28C.2-.33.1-.34.02-.32M-.2-.12C-.18-.24-.1-.34-.02-.4" fill="none" stroke-width=".016"/>
<path d="M-.47-.03C-.46-.1-.38-.1-.3-.08C-.2-.12-.1-.1 0-.09C.12-.12.2-.1.3-.08C.4-.11.47-.08.47-.01C.48.08.42.11.34.09C.22.12.12.1 0 .1C-.12.12-.22.1-.33.1C-.43.12-.48.06-.47-.03Z" fill="var(--papel)"/>
<path d="M.55-.12C.63-.13.68-.07.67 0C.67.08.6.12.53.1C.46.09.43.02.45-.04C.46-.09.5-.12.55-.12Z" fill="var(--papel)"/></g>`;
const [cx, cy, cw, ch] = dracula.caja.split(' ').map(Number);
const CAJA = [cx, cy - 70, cw, ch + 70];

/* ------------------------------------------------------------------ la pieza */
const JUGADORES = [['Ana', 0], ['Beto', 0], ['Caro', 1]];
const BICHO = 'barbazul';
if (!existsSync(`${REPO}/public/impostor/${BICHO}.webp`)) throw new Error(`falta el retrato de ${BICHO}`);
/** La FR del cierre va con el gorro de la temporada (`D-122`). */
const conGorro = (html) => html.replace('/marca/fr.svg', process.env.MARCA ?? '/marca/navidad/fr.svg');
const modos = Object.values(MODOS_COPY).map((m) => m.titulo);

const css = `
${estilosDeTiteres()}
.pix{position:absolute;image-rendering:pixelated}
#cielo{inset:0;width:360px;height:640px}
#reloj{left:90px;top:88px;width:180px;height:60px;z-index:4}
#dra{transform-origin:50% 100%;position:absolute;left:0;top:0;width:360px;height:640px;overflow:visible}
#piso{position:absolute;left:0;right:0;top:604px;bottom:0;background:var(--borde)}
#paquete{position:absolute;left:118px;top:428px;width:124px;height:116px;overflow:visible;z-index:6;opacity:0}
.linea{position:absolute;left:168px;translate:-50% 0;white-space:nowrap;text-align:center;background:var(--papel);color:var(--fondo);padding:8px 12px 9px;border-radius:2px;font-family:var(--fuente-luzbelito);font-size:1.12rem;line-height:1.1;opacity:0;z-index:10}
.parte{position:absolute;inset:0;background:var(--fondo);opacity:0;z-index:8}
.parte h2{position:absolute;left:18px;top:90px;font-weight:400;line-height:1;white-space:nowrap;background:var(--fondo);border:3px solid currentColor;border-radius:3px;padding:6px 10px 7px;rotate:-1.2deg;z-index:3}
.sello.nuevo{background:var(--papel);color:var(--fondo);border-color:var(--fondo);font-size:.95rem;right:20px;top:120px;z-index:5}
#p-impostor .nuevo,#p-modos .nuevo{top:134px}
#savoy{left:28px;top:140px;width:304px;height:336px;outline:4px solid var(--papel)}
.tarjeta{position:absolute;width:176px;height:248px;background:var(--papel);color:var(--fondo);border:3px solid var(--papel-borde);border-radius:3px;padding:12px 10px;text-align:center;opacity:0}
.tarjeta small{display:block;text-align:left;font-family:var(--fuente-rotulada);font-size:.95rem;border-bottom:2px dashed var(--papel-borde);padding-bottom:7px}
.tarjeta img{display:block;width:142px;height:142px;object-fit:contain;margin:8px auto 4px}
.tarjeta b{font-family:var(--fuente-rotulada);font-weight:400;font-size:1.15rem;line-height:1.1}
.tarjeta.impostor b{display:block;font-size:1.85rem;margin-top:46px}
.modo{position:absolute;left:30px;width:276px;height:50px;border:3px solid var(--cat-mitologia);border-radius:3px;background:var(--fondo);color:var(--texto);font-family:var(--fuente-luzbelito);font-size:1.4rem;line-height:44px;padding-left:16px;opacity:0}
.modo.va{background:var(--cat-mitologia);color:var(--fondo)}
`;
const cuerpo = `
<canvas class="pix" id="cielo" width="120" height="213"></canvas><div id="piso"></div>
<canvas class="pix" id="reloj" width="60" height="20"></canvas>
<svg id="dra" viewBox="${CAJA.join(' ')}" preserveAspectRatio="xMidYMax meet"><g>${dracula.svg}${gorro}</g></svg>
<svg id="paquete" viewBox="0 0 150 140"><g stroke="var(--fondo)" stroke-width="4" stroke-linejoin="round">
<path d="M12 50L139 46L142 134L9 137Z" fill="var(--papel)"/><path d="M4 32L146 28L147 54L5 58Z" fill="var(--papel)"/>
<path d="M64 30L86 29L88 136L65 136Z" fill="var(--marca-rojo)"/><path d="M75 30C52 34 28 26 34 11C40-3 66 8 75 28C84 6 110-6 116 9C122 25 98 34 75 30Z" fill="var(--marca-rojo)"/><path d="M66 20L85 19L87 36L64 37Z" fill="var(--marca-rojo)"/></g></svg>
<p class="linea" id="l-trajo" style="top:148px;left:180px;font-size:1.6rem">El drácula cayó<br>con un regalo.</p><p class="linea" id="l-abri" style="top:176px;left:180px;font-size:2rem">Abrilo.</p>
<section class="parte" id="p-pacman" style="color:var(--acento-2)"><h2 style="font-family:var(--fuente-marca-firma);font-size:1.22rem">${SAVOY.titulo}</h2><div class="sello nuevo">Nuevo</div><canvas class="pix" id="savoy" width="${juego.ANCHO}" height="${juego.ALTO}"></canvas></section>
<p class="linea" id="l-pacman" style="top:478px">${SAVOY.baja}</p>
<section class="parte" id="p-impostor" style="color:var(--cat-historia)"><h2 style="font-family:var(--fuente-marca-firma);font-size:2.05rem">El impostor</h2><div class="sello nuevo">Nuevo</div>
${JUGADORES.map(([n, imp], i) => `<div class="tarjeta${imp ? ' impostor' : ''}" id="c${i}" style="left:${[18, 84, 150][i]}px;top:${[172, 196, 220][i]}px"><small>${n}</small>${imp ? `<b>${REPARTO.impostor}</b>` : `<img src="/impostor/${BICHO}.webp" alt=""><b>Barbazul</b>`}</div>`).join('')}</section>
<p class="linea" id="l-impostor" style="top:478px">Uno no sabe nada.</p>
<section class="parte" id="p-modos" style="color:var(--cat-mitologia)"><h2 style="font-family:var(--fuente-lobo-suelto);font-size:2rem">ADIVINÁ EL TEMA</h2><div class="sello nuevo">5 modos más</div>
${modos.map((m, i) => `<div class="modo" id="m${i}" style="top:${172 + i * 58}px">${m}</div>`).join('')}</section>
<p class="linea" id="l-modos" style="top:478px">${MODOS_COPY.reves.canta}</p>
${conGorro(cartel({ titulo: 'Feliz Navidad', fuente: 'var(--fuente-marca-firma)', color: 'var(--marca-rojo)', canta: 'Abrilo, que es tuyo.', url: 'fichinricotero.com.ar' }))}
<script>${readFileSync(`${T}/pagina.js`, 'utf-8').replaceAll('</script', '<\\/script')}</script>`;

const js = `
const TOMAS=${JSON.stringify(TOMAS)},DOCE=${DOCE},ABRE=${ABRE},REVIENTA=${REVIENTA},PACMAN=${PACMAN},IMPOSTOR=${IMPOSTOR},MODOS=${MODOS},CARTEL=${CARTEL};
window.__preparar=()=>{for(const x of TOMAS){x.p=SAVOY.abrir(x.clip);x.n=0;while(x.n<Math.round(x.desde*60)){x.p.paso();x.n++}}};
const dra=$('#dra');const P={};['mandibula','boca','forro-1','forro-2'].forEach(n=>P[n]=[...dra.querySelectorAll('image')].find(i=>i.getAttribute('href').includes('dracula-'+n)));
/* Las cañitas voladoras: suben, revientan en pixeles y caen. [cuándo revienta, x, y, tinta] */
const CANITAS=[[.05,22,40,'--acento-2'],[DOCE,96,30,'--marca-rojo'],[DOCE+.3,24,62,'--papel'],[DOCE+.7,102,72,'--acento-2'],[DOCE+1.15,18,34,'--marca-rojo'],[ABRE+.1,100,40,'--papel'],[ABRE+.6,20,74,'--acento-2'],[ABRE+1.1,98,60,'--marca-rojo'],[ABRE+1.6,28,30,'--papel']];
function cielo(t){
  const g=$('#cielo').getContext('2d');g.clearRect(0,0,120,213);
  for(const [r,x,y,c] of CANITAS){
    const u=t-r;g.fillStyle=tinta(c);
    if(u<0&&u>-.45){const yy=y+Math.round(-u*220);for(let k=0;k<5;k++)g.fillRect(x+(k%2),yy+k*3,1,2)}
    if(u>=0&&u<1){const R=4+20*(1-Math.pow(1-Math.min(1,u*1.6),3));
      for(let k=0;k<12;k++){if(u>.6&&(k+Math.floor(u*20))%2)continue;const a=k*Math.PI/6;
        for(const q of [1,.62]){const s=u<.5?2:1;g.fillRect(Math.round(x+Math.cos(a)*R*q),Math.round(y+Math.sin(a)*R*q+u*u*14),s,s)}}}
  }
}
function reloj(t){
  const lz=$('#reloj'),g=lz.getContext('2d');g.clearRect(0,0,60,20);lz.style.opacity=t<REVIENTA?1:0;
  const s=t<DOCE?'23:59':'00:00';if(t>=DOCE&&t<DOCE+.6&&Math.floor((t-DOCE)*10)%2)return;
  letrasPx(g,s,Math.round((60-anchoPx(s,2))/2),3,2,tinta(t<DOCE?'--texto-tenue':'--acento-2'));
}
function elDracula(t){
  const a=t<ABRE?.06:.06+.94*suave((t-ABRE)/.28),ala=t>=ABRE?Math.sin((t-ABRE)*5.2)*.03:0;
  P['forro-1'].setAttribute('transform','translate(-60 0) scale('+(a+ala)+' 1) translate(60 0)');
  P['forro-2'].setAttribute('transform','translate(60 0) scale('+(a-ala)+' 1) translate(-60 0)');
  const boca=t>DOCE+.1&&t<ABRE+.9?Math.max(0,Math.sin(t*15))*9:0;
  P.mandibula.setAttribute('transform','translate(0 '+boca+')');
  P.boca.setAttribute('transform','translate(0 '+(boca*.6-459)+') scale(1 '+(1+boca/14)+') translate(0 459)');
  const cerca=1.25-.25*suave((t-ABRE+.08)/.24);dra.style.transform='scale('+cerca.toFixed(3)+') translateY('+(-Math.abs(Math.sin(t*3.4))*5).toFixed(1)+'px) rotate('+(Math.sin(t*2.1)*1.3).toFixed(2)+'deg)';
}
const parte=(id,t,a,b)=>$(id).style.opacity=t>=a-.001&&t<b-.001?1:0;
window.__cuadro=t=>{
  cielo(t);reloj(t);elDracula(t);
  const q=$('#paquete'),u=t-ABRE-.15;
  if(u<0||t>=PACMAN)q.style.opacity=0;else{
    const cae=suave(u/.2),tiembla=t>ABRE+1.1?Math.sin(t*48)*(2+4*cl((t-ABRE-1.1)/.9)):0,crece=t>REVIENTA?1+9*Math.pow((t-REVIENTA)/(PACMAN-REVIENTA),2):1;
    q.style.opacity=1;q.style.transform='translateY('+((1-cae)*-60).toFixed(1)+'px) rotate('+tiembla.toFixed(1)+'deg) scale('+((.6+.4*cae)*crece).toFixed(3)+')';
  }
  const l=$('#l-trajo');if(t<ABRE-.05){l.style.opacity=1;l.style.transform='rotate(-2deg)'}else l.style.opacity=0;
  sellar($('#l-abri'),t,ABRE+.6,-2,REVIENTA);
  parte('#p-pacman',t,PACMAN,IMPOSTOR);parte('#p-impostor',t,IMPOSTOR,MODOS);parte('#p-modos',t,MODOS,CARTEL);
  [['#p-pacman',PACMAN],['#p-impostor',IMPOSTOR],['#p-modos',MODOS]].forEach(([p,a])=>sellar($(p+' .nuevo'),t,a+.35,-5));
  sellar($('#l-pacman'),t,PACMAN+.5,-1.5,IMPOSTOR);sellar($('#l-impostor'),t,IMPOSTOR+2.5,1.2,MODOS);sellar($('#l-modos'),t,MODOS+2.1,-1.5,CARTEL);
  for(const x of TOMAS){if(t<x.en-.001||t>=x.en+x.dura-.001)continue;const h=Math.round((x.desde+t-x.en)*60);while(x.n<h){x.p.paso();x.n++}const g=$('#savoy').getContext('2d');g.imageSmoothingEnabled=false;x.p.pintar(g)}
  [0,1,2].forEach(i=>sellar($('#c'+i),t,IMPOSTOR+.25+i*.85,[-5,-1,3][i]));
  for(let i=0;i<5;i++){const m=$('#m'+i),a=MODOS+.25+i*.3;sellar(m,t,a,i%2?.8:-.8);m.className='modo'+(i===0&&t>=MODOS+1.95?' va':'')}
  cierre(t,CARTEL);
};`;

const video = `${T}/video.mp4`;
await grabar({ html: pagina(css, cuerpo, js), local: true, duracion: DURACION, salida: process.env.FOTOS ? (process.env.SALIDA_FOTOS ?? video) : video, antes: (p) => p.evaluate(() => window.__preparar()) });

/* ------------------------------------------------------------------ el sonido */
function efectos(ruta) {
  const HZ = 44100, pcm = new Float32Array(Math.ceil(DURACION * HZ));
  for (const [onda, de, a, en, dura, nivel] of NOTAS) {
    let fase = 0;
    const ataque = Math.min(0.005, dura / 3), tope = Math.min(IMPOSTOR * HZ, pcm.length);
    for (let i = 0, k = Math.round(en * HZ); i < dura * HZ && k < tope; i++, k++) {
      const u = i / HZ;
      fase = (fase + (de * (a / de) ** (u / dura)) / HZ) % 1;
      const w = onda === 'square' ? (fase < 0.5 ? 1 : -1) : onda === 'sawtooth' ? 2 * fase - 1 : onda === 'triangle' ? 1 - 4 * Math.abs(fase - 0.5) : Math.sin(2 * Math.PI * fase);
      pcm[k] += w * 0.22 * (u < ataque ? (nivel * u) / ataque : nivel * (0.0001 / nivel) ** ((u - ataque) / (dura - ataque)));
    }
  }
  const b = Buffer.alloc(44 + pcm.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + pcm.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(HZ, 24); b.writeUInt32LE(HZ * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(pcm.length * 2, 40);
  pcm.forEach((v, i) => b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), 44 + i * 2));
  writeFileSync(ruta, b);
  return ruta;
}
const ru = await ruidosDeSalon(T);
const pum = `${T}/pum.wav`, reves = `${T}/reves.wav`;
await correr(FFMPEG, ['-y', '-f', 'lavfi', '-i', "aevalsrc='0.55*(random(0)*2-1)*exp(-t*11)+0.4*sin(2*PI*70*t)*exp(-t*9)':s=44100:d=0.6", '-ac', '2', pum]);
// «Al revés», como en el juego: un tema dado vuelta. No se dice cuál es.
await correr(FFMPEG, ['-y', '-i', `${REPO}/public/audio/fragmentos/jijiji.mp3`, '-t', '3', '-af', 'areverse', '-ac', '2', reves]);
const SUENA = MODOS + 1.95;
const audio = `${T}/audio.m4a`;
await bandaDeSonido({
  golpes: [
    [efectos(`${T}/efectos.wav`), 0, 0.9],
    ...[0.05, DOCE, DOCE + 0.3, DOCE + 0.7, DOCE + 1.15, ABRE + 0.6, ABRE + 1.1, ABRE + 1.6].map((s, i) => [pum, s, i === 1 ? 0.9 : 0.45]),
    [ru.listo, ABRE, 0.8], [ru.blip, ABRE + 0.6, 0.7], [pum, REVIENTA + 0.15, 1], [ru.tacho, IMPOSTOR, 0.5], [ru.tacho, MODOS, 0.5], [ru.tacho, CARTEL, 0.5],
    [ru.blip, IMPOSTOR + 0.25, 0.7], [ru.blip, IMPOSTOR + 1.1, 0.7], [ru.no, IMPOSTOR + 1.95, 0.9],
    ...modos.map((_, i) => [ru.blip, MODOS + 0.25 + i * 0.3, 0.6]), ...golpesDelCierre(CARTEL, ru),
  ],
  musica: [{ archivo: reves, desde: SUENA, dura: CARTEL - SUENA - 0.05, sale: 0.1, vol: 0.9 }],
  duracion: DURACION, salida: audio,
});
// Donde suena el juego o el tema al revés, el 8 bits de la serie se calla.
await juntar(video, await conSerie({ serie: 'juegos', reel: DESTINO, responde: ['jijiji'], audio, suena: [[PACMAN, IMPOSTOR], [SUENA, CARTEL]], duracion: DURACION }), DESTINO);
console.log(`listo: ${DESTINO} (${DURACION.toFixed(1)} s)`);

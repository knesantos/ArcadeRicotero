// Reel — El regalo (`DIF-40`): el drácula con tacones abre la capa y adentro hay un paquete.
//
//   npm run reels -- regalo DIF-40
//
// Pedido del usuario (2026-12-24): *"quiero que armes un reel anunciando lo que sale en el release como un regalo del
// dracula con tacones con gorrito navideño"*, *"navidad argentina, nada de nieve ni cosas asi"*. Por eso hay
// cañitas voladoras y nada más. No espera a las doce (*"no hace falta esperar a las 00"*): sale con el release. Del paquete salen los tres estrenos: el pacman, jugado por su piloto (`regalo/savoy.ts`);
// El impostor, con sus tarjetas; y los otros modos de «Adiviná el tema», con un tema que suena al revés de verdad y, después,
// «Pasá el teléfono» jugado: suena, uno toca su número y la pregunta queda abierta (pedido del usuario, 2026-12-24).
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
import { MESA as MESA_COPY, MODOS_COPY } from '../../src/lib/tema/variantes/copy.ts';

const DESTINO = process.argv[2];
if (!DESTINO) throw new Error('Uso: npm run reels -- regalo DIF-XX');
const T = trabajo();

/* ------------------------------------------------------------------ los tiempos */
const SALUDA = 0.3, ABRE = 1.6, REVIENTA = 3.5;
const PACMAN = REVIENTA + 0.3, IMPOSTOR = PACMAN + 5.6, MODOS = IMPOSTOR + 4.6, MESA = MODOS + 4.5, CARTEL = MESA + 4.6;
/** Adentro de «Pasá el teléfono»: cuándo larga la cinta, cuándo toca el 3 y cuándo aparece la hoja donde escribe. */
const LARGA = MESA + 0.75, TOCA = LARGA + 1.75, HOJA = TOCA + 0.4;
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
/** Los cuatro de la mesa, con las tintas del juego (`variantes.css`) y los puntos que llevan. */
const JUGAN = [['--cat-mitologia', 2], ['--disco-un-baion-para-el-ojo-idiota-tinta', 4], ['--cat-historia', 4], ['--disco-gulp-apoyo', 1]];
const BICHO = 'barbazul';
if (!existsSync(`${REPO}/public/impostor/${BICHO}.webp`)) throw new Error(`falta el retrato de ${BICHO}`);
/** La FR del cierre va con el gorro de la temporada (`D-123`). */
const conGorro = (html) => html.replace('/marca/fr.svg', process.env.MARCA ?? '/marca/navidad/fr.svg');
const modos = Object.values(MODOS_COPY).map((m) => m.titulo);

const css = `
${estilosDeTiteres()}
.pix{position:absolute;image-rendering:pixelated}
#cielo{inset:0;width:360px;height:640px}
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
#p-mesa{color:var(--cat-mitologia)}
#p-mesa h2{font-family:var(--fuente-luzbelito);font-size:1.72rem}
#p-mesa .nuevo{top:134px}
.boton{position:absolute;width:138px;height:100px;border:5px solid var(--jug);border-radius:10px;background:var(--fondo);color:var(--jug);display:grid;place-content:center;justify-items:center;gap:6px}
.boton b{font:400 3.4rem/1 var(--fuente-rotulada)}.boton span{display:flex;gap:4px}.boton i{width:11px;height:11px;border:2px solid currentColor;border-radius:2px}.boton i.l{background:currentColor}
.boton.vivo{background:var(--jug);color:var(--fondo)}.boton.toco{background:var(--papel);border-color:var(--papel);color:var(--fondo)}
#medio{position:absolute;left:24px;width:284px;top:288px;text-align:center;color:var(--texto);font:400 1.35rem/44px var(--fuente-rotulada)}
#hoja{position:absolute;left:22px;top:196px;width:288px;height:216px;box-sizing:border-box;border:5px solid var(--jug);border-radius:10px;background:var(--fondo);padding:18px 16px;opacity:0;z-index:4}
#hoja h3{margin:0 0 16px;font:400 1.3rem/1.2 var(--fuente-rotulada);color:var(--jug);white-space:nowrap}
#hoja .mecha{height:22px;background:var(--papel);border:2px solid var(--papel-borde);rotate:-.5deg;overflow:hidden}#fuego{height:100%;background:var(--jug);transform-origin:0 50%}
#hoja p{margin:10px 0 14px;color:var(--texto-tenue);font-size:1.05rem}#hoja .caja{height:46px;border:3px solid var(--borde);border-radius:3px;padding:8px 10px;box-sizing:border-box}#cursor{width:3px;height:25px;background:var(--texto)}
.modo.va{background:var(--cat-mitologia);color:var(--fondo)}
`;
const cuerpo = `
<canvas class="pix" id="cielo" width="120" height="213"></canvas><div id="piso"></div>
<svg id="dra" viewBox="${CAJA.join(' ')}" preserveAspectRatio="xMidYMax meet"><g>${dracula.svg}${gorro}</g></svg>
<svg id="paquete" viewBox="0 0 150 140"><g stroke="var(--fondo)" stroke-width="4" stroke-linejoin="round">
<path d="M12 50L139 46L142 134L9 137Z" fill="var(--papel)"/><path d="M4 32L146 28L147 54L5 58Z" fill="var(--papel)"/>
<path d="M64 30L86 29L88 136L65 136Z" fill="var(--marca-rojo)"/><path d="M75 30C52 34 28 26 34 11C40-3 66 8 75 28C84 6 110-6 116 9C122 25 98 34 75 30Z" fill="var(--marca-rojo)"/><path d="M66 20L85 19L87 36L64 37Z" fill="var(--marca-rojo)"/></g></svg>
<p class="linea" id="l-trajo" style="top:104px;left:180px;font-size:1.9rem">Te trajimos<br>un regalo.</p><p class="linea" id="l-abri" style="top:124px;left:180px;font-size:2.2rem">Abrilo.</p>
<section class="parte" id="p-pacman" style="color:var(--acento-2)"><h2 style="font-family:var(--fuente-marca-firma);font-size:1.22rem">${SAVOY.titulo}</h2><div class="sello nuevo">Nuevo</div><canvas class="pix" id="savoy" width="${juego.ANCHO}" height="${juego.ALTO}"></canvas></section>
<p class="linea" id="l-pacman" style="top:478px">${SAVOY.baja}</p>
<section class="parte" id="p-impostor" style="color:var(--cat-historia)"><h2 style="font-family:var(--fuente-marca-firma);font-size:2.05rem">El impostor</h2><div class="sello nuevo">Nuevo</div>
${JUGADORES.map(([n, imp], i) => `<div class="tarjeta${imp ? ' impostor' : ''}" id="c${i}" style="left:${[18, 84, 150][i]}px;top:${[172, 196, 220][i]}px"><small>${n}</small>${imp ? `<b>${REPARTO.impostor}</b>` : `<img src="/impostor/${BICHO}.webp" alt=""><b>Barbazul</b>`}</div>`).join('')}</section>
<p class="linea" id="l-impostor" style="top:478px">Uno no sabe nada.</p>
<section class="parte" id="p-modos" style="color:var(--cat-mitologia)"><h2 style="font-family:var(--fuente-lobo-suelto);font-size:2rem">ADIVINÁ EL TEMA</h2><div class="sello nuevo">5 modos más</div>
${modos.map((m, i) => `<div class="modo" id="m${i}" style="top:${172 + i * 58}px">${m}</div>`).join('')}</section>
<p class="linea" id="l-modos" style="top:478px">${MODOS_COPY.reves.canta}</p>
<section class="parte" id="p-mesa"><h2>${MODOS_COPY.mesa.titulo}</h2><div class="sello nuevo">De 2 a 6</div>
${JUGAN.map(([tinta, puntos], i) => `<div class="boton" id="b${i}" style="--jug:var(${tinta});left:${i % 2 ? 170 : 24}px;top:${i < 2 ? 182 : 338}px;rotate:${i < 2 ? 180 : 0}deg"><b>${i + 1}</b><span>${[0, 1, 2, 3, 4].map((k) => `<i${k < puntos ? ' class="l"' : ''}></i>`).join('')}</span></div>`).join('')}
<div id="medio"></div><div id="hoja" style="--jug:var(${JUGAN[2][0]})"><h3>${MESA_COPY.cual(3)}</h3><div class="mecha"><div id="fuego"></div></div><p id="resta"></p><div class="caja"><div id="cursor"></div></div></div></section>
<p class="linea" id="l-mesa" style="top:478px;font-size:.96rem">${MODOS_COPY.mesa.canta}</p>
${conGorro(cartel({ titulo: 'Feliz Navidad', fuente: 'var(--fuente-marca-firma)', color: 'var(--marca-rojo)', canta: 'Abrilo, que es tuyo.', url: 'fichinricotero.com.ar' }))}
<script>${readFileSync(`${T}/pagina.js`, 'utf-8').replaceAll('</script', '<\\/script')}</script>`;

const js = `
const TEXTO=${JSON.stringify({ atentos: MESA_COPY.atentos, toca: MESA_COPY.toca, quedan: MESA_COPY.quedan('#') })};
const TOMAS=${JSON.stringify(TOMAS)},SALUDA=${SALUDA},ABRE=${ABRE},REVIENTA=${REVIENTA},PACMAN=${PACMAN},IMPOSTOR=${IMPOSTOR},MODOS=${MODOS},MESA=${MESA},LARGA=${LARGA},TOCA=${TOCA},HOJA=${HOJA},CARTEL=${CARTEL};
window.__preparar=()=>{for(const x of TOMAS){x.p=SAVOY.abrir(x.clip);x.n=0;while(x.n<Math.round(x.desde*60)){x.p.paso();x.n++}}};
const dra=$('#dra');const P={};['mandibula','boca','forro-1','forro-2'].forEach(n=>P[n]=[...dra.querySelectorAll('image')].find(i=>i.getAttribute('href').includes('dracula-'+n)));
/* Las cañitas voladoras: suben, revientan en pixeles y caen. [cuándo revienta, x, y, tinta] */
const CANITAS=[[.05,22,40,'--acento-2'],[SALUDA,96,30,'--marca-rojo'],[SALUDA+.3,24,62,'--papel'],[SALUDA+.7,102,72,'--acento-2'],[SALUDA+1.15,18,34,'--marca-rojo'],[ABRE+.1,100,40,'--papel'],[ABRE+.6,20,74,'--acento-2'],[ABRE+1.1,98,60,'--marca-rojo'],[ABRE+1.6,28,30,'--papel']];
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
function elDracula(t){
  const a=t<ABRE?.06:.06+.94*suave((t-ABRE)/.28),ala=t>=ABRE?Math.sin((t-ABRE)*5.2)*.03:0;
  P['forro-1'].setAttribute('transform','translate(-60 0) scale('+(a+ala)+' 1) translate(60 0)');
  P['forro-2'].setAttribute('transform','translate(60 0) scale('+(a-ala)+' 1) translate(-60 0)');
  const boca=t>SALUDA+.1&&t<ABRE+.9?Math.max(0,Math.sin(t*15))*9:0;
  P.mandibula.setAttribute('transform','translate(0 '+boca+')');
  P.boca.setAttribute('transform','translate(0 '+(boca*.6-459)+') scale(1 '+(1+boca/14)+') translate(0 459)');
  const cerca=1.25-.25*suave((t-ABRE+.08)/.24);dra.style.transform='scale('+cerca.toFixed(3)+') translateY('+(-Math.abs(Math.sin(t*3.4))*5).toFixed(1)+'px) rotate('+(Math.sin(t*2.1)*1.3).toFixed(2)+'deg)';
}
const parte=(id,t,a,b)=>$(id).style.opacity=t>=a-.001&&t<b-.001?1:0;
/* Suena, los cuatro se prenden, el 3 baja el dedo y la cinta se frena: le toca decir cuál es. */
function laMesa(t){
  for(let i=0;i<4;i++){const b=$('#b'+i),suena=t>=LARGA&&t<TOCA,el=i===2&&t>=TOCA;b.className='boton'+(suena?' vivo':'')+(el?' toco':'');
    b.style.transform=el?'scale('+(1.12-.2*suave((t-TOCA)/.12)).toFixed(3)+')':suena?'scale('+(1+.02*Math.sin((t-LARGA)*16+i)).toFixed(3)+')':'';b.style.opacity=t>=HOJA?0:1}
  $('#medio').textContent=t<LARGA?TEXTO.atentos:t<TOCA?TEXTO.toca:'';
  sellar($('#hoja'),t,HOJA,-1);
  const f=20-Math.max(0,t-HOJA);$('#fuego').style.transform='scaleX('+(f/20).toFixed(3)+')';$('#resta').textContent=TEXTO.quedan.replace('#',Math.ceil(f));
  $('#cursor').style.opacity=Math.floor((t-HOJA)*2.4)%2?0:1;
}
window.__cuadro=t=>{
  cielo(t);elDracula(t);
  const q=$('#paquete'),u=t-ABRE-.15;
  if(u<0||t>=PACMAN)q.style.opacity=0;else{
    const cae=suave(u/.2),tiembla=t>ABRE+1.1?Math.sin(t*48)*(2+4*cl((t-ABRE-1.1)/.9)):0,crece=t>REVIENTA?1+9*Math.pow((t-REVIENTA)/(PACMAN-REVIENTA),2):1;
    q.style.opacity=1;q.style.transform='translateY('+((1-cae)*-60).toFixed(1)+'px) rotate('+tiembla.toFixed(1)+'deg) scale('+((.6+.4*cae)*crece).toFixed(3)+')';
  }
  const l=$('#l-trajo');if(t<ABRE-.05){l.style.opacity=1;l.style.transform='rotate(-2deg)'}else l.style.opacity=0;
  sellar($('#l-abri'),t,ABRE+.6,-2,REVIENTA);
  parte('#p-pacman',t,PACMAN,IMPOSTOR);parte('#p-impostor',t,IMPOSTOR,MODOS);parte('#p-modos',t,MODOS,MESA);parte('#p-mesa',t,MESA,CARTEL);laMesa(t);
  [['#p-pacman',PACMAN],['#p-impostor',IMPOSTOR],['#p-modos',MODOS],['#p-mesa',MESA]].forEach(([p,a])=>sellar($(p+' .nuevo'),t,a+.35,-5));
  sellar($('#l-pacman'),t,PACMAN+.5,-1.5,IMPOSTOR);sellar($('#l-impostor'),t,IMPOSTOR+2.5,1.2,MODOS);sellar($('#l-modos'),t,MODOS+2.1,-1.5,MESA-.6);sellar($('#l-mesa'),t,LARGA+.3,-1.2,CARTEL);
  for(const x of TOMAS){if(t<x.en-.001||t>=x.en+x.dura-.001)continue;const h=Math.round((x.desde+t-x.en)*60);while(x.n<h){x.p.paso();x.n++}const g=$('#savoy').getContext('2d');g.imageSmoothingEnabled=false;x.p.pintar(g)}
  [0,1,2].forEach(i=>sellar($('#c'+i),t,IMPOSTOR+.25+i*.85,[-5,-1,3][i]));
  for(let i=0;i<5;i++){const m=$('#m'+i),a=MODOS+.25+i*.3;sellar(m,t,a,i%2?.8:-.8);m.className='modo'+((i===0&&t>=MODOS+1.95&&t<MESA-.6)||(i===4&&t>=MESA-.6)?' va':'')}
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
// «Pasá el teléfono» suena derecho, hasta que el 3 toca. Tampoco se dice cuál es.
const ENLAMESA = 'mi-perro-dinamita';
const SUENA = MODOS + 1.95;
const audio = `${T}/audio.m4a`;
await bandaDeSonido({
  golpes: [
    [efectos(`${T}/efectos.wav`), 0, 0.9],
    ...[0.05, SALUDA, SALUDA + 0.3, SALUDA + 0.7, SALUDA + 1.15, ABRE + 0.6, ABRE + 1.1, ABRE + 1.6].map((s, i) => [pum, s, i === 1 ? 0.9 : 0.45]),
    [ru.listo, ABRE, 0.8], [ru.blip, ABRE + 0.6, 0.7], [pum, REVIENTA + 0.15, 1], [ru.tacho, IMPOSTOR, 0.5], [ru.tacho, MODOS, 0.5], [ru.blip, MESA - 0.6, 0.7], [ru.tacho, MESA, 0.5], [ru.blip, MESA + 0.3, 0.6], [pum, TOCA, 0.8], [ru.si, HOJA, 0.7], [ru.tacho, CARTEL, 0.5],
    [ru.blip, IMPOSTOR + 0.25, 0.7], [ru.blip, IMPOSTOR + 1.1, 0.7], [ru.no, IMPOSTOR + 1.95, 0.9],
    ...modos.map((_, i) => [ru.blip, MODOS + 0.25 + i * 0.3, 0.6]), ...golpesDelCierre(CARTEL, ru),
  ],
  musica: [{ archivo: reves, desde: SUENA, dura: MESA - 0.65 - SUENA, sale: 0.1, vol: 0.9 }, { archivo: `${REPO}/public/audio/fragmentos/${ENLAMESA}.mp3`, desde: LARGA, dura: TOCA - LARGA, sale: 0.03, vol: 0.9 }],
  duracion: DURACION, salida: audio,
});
// Donde suena el juego o el tema al revés, el 8 bits de la serie se calla.
await juntar(video, await conSerie({ serie: 'juegos', reel: DESTINO, responde: ['jijiji', ENLAMESA], audio, suena: [[PACMAN, IMPOSTOR], [SUENA, MESA - 0.65], [LARGA, HOJA]], duracion: DURACION }), DESTINO);
console.log(`listo: ${DESTINO} (${DURACION.toFixed(1)} s)`);

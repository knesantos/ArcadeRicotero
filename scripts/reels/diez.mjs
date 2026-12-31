// Reel — Los diez mejores (`DIF-36`, `D-103`): en «Adiviná el tema» el reloj cuenta al milisegundo y, si la
// vuelta entra entre las diez mejores de todos (`D-104`), se dejan tres letras como en los fichines de antes.
//
//   npm run reels -- diez DIF-36
//
// Pedido del usuario (2026-12-20): *"arma un reel anunciando el top"*. Se arma de cero, sin `astro dev`: el reloj
// se escribe con `duracion` (`reloj.ts`), las letras con la misma letra de 3 × 5 de la pantalla (`LETRA`, más la Ñ
// y la coma de `letra-pixel.ts`) y los textos salen de `RECORDS` (`copy.ts`), así el reel dice lo mismo que el juego.
// La tabla es de ejemplo: las otras nueve iniciales no son de nadie. Segundo pedido, textual (2026-12-21): *"quiero
// que el top sea global"*; la primera versión anunciaba la tabla de cada aparato.
import { cartel, pagina } from './comun.mjs';
import { ruidos } from './juego.mjs';
import { FFMPEG, REPO, correr, grabar, juntar, trabajo } from './motor.mjs';
import { LETRA } from '../../src/lib/bondi/figuras.ts';
import { partirDuracion } from '../../src/lib/tema/reloj.ts';
import { RECORDS, REVELACION } from '../../src/lib/tema/copy.ts';
import { ALFABETO } from '../../src/lib/tema/records.ts';

const [DESTINO] = process.argv.slice(2);
if (!DESTINO) throw new Error('Uso: npm run reels -- diez DIF-XX');
const T = trabajo();
const DURACION = 17;
const MUSICA = `${REPO}/public/audio/8bits/jijiji.mp3`;
/** El segundo de «Ji ji ji» en 8 bits donde arranca: el reel del bolsillo usó el principio. */
const DESDE = 24;

/* ---------- La letra de cuadraditos, igual que `letra-pixel.ts` ---------- */
const EXTRA = { Ñ: [7, 0, 6, 5, 5], ',': [0, 0, 0, 2, 4], '.': [0, 0, 0, 0, 2], ' ': [0, 0, 0, 0, 0] };
const glifo = (l) => EXTRA[l] ?? LETRA[l] ?? LETRA['-'];
function camino(texto) {
  let d = '';
  [...texto.toUpperCase()].forEach((l, i) => glifo(l).forEach((fila, y) => {
    for (let x = 0; x < 3; x++) if (fila & (4 >> x)) d += `M${i * 4 + x} ${y}h1v1h-1z`;
  }));
  return d;
}
/** Un texto en cuadraditos de `px` pixeles cada uno, del color de la tinta. */
const pixel = (texto, px, clase = '') => {
  const n = [...texto].length;
  return `<svg class="px ${clase}" viewBox="0 0 ${n * 4 - 1} 5" width="${px * (n * 4 - 1)}" height="${px * 5}" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="${camino(texto)}"/></svg>`;
};

/* ---------- La vuelta ---------- */
const MS = 9412;
const { grande, chico } = partirDuracion(MS);
const INICIALES = 'LOB';
// La tabla de ejemplo: la vuelta del reel entra primera; las otras nueve, ordenadas por la regla del juego.
const OTRAS = [['SCA', 11468, 300], ['PRF', 12234, 300], ['IND', 15702, 300], ['RRR', 21936, 300], ['TOR', 13170, 240],
  ['BOB', 16404, 240], ['MSC', 19850, 170], ['AAA', 26070, 160], ['SOG', 30694, 140]];
const TABLA = [[INICIALES, MS, 300, true], ...OTRAS.map(([a, b, c]) => [a, b, c, false])]
  .sort((x, y) => y[2] - x[2] || x[1] - y[1]);
const tiempo = (ms) => { const p = partirDuracion(ms); return p.grande + p.chico; };

// El reloj corre hasta frenar; el sello del puesto; las tres ruedas; «Anotá»; la tabla.
const FRENA = 2.6;
const SELLO = 3.0;
const RUEDAS = 4.1;
const PASO = 0.085;
/** Cada giro de rueda: [segundo, casilla, letra]. Con el dedo apretado en la flecha, como en el fichín. */
const GIROS = [];
let t0 = RUEDAS;
[...INICIALES].forEach((letra, i) => {
  const hasta = ALFABETO.indexOf(letra);
  for (let k = 1; k <= hasta; k++) GIROS.push([+(t0 + k * PASO).toFixed(3), i, ALFABETO[k]]);
  t0 += hasta * PASO + 0.45;
});
const ANOTA = +(t0 + 0.25).toFixed(2);
const TABLA_T = ANOTA + 0.7;
const CARTEL = 13.6;
const LUGAR = TABLA.findIndex((f) => f[3]) + 1;

const GLIFOS = Object.fromEntries([...ALFABETO].map((l) => [l, camino(l)]));

const css = `
.logo{top:14px;left:14px;width:40px}
#canta{position:absolute;left:66px;right:14px;top:10px;height:46px;display:flex;align-items:center}
#canta p{position:absolute;font-family:var(--fuente-rotulada);font-size:1.12rem;line-height:1.1;color:var(--texto);opacity:0}
#reloj{position:absolute;left:34px;right:34px;top:78px;background:var(--papel);color:var(--fondo);border:3px solid var(--papel-borde);
  border-radius:3px;rotate:-1.2deg;padding:10px 16px 12px;text-align:center}
#reloj::before{content:'';position:absolute;top:-11px;left:40%;width:64px;height:20px;background:color-mix(in srgb,var(--papel) 40%,transparent);rotate:3deg}
#reloj small{display:block;font-family:var(--fuente-rotulada);font-size:.62rem;letter-spacing:.12em;text-transform:uppercase;color:var(--papel-tenue)}
#cifra{font-family:var(--fuente-rotulada);font-variant-numeric:tabular-nums;font-size:3.6rem;line-height:1.05;white-space:nowrap}
#cifra i{font-style:normal;font-size:.55em}
#puesto{left:0;right:0;margin-inline:auto;width:max-content;top:192px;color:var(--cat-mitologia);font-size:.9rem;letter-spacing:.1em}
#editor{position:absolute;left:0;right:0;top:250px;opacity:0}
#editor .fila{display:flex;justify-content:center;gap:18px}
.caja{position:relative;display:flex;flex-direction:column;align-items:center;gap:7px;color:var(--cat-mitologia)}
.flecha{width:0;height:0;border-inline:9px solid transparent}
.flecha.arriba{border-bottom:12px solid currentColor}
.flecha.abajo{border-top:12px solid currentColor}
.flecha.apretada{color:var(--texto)}
.pantalla{position:relative;width:72px;height:96px;background:var(--papel);color:var(--fondo);border:3px solid var(--papel-borde);border-radius:3px;
  overflow:hidden;display:flex;align-items:center;justify-content:center}
.pantalla.activa{border-color:var(--cat-mitologia)}
.pantalla svg{display:block}
.cursor{position:absolute;bottom:9px;left:50%;width:34px;height:6px;margin-left:-17px;background:var(--fondo);opacity:0}
#anota{display:block;margin:26px auto 0;width:236px;padding:14px 0;border:3px solid var(--cat-mitologia);border-radius:var(--radio);
  background:var(--cat-mitologia);color:var(--fondo);font-family:var(--fuente-rotulada);font-size:1.15rem;text-align:center}
#anota.apretado{background:var(--fondo);color:var(--cat-mitologia)}
#anotado{position:absolute;left:34px;top:238px;display:flex;align-items:center;gap:14px;color:var(--cat-mitologia);opacity:0}
#anotado span{font-family:var(--fuente-rotulada);font-size:.7rem;letter-spacing:.14em;text-transform:uppercase;color:var(--texto)}
#tabla{position:absolute;left:22px;right:22px;top:290px;border:3px solid var(--cat-mitologia);border-radius:3px;padding:10px 12px 8px;opacity:0}
#tabla h2{font-family:var(--fuente-rotulada);font-weight:400;font-size:.66rem;letter-spacing:.12em;text-transform:uppercase;margin-bottom:8px}
.renglon{display:grid;grid-template-columns:24px 40px 1fr auto;align-items:center;gap:10px;height:25px;color:var(--texto);opacity:0}
.renglon+.renglon{border-top:1px solid color-mix(in srgb,var(--texto) 18%,transparent)}
.renglon.propio{color:var(--cat-mitologia);outline:2px solid var(--cat-mitologia);outline-offset:-1px}
.renglon .tiempo{justify-self:start}
`;

const filas = TABLA.map(([ini, ms, pts, propio], i) => `<div class="renglon${propio ? ' propio' : ''}">
  ${pixel(String(i + 1).padStart(2, '0'), 3)}${pixel(ini, 3)}${pixel(tiempo(ms), 3, 'tiempo')}${pixel(`${pts} PTS`, 3)}</div>`).join('');

const cajas = [0, 1, 2].map((i) => `<div class="caja" id="caja${i}">
  <i class="flecha arriba"></i>
  <div class="pantalla"><svg id="g${i}" viewBox="0 0 3 5" width="30" height="50" shape-rendering="crispEdges"><path fill="currentColor" d="${GLIFOS.A}"/></svg><i class="cursor"></i></div>
  <i class="flecha abajo"></i></div>`).join('');

const cuerpo = `
<img class="logo" src="/marca/fr.svg" alt="">
<div id="canta"><p id="c1">¿Cuánto tardás en sacar tres?</p><p id="c2">${RECORDS.entraste}</p><p id="c3">Tus tres letras, contra las de todos.</p></div>
<div id="reloj"><small>${REVELACION.rotuloReloj}</small><div id="cifra">0<i>,000 s</i></div></div>
<div class="sello" id="puesto">${RECORDS.puestoTodos(LUGAR)}</div>
<div id="editor"><div class="fila">${cajas}</div><div id="anota">${RECORDS.anota}</div></div>
<div id="anotado"><span>${RECORDS.anotadoRotulo}</span>${pixel(INICIALES, 6)}</div>
<div id="tabla"><h2>${RECORDS.tituloTodos}</h2>${filas}</div>
${cartel({
  titulo: 'Adiviná el tema',
  fuente: 'var(--fuente-lobo-suelto)',
  color: 'var(--cat-mitologia)',
  canta: RECORDS.entraste,
  nombra: 'El reloj cuenta al milisegundo. Los diez mejores de todos dejan tres letras. Gratis y sin cuenta.',
  url: 'fichinricotero.com.ar',
})}`;

const js = `
const GLIFOS=${JSON.stringify(GLIFOS)};
const GIROS=${JSON.stringify(GIROS)};
const MS=${MS};
const cifra=$('#cifra');
function pintar(ms){
  const s=Math.floor(ms/1000),m=String(Math.floor(ms%1000)).padStart(3,'0');
  cifra.innerHTML=s+'<i>,'+m+' s</i>';
}
window.__cuadro=t=>{
  ver($('#c1'),t,.15,${SELLO + 0.6});ver($('#c2'),t,${SELLO + 0.75},${ANOTA + 0.4});ver($('#c3'),t,${ANOTA + 0.55});
  // El reloj: corre rápido y frena de golpe en el tiempo de la vuelta.
  const k=cl((t-.3)/${FRENA - 0.3});
  if(t>=${FRENA}) cifra.innerHTML=${JSON.stringify(grande)}+'<i>'+${JSON.stringify(chico)}+'</i>';
  else pintar(MS*(1-Math.pow(1-k,2)));
  $('#reloj').style.opacity=cl(t/.15);
  sellar($('#puesto'),t,${SELLO},-3);
  // Arranca en el medio de la pantalla y sube cuando llegan las ruedas.
  const sube=140*(1-suave((t-${SELLO + 0.35})/.3));
  $('#reloj').style.translate='0 '+sube+'px';$('#puesto').style.translate='0 '+sube+'px';
  // El editor: las tres ruedas, el cursor que titila y «Anotá».
  ver($('#editor'),t,${SELLO + 0.5},${ANOTA + 0.15});
  const ultimo=GIROS.filter(g=>g[0]<=t);
  const activa=t>=${ANOTA}?-1:ultimo.length?ultimo[ultimo.length-1][1]:0;
  for(let i=0;i<3;i++){
    const mios=ultimo.filter(g=>g[1]===i);const g=mios[mios.length-1];
    const svg=$('#g'+i);svg.firstChild.setAttribute('d',GLIFOS[g?g[2]:'A']);
    const u=g?t-g[0]:9;svg.style.transform='translateY('+(u<.04?60:u<.08?25:0)+'%)';
    const caja=$('#caja'+i);
    caja.querySelector('.pantalla').classList.toggle('activa',i===activa);
    caja.querySelector('.arriba').classList.toggle('apretada',!!g&&u<.07);
    const enEspera=i===activa&&(!g||u>.2);
    caja.querySelector('.cursor').style.opacity=enEspera&&(t%1)<.5?1:0;
  }
  $('#anota').classList.toggle('apretado',t>=${ANOTA - 0.08}&&t<${ANOTA + 0.1});
  sellar($('#anotado'),t,${ANOTA + 0.15},-2);
  // La tabla: un renglón por vez, de arriba abajo, como se prende un cartel.
  $('#tabla').style.opacity=t>=${TABLA_T}?1:0;
  document.querySelectorAll('.renglon').forEach((r,i)=>r.style.opacity=t>=${TABLA_T}+.1+i*.11?1:0);
  $('#cartel').style.opacity=t>=${CARTEL}?1:0;
};`;

const video = `${T}/video.mp4`;
await grabar({ html: pagina(css, cuerpo, js), local: true, duracion: DURACION, salida: video });
if (process.env.FOTOS) process.exit(0);

// El sonido: «Ji ji ji» en 8 bits de fondo, el acierto cuando frena el reloj, una tecla por giro de rueda, el sello
// al anotar y un tic por renglón de la tabla. Los ruidos son los mismos de los otros reels (`juego.mjs`).
const r = await ruidos(T, correr, FFMPEG);
const golpes = [
  [r.bien, FRENA, 0.8],
  [r.boton, SELLO, 0.7],
  ...GIROS.map(([t], i) => [r[`tecla${i % 3}`], t, 0.55]),
  [r.boton, ANOTA, 0.9],
  ...TABLA.map((_, i) => [r.tecla0, TABLA_T + 0.1 + i * 0.11, 0.35]),
];
const musica = [[MUSICA, 0, DESDE, DURACION, 1.6, 0.55]];
const capas = [
  ...golpes.map(([, t, v], i) => `[${i}:a]volume=${v},adelay=${Math.round(t * 1000)}:all=1[s${i}]`),
  ...musica.map(([, t, desde, dura, sale, v], k) => {
    const i = golpes.length + k;
    return `[${i}:a]aformat=channel_layouts=stereo,atrim=${desde}:${desde + dura},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st=${dura - sale}:d=${sale},volume=${v},adelay=${Math.round(t * 1000)}:all=1[s${i}]`;
  }),
];
const n = capas.length;
const audio = `${T}/audio.m4a`;
await correr(FFMPEG, ['-y', ...[...golpes, ...musica].flatMap(([a]) => ['-i', a]), '-filter_complex',
  `${capas.join(';')};${Array.from({ length: n }, (_, i) => `[s${i}]`).join('')}amix=inputs=${n}:normalize=0:duration=longest,apad,atrim=0:${DURACION},alimiter=limit=0.9:level=disabled,loudnorm=I=-14:TP=-2:LRA=11,aresample=44100[out]`,
  '-map', '[out]', '-c:a', 'aac', '-b:a', '192k', audio]);
await juntar(video, audio, DESTINO);
console.log(`listo: ${DESTINO} (${DURACION} s)`);

// Lo que comparten los reels: la base de marca, la chapa, el cartel final y el reloj de cada pieza.
import { readFileSync } from 'node:fs';
import { REPO, tokens } from './motor.mjs';

/**
 * La zona segura de un reel, en px de la página de 360x640 (pedido del usuario, 2026-12-18: *"el texto de arriba lo
 * tapa la cámara y abajo tampoco queda bien"*). Arriba van la cámara del teléfono y la barra de Instagram; abajo, la
 * cuenta y el texto del posteo; a la derecha, desde `columna`, los botones. Afuera de esto puede haber escena, nunca
 * algo que haya que leer. Con ZONA=1 las fotos de prueba (FOTOS=…) salen con lo tapado pintado encima.
 */
export const SEGURO = { arriba: 84, abajo: 520, derecha: 316, columna: 340 };

/** Lo que se cuenta en los carteles sale de los datos, no se escribe a mano. */
export const datos = (archivo) => JSON.parse(readFileSync(`${REPO}/src/data/${archivo}`, 'utf-8'));

export const CSS_BASE = `
${tokens()}
*{box-sizing:border-box;margin:0}
html,body{width:360px;height:640px;overflow:hidden;background:var(--fondo);color:var(--texto);font-family:var(--fuente)}
body::after{content:'';position:fixed;inset:0;background-image:var(--textura-grano);background-size:140px;opacity:.22;pointer-events:none;z-index:50}
.capa{position:absolute;inset:0}
.logo{position:absolute;top:22px;left:22px;width:62px;rotate:-4deg}
.sello{position:absolute;font-family:var(--fuente-rotulada);text-transform:uppercase;letter-spacing:.04em;border:2px solid currentColor;border-radius:3px;padding:4px 9px;opacity:0}
.premios{position:absolute;left:22px;width:316px;border-collapse:collapse;table-layout:fixed;background:var(--papel);color:var(--fondo);border:2px solid var(--papel-borde);rotate:-.8deg;font-family:var(--fuente-rotulada);text-align:center}
.premios::before{content:'';position:absolute;top:-12px;left:42%;width:70px;height:22px;background:color-mix(in srgb,var(--papel) 35%,transparent);rotate:3deg;border-radius:2px}
.premios th,.premios td{padding:.5rem 0}
.premios th{width:3.6rem;padding-inline:.45rem;text-align:left;font-weight:400;font-size:.58rem;letter-spacing:.08em;color:var(--papel-tenue)}
.premios td{font-size:.74rem;white-space:nowrap;position:relative}
.premios th,.premios td:not(:last-child){border-right:1px dashed var(--papel-borde)}
.premios tr+tr>*{border-top:2px solid var(--papel-borde)}
.premios tr+tr td{font-size:.95rem}
/* El escalón en juego: recuadro de tinta encima de la celda, no solo color. */
.premios td.ahora{background:var(--fondo);color:var(--papel)}
.premios td.paso{color:var(--papel-tenue);text-decoration:line-through 2px}
.cartel{position:absolute;inset:0;background:var(--fondo);padding:${SEGURO.arriba + 6}px ${360 - SEGURO.derecha}px 0 30px;opacity:0;z-index:20}
.cartel .logo{position:static;width:62px;display:block;margin-bottom:14px}
/* La pantallita del fichín: un lienzo de 100x25 pixeles agrandado de a tres, sin suavizar (DIF-32). */
.cartel .pantalla{display:block;width:300px;height:75px;image-rendering:pixelated;border:4px solid var(--papel);border-radius:3px;rotate:-1deg;background:var(--fondo)}
.cartel h1{font-weight:400;line-height:1;margin-top:18px;opacity:0}
.cartel .canta{text-wrap:balance;font-family:var(--fuente-luzbelito);font-size:1.45rem;line-height:1.1;color:var(--texto);margin-top:10px;opacity:0}
.cartel .url{display:inline-block;margin-top:16px;font-family:var(--fuente-rotulada);font-size:1.2rem;padding:8px 12px;border:3px solid var(--acento-2);color:var(--acento-2);border-radius:3px;rotate:-2deg;opacity:0}
/* La cuenta de Instagram, con su camarita dibujada acá (nada de íconos de librería): cuadrado redondeado, lente y punto. */
.cartel .ig{display:flex;align-items:center;gap:10px;margin-top:14px;font-family:var(--fuente-rotulada);font-size:1.25rem;color:var(--texto);opacity:0}
.cartel .ig svg{width:30px;height:30px;flex:none;fill:none;stroke:currentColor;stroke-width:2.6}
`;

/** El reloj de cada pieza: aparecer, sellar, desaparecer. Todo depende de t, nada del reloj real. */
export const JS_BASE = `
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const suave=x=>1-Math.pow(1-cl(x),3);
const $=s=>document.querySelector(s);
/* Un golpe de sello: entra grande y torcido y se asienta en 0,18 s. */
function sellar(el,t,t0,giro=-2,t1=1e9){
  if(t<t0||t>=t1){el.style.opacity=0;return}
  const k=suave((t-t0)/.18);
  el.style.opacity=1;
  el.style.transform='rotate('+(giro+(1-k)*4)+'deg) scale('+(1.3-.3*k)+')';
}
/* Corte seco con un respiro de 0,12 s: así entra y sale el texto. */
function ver(el,t,t0,t1=1e9,d=.12){el.style.opacity=cl((t-t0)/d)*(1-cl((t-t1)/d))}
/*
 * Las letras del fichín: 5x7 dibujadas a mano, como las de una placa de salón (DIF-32). Todo en mayúsculas, que es como
 * escribe un fichín; las tildes y la eñe van en las dos filas de arriba, con una de aire. Es la única letra del tubo:
 * una fuente común achicada a pixel se empasta y no se lee (pedido del usuario, 2026-12-17).
 */
const LETRAS_PX={
  'A':['.###.','#...#','#...#','#####','#...#','#...#','#...#'],
  'B':['####.','#...#','#...#','####.','#...#','#...#','####.'],
  'C':['.###.','#...#','#....','#....','#....','#...#','.###.'],
  'D':['####.','#...#','#...#','#...#','#...#','#...#','####.'],
  'E':['#####','#....','#....','####.','#....','#....','#####'],
  'F':['#####','#....','#....','####.','#....','#....','#....'],
  'G':['.###.','#...#','#....','#.###','#...#','#...#','.###.'],
  'H':['#...#','#...#','#...#','#####','#...#','#...#','#...#'],
  'I':['#####','..#..','..#..','..#..','..#..','..#..','#####'],
  'J':['..###','...#.','...#.','...#.','...#.','#..#.','.##..'],
  'K':['#...#','#..#.','#.#..','##...','#.#..','#..#.','#...#'],
  'L':['#....','#....','#....','#....','#....','#....','#####'],
  'M':['#...#','##.##','#.#.#','#.#.#','#...#','#...#','#...#'],
  'N':['#...#','##..#','#.#.#','#..##','#...#','#...#','#...#'],
  'O':['.###.','#...#','#...#','#...#','#...#','#...#','.###.'],
  'P':['####.','#...#','#...#','####.','#....','#....','#....'],
  'Q':['.###.','#...#','#...#','#...#','#.#.#','#..#.','.##.#'],
  'R':['####.','#...#','#...#','####.','#.#..','#..#.','#...#'],
  'S':['.####','#....','#....','.###.','....#','....#','####.'],
  'T':['#####','..#..','..#..','..#..','..#..','..#..','..#..'],
  'U':['#...#','#...#','#...#','#...#','#...#','#...#','.###.'],
  'V':['#...#','#...#','#...#','#...#','#...#','.#.#.','..#..'],
  'W':['#...#','#...#','#...#','#.#.#','#.#.#','#.#.#','.#.#.'],
  'X':['#...#','#...#','.#.#.','..#..','.#.#.','#...#','#...#'],
  'Y':['#...#','#...#','.#.#.','..#..','..#..','..#..','..#..'],
  'Z':['#####','....#','...#.','..#..','.#...','#....','#####'],
  '0':['.###.','#...#','#..##','#.#.#','##..#','#...#','.###.'],
  '1':['..#..','.##..','..#..','..#..','..#..','..#..','.###.'],
  '2':['.###.','#...#','....#','...#.','..#..','.#...','#####'],
  '3':['####.','....#','....#','.###.','....#','....#','####.'],
  '4':['...#.','..##.','.#.#.','#..#.','#####','...#.','...#.'],
  '5':['#####','#....','####.','....#','....#','#...#','.###.'],
  '6':['.###.','#....','#....','####.','#...#','#...#','.###.'],
  '7':['#####','....#','...#.','..#..','.#...','.#...','.#...'],
  '8':['.###.','#...#','#...#','.###.','#...#','#...#','.###.'],
  '9':['.###.','#...#','#...#','.####','....#','....#','.###.'],
  ' ':['...','...','...','...','...','...','...'],
  '.':['..','..','..','..','..','##','##'],
  ',':['..','..','..','..','.#','.#','#.'],
  ':':['..','##','##','..','##','##','..'],
  ';':['..','##','##','..','.#','.#','#.'],
  '!':['##','##','##','##','##','..','##'],
  '¡':['##','..','##','##','##','##','##'],
  '?':['.###.','#...#','....#','...#.','..#..','.....','..#..'],
  '¿':['..#..','.....','..#..','.#...','#....','#...#','.###.'],
  '@':['.###.','#...#','#.###','#.#.#','#.###','#....','.####'],
  '-':['....','....','....','####','....','....','....'],
  "'":['#','#','.','.','.','.','.'],
  '"':['#.#','#.#','...','...','...','...','...'],
  '/':['....#','...#.','...#.','..#..','.#...','.#...','#....'],
  '(':['.#','#.','#.','#.','#.','#.','.#'],
  ')':['#.','.#','.#','.#','.#','.#','#.'],
  '…':['.....','.....','.....','.....','.....','.....','#.#.#'],
  '+':['.....','..#..','..#..','#####','..#..','..#..','.....'],
  '%':['##..#','##.#.','...#.','..#..','.#...','.#.##','#..##'],
  '✔':['.....','....#','...##','#.##.','###..','.#...','.....'],
  '✕':['.....','#...#','.#.#.','..#..','.#.#.','#...#','.....'],
  '«':['.....','..#.#','.#.#.','#.#..','.#.#.','..#.#','.....'],
  '»':['.....','#.#..','.#.#.','..#.#','.#.#.','#.#..','.....']
};
/* Las marcas de arriba: cada una, sobre qué letra va y sus dos filas. */
const MARCAS_PX={'´':['...#.','..#..'],'~':['.##.#','#..#.'],'¨':['.#.#.','.....']};
const CON_MARCA={'Á':['A','´'],'É':['E','´'],'Í':['I','´'],'Ó':['O','´'],'Ú':['U','´'],'Ñ':['N','~'],'Ü':['U','¨']};
const glifo=ch=>{const m=CON_MARCA[ch];return m?{f:LETRAS_PX[m[0]],m:MARCAS_PX[m[1]]}:{f:LETRAS_PX[ch]||LETRAS_PX['?']}};
/* \`negrita\` engorda cada trazo un pixel a la derecha: es la letra de los títulos, sin agrandarla. */
const anchoPx=(s,e=1,negrita=false)=>{let a=0;for(const ch of String(s).toUpperCase())a+=(glifo(ch).f[0].length+1+(negrita?1:0))*e;return Math.max(0,a-e)};
function letrasPx(g,s,x,y,e,color,negrita=false){
  g.fillStyle=color;const k=negrita?2:1;
  const pinta=(fs,y0)=>fs.forEach((f,r)=>{for(let c=0;c<f.length;c++)if(f[c]==='#')g.fillRect(x+c*e,y0+r*e,e*k,e)});
  for(const ch of String(s).toUpperCase()){const {f,m}=glifo(ch);pinta(f,y);if(m)pinta(m,y-3*e);x+=(f[0].length+1+(negrita?1:0))*e}
}
/*
 * INSERT COIN titila y una barra roja de un pixel lo cruza de a saltos, sin trazo a mano: los molinetes abiertos.
 * \`u\` es el tiempo desde que aparece; \`apagada\` y \`roja\` son las tintas. Devuelve cuándo termina de cruzarlo.
 */
const CRUZA=.75,PASOS_BARRA=8,PASO_BARRA=.06;
function insertCoin(g,u,x,y,e,prendida,apagada,roja,texto='INSERT COIN'){
  if(u<0)return;
  const cruzando=u>=CRUZA,k=Math.min(PASOS_BARRA,Math.floor((u-CRUZA)/PASO_BARRA)+1),an=anchoPx(texto,e);
  if(cruzando||Math.floor(u*4)%2===0)letrasPx(g,texto,x,y,e,cruzando?apagada:prendida);
  if(cruzando){g.fillStyle=roja;g.fillRect(x-3*e,y+3*e,Math.round((an+6*e)*k/PASOS_BARRA/e)*e,e)}
}
const tinta=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
/* El cartel final: la pantallita, y cuando la barra terminó de cruzar, el juego, lo que canta y la dirección. */
function cierre(t,t0){
  const c=document.getElementById('cartel');if(!c)return;
  c.style.opacity=t>=t0?1:0;
  const lz=c.querySelector('.pantalla');if(!lz)return;
  const g=lz.getContext('2d');g.clearRect(0,0,100,25);
  insertCoin(g,t-t0,Math.round((100-anchoPx('INSERT COIN'))/2),9,1,tinta('--papel'),tinta('--texto-tenue'),tinta('--marca-rojo'));
  const fin=t0+CRUZA+PASOS_BARRA*PASO_BARRA;
  c.querySelectorAll('.va').forEach((el,i)=>ver(el,t,fin+.5+.35*i));
}
`;

/** Lo que tarda el cierre en mostrarse entero, y los blips de la barra con el acierto al final. */
export const CIERRE = { cruza: 0.75, pasos: 8, paso: 0.06, entero: 2.7 };
export const golpesDelCierre = (t0, { blip, si }) => [
  ...Array.from({ length: CIERRE.pasos }, (_, i) => [blip, t0 + CIERRE.cruza + i * CIERRE.paso, 0.5]),
  [si, t0 + CIERRE.cruza + CIERRE.pasos * CIERRE.paso + 0.05, 0.7],
];

/**
 * El cartel final, en el idioma de DIF-32: la FR, la pantallita con INSERT COIN cruzado, el nombre del juego en
 * su letra, una línea que canta, la dirección y la cuenta de Instagram (pedido del usuario, 2026-12-17). Sin la línea que explica: la bio y el texto del posteo dicen lo demás.
 * Se anima con `cierre(t, t0)` desde el `__cuadro` de cada pieza.
 */
/** La camarita de Instagram, dibujada a mano en 24x24: se reconoce por la forma, no por el logo de color. */
export const CAMARITA = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.4"/><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none"/></svg>';

export function cartel({ titulo, fuente, color, canta, url }) {
  return `<section class="cartel" id="cartel" style="color:${color}">
  <img class="logo" src="/marca/fr.svg" alt="">
  <canvas class="pantalla" width="100" height="25"></canvas>
  <h1 class="va" style="font-family:${fuente};font-size:${titulo.length > 18 ? 2.2 : titulo.length > 16 ? 2.6 : 2.8}rem">${titulo}</h1>
  ${canta ? `<p class="canta va">${canta}</p>` : ''}
  <div class="url va">${url}</div>
  <div class="ig va">${CAMARITA}<span>@fichinricotero</span></div>
</section>`;
}

/**
 * Las reglas de `sitio.css` que pintan los trazos de los títeres (`.bt-…`: mechas, párpados, sogas):
 * las piezas armadas de cero las necesitan, y así el color sigue saliendo del sistema.
 */
export function estilosDeTiteres() {
  const css = readFileSync(`${REPO}/src/styles/sitio.css`, 'utf-8').replace(/\/\*[\s\S]*?\*\//g, '');
  const reglas = [];
  for (const m of css.matchAll(/([^{}@]+)\{([^{}]*)\}/g)) {
    const sel = m[1].trim();
    if (sel.split(',').every((s) => /^\.bt-[\w-]+$/.test(s.trim()))) reglas.push(`${sel}{${m[2]}}`);
  }
  return reglas.join('\n');
}

export const pagina = (css, cuerpo, js) =>
  `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=360,initial-scale=1"><style>${CSS_BASE}${css}</style></head><body>${cuerpo}<script>${JS_BASE}${js}</script></body></html>`;

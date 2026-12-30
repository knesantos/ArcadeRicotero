// Reel — Llevate el fichín (`DIF-33`, `D-100`): se corta la señal y el juego sigue, porque está en el teléfono.
//
//   npm run reels -- bolsillo DIF-33
//
// Pedido del usuario (2026-12-18): *"hay que hacer un video para instagram de como hacer para guardarla en favorito y que
// parezca una app"*, con los juegos andando sin conexión.
//
// Es el único reel que enseña pasos, así que manda la claridad: una orden por vez arriba, y en el teléfono el botón que
// hay que tocar, con los nombres que escribe cada teléfono (de dónde salen: `src/lib/sin-conexion/copy.ts`). La primera
// versión los tomó de la ayuda oficial y estaban mal: faltaba «Ver más» en iPhone, y Chrome dice «Agregar a la pantalla
// principal». Las pantallas del sistema siguen al reel de TorneoFC (`reel-instalar.html`): claras, enteras, sin logos.
// El iPhone es iOS 27 (tres rayitas a la izquierda); lo que cambia en otras versiones va en la nota de abajo. Arranca por «abrilo en Safari» y «abrilo en Chrome» porque el enlace de la bio abre adentro de Instagram, y
// desde ahí no se puede agregar. Las pantallas del sitio son capturas de verdad, a 375 de ancho (`bolsillo/*.jpg`).
//
// El cierre va escrito acá, en el idioma de `DIF-32`: cuando la base común traiga el suyo, se puede usar ese.
import { readFileSync } from 'node:fs';
import { pagina } from './comun.mjs';
import { FFMPEG, REPO, correr, grabar, juntar, trabajo } from './motor.mjs';

const [DESTINO] = process.argv.slice(2);
if (!DESTINO) throw new Error('Uso: npm run reels -- bolsillo DIF-XX');
const T = trabajo();
const TEMA = `${REPO}/public/audio/8bits/jijiji.mp3`;
/** El segundo del tema en que arranca el video. */
const DESDE = 0;

const captura = (n) => `data:image/jpeg;base64,${readFileSync(`${REPO}/scripts/reels/bolsillo/${n}.jpg`).toString('base64')}`;
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const linea = (d) => svg(`<path d="${d}"/>`);
const ESTRELLA = linea('M12 3l2.8 5.8 6.2.9-4.5 4.4 1.1 6.3L12 17.4l-5.6 3 1.1-6.3L3 9.7l6.2-.9z');
const MARCADOR = linea('M7 3h10v18l-5-4-5 4z');
const COPIAR = linea('M8 8h12v13H8zM4 16V3h11');
const LUPA = linea('M10 4a6 6 0 1 0 0 12a6 6 0 0 0 0-12zM15 15l6 6');
const COMPARTIR = svg('<path d="M8 10H5v11h14V10h-3M12 15V3M8 7l4-4 4 4"/>');
const MAS = svg('<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M12 8v8M8 12h8"/>');
const BAJAR = svg('<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>');

/**
 * Lo que dice arriba: [desde, texto, nota]. `*…*` va en oro: es la palabra que hay que buscar en la pantalla.
 */
const DICE = [
  [0.6, 'Se cortó la señal.'],
  [1.9, 'El fichín sigue.'],
  [3.0, 'Abrilo en *Safari*.', 'Desde Instagram no se puede.'],
  [5.0, 'Tocá *las tres rayitas*.', 'En iOS 26: los tres puntos, a la derecha.'],
  [7.0, 'Tocá *Compartir*.'],
  [8.5, 'Tocá *Ver más*.'],
  [10.1, 'Tocá *Agregar a Inicio*.'],
  [11.8, 'Y *Agregar*.', 'Con «Abrir como app web» prendido.'],
  [13.5, 'Abrilo en *Chrome*.', 'Desde Instagram no se puede.'],
  [15.2, 'Tocá *los tres puntos*.'],
  [16.7, '*Agregar a la pantalla principal*.', 'En algunos dice «Instalar app».'],
  [18.9, 'Elegí *Instalar*.'],
  [20.7, 'Queda como una app.'],
  [22.0, 'Entrá a *Llevate el fichín*.'],
  [23.6, '*Bajá los juegos*.', 'Una sola vez, con conexión.'],
  [26.0, 'Y jugá sin señal.'],
];
const IPHONE = 3;
const ANDROID = 13.5;
const INICIO = 20.7;
const SIN_SENAL = 26;
const CIERRE = 28.2;
const DURACION = 32.2;

/** Qué capa del teléfono se ve y cuándo. */
const CAPAS = {
  juego: [[0, IPHONE], [SIN_SENAL, CIERRE]],
  portal: [[IPHONE, INICIO]],
  inicio: [[INICIO, 22]],
  adentro: [[22, 23.5]],
  bajar: [[23.5, SIN_SENAL]],
  'barra-safari': [[IPHONE, ANDROID]],
  'barra-chrome': [[ANDROID, INICIO]],
  'menu-safari': [[6.95, 8.4]],
  compartir: [[8.4, 10]],
  lista: [[10, 11.7]],
  agregar: [[11.7, 13.4]],
  'menu-chrome': [[16.65, 18.8]],
  instalar: [[18.8, 20.6]],
};
/** Los toques: [cuándo, sobre qué]. El dedo llega un rato antes, para que se vea adónde va. */
const TOQUES = [
  [6.85, '#menu-27'],
  [8.3, '#op-compartir'],
  [9.9, '#op-mas'],
  [11.6, '#op-inicio'],
  [13.2, '#op-agregar'],
  [16.55, '#puntos-chrome'],
  [18.7, '#op-pantalla'],
  [20.4, '#op-si'],
  [21.9, '#icono'],
  [23.4, '#cinta'],
  [24.5, '#boton-bajar'],
];

const css = `
#dice{position:absolute;left:24px;right:24px;top:56px;height:66px}
#dice p{position:absolute;left:0;right:0;bottom:0;font-family:var(--fuente-rotulada);font-size:1.6rem;line-height:1.1;opacity:0;text-wrap:balance}
#dice b{font-weight:400;color:var(--acento-2)}
#notas p{position:absolute;left:24px;right:24px;top:126px;font-size:.92rem;line-height:1.1;opacity:0}
.donde{left:24px;top:22px;font-size:.82rem;color:var(--papel)}
#telefono{position:absolute;left:38px;top:152px;width:284px;height:362px;border:6px solid var(--papel);border-radius:26px;background:var(--fondo);overflow:hidden;rotate:-.5deg}
#estado{position:absolute;left:0;right:0;top:0;height:22px;z-index:6;display:flex;justify-content:space-between;align-items:center;padding:2px 16px 0;font-size:.7rem;font-weight:700;background:var(--fondo)}
#senal{display:flex;gap:2px;align-items:flex-end;height:10px;position:relative}
#senal i{width:3px;background:var(--texto)}
#senal::after{content:'✕';position:absolute;left:-13px;top:-4px;font-size:.74rem;color:var(--acento-4);opacity:var(--corte,0)}
.capa-tel{position:absolute;left:0;right:0;top:22px;bottom:0;overflow:hidden;opacity:0}
.capa-tel>img{position:absolute;left:0;top:0;width:272px}
#c-portal.chrome>img{top:44px}
#c-adentro>img{top:-80px}
#c-bajar>img{top:-42px}
/* Las pantallas del sistema van en claro, como las de verdad de día: así se despegan del sitio, que es oscuro. */
.barra,.panel{color:var(--fondo);background:var(--papel)}
.barra{position:absolute;left:0;right:0;height:44px;display:flex;align-items:center;gap:8px;padding:0 10px;z-index:3;opacity:0}
#c-barra-safari{bottom:0}
#c-barra-chrome{top:22px}
.url-tel{flex:1;padding:6px 10px;border-radius:14px;border:1.5px solid var(--fondo);font-size:.78rem;text-align:center}
.boton-barra{width:32px;height:32px;display:flex;align-items:center;justify-content:center;border-radius:50%}
.boton-barra svg{width:21px;height:21px}
#puntos-chrome{flex-direction:column;gap:3px}
#puntos-chrome i{width:4.5px;height:4.5px;border-radius:50%;background:var(--fondo)}
.barra svg,.panel svg{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.panel{position:absolute;z-index:4;border-radius:14px;opacity:0;font-size:.86rem;overflow:hidden}
.panel svg{width:18px;height:18px;flex:none}
.fila{display:flex;align-items:center;gap:11px;min-height:37px;padding:0 13px;line-height:1.1;border-top:1px solid color-mix(in srgb,var(--fondo) 18%,transparent)}
.fila:first-child{border-top:0}
.va-ahi{background:var(--acento-2)!important}
#menu-safari{left:8px;bottom:50px;width:196px;border:1.5px solid var(--fondo)}
#menu-chrome{right:6px;top:26px;width:238px;border:1.5px solid var(--fondo)}
#menu-chrome .fila{min-height:34px}
.hoja{left:0;right:0;bottom:0;border-radius:18px 18px 0 0}
.sitio-tel{display:flex;align-items:center;gap:11px;padding:13px 14px;line-height:1.25}
.sitio-tel img,.opcion img{width:42px;height:42px;border-radius:10px;flex:none}
.sitio-tel small,.opcion small{display:block;font-size:.7rem}
.redondos{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:12px 8px 22px;border-top:1px solid color-mix(in srgb,var(--fondo) 18%,transparent);text-align:center;font-size:.68rem;line-height:1.15}
.redondos i{display:flex;align-items:center;justify-content:center;width:46px;height:46px;margin:0 auto 6px;border-radius:50%;border:1.5px solid var(--fondo)}
#agregar{height:290px}
.cabeza{display:flex;justify-content:space-between;align-items:center;padding:13px 14px 4px;font-weight:700}
.boton{padding:7px 13px;border-radius:16px;border:1.5px solid var(--fondo);font-weight:700}
.llave{display:flex;justify-content:space-between;align-items:center;padding:13px 14px;border-top:1px solid color-mix(in srgb,var(--fondo) 18%,transparent);border-bottom:1px solid color-mix(in srgb,var(--fondo) 18%,transparent)}
.llave i{width:40px;height:23px;border-radius:12px;background:var(--acento-3);position:relative}
.llave i::after{content:'';position:absolute;right:2px;top:2px;width:19px;height:19px;border-radius:50%;background:var(--papel)}
#instalar h4{margin:0;padding:15px 12px 11px;text-align:center;font-size:.92rem}
.opcion{display:flex;align-items:center;gap:12px;min-height:58px;margin:0 10px 9px;padding:0 12px;border:1.5px solid var(--fondo);border-radius:14px;font-weight:700}
.opcion small{font-weight:400}
.opcion:last-child{margin-bottom:16px}
.grilla{display:grid;grid-template-columns:repeat(4,1fr);gap:16px 16px;padding:20px 18px}
.grilla div{aspect-ratio:1;border-radius:12px;background:var(--fondo-elevado);border:2px solid var(--borde)}
#icono{position:absolute;left:88px;top:166px;width:96px;text-align:center;font-size:.86rem}
#icono img{display:block;width:96px;height:96px;border-radius:22px;border:2px solid var(--borde);margin-bottom:5px}
#cinta{position:absolute;left:11px;right:11px;top:237px;height:36px}
#boton-bajar{position:absolute;left:11px;right:11px;top:234px;height:44px}
#baja{position:absolute;left:11px;right:11px;top:282px;height:60px;background:var(--fondo)}
#baja .riel{height:16px;border:2px solid var(--papel);margin-bottom:5px}
#baja .riel i{display:block;height:100%;width:0;background:var(--marca-rojo)}
#baja p{font-size:.8rem}
#dedo{position:absolute;width:44px;height:44px;margin:-22px;border-radius:50%;border:4px solid var(--marca-rojo);z-index:12;opacity:0}
#cierre{position:absolute;inset:0;z-index:20;background:var(--fondo);padding:120px 30px 0;opacity:0}
#cierre>img{display:block;width:84px;rotate:-4deg;margin-bottom:28px}
#pantallita{display:block;width:300px;height:75px;image-rendering:pixelated;border:4px solid var(--papel);border-radius:3px;rotate:-1deg}
#cierre h1{margin-top:26px;font-family:var(--fuente-marca-firma);font-weight:400;font-size:2.7rem;line-height:1;color:var(--marca-rojo)}
#cierre .canta{margin-top:14px;font-family:var(--fuente-luzbelito);font-size:1.5rem;line-height:1.1}
#cierre .url{display:inline-block;margin-top:24px;padding:10px 14px;font-family:var(--fuente-rotulada);font-size:1.25rem;color:var(--acento-2);border:3px solid var(--acento-2);border-radius:3px;rotate:-2deg}
#cierre .ig{display:flex;align-items:center;gap:10px;margin-top:22px;font-family:var(--fuente-rotulada);font-size:1.25rem}
#cierre .ig svg{width:30px;height:30px;fill:none;stroke:currentColor;stroke-width:2.6}
`;

const oro = (d) => d.replace(/\*(.+?)\*/g, '<b>$1</b>');
const fila = (icono, t, id = '') => `<div class="fila"${id && ` id="${id}"`}>${icono}${t}</div>`;
const SITIO = '<img src="/icono-192.png" alt=""><span><b>Fichín</b><small>fichinricotero.com.ar</small></span>';
const cuerpo = `
<div class="sello donde" id="en-iphone">En iPhone</div>
<div class="sello donde" id="en-android">En Android</div>
<div id="dice">${DICE.map(([, d]) => `<p>${oro(d)}</p>`).join('')}</div>
<div id="notas">${DICE.map(([, , n]) => `<p>${n ?? ''}</p>`).join('')}</div>
<div id="telefono">
  <div id="estado"><span>21:30</span><span id="senal">${[4, 6, 8, 10].map((h) => `<i style="height:${h}px"></i>`).join('')}</span></div>
  <div class="capa-tel" id="c-juego"><img src="${captura('juego')}" alt=""></div>
  <div class="capa-tel" id="c-portal"><img src="${captura('portal')}" alt=""></div>
  <div class="capa-tel" id="c-adentro"><img src="${captura('portal')}" alt=""><div id="cinta"></div></div>
  <div class="capa-tel" id="c-bajar"><img src="${captura('bajar')}" alt=""><div id="boton-bajar"></div>
    <div id="baja"><div class="riel"><i></i></div><p></p></div></div>
  <div class="capa-tel" id="c-inicio"><div class="grilla">${'<div></div>'.repeat(8)}</div>
    <div id="icono"><img src="/icono-192.png" alt="">Fichín</div></div>
  <div class="barra" id="c-barra-safari"><span class="boton-barra" id="menu-27">${linea('M3 6h18M3 12h18M3 18h11')}</span><span class="url-tel">fichinricotero.com.ar</span><span class="boton-barra">${linea('M20 11a8 8 0 1 0-2 6M20 4v7h-7')}</span></div>
  <div class="barra" id="c-barra-chrome"><span class="url-tel">fichinricotero.com.ar</span><span class="boton-barra" id="puntos-chrome"><i></i><i></i><i></i></span></div>
  <div class="panel" id="menu-safari">${fila(COMPARTIR, 'Compartir', 'op-compartir')}${fila(MARCADOR, 'Agregar a Marcadores')}${fila(linea('M12 4v16M4 12h16'), 'Nueva pestaña')}</div>
  <div class="panel hoja" id="compartir"><div class="sitio-tel">${SITIO}</div><div class="redondos">
    <div><i>${COPIAR}</i>Copiar</div><div><i>${MARCADOR}</i>Agregar a Marcadores</div><div><i>${linea('M6 9a3.5 3.5 0 1 0 0 7a3.5 3.5 0 0 0 0-7zM18 9a3.5 3.5 0 1 0 0 7a3.5 3.5 0 0 0 0-7zM9.5 12h5')}</i>Agregar a Lecturas</div><div><i id="op-mas">${linea('M5 9l7 7 7-7')}</i>Ver más</div></div></div>
  <div class="panel hoja" id="lista"><div class="sitio-tel">${SITIO}</div>${fila(linea('M12 6v14M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1c3-2 6-2 9-1V5c-3-1-6-1-9 1'), 'Agregar marcador a…')}${fila(ESTRELLA, 'Agregar a Favoritos')}${fila(LUPA, 'Buscar en la página')}${fila(MAS, 'Agregar a Inicio', 'op-inicio')}${fila(linea('M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6z'), 'Imprimir')}</div>
  <div class="panel hoja" id="agregar"><div class="cabeza"><span>✕</span><span>Agregar a Inicio</span><span class="boton" id="op-agregar">Agregar</span></div>
    <div class="sitio-tel">${SITIO}</div><div class="llave"><span>Abrir como app web</span><i></i></div></div>
  <div class="panel" id="menu-chrome">${fila(linea('M12 4v16M4 12h16'), 'Nueva pestaña')}${fila(linea('M12 7v5l4 2M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z'), 'Historial')}${fila(BAJAR, 'Descargas')}${fila(ESTRELLA, 'Favoritos')}${fila(COMPARTIR, 'Compartir…')}${fila(LUPA, 'Buscar en la página')}${fila(linea('M6 2h12v20H6zM12 7v8M9 12l3 3 3-3'), 'Agregar a la pantalla principal', 'op-pantalla')}${fila(linea('M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4'), 'Configuración')}</div>
  <div class="panel hoja" id="instalar"><h4>Agregar a la pantalla principal</h4>
    <div class="opcion" id="op-si"><img src="/icono-192.png" alt=""><span>Instalar</span></div>
    <div class="opcion"><img src="/icono-192.png" alt=""><span>Crear acceso directo<small>Se abre en Chrome</small></span></div></div>
</div>
<div id="dedo"></div>
<section id="cierre">
  <img src="/marca/fr.svg" alt="">
  <canvas id="pantallita" width="100" height="25"></canvas>
  <h1 class="va">LLEVATE EL FICHÍN</h1>
  <p class="canta va">Te entra en el bolsillo de atrás.</p>
  <div class="va"><span class="url">fichinricotero.com.ar</span></div>
  <div class="ig va"><svg viewBox="0 0 24 24"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.4"/><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none"/></svg><span>@fichinricotero</span></div>
</section>`;

const js = `
const DICE=${JSON.stringify(DICE.map(([t]) => t))},CAPAS=${JSON.stringify(CAPAS)},TOQUES=${JSON.stringify(TOQUES)};
const IPHONE=${IPHONE},ANDROID=${ANDROID},INICIO=${INICIO},CIERRE=${CIERRE},SIN_SENAL=${SIN_SENAL};
const tinta=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const renglones=[...document.querySelectorAll('#dice p')],notas=[...document.querySelectorAll('#notas p')];
/* INSERT COIN en letras de 5x7, cruzado por una barra roja: el cierre de DIF-32. */
const LETRAS={I:['#####','..#..','..#..','..#..','..#..','..#..','#####'],N:['#...#','##..#','#.#.#','#..##','#...#','#...#','#...#'],S:['.####','#....','#....','.###.','....#','....#','####.'],E:['#####','#....','#....','####.','#....','#....','#####'],R:['####.','#...#','#...#','####.','#.#..','#..#.','#...#'],T:['#####','..#..','..#..','..#..','..#..','..#..','..#..'],C:['.###.','#...#','#....','#....','#....','#...#','.###.'],O:['.###.','#...#','#...#','#...#','#...#','#...#','.###.']};
const px=$('#pantallita').getContext('2d');
function pantallita(u){
  px.clearRect(0,0,100,25);if(u<0)return;
  const cruza=u>=.75,k=Math.min(8,Math.floor((u-.75)/.06)+1);
  if(cruza||Math.floor(u*4)%2===0){
    px.fillStyle=tinta(cruza?'--texto-tenue':'--papel');let x=18;
    for(const ch of 'INSERT COIN'){(LETRAS[ch]||[]).forEach((f,r)=>{for(let c=0;c<5;c++)if(f[c]==='#')px.fillRect(x+c,9+r,1,1)});x+=6}
  }
  if(cruza){px.fillStyle=tinta('--marca-rojo');px.fillRect(15,12,Math.round(71*k/8),1)}
}
/* Dónde apoya el dedo: en el medio si es chico; si tiene letras, abajo y a la derecha, para no taparlas. */
const centro=s=>{const r=document.querySelector(s).getBoundingClientRect();return r.width<50||s==='#icono'?[r.left+r.width/2,r.top+r.height/2]:[r.right-(r.width>100?14:4),r.bottom-(r.width>100?7:-2)]};
window.__cuadro=t=>{
  [renglones,notas].forEach(l=>l.forEach((p,i)=>ver(p,t,DICE[i],(DICE[i+1]??CIERRE)-.12,.1)));
  $('#c-portal').classList.toggle('chrome',t>=ANDROID);
  sellar($('#en-iphone'),t,IPHONE,-2,ANDROID);
  sellar($('#en-android'),t,ANDROID,2,INICIO);
  for(const [id,tramos] of Object.entries(CAPAS)){
    const el=document.getElementById('c-'+id)||document.getElementById(id);
    const tramo=tramos.find(([a,b])=>t>=a&&t<b);
    el.style.opacity=tramo?1:0;
    if(tramo&&el.classList.contains('panel'))el.style.transform='translateY('+((1-suave((t-tramo[0])/.22))*(id==='menu-chrome'?-14:26)).toFixed(1)+'px)';
  }
  // La señal: se cae de a una raya, y vuelve para los pasos. Al final se corta otra vez y no importa.
  const corte=t<IPHONE?.5:t>=SIN_SENAL?SIN_SENAL:1e9;
  const rayas=[...document.querySelectorAll('#senal i')];
  const caidas=t<corte?0:Math.min(4,Math.floor((t-corte)/.12)+1);
  rayas.forEach((r,i)=>r.style.opacity=i>=4-caidas?.2:1);
  $('#senal').style.setProperty('--corte',caidas===4?1:0);
  // El ícono cae en la pantalla de inicio.
  const k=suave((t-INICIO)/.25);$('#icono').style.transform='scale('+(1.7-.7*k)+') rotate('+((1-k)*9)+'deg)';
  // La barra de la bajada.
  const b=cl((t-24.65)/.95);
  $('#baja').style.opacity=t>=24.6?1:0;$('#baja .riel i').style.width=Math.floor(b*12)/12*100+'%';
  $('#baja p').textContent=b>=1?'Ya están en el teléfono.':'Bajando: '+Math.floor(b*100)+' %';
  // Lo que hay que tocar se pinta de oro cuando llega el dedo.
  TOQUES.forEach(([q,s])=>document.querySelector(s).classList.toggle('va-ahi',t>=q-.75&&t<q+.18&&!/icono|cinta|bajar/.test(s)));
  // El dedo: llega, aprieta, se va.
  const d=TOQUES.find(([q])=>t>=q-.5&&t<q+.18);const dedo=$('#dedo');
  if(d){
    const [x,y]=centro(d[1]),u=suave((t-d[0]+.5)/.32),aprieta=t>=d[0]-.06;
    dedo.style.left=x+(1-u)*46+'px';dedo.style.top=y+(1-u)*60+'px';
    dedo.style.transform='scale('+(aprieta?.72:1)+')';dedo.style.opacity=u;
    dedo.style.background=aprieta?'color-mix(in srgb,var(--marca-rojo) 45%,transparent)':'transparent';
  }else dedo.style.opacity=0;
  $('#cierre').style.opacity=t>=CIERRE?1:0;pantallita(t-CIERRE);
  document.querySelectorAll('#cierre .va').forEach((el,i)=>ver(el,t,CIERRE+1.5+.3*i));
};`;

const video = `${T}/video.mp4`;
await grabar({ html: pagina(css, cuerpo, js), local: true, duracion: DURACION, salida: video });
if (process.env.FOTOS) process.exit(0);

// El sonido: un tema solo, de corrido, que no se corta cuando se cae la señal. Es «Ji ji ji» en 8 bits, de la compilación
// que trajo el usuario (2026-12-18), en lugar del fondo de fichín inventado que tenía la primera versión. No hay pitidos
// propios: un clic seco por toque, y nada más.
const clic = `${T}/clic.wav`;
await correr(FFMPEG, ['-y', '-f', 'lavfi', '-i', "aevalsrc='0.5*(random(0)*2-1)*exp(-t*170)':s=44100:d=0.05", '-af', 'highpass=f=700,lowpass=f=5000', '-ac', '2', clic]);
const golpes = TOQUES.map(([t]) => [clic, t, 0.8]);
const musica = [[TEMA, 0, DESDE, DURACION, 1.6, 0.9]];
const capas = [
  ...golpes.map(([, t, v], i) => `[${i}:a]volume=${v},adelay=${Math.round(t * 1000)}:all=1[s${i}]`),
  ...musica.map(([, t, desde, dura, sale, v], k) => {
    const i = golpes.length + k;
    return `[${i}:a]aformat=channel_layouts=stereo,atrim=${desde}:${desde + dura},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st=${dura - sale}:d=${sale},volume=${v},adelay=${Math.round(t * 1000)}:all=1[s${i}]`;
  }),
];
const n = capas.length;
const audio = `${T}/audio.m4a`;
await correr(FFMPEG, ['-y', ...[...golpes, ...musica].flatMap(([r]) => ['-i', r]), '-filter_complex',
  `${capas.join(';')};${Array.from({ length: n }, (_, i) => `[s${i}]`).join('')}amix=inputs=${n}:normalize=0:duration=longest,apad,atrim=0:${DURACION},alimiter=limit=0.9:level=disabled,loudnorm=I=-14:TP=-2:LRA=11,aresample=44100[out]`,
  '-map', '[out]', '-c:a', 'aac', '-b:a', '192k', audio]);
await juntar(video, audio, DESTINO);
console.log(`listo: ${DESTINO} (${DURACION} s)`);

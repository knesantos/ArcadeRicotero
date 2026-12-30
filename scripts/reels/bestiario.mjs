// Reel 3 — Bestiario redondo: se caminan dos regiones de verdad, con su reloj, y cierra el cartel.
// La prisión de Barbazul y la pastura del cordero: bestias que se reconocen y entornos que lucen.
import { CSS_BASE, JS_BASE, cartel, datos, golpesDelCierre } from './comun.mjs';
import { ruidosDeSalon } from './tubo.mjs';
import { FFMPEG, REPO, SITIO, correr, grabar, juntar, trabajo } from './motor.mjs';

const DESTINO = process.argv[2];
if (!DESTINO) throw new Error('Uso: npm run reels -- bestiario <destino.mp4>');
const T = trabajo();
const BICHOS = datos('bestiario.json').bestias.length;

/**
 * Cada tramo es una región: de dónde a dónde se camina (px de scroll a 360 de ancho), cuánto
 * dura, qué se lee encima y qué suena de lejos (`D-76`: recortes apagados, como en el camino).
 * El último trae el cartel.
 */
const TRAMOS = [
  {
    region: 'la-prision',
    desde: 140,
    hasta: 300,
    dura: 7.5,
    tinta: 'var(--texto)',
    // Barbazul tiene la cara arriba: acá el cartel va abajo, sobre las manos y las llaves.
    arriba: 348,
    // Pedido del usuario (2026-12-03): que se entienda. El reel se juega: el bicho pregunta de qué tema sale y
    // contesta con su propio verso, que se oye claro, no de lejos.
    lineas: [{ a: 0.3, b: 3.0, texto: '¿De qué tema sale?' }, { a: 3.2, b: 7.3, chico: 'SALE DE', texto: 'Barbazul versus el amor letal' }],
    voz: { bestia: 'barbazul', t: 3.2 },
    suena: 'barbazul-versus-el-amor-letal',
  },
  {
    region: 'la-pastura',
    desde: 760,
    hasta: 1240,
    dura: 13.4,
    tinta: 'var(--entorno-pastura)',
    // En dos renglones, para que el rótulo no le tape la cara a la vaca.
    tam: 1.5,
    lineas: [{ a: 4.6, b: 6.6, texto: '¿Y esta vaca?' },
      { a: 6.8, b: 9.9, chico: 'SALE DE', texto: 'Aquella solitaria vaca cubana' }],
    voz: { bestia: 'aquella-solitaria-vaca-cubana', t: 6.8 },
    cartel: 10.2,
    suena: 'aquella-solitaria-vaca-cubana',
  },
];

// Solo las líneas y el cartel sobre la escena; la base de marca ya la trae la página.
const css = (tinta, arriba = 88, tam = 1.95) => CSS_BASE.slice(CSS_BASE.indexOf('*{box-sizing'))
  .replace(/html,body\{[^}]*\}/, '').replace(/body::after\{[^}]*\}/, '') + `
#reel .linea{position:fixed;left:18px;width:${arriba > 200 ? 296 : 324}px;top:${arriba}px;z-index:45;opacity:0;font-family:var(--fuente-luzbelito);font-size:2.3rem;line-height:1.05;color:var(--texto);
  background:var(--fondo);border:4px solid ${tinta};border-radius:3px;padding:14px 16px;rotate:-1.5deg;text-wrap:balance}
#reel .linea small{display:block;font-size:1.25rem;color:var(--texto-tenue);margin-bottom:6px}
#reel .linea.era{color:${tinta};font-family:var(--fuente-marca-firma);font-size:${tam}rem}
#reel .linea.era small{font-family:var(--fuente-luzbelito)}
#reel .cartel{position:fixed;z-index:46}
.bocadillo,#bocadillo,.camino-saltar,.camino-deslizar,.recinto-deslizar,#tablero,.cabecera-sitio,astro-dev-toolbar{visibility:hidden!important;display:none!important}
.camino-escenario{transform:scale(1.15);transform-origin:50% 55%}
`;

function capa(tr) {
  return `<div id="reel">
${tr.lineas.map((l, i) => `<p class="linea${l.chico ? ' era' : ''}" id="l${i}">${l.chico ? `<small>${l.chico}</small>` : ''}${l.texto}</p>`).join('\n')}
${tr.cartel === undefined ? '<div id="cartel"></div>' : cartel({
    titulo: 'Bestiario redondo',
    // La letra de Lobo suelto, por pedido del usuario: el título va grande, de 28 px para arriba como pide la fuente.
    fuente: 'var(--fuente-lobo-suelto)',
    color: 'var(--entorno-pastura)',
    canta: `${BICHOS} bichos salen de las letras.`,
    url: 'fichinricotero.com.ar',
  })}</div>`;
}

function js(tr) {
  return `${JS_BASE}
const esc=document.querySelector('.camino-escenario');
const TR=${JSON.stringify(tr)};
let ultimo=-1;
window.__cuadro=t=>{
  // La cámara camina parejo, con un arranque y una llegada suaves, como el dedo.
  const fin=TR.cartel??TR.dura;
  const k=cl(t/fin), paso=k<.15?suave(k/.15)*.15*.5:(k>.85?1-suave((1-k)/.15)*.15*.5:.075+(k-.15)/.7*.85);
  esc.scrollLeft=Math.round(TR.desde+(TR.hasta-TR.desde)*paso);
  esc.dispatchEvent(new Event('scroll'));
  // El reloj de la página avanza un cuadro por cuadro de video (mismo dt que un teléfono a 30).
  const pasos=ultimo<0?1:Math.max(1,Math.round((t-ultimo)*30)); ultimo=t;
  for(let i=0;i<pasos;i++) window.__avanzar(1000/30);
  TR.lineas.forEach((l,i)=>ver($('#l'+i),t,l.a,l.b));
  if(TR.cartel!==undefined)cierre(t,TR.cartel);
};`;
}

// Con FOTOS, se mira un solo tramo (TRAMO=0 por defecto), antes de grabar todo.
const elegidos = process.env.FOTOS ? [TRAMOS[Number(process.env.TRAMO ?? 0)]] : TRAMOS;
const videos = [];
for (const [i, tr] of elegidos.entries()) {
  const video = `${T}/tramo-${i}.mp4`;
  await grabar({
    url: `${SITIO}/redondopedia/bestiario/${tr.region}/`,
    virtual: true,
    duracion: tr.dura,
    salida: video,
    antes: async (page) => {
      await page.evaluate((css, capa, js) => {
        const s = document.createElement('style'); s.textContent = css; document.head.append(s);
        document.body.insertAdjacentHTML('beforeend', capa);
        // Que la página arranque su reloj y se asiente antes del primer cuadro.
        for (let i = 0; i < 45; i++) window.__avanzar(1000 / 30);
        (0, eval)(js);
      }, css(tr.tinta, tr.arriba, tr.tam), capa(tr), js(tr));
      await page.evaluate(() => document.fonts.ready);
    },
  });
  videos.push(video);
}

// Los tramos, uno detrás del otro: mismo tamaño y mismos cuadros, se pegan sin recodificar.
const lista = `${T}/lista.txt`;
const { writeFileSync } = await import('node:fs');
writeFileSync(lista, videos.map((v) => `file '${v.replace(/\\/g, '/')}'`).join('\n'));
const video = `${T}/video.mp4`;
await correr(FFMPEG, ['-y', '-f', 'concat', '-safe', '0', '-i', lista, '-c', 'copy', video]);

// El sonido: de fondo, el tema de cada región lejos y apagado; cuando el bicho contesta, su verso entra claro.
const total = TRAMOS.reduce((s, tr) => s + tr.dura, 0);
const entradas = TRAMOS.flatMap((tr) => ['-i', `${REPO}/public/audio/fragmentos/${tr.suena}.mp3`, '-i', `${REPO}/public/audio/bestiario/${tr.voz.bestia}.mp3`]);
let inicio = 0;
const capas = TRAMOS.flatMap((tr, i) => {
  const ms = Math.round(Math.max(0, inicio - 0.4) * 1000);
  const largo = Math.min(10, tr.dura + 0.4);
  const msVoz = Math.round((inicio + tr.voz.t) * 1000);
  // El último verso sigue bajo el cartel hasta el final: así el cierre no queda callado.
  const dura = i === TRAMOS.length - 1 ? tr.dura - tr.voz.t - 0.05 : Math.min(4.2, tr.dura - tr.voz.t);
  inicio += tr.dura;
  return [
    `[${2 * i}:a]atrim=0:${largo},asetpts=PTS-STARTPTS,lowpass=f=900,lowpass=f=900,aecho=0.8:0.7:120|260:0.35|0.2,afade=t=in:d=0.8,afade=t=out:st=${largo - 1.2}:d=1.2,volume=0.55,adelay=${ms}|${ms}[r${i}]`,
    `[${2 * i + 1}:a]atrim=0:${dura},asetpts=PTS-STARTPTS,afade=t=in:d=0.05,afade=t=out:st=${dura - 0.6}:d=0.6,volume=1.3,adelay=${msVoz}|${msVoz}[v${i}]`,
  ];
});
// El cierre: los blips de la barra que cruza INSERT COIN, en el segundo del cartel del último tramo.
const ru = await ruidosDeSalon(T);
const cartelEn = TRAMOS.slice(0, -1).reduce((x, tr) => x + tr.dura, 0) + TRAMOS.at(-1).cartel;
const golpes = golpesDelCierre(cartelEn, ru);
entradas.push(...golpes.flatMap(([g]) => ['-i', g]));
capas.push(...golpes.map(([, t, v], i) => { const ms = Math.round(t * 1000); return `[${2 * TRAMOS.length + i}:a]volume=${v},adelay=${ms}|${ms}[b${i}]`; }));
const etiquetas = TRAMOS.flatMap((_, i) => [`[r${i}]`, `[v${i}]`]).join('') + golpes.map((_, i) => `[b${i}]`).join('');
const filtro = `${capas.join(';')};anullsrc=r=44100:cl=stereo,atrim=0:${total}[silencio];[silencio]${etiquetas}amix=inputs=${2 * TRAMOS.length + golpes.length + 1}:normalize=0:duration=first,alimiter=limit=0.9:level=disabled,loudnorm=I=-13:TP=-2:LRA=11,aresample=44100,alimiter=limit=0.82:level=disabled[out]`;
const audio = `${T}/audio.m4a`;
await correr(FFMPEG, ['-y', ...entradas, '-filter_complex', filtro, '-map', '[out]', '-ac', '2', '-c:a', 'aac', '-b:a', '192k', audio]);
await juntar(video, audio, DESTINO);
console.log(`listo: ${DESTINO}`);

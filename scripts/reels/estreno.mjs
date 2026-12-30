// Reel — Los estrenos (`DIF-39`): dos juegos nuevos y los niveles que sumaron otros dos, todo jugado en el pixel del fichín.
//
//   npm run reels -- estreno DIF-39
//
// Pedido del usuario (2026-12-21): *"arma un reel para anunciar los dos nuevos juegos … y los nuevos niveles de otros
// juegos"*. No hay capturas ni maquetas: cada pedazo es el juego corriendo, con su piloto, su pintor y sus efectos
// (`estreno/juegos.ts`). Mientras esos juegos no estén en `main`, el código sale de sus ramas (`estreno/armar.mjs`).
import { writeFileSync } from 'node:fs';
import { conSerie } from './serie.mjs';
import { cartel, golpesDelCierre, pagina } from './comun.mjs';
import { correr, FFMPEG, grabar, juntar, trabajo } from './motor.mjs';
import { bandaDeSonido, ruidosDeSalon } from './tubo.mjs';
import { armar } from './estreno/armar.mjs';

const DESTINO = process.argv[2];
if (!DESTINO) throw new Error('Uso: npm run reels -- estreno <destino.mp4>');
const T = trabajo();
const { juegos, src, atlas, css: tintas, js: codigo } = await armar(T);

/* ------------------------------------------------------------------ el guion */
// Cada toma: el juego, desde qué segundo de la partida, cuánto dura y la caja [x, y, ancho, alto] en la página.
// Las escalas son enteras en la foto de 1080: el taxi va a ×9, para que se vea a él; invaders y el bondi a ×6, Skayboy a ×4.
const TAXI = [0, -1, 360, 642];
const INVADERS = [20, 130, 320, 416];
const BONDI = [0, 164, 360, 352];
const taxi = (semilla, alto = 214) => ({ juego: 'taxi', semilla, ancho: 120, alto });
const oleada = (n) => ({ juego: 'invaders', semilla: 7, oleada: n });
const cuadra = (nivel) => ({ juego: 'bondi', nivel, ancho: 180, alto: 176 });
const nivel = (id) => ({ juego: 'skayboy', nivel: id, ancho: 240, alto: 144 });
const ESCENAS = [
  { id: 'gancho', titulo: '', dura: 2.2, tomas: [
    { clip: taxi(4, 107), desde: 8.4, dura: 2.2, caja: [0, 0, 360, 321] },
    { clip: oleada(2), desde: 4, dura: 2.2, caja: [-6.67, 320, 373.33, 485.33], lienzo: 1 },
  ], dice: [[0, 'Dos fichines nuevos.']] },
  { id: 'taxi', titulo: 'Toxi Taxi', sello: 'Nuevo', color: '--cat-letras', dura: 5.4, tomas: [
    { clip: taxi(32), desde: 13.9, dura: 2.9, caja: TAXI },
    { clip: taxi(32), desde: 61, dura: 2.5, caja: TAXI },
  ], dice: [[0, 'No frenes.'], [2.9, 'Tu sombra viene pegada.']] },
  { id: 'invaders', titulo: 'Alien Duce invaders', sello: 'Nuevo', color: '--texto', dura: 6.4, tomas: [
    { clip: oleada(0), desde: 1.3, dura: 2, caja: INVADERS },
    { clip: oleada(5), desde: 4.4, dura: 2.2, caja: INVADERS },
    { clip: oleada(7), desde: 5.2, dura: 2.2, caja: INVADERS },
  ], dice: [[0, juegos.INVADERS.canta], [4.2, juegos.INVADERS.jefe]] },
  { id: 'bondi', titulo: 'Último bondi<br>a Finisterre', sello: '4 cuadras más', color: '--texto', dura: 5.4,
    tomas: [['BON-07', 8], ['BON-06', 7.4], ['BON-08', 1.2], ['BON-09', 3.7]].map(([id, desde]) => ({ clip: cuadra(id), desde, dura: 1.35, caja: BONDI })),
    dice: ['BON-07', 'BON-06', 'BON-08', 'BON-09'].map((id, i) => [i * 1.35, juegos.cuadra(id)]) },
  { id: 'skayboy', titulo: 'Skayboy<br>y Poligirl', sello: '6 niveles más', color: '--cat-historia', dura: 4.2,
    tomas: [[['NIV-13', 2.9], ['NIV-14', 4]], [['NIV-15', 1.4], ['NIV-16', 3.3]], [['NIV-17', 6.1], ['NIV-18', 8.2]]].flatMap((par) => par.map(([id, desde], lienzo) => (
      { clip: nivel(id), desde, dura: 1.4, caja: [20, 158 + lienzo * 196, 320, 192], lienzo }))),
    dice: [] },
];
// Las tomas de una escena van una atrás de la otra, por lienzo.
let fin = 0;
const TOMAS = [];
const DICE = [];
for (const e of ESCENAS) {
  e.en = fin;
  const va = [0, 0];
  for (const t of e.tomas) { const l = t.lienzo ?? 0; TOMAS.push({ ...t, lienzo: l, en: fin + va[l] }); va[l] += t.dura; }
  if (Math.abs(va[0] - e.dura) > 0.01) throw new Error(`${e.id}: las tomas suman ${va[0]} y la escena dura ${e.dura}`);
  e.dice.forEach(([d, texto], i) => DICE.push({ escena: e.id, texto, en: fin + d, hasta: fin + (e.dice[i + 1]?.[0] ?? e.dura) }));
  fin += e.dura;
}
const CARTEL = fin;
const DURACION = CARTEL + 3.9;

/* ------------------------------------------------------------------ jugar: node juega cada toma y anota qué suena */
const NOTAS = [];
for (const t of TOMAS) {
  const pasos = Math.round((t.desde + t.dura) * 60) + 2;
  if (t.clip.juego === 'bondi') t.clip.traza = juegos.grabarBondi(t.clip.nivel, pasos);
  const graba = [];
  const p = juegos.abrir(t.clip, graba);
  for (let i = 1; i <= pasos; i++) {
    const s = i / 60 - t.desde;
    for (const { que, notas } of p.paso()) if (s >= 0 && s < t.dura) {
      NOTAS.push(...notas.map(([onda, de, a, arranca, dura, nivel]) => [onda, de, a, t.en + s + arranca, dura, nivel]));
      if (process.env.EVENTOS) console.log((t.en + s).toFixed(2), t.clip.juego, que);
    }
  }
  if (graba.length) t.clip.traza = graba.join('');
}

/* ------------------------------------------------------------------ la pieza */
const css = `
${tintas}
canvas.juego{position:absolute;image-rendering:pixelated;opacity:0}
canvas.marco{outline:4px solid var(--papel)}
#nieve{position:absolute;inset:0;width:360px;height:640px;image-rendering:pixelated;opacity:0;z-index:15}
.cab{position:absolute;left:20px;top:88px;width:320px;display:flex;align-items:center;gap:10px;opacity:0;z-index:8}
.cab h2{font-family:var(--fuente-marca-firma);font-weight:400;font-size:2.1rem;line-height:1;white-space:nowrap;background:var(--fondo);padding:4px 10px 5px;border:3px solid currentColor;border-radius:3px;rotate:-1.2deg}
.cab.largo h2{font-size:1.42rem;padding-block:6px 7px}
.cab.dos h2{font-size:1.75rem}
.sello{background:var(--papel);color:var(--fondo);border-color:var(--fondo);font-size:.95rem;z-index:9;white-space:nowrap}
.dice{position:absolute;left:168px;translate:-50% 0;top:480px;white-space:nowrap;background:var(--papel);color:var(--fondo);padding:8px 14px 9px;border-radius:2px;font-family:var(--fuente-luzbelito);font-size:1.25rem;line-height:1;opacity:0;z-index:10}
.dice.gancho{left:50%;top:294px;font-size:1.8rem;padding:12px 16px 13px}
#logo{position:absolute;left:22px;top:90px;width:62px;rotate:-4deg;z-index:9}
#raya{position:absolute;left:0;top:318px;width:360px;height:4px;background:var(--papel);z-index:7}
`;
const cuerpo = `
<canvas class="juego" id="l0"></canvas><canvas class="juego" id="l1"></canvas>
<img id="logo" src="/marca/fr.svg" alt=""><div id="raya"></div>
${ESCENAS.filter((e) => e.titulo).map((e) => `<div class="cab${e.titulo.includes('<br>') ? ' dos' : e.titulo.length > 14 ? ' largo' : ''}" data-e="${e.id}" style="color:var(${e.color})"><h2>${e.titulo}</h2></div><div class="sello" data-s="${e.id}">${e.sello}</div>`).join('')}
${DICE.map((d) => `<p class="dice ${d.escena}">${d.texto}</p>`).join('')}
<canvas id="nieve" width="45" height="80"></canvas>
${cartel({ titulo: 'Fichines<br>nuevos', fuente: 'var(--fuente-marca-firma)', color: 'var(--marca-rojo-texto, var(--acento-2))', canta: '¿Con cuál arrancás?', url: 'fichinricotero.com.ar' })}
<script>${codigo.replaceAll('</script', '<\\/script')}</script>`;

const js = `
const TOMAS=${JSON.stringify(TOMAS)},ESCENAS=${JSON.stringify(ESCENAS.map(({ id, en, dura, titulo }) => ({ id, en, dura, titulo })))},DICE=${JSON.stringify(DICE)};
const LZ=[$('#l0'),$('#l1')],CORTE=.1;
window.__preparar=async atlas=>{
  await JUEGOS.cargarAtlas(atlas);
  for(const x of TOMAS){x.p=JUEGOS.abrir(x.clip);x.n=0;const hasta=Math.round(x.desde*60);while(x.n<hasta){x.p.paso();x.n++}}
};
/* El cambio de canal: tres cuadros de lluvia de tubo entre un juego y otro. */
function nieve(t){
  const z=$('#nieve'),e=ESCENAS.find(e=>e.en>0&&t>=e.en-.001&&t<e.en+CORTE);
  z.style.opacity=e||(t>=${CARTEL}-.001&&t<${CARTEL}+CORTE)?1:0;if(z.style.opacity==='0')return;
  const g=z.getContext('2d'),ti=[tinta('--fondo'),tinta('--fondo'),tinta('--papel'),tinta('--texto-tenue'),tinta('--marca-rojo')];
  let s=Math.round(t*30)*7919+17;
  for(let y=0;y<80;y++){let c=0;for(let x=0;x<45;x++){s=(s*1103515245+12345)&0x7fffffff;if((s>>8)%3===0)c=(s>>12)%5;g.fillStyle=ti[c];g.fillRect(x,y,1,1)}}
}
window.__cuadro=t=>{
  const usados=[false,false];
  for(const x of TOMAS){
    if(t<x.en-.001||t>=x.en+x.dura-.001)continue;
    const cv=LZ[x.lienzo],[l,a,w,h]=x.caja,W=x.clip.ancho??160,H=x.clip.alto??208;
    if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
    cv.style.cssText='left:'+l+'px;top:'+a+'px;width:'+w+'px;height:'+h+'px;opacity:1';
    cv.classList.toggle('marco',w<360&&x.en>0);
    const hasta=Math.round((x.desde+t-x.en)*60);while(x.n<hasta){x.p.paso();x.n++}
    const g=cv.getContext('2d');g.imageSmoothingEnabled=false;x.p.pintar(g);usados[x.lienzo]=true;
  }
  usados.forEach((u,i)=>{if(!u)LZ[i].style.opacity=0});
  const gancho=t<ESCENAS[1].en-.001;$('#logo').style.opacity=$('#raya').style.opacity=gancho?1:0;
  for(const e of ESCENAS){if(!e.titulo)continue;
    const c=$('[data-e='+e.id+']'),s=$('[data-s='+e.id+']'),va=t>=e.en-.001&&t<e.en+e.dura-.001;
    c.style.opacity=va?1:0;sellar(s,t,e.en+.35,-5,e.en+e.dura-.001);
  }
  document.querySelectorAll('.dice').forEach((el,i)=>{const d=DICE[i];if(d.en===0&&t<d.hasta-.001){el.style.opacity=1;el.style.transform='rotate(-2deg)'}else sellar(el,t,d.en+.12,i%2?1.2:-1.5,d.hasta-.001)});
  nieve(t);cierre(t,${CARTEL});
};
/* El sello va pegado a la esquina de abajo del título, sin pisar las letras. */
for(const s of document.querySelectorAll('.sello')){const h=$('[data-e='+s.dataset.s+'] h2').getBoundingClientRect();s.style.top=(h.bottom-6)+'px';s.style.right='26px'}
`;
const html = pagina(css, cuerpo, js);
const video = `${T}/video.mp4`;
await grabar({ html, local: true, duracion: DURACION, salida: process.env.FOTOS ? (process.env.SALIDA_FOTOS ?? video) : video,
  antes: (page) => page.evaluate((a) => window.__preparar(a), atlas) });

/* ------------------------------------------------------------------ el sonido */
/** Los efectos de los juegos, con las mismas ondas y la misma envolvente que `tocar` en sus `sonido.ts`, en un wav. */
function efectos(ruta) {
  const HZ = 44100, pcm = new Float32Array(Math.ceil(DURACION * HZ));
  for (const [onda, de, a, en, dura, nivel] of NOTAS) {
    let fase = 0;
    const ataque = Math.min(0.005, dura / 3);
    for (let i = 0, k = Math.round(en * HZ); i < dura * HZ && k < pcm.length; i++, k++) {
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
const inv = ESCENAS.find((e) => e.id === 'invaders');
const golpes = [
  [efectos(`${T}/efectos.wav`), 0, 0.9],
  ...ESCENAS.slice(1).map((e) => [ru.tacho, e.en, 0.5]), [ru.tacho, CARTEL, 0.5],
  ...golpesDelCierre(CARTEL, ru),
];
// «Alien duce» de verdad, que es lo que suena en ese juego; en el resto, «Motorpsico» en 8 bits, que es lo que suena en el taxi.
const musica = [{ archivo: `${src.invaders}/public/audio/temas/alien-duce.mp3`, desde: inv.en + 0.05, dura: inv.dura - 0.1, corte: Number(process.env.CORTE ?? 0), sale: 0.12, vol: 0.48 }];
const audio = `${T}/audio.m4a`;
await bandaDeSonido({ golpes, musica, duracion: DURACION, salida: audio });
const mezcla = await conSerie({ serie: 'juegos', reel: DESTINO, responde: [], audio, suena: [[inv.en, inv.en + inv.dura]], duracion: DURACION, vol: 0.68 });
// `bandaDeSonido` normaliza y vuelve a levantar la banda: acá se la baja para que no salte contra el 8 bits.
await correr(FFMPEG, ['-y', '-i', mezcla, '-af', `volume=0.62:enable='between(t,${inv.en},${inv.en + inv.dura})'`, '-c:a', 'aac', '-b:a', '192k', `${T}/pareja.m4a`]);
await juntar(video, `${T}/pareja.m4a`, DESTINO);
console.log(`listo: ${DESTINO} (${DURACION.toFixed(1)} s) · ${ESCENAS.map((e) => `${e.id} ${e.en.toFixed(1)}`).join(' · ')} · cartel ${CARTEL.toFixed(1)}`);

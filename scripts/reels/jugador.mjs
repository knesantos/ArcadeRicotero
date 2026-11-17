// Reels — Cada jugador juega su juego en el fichín (`DIF-28` … `DIF-31`, `DIF-04`). Pedido del usuario: *"a cada
// personaje jugando su juego en el arcade"*. Un solo guion para los cuatro: JUGADOR 1 · LISTO, la partida en el tubo
// con el títere al lado (se sacude cuando erra, salta cuando acierta), su tema de los Redondos cuando la saca, y el
// cierre con INSERT COIN tachado y el nombre del juego.
//
//   npm run reels -- jugador DIF-28 barbazul                  Adiviná el tema, con su propio tema
//   npm run reels -- jugador DIF-29 el-cordero-atado          Sacalo por la letra, con los versos tachados
//   npm run reels -- jugador DIF-30 mi-perro-dinamita         Preguntas ricoteras, con la mecha de reloj
//   npm run reels -- jugador DIF-31 la-dracula-con-tacones    ¿Qué tipo de ricotero sos?, dos escenas y su cuadrante
//
// Quién juega a qué sale de `Docs/DIFUSION/salida.json`; la partida, de los datos del juego (`src/data/`). Lo largo
// (el enunciado, los versos) va impreso en la tarjeta, que se lee; en el tubo va lo corto. Los versos no se muestran
// enteros: van tachados con una palabra a la vista, como en el juego cuando todavía no la sacaste.
import { readFileSync } from 'node:fs';
import { CSS_BASE, JS_BASE } from './comun.mjs';
import { grabar, trabajo } from './motor.mjs';
import { CSS_TUBO, JS_TUBO, antesDeGrabar, audioDe, bandaDeSonido, cuerpoTubo, juntarConSonido, ruidosDeSalon } from './tubo.mjs';
import { JUEGOS } from '../../src/lib/sitio/copy.ts';
import { retrato } from '../../src/lib/bestiario/titeres.ts';
import { TINTA, titereSolo } from '../redes/salida.mjs';

const [DESTINO, QUIEN] = process.argv.slice(2);
const dato = (archivo) => JSON.parse(readFileSync(`src/data/${archivo}`, 'utf-8'));
const salida = JSON.parse(readFileSync('Docs/DIFUSION/salida.json', 'utf-8'));
const lista = salida.jugadores.lista;
const n = lista.findIndex((p) => p.bestia === QUIEN);
if (!DESTINO || n < 0) throw new Error(`Uso: npm run reels -- jugador DIF-XX <${lista.map((p) => p.bestia).join('|')}>`);
const T = trabajo();

const p = lista[n];
const bestia = dato('bestiario.json').bestias.find((b) => b.id === p.bestia);
const cancionero = new Map(dato('cancionero.json').temas.map((t) => [t.slug, t.titulo]));
const juego = JUEGOS.find((j) => j.href === p.juego);
const tinta = TINTA[juego.variante] ?? '--marca-rojo';
const r = retrato(p.bestia);
const TEMA = cancionero.get(bestia.tema);
const MUSICA = audioDe(p.bestia, bestia.tema);

const INTRO = 1.7;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

/* ------------------------------------------------------------------ las cuatro partidas */

/** Cada partida devuelve { datos, escena (JS), fin, golpes(r), musica(dur) }. */
const PARTIDAS = {
  // Adiviná el tema: la escalera 0,1 · 0,5 · 2. Erra dos veces y la saca a los dos segundos.
  '/juegos/adivinar-el-tema/': () => {
    const frag = `public/audio/fragmentos/${bestia.tema}.mp3`;
    const PASOS = [{ t: 2.1, s: 0.1 }, { t: 4.3, s: 0.5 }, { t: 6.5, s: 2 }];
    const ERR = [3.5, 5.7], SI = 9.3;
    const intentos = [[ERR[0] - 0.8, cancionero.get('todo-un-palo')], [ERR[1] - 0.8, cancionero.get('juguetes-perdidos')], [SI - 0.6, TEMA]];
    return {
      fin: SI + 2.4,
      datos: { PASOS, ERR, SI, intentos, etiquetas: ['0,1', '0,5', '2', '4'] },
      escena: `
function partida(t){
  limpiar();
  let paso=-1;D.PASOS.forEach((x,i)=>{if(t>=x.t)paso=i});
  D.etiquetas.forEach((e,i)=>{const x=8+i*31;
    if(i===paso){ctx.fillStyle=C.tesoro;ctx.fillRect(x,6,28,16);texto(e,x+14,9,10,C.clave)}
    else{caja(x,6,28,16,C['skay-3']);texto(e,x+14,9,10,i<paso?C.luz:C['skay-3'])}});
  titere(0,4,38,t,{si:D.SI,no:D.ERR});
  const suena=D.PASOS.find(x=>t>=x.t&&t<x.t+x.s+.3), erro=D.ERR.find(e=>t>=e&&t<e+.7);
  if(t>=D.SI){texto('LA SACÓ',98,48,12,C.tesoro);texto('A LOS 2 SEG',98,66,10,C.luz)}
  else if(erro!==undefined)texto('NO ERA',98,54,12,C.infierno);
  else if(suena){for(let b=0;b<6;b++){const h=4+Math.abs(Math.sin(t*23+b*1.7))*22;ctx.fillStyle=C.tesoro;ctx.fillRect(74+b*9,78-h,6,h)}}
  else if(Math.floor(t*2.5)%2===0)texto('¿CUÁL ES?',98,54,10,C.luz);
  let it=null;for(const x of D.intentos)if(t>=x[0])it=x;
  if(t>=D.SI)tarjeta('ERA',TEMA,'',TINTA);
  else if(it){const mal=D.ERR.some(e=>t>=e&&e>it[0]&&e<it[0]+1);tarjeta(mal?'NO ERA':'ARRIESGA',it[1]+(mal?' ✕':''),'',mal?'var(--texto-tenue)':TINTA)}
  else tarjeta(JUEGO.toUpperCase(),'¿Cuál es?','',TINTA);
}`,
      golpes: (ru) => [[ru.no, ERR[0]], [ru.no, ERR[1]], [ru.si, SI]],
      musica: (dur) => [...PASOS.map((x) => ({ archivo: frag, desde: x.t, dura: x.s, sale: 0.02, vol: 1 })), { archivo: frag, desde: SI, corte: 2, dura: Math.min(dur - SI - 0.1, 7.9), sale: 1.2 }],
    };
  },

  // Sacalo por la letra: un verso, erra; dos versos, la saca. Los versos van tachados, con una palabra a la vista.
  '/juegos/adivinar-por-la-letra/': () => {
    const item = dato('por-la-letra.json').items.find((i) => i.slug === bestia.tema);
    const tachado = (verso) => {
      const ps = verso.split(' ');
      const limpia = (w) => w.replace(/[^\p{L}]/gu, '');
      const ve = ps.reduce((m, w, i) => (limpia(w).length > limpia(ps[m]).length ? i : m), 0);
      return `<div class="verso">${ps.map((w, i) => `<i class="${i === ve ? 've' : ''}">${esc(w)}</i>`).join('')}</div>`;
    };
    const V = [2.1, 5.2], ERR = [4.4], SI = 7.9;
    const versos = [1, 2].map((k) => ({ k: `v${k}`, html: item.versos.slice(0, k).map(tachado).join('') }));
    const intentos = [[ERR[0] - 0.8, cancionero.get('queso-ruso')], [SI - 0.8, TEMA]];
    return {
      fin: SI + 2.4,
      datos: { V, ERR, SI, versos, intentos },
      escena: `
function partida(t){
  limpiar();
  const k=t>=D.V[1]?2:1;
  titere(0,4,38,t,{si:D.SI,no:D.ERR});
  texto(String(k),98,2,34,C.tesoro);texto(k===1?'VERSO':'VERSOS',98,38,10,C.luz);
  const erro=D.ERR.find(e=>t>=e&&t<e+.7);
  if(t>=D.SI)texto('LA SACÓ',98,62,12,C.tesoro);
  else if(erro!==undefined)texto('NO ERA',98,62,12,C.infierno);
  else if(Math.floor(t*2.5)%2===0)texto('¿CUÁL ES?',98,64,9,C.luz);
  let it=null;for(const x of D.intentos)if(t>=x[0])it=x;
  if(t>=D.SI)tarjeta('ERA',TEMA,'',TINTA);
  else{const mal=it&&D.ERR.some(e=>t>=e&&e>it[0]);const viva=it&&(!mal||t<D.ERR[0]+.8);
    tarjeta(viva?(mal?'NO ERA: ':'ARRIESGA: ')+it[1]+(mal?' ✕':''):JUEGO.toUpperCase(),D.versos[k-1],'',TINTA)}
}`,
      golpes: (ru) => [[ru.blip, V[0]], [ru.no, ERR[0]], [ru.blip, V[1]], [ru.si, SI]],
      musica: (dur) => [{ archivo: MUSICA, desde: SI, dura: Math.min(dur - SI - 0.1, 9.8), sale: 1.2 }],
    };
  },

  // Preguntas ricoteras: la pregunta que lo nombra, cuatro opciones y la mecha de reloj.
  '/quiz/': () => {
    const q = dato('quiz.json').items.find((i) => i.id === 'QZ-050');
    if (q.estado !== 'listo') throw new Error('QZ-050 ya no está listo: elegí otra pregunta');
    const bien = q.opciones.findIndex((o) => o.correcta);
    const otras = q.opciones.map((_, i) => i).filter((i) => i !== bien);
    const CURSOR = [[2.1, otras[0]], [2.9, otras[1]], [3.7, otras[2]], [4.5, bien]];
    const SI = 5.3;
    return {
      fin: SI + 2.6,
      datos: { CURSOR, SI, bien, opciones: q.opciones.map((o) => o.texto.toUpperCase()), enunciado: { k: 'q', html: esc(q.enunciado) } },
      escena: `
function partida(t){
  limpiar();
  titere(0,-2,40,t,{si:D.SI});
  // La mecha: se va quemando mientras piensa, y se apaga cuando contesta.
  const k=1-cl((Math.min(t,D.SI)-2.1)/8), fin=66+Math.round(62*k);
  ctx.fillStyle=C['skay-2'];ctx.fillRect(66,6,fin-66,3);
  if(t<D.SI){ctx.fillStyle=Math.floor(t*14)%2?C.tesoro:C.infierno;ctx.fillRect(fin-1,4,4,7)}
  let cur=-1;for(const [t0,i] of D.CURSOR)if(t>=t0)cur=i;
  D.opciones.forEach((o,i)=>{const y=18+i*20, ok=t>=D.SI&&i===D.bien;
    if(i===cur&&(t<D.SI||Math.floor(t*10)%2===0||t>D.SI+.6)){ctx.fillStyle=C.tesoro;ctx.fillRect(59,y+2,4,8)}
    texto(o,66,y,10,ok?C.tesoro:(t>=D.SI?C['skay-3']:C.luz),'left')});
  tarjeta(t>=D.SI?'BIEN ✔':'PREGUNTA 1 DE 8',D.enunciado,'',TINTA,true);
}`,
      golpes: (ru) => [...CURSOR.map(([t0]) => [ru.blip, t0, 0.8]), [ru.si, SI]],
      musica: (dur) => [{ archivo: MUSICA, desde: SI, dura: Math.min(dur - SI - 0.1, 9.8), sale: 1.2 }],
    };
  },

  // ¿Qué tipo de ricotero sos?: dos escenas de la noche, sin respuesta correcta, y el cuadrante donde cae.
  '/juegos/dos-ejes/': () => {
    const d = dato('dos-ejes.json');
    const elige = [['EJ-046', 'caos'], ['EJ-042', 'oscuridad']];
    const escenas = elige.map(([id, polo], k) => {
      const it = d.items.find((i) => i.id === id);
      if (it.estado !== 'listo') throw new Error(`${id} ya no está listo: elegí otra escena`);
      const desde = 2.0 + k * 3.4;
      return { desde, elige: desde + 2.4, momento: d.momentos.find((m) => m.id === it.momento).nombre.toUpperCase(), enunciado: { k: id, html: esc(it.enunciado) },
        opciones: it.opciones.map((o) => o.texto.toUpperCase()), cual: it.opciones.findIndex((o) => o.polo === polo) };
    });
    const polos = elige.map(([, polo]) => polo);
    const cu = d.cuadrantes.find((c) => polos.includes(c.luzOscuridad) && polos.includes(c.ordenCaos));
    const RES = 2.0 + elige.length * 3.4;
    return {
      fin: RES + 2.8,
      datos: { escenas, RES, cuadrante: cu.nombre, arriba: cu.luzOscuridad === 'luz', izquierda: cu.ordenCaos === 'orden' },
      escena: `
function partida(t){
  limpiar();
  if(t>=D.RES){
    // El plano de dos ejes, y ella parada en su cuadrante. Sin puntaje.
    ctx.fillStyle=C['skay-3'];ctx.fillRect(W/2,12,1,H-25);ctx.fillRect(4,H/2,W-8,1);
    texto('LUZ',W/2,0,10,C.luz);texto('OSCURIDAD',W/2,H-12,10,C.luz);texto('ORDEN',2,H/2-13,10,C.luz,'left');texto('CAOS',W-2,H/2-13,10,C.luz,'right');
    const x=D.izquierda?22:W-22-26, y=D.arriba?14:H/2+10, salto=-Math.abs(Math.sin((t-D.RES)*9))*6*Math.exp(-(t-D.RES)*1.6);
    if(Math.floor(t*4)%2===0)caja(x-3,y-3,32,32,C.tesoro,2);
    if(SP.chico[0])ctx.drawImage(SP.chico[0],x,Math.round(y+salto));
    tarjeta('TU NOCHE',D.cuadrante,'',TINTA);return;
  }
  let e=D.escenas[0];for(const x of D.escenas)if(t>=x.desde)e=x;
  if(SP.chico[0])ctx.drawImage(SP.chico[0],4,2);
  texto(e.momento,36,10,10,C.tesoro,'left');
  e.opciones.forEach((o,i)=>{const y=34+i*33, ya=t>=e.elige, mia=i===e.cual;
    caja(4,y,126,30,ya&&mia?C.tesoro:C['skay-3'],ya&&mia?2:1);
    const lineas=o.length>15?2:1;parrafo(o,9,y+(lineas===2?3:9),10,ya&&!mia?C['skay-3']:C.luz,15)});
  tarjeta(e.momento,e.enunciado,'',TINTA,true);
}`,
      golpes: (ru) => [...escenas.map((e) => [ru.blip, e.elige]), [ru.listo, RES]],
      musica: (dur) => [{ archivo: MUSICA, desde: RES, dura: Math.min(dur - RES - 0.1, 9.8), sale: 1.2 }],
    };
  },
};

const partida = PARTIDAS[p.juego]?.();
if (!partida) throw new Error(`No hay partida escrita para ${p.juego}`);
const CARTEL = partida.fin;
const DURACION = CARTEL + 3.9;

const cuerpo = cuerpoTubo({ retratos: [{ caja: r.caja, svg: titereSolo(r.svg) }], juego: esc(juego.titulo), tinta });
const js = `${JS_BASE}${JS_TUBO}
const D=${JSON.stringify(partida.datos)}, TEMA=${JSON.stringify(TEMA)}, JUEGO=${JSON.stringify(juego.titulo)}, TINTA='var(${tinta})';
${partida.escena}
window.__cuadro=t=>{
  if(t<${INTRO}){
    limpiar();titere(0,W/2-29,4,t,{si:.25});
    texto('JUGADOR 1',W/2,68,11,C.tesoro);if(Math.floor(t*5)%2===0)texto('LISTO',W/2,84,10,C.luz);
    tarjeta('JUGADOR ${n + 1} DE ${lista.length}',${JSON.stringify(bestia.nombre)},TEMA,TINTA);
  } else partida(t);
  cuantizar();
  cierre(t,${CARTEL});
};`;
const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=360,initial-scale=1"><style>${CSS_BASE}${CSS_TUBO}</style></head><body>${cuerpo}<script>${js}</script></body></html>`;

const video = `${T}/video.mp4`;
await grabar({ html, local: true, duracion: DURACION, salida: video, antes: antesDeGrabar(1) });

const ru = await ruidosDeSalon(T);
const audio = `${T}/audio.m4a`;
await bandaDeSonido({ golpes: [[ru.listo, 0.2, 0.8], ...partida.golpes(ru), [ru.tacho, CARTEL + 1, 0.9]], musica: partida.musica(DURACION), duracion: DURACION, salida: audio });
await juntarConSonido(video, audio, DESTINO);
console.log(`listo: ${DESTINO} (${DURACION.toFixed(1)} s) · ${bestia.nombre} juega a ${juego.titulo}`);

/**
 * Las piezas de la salida de las cuentas en clave fichín (`DIF-03`, `DIF-04`, `Docs/DIFUSION/salida.json`):
 *
 *   adelanto-feed.jpg / adelanto-historia.jpg   el mueble apagado con el cartón (`DIF-24`)
 *   jugadores-1..6.jpg                          el carrusel del elegí jugador, 1080x1350 (`DIF-25`)
 *   jugador-historia-1..6.jpg                   las mismas en historias, 1080x1920, con el hueco de la pegatina (`DIF-26`)
 *   destacada-*.jpg                             las fichas de las destacadas (`DIF-21`)
 *
 * Afuera del tubo todo es imprenta (`D-41`): los títeres van con sus recortes reales (`retrato()` de
 * `titeres.ts`), no pixelados; las barras de oído, apuro y paciencia son cuadros de sello. Tinta plana de
 * `tokens.css`, borde grueso, cinta y giro. Sin sombras ni degradados.
 *
 * Las historias le dejan el lugar a la pegatina (encuesta o enlace) y no la dibujan. Arriba y abajo quedan
 * libres los 250 y 340 px que Instagram tapa.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { JUEGOS } from '../../src/lib/sitio/copy.ts';
import { retrato } from '../../src/lib/bestiario/titeres.ts';
import { estilosDeTiteres } from '../reels/comun.mjs';
import { ficha, mueble, PANTALLA } from '../reels/mueble.mjs';

const raiz = () => pathToFileURL(resolve('.')).href;
const escapar = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** La tinta de cada variante del portal: la del juego que juega cada jugador. Solo nombres de token. */
export const TINTA = {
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

const BESTIAS = new Map(JSON.parse(readFileSync('src/data/bestiario.json', 'utf-8')).bestias.map((b) => [b.id, b]));
const TEMAS = new Map(JSON.parse(readFileSync('src/data/cancionero.json', 'utf-8')).temas.map((t) => [t.slug, t]));

/**
 * El títere solo, sin su escena: los retratos del elenco traen el fondo del recinto (`*-lejos`, `*-piso`),
 * pegado en (0, 0) con el ancho entero del recinto. Afuera del bestiario el jugador va recortado, como
 * el lobo y el cordero, que no traen escena.
 */
export function titereSolo(svg) {
  const attr = (tag, n) => Number((new RegExp(`\\s${n}="(-?[\\d.]+)"`).exec(tag) ?? [])[1]);
  return svg.replace(/<image\b[^>]*\/>/g, (tag) => (attr(tag, 'x') === 0 && attr(tag, 'y') === 0 && attr(tag, 'width') >= 600 ? '' : tag));
}

/** El jugador con todo lo que hace falta para dibujarlo. */
export function armarJugador(p) {
  const juego = JUEGOS.find((j) => j.href === p.juego);
  const bestia = BESTIAS.get(p.bestia);
  const r = retrato(p.bestia);
  // Las piezas se piden desde la raíz del sitio; al imprimir desde el disco, se apuntan a `public/`.
  const svg = titereSolo(r.svg).replace(/href="\//g, `href="${raiz()}/public/`);
  // Su tema: el de la bestia en el bestiario, con el recorte que arranca en el verso que la nombra.
  const tema = { slug: bestia.tema, titulo: TEMAS.get(bestia.tema).titulo, audio: `/audio/bestiario/${p.bestia}.mp3` };
  return { ...p, nombre: bestia.nombre, tema, titulo: juego.titulo, tinta: `var(${TINTA[juego.variante] ?? '--marca-rojo'})`, retrato: { caja: r.caja, svg } };
}

function cabeza(ancho, alto, css) {
  const r = raiz();
  const fuente = (familia, archivo) => `@font-face{font-family:'${familia}';src:url('${r}/public/fuentes/${archivo}')}`;
  return `<!doctype html><html lang="es"><head><meta charset="utf-8">
<link rel="stylesheet" href="${r}/src/styles/tokens.css">
<style>
${fuente('Archivo Black', 'archivo-black.woff2')}
${fuente('Patricio Rey Fan', 'patricio-rey.woff')}
*{box-sizing:border-box;margin:0}
html,body{width:${ancho}px;height:${alto}px;overflow:hidden}
body{background:var(--fondo);color:var(--texto);font-family:var(--fuente);position:relative}
body::after{content:'';position:absolute;inset:0;background-image:var(--textura-grano);background-size:140px;opacity:.2;pointer-events:none}
${estilosDeTiteres()}
.sello{font-family:var(--fuente-rotulada);letter-spacing:.12em;border:3px solid currentColor;border-radius:3px;padding:6px 14px;display:inline-block;transform:rotate(-2deg)}
h1{font-family:var(--fuente-rotulada);font-weight:400;line-height:1;text-wrap:balance}
.firma{font-family:var(--fuente-marca-firma);white-space:nowrap;transform:rotate(-3deg);transform-origin:left bottom}
.url{font-family:var(--fuente-rotulada);letter-spacing:.06em}
.cuadro{position:relative;border:6px solid currentColor;border-radius:3px;background:var(--fondo)}
.cuadro svg{display:block;width:100%;height:100%}
.cuadro::before{content:'';position:absolute;top:-22px;left:50%;width:150px;height:38px;transform:translateX(-50%) rotate(-4deg);background:var(--papel-borde);opacity:.85;z-index:2}
.barras{display:grid;grid-template-columns:auto 1fr;gap:14px 28px;align-items:center}
.barras dt{font-family:var(--fuente-rotulada);letter-spacing:.1em;color:var(--texto-tenue)}
.barras dd{display:flex;gap:10px}
.barras i{display:block;border:4px solid currentColor;border-radius:3px}
.barras i.si{background:currentColor}
${css}
</style></head><body>`;
}

const pantallaDeRetrato = (j) => `<svg viewBox="${j.retrato.caja}" preserveAspectRatio="xMidYMid meet">${j.retrato.svg}</svg>`;

const barras = (j, lado) => {
  const fila = (nombre, v) => `<dt>${nombre}</dt><dd>${Array.from({ length: 5 }, (_, i) => `<i class="${i < v ? 'si' : ''}" style="width:${lado}px;height:${lado}px"></i>`).join('')}</dd>`;
  return `<dl class="barras" style="color:${j.tinta}">${fila('OÍDO', j.oido)}${fila('APURO', j.apuro)}${fila('PACIENCIA', j.paciencia)}</dl>`;
};

/**
 * Las piezas del elegí jugador. `alto` 1350 (carrusel) o 1920 (historia). En la historia, `hueco` deja el
 * lugar de la pegatina.
 */
function lienzo(alto, css, cuerpo) {
  const historia = alto > 1350;
  return `${cabeza(1080, alto, `
body{border:14px solid var(--marca-rojo);padding:${historia ? '250px 84px 340px' : '72px 84px'};display:flex;flex-direction:column;gap:${historia ? 34 : 30}px}
.arriba{display:flex;justify-content:space-between;align-items:center;font-family:var(--fuente-rotulada);letter-spacing:.1em}
.arriba .sello{font-size:26px;color:var(--marca-rojo)}
.arriba .libre{font-size:24px;color:var(--acento-2)}
.pie{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;margin-top:auto}
.pie .firma{font-size:52px;color:var(--marca-rojo)}
.pie .url{font-size:22px}
.hueco{flex:none}
${css}`)}${cuerpo}</body></html>`;
}

const arriba = (izq) => `<div class="arriba"><span class="sello">${izq}</span></div>`;
const pie = () => `<div class="pie"><span class="firma">FICHÍN RICOTERO</span><span class="url">FICHINRICOTERO.COM.AR</span></div>`;

/** La pantalla de elegir: los cuatro en cuadros, el primero con el cursor del jugador uno. */
export function elegir(js, alto, hueco = 0) {
  const historia = alto > 1350;
  const lado = historia ? 400 : 380;
  return lienzo(alto, `
h1{font-size:${historia ? 140 : 120}px}
.grilla{display:grid;grid-template-columns:repeat(2,${lado}px);gap:${historia ? 46 : 40}px 52px;justify-content:center;margin-top:10px}
.celda{display:flex;flex-direction:column;align-items:center;gap:16px}
.celda .cuadro{width:${lado}px;height:${Math.round(lado * (historia ? 0.62 : 0.66))}px;padding:10px}
.celda:nth-child(odd) .cuadro{transform:rotate(-1.5deg)} .celda:nth-child(even) .cuadro{transform:rotate(1.2deg)}
.celda .nombre{font-family:var(--fuente-rotulada);font-size:30px;text-align:center}
.cursor{outline:8px solid var(--acento-2);outline-offset:10px}
.uno{position:absolute;top:-34px;right:-26px;z-index:3;font-family:var(--fuente-rotulada);font-size:24px;color:var(--fondo);background:var(--acento-2);padding:4px 10px;border-radius:3px;transform:rotate(6deg)}
`, `${arriba('1 JUGADOR')}
<h1>ELEGÍ JUGADOR</h1>
<div class="grilla">${js.map((j, i) => `<div class="celda" style="color:${j.tinta}">
  <div class="cuadro${i === 0 ? ' cursor' : ''}">${i === 0 ? '<span class="uno">1P</span>' : ''}${pantallaDeRetrato(j)}</div>
  <span class="nombre">${escapar(j.nombre)}</span></div>`).join('')}</div>
${hueco ? `<div class="hueco" style="height:${hueco}px"></div>` : ''}
${pie()}`);
}

/** La ficha de un jugador: el recorte grande, lo que dice, las barras y el juego que juega. */
export function jugador(j, i, total, alto, hueco = 0) {
  const historia = alto > 1350;
  return lienzo(alto, `
body{border-color:${j.tinta}}
.arriba .sello{color:${j.tinta}}
.cuadro{color:${j.tinta};height:${historia ? 420 : 380}px;flex:none;padding:16px;transform:rotate(-1.4deg)}
h1{font-size:${historia ? 100 : 80}px}
.juega .dice{font-family:var(--fuente-marca-firma);line-height:1.1;font-size:${historia ? 60 : 52}px;color:${j.tinta};transform:rotate(-2deg);transform-origin:left}
.barras dt{font-size:26px}
.juega{display:flex;flex-direction:column;gap:8px}
.juega b{font-family:var(--fuente-rotulada);font-weight:400;font-size:24px;letter-spacing:.12em;color:var(--texto-tenue)}
.juega span{font-family:var(--fuente-rotulada);font-size:${historia ? 48 : 40}px;color:${j.tinta}}
.juega p{font-size:30px;line-height:1.3;color:var(--texto-tenue)}
`, `${arriba(`JUGADOR ${i} DE ${total}`)}
<div class="cuadro">${pantallaDeRetrato(j)}</div>
<h1>${escapar(j.nombre)}</h1>
<div class="juega"><b>SU TEMA</b><p class="dice">${escapar(j.tema.titulo)}</p></div>
${barras(j, historia ? 50 : 38)}
<div class="juega"><b>JUEGA</b><span>${escapar(j.titulo)}</span></div>
${hueco ? `<div class="hueco" style="height:${hueco}px"></div>` : ''}
${pie()}`);
}

/** El cierre: INSERT COIN tachado y la ficha que no hace falta. */
export function cierre(alto, hueco = 0) {
  const historia = alto > 1350;
  return lienzo(alto, `
.medio{display:grid;place-items:center;flex:1}
.medio .ficha{transform:rotate(-8deg)}
h1{font-size:${historia ? 170 : 150}px;color:var(--acento-2)}
.coin{position:relative;align-self:flex-start;font-family:var(--fuente-rotulada);font-size:${historia ? 112 : 100}px;line-height:1;color:var(--papel);white-space:nowrap}
.coin svg{position:absolute;left:-20px;top:6px;width:calc(100% + 40px);height:calc(100% + 28px);overflow:visible}
.coin path{fill:none;stroke:var(--marca-rojo);stroke-width:14;stroke-linecap:round}
h1.libre{font-size:${historia ? 92 : 104}px;white-space:nowrap;border:8px solid currentColor;border-radius:3px;padding:10px 26px;align-self:flex-start;transform:rotate(-4deg)}
p{font-size:42px;line-height:1.3;color:var(--texto-tenue);max-width:24ch}
`, `<div class="coin">INSERT COIN<svg viewBox="0 0 300 70" preserveAspectRatio="none"><path d="M4 52 C 70 40, 150 30, 296 14"/></svg></div>
<div class="medio">${ficha({ tam: historia ? 420 : 380 })}</div>
${hueco ? `<div class="hueco" style="height:${hueco}px"></div>` : ''}
${pie()}`);
}

/** El adelanto: el mueble apagado, con el cartón pegado sobre el tubo. */
export function adelanto(a, alto) {
  const escala = (alto * 0.9) / 640;
  const P = PANTALLA;
  return `${cabeza(1080, alto, `
body{display:grid;place-items:center}
.caja{position:relative;width:${360 * escala}px;height:${640 * escala}px}
.caja .mueble{width:100%;height:100%;display:block}
.carton{position:absolute;left:${(P.x - 10) * escala}px;top:${(P.y + 52) * escala}px;width:${(P.ancho + 20) * escala}px;
  background:var(--papel);color:var(--fondo);font-family:var(--fuente-rotulada);font-size:${38 * escala / 2}px;line-height:1.05;
  text-align:center;padding:${14 * escala}px ${10 * escala}px;transform:rotate(-5deg);border:3px solid var(--papel-borde)}
.carton::before,.carton::after{content:'';position:absolute;top:-${12 * escala}px;width:${46 * escala}px;height:${18 * escala}px;background:var(--papel-borde);opacity:.9}
.carton::before{left:-${8 * escala}px;transform:rotate(-30deg)} .carton::after{right:-${8 * escala}px;transform:rotate(28deg)}
`)}<div class="caja">${mueble({ marca: `${raiz()}/public/marca/fr.svg` })}<div class="carton">${escapar(a.carton.toUpperCase())}</div></div></body></html>`;
}

/** La tapa de una destacada: una ficha acuñada con la palabra, en el círculo que muestra Instagram. */
export function destacada(d) {
  return `${cabeza(1080, 1920, 'body{display:grid;place-items:center}')}${ficha({ palabra: escapar(d.palabra), tam: 800, fuente: 'var(--fuente-marca-firma)' })}</body></html>`;
}

export const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Todo lo que imprime `npm run redes -- salida`: [html, ancho, alto, archivo]. */
export function piezasDeLaSalida(salida) {
  const dir = 'public/redes/salida';
  const js = salida.jugadores.lista.map(armarJugador);
  const n = js.length;
  const feed = [elegir(js, 1350), ...js.map((j, i) => jugador(j, i + 1, n, 1350)), cierre(1350)];
  const historias = [elegir(js, 1920, 300), ...js.map((j, i) => jugador(j, i + 1, n, 1920, 170)), cierre(1920, 230)];
  return [
    [adelanto(salida.adelanto, 1350), 1080, 1350, `${dir}/adelanto-feed.jpg`],
    [adelanto(salida.adelanto, 1920), 1080, 1920, `${dir}/adelanto-historia.jpg`],
    ...feed.map((h, i) => [h, 1080, 1350, `${dir}/jugadores-${i + 1}.jpg`]),
    ...historias.map((h, i) => [h, 1080, 1920, `${dir}/jugador-historia-${i + 1}.jpg`]),
    ...salida.destacadas.fichas.map((d) => [destacada(d), 1080, 1920, `${dir}/destacada-${slug(d.nombre)}.jpg`]),
  ];
}

/** La hoja para copiar y pegar el día de la salida. */
export function hojaDeTextos(salida, calendario) {
  const { instagram, x } = salida.perfil;
  const bloque = (t) => `\`\`\`\n${t}\n\`\`\``;
  const reel = calendario.posteos.find((p) => p.id === 'DIF-27');
  const a = salida.adelanto;
  const j = salida.jugadores;
  const js = j.lista.map(armarJugador);
  const total = js.length + 2;
  return `# La salida: textos para copiar

> Lo genera \`npm run redes -- salida\` desde \`Docs/DIFUSION/salida.json\` y el calendario. No se edita a mano:
> se cambia el JSON y se vuelve a correr. El orden y el porqué están en \`DIF-03\` y \`DIF-04\`.

## Perfil

**Instagram** · usuario \`${instagram.usuario}\` · nombre «${instagram.nombre}» · enlace \`${salida.enlace}\`

${bloque(instagram.bio)}

**X** · usuario \`${x.usuario}\` · nombre «${x.nombre}» · enlace \`${salida.enlace}\`

${bloque(x.bio)}

Foto: \`public/redes/perfil.jpg\` en las dos. Banner de X: \`public/redes/banner-x.jpg\`.

## La víspera · ${a.id} · el adelanto

Instagram, al muro: \`public/redes/salida/adelanto-feed.jpg\`; y a historias: \`adelanto-historia.jpg\`.

${bloque(a.instagram)}

X, con \`adelanto-feed.jpg\`:

${bloque(a.x)}

Descripción: ${a.alt}

## El día · Instagram

### ${reel?.id ?? 'DIF-27'} · el reel *Sin ficha*

Video: \`public/redes/DIF-27.mp4\`. Fijalo.

${reel ? bloque(reel.instagram) : '(falta en el calendario)'}

Descripción: ${reel?.alt ?? ''}

### ${j.id} · el carrusel del elegí jugador

Láminas: \`public/redes/salida/jugadores-1.jpg\` … \`jugadores-${total}.jpg\`, en orden. Fijalo.

${bloque(j.instagram)}

Descripción: ${j.alt}

### ${j.historias} · las historias

1. \`jugador-historia-1.jpg\` · elegí jugador · pegatina de **encuesta**, «${j.encuesta}»:
${js.map((p) => `   - ${p.nombre}`).join('\n')}
${js.map((p, i) => `${i + 2}. \`jugador-historia-${i + 2}.jpg\` · ${p.nombre} (su tema: ${p.tema.titulo}) · pegatina de **enlace** a \`${salida.enlace.replace(/\/$/, '')}${p.juego}\`, con el texto «Jugá»`).join('\n')}
${total}. \`jugador-historia-${total}.jpg\` · insert coin · pegatina de **enlace** a \`${salida.enlace}\`, con el texto «Entrá»

Todas en \`public/redes/salida/\`. Guardalas en la destacada **Jugá**.

### ${salida.destacadas.id} · las destacadas

${salida.destacadas.fichas.map((d) => `- **${d.nombre}**: tapa \`public/redes/salida/destacada-${slug(d.nombre)}.jpg\`. Guarda: ${d.guarda}`).join('\n')}

## El día · X

### ${salida.hilo.id} · el hilo (se fija el primero)

${salida.hilo.tuits.map((t, i) => `**${i + 1}.**${t.pieza ? ` Con \`public/${t.pieza}\`.` : ''}\n\n${bloque(t.texto)}`).join('\n\n')}

### ${salida.relevo.id} · el relevo, desde tu cuenta personal

Citando el primer tuit del hilo:

${bloque(salida.relevo.texto)}
`;
}

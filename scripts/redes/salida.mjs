/**
 * Las piezas de la salida de las cuentas (`DIF-03`, `Docs/DIFUSION/salida.json`): el carrusel de
 * presentación (1080x1350, que también ilustra el hilo de X), las historias (1080x1920) y las tapas
 * de las destacadas (1080x1920, de las que Instagram muestra el círculo del medio).
 *
 * Mismo idioma que los carteles de `redes.mjs`: tinta plana de `tokens.css`, borde grueso del color
 * del disco, recorte pegado con cinta y torcido, sello de goma. Sin sombras ni degradados.
 *
 * Las historias le dejan el lugar a la pegatina de Instagram (encuesta, pregunta, enlace) y no la
 * dibujan: la pegatina de verdad es la que se toca. Arriba y abajo quedan libres los 250 y 340 px
 * que Instagram tapa con el nombre de la cuenta y la caja de respuesta.
 */
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const raiz = () => pathToFileURL(resolve('.')).href;
const escapar = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** El nombre que va en el sello de cada disco. */
export const NOMBRE_DISCO = {
  gulp: 'GULP!',
  oktubre: 'OKTUBRE',
  'un-baion-para-el-ojo-idiota': 'UN BAIÓN PARA EL OJO IDIOTA',
  'bang-bang-estas-liquidado': '¡BANG! ¡BANG! ESTÁS LIQUIDADO',
  'la-mosca-y-la-sopa': 'LA MOSCA Y LA SOPA',
  'lobo-suelto': 'LOBO SUELTO',
  luzbelito: 'LUZBELITO',
  'ultimo-bondi-a-finisterre': 'ÚLTIMO BONDI A FINISTERRE',
  'momo-sampler': 'MOMO SAMPLER',
};

const tinta = (disco) => `var(--disco-${disco}-tinta)`;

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
.sello{font-family:var(--fuente-rotulada);letter-spacing:.12em;border:3px solid currentColor;border-radius:3px;
  padding:6px 14px;display:inline-block;transform:rotate(-2deg)}
.recorte{margin:0;transform:rotate(2.5deg);border:10px solid var(--papel);position:relative;background:var(--papel);line-height:0}
.recorte::before{content:'';position:absolute;top:-26px;left:50%;width:180px;height:44px;
  transform:translateX(-50%) rotate(-4deg);background:var(--papel-borde);opacity:.85}
.recorte img{display:block;max-width:100%;object-fit:contain}
.suelto{display:block;object-fit:contain}
h1{font-family:var(--fuente-rotulada);font-weight:400;line-height:1.02;text-wrap:balance}
.firma{font-family:var(--fuente-marca-firma);white-space:nowrap;transform:rotate(-3deg);transform-origin:left bottom}
.url{font-family:var(--fuente-rotulada);letter-spacing:.06em}
${css}
</style></head><body>`;
}

/** El arte: una tapa o un detalle va recortado con cinta; un dibujo con fondo transparente, suelto. */
function arte(ruta, alto) {
  if (!ruta) return '';
  const src = `${raiz()}/public/${ruta}`;
  const recortado = /\.jpe?g$/.test(ruta);
  return recortado
    ? `<figure class="recorte"><img src="${src}" alt="" style="height:min(${alto}px, calc(100cqh - 70px));width:auto;max-width:100%"></figure>`
    : `<img class="suelto" src="${src}" alt="" style="height:min(${alto}px, calc(100cqh - 20px));width:auto;max-width:100%">`;
}

/** Una lámina del carrusel. La primera es la portada: la FR grande y sin cinta. */
export function lamina(l, i, total) {
  const portada = i === 0;
  const c = tinta(l.disco);
  return `${cabeza(1080, 1350, `
body{border:14px solid ${c};padding:76px 84px;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto ${portada ? '1fr auto' : 'auto 1fr'} auto;gap:40px}
.arriba{display:flex;justify-content:space-between;align-items:flex-start}
.sello{font-size:26px;color:${c}}
.cuenta{font-family:var(--fuente-rotulada);font-size:26px;color:var(--texto-tenue);letter-spacing:.08em}
.medio{display:grid;place-items:center;min-height:0;container-type:size}
h1{font-size:${portada ? 104 : 88}px}
p{font-size:40px;line-height:1.3;color:var(--texto-tenue);max-width:24ch;margin-top:26px}
.pie{display:flex;justify-content:space-between;align-items:flex-end}
.pie{gap:24px}
.firma{font-size:52px;color:${c}}
.url{font-size:22px}
`)}
<div class="arriba"><span class="sello">${escapar(NOMBRE_DISCO[l.disco])}</span><span class="cuenta">${i + 1} / ${total}</span></div>
${portada
    ? `<div class="medio">${arte(l.arte, 420)}</div><div><h1>${escapar(l.titulo)}</h1><p>${escapar(l.bajada)}</p></div>`
    : `<div><h1>${escapar(l.titulo)}</h1><p>${escapar(l.bajada)}</p></div><div class="medio">${arte(l.arte, /\.jpe?g$/.test(l.arte ?? '') ? 430 : 470)}</div>`}
<div class="pie"><span class="firma">FICHÍN RICOTERO</span><span class="url">FICHINRICOTERO.COM.AR</span></div>
</body></html>`;
}

/** Una historia. La pegatina tiene su lugar vacío en el tercio de abajo, sobre la zona libre. */
export function historia(h) {
  const c = tinta(h.disco);
  const conPegatina = Boolean(h.pegatina);
  const alto = conPegatina ? 340 : 560;
  return `${cabeza(1080, 1920, `
body{border:14px solid ${c};padding:250px 90px 340px;display:flex;flex-direction:column;gap:30px}
.sello{font-size:28px;color:${c};align-self:flex-start}
h1{font-size:${[...h.titulo].length > 22 ? 120 : 144}px}
p{font-size:50px;line-height:1.28;color:var(--texto-tenue);max-width:22ch}
.arte{display:grid;place-items:center;min-height:0;container-type:size;${conPegatina ? `flex:none;height:${alto + 40}px` : 'flex:1'}}
.lugar{flex:1;min-height:${h.pegatina === 'enlace' ? 200 : 320}px}
.firma{font-size:62px;color:${c};align-self:flex-start;flex:none}
`)}
<span class="sello">${escapar(NOMBRE_DISCO[h.disco])}</span>
<h1>${escapar(h.titulo)}</h1>
<p>${escapar(h.bajada)}</p>
${h.arte ? `<div class="arte">${arte(h.arte, alto)}</div>` : '<div class="arte"></div>'}
${conPegatina ? '<div class="lugar"></div>' : ''}
<span class="firma">FICHÍN RICOTERO</span>
</body></html>`;
}

/** La tapa de una destacada: Instagram recorta un círculo del medio, así que todo vive ahí. */
export function destacada(d) {
  const c = tinta(d.disco);
  const largo = [...d.palabra].length;
  return `${cabeza(1080, 1920, `
body{display:grid;place-items:center}
.aro{width:760px;height:760px;border-radius:50%;border:22px solid ${c};display:grid;place-items:center;transform:rotate(-4deg)}
.palabra{font-family:var(--fuente-marca-firma);font-size:${largo > 5 ? 150 : 200}px;color:${c};line-height:1}
`)}
<div class="aro"><span class="palabra">${escapar(d.palabra)}</span></div>
</body></html>`;
}

/** Todo lo que imprime `npm run redes -- salida`: [html, ancho, alto, archivo]. */
export function piezasDeLaSalida(salida, quiz) {
  const dir = 'public/redes/salida';
  const ls = salida.carrusel.laminas;
  return [
    ...ls.map((l, i) => [lamina(l, i, ls.length), 1080, 1350, `${dir}/carrusel-${i + 1}.jpg`]),
    ...salida.historias.cuadros.map((h, i) => [historia(h), 1080, 1920, `${dir}/historia-${i + 1}.jpg`]),
    ...salida.destacadas.tapas.map((d) => [destacada(d), 1080, 1920, `${dir}/destacada-${slug(d.nombre)}.jpg`]),
  ];
}

export const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** La hoja para copiar y pegar el día de la salida: bios, epígrafes, hilo, encuesta, pregunta y relevo. */
export function hojaDeTextos(salida, quiz, calendario) {
  const { instagram, x } = salida.perfil;
  const bloque = (t) => `\`\`\`\n${t}\n\`\`\``;
  const reel = calendario.posteos.find((p) => p.id === 'DIF-18');
  const h = salida.historias.cuadros;
  const encuesta = h.find((c) => c.pegatina === 'encuesta');
  const pq = h.find((c) => c.pegatina === 'pregunta');
  const q = pq && quiz.get(pq.quiz);
  const enlace = h.find((c) => c.pegatina === 'enlace');
  const destacadas = salida.destacadas.tapas;
  return `# La salida: textos para copiar

> Lo genera \`npm run redes -- salida\` desde \`Docs/DIFUSION/salida.json\` y el calendario. No se edita a mano:
> se cambia el JSON y se vuelve a correr. El orden y el porqué están en \`DIF-03\`.

## Perfil

**Instagram** · usuario \`${instagram.usuario}\` · nombre «${instagram.nombre}» · enlace \`${salida.enlace}\`

${bloque(instagram.bio)}

**X** · usuario \`${x.usuario}\` · nombre «${x.nombre}» · enlace \`${salida.enlace}\`

${bloque(x.bio)}

Foto: \`public/redes/perfil.jpg\` en las dos. Banner de X: \`public/redes/banner-x.jpg\`.

## Instagram

### ${reel?.id ?? 'DIF-18'} · reel de presentación

Video: \`public/redes/DIF-18.mp4\`. Fijalo.

${reel ? bloque(reel.instagram) : '(falta en el calendario)'}

Descripción: ${reel?.alt ?? ''}

### ${salida.carrusel.id} · carrusel de presentación

Láminas: \`public/redes/salida/carrusel-1.jpg\` … \`carrusel-${salida.carrusel.laminas.length}.jpg\`, en orden. Fijalo.

${bloque(salida.carrusel.instagram)}

Descripción: ${salida.carrusel.alt}

### ${salida.historias.id} · historias

${h.map((c, i) => `${i + 1}. \`public/redes/salida/historia-${i + 1}.jpg\` · «${c.titulo}»${c.pegatina ? ` · pegatina de **${c.pegatina}**` : ''}`).join('\n')}

${encuesta ? `**Encuesta** (historia ${h.indexOf(encuesta) + 1}), pregunta «${encuesta.titulo}»:\n\n${encuesta.opciones.map((o) => `- ${o}`).join('\n')}\n` : ''}
${q ? `**Pregunta** (historia ${h.indexOf(pq) + 1}), pegatina de cuestionario, ${pq.quiz}:\n\n«${q.enunciado}»\n\n${q.opciones.map((o) => `- ${o.texto}${o.correcta ? '  ← la correcta' : ''}`).join('\n')}\n\nCuando alguien conteste, la explicación del banco: ${q.explicacion}\n` : ''}
${enlace ? `**Enlace** (historia ${h.indexOf(enlace) + 1}): \`${enlace.enlace}\`, con el texto «Entrá».\n` : ''}
### ${salida.destacadas.id} · destacadas

${destacadas.map((d) => `- **${d.nombre}**: tapa \`public/redes/salida/destacada-${slug(d.nombre)}.jpg\`. Guarda: ${d.guarda}`).join('\n')}

## X

### ${salida.hilo.id} · el hilo de presentación (se fija el primero)

${salida.hilo.tuits.map((t, i) => `**${i + 1}.**${t.pieza ? ` Con \`public/${t.pieza}\`.` : ''}\n\n${bloque(t.texto)}`).join('\n\n')}

### ${salida.relevo.id} · el relevo, desde tu cuenta personal

Citando el primer tuit del hilo:

${bloque(salida.relevo.texto)}
`;
}

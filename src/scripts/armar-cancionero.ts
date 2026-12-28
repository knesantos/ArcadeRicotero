/**
 * Arma el cancionero que el jugador se lleva.
 *
 * Baja solo los temas elegidos (`/cancionero/<slug>.json`, generados en build), arma un
 * HTML autocontenido y se lo entrega. Sin backend, sin cuenta, sin pedirle nada (`D-14`).
 *
 * **La decisión de fondo: el archivo que sale no depende del sitio.** Nada de enlaces a
 * `/styles/`, nada de fuentes de un CDN, nada que se rompa cuando no hay internet. Todo
 * va adentro. El caso de uso real es una ronda en una casa con mal wifi, y un cancionero
 * que necesita conexión para mostrar los acordes no sirve para eso.
 */

import { guardarElegidos, leerElegidos } from '../lib/cancionero/aparato.ts';
import type { TemaCancionero } from '../lib/cancionero/banco.ts';
import { ARMADOR, encontrados, elegidos as cuantosElegidos, LISTO } from '../lib/cancionero/copy.ts';
import { diagrama } from '../lib/cancionero/diagrama.ts';
import { escribirCeldas, partir, ubicar } from '../lib/cancionero/pliegue.ts';
import { posicionesDe } from '../lib/cancionero/posiciones.ts';
import { pintarTema } from '../lib/cancionero/vista.ts';
import { tituloDelDisco } from '../lib/letra/discos.ts';
import { guardadoDelAparato } from '../lib/memoria.ts';

/**
 * En cuántas columnas se parten los versos del archivo. No se sabe dónde se va a abrir, y esto entra
 * en un teléfono de 375 px sin correr nada de costado.
 */
const COLUMNAS = 40;

const formulario = document.querySelector<HTMLFormElement>('[data-armador]');
const botonArmar = document.querySelector<HTMLButtonElement>('[data-armar]');
const botonLimpiar = document.querySelector<HTMLButtonElement>('[data-limpiar]');
const cuenta = document.querySelector<HTMLElement>('[data-cuenta]');
const estado = document.querySelector<HTMLElement>('[data-estado]');

if (formulario && botonArmar) {
  const marcados = (): HTMLInputElement[] =>
    [...formulario.querySelectorAll<HTMLInputElement>('input[name="tema"]:checked')];

  const guardado = guardadoDelAparato();
  const discos = [...formulario.querySelectorAll<HTMLElement>('.disco')].map((nodo) => ({
    boton: nodo.querySelector<HTMLButtonElement>('[data-todo]')!,
    casillas: [...nodo.querySelectorAll<HTMLInputElement>('input[name="tema"]')],
  }));

  function actualizar(): void {
    const n = marcados().length;
    if (cuenta) cuenta.textContent = cuantosElegidos(n);
    botonArmar!.disabled = n === 0;
    if (botonLimpiar) botonLimpiar.hidden = n === 0;
    for (const { boton, casillas } of discos) {
      boton.setAttribute('aria-pressed', String(casillas.every((c) => c.checked)));
    }
  }

  /** Cambió lo elegido: se guarda, y lo que decía del archivo anterior ya no vale. */
  function cambio(): void {
    guardarElegidos(guardado, marcados().map((c) => c.value));
    if (estado) estado.textContent = '';
    actualizar();
  }

  /** Lo que se sumó desde la ficha de cada tema, o lo que quedó de la otra vez. */
  function reponer(): void {
    const antes = new Set(leerElegidos(guardado));
    for (const c of formulario!.querySelectorAll<HTMLInputElement>('input[name="tema"]')) c.checked = antes.has(c.value);
    actualizar();
  }

  formulario.addEventListener('change', cambio);
  formulario.addEventListener('submit', (e) => e.preventDefault());
  for (const { boton, casillas } of discos) {
    boton.hidden = false;
    boton.addEventListener('click', () => {
      const marcar = !casillas.every((c) => c.checked);
      for (const c of casillas) c.checked = marcar;
      cambio();
    });
  }
  window.addEventListener('pageshow', reponer);

  botonLimpiar?.addEventListener('click', () => {
    for (const c of marcados()) c.checked = false;
    cambio();
    // El botón se acaba de esconder: el foco no se puede quedar en él.
    formulario.querySelector<HTMLInputElement>('input[name="tema"]')?.focus({ preventScroll: true });
  });

  botonArmar.addEventListener('click', async () => {
    const elegidos = marcados();
    botonArmar.disabled = true;
    if (estado) estado.textContent = ARMADOR.juntando;

    try {
      // En orden de disco y pista, que es el orden en que están en la página: el que
      // eligió de arriba hacia abajo espera encontrarlos así.
      const temas = await Promise.all(
        elegidos.map(async (c) => {
          const r = await fetch(`/cancionero/${c.value}.json`);
          if (!r.ok) throw new Error(`no pude traer ${c.value}`);
          return (await r.json()) as TemaCancionero;
        }),
      );

      const html = armarHtml(temas);
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = `cancionero-ricotero-${temas.length}-${temas.length === 1 ? 'tema' : 'temas'}.html`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      // Se libera tarde: en algunos navegadores revocar enseguida cancela la descarga.
      setTimeout(() => URL.revokeObjectURL(url), 60_000);

      if (estado) estado.textContent = LISTO;
    } catch (error) {
      if (estado) estado.textContent = ARMADOR.fallo;
      console.error(error);
    } finally {
      actualizar();
    }
  });

  actualizar();
}

/** Escapa para meter texto en HTML. El material viene de un JSON, no de un editor. */
function escapar(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function cuerpoDeTema(tema: TemaCancionero): string {
  const partes: string[] = [];
  for (const seccion of pintarTema(tema)) {
    partes.push('<section class="sec">');
    if (seccion.etiqueta) partes.push(`<span class="eti">${escapar(seccion.etiqueta)}</span>`);
    for (const b of seccion.bloques) {
      if (b.clase === 'tablatura') {
        partes.push(`<div class="tab">${escapar(b.renglones.join('\n'))}</div>`);
      } else if (b.clase === 'anotacion') {
        partes.push(`<p class="ano">${escapar(b.texto)}</p>`);
      } else {
        partes.push(`<div class="ver${b.aire ? ' aire' : ''}">`);
        for (const t of partir(ubicar(b.arriba), b.abajo, COLUMNAS)) {
          if (t.arriba.length) partes.push(`<div class="ac">${escapar(escribirCeldas(t.arriba))}</div>`);
          if (t.abajo) partes.push(`<div class="le">${escapar(t.abajo)}</div>`);
        }
        partes.push('</div>');
      }
    }
    partes.push('</section>');
  }
  return partes.join('\n');
}

/** Los acordes del tema dibujados, en su forma más usada: sin internet no hay dónde buscarlos. */
function dibujosDeTema(tema: TemaCancionero): string {
  const dibujos = tema.acordesUsados.flatMap((a) => {
    const p = posicionesDe(a)[0];
    return p ? [`<li><b>${escapar(a)}</b>${diagrama(a, p)}</li>`] : [];
  });
  return dibujos.length ? `<ul class="dib">${dibujos.join('')}</ul>` : '';
}

/**
 * El HTML autocontenido.
 *
 * Simplificado a propósito: papel, tinta y monoespaciada. No lleva la marca del sitio ni
 * las tapas — pesarían y el archivo tiene que abrir en cualquier lado. Lo que sí lleva,
 * porque es lo único que no se negocia, es **de dónde salió cada letra**.
 */
function armarHtml(temas: TemaCancionero[]): string {
  const indice = temas
    .map(
      (t, i) =>
        `<li><a href="#t${i}">${escapar(t.titulo)}</a> <span class="disco">${escapar(
          tituloDelDisco(t.disco),
        )}</span></li>`,
    )
    .join('\n');

  const cuerpos = temas
    .map((tema, i) => {
      const datos = [
        tema.tono ? `tono ${escapar(tema.tono)}` : null,
        tema.capo ? `cejilla en ${tema.capo}` : null,
        `${tema.anio}`,
      ]
        .filter(Boolean)
        .join(' · ');
      const fuente = tema.fuente.sitio
        ? `<p class="fte">Letra y cifrado transcriptos por fans en ${escapar(tema.fuente.sitio)}${
            tema.fuente.consultado ? `, consultada el ${escapar(tema.fuente.consultado)}` : ''
          }.</p>`
        : '';
      return `<article class="tema" id="t${i}">
<h2>${escapar(tema.titulo)}</h2>
<p class="dat">${datos}</p>
${dibujosDeTema(tema)}
${cuerpoDeTema(tema)}
${fuente}
<p class="arriba"><a href="#indice">↑ Volver al índice</a></p>
</article>`;
    })
    .join('\n');

  // El autoscroll del archivo: la misma idea que en el sitio, escrita sin dependencias.
  const isla = `
var andando=false,vel=2,resto=0,ultimo=0;
var b=document.getElementById('solo'),v=document.getElementById('vel');
function paso(ahora){
  if(!andando)return;
  var d=ultimo?ahora-ultimo:16;ultimo=ahora;
  var av=(vel*12*d)/1000+resto,ent=Math.floor(av);resto=av-ent;
  var antes=window.scrollY;
  if(ent>0)window.scrollBy(0,ent);
  if(window.scrollY===antes&&ent>0){frenar();return;}
  requestAnimationFrame(paso);
}
function arrancar(){andando=true;ultimo=0;resto=0;b.textContent='Frená';b.setAttribute('aria-pressed','true');requestAnimationFrame(paso);}
function frenar(){andando=false;b.textContent='Que baje solo';b.setAttribute('aria-pressed','false');}
b.addEventListener('click',function(){andando?frenar():arrancar();});
document.getElementById('mas').addEventListener('click',function(){vel=Math.min(6,vel+1);v.textContent=vel;});
document.getElementById('menos').addEventListener('click',function(){vel=Math.max(1,vel-1);v.textContent=vel;});
document.addEventListener('visibilitychange',function(){
  if(document.visibilityState!=='visible'||!andando)return;
  ultimo=0;resto=0;requestAnimationFrame(paso);
});
function gesto(e){if(andando&&!(e.target.closest&&e.target.closest('#barra')))frenar();}
window.addEventListener('wheel',gesto,{passive:true});
window.addEventListener('touchstart',gesto,{passive:true});
`;

  const estilo = `
:root{--fondo:#14100e;--texto:#f4efe2;--tenue:#b7ab99;--tinta:#f0761f;--borde:#3b302a}
*{box-sizing:border-box}
body{margin:0;padding:1rem;background:var(--fondo);color:var(--texto);
 font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;line-height:1.5}
h1{font-size:1.8rem;margin:0 0 .3rem;text-transform:uppercase;color:var(--tinta)}
.sub{color:var(--tenue);margin:0 0 1.5rem;font-size:.9rem}
#indice{max-width:46rem;margin:0 auto 2.5rem}
#indice ol{padding-left:1.2rem}
#indice li{margin:.35rem 0}
#indice a{color:var(--texto)}
.disco{color:var(--tenue);font-size:.8rem}
.tema{max-width:46rem;margin:0 auto 3rem;border-top:3px solid var(--borde);padding-top:1rem}
h2{font-size:1.4rem;margin:0 0 .2rem;text-transform:uppercase;color:var(--tinta)}
.dat{margin:0 0 1rem;color:var(--tenue);font-size:.85rem}
.dib{--acorde-tinta:var(--tinta);--acorde-papel:var(--fondo);display:flex;flex-wrap:wrap;gap:.6rem;
 margin:0 0 1.2rem;padding:0;list-style:none}
.dib li{width:4.8rem;text-align:center}
.dib b{color:var(--tinta)}
.dib svg{display:block;width:100%;height:auto}
.sec{margin:0 0 1.2rem}
.eti{display:inline-block;margin-bottom:.3rem;padding:2px 8px;border:1px solid var(--borde);
 border-radius:3px;font-size:.62rem;letter-spacing:.1em;text-transform:uppercase;color:var(--tenue)}
.ac,.le,.tab,.ano{font-family:ui-monospace,'Consolas',monospace;font-size:.95rem;line-height:1.35;white-space:pre}
.tab{overflow-x:auto;margin:.5rem 0}
.ver{break-inside:avoid;margin-bottom:.25rem}
.aire{margin-top:1rem}
.ac{color:var(--tinta);font-weight:700}
.tab{color:var(--tenue)}
.ano{margin:.3rem 0;color:var(--tenue);font-style:italic;white-space:pre-line}
.fte{color:var(--tenue);font-size:.8rem;font-style:italic;margin-top:1rem}
.arriba{font-size:.85rem}
.arriba a{color:var(--tenue)}
#barra{position:sticky;top:0;z-index:2;display:flex;gap:.5rem;align-items:center;
 padding:.5rem 0;margin-bottom:1rem;background:var(--fondo);border-bottom:1px solid var(--borde)}
#barra button{min-height:44px;min-width:44px;padding:0 .8rem;border:2px solid var(--borde);
 border-radius:4px;background:var(--fondo);color:var(--texto);font-size:.9rem;cursor:pointer}
#barra button[aria-pressed=true]{background:var(--tinta);color:var(--fondo)}
#barra span{color:var(--tenue);font-size:.8rem}
@media print{#barra{display:none}body{background:#fff;color:#000}
 h1,h2,.ac,.dib b{color:#000}.dib{--acorde-tinta:#000;--acorde-papel:#fff}.tema{page-break-inside:avoid}}
`;

  const hoy = new Date().toISOString().slice(0, 10);

  return `<!doctype html>
<html lang="es-AR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Cancionero ricotero — ${encontrados(temas.length)}</title>
<style>${estilo}</style>
</head>
<body>
<div id="barra">
<button id="solo" type="button" aria-pressed="false">Que baje solo</button>
<button id="menos" type="button" aria-label="Más lento">−</button>
<span id="vel">2</span>
<button id="mas" type="button" aria-label="Más rápido">+</button>
</div>
<div id="indice">
<h1>Cancionero ricotero</h1>
<p class="sub">${encontrados(temas.length)} · armado el ${hoy} en Fichín Ricotero</p>
<ol>
${indice}
</ol>
</div>
${cuerpos}
<script>${isla}<\/script>
</body>
</html>`;
}

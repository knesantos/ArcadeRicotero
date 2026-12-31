/**
 * La mano: el panel que muestra cómo se hace un acorde y todas sus variantes.
 *
 * **No es una ventana encima de la letra.** El que lo abre está tocando: necesita ver el dibujo y
 * el verso al mismo tiempo, y tocar otro acorde sin cerrar nada. Por eso va pegado abajo, no tapa
 * el resto con un velo ni atrapa el foco, y tocar otro acorde le cambia lo de adentro.
 */

import { callarGuitarra, tocar } from '../lib/audio/cuerda.ts';
import { describir, diagrama, rotulo } from '../lib/cancionero/diagrama.ts';
import { nombreHablado, posicionesDe } from '../lib/cancionero/posiciones.ts';
import { CERRAR, LEYENDA, oirVariante, variantes } from '../lib/cancionero/copy.ts';

export interface Mano {
  /**
   * Muestra el acorde, abriendo el panel si hacía falta. `desde` es lo que se tocó, y `capo` el
   * traste donde está puesto: cambia lo que suena, no el dibujo.
   */
  mostrar(acorde: string, capo: number, desde?: HTMLElement): void;
  cerrar(): void;
}

function crear<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  clase: string,
  texto = '',
): HTMLElementTagNameMap[K] {
  const nodo = document.createElement(tag);
  nodo.className = clase;
  nodo.textContent = texto;
  return nodo;
}

/** Pega el panel adentro de `tema`, que es de donde saca la tinta del disco. */
export function crearMano(tema: HTMLElement, alCerrar: () => void): Mano {
  const panel = crear('section', 'mano');
  panel.hidden = true;

  const cabeza = crear('div', 'mano-cabeza');
  const nombre = crear('h2', 'mano-nombre');
  nombre.tabIndex = -1;
  const cifra = crear('span', 'mano-cifra');
  const hablado = crear('span', 'mano-hablado');
  nombre.append(cifra, ' ', hablado);
  const cuantas = crear('span', 'mano-cuantas');
  const cierre = crear('button', 'mano-cerrar', '✕');
  cierre.type = 'button';
  cierre.setAttribute('aria-label', CERRAR);
  cabeza.append(nombre, cuantas, cierre);

  const tira = crear('ul', 'mano-variantes');
  // Se desplaza de costado: con el teclado también, así que tiene que poder recibir el foco.
  tira.tabIndex = 0;
  const leyenda = crear('p', 'mano-leyenda', LEYENDA);
  panel.append(cabeza, tira, leyenda);
  tema.append(panel);

  let origen: HTMLElement | undefined;

  function cerrar(): void {
    if (panel.hidden) return;
    const teniaFoco = panel.contains(document.activeElement);
    panel.hidden = true;
    callarGuitarra();
    tema.style.removeProperty('padding-bottom');
    alCerrar();
    if (teniaFoco && origen?.isConnected) origen.focus({ preventScroll: true });
  }

  function mostrar(acorde: string, capo: number, desde?: HTMLElement): void {
    const posiciones = posicionesDe(acorde);
    if (posiciones.length === 0) {
      cerrar();
      return;
    }
    cifra.textContent = acorde;
    hablado.textContent = nombreHablado(acorde);
    cuantas.textContent = variantes(posiciones.length);
    tira.setAttribute('aria-label', `${acorde}: ${variantes(posiciones.length)}`);
    tira.replaceChildren(
      ...posiciones.map((p) => {
        const li = crear('li', 'mano-variante');
        const boton = crear('button', 'mano-dibujo');
        boton.type = 'button';
        boton.innerHTML = diagrama(acorde, p, { notas: true });
        boton.prepend(crear('span', 'mano-rotulo', rotulo(p)));
        boton.setAttribute('aria-label', oirVariante(rotulo(p), describir(p)));
        boton.addEventListener('click', () => {
          for (const b of tira.querySelectorAll('.sonando')) b.classList.remove('sonando');
          boton.classList.add('sonando');
          void tocar(p.trastes, capo);
        });
        li.append(boton);
        return li;
      }),
    );
    panel.hidden = false;
    tira.scrollLeft = 0;

    // Que el final del tema se pueda seguir leyendo con el panel puesto.
    const alto = panel.offsetHeight;
    tema.style.paddingBottom = `${alto}px`;
    if (!desde) return;
    origen = desde;
    nombre.focus({ preventScroll: true });
    // Si lo que se tocó quedó abajo del panel, se sube el verso hasta que asome.
    const tapado = desde.getBoundingClientRect().bottom + 48 - (window.innerHeight - alto);
    if (tapado > 0) window.scrollBy(0, tapado);
  }

  cierre.addEventListener('click', cerrar);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') cerrar();
  });

  return { mostrar, cerrar };
}

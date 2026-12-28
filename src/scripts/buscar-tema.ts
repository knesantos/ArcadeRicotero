/**
 * El buscador de Letras y acordes. Lo usan el índice y el armador: los dos son la misma lista de
 * discos, y cada pista trae su título en `data-titulo` y su tema en `data-slug`.
 */

import { estaEnTitulo, versoCon, type Versos } from '../lib/cancionero/buscar.ts';
import { BUSCAR, encontrados } from '../lib/cancionero/copy.ts';

const raiz = document.querySelector<HTMLElement>('[data-buscador]');
if (raiz) {
  const campo = raiz.querySelector<HTMLInputElement>('[data-buscar]')!;
  const limpia = raiz.querySelector<HTMLButtonElement>('[data-buscar-limpia]')!;
  const sinCejilla = raiz.querySelector<HTMLButtonElement>('[data-sin-cejilla]')!;
  const cuenta = raiz.querySelector<HTMLElement>('[data-buscar-cuenta]')!;
  const discos = [...document.querySelectorAll<HTMLElement>('.disco')].map((nodo) => ({
    nodo,
    pistas: [...nodo.querySelectorAll<HTMLElement>('.pista')],
  }));

  let versos: Versos | null = null;
  let pedido: Promise<void> | null = null;

  /** Los versos se bajan una vez, al tocar el campo. Si no llegan, se busca por título. */
  function traerVersos(): void {
    pedido ??= fetch('/letras-y-acordes/versos.json')
      .then((r) => (r.ok ? (r.json() as Promise<Versos>) : null))
      .then((v) => {
        versos = v;
        if (campo.value.trim()) filtrar();
      })
      .catch(() => {
        pedido = null;
      });
  }

  function filtrar(): void {
    const buscado = campo.value.trim();
    const soloFaciles = sinCejilla.getAttribute('aria-pressed') === 'true';
    const filtrando = buscado !== '' || soloFaciles;
    let total = 0;

    for (const { nodo, pistas } of discos) {
      let quedan = 0;
      for (const pista of pistas) {
        const enTitulo = buscado === '' || estaEnTitulo(pista.dataset.titulo ?? '', buscado);
        const verso = enTitulo ? null : versoCon(versos?.[pista.dataset.slug ?? ''] ?? [], buscado);
        const queda = (enTitulo || verso !== null) && (!soloFaciles || 'facil' in pista.dataset);
        pista.hidden = !queda;
        if (queda) quedan++;

        pista.querySelector('.pista-verso')?.remove();
        if (queda && verso) {
          const cita = document.createElement('span');
          cita.className = 'pista-verso';
          cita.textContent = verso;
          pista.querySelector('.pista-titulo')?.append(cita);
        }
      }
      nodo.hidden = quedan === 0;
      total += quedan;
    }

    document.documentElement.classList.toggle('buscando', filtrando);
    limpia.hidden = campo.value === '';
    cuenta.textContent = !filtrando ? '' : total === 0 ? BUSCAR.nada : encontrados(total);
  }

  campo.addEventListener('focus', traerVersos, { once: true });
  campo.addEventListener('input', () => {
    traerVersos();
    filtrar();
  });
  // Enter no manda nada: en el armador el campo podría estar adentro de un formulario.
  campo.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      campo.blur();
    }
  });
  limpia.addEventListener('click', () => {
    campo.value = '';
    filtrar();
    campo.focus();
  });
  sinCejilla.addEventListener('click', () => {
    sinCejilla.setAttribute('aria-pressed', String(sinCejilla.getAttribute('aria-pressed') !== 'true'));
    filtrar();
  });

  raiz.hidden = false;
  // El navegador repone lo escrito al volver con el botón de atrás.
  if (campo.value) {
    traerVersos();
    filtrar();
  }
}

/**
 * La isla de «Otros modos» (`D-121`): la lista de los cinco y el paso de una pantalla a otra.
 *
 * El modo viaja en la dirección (`?modo=reves`): se puede mandar por mensaje, y el botón de
 * volver del teléfono vuelve a la lista en vez de sacarte del juego.
 */
import { SIN_SONIDO } from '../lib/tema/copy.ts';
import { IDS, anotarModo, esModo, type IdModo } from '../lib/tema/variantes/cuentas.ts';
import { Aparato } from '../lib/tema/variantes/sonido.ts';
import { sonarEfecto } from '../lib/audio/efectos.ts';
import { laLlaveManda } from '../lib/audio/sesion.ts';
import { esIOS, navegadorIncrustado } from '../lib/sitio/aparato.ts';
import { incrustado } from './en-x.ts';
import { guardado } from './variantes/comun.ts';
import { MODOS, callar, jugar } from './variantes/partida.ts';
import { armarMesa, callarMesa } from './variantes/mesa.ts';
import { tarjetaDeModo, urlDeModo } from './variantes/tarjeta-modo.ts';

const pantallas = ['portada', 'partida', 'resultado'].map((id) => document.getElementById(id)!);
const mostrar = (cual: string): void => {
  for (const p of pantallas) p.hidden = p.id !== cual;
  scrollTo(0, 0);
};

/** Pinta lo que dice la dirección. */
function pintar(): void {
  callar();
  callarMesa();
  const pedido = new URLSearchParams(location.search).get('modo');
  if (!esModo(pedido)) return mostrar('portada');
  anotarModo(guardado(), pedido);
  mostrar('partida');
  const modo = MODOS.find((m) => m.id === pedido);
  if (modo) jugar(modo, volver);
  else armarMesa(volver);
}
/** Si vino de la lista, vuelve por el historial; si entró por un enlace, la lista lo reemplaza. */
function volver(): void {
  if ((history.state as { deLaLista?: boolean } | null)?.deLaLista) return history.back();
  history.replaceState(null, '', location.pathname);
  pintar();
}
function abrir(id: IdModo): void {
  new Aparato().despertar();
  window.setTimeout(() => sonarEfecto('clac'), 90);
  history.pushState({ deLaLista: true }, '', urlDeModo(id));
  pintar();
}

for (const id of IDS) {
  const li = document.createElement('li');
  const carta = tarjetaDeModo(id);
  carta.addEventListener('click', (ev) => {
    if (ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
    ev.preventDefault();
    abrir(id);
  });
  li.append(carta);
  document.getElementById('modos')!.append(li);
}
window.addEventListener('popstate', pintar);
pintar();

// Con la pantalla escondida no sigue sonando.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) document.querySelector<HTMLButtonElement>('#partida:not([hidden]) .escuchar--sonando')?.click();
});

// Los mismos avisos del juego de siempre, donde hacen falta.
const aviso = document.querySelector('.aviso-sonido');
const donde = navegadorIncrustado();
const avisos = [esIOS() && laLlaveManda() ? SIN_SONIDO.llaveIphone : '', donde && !incrustado() ? SIN_SONIDO.incrustado(donde) : ''];
for (const texto of avisos.filter(Boolean)) {
  const extra = document.createElement('strong');
  extra.className = 'aviso-llave';
  extra.textContent = texto;
  aviso?.append(' ', extra);
}
window.addEventListener('salida', (e) => {
  document.getElementById('salida')!.hidden = (e as CustomEvent<boolean>).detail;
});

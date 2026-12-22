/**
 * La isla de `/llevatelo/`: muestra los pasos del teléfono que tenés y baja los juegos (`D-100`).
 *
 * **La bajada la hace esta pantalla y no el guardián** (`/sw.js`): así se ve cuánto falta, y si se
 * corta sigue donde quedó. El guardián se registra recién al final, con todo guardado. El que
 * nunca toca el botón no lo instala nunca.
 *
 * En iPhone la app de la pantalla de inicio guarda sus cosas aparte de Safari: lo que se baja en
 * Safari no aparece en la app. Por eso ahí el botón sale recién adentro de la app.
 */
import { LLEVATELO } from '../lib/sin-conexion/copy.ts';
import { esIOS, navegadorIncrustado } from '../lib/sitio/aparato.ts';

/** El mismo nombre que usa `integraciones/guardian.js`; lo cuida `sin-conexion.test.ts`. */
const COPIA = 'fichin-sin-conexion';
/** [ruta, huella, peso]: lo que escribe `integraciones/sin-conexion.ts`. */
type Archivo = [string, string, number];

interface PedidoDeInstalar extends Event {
  prompt(): Promise<unknown>;
}

const pieza = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;

const enLaApp =
  matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;

// ---------------------------------------------------------------- ponerlo en la pantalla

function mostrarPasos(): void {
  const aviso = pieza('aviso-poner');
  if (enLaApp) {
    aviso.textContent = LLEVATELO.instalado;
    aviso.hidden = false;
    pieza('pasos').hidden = true;
    return;
  }
  const donde = navegadorIncrustado();
  if (donde) {
    aviso.textContent = LLEVATELO.incrustado(donde);
    aviso.hidden = false;
  }
  if (esIOS()) pieza<HTMLDetailsElement>('pasos-android').open = false;
  else if (/Android/i.test(navigator.userAgent)) pieza<HTMLDetailsElement>('pasos-iphone').open = false;
}

// Chrome avisa cuando el sitio se puede instalar, y deja hacerlo con un botón propio.
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  const boton = pieza<HTMLButtonElement>('instalar');
  boton.hidden = false;
  boton.onclick = () => {
    boton.hidden = true;
    void (e as PedidoDeInstalar).prompt();
  };
});
window.addEventListener('appinstalled', () => {
  const aviso = pieza('aviso-poner');
  aviso.textContent = LLEVATELO.instalado;
  aviso.hidden = false;
});

// ---------------------------------------------------------------- bajar los juegos

const boton = pieza<HTMLButtonElement>('bajar');
const barra = pieza<HTMLProgressElement>('avance');
const estado = pieza('estado-bajada');
const listo = pieza('listo');

const clave = ([ruta, huella]: Archivo): string => `${ruta}?h=${huella}`;

async function leerLista(): Promise<Archivo[]> {
  const r = await fetch('/sin-conexion.json', { cache: 'no-cache' });
  if (!r.ok) throw new Error(String(r.status));
  return (await r.json()) as Archivo[];
}

async function loQueFalta(lista: readonly Archivo[]): Promise<Archivo[]> {
  const hay = new Set((await (await caches.open(COPIA)).keys()).map((r) => r.url));
  return lista.filter((a) => !hay.has(new URL(clave(a), location.origin).href));
}

const peso = (lista: readonly Archivo[]): number => lista.reduce((n, a) => n + a[2], 0);
const megas = (bytes: number): string => String(Math.max(1, Math.round(bytes / 1e6)));

function ponerListo(si: boolean): void {
  listo.hidden = !si;
  boton.hidden = si;
  barra.hidden = true;
  estado.textContent = si ? LLEVATELO.listo : '';
}

async function bajar(): Promise<void> {
  boton.disabled = true;
  try {
    // Que el teléfono no lo borre para hacer lugar. Puede decir que no, y se baja igual.
    await navigator.storage?.persist?.().catch(() => false);
    const lista = await leerLista();
    const total = peso(lista);
    const faltan = await loQueFalta(lista);
    let hecho = total - peso(faltan);
    const pintar = (): void => {
      const por = Math.floor((hecho / total) * 100);
      barra.value = por;
      estado.textContent = LLEVATELO.bajando(por);
    };
    barra.hidden = false;
    pintar();
    const copia = await caches.open(COPIA);
    const uno = async (): Promise<void> => {
      for (let a = faltan.pop(); a; a = faltan.pop()) {
        const r = await fetch(a[0], { cache: 'no-cache' });
        if (!r.ok) throw new Error(`${a[0]}: ${r.status}`);
        // Se rearma la respuesta: una que vino redirigida no sirve después para abrir una pantalla.
        await copia.put(clave(a), new Response(await r.blob(), { headers: r.headers }));
        hecho += a[2];
        pintar();
      }
    };
    await Promise.all(Array.from({ length: 6 }, uno));
    await navigator.serviceWorker.register('/sw.js');
    await navigator.serviceWorker.ready;
    ponerListo(true);
    listo.querySelector<HTMLElement>('a')?.focus();
  } catch {
    estado.textContent = LLEVATELO.fallo;
    boton.textContent = LLEVATELO.bajarDeNuevo;
  } finally {
    boton.disabled = false;
  }
}

async function borrar(): Promise<void> {
  const registro = await navigator.serviceWorker.getRegistration('/');
  await registro?.unregister();
  await caches.delete(COPIA);
  ponerListo(false);
  boton.textContent = LLEVATELO.bajarBoton;
  estado.textContent = LLEVATELO.borrado;
}

async function prepararBajada(): Promise<void> {
  if (esIOS() && !enLaApp) {
    estado.textContent = LLEVATELO.desdeElIcono;
    return;
  }
  if (!('serviceWorker' in navigator) || !('caches' in window)) {
    estado.textContent = LLEVATELO.noPuede;
    return;
  }
  boton.addEventListener('click', () => void bajar());
  pieza('borrar').addEventListener('click', () => void borrar());
  const registro = await navigator.serviceWorker.getRegistration('/').catch(() => undefined);
  if (registro?.active) {
    ponerListo(true);
    return;
  }
  boton.hidden = false;
  try {
    boton.textContent = LLEVATELO.bajarConPeso(megas(peso(await loQueFalta(await leerLista()))));
  } catch {
    // Sin la lista no se sabe el peso: el botón queda con su nombre, y si falla lo dice al tocarlo.
  }
}

mostrarPasos();
void prepararBajada();

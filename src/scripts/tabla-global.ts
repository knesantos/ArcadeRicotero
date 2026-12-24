/**
 * El juego hablando con la tabla de todos (`D-104`, `servicios/tabla-global/`).
 *
 * Todo lo de acá es opcional: si no hay señal, si el Worker no contesta en cinco segundos o si
 * contesta mal, cada función devuelve `null` y el juego sigue con la tabla del aparato. Ninguna
 * vuelta se traba esperando la red.
 *
 * Los pedidos van como `text/plain` a propósito: así el navegador no pregunta antes por CORS y
 * cada cosa es un solo viaje. El Worker lee el JSON igual.
 */

import { URL_TABLA_GLOBAL, type Cierre, type FilaGlobal, type PedidoDeCierre } from '../lib/tema/global.ts';

const ESPERA_MS = 5000;

async function llamar<T>(ruta: string, cuerpo?: unknown): Promise<T | null> {
  const corte = new AbortController();
  const reloj = window.setTimeout(() => corte.abort(), ESPERA_MS);
  try {
    const r = await fetch(URL_TABLA_GLOBAL + ruta, {
      method: cuerpo === undefined ? 'GET' : 'POST',
      ...(cuerpo === undefined ? {} : { headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(cuerpo) }),
      signal: corte.signal,
      credentials: 'omit',
    });
    return r.ok ? ((await r.json()) as T) : null;
  } catch {
    return null;
  } finally {
    window.clearTimeout(reloj);
  }
}

/** Abre la vuelta en el servidor, que anota la hora. Devuelve su número, o `null` sin red. */
export async function abrirVuelta(pozo: string, temas: readonly string[]): Promise<string | null> {
  return (await llamar<{ id: string }>('/vuelta', { pozo, temas }))?.id ?? null;
}

/** Cierra la vuelta: el servidor cuenta los puntos, la anota y dice en qué puesto quedó. */
export function cerrarVuelta(id: string, pedido: PedidoDeCierre): Promise<Cierre | null> {
  return llamar<Cierre>(`/vuelta/${id}/cierre`, pedido);
}

/** Cambia las tres letras de una marca recién hecha. Devuelve la tabla, ya con las nuevas. */
export async function cambiarLetras(id: string, iniciales: string): Promise<readonly FilaGlobal[] | null> {
  return (await llamar<{ tabla: FilaGlobal[] }>(`/vuelta/${id}/letras`, { iniciales }))?.tabla ?? null;
}

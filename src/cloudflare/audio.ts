/**
 * El audio en Cloudflare, de a pedazos.
 *
 * Los archivos estáticos de Cloudflare contestan `200` con el archivo entero aunque les pidan un
 * pedazo (`Range`), y Safari necesita el `206` para tocar un `<audio>`. Este Worker atiende solo
 * `/suena/…`, la ruta que el sitio usa en el `src` de un `<audio>` (`paraEtiqueta`): busca el
 * archivo en `/audio/…` y devuelve el tramo pedido. Todo lo demás del sitio no pasa por acá, y
 * eso importa porque el plan gratis da 100.000 pasadas por día.
 */

import { PUERTA_DE_ETIQUETA } from '../lib/audio/rutas-de-audio.ts';

interface Entorno {
  ASSETS: { fetch(pedido: Request): Promise<Response> };
}

export interface Tramo {
  desde: number;
  hasta: number;
}

/**
 * El tramo que pide un `Range`, con los dos extremos adentro. `null` si no pide uno solo en bytes
 * (se contesta el archivo entero, que el estándar permite); `'afuera'` si cae después del final.
 */
export function leerTramo(cabecera: string | null, largo: number): Tramo | 'afuera' | null {
  const m = /^bytes=(\d*)-(\d*)$/.exec(cabecera?.trim() ?? '');
  if (!m || (m[1] === '' && m[2] === '')) return null;
  if (m[1] === '') {
    const ultimos = Number(m[2]);
    if (ultimos === 0 || largo === 0) return 'afuera';
    return { desde: Math.max(0, largo - ultimos), hasta: largo - 1 };
  }
  const desde = Number(m[1]);
  const hasta = m[2] === '' ? largo - 1 : Math.min(Number(m[2]), largo - 1);
  if (m[2] !== '' && Number(m[2]) < desde) return null;
  return desde >= largo ? 'afuera' : { desde, hasta };
}

/** Deja pasar solo el tramo, a medida que llega: un tema de once megas no entra entero en memoria. */
function cortar(cuerpo: ReadableStream<Uint8Array>, { desde, hasta }: Tramo): ReadableStream<Uint8Array> {
  const lector = cuerpo.getReader();
  let van = 0;
  return new ReadableStream<Uint8Array>({
    async pull(control) {
      for (;;) {
        const { done, value } = await lector.read();
        if (done) return control.close();
        const inicio = van;
        van += value.byteLength;
        if (van <= desde) continue;
        control.enqueue(value.subarray(Math.max(0, desde - inicio), hasta + 1 - inicio));
        if (van > hasta) {
          control.close();
          await lector.cancel();
        }
        return;
      }
    },
    cancel: (motivo) => lector.cancel(motivo),
  });
}

export default {
  async fetch(pedido: Request, entorno: Entorno): Promise<Response> {
    const url = new URL(pedido.url);
    if (!url.pathname.startsWith(`${PUERTA_DE_ETIQUETA}/`)) return new Response(null, { status: 404 });
    url.pathname = `/audio${url.pathname.slice(PUERTA_DE_ETIQUETA.length)}`;
    const entero = await entorno.ASSETS.fetch(new Request(url, pedido));
    const rango = pedido.headers.get('range');
    const cabeceras = new Headers(entero.headers);
    if (entero.status !== 200) return entero;
    cabeceras.set('Accept-Ranges', 'bytes');
    if (pedido.method !== 'GET' || rango === null) {
      return new Response(entero.body, { status: 200, headers: cabeceras });
    }

    // El largo suele venir en la cabecera; si no, hay que tener el archivo entero para saberlo.
    let cuerpo = entero.body;
    let largo = Number(entero.headers.get('content-length') ?? NaN);
    if (!Number.isInteger(largo) || cuerpo === null) {
      const bytes = await entero.arrayBuffer();
      largo = bytes.byteLength;
      cuerpo = new Response(bytes).body;
    }
    const tramo = leerTramo(rango, largo);
    // Con `If-Range` de otra versión del archivo, va entero: pegar pedazos de dos sería ruido.
    const condicion = pedido.headers.get('if-range');
    const otraVersion = condicion !== null && condicion !== entero.headers.get('etag');
    if (tramo === null || otraVersion) return new Response(cuerpo, { status: 200, headers: cabeceras });

    cabeceras.delete('Content-Length');
    if (tramo === 'afuera') {
      await cuerpo?.cancel();
      cabeceras.set('Content-Range', `bytes */${largo}`);
      return new Response(null, { status: 416, headers: cabeceras });
    }
    cabeceras.set('Content-Range', `bytes ${tramo.desde}-${tramo.hasta}/${largo}`);
    cabeceras.set('Content-Length', String(tramo.hasta - tramo.desde + 1));
    return new Response(cuerpo && cortar(cuerpo, tramo), { status: 206, headers: cabeceras });
  },
};

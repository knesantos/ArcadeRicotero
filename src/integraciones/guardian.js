/**
 * El guardián: sirve los juegos bajados cuando no hay señal (`D-100`).
 *
 * Es la plantilla de `/sw.js`. La completa `sin-conexion.ts` al terminar el build: reemplaza
 * `__LISTA__` por los archivos de los juegos con la huella de cada uno. No pasa por Vite.
 *
 * **Solo existe para quien tocó "Bajá los juegos"** (`scripts/llevatelo.ts` lo registra). El que
 * entra y juega con señal nunca lo instala, así que un error acá no puede romperle el sitio a
 * nadie que no lo haya pedido.
 *
 * - Las pantallas van primero a la red: con señal se ve siempre la última versión. Sin red, o si
 *   tarda demasiado, sale la copia.
 * - El resto de la lista (código, letras, tapas, recortes) sale de la copia.
 * - Lo que no está en la lista no se toca: sigue como si esto no existiera.
 */
const LISTA = __LISTA__;
const COPIA = 'fichin-sin-conexion';
const SIN_SENAL = '/sin-senal/';
/** Con señal mala, cuánto se espera a la red antes de abrir la copia. */
const ESPERA_MS = 4000;

const huellas = new Map(LISTA.map(([ruta, huella]) => [ruta, huella]));
const clave = (ruta) => `${ruta}?h=${huellas.get(ruta)}`;

/** Baja lo que falte. Lo que ya está con la misma huella no se vuelve a bajar. */
async function completar() {
  const copia = await caches.open(COPIA);
  const hay = new Set((await copia.keys()).map((r) => r.url));
  const faltan = [...huellas.keys()].filter((ruta) => !hay.has(new URL(clave(ruta), self.location.origin).href));
  // El que pidió ahorrar datos se queda con la copia que tiene hasta que la vuelva a bajar.
  if (faltan.length && self.navigator.connection?.saveData) throw new Error('ahorro de datos');
  const uno = async () => {
    for (let ruta = faltan.pop(); ruta; ruta = faltan.pop()) {
      const r = await fetch(ruta, { cache: 'no-cache' });
      if (!r.ok) throw new Error(`${ruta}: ${r.status}`);
      await copia.put(clave(ruta), new Response(await r.blob(), { headers: r.headers }));
    }
  };
  await Promise.all(Array.from({ length: 4 }, uno));
}

// Si falta un archivo la versión nueva no se instala, y sigue atendiendo la anterior entera.
self.addEventListener('install', (e) => e.waitUntil(completar()));

self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      const copia = await caches.open(COPIA);
      const vigentes = new Set([...huellas.keys()].map((r) => new URL(clave(r), self.location.origin).href));
      for (const pedido of await copia.keys()) if (!vigentes.has(pedido.url)) await copia.delete(pedido);
      await self.clients.claim();
    })(),
  ),
);

const guardada = async (ruta) => (huellas.has(ruta) ? (await caches.open(COPIA)).match(clave(ruta)) : undefined);

async function pantalla(pedido, ruta) {
  const copia = await guardada(ruta);
  try {
    if (!copia) return await fetch(pedido);
    return await Promise.race([
      fetch(pedido),
      new Promise((_, no) => setTimeout(() => no(new Error('tarda')), ESPERA_MS)),
    ]);
  } catch {
    return copia ?? (await guardada(SIN_SENAL)) ?? Response.error();
  }
}

/** Safari pide los `<audio>` por pedazos y no acepta el archivo entero: se le corta el pedazo. */
async function pedazo(respuesta, rango) {
  const m = /^bytes=(\d+)-(\d*)$/.exec(rango);
  if (!m) return respuesta;
  const todo = await respuesta.blob();
  const desde = Number(m[1]);
  const hasta = Math.min(m[2] ? Number(m[2]) : todo.size - 1, todo.size - 1);
  if (desde > hasta) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${todo.size}` } });
  return new Response(todo.slice(desde, hasta + 1), {
    status: 206,
    headers: {
      'Content-Type': respuesta.headers.get('Content-Type') ?? 'audio/mpeg',
      'Content-Range': `bytes ${desde}-${hasta}/${todo.size}`,
      'Content-Length': String(hasta - desde + 1),
      'Accept-Ranges': 'bytes',
    },
  });
}

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  if (e.request.mode === 'navigate') {
    const ruta = url.pathname.replace(/index\.html$/, '').replace(/([^/])$/, '$1/');
    e.respondWith(pantalla(e.request, ruta));
    return;
  }
  // El `<audio>` pide por `/suena/`, que es `/audio/` por otra puerta (`rutas-de-audio.ts`).
  const ruta = url.pathname.replace(/^\/suena\//, '/audio/');
  if (!huellas.has(ruta)) return;
  e.respondWith(
    guardada(ruta).then((copia) => {
      if (!copia) return fetch(e.request);
      const rango = e.request.headers.get('range');
      return rango ? pedazo(copia, rango) : copia;
    }),
  );
});

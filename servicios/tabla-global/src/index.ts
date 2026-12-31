/**
 * El Worker de la tabla de todos de «Adiviná el tema» (`D-104`). Cuatro puertas:
 *
 *   POST /vuelta                  { pozo, temas }            → { id }
 *   POST /vuelta/:id/cierre       { pasos, ms, iniciales }   → { puesto, tabla }
 *   POST /vuelta/:id/letras       { iniciales }              → { tabla }
 *   GET  /tabla?pozo=…                                       → { tabla }
 *
 * Las reglas son las de `src/lib/tema/global.ts`, compartidas con el juego. Acá solo hay base y
 * reloj. No guarda nada de quien juega: ni IP, ni navegador.
 */
import {
  FILAS_GLOBAL,
  VENTANA_LETRAS_MS,
  VIDA_VUELTA_MS,
  inicialesValidas,
  juzgar,
  pozoValido,
  temasValidos,
  type FilaGlobal,
} from '../../../src/lib/tema/global.ts';
import DISCO_DE from './pozo.json' with { type: 'json' };

interface D1Result<T> { results: T[] }
interface D1Stmt {
  bind(...v: unknown[]): D1Stmt;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<D1Result<T>>;
  run(): Promise<unknown>;
}
interface Env { DB: { prepare(sql: string): D1Stmt; batch(s: D1Stmt[]): Promise<unknown> } }

const discoDe = DISCO_DE as Record<string, string>;

/** Desde dónde se puede llamar: el sitio, sus vistas previas y el que lo corre local. */
function origenPermitido(origen: string | null): string | null {
  if (!origen) return null;
  if (/^https:\/\/(www\.)?fichinricotero\.com\.ar$/.test(origen)) return origen;
  if (/^https:\/\/arcade-ricotero[a-z0-9-]*\.vercel\.app$/.test(origen)) return origen;
  // El sitio en Cloudflare, de prueba y antes de tener el dominio (`D-132`).
  if (/^https:\/\/fichin-ricotero(-prueba)?\.santiagocanedo123\.workers\.dev$/.test(origen)) return origen;
  if (/^http:\/\/(localhost|127\.0\.0\.1|\[::1\]):\d+$/.test(origen)) return origen;
  return null;
}

function respuesta(cuerpo: unknown, estado: number, origen: string | null): Response {
  const h: Record<string, string> = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
  if (origen) {
    h['Access-Control-Allow-Origin'] = origen;
    h['Vary'] = 'Origin';
  }
  return new Response(JSON.stringify(cuerpo), { status: estado, headers: h });
}

async function tabla(env: Env, pozo: string, vos: string | null = null): Promise<FilaGlobal[]> {
  const { results } = await env.DB.prepare(
    'SELECT id, iniciales, puntos, ms, aciertos FROM marcas WHERE pozo = ? ORDER BY puntos DESC, ms ASC, cuando ASC LIMIT ?',
  ).bind(pozo, FILAS_GLOBAL).all<{ id: string; iniciales: string; puntos: number; ms: number; aciertos: number }>();
  return results.map(({ id, ...f }) => (id === vos ? { ...f, vos: true } : f));
}

function idNuevo(): string {
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  return [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
}

async function cuerpo(pedido: Request): Promise<unknown> {
  if ((Number(pedido.headers.get('Content-Length')) || 0) > 2048) return null;
  try { return await pedido.json(); } catch { return null; }
}

export default {
  async fetch(pedido: Request, env: Env): Promise<Response> {
    const origen = origenPermitido(pedido.headers.get('Origin'));
    const url = new URL(pedido.url);
    const ruta = url.pathname.replace(/\/+$/, '');

    if (pedido.method === 'OPTIONS') {
      if (!origen) return new Response(null, { status: 403 });
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': origen,
          'Access-Control-Allow-Methods': 'GET, POST',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Max-Age': '86400',
          Vary: 'Origin',
        },
      });
    }

    if (pedido.method === 'GET' && ruta === '/tabla') {
      const pozo = pozoValido(url.searchParams.get('pozo'), discoDe);
      if (!pozo) return respuesta({ error: 'pozo' }, 400, origen);
      return respuesta({ tabla: await tabla(env, pozo) }, 200, origen);
    }

    if (pedido.method !== 'POST') return respuesta({ error: 'no' }, 404, origen);
    // Escribir, solo desde el sitio: un navegador en otra página no puede anotar por nadie.
    if (!origen) return respuesta({ error: 'origen' }, 403, null);
    const ahora = Date.now();

    if (ruta === '/vuelta') {
      const b = (await cuerpo(pedido)) as { pozo?: unknown; temas?: unknown } | null;
      const pozo = pozoValido(b?.pozo, discoDe);
      const temas = pozo && temasValidos(b?.temas, pozo, discoDe);
      if (!pozo || !temas) return respuesta({ error: 'vuelta' }, 400, origen);
      const id = idNuevo();
      await env.DB.batch([
        // Las vueltas que nadie cerró se van solas: no guardan nada de nadie, pero ocupan.
        env.DB.prepare('DELETE FROM vueltas WHERE arranque < ?').bind(ahora - VIDA_VUELTA_MS * 2),
        env.DB.prepare('INSERT INTO vueltas (id, pozo, temas, arranque) VALUES (?, ?, ?, ?)').bind(id, pozo, JSON.stringify(temas), ahora),
      ]);
      return respuesta({ id }, 201, origen);
    }

    const m = /^\/vuelta\/([0-9a-f]{32})\/(cierre|letras)$/.exec(ruta);
    if (!m) return respuesta({ error: 'no' }, 404, origen);
    const [, id, que] = m;
    const b = await cuerpo(pedido);

    if (que === 'cierre') {
      const vuelta = await env.DB.prepare('SELECT pozo, temas, arranque, cerrada FROM vueltas WHERE id = ?').bind(id)
        .first<{ pozo: string; temas: string; arranque: number; cerrada: number }>();
      if (!vuelta || vuelta.cerrada || ahora - vuelta.arranque > VIDA_VUELTA_MS) return respuesta({ error: 'vuelta' }, 410, origen);
      const v = juzgar(b, ahora - vuelta.arranque, (JSON.parse(vuelta.temas) as string[]).length);
      // La vuelta se gasta igual: un cierre rechazado no se reintenta con otros números.
      await env.DB.prepare('UPDATE vueltas SET cerrada = 1 WHERE id = ?').bind(id).run();
      if (!v.ok) return respuesta({ error: v.motivo }, 422, origen);
      await env.DB.prepare('INSERT INTO marcas (id, pozo, iniciales, puntos, ms, aciertos, cuando) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .bind(id, vuelta.pozo, v.iniciales, v.puntos, v.ms, v.aciertos, ahora).run();
      const mejores = await env.DB.prepare(
        'SELECT COUNT(*) AS n FROM marcas WHERE pozo = ? AND (puntos > ? OR (puntos = ? AND ms < ?) OR (puntos = ? AND ms = ? AND cuando < ?))',
      ).bind(vuelta.pozo, v.puntos, v.puntos, v.ms, v.puntos, v.ms, ahora).first<{ n: number }>();
      return respuesta({ puesto: (mejores?.n ?? 0) + 1, tabla: await tabla(env, vuelta.pozo, id) }, 200, origen);
    }

    // Las letras: solo de una marca recién hecha, y con su número, que tiene únicamente quien la jugó.
    const letras = inicialesValidas((b as { iniciales?: unknown } | null)?.iniciales);
    if (!letras) return respuesta({ error: 'letras' }, 400, origen);
    const marca = await env.DB.prepare('SELECT pozo, cuando FROM marcas WHERE id = ?').bind(id)
      .first<{ pozo: string; cuando: number }>();
    if (!marca || ahora - marca.cuando > VENTANA_LETRAS_MS) return respuesta({ error: 'marca' }, 410, origen);
    await env.DB.prepare('UPDATE marcas SET iniciales = ? WHERE id = ?').bind(letras, id).run();
    return respuesta({ tabla: await tabla(env, marca.pozo, id) }, 200, origen);
  },
};

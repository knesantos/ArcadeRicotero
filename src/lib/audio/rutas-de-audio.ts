/**
 * Dónde vive el audio del sitio. Una sola verdad, en un módulo que no importa nada.
 *
 * ## Por qué esto es un archivo y no dos constantes adentro de `tema/audio.ts`
 *
 * Es el mismo movimiento —y el mismo motivo— que sacó la lista de los tres graves a
 * `sitio/graves.ts`.
 *
 * Bajó acá en el ciclo 14, cuando estas dos carpetas las necesitaban **dos motores que no se
 * podían importar entre sí** (`ADR-04`): el de fragmentos (`tema/audio.ts`, que decodifica
 * para el reveal de `US-02`) y la rocola de la cinta, que transmitía. La cinta se sacó del
 * sitio el 2026-10-01 y hoy las lee un solo motor, pero la hoja se queda: escribir
 * `/audio/fragmentos` en más de un lugar es la segunda verdad sobre dónde vive el audio, que
 * el día que una cambie deja a la otra vieja sin síntoma.
 *
 * **No importa nada, y no puede.** Es lo que hace que la misma verdad sirva en build (los
 * scripts que generan los archivos) y en el navegador, sin arrastrar `node:*` (`D-29`).
 */

/** Dónde viven los fragmentos de 15 s del reveal (`CTR-01.4`). */
export const CARPETA_FRAGMENTOS = '/audio/fragmentos';

/** Dónde viven los temas enteros (`D-23`, nivel 2; `D-22`). */
export const CARPETA_TEMAS = '/audio/temas';

/** Dónde viven los recortes del bestiario que arrancan en el verso de cada bestia (`D-78`). */
export const CARPETA_BESTIARIO = '/audio/bestiario';

/**
 * La puerta del `<audio>`: la misma carpeta de audio, por otra ruta.
 *
 * Una etiqueta `<audio>` pide el archivo de a pedazos (`Range`), y Safari no suena si no se los
 * dan. En Cloudflare los archivos estáticos no los dan: los da un Worker (`src/cloudflare/audio.ts`),
 * que tiene un tope diario gratis. Por eso pasa por él **solo** lo que suena por etiqueta, y lo que
 * se baja entero con `fetch` (el motor del reveal) sigue por `/audio/`, que no tiene tope. Vercel
 * (`vercel.json`) y el servidor local (`astro.config.mjs`) la reescriben a `/audio/`.
 */
export const PUERTA_DE_ETIQUETA = '/suena';

/** La url que va en el `src` de un `<audio>`. Lo que no vive en `/audio/` sale como entró. */
export function paraEtiqueta(url: string): string {
  return !cerrada && url.startsWith('/audio/') ? PUERTA_DE_ETIQUETA + url.slice('/audio'.length) : url;
}

/** `true` si la puerta falló en esta visita: el Worker sin cupo diario, por ejemplo. */
let cerrada = false;

/**
 * Se le pone a cada `<audio>` que entra por la puerta. Si con señal un archivo no carga, lo que
 * sigue sonando en esta visita va directo a `/audio/`, que no tiene tope. Se pierde ese intento.
 */
export function cuidarPuerta(el: HTMLAudioElement): void {
  el.addEventListener('error', () => {
    if (el.src.includes(`${PUERTA_DE_ETIQUETA}/`) && navigator.onLine) cerrada = true;
  });
}

/** El recorte de una bestia. Existe solo para las de `bestiario-sincro.json`. */
export function urlDeRecorteBestia(id: string): string {
  return `${CARPETA_BESTIARIO}/${id}.mp3`;
}

/** El recorte de un tema. Existe para los 95 que `generar-fragmentos` ya produjo. */
export function urlDeFragmento(slug: string): string {
  return `${CARPETA_FRAGMENTOS}/${slug}.mp3`;
}

/**
 * El tema entero.
 *
 * **Puede no existir**, y quien la llame tiene que haberlo preguntado antes: el manifiesto
 * marca `entero` por tema. Hoy no hay ninguno — salen de los discos del usuario, y el
 * `README.md` de esa carpeta dice cómo.
 */
export function urlDeTema(slug: string): string {
  return `${CARPETA_TEMAS}/${slug}.mp3`;
}

/** Dónde viven los temas separados en batería, bajo, guitarra y voz (`D-121`). */
export const CARPETA_PISTAS = '/audio/pistas';

/** Una pista separada. Existe solo para los temas de `pistas-tema.json`. */
export function urlDePista(slug: string, pista: string): string {
  return `${CARPETA_PISTAS}/${slug}.${pista}.mp3`;
}

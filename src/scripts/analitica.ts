/**
 * Cuánta gente entra y a qué pantalla, Vercel Web Analytics (`D-56`).
 *
 * Es esta y no otra porque ya vive en el mismo lugar que el sitio: el script sale del
 * propio dominio (`/_vercel/insights/`), no deja cookies y no le pide nada a nadie —ni consentimiento, ni cuenta—. No es un molinete (`D-14`).
 *
 * Va por isla y no con el `<Analytics />` que trae el paquete por dos razones:
 *
 * - **Ese componente pone una etiqueta propia (`<vercel-analytics>`) adentro del `<head>`**,
 *   y el navegador cierra la cabecera al encontrarla: todo lo que viene después —las
 *   etiquetas de `Cabeza.astro` para la tarjeta compartida, la ranura `cabeza` de `Base`—
 *   pasaría al cuerpo.
 * - **Por isla lo ve `islas.test.ts`**, que es el que lleva la cuenta de qué paquete de npm
 *   llega al teléfono de la gente.
 *
 * Solo corre en el sitio publicado en Vercel: en Cloudflare esos scripts no existen. En `astro dev` ese archivo no existe, y el paquete en
 * modo desarrollo se bajaría su versión de depuración de un CDN ajeno. Si un bloqueador lo
 * frena, no se pierde nada: ninguna pantalla depende de esto.
 */
import { inject } from '@vercel/analytics';

/**
 * Se mide una de cada diez páginas abiertas: cada vista se cobra, y con el sitio lleno medirlas
 * todas era de lo que más costaba. Para leer el tablero, las vistas van por diez; el orden de
 * las pantallas y de dónde llega la gente se sigue viendo igual. Con 1 se mide todo.
 */
const PARTE_QUE_SE_MIDE = 0.1;

if (import.meta.env.PROD && !import.meta.env.EN_CLOUDFLARE && Math.random() < PARTE_QUE_SE_MIDE) {
  inject({ mode: 'production', framework: 'astro' });
}

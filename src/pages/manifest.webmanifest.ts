/**
 * La ficha con la que el teléfono instala el sitio como una app (`D-100`): nombre, ícono, tinta y
 * que se abra sin la barra del navegador. Los colores salen de `tokens.css`, como en `Cabeza`.
 */
import type { APIRoute } from 'astro';
import { token } from '../lib/sitio/tokens.ts';
import { PORTAL } from '../lib/sitio/copy.ts';
import { APP } from '../lib/sin-conexion/copy.ts';

export const GET: APIRoute = () =>
  new Response(
    JSON.stringify({
      id: '/',
      name: PORTAL.nombre,
      short_name: APP.nombreCorto,
      description: PORTAL.descripcion,
      lang: 'es-AR',
      start_url: '/',
      scope: '/',
      display: 'standalone',
      background_color: token('--fondo'),
      theme_color: token('--fondo'),
      icons: [
        { src: '/icono-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: '/icono-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: '/icono-recortable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    }),
    { headers: { 'Content-Type': 'application/manifest+json' } },
  );

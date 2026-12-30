/**
 * El mapa del sitio y `robots.txt` (`D-125`), sacados **del build mismo**: entra toda página que
 * se declara a sí misma como canónica y no pide quedar afuera. Una pantalla nueva entra sola.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import type { AstroIntegration } from 'astro';

export function paginasDelMapa(salida: string, sitio: string): string[] {
  const paginas: string[] = [];
  for (const f of readdirSync(salida, { recursive: true }) as string[]) {
    const archivo = f.replaceAll('\\', '/');
    if (archivo !== 'index.html' && !archivo.endsWith('/index.html')) continue;
    const html = readFileSync(join(salida, archivo), 'utf-8');
    if (/<meta name="robots" content="[^"]*noindex/.test(html)) continue;
    const propia = new URL(archivo.slice(0, -'index.html'.length), sitio).href;
    const canonica = /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1];
    if (!canonica) throw new Error(`${archivo} no declara canónica ni noindex: pasala por Cabeza.astro`);
    if (canonica === propia) paginas.push(propia);
  }
  return paginas.sort();
}

export const mapa = (paginas: readonly string[]): string =>
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  paginas.map((p) => `<url><loc>${p}</loc></url>\n`).join('') +
  '</urlset>\n';

/** No se cierra nada: una página con `noindex` se tiene que poder leer para que el pedido se vea. */
export const robots = (sitio: string): string =>
  `User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap.xml', sitio).href}\n`;

export default function mapaDelSitio(): AstroIntegration {
  let sitio = '';
  return {
    name: 'mapa-del-sitio',
    hooks: {
      'astro:config:done': ({ config }) => {
        if (!config.site) throw new Error('astro.config.mjs no declara `site`');
        sitio = config.site;
      },
      'astro:build:done': ({ dir, logger }) => {
        const salida = fileURLToPath(dir);
        const paginas = paginasDelMapa(salida, sitio);
        writeFileSync(join(salida, 'sitemap.xml'), mapa(paginas));
        writeFileSync(join(salida, 'robots.txt'), robots(sitio));
        logger.info(`${paginas.length} páginas en sitemap.xml`);
      },
    },
  };
}

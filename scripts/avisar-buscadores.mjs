/**
 * Avisa a Bing y a los demás buscadores de IndexNow qué páginas hay (`D-126`). Google no participa:
 * lee el mapa del sitio. Se corre a mano después de publicar algo nuevo:
 *
 *   npm run avisar-buscadores            → muestra lo que mandaría
 *   npm run avisar-buscadores -- --mandar
 *
 * La clave no es secreta: el protocolo pide que esté publicada en la raíz del sitio.
 */
const SITIO = 'https://www.fichinricotero.com.ar';
const CLAVE = '7c1f0b8e4d2a4f6395be60a7d1c83e52';

const pedir = async (ruta) => {
  const r = await fetch(`${SITIO}${ruta}`, { signal: AbortSignal.timeout(15_000) });
  if (!r.ok) throw new Error(`${ruta} contesta ${r.status}: ¿ya está publicado?`);
  return r.text();
};

if ((await pedir(`/${CLAVE}.txt`)).trim() !== CLAVE) throw new Error('la clave publicada no coincide');
const urlList = [...(await pedir('/sitemap.xml')).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (urlList.length === 0) throw new Error('el mapa del sitio está vacío');

if (!process.argv.includes('--mandar')) {
  console.log(`${urlList.length} páginas listas. Para mandarlas: npm run avisar-buscadores -- --mandar`);
} else {
  const r = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(SITIO).host, key: CLAVE, urlList }),
    signal: AbortSignal.timeout(30_000),
  });
  if (r.status !== 200 && r.status !== 202) throw new Error(`IndexNow contestó ${r.status}: ${await r.text()}`);
  console.log(`${urlList.length} páginas avisadas (${r.status}).`);
}

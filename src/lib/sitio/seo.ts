/**
 * Lo que el sitio le cuenta a un buscador (`D-125`): la bajada de cada página, las migas y los
 * datos estructurados. No decide nada de lo que se ve en pantalla.
 *
 * Los títulos y las bajadas de las pantallas fijas viven en `BUSCADORES` (`copy.ts`), donde los
 * audita `voz.test.ts`; acá está lo que se arma con datos.
 */
import type { DiscoConTemas, FichaDisco, TemaCancionero } from '../cancionero/banco.ts';

export const BANDA = 'Patricio Rey y sus Redonditos de Ricota';

/** Lo que un buscador muestra de una bajada antes de cortarla, más o menos. */
export const TOPE_BAJADA = 160;

/**
 * Las primeras oraciones enteras que entran en el tope. Si la primera ya se pasa, se corta en una
 * palabra: el buscador la iba a cortar igual, y peor.
 */
export function bajadaCorta(texto: string, tope = TOPE_BAJADA): string {
  if (texto.length <= tope) return texto;
  let corta = '';
  for (const oracion of texto.split(/(?<=[.!?…])\s+/)) {
    const suma = corta ? `${corta} ${oracion}` : oracion;
    if (suma.length > tope) break;
    corta = suma;
  }
  // Una oración de dos palabras no describe la página.
  if (corta.length >= 60) return corta;
  const recorte = texto.slice(0, tope - 1);
  return `${recorte.slice(0, recorte.lastIndexOf(' ')).replace(/[\s,;:—-]+$/, '')}…`;
}

/** Cómo busca la gente un tema que el disco escribe de otra manera. */
const OTRA_GRAFIA: Readonly<Record<string, string>> = { jijiji: 'Ji Ji Ji' };

/** Qué hay en la página de un tema, sin prometer lo que falta. */
function queHay(tema: TemaCancionero): string {
  if (tema.contenido === 'instrumental') return 'instrumental';
  if (tema.contenido === 'solo-tablatura') return 'tablatura';
  return tema.acordesUsados.length > 0 ? 'letra y acordes' : 'letra';
}

export function tituloDeTema(tema: TemaCancionero): string {
  return `${tema.titulo}: ${queHay(tema)} — Los Redondos`;
}

export function bajadaDeTema(tema: TemaCancionero, ficha: FichaDisco): string {
  const hay = queHay(tema);
  const otra = OTRA_GRAFIA[tema.slug];
  const nombre = otra ? `${tema.titulo} (${otra})` : tema.titulo;
  const arranque = hay === 'instrumental' ? `${nombre}, instrumental` : `${hay[0]!.toUpperCase()}${hay.slice(1)} de ${nombre}`;
  const tocar = hay === 'letra y acordes' ? ' Para tocarla en el tono que te quede cómodo.' : '';
  const datos = `${arranque}, de ${BANDA}. Tema ${tema.pista} de ${ficha.titulo} (${ficha.anio}).`;
  return datos.length + tocar.length <= TOPE_BAJADA ? datos + tocar : datos;
}

/** El nombre de cada sección que hace de miga del medio. */
const SECCIONES: Readonly<Record<string, string>> = {
  '/letras-y-acordes/': 'Letras y acordes',
  '/redondopedia/': 'La Redondopedia',
  '/redondopedia/bestiario/': 'El bestiario',
};

type Dato = Record<string, unknown>;

/** Portada › sección › página. Google la muestra en lugar de la dirección pelada. */
export function migas(sitio: URL, ruta: string, nombre: string, seccion?: string): Dato {
  const pasos: Array<[string, string]> = [['Fichín Ricotero', '/']];
  if (seccion && seccion !== '/' && SECCIONES[seccion]) pasos.push([SECCIONES[seccion], seccion]);
  pasos.push([nombre, ruta]);
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: pasos.map(([name, r], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: new URL(r, sitio).href,
    })),
  };
}

/** El sitio entero, solo en la portada: de acá saca Google el nombre que pone arriba del resultado. */
export function datosDelSitio(sitio: URL): Dato {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Fichín Ricotero',
    alternateName: ['Fichin Ricotero', 'fichinricotero.com.ar'],
    url: new URL('/', sitio).href,
    inLanguage: 'es-AR',
  };
}

export function datosDeTema(sitio: URL, tema: TemaCancionero, ficha: FichaDisco): Dato {
  const otra = OTRA_GRAFIA[tema.slug];
  const banda = { '@type': 'MusicGroup', name: BANDA, alternateName: 'Los Redondos' };
  return {
    '@context': 'https://schema.org',
    '@type': 'MusicRecording',
    name: tema.titulo,
    ...(otra && { alternateName: otra }),
    url: new URL(`/letras-y-acordes/${tema.slug}/`, sitio).href,
    byArtist: banda,
    inAlbum: { '@type': 'MusicAlbum', name: ficha.titulo, datePublished: String(ficha.anio), byArtist: banda },
  };
}

export function tituloDeDisco(disco: FichaDisco): string {
  return `${disco.titulo} (${disco.anio}): letras y acordes del disco — Los Redondos`;
}

export function bajadaDeDisco(disco: DiscoConTemas): string {
  const datos = `Las letras y los acordes de ${disco.titulo} (${disco.anio}), de ${BANDA}`;
  const nombres = disco.pistas.slice(0, 3).map((p) => p.titulo).join(', ');
  const conTemas = `${datos}: ${nombres} y más.`;
  return conTemas.length <= TOPE_BAJADA ? conTemas : `${datos}, tema por tema.`;
}

export function datosDeDisco(sitio: URL, disco: DiscoConTemas, laTapa: string | null): Dato {
  return {
    '@context': 'https://schema.org',
    '@type': 'MusicAlbum',
    name: disco.titulo,
    datePublished: String(disco.anio),
    byArtist: { '@type': 'MusicGroup', name: BANDA, alternateName: 'Los Redondos' },
    url: new URL(`/letras-y-acordes/discos/${disco.slug}/`, sitio).href,
    ...(laTapa && { image: new URL(laTapa, sitio).href }),
    numTracks: disco.pistas.length,
    track: disco.pistas.map((p) => ({
      '@type': 'MusicRecording',
      name: p.titulo,
      ...(p.tema && { url: new URL(`/letras-y-acordes/${p.tema.slug}/`, sitio).href }),
    })),
  };
}

/** Un artículo de la Redondopedia nombra a la banda y dice qué se cuenta: "Oktubre" solo es un mes. */
export function tituloDeArticulo(articulo: { tipo: string; slug: string; titulo: string }, fichas: readonly FichaDisco[]): string {
  if (articulo.tipo === 'tema') return `${articulo.titulo}: significado e historia — Los Redondos`;
  const anio = articulo.tipo === 'disco' ? fichas.find((f) => f.slug === articulo.slug)?.anio : undefined;
  if (anio) return `${articulo.titulo} (${anio}): la historia del disco — Los Redondos`;
  return /redond/i.test(articulo.titulo) ? `${articulo.titulo} — La Redondopedia` : `${articulo.titulo} — Los Redondos — La Redondopedia`;
}

/** JSON para adentro de un `<script>`: un `<` suelto podría cerrarlo. */
export function comoScript(dato: Dato): string {
  return JSON.stringify(dato).replaceAll('<', '\\u003c');
}

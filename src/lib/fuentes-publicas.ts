/**
 * De la ficha interna a lo que se lee (`D-93`).
 *
 * Pedido del usuario, textual: *"si es una fuente que haya un link a la redondopedia o lo que sea
 * pero en ningun lado de la pagina nada de codigos internos"*. Los datos siguen guardando la ficha
 * (`RES-05`, `INV-02`, `CNT-03`), que es con lo que el proyecto rastrea de dónde salió cada cosa.
 * Lo que se imprime sale de esta tabla.
 *
 * **Cada enlace es una página que la ficha ya cita** en `Docs/INVESTIGACION/`: no se agrega uno de
 * memoria. Una fuente sin página propia (un libro) se nombra sin enlace. Una ficha que no está acá
 * **rompe el build**: es preferible a imprimir el código o a callar la fuente.
 */

export interface FuentePublica {
  readonly nombre: string;
  readonly url?: string;
}

const WIKI = 'https://es.wikipedia.org/wiki/';

const wiki = (pagina: string): FuentePublica => ({ nombre: 'Wikipedia', url: `${WIKI}${pagina}` });

const BANDA = wiki('Patricio_Rey_y_sus_Redonditos_de_Ricota');
const LIBRO: FuentePublica = { nombre: '«Recuerdos que mienten un poco», del Indio' };
const WIKI_DE_FANS: FuentePublica = { nombre: 'la wiki de fans', url: 'https://redonditos.fandom.com/es' };

const FICHAS: Record<string, readonly FuentePublica[]> = {
  'RES-02': [BANDA],
  'RES-04': [
    { nombre: 'Página/12', url: 'https://www.pagina12.com.ar/2026/06/05/murio-el-indio-solari/' },
    {
      nombre: 'La Nación',
      url: 'https://www.lanacion.com.ar/espectaculos/musica/murio-el-indio-solari-a-los-77-anos-nid05062026/',
    },
  ],
  'RES-05': [BANDA],
  'RES-06': [
    wiki('Ricardo_Cohen'),
    { nombre: 'Tiempo Argentino', url: 'https://www.tiempoar.com.ar/ta_article/rocambole-indio-solari/' },
  ],
  'RES-07': [
    {
      nombre: 'Tiempo Argentino',
      url: 'https://www.tiempoar.com.ar/ta_article/el-indio-las-misas-ricoteras-y-aquello-que-los-sociologos-no-supimos-mirar/',
    },
    { nombre: 'La Vaca', url: 'https://lavaca.org/mu-214/el-modelo-redondo-el-indio-solari-y-la-autogestion/' },
  ],
  'RES-08': [
    wiki('Ji_ji_ji'),
    { nombre: 'La Nación', url: 'https://www.lanacion.com.ar/espectaculos/musica/muchos-mitos-pocas-verdades-nid1683186/' },
  ],
  'RES-09': [
    {
      nombre: 'El Litoral',
      url: 'https://www.ellitoral.com/escenarios-sociedad/discografia-redondos-disponible-tiendas-digitales_0_ahe4Y3exZJ.html',
    },
  ],
  'RES-20': [BANDA],
  'RES-21': [LIBRO],
  'RES-22': [LIBRO],
  'RES-47': [wiki('Indio_Solari_y_los_Fundamentalistas_del_Aire_Acondicionado')],
  'RES-64': [wiki('Skay_Beilinson')],
  // Sin enlace: el repo no lleva URLs de setlist.fm en el código (`RES-73.1`).
  'RES-74': [{ nombre: 'setlist.fm' }],
  'RES-100': [BANDA],
  'RES-101': [BANDA],
  'RES-102': [BANDA],
  'RES-105': [BANDA],
  'RES-170': [
    { nombre: 'La Nación', url: 'https://www.lanacion.com.ar/espectaculos/luzbelito-un-espejo-dramatico-para-vernos-nid168752/' },
  ],
  'RES-303': [WIKI_DE_FANS],
  'RES-310': [BANDA],
  'RES-312': [BANDA, WIKI_DE_FANS],
  'RES-313': [BANDA],
  'RES-318': [WIKI_DE_FANS],
  'RES-319': [wiki('Sergio_Dawi'), WIKI_DE_FANS],
  'RES-320': [wiki('Willy_Crook')],
  'RES-321': [WIKI_DE_FANS],
  'RES-322': [WIKI_DE_FANS],
  'RES-323': [BANDA],
  'RES-325': [wiki('Enrique_Symns')],
  'RES-328': [WIKI_DE_FANS],
  'RES-329': [LIBRO],
  'RES-333': [BANDA],
  'RES-337': [BANDA],
  'RES-340': [
    { nombre: 'Redondos Subtitulados', url: 'https://redondossubtitulados.com/patriciorey/gulp/pierre-el-vitricida/' },
  ],
  'RES-341': [wiki('La_bestia_pop')],
  'RES-342': [wiki('La_bestia_pop')],
  'RES-360': [
    { nombre: 'archivo del Departamento de Estado', url: 'https://history.state.gov/historicaldocuments/frus1961-63v25/d360' },
    {
      nombre: 'MDZ',
      url: 'https://www.mdzol.com/mundo/la-historia-como-una-vaca-muerta-cuba-termino-siendo-cancion-los-redondos-n1538179',
    },
  ],
  'RES-362': [
    {
      nombre: 'Infobae',
      url: 'https://www.infobae.com/cultura/2021/07/02/como-nacieron-los-redondos-los-anos-siniestros-las-primeras-grabaciones-y-el-circo-arriba-del-escenario/',
    },
  ],
  'RES-383': [{ nombre: '«Fuimos reyes»' }],
  // Los discos solistas (`por-fuera.json`): el artículo del conjunto, no uno por disco.
  'RES-420': [wiki('Indio_Solari_y_los_Fundamentalistas_del_Aire_Acondicionado')],
  'RES-421': [wiki('Indio_Solari_y_los_Fundamentalistas_del_Aire_Acondicionado')],
  'RES-422': [wiki('Indio_Solari_y_los_Fundamentalistas_del_Aire_Acondicionado')],
  'RES-423': [wiki('Anexo:Discograf%C3%ADa_de_Skay_Beilinson')],
  'RES-424': [wiki('Anexo:Discograf%C3%ADa_de_Skay_Beilinson')],
  'RES-425': [wiki('Anexo:Discograf%C3%ADa_de_Skay_Beilinson')],
  'RES-426': [wiki('Anexo:Discograf%C3%ADa_de_Skay_Beilinson')],
  'RES-427': [
    {
      nombre: 'Rolling Stone',
      url: 'https://es.rollingstone.com/arg-lalo-mir-abre-sus-archivos-y-comparte-las-cintas-originales-del-primer-demo-de-los-redondos',
    },
  ],
  'RES-430': [
    {
      nombre: 'Forbes Argentina',
      url: 'https://www.forbesargentina.com/lifestyle/audios-indio-solari-publico-dos-temas-ineditos-luzbelito-n8609',
    },
  ],
};

/**
 * Fichas que juntan varios temas: en cada artículo vale la página de **ese** tema. `RES-48` no tiene
 * fuente general a propósito: un artículo nuevo que la cite tiene que declarar la suya acá.
 */
const POR_ARTICULO: Record<string, Record<string, readonly FuentePublica[]>> = {
  'criminal-mambo': {
    'RES-48': [
      wiki('Criminal_Mambo'),
      { nombre: 'Realpolitik', url: 'https://realpolitik.com.ar/nota/39880/los-redondos-35-anos-de-gulp-y-la-censura-del-comfer/' },
    ],
  },
  'ji-ji-ji': {
    'RES-48': [{ nombre: 'la wiki de fans', url: 'https://redonditos.fandom.com/es/wiki/De_estos_polvos,_futuros_lodos' }],
  },
  'todo-un-palo': {
    'RES-48': [
      {
        nombre: 'Diario de Cuyo',
        url: 'https://www.diariodecuyo.com.ar/espectaculos/Todo-un-palo-el-saludo-de-Skay-al-Indio-Solari-que-movilizo-a-los-seguidores-de-Los-Redondos-20230328-0058.html',
      },
    ],
  },
  'ropa-sucia': {
    'RES-48': [
      { nombre: 'Esa Vieja Cultura Frita', url: 'https://esaviejaculturafrita.blogspot.com/2011/11/ropa-sucia.html' },
      { nombre: 'Montesco Jeans', url: 'https://montescojeans.com.ar/patricio-rey-y-sus-redonditos-de-ricota-ropa-sucia/' },
    ],
  },
  'mi-perro-dinamita': { 'RES-48': [LIBRO, { nombre: 'el documental «Tsunami», de Mario Pergolini' }] },
  susanita: { 'RES-48': [LIBRO] },
  // En los discos, el párrafo manda a leer el artículo del tema: esa es la fuente.
  gulp: { 'RES-48': [{ nombre: '«Criminal Mambo», en la Redondopedia', url: '/redondopedia/criminal-mambo/' }] },
  'bang-bang-estas-liquidado': { 'RES-48': [{ nombre: '«Ropa sucia», en la Redondopedia', url: '/redondopedia/ropa-sucia/' }] },
  'los-decoradores': { 'RES-47': [wiki('Los_Decoradores')] },
  'skay-y-los-fakires': { 'RES-47': [wiki('Skay_y_los_Fakires')] },
};

/** «artículo «Cordero atado»»: la fuente es otra página de la Redondopedia. */
const ARTICULOS: Record<string, string> = {
  'Cordero atado': 'cordero-atado',
  'La mosca y la sopa': 'la-mosca-y-la-sopa',
  'Lobo suelto': 'lobo-suelto',
};

/**
 * Las fuentes públicas de una cadena de fichas, sin repetir. `slug` es el del artículo que la
 * imprime. `INV-` y `CNT-` son papeles de trabajo del proyecto: no dicen nada afuera y no salen.
 * La página del libro, cuando la cadena la trae, se conserva.
 */
export function fuentesPublicas(cadena: string, slug = ''): FuentePublica[] {
  const salida: FuentePublica[] = [];
  const pagina = /\bpp?\. ?\d+(?:-\d+)?/.exec(cadena)?.[0];
  for (const [, ficha] of cadena.matchAll(/\b(RES-\d+)/g)) {
    const fuentes = POR_ARTICULO[slug]?.[ficha!] ?? FICHAS[ficha!];
    if (!fuentes) throw new Error(`fuentes-publicas.ts: la ficha ${ficha} no tiene fuente pública declarada`);
    for (const f of fuentes) {
      const nombrada = f === LIBRO && pagina ? { nombre: `${f.nombre}, ${pagina}` } : f;
      // Dos páginas de la misma casa se leen iguales («Wikipedia, Wikipedia»): queda una, y entre
      // la general de la banda y la del tema, la del tema.
      const igual = salida.findIndex((s) => s.nombre === nombrada.nombre);
      if (igual < 0) salida.push(nombrada);
      else if (salida[igual]!.url === BANDA.url) salida[igual] = nombrada;
    }
  }
  for (const [, titulo] of cadena.matchAll(/artículo «([^»]+)»/g)) {
    const destino = ARTICULOS[titulo!];
    if (destino) salida.push({ nombre: `«${titulo}», en la Redondopedia`, url: `/redondopedia/${destino}/` });
  }
  return salida;
}

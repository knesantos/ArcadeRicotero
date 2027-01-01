/**
 * Lo que se lee para llevarse el sitio en el teléfono y jugar sin señal (`D-100`).
 *
 * Los nombres de los botones de cada teléfono van **como los escribe el teléfono**, no como los
 * escribiría este sitio: el que sigue los pasos busca esa palabra en la pantalla. Leídos el
 * 2026-12-18. La ayuda oficial sola no alcanza: la de Apple no nombra «Ver más» y la de Chrome dice
 * «Instalar y crear acceso directo», que no es lo que muestra el teléfono. Mandan las pantallas de
 * verdad: las capturas de Instante y lo que el usuario vio en Chrome para el reel de TorneoFC.
 *
 * - https://instante.camera/tutoriales/instalar-la-app-en-iphone (capturas; el menú en iOS 26 y 27)
 * - https://www.vendofull.com/ayuda/instalar-en-el-celular.html
 * - https://support.apple.com/es-lamr/guide/iphone/iphea86e5236/ios
 * - https://support.google.com/chrome/answer/9658361?hl=es-419&co=GENIE.Platform%3DAndroid
 */
export const APP = {
  /** El nombre abajo del ícono. Corto: el teléfono corta pasados los doce caracteres. */
  nombreCorto: 'Fichín',
} as const;

export const LLEVATELO = {
  titulo: 'Llevate el fichín',
  descripcion: 'Cómo poner Fichín Ricotero en la pantalla de inicio del teléfono y jugar sin conexión.',
  canta: 'Te entra en el bolsillo de atrás.',
  /** La puerta en el portal, y la de «Adiviná el tema». */
  puerta: 'Llevate el fichín',
  puertaPara: 'Con ícono y sin señal',
  puertaTema: 'Jugalo sin señal',

  poner: 'Ponelo en la pantalla de inicio',
  instalar: 'Instalá el fichín',
  iphone: 'En iPhone, con Safari',
  pasosIphone: [
    'Tocá las tres rayitas, a la izquierda de la dirección, y después «Compartir».',
    'Tocá «Ver más» y después «Agregar a Inicio».',
    'Dejá prendido «Abrir como app web» y tocá «Agregar».',
  ],
  notaIphone: 'En iOS 26, en vez de rayitas hay tres puntos, a la derecha. Si ves un cuadrado con una flecha para arriba, ese es «Compartir».',
  android: 'En Android, con Chrome',
  pasosAndroid: [
    'Tocá los tres puntos de arriba a la derecha.',
    'Tocá «Agregar a la pantalla principal», casi al final de la lista.',
    'Elegí «Instalar». «Crear acceso directo» no: ese se abre en Chrome.',
  ],
  notaAndroid: 'En algunos teléfonos dice «Instalar app» o «Instalar y crear acceso directo».',
  incrustado: (donde: string): string =>
    `Estás adentro de ${donde}, y desde acá no se puede. Abrí fichinricotero.com.ar/llevatelo en Safari o en Chrome.`,
  instalado: 'Ya lo tenés en la pantalla de inicio.',

  bajar: 'Jugá sin señal',
  bajarQueEs: 'Bajás los juegos una vez y andan sin conexión, «Adiviná el tema» incluido.',
  bajarBoton: 'Bajá los juegos',
  bajarConPeso: (megas: string): string => `Bajá los juegos (${megas} MB)`,
  bajarDeNuevo: 'Seguí bajando',
  desdeElIcono: 'En iPhone, primero ponelo en la pantalla de inicio. Después abrilo desde el ícono y volvé acá: ahí aparece el botón.',
  bajando: (por: number): string => `Bajando: ${por} %`,
  listo: 'Ya están en el teléfono. Podés jugar sin señal.',
  fallo: 'Se cortó la bajada. Lo que ya bajó queda guardado.',
  noPuede: 'Este navegador no deja guardar los juegos. Probá con Safari o con Chrome.',
  jugar: 'Adiviná el tema',
  borrar: 'Borrá lo que bajaste',
  borrado: 'Listo, se borró todo.',
  afuera: 'Los temas enteros, la Redondopedia y las letras con acordes siguen pidiendo conexión.',
} as const;

export const SIN_SENAL = {
  titulo: 'Acá no hay señal',
  descripcion: 'Esta pantalla pide conexión.',
  que: 'Esta pantalla pide conexión. Los juegos que bajaste andan igual.',
  volver: 'Volvé a los juegos',
} as const;

/** La dirección que no existe (`404.astro`). */
export const SIN_PAGINA = {
  titulo: 'Acá no hay nada',
  descripcion: 'Esta dirección no existe en Fichín Ricotero.',
  que: 'Esta dirección no existe, o cambió de lugar.',
  volver: 'Volvé a los juegos',
} as const;

/**
 * El copy del portal, de las pantallas "en la cocina" y de la Redondopedia.
 *
 * Mismo criterio que `quiz/copy.ts`: el texto visible vive en un modulo, no
 * desparramado en los componentes. La voz es la de `CNT-02` (D-17): voseo en cada
 * boton, jerga en el tono y nunca en la barrera, sin anglicismos.
 *
 * Nota de propiedad: esto lo escribio el hilo principal para la primera version
 * navegable; queda una propuesta en Docs/SUGERENCIAS/ para que `contenido` lo
 * revise con su vara, como hizo con CNT-05.
 */

import type { Disco } from '../letra/discos.ts';
import type { Mes, RotuloDeTaco } from './almanaque.ts';
import { CASETE as CASETE_BONDI } from '../bondi/copy.ts';
import { CASETE as CASETE_INVADERS } from '../invaders/copy.ts';
import { CASETE as CASETE_SAVOY } from '../savoy/copy.ts';
import { CASETE as CASETE_TAXI } from '../taxi/copy.ts';
import { CASETE as CASETE_IMPOSTOR } from '../impostor/copy.ts';
import { CASETE as CASETE_SKAYBOY } from '../skayboy/copy.ts';
import { ENTRADA as ENTRADA_BESTIARIO } from '../bestiario/camino.ts';

export const PORTAL = {
  /** El logotipo, como se dibuja en pantalla. */
  titulo: 'FICHÍN RICOTERO',
  /** El nombre, como se escribe cuando lo lee otro sistema: la pestaña, la tarjeta al
   *  compartir, el titulo de la pagina. La versacal es del logo, no del nombre. */
  nombre: 'Fichín Ricotero',
  /** La que se lee en la puerta: una frase (`D-93`). */
  bajada: 'Entrá, que los molinetes están abiertos.',
  /** Lo que lee otro sistema —la pestaña, la tarjeta al compartir—, que no ve la portada. */
  descripcion:
    'Juegos y enciclopedia sobre Patricio Rey y sus Redonditos de Ricota: sin cuenta, ' +
    'sin pagar la entrada, sepas lo que sepas.',
  ladoA: 'Lado A · Para jugar',
  ladoB: 'Lado B · Para leer',
  /**
   * Las dos cintas de la puerta (2026-11-04): el nombre de la fila de dos tiras pegadas debajo
   * de la bajada, que llevan a cada lado de la casetera sin pasar por el afiche. Es lo que la
   * bajada ya decía —"estás en la puerta, con las dos cintas"— vuelto algo que se toca. Solo
   * lo lee el lector de pantalla; las tiras dicen `ladoA` y `ladoB`.
   */
  cintas: 'Las dos cintas',
  enLaCocina: 'En la cocina',
  volver: 'VOLVÉ',
  volverAlArcade: 'AL FICHÍN',
  /**
   * El pie, en 42 caracteres (`CNT-16`, `T-220`).
   *
   * Lo pidió el usuario textual: *"achicar el mensaje de abajo dejando 'sitio hecho por
   * ricoteros para ricoteros'"*. La coma la suma `contenido`: marca la vuelta de la frase
   * —quién lo hizo / para quién es— sin agregar una palabra.
   *
   * **Lo que decía antes no se borró, se mudó** al desplegable de acá abajo: sin fines de
   * lucro, el crédito a Rocambole y a la banda, y la postura de `D-14`. El mapa de `CNT-01`
   * sigue completo; lo que cambió es que está a un toque en vez de a la vista.
   *
   * Sobre `voz-ricotera.md` §3.8 ("la gente", no "los fans"): acá no hace falta la excepción
   * del pie, porque la frase no dice "fans" ni "usuarios". Dice **ricoteros**, y nombra con
   * la misma palabra al que lo hizo y al que lo juega, en el mismo gesto.
   */
  pie: 'Sitio hecho por ricoteros, para ricoteros.',
  /** El disparador del desplegable. Registro 1: es un control que se toca, en voseo. */
  creditosRotulo: 'Mirá los créditos',
  /**
   * El cuerpo del desplegable: el pie de antes, palabra por palabra, con un solo recorte.
   *
   * Sale "Sitio de fans, " del arranque, porque ese trabajo ya lo hace la frase corta de
   * afuera, y "sin fines de lucro" pasa de cierre de esa oración a apertura de esta. Nada del
   * crédito ni de la postura cambia una letra.
   */
  creditosCuerpo:
    'Sin fines de lucro: el arte de las tapas es de Rocambole ' +
    '(Ricardo Cohen); la música, de Patricio Rey y sus Redonditos de Ricota. ' +
    'Si algo molesta a quien corresponde, se baja y listo.',
  /**
   * El crédito puntual de la pantalla: qué tapas se usaron acá.
   *
   * Es la condición 1 de `D-21`. El pie de arriba nombra a Rocambole, pero no dice de
   * qué discos salió lo que se está viendo, y un fondo no tiene dónde poner una firma
   * al lado. Esto lo resuelve por pantalla, sin cargarle un crédito a cada imagen.
   */
  /**
   * El texto alternativo de la tarjeta que se ve cuando alguien comparte el sitio.
   *
   * Hace dos trabajos en una linea, y por eso dice lo que dice: describe la imagen para
   * quien no la ve, y **carga el credito de `D-21`** — adentro del sitio el credito de
   * tapas va en el pie de cada pantalla, pero una tarjeta compartida no tiene pie.
   *
   * **Y hay un tercer trabajo, que es lo que NO dice.** No dice "de la tapa de Oktubre",
   * y no es un descuido: `INV-02` encontró que la figura encadenada **no estaba en el
   * arte del vinilo del 86** y se difundió con la reedición en CD, y ese hallazgo sigue
   * en "reportado, no verificado". Atribuirla al disco seria justo lo que el proyecto no
   * hace: una leyenda vestida de hecho. Da el credito a Rocambole, que si es seguro, y se
   * calla lo que todavia no tiene ficha. Ver
   * `Docs/SUGERENCIAS/HILO-para-investigador-figura-encadenada.md`.
   */
  altTarjeta:
    'La marca del Fichín Ricotero: una F y una R rojas con una corona arriba, y el nombre abajo.',
  creditoTapas: (discos: readonly string[]) =>
    `En esta pantalla, arte de ${discos.length === 1 ? 'la tapa de' : 'las tapas de'} ` +
    `${discos.length > 1 ? `${discos.slice(0, -1).join(', ')} y ${discos.at(-1)}` : discos[0]}, ` +
    'en baja resolución.',
} as const;

/*
 * Los renglones del lugar (`CNT-13`) vivieron acá hasta `D-93`: un renglón por pantalla que decía
 * dónde estabas parado ("La aguja te tiembla sobre el surco."). Se sacaron todos a pedido del
 * usuario, en la poda de texto del 2026-12-03: eran una segunda línea que canta al lado de la
 * bajada, y `CNT-13` mismo decía que el sitio se entendía igual sin ellos.
 */

/**
 * Los cinco casetes del portal.
 *
 * **Habia un campo `viste`** que imprimia debajo de cada casete que disco lo vestia
 ("Viste Oktubre", "Viste Lobo suelto"). Lo saco el usuario el 2026-08-24: la mezcla
 * `D-19` se ve en el color, no hace falta anunciarla con letras. El mapa seccion->disco
 * sigue vivo donde tiene que estar, en `UX-04` y en los tokens.
 */
export interface Casete {
  readonly titulo: string;
  readonly baja: string;
  /** 'momo' la suma `US-07` (`UX-08`): Momo Sampler era la unica de las diez tapas sin
   *  tomar como identidad de seccion, y vestirlo como su hermano de audio haria que dos
   *  juegos casi gemelos se leyeran como el mismo con dos nombres. */
  /** 'bang' la suma `US-08`: era uno de los tres discos que la mezcla `D-19` todavia no
   *  habia tomado, y el unico de los tres cuya tinta no duplica una ya usada ni pisa un
   *  rotulo reservado. *Cordero atado* comparte hex con *Lobo suelto* (`RES-37` los midio
   *  juntos) y *Un baion* choca con el celeste de `--rotulo-testimonio`, que no rota. */
  /** 'baion' la suma `US-10` (`UX-34` §1): era el único de los dos discos que quedaban sin
   *  tomar cuya tinta no duplica una ya usada — *Cordero atado* es el mismo disco que *Lobo
   *  suelto* (`RES-37` los midió juntos). El celeste de *Un baión* linda con
   *  `--rotulo-testimonio`, pero esa sección nunca muestra esa insignia: ahí no hay leyenda
   *  ni testimonio, solo hecho o "según" (`D-48` punto 6). */
  /** 'luzbelito' la suma `US-06` el 2026-10-01, cuando el test de dos ejes consiguió puerta:
   *  `UX-06` §5 ya lo vestía de *Luzbelito* (la dualidad luz-oscuridad), sin casete. */
  readonly variante: 'marca' | 'historia' | 'discos' | 'letras' | 'mitologia' | 'momo' | 'bang' | 'baion' | 'luzbelito';
  /**
   * Lo que va pegado en el casete: **una tapa entera, un detalle de tapa o un recorte de una
   * figura de tapa, y nunca el casete dibujado** (`D-49`). Lo pidió el usuario el
   * 2026-10-01: *"que todas las entradas de juegos del home tengan un detalle o un disco
   * entero, no el svg del cassete, cada uno diferente"*. Hasta ese día tres juegos llevaban
   * el mismo casete dibujado y dos casetes la misma mosca.
   *
   * Tres materiales, y el portal los reconoce por la carpeta: `/tapas/<disco>.jpg` es la
   * tapa entera, `/tapas/detalle/` es un pedazo de la foto, y `/arte/` es un recorte con
   * fondo transparente. Cada uno acredita su disco en el pie (`D-21`), y `portal.test.ts`
   * falla si dos casetes repiten pieza o si alguno no tiene disco que acreditar.
   */
  readonly arte: string;
  readonly href?: string;
  readonly accion?: string;
}

/**
 * El orden del lado A es el del portal y el de la pista (A1, A2…), y lo fijó el usuario el
 * 2026-10-06 (`D-68`): Adiviná el tema, ¿Qué tipo de ricotero sos?, Sacalo por la letra,
 * Skayboy y Poligirl, Completá la letra, Preguntas ricoteras, y después el resto como estaba.
 * El 2026-10-10 (`D-70`) "Ponelos en fila" y "Preguntas ricoteras" cambiaron de lugar: A6 y A7.
 */
export const JUEGOS: readonly Casete[] = [
  {
    titulo: 'Adiviná el tema',
    baja: 'Con una décima te tiene que alcanzar. Si no, te damos más, hasta diez segundos: cuanto antes la pegues, más vale.',
    variante: 'mitologia',
    arte: '/arte/lobo.svg',
    href: '/juegos/adivinar-el-tema/',
    accion: 'JUGÁ',
  },
  {
    // `US-06`. Terminado y revisado desde el ciclo 8 y **sin un solo enlace** hasta el
    // 2026-10-01: nadie lo había dejado afuera, fue un olvido (`D-51`). Sigue segundo con
    // `D-68`: es el molinete más abierto del sitio —no pide saber nada de la banda (`UX-06`
    // §0)—, y el que llega sin idea tiene que encontrarlo antes que los juegos que sí piden.
    titulo: '¿Qué tipo de ricotero sos?',
    // `D-62` (`CNT-31`): la noche es la ricotera, y la bajada lo dice con el barro y el chori.
    // La primera frase, la que canta y mide `voz.test.ts`, no cambia.
    baja: 'Nadie te toma examen. Una noche de recital con barro y chori, sin puntaje y sin saber nada de la banda.',
    variante: 'luzbelito',
    // La cabeza con la vela de *Luzbelito*, recortada a mano: luz y oscuridad en una pieza.
    arte: '/arte/luzbelito-vela.png',
    href: '/juegos/dos-ejes/',
    accion: 'EMPEZÁ',
  },
  {
    titulo: 'Sacalo por la letra',
    baja: 'Un verso te tiene que alcanzar. Si no, te damos más: dos, cuatro, ocho.',
    // `UX-08`: viste Momo Sampler, la única de las diez tapas que no estaba tomada como
    // identidad de sección. Vestirlo igual que su hermano de audio haría que dos juegos
    // casi gemelos se leyeran como el mismo con dos nombres.
    variante: 'momo',
    // El medallón de la tapa del disco que viste este juego (`UX-08`), recortado a mano. Era
    // el casete dibujado, repetido en cuatro de los seis juegos: el portal se leía como una
    // lista de íconos iguales en vez de un collage.
    arte: '/arte/momo-medallon.png',
    href: '/juegos/adivinar-por-la-letra/',
    accion: 'JUGÁ',
  },
  {
    // `US-09`. Publicado el 2026-10-01 por decisión del usuario (`D-51`). La copia es la de
    // `CNT-19`, ya aprobada, y vive en `skayboy/copy.ts`: acá se reusa, no se reescribe.
    // Era el A9; `D-61` punto 6 lo subió al lado de "Adiviná el tema", y `D-68` lo deja cuarto,
    // después de "Sacalo por la letra".
    titulo: CASETE_SKAYBOY.titulo,
    baja: CASETE_SKAYBOY.baja,
    // Viste *Gulp!* por herencia del contenido (`UX-30` §2): los dos temas que le dan su par
    // elemental son de ese disco. La variante `historia` es esa tinta (`--cat-historia`).
    variante: 'historia',
    // El "Gulp." rojo del sobre: la otra pieza de *Gulp!* en el portal es el "Patricio Rey"
    // verde de la Redondopedia, y `D-49` no deja repetir.
    arte: '/tapas/detalle/gulp-logo.jpg',
    href: '/juegos/skayboy-y-poligirl/',
    accion: 'JUGÁ',
  },
  {
    // `IDEA-04`, `D-94`: el plataformas de vereda sobre la letra de «Gualicho». La copia vive
    // en `bondi/copy.ts`, como la de Skayboy: acá se reusa. Va pegado al otro juego de saltar.
    titulo: CASETE_BONDI.titulo,
    baja: CASETE_BONDI.baja,
    // Viste *Último bondi a Finisterre*, que es de donde sale el tema y hasta el nombre: la
    // variante `discos` es esa tinta (`--cat-discos`).
    variante: 'discos',
    // El detalle ampliado de la tapa. El bondi interplanetario ya es de "Adiviná la tapa" y
    // `D-49` no deja repetir una pieza en el portal.
    arte: '/tapas/detalle/ultimo-bondi-a-finisterre-zoom.jpg',
    href: '/juegos/ultimo-bondi/',
    accion: 'JUGÁ',
  },
  {
    // `IDEA-17`, `D-96`: el matamarcianos con los bichos del disco. La copia vive en
    // `invaders/copy.ts` (`CNT-43`), como la del plataformas: acá se reusa. Va pegado a su
    // hermano del mismo disco.
    titulo: CASETE_INVADERS.titulo,
    baja: CASETE_INVADERS.baja,
    variante: 'discos',
    // La lista "Niveles de estación" de la contratapa: el detalle de la tapa ya es del
    // plataformas y el bondi interplanetario de "Adiviná la tapa" (`D-49`).
    arte: '/tapas/detalle/bondi-niveles.jpg',
    href: '/juegos/alien-duce-invaders/',
    accion: 'JUGÁ',
  },
  {
    // `D-95`: el fichín de manejar sobre la letra de «Toxi-Taxi». La copia vive en
    // `taxi/copy.ts`, como la del bondi: acá se reusa. Va pegado a los otros dos de fichín.
    titulo: CASETE_TAXI.titulo,
    baja: CASETE_TAXI.baja,
    // Viste *La mosca y la sopa*, que es el disco del tema: la variante `letras` es esa tinta
    // (`--cat-letras`).
    variante: 'letras',
    // El detalle ampliado de la tapa. La olla es de "Completá la letra" y la tapa entera del
    // cancionero, y `D-49` no deja repetir una pieza en el portal.
    arte: '/tapas/detalle/la-mosca-y-la-sopa-zoom.jpg',
    href: '/juegos/toxi-taxi/',
    accion: 'JUGÁ',
  },
  {
    // `IDEA-07`, `D-119`: el pac-man con la letra de «Un Pacman en el Savoy». La copia vive en
    // `savoy/copy.ts`: acá se reusa. Va pegado a los otros de fichín.
    titulo: CASETE_SAVOY.titulo,
    baja: CASETE_SAVOY.baja,
    // Viste *¡Bang! ¡Bang!… Estás liquidado*, que es el disco del tema.
    variante: 'bang',
    // El de la gorra, de cerca: es la gorra que lleva puesta el pac-man.
    arte: '/tapas/detalle/bang-bang-estas-liquidado-zoom.jpg',
    href: '/juegos/un-pacman-en-el-savoy/',
    accion: 'JUGÁ',
  },
  {
    titulo: 'Completá la letra',
    baja: 'Lo tenés en la punta de la lengua. Falta una palabra del verso y hay cuatro para elegir.',
    variante: 'letras',
    // La olla de *La mosca y la sopa*. Era la mosca recortada, que en el portal ya vuela
    // suelta por la pantalla: la misma pieza dos veces en la misma vista (`D-49`).
    arte: '/tapas/detalle/mosca-olla.jpg',
    href: '/juegos/completar-la-letra/',
    // La acción está, pero el portal la muestra solo si el banco tiene versos listos: lo
    // decide `segunLaPartida()` (`portal.ts`) con el mismo `cargarBanco()` que la página.
    // Hasta el ciclo 16 este casete no tenía acción y el portal decía "en la cocina" de un
    // juego que ya se jugaba.
    accion: 'JUGÁ',
  },
  {
    // `D-70`: sube al A6, en el lugar de "Preguntas ricoteras", a pedido del usuario.
    titulo: 'Ponelos en fila',
    // La primera oración canta las filas (`D-52`): del pogo a quietito, sin decir cuál es
    // mejor. La segunda dice lo que hay desde `D-69`: los 105 temas y las filas propias.
    baja: 'Unos te tiran al pogo; otros, quietito. Los ciento cinco temas, los discos o las tapas, en las filas que vos nombres.',
    variante: 'bang',
    // *¡Bang! ¡Bang!… Estás liquidado* entero: un juego de poner discos en fila lleva un disco.
    arte: '/tapas/bang-bang-estas-liquidado.jpg',
    href: '/juegos/ponelos-en-fila/',
    accion: 'ARMÁ',
  },
  {
    titulo: 'Preguntas ricoteras',
    // `T-535`: decía "Ocho preguntas y ninguna piadosa […] en dos minutos". Desde `BR-19` la
    // partida no son ocho: es una tirada de 40 (`D-112`), hasta que se apagan las tres vidas. La promesa
    // dice lo que hay, que es además lo que dice la portada del juego (`quiz/copy.ts`, A2').
    baja: 'Tres vidas y ninguna pregunta piadosa. Historia, discos, letras y mitología: arranca fácil y dura lo que aguantes.',
    variante: 'marca',
    // *Oktubre* entero: es el disco que viste la portada y la sección de marca (`D-19`), y el
    // del mes en que se cambió (`D-49`).
    arte: '/tapas/oktubre.jpg',
    href: '/quiz/',
    accion: 'JUGÁ',
  },
  {
    titulo: 'Adiviná la tapa',
    // La bajada decia "de a pedacitos" cuando la pantalla era una promesa. El juego
    // muestra la tapa entera, asi que ahora dice lo que hace.
    baja: 'Rocambole dibujó; vos ponés el disco. La tapa entera en pantalla y cuatro discos para elegir.',
    variante: 'discos',
    // El bondi interplanetario de *Último bondi a Finisterre*, que es el disco que viste la
    // sección discos (`D-19`): un juego de tapas lleva un pedazo de tapa, no un casete.
    arte: '/arte/bondi-interplanetario.png',
    href: '/juegos/adivinar-la-tapa/',
    accion: 'JUGÁ',
  },
  {
    // `US-10` (`D-48`, `CNT-25`, `UX-34`). Viste *Un baión para el ojo idiota*.
    titulo: 'Más o menos',
    baja:
      'Elegís más o menos, sin red. Preguntas de número sobre la banda: cuántos años, ' +
      'cuántos temas, cuánto dura. Hasta que le erres una.',
    variante: 'baion',
    // El antifaz del muñeco de *Un baión*, el disco que viste este juego (`UX-34`).
    arte: '/tapas/detalle/un-baion-para-el-ojo-idiota-zoom.jpg',
    href: '/juegos/mas-o-menos/',
    accion: 'JUGÁ',
  },
  {
    // `D-72`, el del 2026-10-15: "Armá tu recital". Entra al final del lado A, el A10, como
    // entraron los juegos nuevos hasta que el usuario los movió (`D-68`, `D-70`).
    titulo: 'Armá tu recital',
    // La primera oración canta y no pasa de ocho; la segunda dice lo que hay.
    // Enmienda de `D-72` (2026-10-15): es una expresión de deseo, en un estadio, un teatro, un
    // descampado o donde digas.
    baja: 'Esta noche la lista la escribís vos. El recital que te gustaría: dónde, los temas en orden y los bises, y suena un pedazo de cada uno.',
    // Viste *Oktubre*, como la portada (`D-19`): la tapa es la gente, y un recital es la gente.
    variante: 'marca',
    // La multitud con las banderas, de cerca. *Oktubre* entero ya es el casete de "Preguntas
    // ricoteras", y `D-49` no deja repetir pieza: este es el detalle, otro pedazo.
    arte: '/tapas/detalle/oktubre-zoom.jpg',
    href: '/juegos/arma-tu-recital/',
    accion: 'ARMÁ',
  },
  {
    // `D-120`: el primero para jugar en ronda con un solo teléfono. La copia vive en
    // `impostor/copy.ts`. Entra al final, como entran los nuevos.
    titulo: CASETE_IMPOSTOR.titulo,
    baja: CASETE_IMPOSTOR.baja,
    // El muñeco del antifaz, de la tapa de *Un baión para el ojo idiota*: alguien con la cara
    // tapada. Es la figura entera; el detalle ampliado ya es de "Más o menos" (`D-49`).
    variante: 'baion',
    arte: '/arte/muneco-antifaz.png',
    href: '/juegos/el-impostor/',
    accion: 'JUGÁ',
  },
] as const;

/**
 * El casete del cancionero. Va en el lado B con la Redondopedia y el bestiario: no es una partida, es
 * lectura — se entra, se busca un tema y se sale, sin nada que cerrar.
 *
 * Viste La mosca y la sopa por la mezcla `D-19`, que le da ese disco a `letras`.
 */
export const CASETE_CANCIONERO: Casete = {
  titulo: 'Letras y acordes',
  baja: 'Los diez discos, con los dedos puestos. Acordes arriba de cada verso, transporte, y armás tu cancionero.',
  variante: 'letras',
  // *La mosca y la sopa* entero: el escenario con las luces prendidas, que es lo más cerca
  // que tiene una tapa de un tema sonando. La mosca suelta ya vuela por el portal (`D-49`).
  arte: '/tapas/la-mosca-y-la-sopa.jpg',
  href: '/letras-y-acordes/',
  accion: 'TOCÁ',
} as const;

export const CASETE_REDONDOPEDIA: Casete = {
  titulo: 'La Redondopedia',
  baja: 'El hecho como hecho, la leyenda como leyenda. La historia entera, navegable, con la ficha de dónde salió cada dato.',
  variante: 'historia',
  // El "Patricio Rey" pintado a mano de *Gulp!*, el primer disco: la historia arranca ahí, y
  // `historia` viste Gulp! (`D-19`). Era el perro dibujado, que no es de ninguna tapa.
  arte: '/tapas/detalle/gulp-zoom.jpg',
  href: '/redondopedia/',
  accion: 'LEÉ',
} as const;

/**
 * El casete del bestiario redondo (`D-73`). Lo pidió el usuario el 2026-10-17, textual:
 * *"Sumá el bestiario a la home, en el lado B, con la voz y el diseño del resto de los
 * casetes"*. Hasta ese día se llegaba solo desde la portada de la Redondopedia. Va en el lado B,
 * como el cancionero y la Redondopedia, porque no es una partida: se recorre y se lee, sin nada
 * que cerrar. Es el B3, después de la Redondopedia, que es de donde sale.
 *
 * Viste *Lobo suelto*, como su página (`mitologia`, `D-19`). La pieza es el cordero de *Cordero
 * atado*, recortado: del lado A el lobo de "Adiviná el tema" anda suelto, y acá está el cordero,
 * que es el primer recinto del bestiario. `D-49` no deja repetir pieza, y esta no la usaba nadie.
 */
export const CASETE_BESTIARIO: Casete = {
  titulo: 'Bestiario redondo',
  // La primera oración canta y no pasa de ocho; la segunda dice lo que hay.
  baja: 'El lobo afuera, el cordero atado al palo. Los bichos y la gente de las letras, cada uno en su recinto: tocás uno y te dice su verso.',
  variante: 'mitologia',
  arte: '/arte/cordero-rulo.png',
  // Se entra caminando, por el monte (`D-76`).
  href: ENTRADA_BESTIARIO,
  accion: 'RECORRÉ',
} as const;

/**
 * El lado B entero, en el orden de las pistas (B1, B2, B3). Lo leen el portal, la carátula de
 * cada juego y los tests, así el lado B no se escribe en tres lugares.
 */
export const LADO_B: readonly Casete[] = [CASETE_CANCIONERO, CASETE_REDONDOPEDIA, CASETE_BESTIARIO];

/**
 * El almanaque del portal (`D-84`): un mes, un afiche.
 *
 * Nació como el afiche de octubre (`D-49`), pedido el 2026-10-01 (*"entramos en OKTUBRE, el
 * mes del disco, hagamos que la página refleje esto"*). El 2026-10-29 el usuario pidió pensar
 * qué sigue cuando se apaga, y lo que sigue es esta tabla: cada mes que está acá es un afiche
 * entero; los que no están no muestran nada, y los meses de duelo no van a estar nunca. Lo
 * prende la fecha del teléfono de quien mira, no el día del build (`index.astro`).
 *
 * **Lo que cuenta sale de las fichas** (`almanaque.ts`): los tacos del almanaque y el
 * cumpleaños del mes se leen de la Redondopedia en el build, solo rotulados `hecho` —salvo la
 * leyenda que un mes declara, y esa va con su rótulo a la vista—. La cuenta de octubre no está
 * escrita acá: si una fecha se corrige, el afiche se corrige solo.
 *
 * Las dos líneas de `voz-ricotera.md` §5 en cada afiche: nombra el sello con la estampa del
 * cumpleaños (registro 3) y canta una línea con un objeto adentro (registro 1). La línea que
 * contaba en registro 2 salió con `D-93`: repetía lo que dicen los tacos. Tapada la que canta, el afiche sigue diciendo qué
 * es y qué botón tocar. `contenido` leyó las de noviembre y diciembre el 2026-10-29.
 */
export interface AficheDelMes {
  /** El mes, con el nombre de `almanaque.ts`: es también el modificador de clase en `sitio.css`. */
  readonly mes: Mes;
  /** El sello grande. Octubre va en el calco de su tapa; los demás, en la letra de la banda. */
  readonly sello: string;
  /** La ficha y el rótulo que hacen de cumpleaños. Si la ficha cambia de rótulo, no hay afiche. */
  readonly cumple: { readonly slug: string; readonly rotulo: RotuloDeTaco };
  /** La que canta (registro 1). */
  readonly canta: string;
  /** El nombre de la lista de tacos, para quien no ve la grilla. */
  readonly calendario: string;
  /** El botón: imperativo, y adónde lleva. */
  readonly boton: { readonly texto: string; readonly href: string };
  /** Cómo se escribe una ficha en un taco de cien píxeles, cuando el título no entra. */
  readonly nombres?: Readonly<Record<string, string>>;
  /** Las fichas cuyas fechas rotuladas `leyenda` entran al almanaque, con el ◆ a la vista. */
  readonly leyendas?: readonly string[];
  /** Las fichas que el mes deja afuera aunque sean `hecho` (`D-85`). */
  readonly fuera?: readonly string[];
  /**
   * El modo del mes (`D-85`): además del afiche, el mes viste la portada entera. Hoy lo tiene
   * noviembre, que es *Último bondi*: el ojo de buey en el afiche y el casco de la nave detrás de
   * todo. `fin` es la chapa que espera al final de la hoja, antes del pie.
   */
  readonly modo?: { readonly fin: string };
}

/** La estampa del cumpleaños, la misma para todos los meses. Registro 3: dice qué pasa y se calla. */
export const ESTAMPA = {
  cumpleAntes: (dia: number, anios: number) => `EL ${dia} CUMPLE ${anios}`,
  cumpleHoy: (_dia: number, anios: number) => `HOY CUMPLE ${anios}`,
  cumplio: (dia: number, anios: number) => `CUMPLIÓ ${anios} EL ${dia}`,
} as const;

export const ALMANAQUE: readonly AficheDelMes[] = [
  {
    mes: 'octubre',
    /** O, K, T, U, B, R y E existen en el calco. */
    sello: 'OKTUBRE',
    cumple: { slug: 'oktubre', rotulo: 'hecho' },
    /** Un objeto de la casa, un gesto, y nada que explicar. */
    canta: 'Sacá el disco del sobre, soplale el polvo.',
    calendario: 'Los discos que salieron en octubre',
    /** El juego de adivinar el tema, con el disco ya elegido. */
    boton: { texto: 'ADIVINÁ TEMAS DE OKTUBRE', href: '/juegos/adivinar-el-tema/?disco=oktubre' },
    /** En un casillero de cien píxeles no entra "¡Bang! ¡Bang!… Estás liquidado". */
    nombres: { 'bang-bang-estas-liquidado': '¡Bang! ¡Bang!' },
  },
  {
    mes: 'noviembre',
    /**
     * *Último bondi a Finisterre*, el 18 de noviembre de 1998 (`D-85`; reemplaza al HURACÁN de
     * `D-84`). En la letra de la banda, que tiene la Ú desde `D-65`; el calco de *Oktubre*, no.
     */
    sello: 'ÚLTIMO BONDI',
    cumple: { slug: 'ultimo-bondi-a-finisterre', rotulo: 'hecho' },
    /** Un objeto del colectivo, un gesto, y nada que explicar: la portada es el viaje. */
    canta: 'Agarrate del pasamanos, que arranca.',
    /** Los tacos del mes son las paradas del bondi. */
    calendario: 'Las paradas de noviembre',
    /** El juego de adivinar el tema, con el disco ya elegido, como el de octubre. */
    boton: { texto: 'ADIVINÁ TEMAS DEL BONDI', href: '/juegos/adivinar-el-tema/?disco=ultimo-bondi-a-finisterre' },
    /**
     * El Lozanazo del 77 y la separación del 2001 siguen subiendo: son el principio y el final,
     * y el almanaque es el mes como fue (`D-84` punto 5).
     */
    nombres: {
      'ultimo-bondi-a-finisterre': 'Último bondi',
      'la-formacion': 'El Lozanazo',
      'la-separacion': 'La separación',
    },
    /** Pedido del usuario, textual: *"Último bondi, sin Huracán"* (2026-11-02). */
    fuera: ['huracan-93-94'],
    /** El final de la hoja es el fin de la tierra: Finisterre. */
    modo: { fin: 'ÚLTIMA PARADA · FINISTERRE' },
  },
  {
    mes: 'diciembre',
    /** En letras, no en cifra: la letra de la banda no tiene números. */
    sello: 'CINCUENTA',
    /**
     * La fundación del 28 de diciembre de 1976, que la ficha tiene rotulada `leyenda` ("nunca
     * confirmada ni desmentida del todo"). Entra con el ◆ LEYENDA pegado a la estampa.
     */
    cumple: { slug: 'la-formacion', rotulo: 'leyenda' },
    /** Un objeto, un gesto, y la duda adentro. */
    canta: 'Soplá las velitas, por las dudas.',
    calendario: 'Las fechas de diciembre',
    boton: { texto: 'LEÉ CÓMO EMPEZÓ', href: '/redondopedia/la-formacion/' },
    nombres: { 'debut-en-obras': 'Obras', 'huracan-93-94': 'Huracán', 'la-formacion': 'La formación' },
    leyendas: ['la-formacion'],
  },
];

/**
 * La página puente para X (`/en-x/<juego>/`): la que se pega en un posteo para que X arme la
 * Player Card con el juego adentro. Quien la abre en un navegador no se queda acá: lo manda
 * derecho al juego. Todo registro 3, porque solo se ve medio segundo o sin JavaScript.
 */
export const EN_X = {
  /** El nombre del sitio en la pestaña de la puente. */
  sitio: 'Fichín Ricotero',
  /** Si la redirección no anda, el botón a mano. */
  seguir: 'Seguí al juego',
  /**
   * La salida de la franja que el juego lleva adentro de X. No dice "volvé": el que juega en
   * X nunca estuvo en el sitio, y el enlace abre una pestaña nueva.
   */
  alSitio: 'SEGUÍ EN EL FICHÍN',
  /** Cómo se nombra la marca de la franja para el lector de pantalla. */
  marca: 'Fichín Ricotero, en una pestaña nueva',
} as const;

/**
 * La carátula de cada juego (`D-54`, `UX-35`). Todo registro 3: dice qué hay y se calla.
 *
 * El nombre del juego y la lista de temas no se escriben acá: salen de `JUEGOS`, igual que
 * en el portal. Lo único propio de la carátula es cómo se nombra a sí misma para el lector de
 * pantalla, y el renglón de la pista — que en la tapita de un casete grabado en casa se
 * escribe así, con el lado primero.
 */
export const CARATULA = {
  rotulo: (titulo: string) => `Carátula de ${titulo}`,
  pista: (lado: string, numero: number) => `Lado ${lado} · pista ${numero}`,
  /* "Los otros casetes" decía algo falso: la lista trae también el de la página, marcado
     (`UX-35` §6.5). */
  lista: 'Los casetes',
} as const;

/**
 * La puerta del que sacó poco (`T-535`, `lib/puerta.ts`).
 *
 * Un resultado bajo no puede ser un callejón: al lado de la línea que canta va un enlace a
 * algo concreto. Registro 1: imperativo voseado, ocho palabras como techo, sin punto final
 * porque es un enlace. El primero lleva al artículo del disco de lo que se falló; el segundo,
 * al juego que se juega mirando, cuando lo que se falló no tiene disco.
 */
export const PUERTAS = {
  alDisco: 'Entrá al disco que se te escapó',
  aLasTapas: 'Probá con las tapas',
} as const;

export const REDONDOPEDIA = {
  titulo: 'LA REDONDOPEDIA',
  bajada:
    'La enciclopedia ricotera. Se entra y se sale cuando quieras: acá no hay partida ' +
    'que cerrar ni resultado que compartir.',
  /**
   * La clave de los rótulos (`D-14`, `BR-08`), en la portada. Registro 3: dice qué hay en
   * cada casilla y se calla. Hasta `D-75` era un párrafo de cinco renglones adentro de una
   * caja punteada; ahora es una tabla de tres, porque es lo que el que llega busca de un
   * vistazo antes de creerle a nada. Y dejó de decir "entre fans" (`voz-ricotera.md` §3.8).
   */
  clave: {
    entrada: 'Cada párrafo dice qué es, en el renglón donde aparece.',
    palabraHecho: 'hecho',
    hecho: 'lo verificado, con su ficha al lado',
    palabraLeyenda: 'leyenda',
    leyenda: 'lo que se cuenta de boca en boca: así se transmitió esta historia, y vale igual',
    palabraTestimonio: 'testimonio',
    testimonio: 'lo que contó alguien con nombre y apellido',
  },
  /** El nombre accesible de la fila que salta a cada parte del índice. */
  partes: 'Las partes del archivo',
  secciones: {
    hito: 'La historia',
    persona: 'La banda y los suyos',
    disco: 'Los discos',
    tema: 'Los temas',
    concepto: 'La cultura ricotera',
    leyenda: 'Las leyendas',
  } as const,
  veaTambien: 'Seguí por acá',
  /**
   * Los hilos del pie de cada artículo (`D-75`). "Pará la oreja" trae el arranque de una
   * leyenda que vive en otro artículo, con su rótulo; "También anda por" son los artículos
   * que nombran a este. Registro 1 los dos: imperativo con el cuerpo adentro, y un andar.
   */
  oreja: 'Pará la oreja',
  seguiEn: 'Seguí en',
  tambienAnda: 'También anda por',
  /**
   * Lo que hay adentro de un artículo, al pie del título y en cada tarjeta. Registro 3: el
   * rótulo dice qué hay y se calla. Son funciones por el plural, no por adorno.
   */
  marcas: {
    hechos: (n: number): string => (n === 1 ? '1 hecho' : `${n} hechos`),
    leyendas: (n: number): string => (n === 1 ? '1 leyenda' : `${n} leyendas`),
    testimonios: (n: number): string => (n === 1 ? '1 testimonio' : `${n} testimonios`),
    minutos: (n: number): string => `se lee en ${n} min`,
    /** Quién da testimonio adentro: "lo contó Rocambole", "lo contaron el Indio y Rosso". */
    voces: (nombres: readonly string[]): string =>
      nombres.length === 1
        ? `lo contó ${nombres[0]}`
        : `lo contaron ${nombres.slice(0, -1).join(', ')} y ${nombres[nombres.length - 1]}`,
  },
  volverPortada: 'A LA REDONDOPEDIA',
} as const;

/**
 * El pie de la tapa entera en la ficha de cada disco de la Redondopedia (`CNT-24`).
 *
 * Registro 3: dice de quién es la imagen y se calla. Hasta el ciclo 16 la página escribía
 * "Tapa: Rocambole (Ricardo Cohen)" fijo en los diez, y en tres era falso o más angosto que la
 * ficha: *Lobo suelto* y *Cordero atado* se firman conjuntos (`RES-40`, el mismo crédito que
 * `TP-007`/`TP-008` de `tapa.json`), y la imagen de *La mosca y la sopa* no se le acredita a
 * Rocambole mientras `RES-44` siga abierta (`scripts/generar-tapas.mjs`, sobre `FICHAS`).
 */
export const PIE_DE_TAPA: Readonly<Record<Disco, string>> = {
  gulp: 'Tapa: Rocambole (Ricardo Cohen), en baja resolución.',
  oktubre: 'Tapa: Rocambole (Ricardo Cohen), en baja resolución.',
  'un-baion-para-el-ojo-idiota': 'Tapa: Rocambole (Ricardo Cohen), en baja resolución.',
  'bang-bang-estas-liquidado': 'Tapa: Rocambole (Ricardo Cohen), en baja resolución.',
  'la-mosca-y-la-sopa': 'Tapa: autoría sin confirmar, en baja resolución.',
  'lobo-suelto': 'Tapa: Rocambole, Semilla y Meroyuela, en baja resolución.',
  'cordero-atado': 'Tapa: Rocambole, Semilla y Meroyuela, en baja resolución.',
  luzbelito: 'Tapa: Rocambole (Ricardo Cohen), en baja resolución.',
  'ultimo-bondi-a-finisterre': 'Tapa: Rocambole (Ricardo Cohen), en baja resolución.',
  'momo-sampler': 'Tapa: Rocambole (Ricardo Cohen), en baja resolución.',
};

/**
 * El título y la bajada que lee un buscador, por ruta (`D-125`). No se ven en la pantalla: salen en
 * la pestaña y en el resultado de Google. Nombran a la banda y dicen qué hay con las palabras con
 * que la gente lo busca; la tarjeta al compartir sigue con el nombre del juego.
 */
export const BUSCADORES = {
  '/': {
    titulo: 'Juegos, letras y acordes de los Redondos — Fichín Ricotero',
    descripcion:
      'Juegos de Patricio Rey y sus Redonditos de Ricota, las letras de los diez discos con sus acordes y la historia de la banda. Gratis y sin cuenta.',
  },
  '/quiz/': {
    titulo: 'Trivia de los Redondos: preguntas ricoteras — Fichín Ricotero',
    descripcion:
      'Preguntas y respuestas sobre Patricio Rey y sus Redonditos de Ricota: historia, discos, letras y mitología. De fácil a difícil, con tres vidas.',
  },
  '/juegos/adivinar-el-tema/': {
    titulo: 'Adiviná el tema: qué canción de los Redondos suena — Fichín Ricotero',
    descripcion:
      'Suena una décima de segundo de una canción de los Redonditos de Ricota y decís cuál es. Si no la sacás, te damos más. Se juega gratis en el celular.',
  },
  '/juegos/adivinar-el-tema/variantes/': {
    titulo: 'Adiviná el tema de los Redondos: otros modos — Fichín Ricotero',
    descripcion:
      'Cinco maneras de adivinar canciones de los Redondos: al revés, dos a la vez, picado, pista por pista y en ronda.',
  },
  '/juegos/adivinar-por-la-letra/': {
    titulo: 'Adiviná la canción de los Redondos por la letra — Fichín Ricotero',
    descripcion:
      'Te mostramos un verso de los Redonditos de Ricota y decís de qué canción es. Si no sale, van dos versos, después cuatro, después ocho.',
  },
  '/juegos/completar-la-letra/': {
    titulo: 'Completá la letra de los Redondos — Fichín Ricotero',
    descripcion:
      'Falta una palabra en un verso de los Redonditos de Ricota y hay cuatro para elegir. Un juego con las letras de sus canciones.',
  },
  '/juegos/adivinar-la-tapa/': {
    titulo: 'Adiviná la tapa: los discos de los Redondos — Fichín Ricotero',
    descripcion:
      'Las tapas de los discos de los Redonditos de Ricota, dibujadas por Rocambole, y cuatro discos para elegir. ¿De cuál es?',
  },
  '/juegos/mas-o-menos/': {
    titulo: 'Más o menos: los números de los Redondos — Fichín Ricotero',
    descripcion:
      'Años, temas, discos y recitales de Patricio Rey y sus Redonditos de Ricota: te damos un número y decís si es más o menos.',
  },
  '/juegos/ponelos-en-fila/': {
    titulo: 'Ordená los temas y discos de los Redondos — Fichín Ricotero',
    descripcion:
      'Ponelos en fila: agarrás los temas, los discos o las tapas de los Redonditos de Ricota y armás tu propio orden, del pogo al quietito.',
  },
  '/juegos/arma-tu-recital/': {
    titulo: 'Armá tu recital de los Redondos — Fichín Ricotero',
    descripcion:
      'Escribí la lista de temas del recital de los Redonditos de Ricota que te gustaría: dónde, en qué orden y con qué bises.',
  },
  '/juegos/dos-ejes/': {
    titulo: 'Test: ¿qué tipo de ricotero sos? — Fichín Ricotero',
    descripcion:
      'Una noche de recital de los Redondos, de la previa a la vuelta, y al final te decimos qué tipo de ricotero sos. Sin puntaje y sin saber nada de la banda.',
  },
  '/juegos/el-impostor/': {
    titulo: 'El impostor de los Redondos, para jugar en ronda — Fichín Ricotero',
    descripcion:
      'El impostor con temas, discos y personajes de los Redonditos de Ricota. Un solo celular, de tres a ocho jugadores.',
  },
  '/juegos/skayboy-y-poligirl/': {
    titulo: 'Skayboy y Poligirl: plataformas ricoteras de a dos — Fichín Ricotero',
    descripcion:
      'Un juego de plataformas ricotero para jugar de a dos en el mismo celular, o solo: cielo para uno, infierno para el otro.',
  },
  '/juegos/ultimo-bondi/': {
    titulo: 'Último bondi a Finisterre, el juego de los Redondos — Fichín Ricotero',
    descripcion:
      'Un juego de plataformas sobre el disco de los Redonditos de Ricota: nueve cuadras de noche, tres vidas y el último bondi.',
  },
  '/juegos/toxi-taxi/': {
    titulo: 'Toxi Taxi, el juego de los Redondos — Fichín Ricotero',
    descripcion:
      'De taxi por la ciudad de los Redonditos de Ricota: elegí pasaje, cobrá y no frenes, que tu sombra viene pegada.',
  },
  '/juegos/alien-duce-invaders/': {
    titulo: 'Alien Duce invaders, el juego de los Redondos — Fichín Ricotero',
    descripcion:
      'Marcianitos con las canciones de Patricio Rey y sus Redonditos de Ricota. Un fichín de los de antes, gratis en el celular.',
  },
  '/juegos/un-pacman-en-el-savoy/': {
    titulo: 'Un pacman en el Savoy, el juego de los Redondos — Fichín Ricotero',
    descripcion:
      'El pacman de los Redonditos de Ricota, en el Savoy. Un fichín de los de antes para jugar gratis en el celular.',
  },
  '/letras-y-acordes/': {
    titulo: 'Letras y acordes de los Redondos, disco por disco — Fichín Ricotero',
    descripcion:
      'Las canciones de Patricio Rey y sus Redonditos de Ricota en orden, de Gulp! a Momo Sampler: letras con los acordes arriba de cada verso.',
  },
  '/letras-y-acordes/armar-cancionero/': {
    titulo: 'Armá tu cancionero de los Redondos — Fichín Ricotero',
    descripcion:
      'Elegí las canciones de los Redonditos de Ricota y llevate un cancionero propio, con índice, letras y acordes para la guitarra.',
  },
  '/letras-y-acordes/faciles-para-guitarra/': {
    titulo: 'Canciones fáciles de los Redondos para guitarra — Fichín Ricotero',
    descripcion:
      'Temas de Patricio Rey y sus Redonditos de Ricota para arrancar con la guitarra: los que no llevan cejilla y los que llevan una sola, con letra y acordes.',
  },
  '/redondopedia/': {
    titulo: 'La Redondopedia: la historia de los Redondos — Fichín Ricotero',
    descripcion:
      'La enciclopedia de Patricio Rey y sus Redonditos de Ricota: discos, canciones, personas, recitales y leyendas, cada cosa con su rótulo.',
  },
  '/redondopedia/en-vivo/': {
    titulo: 'Los recitales de los Redondos: fechas y listas de temas — Fichín Ricotero',
    descripcion:
      'Los recitales de Patricio Rey y sus Redonditos de Ricota: dónde tocaron, cuándo y qué temas sonaron, según lo que anotó la gente.',
  },
  '/redondopedia/bestiario/': {
    titulo: 'El bestiario de los Redondos: los personajes de sus letras — Fichín Ricotero',
    descripcion:
      'Los bichos y la gente de las canciones de los Redonditos de Ricota, cada uno en su recinto y con el verso donde aparece.',
  },
} as const satisfies Record<string, { titulo: string; descripcion: string }>;

/** Los temas para arrancar con la guitarra (`D-126`). */
export const FACILES = {
  titulo: 'Fáciles para la guitarra',
  puerta: 'Mirá los más fáciles',
  bajada: 'Contados por la cifra que tenemos: cuántos acordes te piden acostar el dedo.',
  sinCejilla: 'Sin cejilla',
  unaCejilla: 'Con una sola cejilla',
} as const;

/** Los enlaces de abajo de la letra de un tema. */
export const VECINOS_DE_TEMA = {
  rotulo: 'Seguí con el disco',
  anterior: 'Antes',
  siguiente: 'Después',
  disco: (titulo: string) => `La historia de ${titulo}`,
  tema: 'La historia del tema',
  masDelDisco: (titulo: string) => `Todas las letras de ${titulo}`,
  otrosDiscos: 'Seguí con otro disco',
  letrasDelDisco: 'Leé las letras del disco, con los acordes →',
} as const;

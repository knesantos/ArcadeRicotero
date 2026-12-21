/**
 * El texto de "adiviná el tema" (`US-02`).
 *
 * Mismo criterio que `tapa/copy.ts` y `quiz/copy.ts`: lo visible vive en un módulo y no
 * desparramado en la pantalla. La voz es la de `CNT-02` y `D-17` — voseo en cada botón,
 * jerga en el tono y nunca en la barrera, sin una sola palabra en inglés.
 *
 * **Deuda declarada, igual que en `tapa/copy.ts`:** estas cadenas las puso el hilo
 * principal. Cuando `contenido` escriba la `CNT-XX` de este juego, este archivo se
 * transcribe de ahí y deja de ser criterio propio.
 *
 * Dos palabras que el juego de referencia usa y acá **no** se usan, por `D-17`:
 * "skip" es **pasar**, y el desplegable de sugerencias no es un "dropdown" ni un
 * "autocomplete": es **la lista**.
 */

export const PANTALLA_0 = {
  titulo: 'Adiviná el tema',
  subtitulo:
    'Con una décima te tiene que alcanzar. Si no, te damos más: medio segundo, dos, ' +
    'cuatro, ocho y el resto. Cuanto antes la pegues, más vale.',
  /**
   * La tabla de lo que vale cada escalón, impresa en la portada.
   *
   * La bajada larga contaba la escalera en prosa —"medio segundo, dos, cuatro, ocho,
   * diez"— y el que llega de un enlace tenía que leer cuatro renglones para entender la
   * mecánica. La tabla lo dice de un vistazo, como la chapa de puntajes de un fichín: arriba
   * el audio, abajo lo que vale. Registro 3: nombra y se calla.
   */
  premios: {
    titulo: 'Cuánto vale cada paso',
    audio: 'Audio',
    vale: 'Vale',
  },
  /**
   * Lo que lee el que llega por el enlace de un amigo, en lugar de la bajada (`ADR-02`,
   * forma `marcador`). Mismo molde que el de "Sacalo por la letra": el puntaje es **lo que
   * dice** el otro, no un hecho — cualquiera edita la URL.
   */
  desafio: (puntos: number, maximo: number, nombre?: string) =>
    nombre
      ? `${nombre} dice que sacó ${puntos} de ${maximo} puntos. ¿Te da el oído?`
      : `Te desafiaron con ${puntos} de ${maximo} puntos. ¿Te da el oído?`,
  elegiPozo: '¿Con qué jugás?',
  todos: 'Todos los discos',
  /**
   * El disparador que abre los diez discos (`UX-24` §2, `T-221`).
   *
   * Voseo, tres palabras, y dice exactamente lo que hay adentro. Va plegado porque once
   * botones de 63 px eran 693 px —más de media pantalla— y dejaban el botón de empezar
   * abajo del pliegue. No se le niega nada a nadie: están a un toque.
   */
  elegiDisco: 'Elegí un disco',
  boton: 'Empezá',
  /** Cuántos temas hay para sortear en lo que el jugador eligió. */
  hay: (n: number) => (n === 1 ? '1 tema' : `${n} temas`),
  sinAudio: 'Sin audio todavía',
  /** El estado honesto cuando no hay ni un fragmento en disco. */
  faltaAudio:
    'Todavía no hay audio cargado, así que no hay con qué jugar. Los fragmentos se ' +
    'generan desde los discos que el usuario tiene en la máquina; el juego se prende ' +
    'solo en cuanto aparezca el primero.',
  faltaAudioComo: 'Se generan con: npm run generar-fragmentos -- <carpeta con los mp3>',
} as const;

export const PARTIDA = {
  progreso: (n: number, total: number) => `Tema ${n} de ${total}`,
  escuchar: 'Escuchá',
  parar: 'Pará',
  /** Lo que anuncia el lector de pantalla cuando cambia el paso. */
  pasoActual: (deAudio: string) => `Tenés ${deAudio}`,
  buscar: 'Escribí el tema',
  /** El rótulo del botón de la cruz. Solo lo lee quien no ve la pantalla — y va en voseo
   *  igual: `D-17` no distingue entre texto a la vista y texto para el lector. */
  borrar: 'Borrá lo escrito',
  buscarAyuda:
    'Empezá a escribir y elegí de la lista. Sin tildes anda igual, y con el título por ' +
    'la mitad también.',
  sinResultados: 'Ningún tema de los Redondos se llama así.',
  arriesgar: 'Arriesgá',
  pasar: 'Pasá',
  /**
   * El botón de pedir más audio dice lo que hace y cuánto da (`extraAlPasar`). Pedir no es
   * rendirse: es pedir más cinta, y el que llega sin idea tiene que saber que ese botón le
   * da algo antes de apretarlo.
   *
   * Decía "Pasá (+0,4 s)", calcado del "Skip (+1s)" del juego de referencia, y la gente que
   * lo probó (`T-533`) lo leyó como **saltear el tema**: nadie quiere apretar un botón que
   * parece tirar la pregunta. "Dame" dice quién le da qué a quién, en voseo y en cuatro
   * palabras.
   */
  pasarSuma: (extra: string) => `Dame ${extra} más`,
  /**
   * Del penúltimo paso al último no se promete una cantidad (`T-533`): lo que falta del
   * fragmento depende de dónde arranca cada tema. El botón pide lo que hay.
   */
  pasarResto: 'Dame el resto',
  /** En el último intento no queda audio que comprar: pasar cierra el tema y lo muestra. */
  rendirse: 'Mirá cuál era',
  /** Lo que vale acertar en el paso en curso. Va al lado del audio que tenés. */
  vale: (puntos: number) => `Vale ${puntos}`,
  /**
   * El rótulo de una sugerencia que ya arriesgaste en este tema. No se puede volver a
   * elegir: gastar un intento en algo que ya sabés que no es no le sirve a nadie.
   */
  yaProbado: 'Ya lo probaste',
  /** El renglón de un intento gastado en pedir audio. Va con el botón: "Dame… más". */
  pasado: 'Pediste más',
  /** El renglón de un intento fallado. El título es el que eligió el jugador. */
  fallado: (titulo: string) => titulo,
  ultimoIntento: 'Último intento',
  /**
   * El interruptor de los ruidos de interfaz (las teclas, el golpe, el sello). El botón dice
   * lo que va a hacer el toque. No apaga la música.
   */
  ruidosApagar: 'Apagá los ruidos',
  ruidosPrender: 'Prendé los ruidos',
  /**
   * La racha: dos o más temas sacados uno atrás del otro. Va de sello en la cabecera, al lado
   * de las casillas. Registro 1, corto: es lo que se dice en la tribuna cuando salen seguidas.
   */
  racha: (n: number) => `${n} al hilo`,
  /**
   * Lo que dice la cabecera con el tema ya revelado, en el lugar de los intentos que quedan:
   * cuánto sumaste en la vuelta hasta acá. Registro 3. Al acertar, el número sube hasta ahí.
   */
  llevas: (n: number) => (n === 1 ? 'Llevás 1 punto' : `Llevás ${n} puntos`),
  intentosRestantes: (n: number) => (n === 1 ? 'Te queda 1 intento' : `Te quedan ${n} intentos`),
  sinSonido:
    'Ojo: si no escuchás nada, fijate el volumen o poné auriculares. El juego es de oído ' +
    'y sin sonido no se puede jugar.',
} as const;

/**
 * Qué mirar cuando no se escucha nada. Registro 3: dice qué hay y se calla.
 *
 * **Por qué existe una pantalla entera para esto.** Un jugador no pudo escuchar ni un
 * tema, y después de arreglar dos defectos reales del motor resultó ser **la llave
 * lateral de silencio del iPhone**: apaga el audio del navegador aunque el volumen esté
 * alto, y no avisa. El juego entero es de oído — sin sonido no hay juego, y quien se
 * topa con esto no tiene forma de saber por qué.
 *
 * **Y no se puede detectar.** Ninguna API de la web dice si esa llave está puesta, así
 * que el aviso no puede aparecer solo cuando corresponde. Lo único honesto es decírselo
 * a quien tiene un iPhone —que es donde la trampa existe— y dejarle a todos una puerta
 * para cuando igual no se escuche.
 *
 * **Desde `D-66` la llave casi nunca manda**: el juego le pide al iPhone la sesión de la
 * música y la llave deja de apagarlo. `llaveIphone` queda para los que no tienen con qué
 * pedirla (tope iOS 15, o 16.3 y menos); en los demás diría algo que ya no es cierto.
 */
export const SIN_SONIDO = {
  /** El enlace que abre esto. Chico y siempre a mano, para cualquier aparato. */
  disparador: '¿No se escucha?',
  titulo: 'Si no se escucha',
  /** Solo en un iPhone o iPad donde la llave todavía manda (`D-66`). */
  llaveIphone:
    'En iPhone, la llave lateral de silencio apaga el sonido del navegador. Aunque el ' +
    'volumen esté alto, y sin avisar. Es lo primero que hay que mirar.',
  volumen:
    'El volumen de los videos es una perilla distinta de la del timbre. Las teclas del ' +
    'costado solo lo mueven mientras algo está sonando.',
  /** Cuando la página corre adentro de otra aplicación en vez del navegador. */
  incrustado: (donde: string) =>
    `Abriste esto adentro de ${donde}, no en el navegador del teléfono. Esas ventanas ` +
    `recortan el sonido: abrilo aparte y probá de nuevo.`,
  auriculares:
    'Con auriculares se escucha mejor: el primer paso dura una décima de segundo y por ' +
    'el parlante del teléfono puede pasar de largo.',
  verDiagnostico: 'Revisá el audio de este aparato',
  cerrar: 'Cerrá',
} as const;

export const REVELACION = {
  acerto: '¡La sacaste!',
  /** El acierto con la primera décima: la hazaña del juego. Es el otro grito del sitio. */
  hazana: '¡Con una décima!',
  /**
   * `CNT-14` §2.1: la tapa que no sacaste se imprime en una sola tinta, y la línea lo
   * dice sin explicar el truco. Antes: "Se te escapó."
   */
  fallo: 'Se te escapó, en una tinta sola.',
  /**
   * El control que da vuelta la estampa (`CNT-14` §2.3). Nombres accesibles, y viven acá
   * y no en la isla porque `voz.test.ts` agarra todo `aria-label` escrito a mano.
   */
  girar: 'Dala vuelta',
  volverATapa: 'Volvé a la tapa',
  /** El sello de la trasera: la pista que sacaste (`CNT-14` §2.4). Misma palabra que `ficha`. */
  pista: (n: number) => `PISTA ${n}`,
  /**
   * La palabra pegada al casete mientras la cinta corre (`CNT-14` §2.5, `UX-22` §6). Esta
   * en los dos modos —con el carrete girando o quieto— y no esta el resto del tiempo: su
   * presencia es la senal. Registro 3, una palabra.
   */
  sonando: 'SONANDO',
  /** Lo que lee quien no ve la estampa. Nombra el disco: al revelar ya no es la respuesta. */
  altTapa: (disco: string) => `Tapa de ${disco}`,
  altTapaClave: (disco: string) => `Tapa de ${disco}, en una tinta`,
  altTrasera: (disco: string) => `Trasera de ${disco}`,
  eraEl: 'Era',
  /** Disco y año, para que el que no la sacó se lleve el dato. */
  ficha: (disco: string, anio: number, pista: number) => `${disco} (${anio}), pista ${pista}`,
  /**
   * La ficha sin el disco, para cuando la estampa ya lo nombra en su pie: año y pista.
   * Decirlo dos veces, una arriba de la otra, era ruido.
   */
  fichaCorta: (anio: number, pista: number) => `${anio} · pista ${pista}`,
  puntos: (n: number) => (n === 1 ? '1 punto' : `${n} puntos`),
  /**
   * El segundo sello del acierto: lo que sumaste, grande. Va aparte de `puntos` porque
   * este es un número que se estampa, no una frase que se lee — y el lector de pantalla
   * lo recibe entero por `puntos`, en el renglón de la ficha.
   */
  suma: (n: number) => `+${n}`,
  /**
   * Lo que costó el tema, en las dos monedas del juego: audio y reloj.
   *
   * El puntaje mide cuánto audio necesitaste; el reloj, cuánto tardaste en decidir. Son
   * dos cosas distintas y por eso van juntas y separadas por el punto medio, no sumadas
   * en un número solo.
   */
  costo: (deAudio: string) => `Con ${deAudio}`,
  /**
   * El rótulo del display del reloj, arriba de la ficha (2026-12-20). El tiempo salió del
   * renglón de `costo` y pasó a su display, al milisegundo; está también cuando el tema se
   * escapa, porque ese tiempo suma a la vuelta igual.
   */
  rotuloReloj: 'Reloj',
  escucharEntero: 'Escuchalo entero',
  /** El nombre de la cinta del tema entero, para quien no la ve: es un control de avance. */
  avanceEntero: 'Avance del tema',
  /** Por dónde va y cuánto dura, en minutos: `1:23 de 4:56`. Lo ve y lo oye todo el mundo. */
  tiempoEntero: (va: string, dura: string) => `${va} de ${dura}`,
  /** Cuando el archivo del tema no carga. Registro 3: dice qué pasó y se calla. */
  enteroNoCarga: 'No cargó',
  verLetra: 'Mirá la letra y los acordes',
  seguir: 'Seguí',
  ultimo: 'Mirá cómo te fue',
} as const;

export const RESULTADO = {
  titulo: 'Cómo te fue',
  /**
   * La línea que canta del afiche (`CNT-14` §2.6): el resultado se pega en la pared como
   * un afiche de recital. `detalle` sigue siendo la que nombra la lista de abajo.
   */
  afiche: 'Tu vuelta quedó pegada en la pared.',
  puntos: (puntaje: number, maximo: number) => `${puntaje} de ${maximo} puntos`,
  /**
   * El rótulo del número grande del resultado, que desde hoy es **el tiempo** y no el
   * puntaje.
   *
   * Lo pidió el usuario con estas palabras: *"más que el puntaje es importante y
   * divertido saber en cuánto tiempo y qué temas adivinó"*. El puntaje no desaparece —
   * sigue abajo, en su renglón—, pero deja de ser lo primero que se lee.
   */
  rotuloTiempo: 'Tardaste',
  /** El detalle tema por tema, para volver a mirar qué se falló. */
  detalle: 'Los temas de esta vuelta',
  /** Cuántos sacaste, dicho al lado del puntaje: el número que se cuenta en la previa. */
  sacaste: (n: number, total: number) => `${n} de ${total} temas`,
  /** El sello de la vuelta, al lado de la línea que canta: la misma cuenta, estampada. */
  selloVuelta: (n: number, total: number) => `${n} de ${total}`,
  denuevo: 'Otra vuelta',
  volver: 'Volvé al fichín',
  compartir: 'Compartí',
  /** Mientras el canvas dibuja. Dura un parpadeo, pero un botón mudo se toca dos veces. */
  armando: 'Armando la tarjeta',
  /** La salida para el que quiere la imagen y no el menú de compartir del sistema. */
  bajarTarjeta: 'Bajá la tarjeta',
  copiado: 'Copiado. Pegalo donde quieras.',
  /** Cuando no hubo ni menú de compartir ni portapapeles: queda a la vista, seleccionable. */
  aManoTitulo: 'Copiá esto y mandalo',
} as const;

/**
 * Lo que se lee **adentro de la imagen** que se comparte (`tarjeta.ts`).
 *
 * Es casi todo registro 3, y a propósito: la tarjeta la mira alguien que no jugó, sin el
 * sitio alrededor que le explique nada. Un rótulo con onda adentro de una imagen suelta
 * no se entiende — dice qué hay adentro y se calla. La única línea que canta es el tramo,
 * que ya está escrito en `TRAMOS` y se reusa tal cual.
 *
 * **La dirección del sitio no se escribe acá**: la pone la isla desde `location`, porque
 * el sitio puede vivir en más de un lado y una dirección escrita a mano envejece sola.
 *
 * **Y la firma del sitio tampoco**: desde que la tarjeta la comparten los dos juegos
 * (`D-30`), "FICHÍN RICOTERO" vive en el pincel, que es lo que no cambia entre juegos. Lo
 * que queda acá es solo lo que este juego dice distinto del otro.
 */
/**
 * Los diez mejores de este aparato, con las tres letras del fichín (`records.ts`, 2026-12-20).
 * El rótulo, la regla y los avisos son registro 3; la línea que canta es `entraste`.
 */
export const RECORDS = {
  /** El rótulo de arriba cuando la vuelta entra. */
  puesto: (n: number) => `PUESTO ${n} EN ESTE APARATO`,
  /** La línea que canta: la pared es la misma del afiche de la vuelta. */
  entraste: 'Dejá tus tres letras en la pared.',
  /** El botón que cierra el editor. Las letras ya quedaron guardadas al tocarlas. */
  anota: 'Anotá',
  /** Lo que queda en lugar del editor: el rótulo, y al lado las letras prendidas en cuadraditos. */
  anotadoRotulo: 'Anotado',
  /** Lo que oye el lector de pantalla cuando la vuelta entra. */
  anuncio: (n: number) => `Entraste en el puesto ${n} de los diez mejores.`,
  titulo: 'Los diez mejores de este aparato',
  /** La tabla de todos (`D-104`): la que comparte la gente. */
  tituloTodos: 'Los diez mejores de todos',
  puestoTodos: (n: number) => `PUESTO ${n} ENTRE TODOS`,
  anuncioTodos: (n: number) => `Entraste en el puesto ${n} de los diez mejores de todos.`,
  /** Registro 3: lo que dice mientras contesta el servidor, y si no contesta. */
  anotandoTodos: 'Anotando en la tabla de todos.',
  sinTodos: 'La tabla de todos no contesta. Tu vuelta quedó en este aparato.',
  afueraTodos: (n: number) => `Entre todos quedaste en el puesto ${n}.`,
  /** Cuando la tabla es de un disco y no de todos: una tabla por pozo. */
  pozo: (disco: string) => `Vueltas con ${disco}.`,
  /** La regla de la tabla, que es la del duelo del reto (`D-97` §3). */
  regla: 'Manda el puntaje. Si empatan, el reloj.',
  afuera: 'Esta vuelta no entró.',
  puntos: (n: number) => `${n} pts`,
  /** La fila propia no se marca solo con color. */
  vos: 'VOS',
  letra: (i: number, de: number) => `Letra ${i} de ${de}`,
  siguiente: (i: number) => `Letra ${i}: la que sigue`,
  anterior: (i: number) => `Letra ${i}: la anterior`,
} as const;

export const TARJETA = {
  juego: 'Adiviná el tema',
  rotuloTiempo: 'Tiempo total',
  /** El renglón de un tema que salió: disco, cuánto audio hizo falta y cuánto tardó. */
  pieAcierto: (disco: string, deAudio: string, tiempo: string) => `${disco} · ${deAudio} · ${tiempo}`,
  /**
   * El de un tema que no salió. Lleva "no salió" escrito además de la cruz: en una
   * imagen que se mira chiquita, un símbolo solo no alcanza — es `UX-01` aplicado a algo
   * que ni siquiera es una pantalla.
   */
  pieFallo: (disco: string, tiempo: string) => `${disco} · no salió · ${tiempo}`,
} as const;

/**
 * Los tramos del resultado, con la voz del proyecto. Espeja `quiz/copy.ts`.
 *
 * **Cuál sale lo decide `veredicto.ts`, no la isla** (`T-535`). «Te falta escuchar disco.» se
 * queda (`voz-ricotera.md` §4.4 la pone de ejemplo), pero sale solo cuando corresponde: sin
 * ningún tema sacado, o con pocos y todos a fuerza de audio. Y nunca sola: al lado va
 * una puerta (`PUERTAS`, en `sitio/copy.ts`).
 *
 * `oido` es de `T-535`: el que sacó pocos pero alguno con dos segundos o menos. Antes caía
 * en `bajo`, y decirle que le falta escuchar disco al que sacó uno con una décima era falso.
 */
export const TRAMOS = {
  bajo: 'Te falta escuchar disco.',
  oido: 'Sacaste pocos, pero de oído.',
  medio: 'Los conocés, tardaste un poco.',
  alto: 'Los tenés de memoria.',
} as const;

/**
 * El reto (`D-97`): los mismos temas, en el mismo orden, contra la marca de otro.
 *
 * Pedido del usuario (2026-12-17): *"te reto a adivinar las mismas que yo a ver quién es más
 * rápido [...] que haya como una largada"*. Los tres registros de `voz-ricotera.md` §5: canta
 * el que reta y el veredicto; nombra la marca; rotula la regla del desempate, seca.
 *
 * Las marcas del otro vienen de la URL y se dicen como **lo que dice que hizo**, igual que el
 * desafío de `ADR-02`: cualquiera la edita.
 */
export const RETO = {
  /** La línea que canta de la portada, en lugar del título de la bajada. */
  teReta: (nombre?: string) => (nombre ? `${nombre} te reta` : 'Te retaron'),
  /** La que nombra: qué hay que hacer y contra qué. */
  marca: (temas: number, tiempo: string, puntos: number) =>
    `Los mismos ${temas} temas, en el mismo orden. Dice que hizo ${tiempo} y ${puntos} puntos.`,
  /** El botón de la portada del reto. Arranca la cuenta, no la partida. */
  largar: 'Largá',
  /** La cuenta de la largada. La última no lleva signo: grita sola por el tamaño. */
  cuenta: ['3', '2', '1', 'Ya'] as readonly string[],
  /** Para el lector de pantalla, antes de la cuenta. */
  cuentaAnuncio: 'Largada en tres segundos.',
  /** La salida del reto en la portada: jugar una vuelta sorteada como siempre. */
  propia: 'Jugá una vuelta tuya',
  /** El link trae temas que el sitio ya no tiene: registro 3, y el juego abre igual. */
  roto: 'Ese reto trae temas que ya no están. Jugá una vuelta tuya.',
  /** El reloj a la vista durante el reto: vos, y la marca del otro. */
  relojVos: 'Vos',
  relojRival: (nombre?: string) => nombre ?? 'La marca',
  /** El veredicto: la línea que canta del duelo. */
  ganaste: (nombre?: string) => (nombre ? `Le ganaste a ${nombre}.` : 'Ganaste el reto.'),
  perdiste: (nombre?: string) => (nombre ? `Te ganó ${nombre}.` : 'Perdiste el reto.'),
  empate: 'Empate clavado.',
  /** Por qué ganó quien ganó. Registro 3. */
  porPuntos: 'Gana el que suma más puntos.',
  porReloj: 'Mismos puntos: decidió el reloj.',
  /** La regla entera, en el pie del duelo. */
  regla: 'Gana el que suma más puntos. Si empatan, el más rápido.',
  vos: 'Vos',
  rival: (nombre?: string) => nombre ?? 'El otro',
  /** Un renglón de un lado del duelo: tiempo y puntos. */
  lado: (tiempo: string, puntos: number) => `${tiempo} · ${puntos} puntos`,
  /** Un tema del duelo, de un lado: cuánto audio necesitó (o que no salió) y cuánto tardó. */
  temaLado: (deAudio: string | null, tiempo: string) => (deAudio ? `${deAudio} · ${tiempo}` : `no salió · ${tiempo}`),
  /** Quién se llevó el tema, al costado. Símbolo y palabra: nunca solo color. */
  seLoLlevo: { vos: 'tuyo', rival: 'suyo', empate: 'parejo' } as const,
  /** Los botones para mandar el reto. */
  retar: 'Retá a alguien',
  devolver: 'Devolvele el reto',
  /** El nombre que va en el link, opcional. */
  nombreRotulo: 'Tu nombre, si querés que figure',
  /** El texto que acompaña el link al compartir. */
  textoReto: (temas: number, tiempo: string, puntos: number) =>
    `Te reto: los mismos ${temas} temas de Adiviná el tema. Yo hice ${tiempo} y ${puntos} puntos.`,
} as const;

/**
 * «Jugá sin fin», el modo infinito (`D-98`, `T-546`). La lógica está en `sin-fin.ts`.
 *
 * **Deuda declarada, la misma de arriba:** las puso el hilo principal; cuando `contenido`
 * pase por este juego, se transcriben de su `CNT-XX`.
 *
 * Las fichas son las del fichín: las cinco monedas que te dan para jugar hasta que se
 * acaban. Los tramos cantan una noche de recital —irse antes del bis, quedarse hasta el
 * último—, que es lo que el modo mide: hasta dónde aguantaste.
 */
export const SIN_FIN = {
  /** El botón de la portada, al lado de «Empezá». */
  boton: 'Jugá sin fin',
  /** La línea que nombra, debajo del botón. Registro 3: dice la regla y se calla. */
  regla: 'Temas hasta gastar cinco fichas. Cada error se come una; pedir más audio, no.',
  /** La cabecera: no hay «de N», porque no hay N. */
  progreso: (n: number) => `Tema ${n}`,
  fichas: (n: number) => (n === 0 ? 'No te quedan fichas' : n === 1 ? 'Te queda 1 ficha' : `Te quedan ${n} fichas`),
  /** Lo que se le anuncia a quien no ve las fichas cuando se va una. */
  seFue: (n: number) => (n === 0 ? 'Se fue la última ficha' : `Se fue una ficha. ${n === 1 ? 'Queda 1' : `Quedan ${n}`}`),
  tramos: {
    bajo: 'Te fuiste antes del primer bis.',
    medio: 'Llegaste a la mitad del recital.',
    alto: 'Te quedaste hasta el último bis.',
    todos: 'Sonaron todos y seguías ahí.',
  },
  rotuloLlegaste: 'Llegaste a',
  temas: (n: number) => (n === 1 ? '1 tema' : `${n} temas`),
  pie: (jugados: number, puntos: number) =>
    `${jugados === 1 ? 'Sonó 1 tema' : `Sonaron ${jugados} temas`} · ${puntos === 1 ? '1 punto' : `${puntos} puntos`}`,
  /** `localStorage`, clave en `sin-fin.ts` (`claveMejor`). */
  mejor: (n: number) => `Tu mejor corrida: ${n === 1 ? '1 tema' : `${n} temas`}`,
  nuevaMejor: 'Es tu mejor corrida',
  detalle: 'Los temas que sonaron',
  denuevo: 'Jugá de nuevo',
  /** Lo que acompaña al enlace cuando se comparte. */
  paraCompartir: (n: number) =>
    n === 0
      ? 'Se me fueron las cinco fichas sin sacar un tema en Adiviná el tema. ¿Hasta dónde llegás vos?'
      : `Llegué a ${n === 1 ? '1 tema' : `${n} temas`} con cinco fichas en Adiviná el tema. ¿Hasta dónde llegás vos?`,
  /** La tarjeta: el nombre del juego lleva el modo, para que no se lea como una vuelta de cuatro. */
  juegoTarjeta: 'Adiviná el tema sin fin',
  rotuloTarjeta: 'Llegué a',
} as const;

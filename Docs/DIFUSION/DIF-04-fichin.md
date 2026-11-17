# DIF-04 — Siempre un fichín: el concepto de las redes

> Consume: `D-41` (pixel adentro, imprenta afuera: el sitio es un fichín), `D-14` (los molinetes),
> `D-73` (los títeres del bestiario), `DIF-02`, `DIF-03`, la hoja 14 del lienzo (las quince tintas
> `--px-*`), `.claude/rules/voz-ricotera.md`. Dueño: `difusion`.

## La idea

Lo pidió el usuario, después de descartar la primera salida (el molinete y el carrusel-catálogo):
*"Me encanta la 1 como concepto siempre ser un fichín, lo de elegir jugador con los títeres buenísimos
también. Que varias cosas usen este concepto de fichín."*

El sitio se llama Fichín Ricotero y `D-41` ya había dicho que **es** un fichín: un tubo que muestra
pixel y un mueble serigrafiado alrededor. Las redes lo toman al pie de la letra. Cada pieza es parte
de la máquina, o algo que pasa en ella. Que la ficha no haga falta es **un detalle, no el tema**
(pedido del usuario: *"no me gusta que haga tanto énfasis en el juego libre, no es tan importante"*):
la máquina escupe la ficha una vez y sigue. Lo que importa es elegir jugador.

## El vocabulario

Las palabras de la máquina, en castellano y voseadas (`D-17`), con **una excepción a propósito**: *INSERT COIN*.
Lo pidió el usuario (*"que primero diga insert coin como en un arcade y que se tache"*). Es el intruso de
`voz-ricotera.md` 4.5, uno solo, y existe para tacharlo: la máquina lo pide y el sitio lo raya. No abre la
puerta a *press start* ni a *game over*, que siguen afuera:

| En la máquina | Qué dice | Dónde |
|---|---|---|
| Modo demo | La máquina sola, esperando: corren Skayboy y Poligirl, titila INSERT COIN | El arranque del reel |
| La ficha | Entra y la máquina la escupe: NO HACE FALTA | El reel; la ficha acuñada es la tapa de las destacadas |
| El cierre | INSERT COIN titila y una raya roja lo tacha | El final del reel, la última lámina |
| Elegí jugador | Cuatro bestias del bestiario, cada una con **su tema de los Redondos**, sus barras y su juego. En el reel, con el cursor encima suena su tema | El carrusel, las historias, el hilo |
| Jugador 1 · Listo | Lo que se eligió | El final del reel |
| La tarjeta | Lo impreso del tablero: nombre, lo que dice, el juego | Abajo del tubo, en el reel; las fichas de jugador |

## Las reglas de la máquina

- **Pixel adentro, imprenta afuera** (`D-41`). Lo que pasa en el tubo es pixel de verdad: un lienzo
  chico agrandado sin suavizar, llevado a las **quince tintas** de la hoja 14 en cada cuadro. El mueble,
  la ficha, la tarjeta y las piezas fijas son impresos: tinta plana de `tokens.css`, borde grueso, cinta.
- **Cada jugador con su tema** (pedido del usuario: *"metamos temas de los Redondos en cada personaje"*): el
  que le da el bestiario (`tema` en `bestiario.json`), con el recorte que arranca en el verso que lo nombra
  (`public/audio/bestiario/<id>.mp3`). En la ficha impresa el tema es la línea que canta.
- **Los títeres van solos**, sin la escena de su recinto (`titereSolo()`), recortados afuera y pixelados
  adentro: silueta cortada a pelo, contorno de luz de un pixel y la luz levantada solo en lo oscuro.
- **Los títeres van recortados afuera y pixelados adentro.** En las fichas impresas se ve el recorte
  real (`retrato()` de `titeres.ts`). En el tubo, el mismo recorte achicado y pasado a la paleta. Ningún
  títere se dibuja de nuevo.
- **Lo de la gente va en barras de sello**: oído, apuro y paciencia, de 0 a 5. Es un chiste, no una
  nota: al perro no le queda nada de paciencia.
- **El mueble es uno solo** (`scripts/reels/mueble.mjs`). Lo usan el reel y el adelanto; si cambia,
  cambia en todos.
- **Poco texto: la máquina nombra.** Pedido del usuario, sobre el primer cierre del reel: *"Estas bajadas
  así no me gustan. Demasiado texto muy default al pedo, es una marca de AI slop. Aclara cosas que no hacen
  falta."* Cada pieza tiene una línea que canta y nada más. La que nombra la pone la máquina: FICHÍN
  RICOTERO en la marquesina, el título del juego en la tarjeta, la dirección. No van bajadas que expliquen
  qué es el sitio, ni «gratis, sin cuenta, desde el teléfono, sepas lo que sepas» en cada pieza: eso está
  una vez, en la bio. Lo que el tubo ya dijo, la tarjeta no lo repite.
- **Nada pide nada.** INSERT COIN lo dice la máquina, y la máquina devuelve la ficha y se tacha. Ni seguí, ni compartí.

## Las piezas de la salida (`DIF-03`)

| ID | Qué | Archivo |
|---|---|---|
| `DIF-24` | **La víspera.** El mueble apagado con un cartón pegado: «Mañana se enchufa». Es la idea 5 corta: un solo día, sin misterio, y dice qué es | `public/redes/salida/adelanto-feed.jpg`, `adelanto-historia.jpg` |
| `DIF-27` | **Reel *Sin ficha*** (19,5 s): modo demo, la ficha entra y la escupe, NO HACE FALTA, JUEGO LIBRE, elegí jugador (el cursor pasa por los cuatro y elige al cordero), JUGADOR 1 · LISTO, y el cierre: INSERT COIN tachado, el sello JUEGO LIBRE y la dirección. Sonido de salón hecho con ffmpeg, sin temas de la banda | `public/redes/DIF-27.mp4` (`npm run reels -- fichin DIF-27`) |
| `DIF-25` | **Carrusel *Elegí jugador*** (6 láminas): la pantalla de elegir, una ficha por jugador y JUEGO LIBRE | `public/redes/salida/jugadores-1..6.jpg` |
| `DIF-26` | **Historias** con las mismas seis: encuesta «¿Con quién jugás?» en la primera; enlace al juego de cada uno en las otras | `public/redes/salida/jugador-historia-1..6.jpg` |
| `DIF-21` | **Destacadas**: fichas acuñadas con JUGÁ, BICHOS, LEÉ y NUEVO | `public/redes/salida/destacada-*.jpg` |
| `DIF-22` | **Hilo de X**: el reel fijado y un tuit por jugador, con su ficha | textos en `salida-textos.md` |

Los jugadores (el usuario cambió al lobo por Barbazul y a la rana por la drácula): **Barbazul**
(*Barbazul versus el amor letal*; Adiviná el tema), **el cordero atado** (*Yo caníbal*; Sacalo por la
letra), **mi perro dinamita** (*Mi perro dinamita*; Preguntas ricoteras) y **la drácula con tacones**
(*Preso en mi ciudad*; ¿Qué tipo de ricotero sos?). La drácula todavía no tiene recorte propio en
`public/audio/bestiario/`: en el reel suena el fragmento del tema (`public/audio/fragmentos/`).

Quedan atrás, sin publicar: `DIF-18` (el molinete, `descartado` en el calendario) y `DIF-19`/`DIF-20`
(el carrusel-catálogo y sus historias), que se cancelaron antes de salir. Sus números no se reusan.

## Cada jugador juega su juego (`DIF-28` … `DIF-31`)

Pedido del usuario: *"a cada personaje jugando su juego en el arcade"*. Un guion para los cuatro
(`scripts/reels/jugador.mjs`, sobre la base común `tubo.mjs`): JUGADOR 1 · LISTO, la partida en el tubo
con el títere al lado (se sacude cuando erra, salta cuando acierta), su tema cuando la saca y el cierre
con INSERT COIN tachado y el nombre del juego. Lo largo va impreso en la tarjeta, que se lee; en el tubo,
lo corto, en mayúscula y de 10 pixeles para arriba (a 9 se empasta).

| ID | Quién | La partida | Sale |
|---|---|---|---|
| `DIF-28` | Barbazul | *Adiviná el tema* con su propio tema: erra en 0,1 y en 0,5, la saca a los 2 segundos | sáb 21/11 |
| `DIF-29` | El cordero | *Sacalo por la letra* con *Yo caníbal*: versos tachados con una palabra a la vista; erra con uno, la saca con dos | mar 24/11 |
| `DIF-30` | El perro | *Preguntas ricoteras*: la pregunta que lo nombra (`QZ-050`), con la mecha de reloj | jue 26/11 |
| `DIF-31` | La drácula | *¿Qué tipo de ricotero sos?*: dos escenas de la vereda (`EJ-046`, `EJ-042`) y su cuadrante, sin puntaje | sáb 28/11 |

Se graban con `npm run reels -- jugador DIF-XX <id de la bestia>`. Si cambia un jugador en `salida.json`,
el reel toma solo su títere, su tema y su juego; la partida de cada juego está escrita en `jugador.mjs`.

## Lo que sigue usando la máquina

- **El jugador de la semana.** Cada bestia nueva del bestiario entra a las redes como jugador nuevo:
  su ficha impresa, sus barras, el juego que le toca. Va a la destacada **Bichos**.
- **El cierre de cada reel** es la tarjeta de JUEGO LIBRE, en vez del cartel genérico. Los reels
  que ya están (`DIF-13` … `DIF-17`) se pueden regrabar con ese cierre cuando toque.
- **Niveles.** La idea 3 de abajo, en clave fichín.

## Ideas guardadas

Pedido del usuario: guardarlas para más adelante. Ninguna tiene número `DIF-` todavía: lo toman
cuando se hagan.

1. **La lapicera (el casete).** El portal ya es una casetera con lado A y lado B. Un casete se
   rebobina con una Bic, se le da play y cada tema del lado A es un juego; se da vuelta y el lado B es
   la Redondopedia y el bestiario. **Con casetes reales**, como pidió el usuario: filmados o
   fotografiados de verdad, no dibujados. La lista de temas manuscrita del estuche es el carrusel.
2. **La grilla que se juega, en clave fichín.** Tres reels de *Adiviná el tema* con el mismo tema,
   que en la grilla quedan uno al lado del otro: **NIVEL 1** (0,1 s), **NIVEL 2** (0,5 s), **NIVEL 3**
   (2 s), cada uno en el tubo del mueble. La gente arriesga en los comentarios y la respuesta sale en
   una historia al otro día, con el enlace. Sirve para jugar en reels todo el año, no solo en la
   salida.
3. **El que se quedó afuera.** La historia de los molinetes con títeres: el cordero llega a la puerta
   sin entrada y se queda mirando por la reja; de adentro, el perro de la mecha y el lobo le abren el
   molinete, y adentro está el sitio. Unos 20 s, con los títeres y fondos de *La mecha* y *El duelo*.
   Puede terminar en el tubo: el cordero entra, y la máquina dice JUGADOR 1.

La idea 5, el afiche de expectativa, quedó corta, como pidió el usuario: es la víspera `DIF-24`, un día
y un cartón.

## Pendientes de la máquina

- **El perro, pixelado, se pierde**: su recorte trae el fondo de noche y en el cuadrito del tubo queda
  oscuro. El cordero se lee, pero apagado. Opciones: recortar el títere sin su fondo para el tubo, o
  levantarle la luz antes de llevarlo a la paleta.
- No se vio en un teléfono de verdad, ni subido a Instagram.
- **El fichín en el sitio**: la propuesta está en `Docs/SUGERENCIAS/fichin-en-el-sitio.md`.

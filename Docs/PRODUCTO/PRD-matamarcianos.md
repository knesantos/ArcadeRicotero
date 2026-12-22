# PRD — El matamarcianos del bondi: el noveno juego, 17 bichos en siete oleadas

> **Nombre provisorio: "el matamarcianos del bondi".** El título lo propone `contenido` en
> `CNT-43`. "Space Invaders" nombra el género para el usuario y no va en ningún texto que se
> publique (`BR-15`). *Último bondi a Finisterre* ya es el título del plataformas de `D-94`.
>
> **Consume:** `Docs/BRIEF.md` (para quién; riesgo 4, *"cuatro juegos hermosos con doce
> preguntas adentro"*; móvil primero, sesiones de dos o tres minutos; fuera de alcance:
> cuentas, ranking global, multijugador; puntajes en `localStorage`).
> `Docs/DECISIONES.md`: **`D-96`** (manda: invasores, sonido, vidas), `D-94` (el molde: mundo
> puro de paso fijo, figuras en grilla, sonido sintetizado, piloto que juega en los tests),
> `D-09` y `D-14` (molinetes abiertos), `D-22` (el tema entero lo sirve el sitio), `D-37`
> punto 4 y `D-39` (la excepción de que un tema suene en un juego), `D-41` (pixel adentro,
> imprenta afuera), `D-73` (bestiario), `D-17` (voseo). `PRD-backlog-ideas.md`: `IDEA-17`,
> `BR-15` y `BR-16`. `PRD-skayboy-y-poligirl.md` (`US-09`) como modelo de redacción.
> `.claude/rules/voz-ricotera.md`, `.claude/rules/diseno-marca.md`. Criterio del usuario del
> 2026-11-21: los juegos de nicho no se ablandan por el novato; el molinete es acceso, no
> dificultad.
>
> **Produce:** `US-13`, `BR-41`, `BR-42`, `BR-43`, `BR-44`, `BR-45`.
>
> **Lo que este archivo no hace:** no fija el motor ni cómo convive el pulso de marcha con el
> tema (`arquitectura`, `D-96` punto 2), no diseña la pantalla ni la zona de pulgar
> (`experiencia`), no nombra el juego ni redacta una línea de las que se leen (`contenido`,
> `CNT-43`) y no corta tareas (`orquestador`).

## US-13 — El matamarcianos del bondi

**Prioridad: alta, pedida por el usuario. No forma parte del "Listo" de la v1.** `D-05` no
se reabre: este juego entra por la misma puerta que `US-06`..`US-10` — construible y
publicable sin esperar a nada, contado aparte de los cuatro que definen la v1.

> Como alguien que llega al sitio por un enlace, quiero manejar la nave del bondi contra los
> bichos del disco, con un pulgar o con el teclado, para jugar una partida de dos o tres
> minutos y compartir hasta dónde llegué — sin cuenta, sin saber el disco y sin una
> pantalla que me frene.

### Criterio 1 — se juega sin pantalla previa

- **Given** alguien que abre el juego por un enlace, sin haber pasado antes por el sitio.
- **When** carga la página.
- **Then** la primera oleada ya está a la vista y se empieza a jugar con un toque, sin menú,
  sin elegir modo y sin leer nada antes. Nada que lo trabe se parece a un molinete (`D-09`,
  `D-32` límite 3).

### Criterio 2 — controles a un pulgar y con teclado

- **Given** un teléfono en vertical.
- **When** el jugador mueve la nave y dispara.
- **Then** se hace con un solo pulgar, cada zona de toque mide al menos `--toque-min` (48 px)
  y los controles no tapan la franja donde bajan los invasores. Con teclado: flechas o A/D
  para moverse, barra para disparar, P o Escape para pausar.

### Criterio 3 — una partida son siete oleadas

- **Given** una partida nueva.
- **When** el jugador limpia una oleada.
- **Then** pasa a la siguiente sin volver a tocar nada; la última es la del Zumba, y limpiarla
  cierra la partida con el resultado completo (`BR-41`). Limpiar las siete dura entre dos y tres
  minutos de juego (unos 2:35).

### Criterio 4 — la dificultad sube y no se ablanda

- **Given** que el jugador avanza de oleada.
- **When** empieza cada una.
- **Then** los invasores bajan más rápido, disparan más seguido y, desde la cuarta, se mueven
  distinto según el bicho (`BR-42`). La oleada 1 la pasa alguien que nunca jugó; la 7 no la
  pasa cualquiera. No hay modo fácil ni vidas de regalo por fallar (criterio del 2026-11-21).

### Criterio 5 — tres vidas y récord local

- **Given** una partida en curso.
- **When** un disparo enemigo toca la nave, o los invasores llegan al piso.
- **Then** el primer caso resta una nave; el segundo termina la partida aunque queden naves
  (`BR-43`). Con la última nave perdida, la partida termina. La mejor marca queda en
  `localStorage`, sin cuenta; si hay una nueva, el resultado lo dice (`D-15`, `D-14`).

### Criterio 6 — los efectos son en 8 bits y se apagan

- **Given** que el jugador toca por primera vez en la página.
- **When** dispara, explota un bicho, cambia la oleada o pierde una nave.
- **Then** suena cada efecto, sintetizado en onda cuadrada, más el pulso de marcha que se acelera
  a medida que bajan los invasores. Un control a la vista apaga todo el sonido de una vez y
  recuerda la elección. Antes del primer toque no suena nada (`D-96` punto 2).

### Criterio 7 — *Alien Duce* suena en la partida, con repuesto

- **Given** que el sonido está prendido.
- **When** la partida corre.
- **Then** suena *Alien Duce* por debajo de los efectos (`BR-44`). Si `public/audio/temas/alien-duce.mp3`
  no está, suenan los pedazos de diez segundos de `public/audio/fragmentos/alien-duce.mp3` en
  bucle, y el juego se juega igual: la falta del archivo nunca frena una partida (`D-94`).

### Criterio 8 — la tarjeta compartible

- **Given** una partida terminada, ganada o perdida.
- **When** el jugador toca el botón de compartir.
- **Then** sale una tarjeta con el nombre del juego, el puntaje, la oleada alcanzada y si es
  récord, armada con el mecanismo de `src/lib/tarjeta/`. No muestra ningún dato personal.

### Criterio 9 — el piloto lo juega en los tests

- **Given** el mundo del juego, puro, de paso fijo y sin DOM ni azar suelto (`BR-45`).
- **When** corre el test con un piloto que usa las mismas tres entradas que la gente (izquierda,
  derecha, disparar).
- **Then** el piloto limpia las siete oleadas, y otro de poca puntería pierde las tres naves en la
  oleada esperada. Si alguna oleada no se puede limpiar, el test falla antes que el juego salga.

### Criterio 10 — nada le pide algo al jugador

- **Given** cualquier pantalla del juego.
- **When** se mira de punta a punta.
- **Then** no hay cuenta, login, Premium, registro de nombre ni ranking global. El récord es de
  ese teléfono y se dice así.

## El piso: siete oleadas, diecisiete bichos

Sin piso, el juego es un motor vacío con una oleada adentro (riesgo 4 del brief). **El juego
se considera listo con las siete oleadas de abajo, cada una con sus bichos dibujados y probada
por el piloto.** Hay una oleada por tema de *Último bondi a Finisterre* (`D-96` punto 1), y el
reparto es el campo `tema` de `src/data/bestiario.json`, verificado. Los bichos se pixelan de
nuevo (`D-41`). Unas 22 s por oleada dan unos 2:35 de juego. Las de un solo bicho son la
formación entera de ese bicho.

| Oleada | Tema (`tema` del bestiario) | Bichos | Cuántos |
|---|---|---|---|
| 1 | `alien-duce` | El Alien Duce, Porco Rex, El gavilán | 3 |
| 2 | `estas-frito-angelito` | El angelito frito, Los buitres de la tele, Los camellos prestigiosos | 3 |
| 3 | `el-arbol-del-gran-bonete` | El señor de los cielos, El bicho del gran bonete, El jocker burlón | 3 |
| 4 | `drogocop` | Drogocop (formación entera) | 1 |
| 5 | `la-pequena-novia-del-carioca` | La pequeña novia del carioca (formación entera) | 1 |
| 6 | `las-increibles-andanzas-del-capitan-buscapina-en-cybersiberia` | El Capitán Buscapina, El Rey Garufa, Súper Wálter, Comboman, La princesita sapito | 5 |
| 7 | `gualicho` | El zumba (el último, el más duro) | 1 |

**El orden es por dificultad:** abre el tema que da nombre a la nave, con tres bichos y sin
sorpresas; la oleada 6 es la que más bichos junta (cinco) y por eso queda penúltima; y cierra
el Zumba, que en `D-94` también es el final.

Total: **17 bichos distintos, 7 oleadas.** Cada bicho se distingue a simple vista por la
silueta (no solo por el color) y tiene al menos un rasgo propio de movimiento o disparo, aunque
sea leve (`BR-42`). **Un jefe final queda afuera** (`D-96`, alternativas descartadas) y solo
entra por enmienda si el juego lo pide.

## Reglas de negocio

- **`BR-41` — El resultado cuenta oleadas, no solo puntos.** El puntaje suma cada bicho
  derribado, con más valor cuanto más avanzada la oleada, y un bono por las naves que sobran
  al limpiar la séptima. El resultado dice **hasta qué oleada se llegó** además del puntaje:
  es lo que se comparte y lo que se compara con el récord. Los valores exactos son de
  calibración, no de este documento.
- **`BR-42` — La dificultad es una curva escrita, no azar.** Por oleada suben tres cosas: la
  velocidad de descenso, la cadencia de disparo enemigo y la variedad de movimiento. Las
  oleadas 1 a 3 son para aprender sin leer instrucciones; de la 4 en adelante hay bichos que
  no avanzan en fila. La curva vive en datos, no en código, para poder correrla sin tocar el
  motor (`D-94`).
- **`BR-43` — Se pierde por dos caminos.** Quedarse sin las tres naves, o que un invasor llegue
  a la altura de la nave. No hay naves extra en la partida salvo que `BR-41` las ofrezca como
  premio de oleada, y eso queda fuera del piso.
- **`BR-44` — El tema acompaña, no manda.** *Alien Duce* suena en la partida por debajo de los
  efectos; que se oiga un efecto importa más que que se oiga el tema. Es una excepción declarada
  a `D-37` punto 4 (`D-96` punto 2): no hay nada que adivinar, así que el tema no sopla ninguna
  respuesta. Si suena entero, por tramos o solo en ciertos momentos lo resuelven `arquitectura`
  y `experiencia`; el repuesto de diez segundos en bucle es obligatorio. Apagar el sonido
  apaga todo.
- **`BR-45` — El piloto es parte del juego.** El mundo se escribe puro y de paso fijo, y un
  piloto lo juega con las mismas entradas que la gente (`D-94`). Sin piloto que pase las siete
  oleadas, el juego no se da por listo: es la única verificación que se puede correr sin un
  teléfono. **Nadie lo juega con el dedo ni lo escucha todavía** y esa calibración queda
  explícita, como en `D-94`.

## Lo que queda afuera

Jefe final, naves o armas que se mejoran, más de tres vidas, modo infinito, ranking global,
modo de a dos y los 105 bichos restantes del bestiario (`D-96`). Si alguno sirve, pasa por
una enmienda con su propio criterio.

## Lo que sigue y de quién

- `contenido`: el nombre del juego y los textos (`CNT-43`).
- `arquitectura`: cómo conviven el pulso de marcha y *Alien Duce*; el tipo de mundo y la curva
  (`BR-42`) en datos.
- `experiencia`: pantalla vertical, zona del pulgar, el control de apagar sonido y la tarjeta.
- El usuario: el mp3 entero de *Alien Duce* en `public/audio/temas/alien-duce.mp3`.

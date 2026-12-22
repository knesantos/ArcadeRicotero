# UX-41 — El matamarcianos del bondi: la pantalla y el recorrido de una partida

- **Dueño:** `experiencia`. **Fecha:** 2026-12-17. **Rama:** `worktree-matamarcianos`.
- **Resuelve:** `US-13` (`Docs/PRODUCTO/PRD-matamarcianos.md`; criterios 1 a 8 y 10) e `IDEA-17`.
- **Consume:** `D-96` (las decisiones del usuario), `BR-41` a `BR-45`, `D-94` (el molde:
  `src/lib/bondi/` y `src/pages/juegos/ultimo-bondi.astro`), `D-41`, `D-19`, `UX-27`, `UX-35`, `UX-37`.
- **No escribe textos finales:** van como `[marcador]` y los redacta `contenido` (`CNT-43`). Los
  rótulos del molde (`copy.ts`) se reusan donde sirvan.
- **Nombre del juego:** provisorio **Alien Duce invaders** (lo puso el usuario); el definitivo es de
  `contenido`. Donde dice `[título del juego]`, hoy va ese.
- **Las siete oleadas** (`PRD-matamarcianos.md`, el piso), una por tema, ~22 s cada una, ~2:35 en total:
  1 `alien-duce` (3 bichos), 2 `estas-frito-angelito` (3), 3 `el-arbol-del-gran-bonete` (3),
  4 `drogocop` (1), 5 `la-pequena-novia-del-carioca` (1), 6 `capitan-buscapina` (5), 7 `gualicho`, el Zumba (1).
  La partida **se gana** limpiando la séptima.

---

## 1. Controles a un pulgar: arrastrar en una tira, y el dedo apoyado dispara

**Elegido.** Una **tira de mando** debajo del área, de ancho completo. **El dedo apoyado en la tira
dispara; el dedo que se corre, mueve la nave** (movimiento relativo: la nave sigue el desplazamiento
del dedo, no el punto donde toca). Levantar el dedo deja de disparar. Un solo pulgar, sin levantarlo
entre decisiones, y el dedo nunca está sobre el campo.

Por qué: el juego es posición continua y un tiro cada tanto; un dedo que arrastra da todas las
velocidades que dan dos botones sin ningún "viaje" del pulgar, y dispararse a sí mismo mientras
está apoyado deja la decisión que importa (cuándo soltar y guardarse el tiro) en el mismo dedo.

**Descartados:**
- *Tres teclas en pantalla como el plataformas* (izquierda, derecha, disparo): dos velocidades
  (quieto o a tope) y el pulgar viaja entre el par y el disparo. Es el molde de `D-94`, pero ahí había
  salto con timing; acá lo que hay es precisión de posición.
- *Dos zonas de pantalla, mitad izquierda/derecha para mover y toque para disparar*: dos decisiones
  en dos dedos o un pulgar que se levanta y cae, y toques que se pisan.
- *Arrastrar sobre el campo mismo*: el dedo tapa la nave y la fila de abajo, que es donde se juega.
- *Disparo automático sin soltar nunca*: sin una decisión de disparo, el juego se ablanda
  (criterio de nicho del 2026-11-21). Mantiene la cadencia clásica: **un tiro en pantalla por vez**.

**Reglas de la tira:**
- Alto ≥ **144 px CSS** (3 × `--toque-min`) y ancho completo; el arrastre sigue aunque el dedo salga
  de la tira (captura de puntero hasta que se levanta). Ningún otro blanco táctil la pisa: los dos
  sellos (`§2`) viven arriba, 48 × 48 cada uno, con 8 px de aire.
- Ganancia: el ancho de la tira equivale al ancho del campo (1 : 1 aprox.). **Velocidad máxima de la
  nave:** tope de `arquitectura`; el dedo puede ir más rápido, la nave no se teletransporta.
- Sin dedo apoyado la nave queda donde estaba. No hay "volver al centro".

**Teclado:** flechas **o** A/D mueven (mantenidas); **barra** mantenida dispara (misma regla: un tiro
en pantalla); **P o Escape** pausan. Mismo modelo que la tira: mover y disparar son dos acciones,
y el teclado las separa porque en escritorio hay dos manos. Debajo del área, una línea
`[teclas en la computadora]`, como `PORTADA.teclas`.

---

## 2. El área de juego y el marcador

**Pixel adentro, imprenta afuera (`D-41`).** Lo que es `<canvas>` es pixel; marcador, rótulos,
tarjetas, sellos y la tira son HTML en `--fuente` y los tokens de marca.

| Cosa | Medida | Nota |
|---|---|---|
| **Área nativa** | **160 × 208** (10 × 13 tiles de 16) | 10 columnas de celda de bicho; 13 filas: 7 de formación, 3 de aire, 1 de nave, 2 de reserva |
| **Teléfono (375 × 812)** | **×2 = 320 × 416 CSS**, centrada | Cabecera 48 + marcador 56 + área 416 + tira 144 = 664: entra con 148 de margen para barras del navegador y el pie |
| **Teléfono angosto (< 336 px)** | ×2 pegado a los bordes, sin marco del mueble | Nunca ×1,5 ni ×1: las celdas dejan de leerse (`UX-27` §2.1, solo enteros) |
| **Escritorio** | **×3 = 480 × 624** si el alto útil ≥ 800 px; si no, ×2 | Centrada, con aire; la tira de mando **se oculta** si el puntero es fino y no hay pantalla táctil |

**Marcador, arriba del área, en HTML** (como `bondi-marcador`, no dentro del canvas, `UX-37` §2.1):
una fila de cuatro datos de 56 px de alto — `[Puntos]`, `[Vidas]` (número y una forma de nave por
vida, nunca solo color), `[Récord]` (el de este aparato) y `[Oleada n de 7]`. El `aria-label` dice
todo en una frase, como `MARCADOR.dicho`. Sellos `Pará` / sonido en la cabecera, a la derecha,
48 × 48 de blanco.

**La tira, abajo.** Sin texto fijo: un trazo de pixel con la nave estampada en el centro, que
se corre con el dedo (es la única pista visible del arrastre). Cada vez que vuelve la partida de
una pausa la estampa se queda quieta.

**Adentro del área no hay texto durante la partida** (`UX-27` §5.1 enmendado por `UX-37` §2.1): lo
que se lee va en HTML encima, sobre su propia tinta y sin tomar toques.

---

## 3. El recorrido, de punta a punta

1. **Se abre el enlace.** `[título del juego]` en la cabecera y el área ya dibujada: la formación de
   la primera oleada parada y la nave abajo. Sobre el área, una tarjeta con **un botón, `Jugá`**,
   y una línea que dice cómo se mueve la nave (`[cómo se juega]`). **Un toque, y es el único antes
   del primer cuadro**: el navegador no deja sonar *Alien Duce* sin un gesto, así que ese toque
   no es un muro, es el que prende el audio (como el de `UX-37` §1). Sin pregunta, sin nombre,
   sin cuenta. Es lo más cercano a un muro de todo el recorrido y va al checklist (`§7`).
2. **Se juega la oleada.** El tema suena de fondo; la marcha sube de ritmo a medida que bajan los
   invasores. Son **siete oleadas de ~22 s**: una partida entera, ganada, dura ~2:35 (`US-13`
   criterio 3), dentro de los dos o tres minutos.
3. **Cambio de oleada.** Se acaba el último invasor: un cuadro de silencio, el jingle de cambio de
   oleada y aparece el **rótulo de oleada** (HTML sobre el aire del área, como el rótulo de entrada de
   `UX-37` §5): `[Oleada n de 7]` y `[título de oleada]`, que es **el nombre del tema** del que salen
   esos bichos; debajo, las siluetas de las especies que vienen. Dura **~1,5 s**, no toma toques, el
   juego espera. Aparece y se va en un cuadro, sin fundido. Se anuncia por el `role="status"`.
4. **Pierde una vida** (le pegan a la nave): la nave se rompe en dos cuadros de explosión, el juego
   se congela ~0,8 s, se limpian las balas de los dos lados y la nave vuelve al centro de la tira
   del campo, parpadeando (forma, no solo color: un cuadro sí y uno no) durante ~2 s de gracia, sin
   poder ser golpeada ni disparar. Los invasores **no vuelven** a su lugar. No hay tarjeta ni rótulo
   (el fracaso no se narra, `BR-24`); el marcador baja una vida y avisa `[vida perdida]`.
5. **Fin de la partida**, por tres caminos: la última vida, un invasor que **toca la fila de la
   nave** (pierde de una, `BR-43`) o **limpiar la oleada 7** (se gana). Al perder, la música se corta
   y el último cuadro queda congelado ~1 s. Al ganar, el último bicho (el Zumba) cae, un cuadro de
   silencio y sigue la tarjeta: sin rótulo de oleada nueva.
6. **Tarjeta de fin** (arriba del área, como `UX-37` §4; mismo tamaño que la del plataformas), en dos
   versiones del mismo molde: **`[título de partida perdida]`** o **`[título de partida ganada]`**;
   `[puntos]` (con el bono de naves que sobran si se ganó, `BR-41`), **hasta qué oleada se llegó**
   (`n de 7` y su `[título de oleada]`; si se ganó, `7 de 7`) y el `[récord]`. Tres botones, en este orden: **`Jugá de nuevo`** (primario, 56 px, un toque,
   recarga ya la oleada 1 sin volver a pasar por `Jugá`; el audio ya está prendido), **`Compartí`**
   y **`Volvé al fichín`** (48 px los dos).
7. **Récord nuevo.** Se guarda en `localStorage` en el momento del fin (no en el toque de un
   botón) y la tarjeta lo dice con un **sello de goma** `[récord nuevo]` girado, de borde fino y
   esquina de 3 px, sobre los puntos (nada de confeti, ni destello, ni sonido distinto del de
   fin). Muestra el récord anterior en una línea seca. Quien lo supera por poco **lo sabe sin
   leer**: el sello está o no está.
8. **Compartir** (`US-13` criterio 8). La tarjeta de imagen sale del mecanismo de
   `src/lib/tarjeta/`, con el nombre del juego, `[puntos]`, la oleada alcanzada (`n de 7`) y el
   sello de récord si lo hay; viste el disco de la nave (`§5`). **Cambio del 2026-12-18
   (`FIND-175`, `REV-25`):** la tarjeta no lleva recorte de la tapa sino **la última pantalla de la
   partida en pixel, ampliada ×3 (480×624), a la derecha, con bisel de `--cat-discos`**. A la
   izquierda: sello del final, puntos grandes, oleada y marca; abajo, la línea que canta
   (`CNT-43` §4), la fila de bichos, el sitio y la franja roja. Por qué: cada tarjeta muestra la
   partida propia (dónde quedó la formación, cuántas naves), que es lo que enseña un fichín; la
   tapa ya está en el casete del portal, y el bisel y la franja mantienen la mezcla `D-19` y que
   se reconozca del disco. Si algún día la tarjeta lleva tapa, entra como detalle recortado y con
   crédito (`D-21`). Sin ningún dato personal. Se manda por Web Share, o se copia el enlace
   y avisa `[se copió]`; si ninguno anda, el texto a mano: `[texto para compartir]`. El diseño
   de la imagen es de la hoja 10 del lienzo: si hace falta una variante, se dibuja allá antes
   (`diseno-marca.md`, circuito).
9. **Volvé a jugar**: el botón primario de la tarjeta, o el toque en cualquier lugar del área
   cuando la tarjeta está arriba, como pide `UX-37` §4.5. Cierra el ciclo: **entrar, jugar,
   compartir, cerrar** cabe en 2–3 minutos con **dos toques** de decisión (`Jugá` y `Jugá de nuevo`).

**Pausa.** Sello `Pará` o P/Escape; pausa también el tema y la marcha; sale por el mismo sello o
por cualquier tecla de reanudar. Si la pestaña se oculta o la pantalla se apaga, pausa sola: el
pulgar se va y la partida no se pierde. Al volver, la tira pide **apoyar el dedo** para seguir
(no dispara hasta eso).

---

## 4. La lectura de los bichos en pixel

- **Celda mínima: 16 × 16 nativos**; la figura ocupa **12 × 12** como mínimo y 14 × 14 como máximo,
  con 1 px de aire. A ×2 son **24–28 px CSS de figura** y **32 px de celda**, que es la medida
  que el ensayo de `UX-27` §2 ya midió como legible. **Menos de 12 × 12 no entra**: los
  17 bichos tienen que distinguirse por silueta (cabeza, cuernos, alas, pico), y a 10 × 10 se
  parecen todos.
- **Una oleada tiene de 1 a 5 especies** (`PRD-matamarcianos.md`), **una especie por fila**, de silueta
  distinta, para que la gente aprenda quién es quién sin leer. Cada figura lleva contorno de 1 px en
  `--bn-tinta` (`UX-27` §5.2): la forma se lee sobre la noche aunque dos tintas se parezcan.
  - **Con 3 especies** (oleadas 1 a 3): 3 filas de 8 bichos (128 px de 160), con 32 px de recorrido lateral.
  - **Con 5 especies (oleada 6, Buscapina):** 5 filas de **6** bichos (96 px de 160, 64 de recorrido
    lateral), así que las cinco siluetas caben **sin achicar la celda de 16** y sin pasar de 5 filas
    (80 px de alto de los 208). Las cinco tienen que diferir por contorno general (alta/ancha/con
    cuernos/con alas/redonda), no por detalle interno: a 12 × 12 el detalle no se lee. Si dibujo
    probando no logra cinco siluetas distintas, se baja a 5 filas de 5, nunca a menos de 12 × 12.
  - **Con 1 especie** (oleadas 4, 5 y 7: Drogocop, la novia, el Zumba): la formación es la misma figura en
    **3 filas de 8** (el Zumba, de 5 columnas, porque es el más duro y lo que cambia es el disparo).
    Las filas se distinguen por la **marcha**, no por el color: las filas pares van con el cuadro de
    marcha **desfasado** (una pisa cuando la otra levanta) y la **fila de arriba** lleva una
    **variante de silueta** (un rasgo más: corona, antena, lo que el bicho tenga), que es también la
    que más puntos vale. Así el ojo ve tres tiros distintos y no una pared de iguales.
- **Animación:** **2 cuadros de marcha por especie** (el paso de la formación, un cuadro por golpe de
  marcha: es el reloj del juego y no hace falta más), **2 de explosión del bicho** (~120 ms) y
  **2 de explosión de la nave**. El dibujo del bestiario es la referencia, no el sprite (`D-96`):
  se redibuja por especie como grilla de caracteres, en `figuras.ts`, con tintas `--bn-*`.
- **Cómo se marca un impacto sin color:** **cambio de forma**. El bicho tocado se vuelve **silueta
  llena de un solo tono claro más cuatro rayitas** (los dos cuadros de explosión), y desaparece;
  la nave tocada **parpadea** y se parte. Además suena (`§6`) y el marcador cambia de número. Nada de
  esto depende de que se distinga el rojo del verde.
- **Las balas, distintas por forma:** la de la nave es un trazo recto de 2 × 5 nativos; la de los
  invasores zigzaguea. Las dos llevan contorno oscuro.
- **Movimiento:** la formación se mueve de a un paso fijo (movimiento por cuadros, no deslizado). El
  movimiento es el contenido del juego (excepción de `D-73` para el bestiario; pendiente de
  declararla para esto: `§8`). Con `prefers-reduced-motion` se queda **sin parpadeos de gracia**
  (la nave lleva un contorno claro fijo) y sin ningún efecto que destelle; los pasos quedan.
  Nada destella más de tres veces por segundo.

---

## 5. Qué disco viste la pantalla (`D-19`)

- **Último bondi a Finisterre**: `--cat-discos` (plata vieja, `#8f8b84`) y su apoyo
  `--cat-discos-apoyo` (acero), que ya son la baldosa del plataformas. Es el color de
  los bordes del mueble, del título y de los sellos; la carátula entra como detalle
  recortado en el mueble de afuera, con su crédito (`D-21`, `UX-35`).
- **Adentro del área, las tintas `--bn-*` de `D-94`:** la noche (`noche-1` a `noche-4`), `estrella`,
  `luna`, y para la nave las del bondi (`chapa`, `amarillo`, `rojo`). **Los 17 bichos no
  están pintados en las tintas actuales:** si el bestiario pide un tono que no existe en las 105,
  se suma a `--bn-*` por el circuito de marca (primero lienzo, después `tokens.css`, un par de
  contraste en `contraste.test.ts` si se usa como texto). Ningún hex suelto.
- **No se disfrazan de disco** el acierto (`--acento-3`), el error (`--acento-4`) ni los rótulos
  de leyenda/testimonio. Acá no hay ninguno de los dos casos: no hay "acierto" que pintar.
- **Sin sombras, sin degradados y sin cápsulas** (`diseno-marca.md`): el cielo es tinta plana en
  bandas; el único "borde suave" permitido sigue siendo el de `D-94` punto 6, y este juego no lo
  usa.

---

## 6. Sonido: lo que le pide la experiencia a `arquitectura`

- Los **efectos** son cuadrada en 8 bits (disparo, bicho que cae, nave rota, cambio de oleada,
  marcha) y **nunca el único aviso**: cada uno tiene su par visible (`§4`).
- **Con el tema sonando, la marcha no puede pelearse con él**: si el pulso de marcha
  desentona, queda más grave y más bajo que el tema, o el ritmo de marcha se muestra solo en la
  formación. Lo resuelve `arquitectura` (`D-96` punto 2).
- **El sello de sonido** apaga todo (tema y efectos) y queda guardado; sin gesto previo no hay audio
  (el toque de `Jugá`). El tema baja a tramos como en `sonido.ts` si el archivo entero aún no está.

---

## 7. Checklist de accesibilidad y de primera pantalla

- [ ] El enlace abre **el juego**, no una portada ni un menú. Un solo botón (`Jugá`), que es el
  gesto del audio. La pantalla dice cómo se mueve la nave en una línea.
- [ ] La primera oleada se pasa sin saber nada del disco: el que no conoce los bichos juega igual
  (el nombre del tema es contexto, no una pregunta).
- [ ] La tira y el sello no se pisan, ningún blanco < 48 px, ningún blanco encima del campo.
- [ ] Ninguna información solo por color: bicho tocado (forma), nave golpeada (parpadeo, forma),
  balas (forma), vidas (número y forma).
- [ ] Marcador con `aria-label` en una frase y los eventos (oleada, vida perdida, fin, récord) por
  `role="status"`, sin repetir el marcador entero en cada golpe.
- [ ] Todo se puede jugar con teclado; el foco no queda atrapado al pausar.
- [ ] Con sonido apagado el juego se lee igual.
- [ ] Una partida sale en menos de 3 minutos de atención continua; la pausa automática protege la
  que se interrumpe.
- [ ] Verlo a 375 × 812 y a 1280 × 800, y **con el dedo en un teléfono**: la ganancia de la tira y la
  velocidad máxima de la nave no se calibran con capturas (como `D-94`, "lo que queda").

---

## 8. Lo que este documento no cierra

1. **La calibración de los ~22 s por oleada** (`US-13` criterio 3) con formaciones de 24 a 30 bichos
   y la marcha que se acelera: se mide con el piloto (`BR-45`) y con gente, no con este documento.
2. **La nave.** El diseño de la nave (el bondi visto de frente, o la nave de la tapa) es del usuario.
3. **Excepciones por declarar** en `diseno-marca.md`/`D-96`: el movimiento por pasos como contenido
   (como `D-73`) y *Alien Duce* sonando ya está declarada (`D-96` punto 2).
4. **Las tintas nuevas** que pidan los 17 bichos, por el circuito de marca, y las `--bn-*` que
   nunca pasaron por el lienzo (`D-94`).
5. **El texto** de cada marcador `[...]`: `contenido`, `CNT-43`.

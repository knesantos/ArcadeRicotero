# DIF-03 — La salida: el día que el Fichín aparece con cuenta propia

> Consume: `D-81`, `D-82` (la marca), `D-14` (los molinetes), `DIF-01` (cuentas y perfil),
> `DIF-02` (la rueda), `.claude/rules/voz-ricotera.md`. Dueño: `difusion`.
> Datos: `Docs/DIFUSION/salida.json`. Textos para copiar: `Docs/DIFUSION/salida-textos.md`
> (lo genera `npm run redes -- salida`, no se edita a mano).

## Qué cambia

Hasta acá el sitio salió a X desde la cuenta personal del usuario. Desde la salida, el
Fichín habla con la suya, en Instagram y en X, y la cuenta personal **pasa la posta una vez**
y vuelve a ser personal. La cuenta del sitio no dice "yo" ni "nosotros" de más: se presenta,
muestra lo que hay y se calla, como el resto del sitio.

**La idea que sostiene todo es el lema del portal:** *Entrá, que los molinetes van abiertos.*
Está en la bio, en la primera lámina, en la primera historia y es el reel de presentación
entero: un molinete de cancha que gira solo y en cada vuelta deja pasar un juego.

## Las piezas

| ID | Qué | Dónde | Archivo |
|---|---|---|---|
| `DIF-18` | Reel **El molinete**, 17 s: gira, pasa un juego por vuelta, el contador sube de 0000 a 0012, cierra con «Pasá, que está abierto». Sin música: el clac del molinete | Instagram (y pegado al primer tuit del hilo) | `public/redes/DIF-18.mp4` (`npm run reels -- molinete DIF-18`) |
| `DIF-19` | Carrusel de presentación, 9 láminas 4:5: portada, un juego por lámina para los cuatro de entrada, Preguntas ricoteras, «Diez juegos, y ninguno te pide entrada», la Redondopedia y el bestiario, y el cierre | Instagram; las láminas 2, 3, 4, 7 y 8 ilustran el hilo de X | `public/redes/salida/carrusel-1..9.jpg` |
| `DIF-20` | Cuatro historias 9:16: «Los molinetes van abiertos», encuesta «¿Con cuál arrancás?», pregunta del quiz (`QZ-045`, los buñuelos del debut) y enlace | Instagram | `public/redes/salida/historia-1..4.jpg` |
| `DIF-21` | Tapas de las destacadas: Jugá, Bestiario, Redondopedia, Lo nuevo | Instagram | `public/redes/salida/destacada-*.jpg` |
| `DIF-22` | Hilo de presentación, siete tuits. El primero se fija | X | textos en `salida-textos.md` |
| `DIF-23` | El relevo: una cita desde la cuenta personal al primer tuit | X, cuenta personal | ídem |

Cada pieza viste un disco (`D-19`) con la tinta de `tokens.css`, borde grueso, recorte con
cinta y sello de goma: el mismo idioma que los carteles de `DIF-10` … `DIF-12`, así el
perfil se ve como una sola cosa. Las historias **no dibujan la pegatina**: le dejan el
hueco, y la pegatina de verdad es la que se toca. Arriba y abajo quedan libres los 250 y
340 px que Instagram tapa.

## El día de la salida: jueves 19 de noviembre, a la noche

El orden importa porque Instagram muestra lo último primero. Que el perfil no se vea vacío
a nadie que entre por el enlace: **se publican tres seguidos**, y la primera fila de la
grilla queda completa.

**Instagram**

1. 18:50 · `DIF-16`, *La mecha corta* (el reel que ya estaba). Queda a la derecha de la fila.
2. 18:55 · `DIF-19`, el carrusel. Al medio.
3. 19:00 · `DIF-18`, el molinete. A la izquierda, arriba de todo.
4. **Fijá** `DIF-18` y `DIF-19` (en cada uno: ··· → Fijar en el perfil).
5. 19:05 · las cuatro historias, en orden. En la 2 poné la pegatina de **encuesta** en el
   hueco, con las cuatro opciones; en la 3 la de **cuestionario**, con la pregunta y las
   opciones de `salida-textos.md` (marcá la correcta); en la 4 la de **enlace**, al sitio.
6. Guardá las cuatro en la destacada **Jugá**, con su tapa. Creá las otras tres con sus tapas
   aunque arranquen con una sola historia: la 1, que dice qué es esto.

**X**

1. 19:00 · el hilo `DIF-22`: el primer tuit con el video `DIF-18`, y cada respuesta con su
   lámina. **Fijá el primero.**
2. 19:10 · desde **tu cuenta personal**, citá el primer tuit con el texto de `DIF-23`.
   Es la única vez que la cuenta personal habla del sitio en nombre del sitio; desde ahí,
   lo nuevo sale por la cuenta propia.
3. `DIF-16` sale también en X ese día, suelto, después del hilo (está en el calendario).

## Después: las dos primeras semanas

Vuelve la rueda de `DIF-02`, tres por semana, con los borradores que ya estaban (ninguno
se había publicado: se corrieron de fecha, no se reescribieron).

| Fecha | ID | Qué |
|---|---|---|
| sáb 21/11 | `DIF-17` | Reel *El duelo* (lobo y cordero) |
| mar 24/11 | `DIF-14` | Reel *Sacalo por la letra* |
| jue 26/11 | `DIF-12` | Cartel *Adiviná la tapa* |
| sáb 28/11 | `DIF-11` | Cartel *¿Qué tipo de ricotero sos?* |
| mar 01/12 | `DIF-13` | Reel *La escalera* (Adiviná el tema) |
| jue 03/12 | `DIF-15` | Reel *Bestiario redondo* |
| sáb 05/12 | `DIF-10` | Cartel *Te alcanza una décima* |

Cada reel que sale en el muro va también a historias el mismo día (compartir al historial),
y la historia se guarda en la destacada que le toca: un juego en **Jugá**, una bestia en
**Bestiario**. Es lo único que se hace a mano cada vez, y lleva diez segundos.

## Por qué así

- **Tres de entrada y no uno.** Un perfil con un solo posteo parece abandonado antes de
  empezar. Tres completan la primera fila de la grilla.
- **El molinete y no un resumen de capturas.** Una sucesión de pantallas del sitio es el
  reel que hace cualquier aplicación. El molinete es el lema hecho objeto, y es una imagen
  física (`voz-ricotera.md` 4.3): hierro, caja, contador.
- **Sin música en el molinete.** Los reels con temas de la banda (`DIF-13`, `DIF-14`) ya
  corren el riesgo de que Instagram silencie el audio. El de la salida no depende de eso.
- **La pregunta del quiz es la de los buñuelos** (`QZ-045`, `listo`): se contesta sin saber
  casi nada, la respuesta sorprende y lleva directo al resto del banco. No es la primera
  pregunta que se le haría a un fan: es la que deja pasar al que no lo es.
- **Nada pide nada.** Ni "seguinos", ni "compartí", ni "etiquetá" (`DIF-02`). La encuesta y
  la pregunta no piden: juegan.

## Si cambia algo

Se cambia `salida.json` y se corre `npm run redes -- salida` (reimprime todo y rehace la
hoja de textos; `npm run redes -- salida historia` reimprime solo las historias). El reel,
con `npm run reels -- molinete DIF-18` (necesita `NAVEGADOR` y `FFMPEG`, ver `motor.mjs`).
`src/lib/difusion/salida.test.ts` mira los topes de cada red, los ids y que el arte exista;
`voz.test.ts` lee todos los textos.

Si el día se corre, se corre todo junto: `dia` en `salida.json` y las fechas de `DIF-16` y
`DIF-18` en el calendario.

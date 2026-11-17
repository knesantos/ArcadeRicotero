# DIF-03 — La salida: el día que el Fichín aparece con cuenta propia

> Consume: `D-81`, `D-82` (la marca), `D-14` (los molinetes), `DIF-01` (cuentas y perfil),
> `DIF-02` (la rueda), `.claude/rules/voz-ricotera.md`. Dueño: `difusion`.
> Concepto y piezas: `DIF-04`. Datos: `Docs/DIFUSION/salida.json`. Textos para copiar: `Docs/DIFUSION/salida-textos.md`
> (lo genera `npm run redes -- salida`, no se edita a mano).

## Qué cambia

Hasta acá el sitio salió a X desde la cuenta personal del usuario. Desde la salida, el
Fichín habla con la suya, en Instagram y en X, y la cuenta personal **pasa la posta una vez**
y vuelve a ser personal.

**La salida es un fichín** (`DIF-04`, que tiene el concepto, el vocabulario y las ideas
guardadas). La primera versión, el molinete (`DIF-18`) con un carrusel de un juego por lámina
(`DIF-19`, `DIF-20`), la descartó el usuario antes de que saliera; esos números no se reusan.

## Las piezas

Están en `DIF-04`: la víspera `DIF-24`, el reel `DIF-27`, el carrusel `DIF-25`, las historias
`DIF-26`, las destacadas `DIF-21`, el hilo `DIF-22` y el relevo `DIF-23`.

## La víspera: miércoles 18 de noviembre, a la noche

19:00 · `DIF-24` en las dos cuentas: el mueble apagado con el cartón «Mañana se enchufa». En
Instagram, también a historias. Es lo único que sale antes; dice qué es y no hace misterio.

## El día de la salida: jueves 19 de noviembre, a la noche

Instagram muestra lo último primero, así que el orden importa: la primera fila de la grilla
queda **reel · carrusel · víspera**, de izquierda a derecha, y abajo *La mecha*.

**Instagram**

1. 18:50 · `DIF-16`, *La mecha corta* (el reel que ya estaba).
2. 18:55 · `DIF-25`, el carrusel *Elegí jugador*.
3. 19:00 · `DIF-27`, el reel *Sin ficha*.
4. **Fijá** `DIF-27` y `DIF-25` (··· → Fijar en el perfil).
5. 19:05 · las seis historias `DIF-26`, en orden. En la 1 poné la pegatina de **encuesta** en el
   hueco, con los cuatro nombres; en las otras cinco, la de **enlace** (los enlaces están en
   `salida-textos.md`).
6. Guardá las seis en la destacada **Jugá**, con su ficha. Creá **Bichos**, **Redondopedia** y
   **Lo nuevo** con sus fichas, aunque arranquen con una historia sola: la 1.

**X**

1. 19:00 · el hilo `DIF-22`: el primer tuit con el video `DIF-27` y cada respuesta con la ficha de
   su jugador. **Fijá el primero.**
2. 19:10 · desde **tu cuenta personal**, citá el primer tuit con el texto de `DIF-23`. Es la única
   vez que la cuenta personal habla del sitio en nombre del sitio.
3. `DIF-16` sale también en X ese día, suelto, después del hilo (está en el calendario).

## Después: las primeras semanas

Primero, los cuatro jugadores jugando su juego (`DIF-04`); después vuelve la rueda de `DIF-02` con los
borradores que ya estaban (ninguno se había publicado: se corrieron de fecha, no se reescribieron).

| Fecha | ID | Qué |
|---|---|---|
| sáb 21/11 | `DIF-28` | Barbazul juega a *Adiviná el tema* |
| mar 24/11 | `DIF-29` | El cordero juega a *Sacalo por la letra* |
| jue 26/11 | `DIF-30` | El perro juega a *Preguntas ricoteras* |
| sáb 28/11 | `DIF-31` | La drácula juega a *¿Qué tipo de ricotero sos?* |
| mar 01/12 | `DIF-17` | Reel *El duelo* (lobo y cordero) |
| jue 03/12 | `DIF-14` | Reel *Sacalo por la letra* |
| sáb 05/12 | `DIF-12` | Cartel *Adiviná la tapa* |
| mar 08/12 | `DIF-11` | Cartel *¿Qué tipo de ricotero sos?* |
| jue 10/12 | `DIF-13` | Reel *La escalera* (Adiviná el tema) |
| sáb 12/12 | `DIF-15` | Reel *Bestiario redondo* |
| mar 15/12 | `DIF-10` | Cartel *Te alcanza una décima* |

Cada reel que sale en el muro va también a historias el mismo día (compartir al historial),
y la historia se guarda en la destacada que le toca: un juego en **Jugá**, una bestia en
**Bestiario**. Es lo único que se hace a mano cada vez, y lleva diez segundos.

## Por qué así

- **Un día de víspera, no tres.** El usuario pidió la expectativa más corta: un cartón, un día, y
  el nombre a la vista.
- **El fichín y no un catálogo.** El sitio ya es un fichín (`D-41`); la salida lo muestra en vez
  de enumerar juegos.
- **Sin temas de la banda en el reel de salida.** Los reels con temas (`DIF-13`, `DIF-14`) corren
  el riesgo de que Instagram silencie el audio; el de la salida suena a salón.
- **Nada pide nada.** La encuesta no pide: juega.

## Si cambia algo

Se cambia `salida.json` y se corre `npm run redes -- salida` (reimprime todo y rehace la
hoja de textos; con un filtro, por ejemplo `npm run redes -- salida jugador-historia`, solo
esas piezas). El reel, con `npm run reels -- fichin DIF-27` (necesita `NAVEGADOR` y `FFMPEG`,
ver `motor.mjs`); lee los jugadores del mismo `salida.json`.
`src/lib/difusion/salida.test.ts` mira los topes de cada red, los ids, que cada jugador sea una
bestia con retrato y que su juego exista;
`voz.test.ts` lee todos los textos.

Si el día se corre, se corre todo junto: `dia` y la fecha del adelanto en `salida.json`, y las fechas de
`DIF-16` y `DIF-27` en el calendario.

# REV-27 — Alien Duce invaders, ronda 3 (enmienda de `D-96`)

**Revisó:** `revisor`, con contexto fresco, el 2026-12-21 y el 22.

**Qué se revisó:** el commit `d332168` (paradas, bondi que pasa, curva, vibración, sonidos y marcador angosto), contra `D-96` con sus
enmiendas, `US-13`, `BR-41` a `BR-45`, `UX-41`, `CNT-43`, las reglas de diseño, voz y código, y
`Docs/SUGERENCIAS/invaders-ronda-3-paradas-y-bondi.md`.

**Cómo se midió:** con scripts que importan `mundo.ts` y `piloto.ts`, fuera del repo, en
`C:\Users\santi\AppData\Local\Temp\claude\s\814226273234\scratchpad\revision\` (`a.ts`, `b.ts`, `c.ts`). Se corren desde la raíz
del worktree con `node --experimental-strip-types <script> <modo>`. No se tocó el repo.

**Cómo se pasa al papel:** `revisor` no tiene con qué escribir (`D-12`). Lo pega el hilo principal.

## Veredicto

**Ninguno bloquea. Dos son mayores y tres menores.** Las reglas nuevas andan. Lo que no se sostiene es la calibración: el que
no esquiva le gana al jefe cerca de la mitad de las veces, y la curva sigue pegando el salto en Drogocop.

## Hallazgos

| ID | Severidad | Dónde | Qué | Estado |
|---|---|---|---|---|
| `FIND-180` | mayor, no bloquea | `src/lib/invaders/mundo.test.ts:438` | El que apunta y no esquiva le gana al jefe cerca de la mitad de las veces. El test que dice lo contrario prueba un solo recorrido, y vaciar las paradas lo mantiene en verde. | Abierto |
| `FIND-181` | mayor, no bloquea | `src/data/invaders.json`, `Docs/DECISIONES.md` | La curva no "sube pareja": Drogocop sigue siendo el salto y después afloja. La propuesta a `producto` no cuenta que la cadencia se repite. | Abierto |
| `FIND-182` | menor, no bloquea | `src/styles/bondi.css:153`, `src/lib/invaders/mundo.ts:104` | El cartel de aviso cae justo encima de la franja por donde pasa el bondi. | Abierto |
| `FIND-183` | menor, no bloquea | `src/lib/invaders/mundo.ts:629-631`, `src/scripts/partida-invaders.ts:470-484` | Si el golpe al bondi es el quinto seguido, el aviso de la racha se pisa y no vuelve en toda la partida. | Abierto |
| `FIND-184` | menor, no bloquea | `src/lib/invaders/mundo.ts:400`, `:413`, `:1074` | Si limpiás la oleada con el bondi en pantalla, desaparece de golpe en medio del cielo. | Abierto |

### `FIND-180` — el jefe se gana sin esquivar

**Criterio:** `D-96`, enmienda del jefe (2026-12-21), Calibración: «El que apunta y no esquiva pierde las tres naves en el último tramo».
Toca también `US-13` criterio 4.

**Corrido:**
- Con las paradas rotas nada del jefe usa el azar. Treinta semillas dieron **un solo final**, así que probar más semillas repite la misma partida.
- Cambiando solo dónde arranca la nave (29 posiciones, tres naves, el jefe recién llegado), `c.ts x`:

| Paradas | Sin abolladuras | Con siete abolladuras |
|---|---|---|
| Rotas | gana 11 de 29 | gana 21 de 29 |
| Al 5 % | gana 16 de 29 | gana 18 de 29 |
| Enteras | gana 15 de 29 | gana 19 de 29 |

- Jugando las siete oleadas con naves repuestas y llegando al jefe con tres: gana **20 de 40**, con las paradas en 0 % (`c.ts nat`).
- **No lo trajo la ronda 3.** El código de `8386e76` da los mismos 11 de 29. `REV-26` confirmó esa calibración con seis semillas, y tenía este mismo agujero.

**El test modificado:** el comentario «Como se llega a la final: con las paradas rotas» es cierto (el piloto llega con 0 % en seis de seis).
Pero el test sigue valiendo solo para ese recorrido. Con las paradas enteras, el que no esquiva ganó 49 de 60 semillas (`a.ts jefe`).

**Atenuante:** en una partida normal el que no esquiva no llega al jefe. Lo afirma otro test, que pasa.

### `FIND-181` — la curva no sube pareja

**Criterio:** `D-96`, enmienda de la ronda 3, punto 3 («La curva sube pareja»); `US-13` criterio 4 («disparan más seguido»); `BR-42`
(por oleada sube la cadencia).

**Corrido**, el que no esquiva, 100 semillas, naves repuestas (`b.ts curva 1`):

| Oleada | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|
| Naves rotas | 0,81 | 1,67 | 1,59 | **3,93** | 3,27 | 3,69 | 3,26 |
| Error estándar | 0,10 | 0,17 | 0,16 | 0,29 | 0,22 | 0,25 | 0,22 |
| Balas por segundo | 1,15 | 1,37 | 1,62 | **2,68** | 2,08 | 2,10 | 2,43 |

- De la tercera a la cuarta las naves rotas se multiplican por 2,5, y después no suben. En la quinta tiran menos seguido que en la cuarta.
- Mejoró contra la ronda 2 según los números de la enmienda (0,9 a 4,6). El problema que decía resolver sigue, más chico.
- Los números de la propia enmienda tampoco suben: 3,8 · 3,9 · 3,4 · 3,7. Con 24 semillas son compatibles con los míos, salvo por el ruido.
- Medido por minuto sí se acerca a lo prometido: 2,7 · 5,3 · 4,8 · 9,4 · 9,9 · 8,8 · 12,5.

**Leído:** `cadencia` antes bajaba en todas (72 · 62 · 54 · 46 · 42 · 40 · 26). Ahora se repite de la 3 a la 4 (36) y de la 5 a la 6 (28). El
test acepta el empate porque compara con `<=`. La propuesta solo le cuenta a `producto` que las tres primeras aprietan más.

### `FIND-182` — el aviso tapa al bondi que pasa

**Criterio:** `D-96`, enmienda de la ronda 3, punto 2: el bondi es un blanco que se decide tirar o no.

**Leído y calculado, no visto en pantalla:** el aviso va a 8 px del borde y mide unos 27 px de alto con su borde. A ×2 tapa más o menos de la
fila 4 a la 17 del área. El bondi ocupa de la 5 a la 16. Dura 2 s y el bondi cruza en 4,5 s.

- Si te rompen una nave con el bondi cruzando, «Te tocaron…» lo tapa en el centro.
- El aviso `AVISOS.abolla` tapa la huida con humo, que es la respuesta visible al golpe.
- A ×3 lo tapa en parte.

### `FIND-183` — el aviso de la racha se pierde

**Criterio:** `D-96`, enmienda del 2026-12-19, punto 1: «La regla se dice una vez por partida, cuando la racha sube por primera vez».

**Corrido** (`b.ts bordes`): con racha 4, darle al bondi deja `eventos = ['racha', 'abolla']` en el mismo cuadro.

**Leído:** la isla llama a `avisar` dos veces seguidas. En pantalla queda solo «Lo abollaste para la final.» y `rachaDicha` ya quedó en
`true`. El lector recibe los dos textos en el mismo instante, así que probablemente lea solo el último. Es poco frecuente: el piloto
explica la racha a los 2 o 3 s y el primer bondi sale a los 7 s.

### `FIND-184` — el bondi se esfuma en el cambio de oleada

**Criterio:** `D-96`, enmienda de la ronda 3, punto 2 («pasa de lejos»), y lo que promete `mundo.ts:608` («cruza y se va»).

**Corrido** (`b.ts bordes`): limpiando con el bondi en x = 20, desaparece en x = 59. Si ya le habías dado, en x = 138. Los 56 cuadros del
cambio no le alcanzan para salir, y `armarOleada` lo borra. En las seis partidas del piloto no pasó: es un caso de borde.

## Sin hallazgos

**Corrido:**
- **Tests del juego:** 59 de 59.
- **Determinismo:** repetir la traza del piloto da el mismo mundo, campo por campo, en seis de seis semillas.
- **Una vez por oleada:** el bondi asomó una vez en cada una de las siete, en las seis partidas, y nunca con el jefe.
- **El piloto gana** seis de seis. Tardó entre 2:22 y 2:40; la enmienda dice 2:30 a 2:41. Sigue dentro de `US-13` criterio 3.
- **Desgaste de las paradas:** 44 %, 30 % y 12 %, contra 44 %, 26 % y 10 % de la enmienda.
- **Rincón contra el jefe:** quieto y tirando, en 71 posiciones con 20 semillas y paradas enteras, no gana nunca, ni con siete abolladuras.

**Leído:**
- **Tramos del jefe:** con siete abolladuras llega con 17 de vida, todavía en el primero, y `curva.ts` acusa si se saltea uno. Ese tramo dura entonces un solo golpe.
- **No se puede aguantar para siempre:** el jefe baja en cada borde y termina invadiendo.
- **Entre fases:** no quedan tiros en vuelo, y el reinicio limpia los tres avisos.
- **Vibración:** respeta el movimiento reducido y no falla donde no existe.
- **Marcador:** ocultar las navecitas no le saca nada al lector, porque el `aria-label` ya dice las vidas. Los selectores nuevos ganan por especificidad.
- **Pintor:** las paradas enteras suman 108 `drawImage` de 2 × 2 por cuadro. Es poco, pero no se midió en un teléfono.
- **La propuesta:** no dice nada falso. Calla lo de la cadencia (`FIND-181`).

## Diferidos

- **Tres reglas nuevas sin test que las cuide.** Se rompieron en una copia y los 17 tests del tema siguieron en verde:
  - que el Zumba arrase las paradas;
  - que el bondi se borre al cambiar de fase;
  - que siga andando durante el cambio.
- **Darle al bondi puede restar puntos.** Sin racha paga 100, y el golpe que le ahorra al jefe vale 200 con el ×4.
- **El cuerpo del bondi jefe** pisa las paradas sin romperlas en el último escalón antes de invadir. Solo el Zumba las arrasa.

## Lo que no se pudo verificar

- Nada en pantalla: no se levantó el sitio. El solapamiento de `FIND-182` y el ancho del marcador son lectura de CSS.
- El costo por cuadro, la vibración y los sonidos en un teléfono de verdad.
- Quedarse quieto durante las siete oleadas: esa medición se cortó por tiempo. Solo se midió contra el jefe.
- La dificultad con gente.

## Siguiente

- **Hilo principal:** `FIND-180` (el test y la calibración), `FIND-182`, `FIND-183` y `FIND-184`.
- **`producto` con el hilo principal:** `FIND-181`, corregir la curva o lo que dice la enmienda, y sumar la cadencia a la propuesta.
- **`experiencia`:** dónde va el aviso cuando pasa el bondi (`FIND-182`).

---

## Cierre, escrito por el hilo principal (2026-12-22)

Todo lo de arriba es el informe de `revisor` sobre `d332168`, textual. Esta sección no es suya, y **los arreglos no volvieron a
pasar por `revisor`.**

- **`FIND-180`, arreglado:** el jefe anda más rápido en los tres tramos (0,6 · 0,9 · 1,2; antes 0,5 · 0,7 · 0,95). Con las
  paradas rotas, el que no esquiva gana 0 de 71 llegadas sin abolladuras y 2 de 71 con siete. Jugando las siete oleadas con
  naves repuestas, 0 de 40. El test prueba ahora 58 llegadas.
- **`FIND-181`, arreglado:** con 100 semillas, 0,8 · 1,7 · 1,6 · 2,6 · 3,5 · 4,2 · 4,1 naves rotas. La cadencia baja en las siete y
  hay un test que lo pide. La segunda y la tercera quedan iguales, y la sexta y la séptima también.
- **`FIND-182`, arreglado:** el aviso va abajo, sobre la vereda. Mirado en el navegador a 320 y 375 px.
- **`FIND-183`, arreglado:** `avisos.ts` saca un aviso por cuadro, y el que no salió no queda como dicho. Con test.
- **`FIND-184`, arreglado:** el bondi termina de cruzar. En la última oleada acelera y se va antes de que entre el jefe. Con test.
- **Diferidos:** hay test para el Zumba que arrasa y para el bondi durante el cambio. Darle al bondi paga 200, así no resta. El
  cuerpo del bondi jefe rompe las paradas que pisa.

# Alien Duce invaders, ronda 3: las paradas y el bondi que pasa

- **De:** hilo principal, 2026-12-21. **Para:** `producto` (`US-13`), `experiencia` (`UX-41`) y `contenido` (`CNT-43`).
- **Por qué:** la enmienda de `D-96` del 2026-12-21 («las paradas, el bondi que pasa y una curva pareja»). Está
  construido en la rama `worktree-matamarcianos` (PR #124).

## Para `producto`

- El piso suma dos piezas que `US-13` no nombra: las paradas y el bondi que cruza el cielo.
- `BR-41`: el puntaje suma lo que vale darle al bondi. No cuenta como bicho abajo.
- `BR-42`: las tres primeras oleadas aprietan más que antes, sin bichos que se salgan de la fila. La cadencia baja en las
  siete: 50 · 42 · 36 · 34 · 28 · 26 · 22. Drogocop tira de a una ráfaga por vez.
- El jefe anda más rápido que en la ronda 2 (`REV-27`, `FIND-180`).

## Para `experiencia`

- `UX-41` §2: las paradas ocupan la fila 10 del área, a los costados. El centro, donde arranca la nave, queda libre.
- El bondi pasa por la franja de arriba de la formación, unos cuatro segundos. Si le das, se va rápido y echando humo.
- El aviso corto pasó de arriba del área a la vereda, abajo de la nave: arriba tapaba al bondi que cruza (`FIND-182`).
- La nave rota hace vibrar el teléfono 60 ms, y con movimiento reducido no.
- El marcador se desbordaba en un teléfono con el `×4` y una marca de cinco cifras. Hasta 420 px de ancho las vidas van
  solo con el número, sin las navecitas (`UX-41` §2 pide las dos cosas).
- El lector de pantalla no anuncia el bondi que pasa ni cuánto queda de las paradas. Falta decidir si hace falta.

## Para `contenido`

- Los controles, a pedido del usuario (2026-12-22): *"faltaria un tutorial no? o un textito simple para aclarar los
  controles?"* y *"que sea diferente para desktop y celu"*. Van en la tarjeta de «Jugá» y cada aparato ve solo los suyos.
  - `PORTADA.dedo`: «Corré el dedo por la tira de abajo para moverte. Mientras lo apoyás, disparás.»
  - `PORTADA.teclas`: «Flechas para moverte, espacio para disparar y P para parar.» Se fue la línea de abajo de la página.
- `AVISOS.abolla`: «Lo abollaste para la final.» Una vez por partida, la primera que le das.
- `AREA`, para el lector: ahora nombra las dos paradas.

# Los cuatro modos de "Adiviná la tapa"

> De: hilo principal. Para: `experiencia` (`UX-13`) y `contenido`. Fecha: 2026-12-21.
> Origen: `D-102`, pedido del usuario.

## Para `experiencia`

`UX-13` describe el juego como un solo modo, el zoom. Desde `D-102` ese es el modo **detalle**, uno
de cuatro. Falta que la ficha:

1. Nombre los otros tres (imprenta, remolino, colores) y su orden de dificultad.
2. Corrija §2, *"Ninguna tapa se muestra entera, en ningún nivel"*: en la imprenta se muestra entera,
   con el título bajo cinta. La regla de §1, que no se gane leyendo, sigue en pie.
3. Adopte `src/data/tapa-cintas.json` como adoptó los diez encuadres. Al cambiar una ficha de
   `public/tapas/` hay que volver a mirar la cinta: ningún test ve si el título se asoma.

## Para `contenido`

Las palabras de los modos las puso el hilo principal en `src/lib/tapa/copy.ts` (`MODOS_COPY`,
`otraTinta`, `sinTinta`, `otroModo`), con `CNT-02` y `CNT-14` de vara. Falta leerlas y adoptarlas
en la `CNT-XX` que este juego todavía no tiene.

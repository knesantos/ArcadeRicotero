# Para `contenido`: los textos de las cinemáticas del bondi

**De:** hilo principal · **Fecha:** 2026-12-09 · **Decisión:** `D-94` (enmienda) · **Tarea:** `T-540`

"Último bondi a Finisterre" ahora cuenta una historia entre cuadra y cuadra: catorce planos, cada uno
con una sola línea. Las escribió el hilo principal y no tienen el visto de `contenido`.

## Dónde están

`src/lib/bondi/copy.ts`, en `CINE.planos`, más los dos botones (`CINE.seguir`, `CINE.pasar`), los
nombres de las dos cuadras nuevas (`CUADRAS`) y el titular del final (`FINAL.titulo`). `voz.test.ts`
ya los audita a máquina, y `cine.test.ts` pide que cada línea se lea en lo que dura su plano y que no
pase de dos renglones de celular (66 letras).

## Lo que le pido a `contenido`

1. **Leerlas con el oído de `voz-ricotera.md`.** Están pensadas como acotación (registro 1 sin
   promesa): segunda persona, una imagen física, no explican. Tres hacen además el trabajo de decir
   cómo se juega (el reloj, el gualicho y los naipes, el bondi): ahí la línea nombra más de lo que
   canta, a propósito.
2. **Mirar que ninguna cite la letra.** Son texto propio; el tema suena, no se transcribe. Y ninguna
   habla en nombre de la banda ni de nadie.
3. **El final.** La última línea es la que carga el pedido del usuario (*"con su nuevo amor pero no
   pudiendo olvidar"*). Si hay una mejor, es esa la que vale la pena cambiar.

4. **Anotarlo en el mapa de derechos (`CNT-01`).** El juego ahora sirve «Gualicho» entero
   (`public/audio/temas/gualicho.mp3`): el mp3 lo trajo el usuario, bajado del audio oficial
   publicado por la banda. Es el mismo caso que el nivel 2 de `D-22`/`D-23`, pero es el primer tema
   entero que de verdad está en el sitio.

5. **Lo que sumó `T-549` (2026-12-19).** Cuatro planos más, `rama`, `corte`, `chancho` y `rafaga`; los
   nombres de `BON-06` a `BON-09`; y el aviso `viento` ("Viene viento: en el salto te lleva."). Está
   todo en el mismo `copy.ts`.

## Lo que no es de `contenido`

Qué pasa en cada plano y cuánto dura está en `src/lib/bondi/cine.ts` y lo decidió el hilo principal
(`D-94`, enmienda). Si una línea pide otro dibujo, se anota acá y se cambia allá.

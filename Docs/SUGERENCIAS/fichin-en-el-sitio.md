# Sugerencia: el fichín también en el sitio

> De: hilo principal (rueda de `difusion`, `DIF-04`). Para: `experiencia` (`UX-`), con el circuito de
> `diseno-marca.md` (primero el lienzo). Fecha: 2026-11-16.
> Pedido del usuario: *"Que varias cosas usen este concepto de fichín. Y extenderlo también a la página."*

## Por qué hace falta pensarlo y no pegarlo

`D-41` ya dice que el sitio es un fichín, pero hasta hoy eso solo se ve adentro de Skayboy y Poligirl:
el mueble serigrafiado y el tubo en pixel. El portal es una casetera (lado A, lado B) y las pantallas de
juego son imprenta. Meter el fichín en todo no es la idea: el pixel sigue **adentro de un tubo**, y la
imprenta afuera. Lo que se propone son cuatro lugares donde la máquina ya está implícita, de menor a
mayor.

## Cuatro piezas, en el orden en que las haría

1. **JUEGO LIBRE en el portal.** Un sello en la cabeza de la home, al lado del nombre: «JUEGO LIBRE ·
   SIN FICHA», en el oro del foco (`--acento-2`). Es la bajada del portal (*los molinetes van abiertos*)
   dicha como máquina, y es lo que la gente ya vio en las redes. Chico, impreso, sin pixel. **Es el que
   haría primero**: une las redes con el sitio en la primera pantalla y no toca ningún juego.
2. **¿OTRA FICHA?** Al final de cada partida, el botón de volver a jugar como en el salón: «¿Otra
   ficha?» con una cuenta regresiva de 9 a 0 que **no hace nada al llegar a cero**: no echa a nadie, es
   solo el gesto. Toca los resultados de los diez juegos; conviene un componente común.
3. **Elegí jugador, en serio.** Antes de la primera partida, elegir con qué bestia jugar. La bestia
   aparece en el resultado y en la tarjeta para compartir. Se guarda en `localStorage`, sin cuenta.
   **Es un molinete si se vuelve obligatorio**: tiene que poder saltearse, y el que no elige juega igual.
   Necesita `producto` (¿es parte de la v1?) y `arquitectura` (dónde vive la elección).
4. **Modo demo en el portal.** Si la home queda quieta un rato, la casetera se apaga y aparece la
   máquina en demo, como en el reel. Es la más vistosa y la más cara: un tubo nuevo en la home. Va al
   final, si las otras tres funcionan.

## Lo que no se propone

- Una tabla de récords. Aunque fuera solo del teléfono, empuja a competir, y el alcance deja afuera el
  ranking (`CLAUDE.md` §1).
- Pasar a pixel lo que hoy es imprenta. `D-41` no se toca.

## Para decidir

La pieza 1 se puede hacer en una ráfaga: lienzo (hoja 08, el sello), `tokens.css` si hace falta (no
debería: es `--acento-2` sobre `--fondo`, ya testeado), el componente y la verificación. La 2 es una
ráfaga para el componente común y otra para colgarlo de los diez juegos. La 3 y la 4 son ciclo.

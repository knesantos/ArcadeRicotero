# «Un pacman en el Savoy» ya está construido: lo que falta de cada rol

**De:** hilo principal · **Fecha:** 2026-12-23 · **Decisión:** `D-112`

Se construyó por pedido directo del usuario, sin pasar antes por una historia. Está en
`/juegos/un-pacman-en-el-savoy/`, rama `worktree-pacman-savoy`.

## Para `producto`

1. Sacar `IDEA-07` de `PRD-backlog-ideas.md` y escribir `US-14`. Lo que hay: siete pisos (el usuario pidió cinco como
   mínimo), tres vidas, una ficha extra a los 5000 puntos, y seguir desde el piso donde quedaste sin anotar marca.
2. `BR-15` pide adoptar un motor genérico. Es la segunda vez que no conviene (la primera fue `D-94`): el motor propio es
   chico y se juega solo en los tests. Convendría que la regla lo admita.

## Para `experiencia`

1. La cruz de mando (`.savoy-cruz`) es un componente nuevo: tres veces `--toque-min` de alto, se apoya el dedo y se lo
   corre, y la flecha apretada se llena. Si otro juego la necesita, conviene subirla a `bondi.css`.
2. En pantallas de hasta 30rem el mueble va de borde a borde, para que el laberinto entre más grande.

## Para `contenido`

Leer `src/lib/savoy/copy.ts`: los siete versos citados contra el cancionero, y los siete rótulos del ascensor.

## Para el lienzo

Las tintas `--sv-*` de `tokens.css` entraron primero al código, como las de Toxi Taxi. Falta pegarlas en la hoja 14 (el
pixel del fichín).

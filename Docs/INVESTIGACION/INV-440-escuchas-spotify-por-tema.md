# INV-440 — escuchas de Spotify por tema (kworb, página "songs")

> Ficha pedida por el hilo principal para `D-99` (la dificultad combina recitales y escuchas).
> Consume: `RES-51` (INV-25), `RES-20` (los 105 temas), `D-45` (el mismo método con setlist.fm).
> **Escrita por `investigador`; pegada por el hilo principal**, porque el rol es de solo lectura.

---

## RES-440 — kworb sí publica streams totales por tema, y cubre 104 de los 105

Consultado el **2026-12-18** y cotejado el **2026-12-21** (abajo). Rótulo: **dato citado de tercero** (no oficial de Spotify, no
verificable contra Spotify). No es leyenda: es un número con fuente y fecha, pero es de kworb y
el sitio tiene que decirlo.

- Fuente: https://kworb.net/spotify/artist/6byQKddO1b34lXC2ZEjehQ_songs.html
- Qué es: tabla de **116 filas** con streams totales acumulados por tema, de mayor a menor. Se
  miró la página pública; no se bajó nada con un bot ni se usó la API.
- Cobertura de los 105 del banco: **104 con número. Falta `pianito-jam`**, que no aparece en la tabla.
- Las 12 filas restantes son versiones **"- En Vivo"** (11 con par de estudio, más "El Blues del
  Noticiero - En Vivo"). No se eligen; van como nota.
- Fecha del dato: la página de canciones dice **"Last updated: 2026/12/18"** (leído el 2026-12-21).

### Corrige a RES-51 sobre kworb

`RES-51` decía que kworb "no cubre el catálogo completo" y lo rotulaba leyenda. **Eso valía para
la página principal del artista**, que solo suma el paso de cada tema por el top 200 (lista 51
temas) y lo avisa ella misma. **La página `_songs` es la de totales completos** y cubre 104 de
105, también los oscuros: el más bajo del banco es *Invocación*, con 2.445.381. `RES-51` queda
vigente en lo demás: la API sigue sin playcount ni popularity, y la cláusula de `RES-26` no
cambia, porque acá no se usa la API.

### Salvedades

1. **La tabla no dice de qué disco es cada fila.** La copia anotada es el disco de estudio al que
   pertenece el tema según el banco (`RES-20`); la fila tomada es la que lleva el título sin
   "- En Vivo". Si kworb agrupó copias de recopilados, la página no lo aclara. **No verificado.**
2. **Las versiones en vivo no se suman**: quedan como nota (cifras del 2026-12-21). Todo un palo
   2.974.057 · Barbazul 2.699.254 · Unos pocos peligros 2.570.650 · Nuestro amo 2.207.730 · Vamos
   las bandas 2.114.852 · La parabellum 2.063.021 · Yo no me caí 1.693.796 · Héroe del whisky
   1.490.151 · Maldición 1.441.394 · El blues del noticiero 1.392.825 · Rock para los dientes
   1.217.728 · Criminal mambo 1.093.712.
3. **La primera lectura (12-18) llegó resumida por la herramienta y estaba mal.** El 2026-12-21 se
   bajó la página y se leyó la tabla fila por fila: **ninguno de los 104 números coincidía**; todos
   estaban entre 0,15 % y 0,47 % por debajo, como de una copia vieja. Se cargaron los de la tabla.
   Cambian de puesto dos pares vecinos (Me matan Limón ↔ Música para pastillas, Divina TV Führer ↔
   Cruz diablo) y ningún tema cambia de nivel en ningún juego.
4. **open.spotify.com no sirve**: el HTML llega sin lista de temas ni contadores (carga por script).
5. Totales por disco en kworb (contexto, página de álbumes, 2026/12/14): La mosca y la sopa
   548.440.510 · Oktubre 333.744.686 · Lobo suelto 301.379.718 · Gulp! 257.132.946 · Bang Bang
   252.088.734 · Baión 238.182.156 · Cordero atado 221.342.467 · Luzbelito 208.192.814 · Momo
   sampler 126.963.735 · Último bondi 60.776.330.
6. Los números son **acumulados históricos**: no miden velocidad.

### La frase que el sitio puede escribir sin mentir

"Reproducciones en Spotify según kworb.net, a diciembre de 2026." Dato citado de un tercero, no de Spotify.

### Los números

Cargados en `src/data/spotify.json` (`CTR-21`). Sin número: `pianito-jam`, que no figura en la
tabla (probablemente no está suelto en Spotify; **no verificado**).

## Sin resolver

- Si alguna fila de kworb suma copias de recopilados al disco original.

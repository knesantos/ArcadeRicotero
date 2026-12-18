# INV-420 — escuchas de Spotify por tema (kworb, página "songs")

> Ficha pedida por el hilo principal para `D-98` (la dificultad combina recitales y escuchas).
> Consume: `RES-51` (INV-25), `RES-20` (los 105 temas), `D-45` (el mismo método con setlist.fm).
> **Escrita por `investigador`; pegada por el hilo principal**, porque el rol es de solo lectura.

---

## RES-420 — kworb sí publica streams totales por tema, y cubre 104 de los 105

Consultado el **2026-12-18**. Rótulo: **dato citado de tercero** (no oficial de Spotify, no
verificable contra Spotify). No es leyenda: es un número con fuente y fecha, pero es de kworb y
el sitio tiene que decirlo.

- Fuente: https://kworb.net/spotify/artist/6byQKddO1b34lXC2ZEjehQ_songs.html
- Qué es: tabla de **116 filas** con streams totales acumulados por tema, de mayor a menor. Se
  miró la página pública; no se bajó nada con un bot ni se usó la API.
- Cobertura de los 105 del banco: **104 con número. Falta `pianito-jam`**, que no aparece en la tabla.
- Las 12 filas restantes son versiones **"- En Vivo"** (11 con par de estudio, más "El Blues del
  Noticiero - En Vivo"). No se eligen; van como nota.
- Fecha del dato: la página de álbumes (`..._albums.html`) dice "Last updated: 2026/12/14". La de
  canciones no mostró fecha: se asume la misma actualización, **no verificado**.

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
2. **Las versiones en vivo no se suman**: quedan como nota. Barbazul 2.694.521 · Unos pocos
   peligros 2.569.302 · Nuestro amo 2.205.018 · Vamos las bandas 2.113.292 · La parabellum
   2.060.380 · Yo no me caí 1.691.874 · Héroe del whisky 1.488.080 · Maldición 1.439.936 · Rock
   para los dientes 1.216.129 · Criminal mambo 1.092.469 · Todo un palo 2.966.910.
3. **La lectura llegó resumida por la herramienta, no cruda**: puede haber un dígito mal
   transcripto. Conviene una pasada de ojo sobre los temas que quedan en el borde de un tercio.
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

- La fecha exacta de la página `_songs`.
- Si alguna fila de kworb suma copias de recopilados al disco original.
- Una pasada de ojo de los números contra la página en vivo (salvedad 3).

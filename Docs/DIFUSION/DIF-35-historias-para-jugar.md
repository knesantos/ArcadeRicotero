# DIF-35 · Cuatro historias para jugar en Instagram

Pedido del usuario (2026-12-20): *"hacé 4 historias para jugar en instagram, un adiviná el tema, uno del verso y
otro de adivinar la tapa"*. La cuarta cierra con las respuestas y el enlace al sitio.

Las imprime `scripts/redes/historias-juga.mjs` en `public/redes/historias/` (1080x1920). Cada una deja libre el
hueco de la pegatina: **no se dibuja la pegatina**, se pone en Instagram. Arriba y abajo quedan libres los 250 y
340 px que tapa la aplicación.

Se suben en este orden, las cuatro el mismo día, y se guardan en la destacada **Jugá**.

## 1 · Adiviná el tema · `1-tema.mp4` (16 s, con sonido)

Suena la escalera del juego: 0,1 s, 0,5 s, 2 s y 4 s del arranque, con silencio entre escalón y escalón. Nunca
dice el nombre.

Pegatina **Prueba** (quiz), en el hueco de abajo:

- Pregunta: `¿Qué tema es?`
- Opciones: `Ropa sucia` · **`Vencedores vencidos`** (la correcta) · `Mi perro dinamita` · `Rock para los dientes`

Los distractores son de acá, no de un banco: el de "Adiviná el tema" no tiene opciones.

## 2 · Completá la letra · `2-verso.jpg`

*Esa estrella era mi lujo*: «Mordí el ___ una vez más». Ítem `CL-267` de `letra.json`, estado `listo`.

Pegatina **Prueba**:

- Pregunta: `¿Qué palabra falta?`
- Opciones: `único` · `esclavo` · **`anzuelo`** (la correcta) · `licor`

## 3 · Adiviná la tapa · `3-tapa.jpg`

El recorte del juego, nunca la tapa entera. Ítem `TP-004` de `tapa.json` (dificultad media).

Pegatina **Prueba**:

- Pregunta: `¿De qué disco es?`
- Opciones: **`Un baión para el ojo idiota`** (la correcta) · `Gulp!` · `Oktubre` · `¡Bang! ¡Bang!... Estás liquidado`

Ojo: la pegatina de Instagram corta las opciones largas. Si *¡Bang! ¡Bang!... Estás liquidado* no entra, va
`¡Bang! ¡Bang!`.

## 4 · Las respuestas · `4-cierre.jpg`

Las tres respuestas a la vista, para el que pasó de largo, y abajo el hueco de la pegatina **Enlace**:

- URL: `https://fichinricotero.com.ar/`
- Texto de la pegatina: `Jugá entero`

## Para rehacerlas

```
NAVEGADOR=<chrome-headless-shell> FFMPEG=<ffmpeg> node scripts/redes/historias-juga.mjs
```

Con `BORRADOR=1` el hueco de la pegatina se ve punteado; con `SOLO_FOTOS=1` saca también las cinco caras del video
sueltas. Para cambiar el tema, el verso o la tapa: las constantes `TEMA`, `VERSO` y `TAPA` de la cabecera del script
(verso y tapa tienen que estar `listo` en su banco, o el script no arranca).

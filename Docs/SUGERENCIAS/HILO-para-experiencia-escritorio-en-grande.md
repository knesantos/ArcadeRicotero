# Para `experiencia`: el escritorio en grande (`D-107`)

**De:** hilo principal · **Fecha:** 2026-12-21 · **Estado:** pendiente

El usuario pidió que en la computadora los juegos usen todo el espacio y se lean en grande, porque en streams
se veían chicos. Ya está en el código (`src/styles/escritorio.css`). Falta que las hojas lo digan:

| Hoja | Qué quedó viejo |
|---|---|
| `UX-35` | El tablero de 38 rem y la carátula de 19: ahora son 62 y 15 rem, con el cuerpo base creciendo de 16 a 36 px. El "no agrandamos el teléfono" queda reemplazado por `D-107` |
| `UX-10` | Los anchos de la hoja desde 64 rem, y qué va en cada columna juego por juego |
| `UX-28` §5 | Los escalones ×5 (1600 × 900), ×6 (1840 × 1040), ×7 (2080 × 1190) y ×8 (2320 × 1330), y la columna de teclas de 180 px |
| `UX-24` §3 | La lista del buscador abre para abajo desde 64 rem; en el teléfono sigue para arriba |

También falta reflejarlo en el lienzo, hojas 08 y 09 (`diseno-marca.md` pide lienzo primero; esta vez fue al revés).

**Cómo se midió:** el sitio construido, jugando cada juego a 1920 × 950, 1366 × 657, 2560 × 1300 y 375 × 812.
En ninguno hay desborde a lo ancho.

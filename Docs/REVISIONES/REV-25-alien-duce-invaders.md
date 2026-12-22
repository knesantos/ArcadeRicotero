# REV-25 — Alien Duce invaders (`D-96`, `US-13`)

**Revisó:** `revisor`, con contexto fresco, el 2026-12-18.

**Qué se revisó:** la rama `worktree-matamarcianos` contra `main`. Se miró contra estas fuentes:

- `US-13` y `BR-41` a `BR-45` (`PRD-matamarcianos.md`).
- `UX-41`, `CNT-43` y `D-96`.
- `diseno-marca.md` y `voz-ricotera.md`.

**Cómo se pasó al papel:** `revisor` no tiene con qué escribir (`D-12`). El texto lo pegó el hilo principal desde su
informe, y la columna "Estado" la agregó el hilo principal.

**Verificación corrida por `revisor`:**

- Los tests de invaders, voz, estilos y esquemas: 173 de 173 en verde.
- `npm run check`: salió con código 0.

## Veredicto

**Sin hallazgos que bloqueen.** Se cumplen los 10 criterios de `US-13`, con el matiz del 3 (`FIND-169`).

## Hallazgos

| ID | Severidad | Dónde | Qué | Estado |
|---|---|---|---|---|
| `FIND-169` | menor | `src/lib/invaders/mundo.test.ts` | Criterio 3 (dos o tres minutos, ~2:35). La cota del piloto, entre 80 y 180 s, no detectaría un juego de 1:30. | **Cerrado:** el piloto es el piso y tiene que tardar 95 s o más. |
| `FIND-170` | menor | `src/scripts/partida-invaders.ts` | Criterio 6. El sello de sonido iba oculto en la portada y en la tarjeta final. | **Cerrado:** se ve siempre. |
| `FIND-171` | menor | `src/scripts/partida-invaders.ts` | `aria-pressed` junto con un rótulo que cambia se lee contradictorio. | **Cerrado:** queda solo el rótulo. |
| `FIND-172` | menor | `src/scripts/partida-invaders.ts` | Un `aria-live` no relee un texto idéntico: la segunda pausa quedaba muda, y seguir no se anunciaba. | **Cerrado:** `decir()` vacía la región antes de escribir y la partida anuncia "Sigue la partida." |
| `FIND-173` | menor | `src/scripts/partida-invaders.ts` | Una tecla de movimiento sacaba de la pausa pero no quedaba apretada, y la barra podía mover la página. | **Cerrado.** |
| `FIND-174` | menor | `src/lib/invaders/copy.ts` | Hay textos que no están en `CNT-43` ni en `UX-41`: `PORTADA.dedo`, `SELLOS.tira`, `SELLOS.sigue`, `AREA` y los rótulos `MARCADOR.vidas`, `puntos` y `oleadaRotulo`. | **Cerrado** (2026-12-18): `contenido` ratificó los siete tal cual, en `CNT-43` §7. |
| `FIND-175` | menor | `src/scripts/tarjeta-invaders.ts` | La tarjeta muestra la última pantalla en pixel, cuando `UX-41` §3.8 pide el recorte de la tapa. Además la imagen salía un cuadro atrasada y no cantaba la línea de `CNT-43` §4. | **Cerrado:** el cuadro atrasado y la línea que canta, en código. La pantalla en pixel la dio por buena `experiencia` (2026-12-18) y la describe `UX-41` §3 punto 8. |
| `FIND-176` | menor | `src/scripts/partida-invaders.ts` | Criterio 7. Si el mp3 entero estaba declarado pero no cargaba, la partida quedaba muda. | **Cerrado:** a los cinco segundos sin tema cae al pedazo de diez segundos en vuelta. |

## Sin hallazgos

- **Controles:**
  - La tira mide 144 px y queda fuera del campo.
  - Teclado: flechas y A/D mueven, la barra dispara, P y Escape pausan.
- **Marca:** se guarda al terminar la partida, y `localStorage` tiene su `try/catch`.
- **Estados:**
  - Pausa, fin y "Jugá de nuevo" no se traban.
  - `visibilitychange` y `blur` pausan.
  - El tema se corta en el fin y se suspende en la pausa.
- **Reglas del juego:**
  - Tres vidas.
  - La invasión termina la partida.
  - El piloto limpia las siete oleadas y el torpe cae en la primera.
- **Estilo:** sin hex, sombras ni pastillas en `invaders.css`.
- **Texto:**
  - El copy coincide con `CNT-43`.
  - Voseo y ningún infinitivo.
  - Títulos de ocho palabras o menos.
- **Acceso:** nada pide cuenta ni login.

## Diferidos

- **Desvíos ya declarados:**
  - El nombre *invaders* (`D-96`).
  - La calibración con gente.
  - La tira probada con el dedo.
- **Marcador:** el `role="img"` funciona, aunque un `role="status"` propio sería más directo.

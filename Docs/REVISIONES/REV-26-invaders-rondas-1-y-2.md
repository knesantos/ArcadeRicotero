# REV-26 — Alien Duce invaders, rondas 1 y 2 (enmiendas de `D-96`)

**Revisó:** `revisor`, con contexto fresco, el 2026-12-21.

**Qué se revisó:** los commits `aaf6fad` (racha, paisajes, tiros propios) y `b01fc40` (jefe final), contra `D-96` con sus
enmiendas del 2026-12-19 y del 2026-12-21, `US-13`, `BR-41` a `BR-45`, `UX-41`, `CNT-43` y las reglas de diseño, voz y código.

**Cómo se pasó al papel:** `revisor` no tiene con qué escribir (`D-12`). Lo pegó el hilo principal desde su informe, y la
columna "Estado" la agregó el hilo principal.

## Veredicto

**Un hallazgo bloqueaba, uno era mayor y uno menor.** Los tres están cerrados en código, cada uno con su test. El cierre no
pasó por una segunda revisión.

## Hallazgos

| ID | Severidad | Dónde | Qué | Estado |
|---|---|---|---|---|
| `FIND-177` | bloquea | `src/scripts/partida-invaders.ts` | `US-13` criterio 7, `D-96` punto 2, `UX-41` §3.5. Al cortar el tema (perder o bajar al jefe), la isla lo tomaba por una falla de carga: pedía el pedazo de diez segundos y se quedaba con él en las partidas siguientes. Entró al cerrar `FIND-176`. | **Cerrado:** la regla pasó a `src/lib/invaders/fondo.ts`, sin audio y con tests. Al repuesto se pasa solo mientras el juego quiere música y el entero no la da. |
| `FIND-178` | mayor | `src/lib/invaders/mundo.ts` | `D-96` (2026-12-21) puntos 2 y 5, `BR-43`. Si una bala te tocaba en el mismo cuadro del golpe final, con una nave perdías con el jefe en cero, y con más naves caía 48 cuadros después y con un bono menos. | **Cerrado:** el golpe final se resuelve antes que las balas. |
| `FIND-179` | menor | `src/lib/invaders/mundo.ts`, `pintor.ts` | `UX-41` §4. El derrumbe destellaba 7,5 veces por segundo, el Zumba golpeado hasta 4, y ninguno miraba el movimiento reducido. | **Cerrado:** tres por segundo como mucho en los dos, y con movimiento reducido no destellan. |

## Sin hallazgos

- **Calibración de la enmienda del 2026-12-21:** la confirmó con seis semillas. El piloto baja al jefe en 22,0 a 23,6 s y el
  que no esquiva pierde en el último tramo. Después de los arreglos se repitió con tres semillas: 22,9 a 23,6 s.
- **Mundo:** no quedan tiros ni bichos sueltos entre fases, y el Zumba se alcanza en todo el recorrido.
- **Racha, paisajes, avisos, marcador y textos:** coinciden con las enmiendas y con las dos notas de `Docs/SUGERENCIAS/`.
- **Contraste y voz:** pasan.

## Diferidos

- **Cerrados de paso:**
  - Perder contra el jefe por invasión decía "Bajaron hasta la vereda.", en plural. Ahora dice "El bondi llegó a la vereda."
  - El aviso de una partida podía quedar a la vista al rejugar enseguida.
  - El test del que no esquiva pedía menos que lo que afirma la enmienda.
- **Queda abierto:** el lector de pantalla no recibe la vida del jefe ni el cambio de tramo. `UX-41` §7 no los pide, y lo
  resuelve `experiencia`.

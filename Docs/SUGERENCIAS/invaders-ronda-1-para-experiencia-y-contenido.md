# Alien Duce invaders, ronda 1: lo que hay que ratificar

- **De:** hilo principal, 2026-12-19. **Para:** `experiencia` (`UX-41`) y `contenido` (`CNT-43`).
- **Por qué:** la enmienda de `D-96` del 2026-12-19 cambió la pantalla y sumó tres textos. Ya está
  construido en la rama `worktree-matamarcianos` (PR #124).

## Para `experiencia`

| Dónde | Qué dice hoy `UX-41` | Qué hay ahora |
|---|---|---|
| §2, marcador | Cuatro datos | Al lado de los puntos aparece `×2`, `×3` o `×4` cuando la racha multiplica |
| §3.3, cambio de oleada | El juego espera ~1,5 s, con las siluetas de los que vienen | ~1,6 s: la formación entra por los costados y la nave se puede mover. Las siluetas no hacen falta |
| §3.3, rótulo | Sobre el aire del área | A la mitad del área (52 %), debajo de la formación que entra |
| §4, balas | Trazo recto y zigzag | Se suman la ráfaga (bala corta y roja) y el corazón que se mece |
| §4, impacto | Silueta clara y cuatro rayitas | Además, chispas: más cuanto más alta la racha |
| §5, fondo | La noche del plataformas | Un paisaje por oleada, con las mismas tintas |

## Para `contenido`

Los tres van en registro 3:

- `AVISOS.racha`: «Sin errar, cada bicho vale doble.» Sale una vez por partida, la primera que sube.
- `PERDISTE.racha`: «7 seguidos sin errar.» En la tarjeta del final, solo si la racha llegó a 5.
- `MARCADOR.por`: «×2». No lo lee el lector de pantalla: el `aria-label` del marcador no cambió.

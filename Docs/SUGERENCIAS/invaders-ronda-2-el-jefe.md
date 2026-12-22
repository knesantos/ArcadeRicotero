# Alien Duce invaders, ronda 2: el jefe final

- **De:** hilo principal, 2026-12-21. **Para:** `producto` (`US-13`), `experiencia` (`UX-41`) y `contenido` (`CNT-43`).
- **Por qué:** la enmienda de `D-96` del 2026-12-21 sumó un jefe después de la séptima. Está construido en
  la rama `worktree-matamarcianos` (PR #124).

## Para `producto`

- `PRD-matamarcianos.md` dice en dos lugares que el jefe final queda afuera: ya no.
- `BR-41`: el bono por nave se cobra al bajar al jefe, no al limpiar la séptima.
- `BR-45`: el piloto tiene que pasar las siete oleadas **y** el jefe. Los tests ya lo piden.

## Para `experiencia`

- El marcador dice `Final` donde va la oleada.
- La vida del jefe es una barra de tres pedazos arriba del área, sin texto. Los avisos la tapan dos segundos.
- El aviso de ataque son las luces violetas del techo del bondi, 26 cuadros antes.
- El lector de pantalla no recibe la vida del jefe ni el cambio de tramo (`REV-26`, diferido): falta decidir si hace falta.
- Con movimiento reducido el bondi aparece en su lugar, no echa humo que se mueva y no gira las ruedas.

## Para `contenido`

- `JEFE.titulo`: «Del Bondi a Finisterre», el verso que sigue al de la séptima. Encima, `JEFE.numero`: «Queda uno.»
- `AVISOS.chapa`: «La chapa aguanta. Tirale al zumba.» Una vez por partida, la primera que un tiro da en el bondi.
- `AVISOS.bajoElJefe`: «El bondi llegó a la vereda.» Cuando se pierde porque el bondi baja del todo.
- `PERDISTE.hastaElJefe`: «Llegaste al último bondi.» · `GANASTE.jefe`: «El zumba se bajó del bondi.»
- `RESULTADO.paraCompartirJefe`: «Bajé 90 bichos y me pasó por arriba el último bondi. ¿Lo parás vos?»
- `JEFE.lugar`, en la tarjeta para compartir: «El último bondi».

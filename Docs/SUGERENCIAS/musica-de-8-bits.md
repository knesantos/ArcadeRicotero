# La música de 8 bits, para `contenido` y `arquitectura`

La deja el hilo principal, 2026-12-18 (`D-101`).

**Para `contenido` (`CNT-01`, el mapa de lo que se usa):** sumar `public/audio/8bits/jijiji.mp3`. Es «Ji ji ji»
en versión de 8 bits, recortada de «Redondos en 8 Bit, Pixel Art & Chiptune Compilation!» (YouTube). Falta el
nombre del canal. Suena en «Último bondi», en «Skayboy y Poligirl» y en el reel `DIF-33`.

**Y `public/audio/8bits/motorpsico.mp3`** (2026-12-21, rama `worktree-toxi-taxi`): «Motorpsico» en 8 bits,
«MOTORPSICO - PATRICIO REY Y SUS REDONDITOS DE RICOTA ~ 8 BITS ~ Tribute», la trajo el usuario. Falta quién la
hizo. Suena en «Toxi Taxi».

**Para `contenido` (textos):** la tecla del menú de «Skayboy» pasó de «Apagá los ruidos» a «Apagá el sonido»,
porque calla también la música.

**Para `arquitectura` (`CTR-17`):** el contrato dice que «Skayboy» tiene tres efectos y nada más. Desde `D-101`
tiene además una música de fondo (`src/lib/audio/ocho-bits.ts`): un `<audio>` en vuelta enchufado al contexto
compartido, que se calla solo si el juego deja de sostenerlo en cada cuadro.

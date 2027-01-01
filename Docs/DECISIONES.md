# Decisiones — RicotaArcade

> Toda decisión que costó pensarla y que sería caro revertir. Se escribe **cuando se
> toma**, no después: la reconstrucción posterior siempre pierde las alternativas
> descartadas, que son la parte útil.

## Formato

```
## D-XX — <título en una línea>
- **Fecha:** AAAA-MM-DD
- **Estado:** propuesta | aceptada | reemplazada por D-YY
- **Contexto:** qué problema había que resolver
- **Decisión:** qué se eligió
- **Alternativas descartadas:** cuáles y por qué no
- **Consecuencias:** qué se vuelve fácil y qué se vuelve difícil por haber elegido esto
```

Estos registros usan el prefijo `D-`, **distinto** del prefijo `ADR-` que la tabla de
`Docs/IDS.md` reserva en exclusiva para `arquitectura` dentro de `Docs/ARQ/` (por
ejemplo, `ADR-01`, la vía exacta de integración con Spotify, todavía pendiente). Este
archivo registra decisiones tomadas **antes** de que hubiera un equipo trabajando —
durante la entrevista de instanciación— y decisiones de estructura del propio equipo.

---

## D-01 — Estructura de trabajo con equipo de agentes

- **Fecha:** 2026-08-19
- **Estado:** aceptada
- **Contexto:** el proyecto tiene siete frentes de trabajo independientes (alcance,
  arquitectura técnica, investigación de hechos, contenido, experiencia, revisión y
  coordinación) que no caben en una sola sesión sin perder trazabilidad.
- **Decisión:** trabajar con el roster de siete roles (`producto`, `arquitectura`,
  `investigador`, `contenido`, `experiencia`, `revisor`, `orquestador`), arquetipo
  **sitio-contenido**, un dueño por carpeta y documentación con IDs trazables. El detalle
  completo de la justificación del séptimo rol está en `Docs/EQUIPO.md`, bajo
  "Justificación del roster ampliado".
- **Alternativas descartadas:** sesión única sin equipo, descartada porque el usuario
  pidió explícitamente investigación profunda como requisito del producto, y una sola
  sesión no puede separar quien trae el hecho de quien redacta sin perder la garantía;
  roster de seis con `investigador` fusionado en `contenido`, descartado porque el mismo
  agente que necesita una pregunta difícil terminaría decidiendo si el dato que la
  sostiene está verificado, que es justo el riesgo número cuatro del brief (mitología
  repetida como hecho).
- **Consecuencias:** se gana un responsable único de que un dato sea falso y trazabilidad
  completa; se paga con un rol más compitiendo por el ruteo y la obligación de mantener
  `ESTADO.md` al día entre ráfagas.

## D-02 — Stack: Astro + TypeScript con arquitectura de islas, sin backend

- **Fecha:** 2026-08-19
- **Estado:** aceptada
- **Contexto:** el sitio es un fan site sin fines de lucro, con presupuesto de costo
  recurrente cero, que tiene que cargar rápido en un celular y donde solo los juegos
  necesitan JavaScript interactivo.
- **Decisión:** Astro + TypeScript, HTML estático por defecto y JavaScript solo dentro de
  las islas de cada juego. Contenido en JSON versionado en el propio repositorio,
  validado contra schema. Sin backend ni base de datos.
- **Alternativas descartadas:** una SPA con framework pesado (React o Vue sin islas),
  descartada porque el sitio es mayoritariamente estático y cargar todo el JS de entrada
  penaliza justo el momento de uso declarado — móvil, ratos sueltos, sesiones de dos o
  tres minutos; un CMS con backend, descartado porque contradice la restricción de costo
  cero y de "sin backend", y porque el contenido versionado en JSON ya cubre la necesidad
  de curar preguntas sin necesitar una base de datos.
- **Consecuencias:** hosting estático gratuito y despliegue simple; a cambio, todo el
  contenido vive en archivos que hay que mantener disciplinadamente contra un schema, y
  cualquier necesidad futura de cuentas de usuario o ranking global (fuera de alcance de
  la v1) exigiría repensar el stack.

## D-03 — Motor de audio híbrido: fragmentos propios + Spotify para el tema completo

> **Nota del 2026-08-19 (`/kickoff`):** la decisión del motor híbrido sigue **vigente**,
> pero el título y el texto de abajo dicen "fragmentos propios" en el sentido de material
> del usuario, y eso ya no es cierto. `D-06` cambió el origen: no hay material propio, los
> fragmentos se bajan de YouTube y se recortan. Leé "propios" acá como "alojados y
> controlados por el proyecto", en oposición a streaming de terceros, que es la distinción
> que esta decisión realmente hace.

- **Fecha:** 2026-08-19
- **Estado:** aceptada — origen del audio modificado por `D-06`
- **Contexto:** el juego "Adivinar el tema" necesita un reveal progresivo de audio que
  arranque en 0,1 segundo, y separadamente el jugador tiene que poder escuchar el tema
  completo al revelar la respuesta, sin alojar los temas completos en el propio sitio.
- **Decisión:** fragmentos cortos propios, precargados con Web Audio API, para el reveal
  al milisegundo. Spotify entra únicamente para reproducir el tema completo al revelar la
  respuesta. La vía exacta de integración con Spotify (Web Playback SDK, embed o deep
  link) queda abierta como `ADR-01`, a cargo de `arquitectura`, con evidencia fechada de
  `investigador` sobre el estado real de esas APIs.
- **Alternativas descartadas:** usar un SDK de streaming como única fuente de audio,
  descartada porque un SDK de streaming tarda 200-400 ms en arrancar y hace imposible un
  reveal honesto de 0,1 segundo; alojar los temas completos en el propio sitio,
  descartada porque está explícitamente fuera de alcance y agrega riesgo de derechos
  directo sobre el material más sensible del catálogo.
- **Consecuencias:** el reveal queda bajo control total del proyecto y funciona sin
  login; a cambio, el fallback para cuando Spotify no está disponible (sin cuenta
  Premium, SDK caído) queda como deuda técnica hasta que `ADR-01` lo resuelva, y la
  verificación de latencia real en celulares de gama baja queda como tarea manual del
  usuario, no automatizable por el equipo.

## D-04 — Estética mixta: arte original rocambolesco + tapas reales acotadas

- **Fecha:** 2026-08-19
- **Estado:** aceptada
- **Contexto:** el sitio necesita una identidad visual reconocible para el público
  ricotero, pero las tapas de los discos son obra de Rocambole, **artista vivo** (`RES-06`),
  y el riesgo de derechos es el riesgo número uno del proyecto.

  > **Corregido el 2026-08-19 por `FIND-05`** (`Docs/REVISIONES/REV-01-nota-derechos.md`).
  > Este contexto decía "artista vivo **con obra registrada**". Que esté vivo lo verifica
  > `RES-06`; **que su obra esté registrada no lo respalda ninguna ficha.** `RES-09`
  > confirma registros de marca del **nombre de la banda** en el INPI a nombre de Erks
  > S.A., que no es lo mismo que el registro de la obra plástica de Rocambole. La frase se
  > escribió en la instanciación, antes de que hubiera investigación, y `CNT-01` la heredó
  > con casilla marcada — así es como un supuesto se convierte en hecho por repetición.
  > **La decisión no cambia:** vale igual, porque el derecho de autor no depende de que la
  > obra esté registrada. Lo que cambia es que ya no afirmamos un dato que no verificamos.
- **Decisión:** la interfaz lleva arte original en el lenguaje visual de Rocambole
  (paleta psicodélica saturada, línea gruesa, figuras deformes, collage, tipografía
  dibujada). Las tapas reales aparecen únicamente en el juego que las necesita ("adivinar
  la tapa o el disco"), en baja resolución y con crédito.
- **Alternativas descartadas:** usar tapas reales en toda la interfaz, descartada porque
  maximizaría la exposición al riesgo de derechos ya identificado como bloqueante de la
  publicación, sin necesidad funcional en las pantallas que no dependen de reconocer una
  tapa específica; usar arte genérico sin ninguna conexión al lenguaje visual de
  Rocambole, descartada porque el público objetivo reconoce y espera esa estética, y
  perderla debilita el "premiar al que sabe" que pide el brief.
- **Consecuencias:** se gana una identidad visual fuerte y de menor riesgo legal en la
  mayoría de las pantallas; a cambio, `experiencia` necesita briefs de arte original
  claros para que el usuario decida cómo se produce cada pieza, y `contenido` tiene que
  sostener la nota de derechos actualizada para las pantallas que sí usan tapas reales.

---

> Las decisiones que siguen (`D-05` en adelante) salieron de la entrevista de `/kickoff`
> del 2026-08-19, con el equipo de siete roles ya armado. Varias **corrigen supuestos**
> del brief de instanciación; donde eso pasa, está dicho en el contexto.

## D-05 — Juegos 3 y 4 confirmados, y orden de corte de la v1

- **Fecha:** 2026-08-19
- **Estado:** aceptada
- **Contexto:** el brief de instanciación proponía "completar la letra" y "adivinar la
  tapa" como juegos 3 y 4, pero los dejaba explícitamente sin cerrar. Sin esa definición,
  `producto` no puede fijar pisos de ítems y `contenido` no sabe qué banco llenar.
- **Decisión:** los cuatro juegos de la v1 son quiz, adivinar el tema con reveal de audio,
  completar la letra, y adivinar la tapa o el disco. Además, si hay que recortar alcance,
  el primero que se cae es **adivinar la tapa**; los otros tres se defienden recortando
  piso de ítems antes que sacando un segundo juego.
- **Alternativas descartadas:** sacar "completar la letra" y reemplazarla por un juego de
  cronología, descartada porque el usuario la quiere y porque la dificultad graduable por
  cantidad de letra mostrada resuelve sola el "premiar al que sabe sin expulsar al que
  llega"; sacar "adivinar la tapa" ya en el kickoff por su exposición a derechos,
  descartada porque el usuario prefiere intentarla, y tenerla identificada como la primera
  en caer es información más útil que no tenerla.
- **Consecuencias:** `producto` puede escribir las cuatro historias y sus pisos de una
  vez, y `orquestador` tiene un orden de prioridad explícito para cuando una ráfaga corta
  obligue a elegir. A cambio, el juego con más riesgo legal sigue en alcance y arrastra su
  nota de derechos hasta el final.

## D-06 — Los fragmentos de audio se producen bajando los temas de YouTube

- **Fecha:** 2026-08-19
- **Estado:** aceptada — **con riesgo abierto declarado**
- **Contexto:** el brief de instanciación asumía que el usuario aportaba fragmentos desde
  material propio, y afirmaba que "el proyecto no descarga ni extrae audio de ningún
  servicio". En `/kickoff` el usuario informó que **no tiene material propio** y que su
  plan es bajar los temas de YouTube con un conversor a mp3 y recortar los fragmentos
  desde ahí. Se le planteó que eso contradice el brief, va contra los términos de servicio
  de YouTube, y toca la grabación original, que es el material más sensible del catálogo.
  El usuario reafirmó la decisión con este fundamento: es un trabajo de fan, sin fines de
  lucro, sobre una banda con ese espíritu, y a su entender no hay restricciones fuertes
  sobre obras de fans.
- **Decisión:** se procede como decidió el usuario. Los fragmentos salen de descargas de
  YouTube recortadas localmente. El reparo quedó planteado antes de decidir; la decisión
  es del usuario y está tomada con la información sobre la mesa.
- **Alternativas descartadas:** recortar desde colección propia en CD, vinilo o archivos
  comprados, descartada porque el usuario no tiene ese material y conseguirlo sería un
  proyecto en sí mismo; grabar versiones propias del riff, descartada porque cambia qué se
  está adivinando y rompe el juego — el jugador reconoce la grabación, no la melodía
  abstracta; usar YouTube solo para prototipar en local y publicar con otra fuente,
  descartada porque no resuelve de dónde saldría esa otra fuente; replantear el juego 2
  sin audio de la grabación original, descartada porque vacía el juego que más entusiasma
  al usuario.
- **Consecuencias:** el juego 2 deja de estar bloqueado por falta de material, y
  `arquitectura` puede especificar formato y duración sabiendo de dónde va a salir el
  audio. A cambio quedan dos cosas abiertas que **no** son cuestión de opinión y hay que
  resolver antes de publicar. **(a)** Que un fan site sin fines de lucro no enfrente
  restricciones fuertes es la posición del usuario, no un hecho verificado: necesita una
  ficha `RES-XX` con fuente y fecha, y es parte de la investigación previa a publicar que
  el propio usuario se comprometió a hacer. **(b)** La descarga en sí contraviene los
  términos de servicio de YouTube, con independencia de cómo resulte el punto de derechos
  de autor. Mientras el sitio no se publique la exposición es baja; publicar sin cerrar
  (a) es tomar el riesgo a ciegas. La nota de derechos de `contenido` tiene que tratar
  este origen de frente en vez de asumir material propio.
- **Actualización del 2026-08-19, misma sesión — la ficha `RES-03` ya llegó:** la
  decisión **sigue en pie y sigue siendo del usuario**, pero el punto (a) de arriba ya
  tiene respuesta y no es la que la premisa suponía. `RES-03`
  (`Docs/INVESTIGACION/INV-01-fichas-iniciales.md`) trae dos hallazgos verificados que
  contradicen el fundamento con el que se tomó esta decisión:
  **(i)** los términos de servicio de YouTube prohíben explícitamente descargar contenido
  salvo autorización expresa o función habilitada por el propio servicio
  (https://www.youtube.com/static?template=terms, consultado 2026-08-19);
  **(ii)** Argentina no tiene *fair use*: tiene el derecho de cita del Art. 10 de la Ley
  11.723, que para obra musical topea en **8 compases**
  (https://servicios.infoleg.gob.ar/infolegInternet/anexos/40000-44999/42755/texact.htm,
  consultado 2026-08-19).
  Ninguna fuente encontrada dice que un fan site sin fines de lucro quede cubierto por esa
  excepción; es zona gris sin ley ni jurisprudencia que la resuelva. Lo que cambia en la
  práctica: la premisa "no hay restricciones fuertes sobre obras de fans" pasa de
  no verificada a **contradicha en el punto de la descarga**, y el número de 8 compases le
  da a `CTR-01` un techo con fuente para la duración del fragmento en vez de un valor
  elegido a ojo. Nada de esto bloquea construir (`D-07` lo habilita); todo esto es insumo
  de la investigación previa a publicar que el usuario se comprometió a hacer.

## D-07 — El gate de derechos separa construir de publicar

- **Fecha:** 2026-08-19
- **Estado:** aceptada — reemplaza el gate único del brief de instanciación
- **Contexto:** el brief original decía "nada se publica antes de que exista la nota de
  derechos", y en la práctica se estaba leyendo como que nada se hace antes de la nota.
  Con ráfagas de tamaño impredecible, esperar a cerrar un tema legal para escribir la
  primera pregunta congela el proyecto entero. En `/kickoff` el usuario precisó su
  postura: no es con fines de lucro, y va a hacer una investigación más profunda **antes
  de hacerlo público**.
- **Decisión:** el gate se parte en dos. Construir el sitio, cargar el banco de contenido
  y jugar en local está habilitado y no espera a nadie. Publicar está bloqueado hasta que
  el usuario cierre la investigación de derechos, apoyada en la nota de `contenido` y en
  fichas `RES-XX`.
- **Alternativas descartadas:** mantener el gate único que bloquea todo, descartada porque
  paraliza el proyecto por un trámite que se puede hacer en paralelo, y porque el riesgo
  real aparece al publicar y no al escribir un JSON en una carpeta local; eliminar el gate
  y publicar cuando esté listo resolviendo derechos después, descartada porque el usuario
  la rechazó explícitamente, y porque publicar es el acto irreversible — una vez indexado,
  bajarlo no borra que estuvo.
- **Consecuencias:** el equipo trabaja a máxima velocidad desde hoy, y la nota de derechos
  deja de ser el cuello de botella del ciclo 1. A cambio aparece un riesgo nuevo de
  proyecto: llegar a cuatro juegos terminados y no poder mostrarlos. `revisor` verifica
  antes de cualquier publicación que la nota esté cerrada, y `ESTADO.md` mantiene el gate
  visible para que nadie lo olvide entre ráfagas.

## D-08 — No se asume Spotify Premium en el jugador

- **Fecha:** 2026-08-19
- **Estado:** aceptada
- **Contexto:** `ADR-01` tiene que elegir entre Web Playback SDK, embed y deep link para
  reproducir el tema completo al revelar la respuesta. El Web Playback SDK exige cuenta
  Premium. En `/kickoff` el usuario informó que él tiene Premium y puede probar, pero que
  **no puede exigírsela al que juega**.
- **Decisión:** `ADR-01` se decide pensando en el jugador, no en el usuario. La vía
  elegida tiene que funcionar para alguien sin Premium, lo que saca al Web Playback SDK de
  las opciones principales y deja embed y deep link como candidatas. Que el usuario tenga
  Premium sirve para probar, no para justificar la elección.
- **Alternativas descartadas:** elegir el Web Playback SDK y pedirle Premium al jugador,
  descartada porque convierte una cuenta paga en muro de entrada y choca de frente con el
  criterio no negociable "sin muro de entrada" (`D-09`); asumir que no hay Premium en
  ningún lado, descartada porque desperdicia que el usuario sí pueda probar el SDK para
  medir latencias y descartarlo con evidencia en vez de por supuesto.
- **Consecuencias:** `ADR-01` arranca con el espacio de opciones ya recortado y puede
  concentrarse en comparar embed contra deep link, incluido el fallback para cuando
  Spotify no está disponible. A cambio, se acepta de entrada una experiencia de
  reproducción menos integrada que la que daría el SDK.

## D-09 — Tres criterios no negociables, y la velocidad de carga no es uno

- **Fecha:** 2026-08-19
- **Estado:** aceptada
- **Contexto:** `revisor` necesita saber qué verifica primero, y hasta ahora todos los
  criterios pesaban igual. En `/kickoff` se le ofrecieron al usuario cuatro candidatos a
  criterio bloqueante y eligió tres.
- **Decisión:** son no negociables **ningún dato falso**, **jugable con el pulgar** y
  **sin muro de entrada**. Si uno se rompe, bloquea la entrega. La **velocidad de carga**
  quedó explícitamente afuera: el usuario no la eligió. Sigue siendo deseable y sigue
  siendo el riesgo 6, pero no frena nada.
- **Alternativas descartadas:** declarar los cuatro no negociables, descartada porque un
  criterio que nunca cede no es un criterio sino una expresión de deseo, y cuatro gates
  duros en un proyecto de ráfagas cortas garantizan que alguno se incumpla en silencio;
  dejar que `revisor` los pondere caso por caso, descartada porque convierte al revisor en
  quien decide el alcance, que es rol de `producto`.
- **Consecuencias:** `revisor` tiene un orden de verificación claro y puede reportar un
  `FIND-XX` bloqueante con respaldo. El de "ningún dato falso" refuerza la regla de la
  puerta única a la web: si una afirmación no tiene ficha `RES-XX` ni rótulo de leyenda,
  es un hallazgo bloqueante y no una observación. A cambio, se acepta explícitamente que
  una entrega lenta en un celular de gama baja puede pasar la revisión.

## D-10 — Hay difusión en la v1: Twitter y amigos

- **Fecha:** 2026-08-19
- **Estado:** aceptada — corrige el supuesto de instanciación
- **Contexto:** el brief asumía que no había analítica ni difusión activa en la v1. En
  `/kickoff` el usuario dijo que piensa mostrarlo por Twitter y a amigos, así que el
  primer contacto de mucha gente va a ser un link frío o un resultado compartido.
- **Decisión:** la difusión entra en el alcance de la v1 como restricción de diseño, no
  como rol nuevo. Consecuencias concretas: el **resultado compartible es la puerta de
  entrada** y `experiencia` lo diseña como pieza de primera clase; la primera pantalla se
  diseña para un desconocido sin contexto; y como el sitio efectivamente va a ser público,
  el gate de `D-07` deja de ser hipotético. La **analítica sigue fuera de alcance**.
- **Alternativas descartadas:** sumar un rol `difusion`, descartada porque el roster ya
  está en siete con justificación escrita y esto se resuelve con dos requisitos de
  `experiencia`, no con un agente más compitiendo por el ruteo; mantener el supuesto de
  "sin difusión" y tratar el compartir como adorno, descartada porque contradice lo que el
  usuario dijo que va a hacer, y dejaría la puerta de entrada real sin dueño.
- **Consecuencias:** `experiencia` suma dos entregables — la tarjeta de resultado
  compartible y la primera pantalla para desconocidos — y el criterio "sin muro de
  entrada" pasa de deseo a requisito medible. A cambio, sube la urgencia del gate de
  derechos: el plan explícito es publicar, no guardarlo en un cajón.

## D-11 — El validador de instancia vive en el instanciador, no en este repo

- **Fecha:** 2026-08-19
- **Estado:** aceptada
- **Contexto:** `CLAUDE.md` mandaba correr `python3 scripts/validar_instancia.py .` en las
  secciones 2 y 7, pero `scripts/` no existe en este repo: el comando fallaba y dejaba sin
  cumplir la regla "no dar por terminado nada sin una verificación que se pueda correr".
  El script sí existe, y funciona, en el proyecto hermano
  `../InstanciadorProyectos/scripts/validar_instancia.py`. Corrido contra esta instancia
  devuelve `APTA: 0 errores, 1 avisos`, y el único aviso es el roster de siete sobre un
  tope de seis — la escotilla que el propio instanciador agregó **por causa de este
  proyecto** (ver `docs/DECISIONES-DE-DISENO.md` §15 del instanciador).
- **Decisión:** no se copia el script acá. `CLAUDE.md` documenta la ruta real
  (`python3 ../InstanciadorProyectos/scripts/validar_instancia.py .`, desde la raíz) y
  aclara que el aviso de siete roles es esperado y no un error.
- **Alternativas descartadas:** copiar `validar_instancia.py` a `scripts/` para que el
  repo sea autocontenido, descartada porque el script codifica el esquema de frontmatter
  de Claude Code (`CLAVES_AGENTE`, `CLAVES_SKILL`, verificado 2026-08-18 contra
  `catalogo/esquema-claude-code.md` del instanciador) — una copia queda desactualizada en
  silencio, y un validador viejo que imprime `APTA` es peor que no tener validador: es
  exactamente la clase de falsa garantía que la regla de verificación existe para evitar.
  Además el instanciador no provisiona `scripts/` en ninguna plantilla ni en
  `.instancia.json`, porque por diseño el validador corre **desde afuera** sobre la
  instancia; escribir uno nuevo a mano, descartada porque ya existe uno mantenido y
  probado, y dos validadores con el mismo nombre en carpetas hermanas es una trampa.
- **Consecuencias:** la verificación de agentes y skills es ejecutable y hay un solo
  validador, que se actualiza junto con el esquema que valida. A cambio, este repo deja de
  ser autocontenido para esa verificación: depende de que `InstanciadorProyectos/` siga
  siendo carpeta hermana. Si se mueve, el comando falla ruidosamente (`No such file`) y
  hay que corregir la ruta en la sección 7 de `CLAUDE.md` — falla visible, no silenciosa.
  Esto **no** cubre la verificación del contenido del sitio (JSON contra schema de
  `arquitectura`) ni los criterios `US-XX`, que siguen siendo caminos separados.

## D-12 — Quien escribe un artefacto no puede verificarlo, y está bien: la verificación se rutea

- **Fecha:** 2026-08-19
- **Estado:** aceptada
- **Contexto:** en el ciclo 1 pasó dos veces lo mismo. `arquitectura` escribió
  `src/data/_schema/quiz.schema.json` (`T-04`) y `contenido` escribió `src/data/quiz.json`
  (`T-06`..`T-08`). Las dos tareas traían un comando de verificación en su definición, y
  **ninguno de los dos roles pudo correrlo**: de los siete roles, solo `orquestador` y
  `revisor` tienen `Bash`. Los cuatro que producen artefactos —`arquitectura`, `contenido`,
  `experiencia`, `producto`— no tienen herramienta de ejecución.
  Los dos agentes se comportaron **bien**: reportaron el bloqueo y **no inventaron una
  salida de terminal**. Pero `CLAUDE.md` dice "no dar por terminado nada sin una
  verificación que se pueda correr", y tal como estaba, esa regla era **incumplible por
  diseño** justo para los roles que fabrican las cosas que hay que verificar.
- **Decisión:** **no se les da `Bash`.** La verificación se **rutea**: el rol productor deja
  el comando exacto en su entrega, y lo corre quien tiene la herramienta — `revisor` cuando
  hay una tarea de revisión, el hilo principal cuando no la hay. Una tarea `T-XX` cuyo
  criterio de verificación sea un comando **no la cierra el rol productor solo**: se cierra
  cuando alguien lo corrió y pegó la salida. `orquestador` tiene que cortar las tareas
  sabiendo esto.
- **Alternativas descartadas:** darles `Bash` a los cuatro roles productores, descartada
  porque rompe la separación que hace confiable al equipo — un rol que fabrica y además se
  autocertifica es el mismo conflicto de interés que motivó separar `investigador` de
  `contenido` en `D-01`, y acá sería peor, porque el que escribe el schema es el que más
  ganas tiene de que el schema pase; mover toda verificación a `revisor` como gate único,
  descartada porque serializa el ciclo entero detrás de un rol y contradice el corte en
  tareas paralelas de una ráfaga; dejar que el rol productor declare "validado a mano",
  descartada porque es exactamente lo que la regla de `CLAUDE.md` prohíbe, y hoy los dos
  agentes tuvieron el criterio de no hacerlo — pero no hay que depender del criterio de
  cada agente para algo que puede ser estructural.
- **Consecuencias:** ninguna verificación queda declarada sin correrse, y el que corre el
  comando nunca es el que escribió el artefacto, que es una propiedad valiosa y gratis.
  A cambio, toda tarea que produce un archivo verificable tiene un **segundo paso
  obligatorio** con otro dueño, y `orquestador` no puede cerrarla en un solo eslabón. En el
  ciclo 1 esto se resolvió con el hilo principal corriendo los comandos; el resultado fue
  que el schema pasó los 8 casos y el banco dio `OK 15 items, sin fuente: 0`.
- **La evidencia que cerró la discusión, el mismo día:** al corregir los hallazgos de
  `REV-02`, `contenido` reforzó dos enunciados con pistas nuevas, **validó a mano campo por
  campo**, y reportó que estaba todo bien. No lo estaba: los dos enunciados quedaron en
  **242 y 277 caracteres** contra un `maxLength` de 180, y el banco **dejó de pasar el
  schema**. Nadie hizo nada mal — el rol no tiene con qué contar caracteres de forma
  confiable, y de hecho su decisión editorial de fondo era buena. Pero muestra por qué
  "validado a mano" no puede contar como verificación, y por qué el segundo paso con otro
  dueño no es burocracia: es lo único que separa "creo que está bien" de "está bien".

## D-13 — Las letras salen de fuentes de fans, con la objeción sobre la mesa

- **Fecha:** 2026-08-19
- **Estado:** aceptada — **con riesgo abierto declarado y mitigaciones adjuntas**
- **Contexto:** `RES-23` evaluo letras.com, el candidato obvio para el texto de las letras,
  y lo **descarto**: es de contribucion abierta, sin ninguna documentacion de licencia con
  editoriales, y lista **149 canciones contra las 105 reales** de `RES-20`, mezclando
  material del Indio solista, de Los Fundamentalistas y de Skay. La ficha describio ademas
  el modo de falla exacto: si un verso esta mal transcripto, **el juego le marca error a
  quien se sabe la letra de verdad**, que es el peor fallo posible frente a este publico.
  Con esa conclusion, la categoria `letras` del quiz y el juego `US-03` entero quedaban sin
  insumo, y el piso de `US-01` —definido como 10 por categoria sobre 40— dejaba de ser
  alcanzable por aritmetica: techo real 30/40.
- **Decision:** **se usan letras.com y bestiarioredondo igual.** El usuario la tomo con la
  objecion de `RES-23` explicitamente sobre la mesa, y el fundamento es del proyecto, no de
  conveniencia: *la banda tiene una mistica de pocas cosas oficiales*. No hay sitio oficial
  de letras y no lo hubo nunca, el memoir no las trae (`RES-21`), y la unica fuente con
  autoridad —el arte de los discos— es material fisico y offline. Construyeron todo sin
  multinacional, sin TV y sin publicitar los recitales (`RES-07`). **Exigir una fuente
  oficial es exigir algo que la banda deliberadamente nunca produjo.**
- **Alternativas descartadas:** esperar una fuente autorizada, descartada porque no va a
  existir y bloquearia `US-03` para siempre; transcribir de oido como fuente primaria del
  proyecto, descartada como punto de partida por costo, aunque **entra como paso de
  confirmacion**, que es distinto; sacar `US-03` del alcance de la v1, descartada porque el
  usuario lo confirmo en `/kickoff` (`D-05`) y porque el problema es de insumo, no de valor.
- **Consecuencias:** se recupera la categoria `letras`, se desbloquea `US-03`, y **el piso
  de 40 de `US-01` vuelve a ser alcanzable** — el techo de 30/40 que aparecio al planificar
  el ciclo 2 queda sin efecto, y `producto` no tiene que revisar la definicion de "Listo".
  A cambio se acepta el riesgo de `RES-23`, acotado por cinco mitigaciones que **son parte
  de la decision y no recomendaciones**. Dos hacen el trabajo pesado: **cruzar todo contra
  los 105 temas de `RES-20`**, que es obligatorio, gratis, y mata el unico error demostrado
  de la fuente; y **confirmar de oido contra el disco**, que es realista porque `BR-03`
  muestra 2/1/0 versos, asi que el piso de `US-03` necesita ~30 versos y no 15 letras
  enteras. Las otras tres: dos fuentes coincidentes antes de dar un verso por bueno,
  empezar por los temas mas conocidos donde un error se caza rapido, y dejar la fuente en
  el campo `fuentes` de cada item para que una correccion futura sea trazable.
  **Esto no levanta el gate de `D-07`:** la casilla de letras de `CNT-01` pasa de vacia a
  "fuente aceptada con mitigaciones", que es un estado distinto de resuelta, y las 8
  preguntas legales de fondo siguen sin responder.

## D-14 — La postura del proyecto: molinetes abiertos, riesgo asumido, conocimiento popular

- **Fecha:** 2026-08-19
- **Estado:** aceptada — **reencuadra `D-06`, `D-07`, `D-09` y `D-13`, y le da nombre a un
  principio que ya estaba disperso en tres decisiones**
- **Contexto:** el proyecto venia acumulando cautela. `D-07` partio el mundo en "construir"
  y "publicar" con un cerrojo en la segunda puerta. Las fichas `RES-03`, `RES-11`, `RES-13`
  y `RES-14` fueron cerrando el marco legal hacia el lado desfavorable: no hay *fair use* en
  Argentina, el derecho de cita cubre la obra y no el fonograma, la baja resolucion no
  protege nada, y "fin didactico" no se sabe si cubre un juego. En paralelo, el criterio
  "ningun dato falso" se estaba leyendo como "todo lleva URL y fecha", y `RES-23` habia
  llegado a bloquear una categoria entera del quiz por falta de fuente autorizada.
  Todo eso era correcto como investigacion y estaba desproporcionado como postura.
- **Decision:** el usuario fija el encuadre, con toda esa evidencia sobre la mesa.
  **(1) El riesgo se asume.** Es un fan site sin fines de lucro, de poco volumen, hecho para
  divertirse. Si llega un reclamo, **se da de baja y listo**. Nada espera permiso.
  **(2) El conocimiento popular es contenido legitimo.** La historia de esta banda se
  transmitio por relato: lo que conto alguien que estuvo, lo que se dice en la previa. **No
  hay mucho oficial y no deberia importarnos.** Se deja de exigir fuente autorizada.
  **(3) Molinetes abiertos.** En los recitales, los de adentro abrian los molinetes para que
  pasara el que no habia podido pagar. **Nada en el sitio se le niega a nadie por no tener
  con que entrar**: ni cuenta, ni login, ni Premium, ni saber lo suficiente.
- **Lo unico que NO se relaja, y no es por lo legal:** que la **respuesta correcta de una
  pregunta sea correcta**. Si el dato esta mal, el juego le marca error justo al que se sabe
  el tema, y eso destruye lo unico que el sitio promete: premiar al que sabe. La defensa no
  es verificar mas, es **rotular bien**. Una leyenda rotulada es contenido de primera; una
  leyenda disfrazada de hecho hace quedar mal al jugador. El sistema de tres casillas
  —hecho, leyenda, testimonio— que el schema ya hace cumplir es exactamente el mecanismo que
  esta postura necesita: **se construyo para dejar entrar el relato, no para filtrarlo.**
- **Alternativas descartadas:** sostener el gate de `D-07` hasta cerrar las preguntas
  legales de fondo, descartada porque esas preguntas **no tienen respuesta** —cuatro fichas
  las buscaron y las cuatro terminaron en "zona gris, ninguna fuente lo dice"— asi que el
  gate no era una espera sino un bloqueo permanente disfrazado de tramite; exigir fuente
  verificada para todo dato, descartada porque `RES-23` y `RES-21` probaron empiricamente
  que la fuente oficial **no existe y nunca existio**, de modo que la exigencia no subia la
  calidad, solo vaciaba el banco; abandonar del todo el rotulado y cargar cualquier cosa,
  descartada por el usuario mismo al mantener el interes en que el juego no se equivoque —
  y descartada tambien porque el rotulado **no es cautela legal**, es lo que hace que una
  leyenda sea disfrutable como leyenda.
- **Consecuencias:** se destraba el proyecto entero. `CNT-01` deja de ser un gate y pasa a
  ser **un mapa**: que se usa y de donde salio, para responder rapido y bien si alguien
  pregunta. `investigador` deja de ser el cuello de botella de cada dato y pasa a rendir
  donde de verdad rinde, que es cuando una discrepancia entre fuentes haria que una pregunta
  tenga dos respuestas defendibles. `contenido` puede escribir desde el conocimiento
  ricotero sin pedir permiso, siempre que rotule. Y el criterio "sin muro de entrada" deja
  de ser una regla de UX para pasar a ser **la identidad del sitio**, con nombre propio.
  A cambio se acepta, con los ojos abiertos, que el sitio puede tener que bajarse algun dia
  — y que eso esta bien.

## D-15 — Hosting en Vercel, salida estatica, y Supabase disponible pero sin usar

- **Fecha:** 2026-08-19
- **Estado:** aceptada
- **Contexto:** `D-02` fijo "hosting estatico gratuito" sin elegir proveedor, y el brief
  pone **cero costo recurrente** como restriccion dura. El usuario informa que tiene
  **Vercel Pro y Supabase Pro ya pagas**, y reafirma que **el costo de mantener esto tiene
  que ser 0 pesos**. Que una cuenta ya este paga no es lo mismo que que el proyecto sea
  gratis: si el sitio depende de una suscripcion, el dia que se da de baja el sitio muere.
- **Decision:** **Vercel, con salida estatica pura.** Astro genera HTML y assets, sin
  adapter, sin funciones serverless, sin runtime. La razon no es que Vercel Pro este pago,
  es que **un sitio estatico entra de sobra en el tier gratuito de Vercel**: si manana la
  suscripcion Pro desaparece, el sitio sigue en linea sin cambiar una linea. El Pro suma
  comodidad, no viabilidad. Y el tier gratuito de Vercel prohibe uso comercial, cosa que
  encaja exacto con lo que este proyecto es (`D-14`).
  **Supabase queda disponible y sin usar en la v1.**
- **Alternativas descartadas:** usar Supabase para puntajes, ranking o cuentas, descartada
  por tres razones que apuntan al mismo lado. Contradice `D-02` ("sin backend") y el
  "fuera de alcance" del brief, que ya excluye cuentas y ranking global. Contradice
  **"abrir los molinetes"** (`D-14`): una cuenta es, literalmente, un molinete — es pedirle
  algo al jugador para dejarlo entrar, y es lo unico que el principio rector prohibe por
  nombre. Y rompe el cero costo real: el tier gratuito de Supabase **pausa los proyectos
  por inactividad**, asi que un fan site de poco trafico es justo el caso que se apaga solo
  — el proyecto pasaria a depender de que la suscripcion Pro siga viva.
  Tambien se descarto usar funciones serverless de Vercel aunque esten incluidas: no hay
  nada en la v1 que las necesite, y agregarlas convierte un sitio que no puede fallar en
  uno que si.
- **Consecuencias:** desplegar es conectar el repo y listo, sin configuracion de runtime.
  `localStorage` sigue siendo la unica persistencia, y el link con parametros de `ADR-02`
  sigue siendo la unica forma de transportar un puntaje — las dos decisiones se vuelven
  mas coherentes, no menos. A cambio se acepta que no hay ranking global ni puntajes entre
  dispositivos, que ya estaba fuera de alcance. **Si algun dia se quiere ranking, esta
  decision es el lugar donde se discute**, y la conversacion arranca reconociendo que un
  ranking sin cuentas es dificil y un ranking con cuentas cierra un molinete.
- **Actualizacion del 2026-08-19, verificada contra la documentacion (`RES-15`):** el
  usuario desplego y pregunto como asegurarse de no pagar. La ficha confirma el diseno de
  esta decision y corrige una intuicion razonable pero incompleta — la de que alcanza con
  no activar Speed Insights ni Analytics.
  **Lo que decide no son los add-ons: es el scope.** En **Hobby no hay cargo posible**,
  porque al agotar un cupo el recurso se **frena** en vez de facturarse; en un **equipo
  Pro se cobra el excedente** de transferencia y edge requests aunque no se toque ningun
  add-on. Y hay una vuelta contraintuitiva: **Spend Management, el tope de gasto, solo
  existe en Pro** — en Hobby no existe porque no hace falta.
  La clausula de uso no comercial de Hobby encaja limpio: nada de cobrar, ads ni
  afiliados, y **las donaciones estan explicitamente permitidas**
  (https://vercel.com/docs/limits/fair-use-guidelines, consultado 2026-08-19).
  Los numeros reales del sitio: **11 KB comprimidos por visita**, tres archivos. Un millon
  de visitas serian ~10 GB contra los 100 GB de Hobby. **Accion pendiente del usuario:**
  verificar en Settings -> General que el proyecto viva en el scope personal y no en el
  equipo Pro, y moverlo con Transfer Project si hace falta.
  **Cerrada por `D-74` (2026-10-17):** el proyecto se mudó a una cuenta Hobby.

## D-16 — El producto se llama Arcade Ricotero

- **Fecha:** 2026-08-20
- **Estado:** aceptada — decisión directa del usuario, en la sesión del sistema de marca.
  **El nombre lo reemplazó `D-60` (2026-10-04): el sitio se llama Fichín Ricotero.**
- **Contexto:** el proyecto nació como "RicotaArcade", un nombre de carpeta más que de
  producto. Al armar el sistema de marca quedó a la vista que el nombre iba a estar en la
  portada, en el título del navegador y en la tarjeta compartible — y "RicotaArcade" mezcla
  orden inglés de palabras con un compuesto que nadie diría en voz alta.
- **Decisión:** el producto se llama **Arcade Ricotero**. "Arcade" se queda porque ya es
  palabra castellanizada de uso corriente; "Ricotero" es la identidad. El nombre cumple la
  regla de voz de `D-17` en vez de violarla.
- **Alcance del renombre:** lo que ve el jugador cambió ya (el `<title>` de
  `src/pages/index.astro`; el copy visible ya decía "el arcade ricotero" desde `CNT-05`).
  Las ~50 menciones en prosa interna (`Docs/`, `.claude/`, `CLAUDE.md`, `README.md`) se
  migran de a poco, sin apuro: son documentación, no producto. **Lo que NO se renombra sin
  su dueño:** el `$id` de los schemas (`ricotaarcade.local`) es contrato de `arquitectura`
  (`CTR-02`) — cambiarlo rompe la validación de los JSON y espera una decisión de ese rol.
  El nombre de la carpeta del repo tampoco se toca: no lo ve nadie y romperlo cuesta.
- **Consecuencia:** el sistema de marca (lienzo "Sistema de marca Arcade Ricotero") ya usa
  el nombre nuevo en la marca dibujada, la tarjeta compartible y todas las hojas.

## D-17 — Regla de voz: sin anglicismos, en español, argentino y ricotero

- **Fecha:** 2026-08-20
- **Estado:** aceptada — decisión directa del usuario, en la sesión del sistema de marca.
- **Contexto:** el copy del quiz ya venía en rioplatense con voseo (`CNT-02`, `CNT-05`),
  pero no había una regla que lo hiciera obligatorio ni que alcanzara a la prosa de diseño
  y a la documentación. Los anglicismos entraban por costumbre técnica: feedback, reveal,
  display, quiz.
- **Decisión:** **se evita el anglicismo siempre que exista la palabra castellana
  corriente.** Todo lo que el jugador lee va en español, argentino (voseo, nada de tú ni de
  neutro) y ricotero (la jerga va en el tono, nunca en la barrera — regla de `CNT-02`).
  Glosario inicial, fijado en la hoja 02 del sistema de marca: feedback → devolución,
  reveal → revelado, display (rol tipográfico) → rotulada, quiz → preguntas/trivia,
  link → enlace, score → puntaje, tokens (en prosa) → variables.
- **Límites explícitos, para que la regla no se vuelva caza de brujas:** los nombres
  propios y siglas (Spotify, WCAG, PNG, CSS) no son anglicismos; las palabras ya
  castellanizadas (arcade, collage, fanzine, rock) tampoco; y los identificadores internos
  del código (clases CSS como `.feedback`, la carpeta `src/lib/quiz/`, `tokens.css`) se
  renombran solo cuando el costo lo justifique — la regla manda sobre lo que **se lee**,
  no sobre el nombre de una carpeta.
- **Dueños:** el glosario de palabras visibles es de `contenido` (extiende `CNT-02`); la
  aplicación en pantallas es de `experiencia`; la prosa de cada carpeta, de su dueño.

## D-18 — Tipografía fiel y estética real por disco: nada de símiles

- **Fecha:** 2026-08-20
- **Estado:** aceptada — decisión directa del usuario, en la sesión del sistema de marca.
- **Contexto:** la hoja de tapas del sistema de marca mostraba "equivalentes de trabajo"
  (fuentes de Google Fonts parecidas al estilo documentado de cada tapa). El usuario los
  rechazó de plano: *"parecen parodias, quiero que sean las reales, no símiles"*. Y sumó:
  aprovechar la investigación para levantar la estética (paleta) real de cada disco y
  aplicarla al lienzo, y buscar más material de diseño en contratapas, folletos y afiches.
- **Decisión:** **(1)** los equivalentes tipográficos se retiran del sistema de marca.
  **(2)** El objetivo pasa a ser la **reconstrucción fiel** del lettering real de cada
  tapa — primero verificando si alguien ya lo digitalizó; si no, armando la fuente desde
  fotos con herramienta dedicada (barrido de herramientas y método en curso, ficha al
  llegar). **(3)** La **estética de cada disco entra al sistema medida, no recordada**:
  paleta muestreada por conteo de píxeles sobre la tapa real (`RES-37`), con método y
  límites declarados.
- **Tensión que esta decisión asume, y con qué respaldo:** reconstruir fiel la letra de
  las tapas es obra derivada del arte real — más cerca de "citar la tapa" que la postura
  de figuras sueltas de `D-04`/`UX-04`. Corre bajo el encuadre de `D-14` (fan site sin
  fines de lucro; el riesgo se asume; si llega un reclamo se baja) y con el contexto de
  `RES-06` (la postura pública de Rocambole sobre la reproductibilidad de su obra — que
  la propia ficha marca como contexto, no permiso). La letra reconstruida se usaría para
  los títulos del sitio, no para reponer composiciones de tapas.
- **Consecuencia inmediata:** hoja 05 del lienzo rehecha — paleta real medida por disco +
  estado de la evidencia sobre su letra. Pendiente al cierre: el barrido de fuentes ya
  hechas / herramientas foto-a-fuente / mapa de gráfica por disco, corriendo en paralelo.

## D-19 — La mezcla ricotera: cada pantalla viste un disco, la base no rota nunca

- **Fecha:** 2026-08-21
- **Estado:** aceptada — decisión directa del usuario, en la sesión del sistema de marca.
- **Contexto:** el sistema tenía una sola estética (tinta cálida + una rotulada). El
  usuario pidió otra cosa: *"que el sitio sea una mezcla de toda la cultura y los discos
  [...] que algunas secciones te hagan acordar a Gulp, otras a Oktubre, otras a La mosca
  y la sopa. Una mezcla bien ricotera, manteniendo ese caos de la banda."* Para entonces
  ya existían los insumos que lo hacen posible sin inventar nada: las paletas reales
  muestreadas (`RES-37`), las fuentes fan de Zavala (`RES-42`) y el calco propio de
  *Oktubre* (`RES-43`).
- **Decisión:** el sitio es **polifónico**: cada parte viste la estética de un disco
  distinto — paleta medida + letra reconstruida — sobre una base que no cambia. El mapa
  inicial (hoja 05 del lienzo): portada y título en **Oktubre** (rojo/negro, Oktubre
  Calco — el título del sitio va en la letra calcada, con las cuatro letras derivadas A
  C D I); historia en **Gulp!**; mitología en **Lobo suelto** (con el alfabeto de
  Semilla); letras en **La mosca y la sopa**; discos en **Último bondi**; resultado y
  compartir en **Gulp! + el lettering del logo** (fuente "Patricio Rey").
- **Las tres reglas que ordenan el caos:** (1) la base no rota — fondo de tinta, grano,
  serigrafía, zona pulgar y contraste AA son idénticos en todas las pantallas; rotan el
  acento y la letra grande. (2) El texto largo va siempre en la legible del sistema
  (`UX-01` intacto): las letras de disco gritan títulos, no explican. (3) El verde de
  acierto y el rojo de error no se disfrazan, y los rótulos de leyenda/testimonio no
  rotan nunca.
- **Deuda técnica declarada:** las fuentes fan y el calco **no traen acentos** (JUGÁ,
  SEGUÍ, MITOLOGÍA los necesitan) — derivar tildes es el próximo paso del calco. Y
  aplicar la mezcla al código real requiere variables de paleta por sección en
  `tokens.css` + el test de contraste extendido a cada combinación nueva: pasa por el
  hilo principal y el ciclo que lo planifique.
- **Dueños:** el mapa sección→disco es de `experiencia` en última instancia (extiende
  `UX-04`); esta decisión fija el principio y la primera asignación.

## D-20 — La Redondopedia: enciclopedia ricotera navegable, quinto frente del producto

- **Fecha:** 2026-08-21
- **Estado:** aceptada — decisión directa del usuario
- **Contexto:** el usuario pidió sumar al sitio una **"Redondopedia"**: una sección estilo
  Wikipedia con la historia completa de la banda, biografías de los miembros, letras, los
  casos reales alrededor de las canciones (Bulacio), y toda la cultura ricotera —
  navegable por enlaces entre artículos, como se navega Wikipedia. El fundamento es que la
  investigación acumulada **ya es más grande que lo que los juegos consumen**: más de
  cuarenta fichas `RES-` con cronología (`RES-05`), cultura (`RES-07`), mitología rotulada
  (`RES-08`), tracklists con autoría (`RES-20`), el memoir (`RES-21`), Rocambole y las
  tapas (`RES-06`, `RES-31`, `RES-33`, `RES-36`) — y hoy solo se asoma en preguntas de
  trivia. El usuario también pidió que **a futuro** la gente pueda sumar data; eso quedó
  explícitamente para después, no para ahora.
- **Decisión:** la Redondopedia entra como **quinto frente del producto**, con cinco
  cláusulas:
  **(1) No toca el "Listo" de la v1.** Los cuatro juegos (`D-05`) siguen siendo la v1 y
  conservan sus pisos y su orden de corte. La Redondopedia es un frente nuevo con historia
  propia (`US-05`, la escribe `producto`) y su propio "listo"; la prioridad relativa entre
  frentes se decide en `/ciclo`, no acá.
  **(2) Estática, sin backend — `D-02` intacta.** Artículos Markdown versionados en el
  repo, enlaces internos estilo wiki, HTML estático generado por Astro. Un artículo es un
  archivo, igual que una pregunta es una línea de JSON.
  **(3) El rotulado de tres casillas se extiende a los artículos.** Hecho, leyenda y
  testimonio (`D-14`) rigen dentro de la prosa igual que en el quiz. Esta es la ventaja
  competitiva real: **Wikipedia no puede contar la leyenda como leyenda** — su política de
  fuentes es exactamente la exigencia que `D-14` decidió no adoptar. Una enciclopedia que
  rotula el relato y lo cuenta igual es la única que puede escribir la historia de esta
  banda entera.
  **(4) El insumo inicial es la investigación existente.** El primer lote de artículos
  sale de las fichas `RES-` ya escritas, no de investigación nueva.
  **(5) "Que la gente sume data" queda fuera de alcance por ahora.** Cuando se discuta,
  la conversación arranca en esta decisión y con dos restricciones ya tomadas: sin backend
  (`D-02`, `D-15`) y sin cuentas (`D-14`, los molinetes) — la vía natural es el repo
  público en GitHub o un buzón de sugerencias, nunca un login.
- **Alternativas descartadas:** un wiki con motor real (MediaWiki o similar), descartado
  porque exige backend, cuentas y moderación — contradice `D-02` y `D-15`, y una cuenta de
  editor es un molinete igual que una de jugador; enlazar a Wikipedia en vez de escribir
  artículos propios, descartado porque regala la voz (el tono ricotero de `CNT-02` no
  existe allá) y porque allá la leyenda sin fuente se borra en vez de rotularse; meterla
  dentro del "Listo" de la v1, descartado porque los cuatro juegos tienen pisos y promesa
  cerrados y la enciclopedia todavía no tiene piso — sumarla al gate sería frenar lo
  terminado con lo recién nacido; esperar a terminar los juegos para siquiera
  registrarla, descartado porque la decisión ya está tomada por el usuario y no
  registrarla es como no tenerla (un requisito sin ID no existe).
- **Consecuencias:** se gana la superficie donde la investigación rinde entera, y un
  circuito nuevo entre juegos y artículos — la pregunta enlaza al artículo ("leé más") y
  el artículo devuelve al juego. Cada rol hereda trabajo concreto: `producto` escribe
  `US-05` con estructura y piso; `arquitectura` debe un contrato nuevo (colección
  Markdown, frontmatter con rótulo y fuentes, convención de enlaces internos);
  `experiencia` debe el patrón de navegación móvil de artículo largo — que es **otro
  modo de uso** que el de sesión de juego de 2-3 minutos — y puede vestirla con `D-19`
  (el mapa sección→disco ya existe: historia=Gulp!, mitología=Lobo suelto); `contenido`
  escribe los artículos bajo `CNT-02` y `CNT-04`. La decisión **fuerza dos pendientes
  que venían pateándose**: cómo y dónde el sitio cuenta la muerte del Indio (`RES-04` —
  una biografía no puede esquivarla) y el límite editorial sobre Bulacio y Olavarría,
  que deja de ser un borde del quiz para volverse artículos enteros (`CNT-04` se relee
  con esa vara). Las letras completas por tema son más exposición que los ~30 versos del
  juego: corren bajo `D-13` (fuentes de fans con mitigaciones, cruce obligatorio contra
  los 105 temas de `RES-20`) y bajo `D-14` (el riesgo se asume; si llega un reclamo, se
  baja). Y una aclaración de tono para que nadie la tropiece: el BRIEF dice "nada de
  manual ni de enciclopedia" — eso rige **la voz, no la estructura**. La Redondopedia es
  enciclopedia en la forma y ricotera en la voz.

## D-21 — Las tapas reales entran a toda la pantalla, no solo al juego de adivinarlas

- **Fecha:** 2026-08-21
- **Estado:** aceptada — decisión directa del usuario, al arrancar el ciclo 4.
- **Contexto:** las 35 imágenes de las tapas ya están bajadas y viven como másters fuera
  del sitio, en `Docs/INVESTIGACION/TapasDiscos/`. Hoy llegan a **una sola pantalla**: la
  ficha de disco de la Redondopedia, a 320 px. El usuario pidió otra cosa, textual:
  *"integrar las tapas reales a la página, utilizar los jpg reales. Recortarlos y usar
  detalles o usarlos de fondo."* Eso choca de frente con una fila de `UX-04` que dice
  igual de textual: tapas reales **"solo el juego adivinar la tapa o el disco [...] nunca
  como fondo decorativo de otra pantalla"**.
- **Por qué la regla decía lo contrario, y por qué eso ya no se sostiene:** `UX-04` se
  escribió bajo `D-04` (arte original rocambolesco, tapas reales acotadas) y en un momento
  donde el gate de derechos de `D-07` todavía existía — la cautela era de publicación, no
  de diseño. **`D-14` sacó ese cerrojo** y reencuadró el proyecto entero: fan site sin
  fines de lucro, riesgo asumido, si llega un reclamo se baja. La restricción de `UX-04`
  sobrevivió al encuadre que la justificaba. Lo que queda de `D-04` que sí sigue vivo es
  otra cosa: **la baja resolución y el crédito**, y esos no se tocan.
- **Decisión:** las tapas reales entran a **cualquier pantalla del sitio**, en tres formas
  — **detalle recortado** (un pedazo de la tapa, tratado como recorte pegado), **fondo
  velado** (la tapa detrás del contenido, con un velo que garantiza la lectura) y **ficha**
  (la tapa entera en baja, como ya está en la Redondopedia). Con cuatro condiciones que no
  son negociables:
  **(1) El crédito a Rocambole sigue siendo obligatorio donde aparezca una tapa.** Deja de
  alcanzar con "crédito al lado de la imagen", porque un fondo no tiene dónde poner una
  firma: hace falta un mecanismo, y lo define `experiencia` en `UX-04`.
  **(2) La legibilidad gana siempre.** Texto sobre tapa pasa AA o no va. El velo es un
  **token con test de contraste**, no una opacidad elegida a ojo en cada pantalla. Es la
  base que `D-19` declaró que no rota nunca, aplicada a un fondo nuevo.
  **(3) La forma sigue siendo la del proyecto.** Recorte de borde rasgado, borde grueso de
  serigrafía, rotación leve, tinta plana encima — no la imagen de encabezado a sangre con
  velo oscuro y texto blanco al medio, que es exactamente el tic genérico que veta
  `.claude/rules/diseno-marca.md`. Usar la tapa real **no habilita** a resolverla como la
  resolvería cualquier plantilla.
  **(4) La baja resolución de `D-04` sigue vigente.** Un fondo pide más píxeles que una
  estampilla de 320 px, y el número nuevo lo fija `experiencia`; el máster no llega nunca
  al sitio.
- **Lo único que esta decisión deja explícitamente prohibido:** usar como **respuesta
  correcta** de "adivinar la tapa" una imagen cuya edición no esté confirmada. No es una
  cautela legal: es lo único estricto que le queda al proyecto — si el archivo es un CD
  yanqui del 93 y la respuesta dice LP argentino del 86, **el juego le marca error al que
  se sabe el disco**. `RES-25` ya cazó ese caso concreto con *Oktubre*.
- **Alternativas descartadas:** *resolver todo con dibujos propios y dejar `UX-04` como
  está*, descartado porque el usuario pidió las tapas reales y porque no es o uno o el otro
  — los recortes originales de `public/arte/` conviven y siguen siendo el default del
  collage; *usar las tapas sin tocar la regla escrita*, descartado porque una regla que se
  incumple en silencio deja de ordenar nada y el próximo rol la va a leer y a obedecer,
  construyendo contra el sitio real; *tapas enteras a sangre como fondo de cada pantalla*,
  descartado por las condiciones 2 y 3 — rompe el contraste y trae de vuelta el slop que
  costó una corrida entera sacar; *esperar la ficha de evaluación de Coveralia para tocar
  nada*, descartado porque esa evaluación importa para **la edición de cada imagen** (o
  sea, para `US-04`), no para si un detalle puede vestir una pantalla.
- **Consecuencias:** `experiencia` reescribe la fila de `UX-04` y escribe `UX-05`, el
  catálogo de qué detalle de qué tapa viste cada sección bajo el mapa de `D-19`;
  `scripts/generar-tapas.mjs` gana los derivados (detalle y fondo) además de la baja que ya
  produce; `tokens.css` gana el velo y `contraste.test.ts` el par nuevo; el lienzo de marca
  gana la regla en la hoja 05, porque el circuito es diseño → tokens → test y no al revés.
  Y habilita de una vez **`US-04`**, que era el juego con la materia prima más cerca y la
  regla más en contra. El riesgo es el de `D-14` sin novedad: si llega un reclamo, se baja.
- **Dueños:** la regla y el catálogo son de `experiencia` (`UX-04` es suya); los valores de
  marca salen del lienzo; el riesgo lo asume el usuario bajo `D-14`. Esta decisión fija el
  principio y las cuatro condiciones, no los números.

---

## D-22 — Los temas enteros se alojan en el sitio, en mp3

- **Fecha:** 2026-08-22
- **Estado:** aceptada — decisión directa del usuario, textual: *"Vamos a alojar temas
  enteros en .mp3 seguro."*
- **Contexto:** hasta hoy, "alojar los temas completos" era una de las cuatro líneas de
  **Fuera de alcance** del brief, y la única vía al tema entero era Spotify. Eso arrastraba
  un problema que el proyecto venía sin poder cerrar: `RES-01` mostró que un jugador sin
  Premium probablemente no escuche el tema completo, `E-07` de `ADR-01` quedó registrado en
  `ESTADO.md` como **"la pregunta que más pesa"** —si un usuario free en Argentina no puede
  reproducir a demanda, ninguna vía cumple la promesa del brief—, y `BR-06` tuvo que
  redactarse justamente para **no prometer** lo que el sitio no podía dar. La contradicción
  de fondo era con el principio del propio proyecto: los molinetes abiertos (`D-14`) dicen
  que nada se le niega a nadie por no tener con qué entrar, y el tema completo era
  exactamente eso — algo que solo escuchaba el que tenía Premium.
- **Decisión:** el sitio aloja los temas enteros en mp3 y los sirve él mismo. Deja de estar
  en Fuera de alcance.
- **Alternativas descartadas:** seguir con fragmento propio + Spotify, descartada porque es
  el estado actual y es el que no cumple — deja al jugador sin Premium sin tema completo, que
  es cerrar el molinete; alojar solo los temas que los juegos necesitan (los 20 de `US-02`)
  en vez de los 105, descartada como decisión pero **no como orden de carga**: se puede
  empezar por esos 20 sin que eso cambie la decisión; alojar en un tercero (Archive, Drive,
  bucket externo), no descartada por el usuario sino **no planteada** — queda como pregunta
  abierta de abajo, porque cambia el costo y no la decisión.
- **Consecuencias, y son varias:**
  **(1) Se levanta el bloqueo que más pesaba.** `E-07` y `E-04` de `ADR-01` dejan de decidir
  si la promesa se cumple: el sitio ya no depende de Spotify para el tema entero. Spotify
  puede quedarse como enlace —no cuesta nada y suma para el que sí tiene cuenta— pero baja
  de ser *la promesa* a ser *un extra*. Quién decide eso: `arquitectura` en `ADR-01`, con
  `producto` revisando `BR-06`.
  **(2) `D-06` se simplifica en vez de crecer.** El usuario ya baja los temas de YouTube; lo
  que cambia es que deja de tener que recortar a mano cada fragmento, porque los pasos del
  reveal de `US-02` se pueden derivar del archivo entero. Si `arquitectura` lo confirma, el
  trabajo manual de `D-06` casi desaparece.
  **(3) El peso pasa a ser el problema real, y no es chico.** Contra las duraciones fichadas
  en `RES-20` —94 de los 105 temas las traen, suman 385 minutos— el catálogo completo son
  **unas 7,2 horas de audio**. Traducido, y esto es aritmética, no opinión:

  | Bitrate | Catálogo completo (105 temas) |
  |---|---|
  | 96 kbps | ~300 MB |
  | 128 kbps | ~400 MB |
  | 192 kbps | ~600 MB |
  | 320 kbps | ~1 GB |

  **(4) Y de ahí sale el que hay que mirar antes de subir el primer archivo: el repo.** El
  proyecto está en GitHub y Vercel construye desde ahí, así que meter cientos de MB de mp3
  al repo versionado es una decisión de infraestructura, no un detalle de carga. `RES-15` ya
  verificó que en Vercel Hobby **no hay cargo posible** —al agotarse un cupo el recurso se
  frena, no se factura—, o sea que el riesgo no es una factura sorpresa; el riesgo es que el
  sitio deje de servir, o que el repo se vuelva impracticable. Los límites concretos de
  Vercel para este volumen **no están fichados**: hace falta `RES-XX` de `investigador`
  antes de tomar la vía. Es lo único de esta decisión que conviene chequear antes y no
  después.
  **(5) El codec es la palanca, y no la fija esta decisión.** El usuario dijo mp3 y mp3
  queda. Pero si el peso resulta ser la restricción que manda, la tabla de arriba muestra
  que bajar el bitrate vale más que cualquier otra cosa, y que un codec moderno pesaría
  bastante menos a igual calidad percibida. Eso es de `arquitectura`, no de acá.
  **(6) `IDEA-10` (Guitar Hero) se desbloquea.** Era la única de las diez ideas guardadas con
  bloqueo estructural, y el bloqueo era exactamente este. Sigue sin estar empezada y sigue
  necesitando promoverse a `US-XX` (`BR-16`); lo que cambió es que ahora se puede.
  **(7) La exposición sube y el encuadre no cambia.** Servir la grabación entera es más que
  usar un fragmento, y conviene decirlo una vez en voz alta en lugar de dejarlo implícito.
  Pero el encuadre ya está decidido y no lo reabre esta decisión: `D-14` dice fan site sin
  fines de lucro, riesgo asumido, y si llega un reclamo se baja. Lo que sí vuelve más
  cargante es `BAJAR-EL-SITIO.md`: bajar el sitio ahora también significa bajar el audio.
- **Preguntas que quedan abiertas al usuario, y ninguna frena la decisión:** si los mp3 van
  adentro del repo o en un almacenamiento aparte; y si Spotify se queda como enlace o se
  retira del reveal.
- **Dueños:** la decisión y el riesgo son del usuario bajo `D-14`. La vía técnica —dónde
  viven los archivos, qué bitrate, cómo se derivan los pasos del reveal— es de
  `arquitectura` (`ADR-01`, `CTR-01.3`). La promesa que se le hace al jugador es de
  `producto` (`BR-06`). Los límites de Vercel, de `investigador`.

---

## D-23 — El audio va en dos niveles, y los 2,5 GB no entran al repo

- **Fecha:** 2026-08-23
- **Estado:** aceptada — el usuario trajo el número y decidió sobre una propuesta del hilo
  principal. Cierra la primera de las dos preguntas que `D-22` había dejado abiertas: *"si
  los mp3 van adentro del repo o en un almacenamiento aparte"*.
- **Contexto:** el usuario preguntó si convenía subir al repo **la discografía completa que
  tiene, 2,5 GB**, para usarla en juegos, ambiente y demás. Tres cosas de ese número, y las
  tres cambian la pregunta:

  1. **2,5 GB no es la discografía: es la discografía en calidad de archivo.** Contra las
     ~7,2 h que `D-22` calculó desde `RES-20`, esos 2,5 GB dan del orden de **770 kbps
     promedio** — más del doble de un mp3 a 320. Es lossless o casi. La tabla de `D-22`
     dice que el mismo catálogo a 128 kbps son ~400 MB, y a 96 kbps —el bitrate que
     `CTR-01` ya usa para el fragmento— unos 300 MB. **El peso no viene de cuántos temas
     son, viene del formato**, y la diferencia no la escucha nadie en un celular con datos
     móviles.
  2. **Git no es un disco.** Guarda cada versión para siempre y el audio ya viene
     comprimido, así que no delta-comprime: 2,5 GB en el repo son 2,5 GB en cada clone,
     cada checkout de CI y **cada build de Vercel**, para siempre. Y sacarlo después no es
     un `revert`, es reescribir la historia del repo.
  3. **Los topes conocidos lo dejan afuera.** GitHub bloquea archivos de más de 100 MiB
     (ningún mp3 llega, tranquilos) pero recomienda repos **por debajo de 1 GB** y
     "fuertemente" por debajo de 5. Del lado de Vercel, el número documentado —100 MB de
     fuente en Hobby— es el del despliegue **por CLI**, y este proyecto despliega **desde
     git**, que es otra vía. Ese hueco es exactamente lo que `D-22` dejó anotado como sin
     fichar y lo que ahora se le pide a `investigador` como `RES-50`.

- **Decisión:** tres partes.

  **(1) Los 2,5 GB no entran al repo.** Se quedan en la máquina del usuario como material
  de trabajo. De ahí salen los fragmentos, de ahí salen los mp3 que sirve el sitio, y de
  ahí sale la confirmación de oído de `CTR-04` que hoy tiene apagado el juego de `US-03`.

  **(2) Al sitio va un derivado, en dos niveles y no en tres:**

  | Nivel | Qué es | Cuánto pesa | Para qué |
  |---|---|---|---|
  | **Fragmento** | los 15 s de `CTR-01`, 96 kbps mono | **120 KB** × 104 ≈ **12,5 MB** | que los 104 temas con letra sean jugables en `US-02` |
  | **Tema entero** | el mp3 completo, a definir bitrate | ~4 MB c/u a 128 kbps | cumplir `D-22` con el que ya adivinó |

  **(3) El nivel "entero" se carga por demanda, no por catálogo.** Arranca por los temas
  que algún juego revela —del orden de 40, unos 160 MB— y no por los 105. Es el "orden de
  carga" que `D-22` ya había dejado explícitamente permitido.

- **Alternativas descartadas:**

  1. **Subir los 2,5 GB tal cual.** Descartada por las tres razones del contexto. No es una
     carga de material: es una decisión de infraestructura que en la práctica no se
     revierte, y encima paga peso por una calidad que el destino final no distingue.
  2. **Guardar la mitad de cada tema**, propuesta del usuario para que los 104 se pudieran
     jugar sin alojar 105 temas enteros. **Descartada por aritmética, no por criterio.** El
     juego de `US-02` necesita 15 segundos, no dos minutos: medio tema son ~1,4 MB contra
     los 120 KB del fragmento, **doce veces más para exactamente el mismo juego**. Y del
     lado de `D-22` tampoco alcanza — el que adivinó quiere el tema, y la mitad es media
     promesa. Lo que la mitad quería comprar ya lo compra el fragmento de `CTR-01`, y más
     barato.
  3. **Música de ambiente en el sitio.** No se descarta el gusto, se descarta la vía por
     default: en móvil el audio automático lo bloquean los navegadores, se le pisa al
     jugador lo que ya venía escuchando, y contradice la sesión de dos o tres minutos del
     brief. Si va, va **a pedido y con un control visible**, y lo diseña `experiencia`.
  4. **Alojar en un tercero** (Archive, bucket externo). **No descartada** — sigue abierta,
     igual que en `D-22`. Lo que cambió es la urgencia: con ~180 MB deja de ser la única
     salida. Si `RES-50` dice que el repo no aguanta, vuelve al primer plano.

- **Consecuencias:**

  **(1) El primer paso queda chico y no lo discute nadie.** 12,5 MB de fragmentos hacen
  jugables los 104 temas. Es la carga que se puede empezar hoy sin esperar ninguna ficha.

  **(2) `RES-50` importa más, no menos.** Con 2,5 GB no hacía falta preguntar: no entraba
  por ningún lado. Con ~180 MB la respuesta de Vercel es la que decide si el audio vive en
  el repo o afuera. Es lo único de esta decisión que conviene chequear **antes**.

  **(3) `D-22` mantiene su promesa entera.** Lo que se acota es el catálogo alojado, no la
  experiencia: el que adivina un tema lo escucha completo, sin cuenta, sin Premium y sin
  pedirle nada. Los molinetes siguen abiertos en los dos niveles.

  **(4) El destrabe de `US-03` es el uso más valioso de esos 2,5 GB, y no pasa por el
  sitio.** `CTR-04` deja llegar a `listo` por dos puertas —dos fichas de letra o
  confirmación de oído— y la primera **hoy no la cruza ningún ítem**: letras.com aportó 14
  temas con letra y cifraclub 82, con **solapamiento cero**. No hay atajo, alguien tiene que
  escuchar. Tener la discografía en la máquina es exactamente lo que lo hace posible, y no
  requiere subir un byte.

  **(5) Dos ideas de juego quedan planteadas y fuera de alcance.** Un juego tipo Crazy Taxi
  y otro tipo Doom, con el tema entero sonando de fondo. `D-05` fijó **cuatro** juegos para
  la v1 y ninguno es eso. Esta decisión no los mete ni los mata: si entran, entran como
  `US-XX` de `producto`, por la vía de `BR-16`. Lo que sí cambia es que el audio que
  necesitarían ya no es un bloqueo.

- **Preguntas que quedan abiertas, y ninguna frena la decisión:** cuántos temas enteros
  exactamente —depende de qué juegos revelan cuáles—; y si Spotify se queda como enlace,
  que viene abierta desde `D-22`.
- **Dueños:** la decisión y el riesgo son del usuario bajo `D-14`. El bitrate, la ubicación
  y si el fragmento se deriva del mp3 entero, de `arquitectura` (`ADR-01`, `CTR-01.3`). Los
  límites de Vercel y GitHub, de `investigador` (`RES-50`). El sonido de ambiente, de
  `experiencia`. Los dos juegos nuevos, de `producto`.

---

## D-24 — "Adiviná el tema" se hace calcado del juego de referencia: seis pasos y errar abre audio

- **Fecha:** 2026-08-23
- **Estado:** aceptada — decisión directa del usuario, con el juego de referencia sobre la
  mesa. Textual: *"Utilizar como plantilla del juego esta pagina que es basicamente el
  juego que queremos hacer"*, y *"no hay que reinventar la rueda, hay que aplicar este
  juego hecho a la página"*.
- **Contexto:** `US-02` estuvo dos ciclos en la cocina. El contrato estaba entero
  (`CTR-01`, `CTR-03`) pero con dos cosas sin cerrar: **cómo se responde** —`CTR-03.5`
  dejó `"opciones"` como valor de trabajo y pidió a `producto` que decidiera— y **la
  aritmética de `BR-02`**, que `arquitectura` ya había mostrado rota: con cuatro opciones
  y errar gratis, el que no reconoce nada sacaba 70 puntos de promedio. La revisión de
  `BR-02` del 2026-08-19 lo tapó con **intento único**: errás una vez y el tema se cierra
  en cero.

  El usuario trajo el juego que quiere. Está relevado en
  `Docs/SUGERENCIAS/HILO-mapa-del-juego-de-referencia.md`, jugado y medido, no mirado de
  costado. Y lo que ese juego hace es **exactamente lo contrario** de lo que `BR-02` había
  quedado diciendo.

- **Decisión:** cuatro partes.

  **(1) La escalera pasa de cinco pasos a seis, y de 10 a 15 segundos:**
  **0,1 · 0,5 · 2 · 4 · 8 · 15**. Los tres primeros son los que `CTR-01.9` ya tenía; lo
  que cambia es la cola, que ahora duplica hasta el final. Los 15 segundos no los inventa
  esta decisión: `D-23` ya había escrito *"los 15 s de `CTR-01`"* al partir el audio en
  dos niveles, y **`US-02` necesita 15 segundos** está en ese mismo texto.

  **(2) Errar es lo que desbloquea el audio.** Seis intentos por tema, uno por escalón.
  Cada respuesta equivocada —o cada "pasar"— abre el paso siguiente. Se acaban los seis y
  ahí sí el tema se cierra en cero. **Esto reemplaza el intento único de `BR-02`.**

  **(3) Se responde con un buscador con autocompletado, no con cuatro opciones.** El
  jugador escribe y **elige de una lista**; lo que viaja es la identidad del tema, no una
  cadena de texto. Pedido explícito del usuario: *"es importante el autocompletar de las
  canciones para agilizar el juego"*. Esto cierra `CTR-03.5` con un valor que el contrato
  no contemplaba: `modoRespuesta: "buscador"`.

  **(4) El pozo lo elige el jugador: todos los temas, o un disco.** También pedido
  explícito. La lista del buscador sigue siendo la de los 105 aunque el pozo sea de un
  solo disco.

- **Por qué la mecánica nueva no reabre el agujero que `BR-02` había tapado.** Es la
  pregunta que hay que contestar, porque la mecánica vieja existía justamente para eso.
  La cuenta cambia de raíz al cambiar el mecanismo de respuesta:

  | | Cuatro opciones (lo que `BR-02` temía) | Buscador sobre 105 títulos |
  |---|---|---|
  | Probabilidad de pegarla sin reconocer nada | 1 de 4 | 1 de 105 |
  | Seis intentos al azar rinden | esperado de 70 puntos | ~5,5% de sacar **algo** |

  Con cuatro opciones, errar gratis era una máquina de descartar. Con 105 títulos no
  descarta nada: seis intentos al azar dejan al jugador con 99 títulos sin probar. **El
  azar dejó de pagar, así que ya no hay que castigarlo.** Y hay un motivo de proyecto
  además del aritmético: cerrar el tema en el primer error deja al que entró sin idea
  escuchando una décima de segundo y nada más, que es cerrar un molinete (`D-14`).

- **La tabla de puntaje, provisoria y de `producto`:** 100 · 80 · 60 · 40 · 20 · 10, y
  **0 solo por no sacarla**. Las cinco primeras filas son las de `BR-02` sin tocar; la
  sexta la agrega esta decisión porque hay un escalón más. Cero sigue sin ser nunca el
  resultado de haber tardado.

- **Alternativas descartadas:**
  - **Dejar `BR-02` como está (intento único, cinco pasos) y no copiar el juego.**
    Descartada: es lo contrario de lo que pidió el usuario, y además el paso 5 y la rama
    de cero eran inalcanzables en la práctica.
  - **Mantener las cuatro opciones y sumarles la escalera de seis.** Descartada por la
    tabla de arriba: con opciones, seis intentos gratis es peor que cinco.
  - **Texto libre en vez de lista** (`modoRespuesta: "texto"`, que el contrato sí
    contemplaba). Descartada: obliga a decidir si "Ji ji ji" y "Jijiji" son la misma
    respuesta, y esa pregunta no tiene una respuesta buena. Con lista no existe.
  - **Copiar el juego de referencia entero, partida diaria incluida.** Descartada: una
    partida por día contradice "se entra, se juega, se cierra" y deja afuera al que llega
    un martes a la noche con ganas de tres vueltas.
  - **Copiar también su búsqueda difusa.** Descartada por ruido: se midió que `zzzzq`
    ofrece temas de ZZ Top.
  - **Copiar sus estadísticas y su comparación social.** Descartada por alcance y por
    `D-14`: sin cuentas, sin ranking.

- **Consecuencias:**
  1. **`US-02` deja la cocina y se juega.** Es el tercero de los cuatro juegos de `D-05`.
  2. **`BR-02` y `CTR-01.9` quedan desactualizados** y hay que rescribirlos. Los pedidos
     están en `Docs/SUGERENCIAS/`. Mientras tanto la única fuente de la escalera es
     `src/lib/tema/escalera.ts`, con la tabla del usuario escrita a mano en su test.
  3. **`CTR-03` va a v2** por el `modoRespuesta` nuevo. Nada de lo ya cargado se pierde:
     no hay banco cargado de este juego, y el que había que cargar a mano —veinte ítems
     con cuatro distractores cada uno— **ya no hace falta**. El catálogo sale de `RES-20`
     en build. Es trabajo de `contenido` que esta decisión borra, no que posterga.
  4. **El cuello de botella queda en un solo lugar: el audio.** El juego está entero y no
     tiene con qué sonar hasta que corran los fragmentos desde la máquina del usuario
     (`npm run generar-fragmentos`). Sin audio la pantalla lo dice y no se rompe.
  5. **Un número de `D-23` hay que corregirlo, y es a favor:** ahí dice "12,5 MB" para los
     104 fragmentos, pero eso son 120 KB cada uno, que es el peso de **10** segundos a
     96 kbps. A 15 segundos son ~180 KB, o sea **~19 MB** en total. Sigue siendo nada
     contra cualquier tope, pero el número escrito estaba viejo.
  6. **La escalera no vive en ningún dato.** Los seis pasos salen del mismo archivo de
     audio (`CTR-03.4`): si mañana cambia, cambia una constante y ningún JSON.
- **Dueños:** la decisión es del usuario. La tabla de puntaje y la mecánica de intentos
  son de `producto` (`BR-02`); la escalera en segundos y el `modoRespuesta`, de
  `arquitectura` (`CTR-01.9`, `CTR-03.5`). Lo construido por el hilo principal se ajusta a
  lo que esos dos escriban.

---

## D-25 — `US-03` sale con letras de fuente única, y se corrige jugando

- **Fecha:** 2026-08-25
- **Estado:** aceptada — decisión directa del usuario, tomada con la advertencia sobre la
  mesa. Se le ofrecieron tres salidas y se le dijo cuál era el riesgo de esta. Textual:
  *"salen con los temas que ya tenemos, si hay que cambiar algo lo veo jugando el juego"*.

- **Contexto: las dos vías de `CTR-04.6` están cerradas, y eso se midió, no se supuso.**

  El juego de completar la letra está construido desde el ciclo 6 y no se juega a propósito.
  `CTR-04.6` pone una sola condición de estado: para que un verso sea `listo` necesita **o**
  confirmación de oído contra el disco, **o** dos fichas de fuente de letra. Hoy hay 1.784
  versos candidatos y **los 1.784 están en `borrador`**.

  Al planificar el ciclo 9 se fue a ver por qué, y las dos vías están cerradas por motivos
  distintos:

  1. **Dos fuentes: imposible con lo que hay.** Cada tema del cancionero tiene **una sola**
     fuente —cifraclub 78, lacuerda.net 21, letras.com 5— y los 149 archivos crudos del
     scraper son **uno por tema**. Solapamiento cero, comprobado en el material crudo y no
     solo en el derivado. No es que sea caro cruzar: **no hay con qué cruzar**.
  2. **De oído:** los 26 huecos `_:__` de `src/data/letra-confirmaciones.json` siguen en
     blanco desde el ciclo 6. Son veinte minutos de una persona, y llevan tres ciclos sin
     que nadie los haga.

- **Decisión:** un verso puede llegar a `"estado": "listo"` **con una sola fuente de letra
  declarada**, sin confirmación de oído. `arquitectura` escribe la vía nueva en `CTR-04`.

  **Lo que la decisión cambia de verdad no es el rigor, es el orden.** Antes era *verificar y
  después publicar*; ahora es *publicar y corregir*. El usuario no dijo que los datos estén
  bien: dijo que se va a enterar jugando. Eso es una apuesta sobre **cuándo** aparece el
  error, no sobre si existe.

- **Lo que no cambia, y conviene que esté escrito porque es lo que evita que esto sea barra
  libre:**

  1. **El ítem sigue necesitando su fuente declarada.** Lo que se relaja es *cuántas*, no
     *si hay*. Un verso sin fuente sigue sin validar.
  2. **El tema sigue teniendo que estar en los 105 de `RES-20`.** Ese filtro no lo toca nada.
  3. **El rótulo sigue sin poder mentir.** Si el sitio muestra un verso sostenido por una
     sola transcripción de fans, no puede presentarlo como si estuviera cotejado.
  4. **Esto vale para `US-03` y para nada más.** No es una regla general sobre la veracidad
     del sitio. El banco del quiz sigue con `CTR-02` intacto.

- **🔴 Lo que esta decisión erosiona, dicho sin adornos.** `D-14` abrió casi todos los
  molinetes del proyecto y dejó **una sola cosa estricta**, con este argumento: si la
  respuesta está mal, *"el juego le marca error justo al que se sabe el tema"*. `CTR-04.6`
  es la traducción de esa frase a una regla corrible, y su propio contrato la nombra como
  *"la que protege lo único estricto del proyecto"*.

  **`D-25` la afloja.** No la borra —la fuente sigue siendo obligatoria— pero la afloja, y
  hay que decirlo así y no como una mejora de proceso. El proyecto acepta que en `US-03`
  algún jugador va a recibir un error injusto antes de que alguien lo corrija.

- **Las tres mitigaciones que hacen que la apuesta sea razonable**, en orden de cuánto
  aportan:

  1. **El botón de corrección** (frente D del ciclo 9). Es lo que convierte *"lo veo jugando
     el juego"* de una intención en un mecanismo, y lo extiende a cualquiera que juegue, no
     solo al que mantiene el sitio. **Sin el botón, esta decisión es solo un riesgo asumido;
     con el botón es un método.**
  2. **Elegir los versos menos riesgosos** (`T-138`). De 1.784 candidatos se eligen 15. Una
     transcripción se equivoca más en una palabra rara, en un pasaje mascullado o en una
     línea que no rima; se equivoca poco en un estribillo repetido y rimado. No cuesta nada
     y baja el riesgo más que cualquier regla.
  3. **Mostrar la fuente en el juego** (`T-145`). Cuando el jugador se topa con un verso
     dudoso, ve de dónde salió. Un error con la fuente a la vista se lee como una
     transcripción floja; el mismo error sin fuente se lee como que el sitio no sabe.

- **Por qué `US-07` no necesitó esta decisión, aunque toma del mismo corpus.** Los dos juegos
  salen de las mismas transcripciones de fuente única y **no corren el mismo riesgo**. En
  `US-03` el jugador escribe la palabra que falta: si la transcripción está mal, el error es
  suyo aunque tenga razón. En `US-07` ve unos versos y adivina **cuál es el tema**, y una
  palabra mal transcripta no cambia de qué tema se trata. Por eso uno sale con una decisión
  encima y el otro sale sin discusión.

- **Qué la revierte.** Cualquiera de estas tres, y ninguna requiere volver a discutir:

  - **Que aparezca una segunda fuente fichada** para los temas del banco. Ahí `CTR-04.6`
    vuelve a cerrar sola, sin tocar nada: la vía de las dos fuentes ya está escrita.
  - **Que alguien haga los 26 minutos de escucha.** La hoja está generada y esperando.
  - **Que las correcciones que lleguen muestren que el corpus está peor de lo que se
    pensaba.** Si el botón trae errores seguido, la apuesta salió mal y lo va a decir el
    propio mecanismo — que es, en el fondo, para lo que sirve.

- **Consecuencias:**

  1. **`CTR-04.6` se rescribe** (`T-131`, `arquitectura`). La condición de estado pasa de dos
     vías a tres, y la tercera tiene que dejar rastro de cuál es: un ítem `listo` por fuente
     única no se puede confundir con uno confirmado de oído.
  2. **El frente D deja de ser un agregado y pasa a ser parte de la mitigación.** Si el ciclo
     se corta y el botón queda afuera, `US-03` sale con una pata menos. Anotado en el plan.
  3. **`producto` no tiene que bajar el piso de `US-03`.** Los 15 salen de sobra de 1.784
     candidatos; lo que faltaba era la vía, no el material.
  4. **Queda una deuda que esta decisión no toca:** los 21 temas de lacuerda.net siguen fuera
     del banco por no tener ficha. Con 80 temas alcanza, así que no se fuerza.

- **Dueños:** la decisión es del usuario. La regla corrible es de `arquitectura` (`CTR-04`);
  la elección de los versos, de `contenido`; el botón y lo que promete, de `producto`
  (`BR-21`) y del hilo principal.

---

## D-26 — La escalera se topea en los 10 segundos de los fragmentos reales

- **Fecha:** 2026-08-26
- **Estado:** aceptada — consecuencia directa de dos decisiones del usuario que chocan
  entre sí, resuelta a favor de la más nueva.
- **Contexto:** `D-24` fijó la escalera del reveal en seis pasos que terminan en **15
  segundos**, y `D-23` dimensionó los fragmentos en 15 s. Pero lo que llegó de verdad fue
  otra cosa: el **PR #8** trajo **95 fragmentos recortados a mano, de 10,06 s** (64 kbps,
  mono, CBR — medidos por `scripts/ingerir-fragmentos.mjs`), con el pedido de terminar el
  juego con ellos. Y `catalogo.ts` rechaza el manifiesto entero si un fragmento dura menos
  que el último paso de la escalera — ese chequeo existe justamente para que el escalón
  más caro no devuelva silencio.
- **Decisión:** el sexto paso baja de 15 a **10 segundos** (`0,1 / 0,5 / 2 / 4 / 8 / 10`)
  y `DURACION_FRAGMENTO_SEG` baja a 10, **mientras los fragmentos midan 10**. Entre una
  escalera que promete 15 y reproduce 10, y una que promete 10 y cumple, gana la que no
  miente — es la regla del rótulo de `D-14` aplicada a un botón de audio.
- **Lo que se pierde, dicho de frente:** el último salto ya no duplica (8 → 10 en vez de
  8 → 15). La lógica de "cada paso te da el doble" de `D-24` se conserva en los cinco
  primeros y se achata en el último. Es el costo de usar el material real en vez de
  esperar el ideal.
- **Qué la revierte:** regenerar los fragmentos a 15 s con `generar-fragmentos.mjs`
  (necesita ffmpeg y los masters). Son dos líneas en `escalera.ts` y una en su test;
  ningún dato migra, porque la escalera nunca vivió en el JSON (`CTR-03.4`).
- **Dueños:** la escalera es de `arquitectura` (`CTR-01.9`) y la tabla de puntaje de
  `producto`; el puntaje **no cambia** (100/80/60/40/20/10). Esta decisión solo toca
  segundos.

---

## D-27 — La dificultad de "Sacalo por la letra" se infiere de las escuchas

- **Fecha:** 2026-08-27
- **Estado:** aceptada — decisión directa del usuario. Textual: *"Las dificultades podes
  inferirlas de la popularidad de la cancion, con la informacion de escuchas que sacamos
  inferi las dificultades, sin escucha por ahora es difícil"*.

- **Contexto.** `REV-08` encontró (`FIND-29`) que `US-07` repartía la ronda con un barajado
  puro: **`dificultad` no se leía en ningún punto del código**, y los 89 temas estaban en
  `sin-clasificar` porque el archivo de curaduría que `CTR-09.7` preveía nunca se escribió.
  El que llegaba sin saber nada podía recibir el tema más oscuro del catálogo como primera
  pregunta — el muro de entrada que `D-09` y `BR-01` existen para impedir.

  La salida obvia era pedirle a `contenido` **89 juicios a mano** de "qué tan conocido es
  este tema". El usuario eligió la otra.

- **Decisión:** la dificultad sale del ranking de escuchas de `src/data/popularidad.json`.
  Los temas **con medición** se ordenan por vistas y se parten en tercios —`facil`, `media`,
  `dificil`—; un tema **sin medición es `dificil`**.

- **Por qué es mejor que la etiqueta a mano, y no solo más barato.** No es una idea nueva
  del proyecto: **`BR-18` apartado (f) ya había hecho exactamente esto para `US-02`** en el
  ciclo 8, con este argumento — una etiqueta manual de "qué tan conocido es" se corrompe
  sola y nadie la mantiene.

  Y acá encaja todavía mejor que allá: en este juego **"qué tan conocido es el tema" no es
  un proxy de la dificultad, es la dificultad**. Sacar *Ji Ji Ji* por un verso es fácil
  porque lo cantó todo el mundo; sacar un lado B de *Momo Sampler* es difícil por lo mismo
  al revés. La medición no aproxima lo que se quiere medir: lo mide.

- **Un detalle del reparto que no es obvio:** los temas sin medición **no entran al
  ranking**, se les asigna `dificil` directo. Si ocuparan lugar en los tercios, empujarían
  a los medidos hacia arriba y un tema de popularidad media pasaría a `facil` por el peso
  de los que nadie midió — la etiqueta diría "fácil" por un motivo que no tiene nada que
  ver con lo conocido que es el tema.

- **🔴 Lo que esta decisión produce hoy, y hay que decirlo en vez de festejar.**
  `popularidad.json` tiene los **105 temas en `sin-video` y cero mediciones**: la clave de
  YouTube (`YT_API_KEY`) nunca se cargó, así que la fase de resolución no corrió nunca.
  Con eso, la regla devuelve **`dificil` para los 89**, y el juego **sigue sin escalonar**.

  La diferencia con antes no es de funcionamiento, es de honestidad: antes el barajado era
  **accidental** —nadie había conectado la dificultad— y ahora es la **consecuencia
  declarada** de que falta un dato. El generador lo grita en cada corrida en vez de dejar
  que el tablero diga ✅.

- **Qué lo prende, y es un comando:**

  ```
  YT_API_KEY=... npm run ingerir-popularidad -- --resolver
  ```

  El día que eso corra, los tercios aparecen solos y `BR-01` empieza a cumplirse **sin
  tocar una línea de código**. Es la única cosa que separa a `US-07` de tener
  escalonamiento real.

- **Consecuencias:**

  1. **`CTR-09.7` cambia de eje.** El archivo de curaduría manual (`por-la-letra-curaduria.json`)
     deja de ser el camino previsto y no se escribe. `dificultadSegun` queda fijo en
     `'youtube'`, que era el "plan B declarado" del contrato y pasa a ser el plan A.
  2. **`sin-clasificar` deja de usarse** en la práctica. Sigue en el enum del schema: sacarlo
     obligaría a una versión de contrato por un valor que ya no se emite.
  3. **La cuota de fáciles de `US-07`** (mínimo 15 sobre el piso de 60) **no se cumple hoy**,
     y no se puede cumplir sin la clave. Es de `producto` decidir si eso frena algo — mi
     lectura es que no, porque `US-07` está fuera del "Listo" de la v1 por `D-05`.
  4. **Le sirve también a `US-02`**, que tiene la misma dependencia por `BR-18` (f). Una sola
     corrida de la clave destraba los dos juegos.

- **Dueños:** la decisión es del usuario. El ranking y su vigencia son de `BR-18`
  (`producto`); el reparto en tercios vive en `src/lib/por-la-letra/dificultad.ts` con sus
  cinco pruebas.

## D-28 — El reloj entra a "Adiviná el tema", corre callado, y la vuelta se comparte como tarjeta

- **Fecha:** 2026-08-27
- **Estado:** aceptada — pedido directo del usuario. Textual: *"Ademas arma el boton
  compartir que arme un link para jugar y la imagen de como le fue al jugador, mas que el
  puntaje es importante y divertido saber en cuanto tiempo y que temas adivino"*. Las tres
  bifurcaciones se le consultaron por separado y eligió las tres recomendadas.

- **Contexto.** `US-02` puntuaba una sola cosa: **cuánto audio necesitaste** (la escalera
  de `D-24`, topeada por `D-26`). Eso es la mitad del juego. La otra mitad es lo que
  cualquiera cuenta al salir de una partida —*la saqué al toque*— y no se medía en ningún
  lado. Compartir, además, era una línea de texto con un número: `160 de 400`. Nadie puede
  leer eso sin abrir el juego, y sobre todo **no dice qué temas salieron**, que es
  justamente lo que da ganas de contar.

- **Decisión, en tres partes.**

  1. **El reloj corre callado.** Se mide por tema, se muestra al revelar y se suma en el
     resultado, pero **no hay ningún número subiendo en pantalla mientras se juega**. La
     alternativa —un contador a la vista en la cabecera— es más deportiva y se descartó por
     `D-14`: un cronómetro corriendo convierte una partida de dos minutos en una prueba, y
     el que llega sin saber nada ya tiene bastante. El dato aparece cuando es premio, no
     cuando es presión.

     Dos reglas lo hacen honesto, y están en `src/lib/tema/reloj.ts` con doce pruebas: para
     cuando la pestaña se esconde (atender el teléfono no puede arruinar la vuelta) y mide
     **solo el tema, no la ficha** — leer la revelación es gratis.

  2. **El tema revelado viste la tinta real de su disco.** Los diez colores están
     muestreados de las tapas (`RES-37`), viven en `tokens.css` y los diez pasan AA sobre
     `--fondo`. Este juego no usaba ninguno: revelaba los 105 temas con el mismo naranja de
     Lobo suelto, que es el color de la **sección**, no del tema. Y acá el tema no es el
     contenido de la pantalla, **es la respuesta**.

     No contradice a `D-19`, que reparte un disco por **categoría**: la pantalla sigue
     siendo `mitologia` y la base no rota (fondo, grano, zona pulgar, acierto y error
     siguen igual). Lo que rota es la ficha del tema. El precedente ya estaba escrito en
     `tokens.css` para el cancionero: *"la misma idea llevada a su conclusión, no una idea
     nueva"*.

  3. **La vuelta se comparte en dos piezas que dicen lo mismo:** la dirección de siempre
     (`armarLink`, `ADR-02`, que es el molinete abierto) y **una tarjeta de 1080 × 1350**
     dibujada en el navegador con el setlist de la vuelta: qué temas salieron, cuánto audio
     hizo falta en cada uno y cuánto se tardó, con el tiempo total abajo de todo. Vertical y
     no apaisada porque lo que se manda por teléfono se mira en vertical; el apaisado
     `1200 × 630` sigue siendo el de la previsualización del sitio (`public/tarjeta.png`) y
     no se toca.

- **Consecuencias:**

  1. **La jerarquía del resultado se da vuelta.** El número grande de la pantalla pasa a
     ser **el tiempo**; el puntaje se queda, en su renglón, abajo. El setlist deja de ser
     una nota al pie y pasa a ser la pieza central.
  2. **Compartir puede fallar sin dejar a nadie afuera.** Si la tarjeta no se dibuja, se
     comparte igual sin ella; si no hay menú del sistema, se copia; si no hay portapapeles,
     la dirección queda escrita y seleccionable. Misma escalera que el botón de corrección.
  3. **La tarjeta no lleva ningún dato de la persona** — ni nombre, ni aparato, ni de dónde
     entró. Lo que no se junta no se puede filtrar (`armar.ts`, mismo criterio).
  4. **Sale un archivo nuevo de infraestructura, `src/lib/letra/discos.ts`.** La lista de
     los diez discos vivía en `temas.ts`, que importa `node:fs`; el navegador ahora la
     necesita. Ver `D-29`.

- **Dueños:** la decisión es del usuario. Los criterios de aceptación de `US-02` son de
  `producto`, y el pedido de actualizarlos quedó en
  `Docs/SUGERENCIAS/HILO-para-producto-reloj-y-tarjeta-US-02.md`.

## D-29 — Ninguna isla puede importar un módulo de Node, y ahora hay un test que lo mira

- **Fecha:** 2026-08-27
- **Estado:** aceptada — es la corrección de un defecto que produje construyendo `D-28`.

- **Contexto, que es el defecto.** `src/lib/tema/paleta.ts` necesitaba la lista de los diez
  discos y la importó de `src/lib/letra/temas.ts`, que la exportaba — y que **importa
  `node:fs` en su primera línea** porque parsea la ficha `RES-20`. En el navegador eso es
  fatal: el módulo queda afuera, la importación tira, y **con la isla muerta el juego entero
  deja de responder**. La portada quedaba dibujada y no pasaba nada al tocar un disco.

- **🔴 Lo grave no es el error, es quién no lo vio.** `npm test` pasó (en Node existe `fs`).
  `npm run check` pasó (los tipos estaban perfectos). `npm run build` no se quejó (la página
  es estática y sale igual). **Lo agarró abrir la página en un navegador**, que es
  exactamente la clase de verificación que este proyecto decidió no dejar librada a que
  alguien se acuerde de mirar.

  Es el mismo patrón que `REV-08` ya había señalado por cuarto ciclo: el defecto no estaba
  en ningún ítem, estaba en el conjunto — acá, en el grafo de importaciones.

- **Decisión, en dos partes.**

  1. **La lista se muda a un archivo hoja, `src/lib/letra/discos.ts`, que no importa nada.**
     `temas.ts` la re-exporta, así que nada de lo que ya la usaba cambió. No es un patrón
     nuevo: `temas.ts` ya lo había hecho con los normalizadores de texto, y con el mismo
     argumento escrito ahí. Lo que faltaba era aplicárselo a la lista de discos. **Sigue
     habiendo una sola lista.**
  2. **`src/lib/islas.test.ts` recorre el grafo de importaciones desde cada archivo de
     `src/scripts/` y falla si en el camino aparece un `node:*`.** No mira solo el archivo
     de la isla, mira **todo lo que alcanza** — que es lo que importa, porque `paleta.ts` no
     tenía una sola línea de Node y sin embargo lo traía. Informa el camino entero, no el
     archivo culpable: cuando esto falla, lo que hace falta saber es por dónde se llegó.

- **Consecuencias:**

  1. **Los `import type` no cuentan**, y está probado con un caso real. TypeScript los borra
     al compilar. La primera versión del test los contaba y acusó a `completar-la-letra` de
     arrastrar `node:fs` cuando lo único que importa de ahí son dos tipos. **Un guardián que
     grita por algo que no pasa se termina apagando, y con él se apagan los avisos que sí
     importan.**
  2. **El test se prueba contra un camino que existe de verdad** (`catalogo.ts`, que llega a
     `node:fs` en dos saltos). Un test que solo verifica ausencias no demuestra que sepa
     buscar, y se vuelve verde por vago sin que nadie se entere.

- **Dueños:** hilo principal. La regla que esto hace cumplir ya estaba escrita en
  `.claude/rules/codigo-juegos.md` ("arquitectura de islas") y en el encabezado de
  `temas.ts` ("corre en build y en los tests, nunca en el navegador"); lo que no había era
  con qué verificarla.

## D-30 — En el juego que se lee, el número grande son los versos y no el reloj

- **Fecha:** 2026-08-27
- **Estado:** aceptada — sale del ciclo estético de `US-07` que pidió el usuario ("el mismo
  ciclo estético" que `US-02`). Es la decisión que **se apartó** de copiar al hermano, y por
  eso está escrita.

- **Contexto.** `D-28` le puso reloj a "Adiviná el tema" y dejó el tiempo como el número
  grande del resultado, porque el usuario pidió saber *"en cuánto tiempo y qué temas
  adivinó"*. Al pedir el mismo ciclo para "Sacalo por la letra", lo obvio era portar
  `reloj.ts` y listo.

- **Decisión: no se porta el reloj.** El hermano **se escucha** y éste **se lee**, y eso
  cambia qué mide un cronómetro:

  - Allá el audio dura 0,1 segundos y después decidís: el reloj mide **decisión**.
  - Acá, en el cuarto escalón, hay que **leer ocho versos**. El reloj mide velocidad de
    lectura, que no es una habilidad de este juego. Cronometrarla castiga al lector lento
    por leer, y eso es cerrar un molinete (`D-14`) en la única pantalla del sitio hecha de
    texto.

  Lo que va en su lugar es la moneda propia del juego, la de `BR-20`: **con cuántos versos
  lo sacaste**. Es el equivalente exacto del "cuánto audio te hizo falta" del hermano, y
  además es un dato que el juego ya producía en cada tema **y tiraba** — lo único que
  sobrevivía a la vuelta era `puntaje`.

- **Consecuencias:**

  1. **La clase del bloque grande dejó de llamarse `reloj`.** Es `.cifra`, en los dos
     juegos: la maqueta es la misma, el dato no. Una clase llamada `reloj` conteniendo
     "40 versos" es una mentira esperando al próximo que lea.
  2. **La tarjeta compartible se volvió compartida** (`lib/tarjeta/plan.ts` y
     `scripts/tarjeta.ts`, antes `lib/tema/tarjeta.ts` y `scripts/tarjeta-tema.ts`). No
     sabe de qué juego es: recibe el nombre, el token que lo viste, y **un número grande
     con su rótulo**. Por eso el campo se llama `hero` y no `tiempo` — un módulo que
     hablara de milisegundos obligaría a este juego a inventarse un reloj que no le sirve.
  3. **El tramo se calcula sobre temas sacados, jamás sobre puntos.** Cinco de cinco
     sacados siempre en el último escalón dan 200 sobre 500 (40%), y el que los sacó todos
     se llevaría la línea del que sacó la mitad.

- **Dueños:** la decisión es del hilo principal, sobre el pedido del usuario. `BR-20` (la
  escalera de versos) es de `producto`; el reparto de registros por pantalla, de
  `experiencia`.

## D-31 — La hoja de versos es un recorte pegado que crece, y `UX-08` ya lo decía

- **Fecha:** 2026-08-27
- **Estado:** aceptada. **No es una idea nueva: es una spec de `experiencia` que llevaba un
  ciclo escrita y sin construir.**

- **Contexto, y es lo incómodo.** El hallazgo más grave del ciclo estético de `US-07` no
  fue un defecto de gusto: fue que `UX-08` §4 especificaba la pieza central del juego con
  todas las letras —*"la hoja entera es un recorte pegado, borde completo (las cuatro
  caras, nunca solo la izquierda), fondo `--fondo-elevado`, esquina de estampa"*, más *"un
  fino filete inferior separa cada renglón del siguiente"*— y lo que había en `juego.css`
  eran **tres propiedades de layout y ninguna de dibujo**.

  O sea: el juego se construyó, el tablero decía ✅, y la mitad visual de la hoja de
  `experiencia` no había entrado nunca. Es la misma clase de hueco que `REV-08` viene
  encontrando desde el ciclo 8 — el defecto no está en ningún ítem, está en el conjunto.

- **Decisión, en tres partes.**

  1. **Se construye la spec**: borde completo en el apoyo de Momo, fondo elevado, esquina
     de estampa, sombra dura desplazada, y filete por verso. El filete **no es adorno**: en
     este juego contar versos es contar el precio, y sin él un verso largo que envuelve se
     leía como dos versos, o sea como un intento gastado que no se gastó.
  2. **No se construye la rotación** que esa misma spec pedía. La hoja es el contenedor de
     scroll, no un recorte estático: un `transform` ahí crea bloque contenedor y complica
     el scroll. El borde teñido y la sombra ya son el recorte pegado.
  3. **Y se agrega algo que la spec no pedía: la hoja crece con los versos.** Estaba en
     `flex: 1 1 auto`, o sea que ocupaba toda la banda libre desde el arranque — medido,
     **545 px de recorte con un solo verso adentro**. Con `flex: 0 1 auto` y
     `margin-bottom: auto` toma el alto de su contenido y el buscador sigue clavado abajo.
     Y hace **literal** lo que `UX-08` §0 decía de la escalera: *"la barra no existe, los
     versos acumulados SON la barra"*. Si la hoja crece a cada escalón, la barra se dibuja
     sola con el contenido, sin dibujar ninguna barra. Medido: 63 → 106 → 216 → 385 px.

- **Consecuencias:**

  1. El aviso de escalón dejó de ser invisible: `.verso--nuevo` tiñe el filete de los
     versos que trajo el escalón en curso, y un rótulo vivo dice cuántos tenés. Ese rótulo
     **es además el nombre accesible de la hoja** — antes la hoja era `role="status"` con
     `aria-label`, así que al abrir cada tema el lector de pantalla anunciaba el contador
     **en vez del verso**.
  2. **La pieza más grande del tablero dejó de vestir el disco equivocado.** La lista del
     buscador tenía el borde de Lobo suelto en el juego de Momo Sampler; ahora cada tablero
     declara su `--tinte-lista`.

- **Dueños:** `UX-08` es de `experiencia` y no se tocó — se construyó. La única parte que
  se apartó de la spec (la rotación) está justificada arriba y queda anotada como tal.

---

## D-32 — El movimiento es del lugar, no del elemento

- **Fecha:** 2026-09-01
- **Estado:** aceptada. Ciclo 11, construida y verificada antes de escribirse acá.
- **Consume:** `UX-20` (la doctrina, de `experiencia`), `ADR-03` (el mecanismo del
  tránsito), `ADR-04` (la cama de cinta), `CNT-13` (los nombres del lugar), `D-14`
  (molinetes abiertos), `D-19` (la mezcla), `.claude/rules/diseno-marca.md`.

- **Contexto.** El usuario pidió que el sitio entero fuera una experiencia inmersiva, *"que
  cada paso se sienta como meterse en un universo mitológico misterioso"*. La medición del
  punto de partida es de dos líneas: **todo el sitio tenía dos movimientos** —los 120 ms del
  borde de una opción y el vuelo de la mosca— y **ni un solo token de movimiento**. El mundo
  estaba construido y no se movía.

  Y con el pedido venía una trampa: **casi todo lo que se hace cuando piden "inmersivo" ya
  estaba vetado en este repo.** El resplandor, el desenfoque, el degradado, la tarjeta que
  se levanta, el héroe que aparece con fundido, el micro-rebote. Un ciclo de inmersión sin
  doctrina era la corrida anti-slop al revés.

- **La decisión, en una línea:**

  > **Nada en este sitio se mueve para llamar la atención sobre sí mismo. Lo que se mueve es
  > la cámara: el aire, el fondo, la tinta, el paso de una pantalla a la otra.**

  Un botón que rebota es un botón pidiendo aplausos. Una sala que respira es un lugar.

- **Los cuatro límites que la vuelven ejecutable** (`UX-20` §1, con número):

  1. **400 ms** el paso más largo — y **200 ms** el cruce entre pantallas (`ADR-03` §6.2).
  2. **2 capas** de fondo como techo: el grano, que no rota nunca, más un recorte real
     velado. Tres capas dejan de tener un peor caso que `contraste.test.ts` pueda auditar.
  3. **0 ms** hasta que la acción principal es tocable. Es `D-14` aplicado a una animación:
     una pantalla que hay que esperar es un molinete nuevo, con forma de animación.
  4. **8 %** de recorrido máximo de una capa al desplazar.

- **Y la contracara, que es lo que hace creíble al resto: el misterio lo sostiene el rótulo
  frío.** `LEYENDA`, `TESTIMONIO`, la ficha `RES-` y las tres pantallas de registro 3
  —Bulacio, Olavarría, la muerte del Indio— **no se decoran, no se atmosferan y no suenan.**
  Un sitio donde todo es niebla no tiene misterio: tiene humo. El misterio necesita piso
  firme en algún lado, y el piso es el rótulo.

- **Lo que se construyó con esto, y por qué cada cosa pasó el filtro:**

  | Pieza | Se mueve | Por qué no es el elemento pidiendo aplausos |
  |---|---|---|
  | El umbral de la portada | el grano, la figura, el ángulo de la marca | ninguna de las tres es tocable, y la marca **llega ya estampada**: se endereza, no aparece |
  | El paso entre pantallas | la tinta entera | es la cámara bajando un escalón, no un elemento entrando |
  | La deriva de la franja | una sola capa fija, 8 % | es aire; adentro de una caja acotada descubriría su borde, y ahí no se puso |
  | La mosca | sigue volando | hace catorce ciclos que está ahí y es lo único vivo del sitio |
  | El borde de una opción | 120 ms | **no es atmósfera, es información**, y por eso es lo único que el corte de movimiento reducido no apaga |

- **Consecuencias, y la primera es la que más importa:**

  1. **El corte de `prefers-reduced-motion` dejó de ser una guillotina.** Era un `*` con
     `!important` que apagaba todo, incluida la respuesta al toque. Ahora **opera por familia
     de token**: se apaga la cámara, nunca el dedo. Era un P3 abierto desde el 2026-08-24.
  2. **Un tiempo suelto en un componente pasa a ser el mismo defecto que un hex suelto.**
     `src/lib/movimiento.test.ts` falla el build si aparece una duración o una curva fuera
     de `tokens.css`, si una animación no declara su equivalente quieto, o si alguien mete
     un enrutador de cliente.
  3. **El sistema de marca tiene hoja de movimiento** (hoja 12 del lienzo), y el circuito se
     respetó en el orden que manda: lienzo → `tokens.css` → componentes.
  4. **Lo que no se puede auditar a máquina queda dicho como se reconoce que falla**
     (`UX-20` §6): un elemento con animación propia que ningún otro comparte, un paso que
     pasa de 400 ms, y —la más barata y la más importante— que con el movimiento apagado el
     sitio diga **menos** que con el movimiento prendido.

- **Lo que esta decisión no dice.** No dice que el adentro de la partida tenga que moverse:
  el paso entre pregunta y devolución quedó fuera del ciclo a propósito, porque es el gesto
  que más se repite y donde un beat de más se paga cuarenta veces por vuelta. Si `REV-10`
  dice que la doctrina funciona afuera, el adentro es el ciclo siguiente.

---

## D-33 — El acierto es el único grito del sitio

- **Fecha:** 2026-09-02
- **Estado:** aceptada. Ciclo 12, construida y verificada antes de escribirse acá.
- **Consume:** `UX-22` (la doctrina, de `experiencia`), `RES-54` (cómo se imprime una
  serigrafía de verdad), `ADR-05` + `CTR-12` (las separaciones), `CNT-14` (las palabras de
  la imprenta), `D-32` (el movimiento es del lugar), `D-19` (la mezcla), `D-21` (el crédito
  de tapa), `RES-06` y `RES-37`.
- **La probaron:** `T-199`..`T-208`. La estampa por pasadas (`T-200`), el acierto que suena
  entero (`T-201`), la sala que se vuelve el disco (`T-202`), "dala vuelta" (`T-203`), la
  cinta que gira (`T-204`), la tirada como afiche (`T-205`), el zoom que se abre (`T-206`),
  el registro en toda la página (`T-207`) y el rodillo con la ficha estampada (`T-208`).

- **Contexto.** `D-32` convirtió el sitio en un lugar y dejó una cosa deliberadamente
  afuera: **el premio**. Cuando alguien sacaba un tema, la revelación era una ficha de
  texto —el título, la pista, los puntos, un botón—, correcta y sobria, y **la tapa no
  aparecía**. El jugador se llevaba el nombre del disco y no el disco. Y eso pasaba con las
  diez tapas ya en el repo, con su paleta medida píxel por píxel viviendo en `tokens.css`
  desde `RES-37`: todo el material de Rocambole bajado y fichado, y el momento en que más
  se lo necesita sin usarlo.

  El pedido del usuario fue textual: *"que te sorprenda la tapa cuando adivinás"*.

- **La decisión, en una línea:**

  > **El acierto es el único momento en que algo puede durar más de un paso y ocupar la
  > pantalla. No es un elemento pidiendo aplausos: es la sala volviéndose el disco.**

  Es la excepción de `D-32`, y es una sola. `voz-ricotera.md` §7 ya lo decía del texto
  —*"solo grita el acierto, que es un grito de verdad"*—; esto lo extiende al movimiento.

- **El techo, que es lo que impide que la excepción se coma la regla** (`UX-22` §1.1):
  cada pasada **≤ 400 ms**, la secuencia entera de cuatro compases —clara, media, clave, el
  fijado de la foto— **≤ 1200 ms**, y el fallo es **una sola tinta**. Los cuatro límites de
  `UX-20` siguen enteros: nada bloquea, nada retrasa el dedo, nada pisa un par testeado, y
  con el movimiento apagado la estampa aparece ya impresa y el sitio dice lo mismo.

- **Y la forma que toma: el sitio no se dibuja, se imprime.** `RES-06` dice cómo trabaja
  Rocambole —*"artesanal, con rodillo y serigrafía"*—. El ciclo 11 tomó el collage; este
  toma la serigrafía. La tapa que sacaste no se muestra: **se estampa por pasadas**, un
  color por vez, con el registro apenas corrido, sobre papel. Si no la sacaste, te queda en
  la tinta de la clave: lo que una imprenta te da cuando no pagaste el color.

- **Las tres cosas que separan esto de un "efecto de impresión" de biblioteca**, y las tres
  se verifican:

  1. **Los colores son los medidos de esa tapa** (`RES-37`), no una paleta. Los lee el
     taller de `tokens.css`, el único lugar del repo donde puede vivir un hex, y
     `pasadas.test.ts` falla si una separación deja de llevar el color de su disco.
  2. **El orden de las pasadas es el de una serigrafía de verdad** (`RES-54`), no el que
     queda lindo: clara, media, clave, y la clave última.
  3. **La clave sola del fallo es una decisión del juego** —te faltó el color—, no un
     estado a medio cargar.

- **Consecuencias:**

  1. **El registro imperfecto quedó como recurso permanente y estático** en la letra grande
     de todo el sitio (`UX-22` §8): un eco del texto corrido 2 px en el apoyo del disco de
     esa sección. **No es movimiento** —llega así desde el primer cuadro— y **no es la
     tinta que se lee**, así que no agrega un par a `contraste.test.ts`. Como es la única
     sombra que `diseno-marca.md` admite, es la más fácil de volver tic: `estilos.test.ts`
     la encierra en una lista cerrada de selectores y falla si toca un párrafo, un rótulo o
     uno de los tres artículos de tono grave.
  2. **La tapa entró en las dos puntas del juego de tapas.** `UX-13` §4 había dejado por
     escrito que el premio del formato splash es ver la obra entera después de adivinar por
     un pedazo, y que no se podía. Ahora se puede, y sin mecanismo nuevo: es el mismo de
     acá (`T-206`).
  3. **Nada de esto se estampa en un artículo.** `UX-20` §2 dice que un artículo no se
     mueve, y este ciclo no lo revisa: la ficha de disco de la Redondopedia gana el marco
     —papel, sello, registro— y llega así desde el primer cuadro. Lo que se estampa es el
     marco, nunca la fotografía de adentro.
  4. **No se inventó una letra que no existe.** Las fuentes fan que el sitio aloja cubren,
     verificado glifo por glifo, tres nombres de disco. Esos tres se estampan con su letra;
     los otros siete van en la rotulada, con su tilde real.

- **Lo que esta decisión no dice.** No dice que el quiz ni "Completá la letra" tengan que
  imprimir nada: ahí el premio es la explicación, y un ciclo que imprime tapas no tiene qué
  imprimirles. Tampoco toca la tarjeta que se comparte: `D-21` dice que una tapa afuera del
  sitio viaja sin su crédito, y lo que se imprime acá se imprime adentro.

---

## D-34 — Una capa de fondo es una pasada, no un campo

- **Fecha:** 2026-09-02
- **Estado:** aceptada. Ciclo 13, construida y verificada antes de escribirse acá.
- **Consume:** `D-19` (la mezcla), `D-21` (el crédito de tapa), `D-32` (el movimiento es
  del lugar), `D-33` (el acierto es el único grito), `UX-04` (la regla madre del despiece),
  `UX-20` §3.4 (las tres pantallas graves), `ADR-05.1` (la clave lleva `--fondo`),
  `RES-06` y `RES-54` (cómo se imprime una serigrafía).
- **La probó:** el ciclo 13 entero, y sobre todo la corrida de auditoría del 2026-09-02 que
  midió, pantalla por pantalla, dónde cortaba cada capa.

- **Contexto.** El pedido fue textual: *"que no quede duro ni cortado, que los fondos se
  integren bien"*. Medido antes de tocar nada, a 375×812, había dos cosas distintas y una
  era la causa de la otra:

  - **La franja del portal arrancaba en y=568 con una línea geométrica de x=0 a x=375.** El
    velo es un lavado plano —dos paradas idénticas— que vale lo mismo en el centro que en
    el último píxel, así que la multitud de *Oktubre* empezaba de golpe.
  - **Y la capa medía el alto del documento.** En `adivinar-el-tema`, `.tapa-fondo` salía
    343×1513 sobre un archivo de 591×381: `cover` la escalaba a 2347×1513 y se veía **el
    14,6 % de la tapa con un aumento de cuatro veces**. Una tira vertical borrosa de algo
    irreconocible, cuyo borde de abajo era otra línea recta.

- **La decisión.** Una capa de fondo **tiene una dirección, un principio y un final**. Los
  dos extremos de la pasada se apagan en mota; los costados los corta el esténcil. Si la
  pasada sigue de largo por un lado —se va de la ventana—, **ese lado no se desgasta**.

  Y el techo: una capa no puede medir más de una ventana. Lo que se estira con el documento
  deja de ser un lugar y pasa a ser una mancha.

- **Cómo se hace, y por qué no es un degradado.** La tabla anti-slop veta el degradado
  decorativo por nombre, y con razón. Lo que hay acá es una máscara de dos capas: un núcleo
  transparente hasta el 55 % de la franja de desgaste, y encima la veta de
  `--textura-rodillo`. **En la mitad exterior de la franja la única alfa que existe es la
  de la textura**, así que lo que se ve no es un desvanecido: es la racleta levantando. Es
  la misma decisión que ya había tomado `.rodillo` cuando eligió enmascarar `currentColor`
  en vez de dibujar una línea.

  Sin `mask-composite`, además, y no por pereza: sin operador declarado las capas se unen,
  que es exactamente lo que hace falta, así que un motor que no lo entienda no puede
  arruinarlo.

- **Lo que esto le da al sitio, más allá del borde.** El sitio es 80 % negro y ese negro no
  significaba nada: era el rectángulo muerto donde no pusieron nada. Con esta regla es **el
  papel donde no llegó la tinta**.

- **Consecuencias:**

  1. **El velo no se toca nunca.** `linear-gradient(var(--velo-tapa), transparent)` es la
     forma obvia de "integrar" un fondo y **pasa el test viejo por subcadena**, dejando
     media foto desnuda debajo del texto. El velo se queda plano y lo que se desvanece es
     el alfa de la capa entera. Hay un test nuevo que lo mira.
  2. **Enmascarar sólo puede mejorar el contraste.** El peso de la foto en el compuesto
     pasa de 0,14 a 0,14·m y nunca sube, así que el peor caso que mide `contraste.test.ts`
     sigue siendo el peor caso y no entra ni un par nuevo.
  3. **Es reposo, no movimiento.** No hay `@keyframes`, no hay tiempos, no hay curvas: la
     lista `ANIMACIONES` de `movimiento.test.ts` queda intacta y el corte de
     `prefers-reduced-motion` no tiene nada nuevo que apagar. Es del mismo material que
     `--registro`.

- **Lo que esta decisión no dice.** No dice que toda pantalla tenga que tener fondo: cinco
  no lo tienen y está bien que así sea. Y no habilita el campo fijo con desgaste en los
  cuatro bordes: eso es una viñeta, que es lo único en lo que esto se puede convertir si se
  usa mal. Ninguna máquina puede verificar esa diferencia — la sostiene esta entrada.

---

## D-35 — Toda pantalla termina en un pie de imprenta, y el crédito vive ahí

- **Fecha:** 2026-09-02
- **Estado:** aceptada. Ciclo 13, construida y verificada antes de escribirse acá.
- **Consume:** `D-19`, `D-21` (condición 1: la pantalla nombra qué tapas usó), `D-34`,
  `ADR-03` (el tránsito y su nombre único), `ADR-05.1`, `UX-04` (piezas sueltas, nunca la
  composición entera), `UX-20` §3.4, `D-33`.

- **Contexto.** El sitio terminaba donde terminaba su texto. Medido a 375×812: en
  `/juegos/dos-ejes/` el pie flotaba a media pantalla con **337 px de negro debajo** —el
  41 % de la ventana, por afuera de todo—, y `document.scrollHeight` daba 844 contra 812 de
  ventana: 32 px de arrastre que no llevaban a ninguna parte. Cinco pantallas no tenían
  ningún fondo y tres de ellas **declaraban por escrito, en su propio CSS, el disco que no
  vestían**.

  Y una capa de fondo apoyada sobre eso no tiene dónde apoyarse: por eso su borde de abajo
  siempre se leyó como una guillotina. El corte no era un problema de máscara.

- **La decisión.** El `body` es la mesa: columna flex de una ventana. La hoja crece hasta
  el pie. Y abajo, hermana de la hoja, hay una franja a sangre por los dos costados: la
  costura de rodillo, la segunda tinta de la serigrafía de su disco, una figura recortada
  que se corta contra el borde derecho, y el crédito impreso encima.

  **El crédito de `D-21` deja de ser una promesa y pasa a ser estructura**: la tapa y su
  crédito son el mismo componente, y no se pueden escribir por separado.

- **Va la `-media`, nunca la `-clave`.** Las tres razones son verificables en el repo:

  1. Las diez claves están teñidas con el valor de `--fondo` a propósito (`ADR-05.1`: *"el
     negro es del sitio"*), así que sobre el fondo del sitio dan 1:1 y no se ven.
  2. La clave es **la silueta de la composición entera de una tapa**, que es lo que
     `public/arte/README.md` prohíbe por escrito en su regla madre.
  3. La estampa completa es la carta que el sitio se guarda para el acierto (`D-33`). De
     empapelado se gasta.

- **Y no lleva `.tapa-fondo`.** La franja no muestra ninguna foto: la pasada entra como
  alfa y lo que llega a pantalla es un color medido de `tokens.css`. Eso deja como mucho
  **una `.tapa-fondo` por documento**, que es lo que el `view-transition-name: lugar` de
  `ADR-03` necesita para que el paso ocurra. En `/redondopedia/` había dos y el tránsito
  estaba apagado en silencio, justo en la ruta que más se cruza con el portal.

- **Las excepciones, declaradas:**

  1. **Los tres artículos de tono grave** (`SLUGS_GRAVES`) llevan la franja desnuda: sin
     pasada y sin figura. `UX-20` §3.4 les apaga la pantalla entera y
     `.claude/rules/voz-ricotera.md` §6 dice que ahí no hay voz que valga.
  2. **Las herramientas** —el armador de cancionero y el diagnóstico de audio— también: una
     herramienta no es una hoja impresa.
  3. **"Adiviná la tapa" va sin pasada y sin figura, y por un motivo que no es de tono**:
     el motivo de *Último bondi* es la respuesta correcta de `TP-006` y distractor en
     `TP-003` y `TP-009`. Una silueta de ese disco al pie del tablero le sopla la respuesta
     al que está jugando.
  4. **Oktubre va sin figura**: la única pieza calcada que hay de ese disco es la figura
     encadenada, y el despiece prohíbe atribuirle álbum *"ni en el crédito del pie"*
     (`INV-02`, reportado y no verificado).
  5. **Momo Sampler va con la banda casi sin pasada, y no es un error**: su `-media` cubre
     el 2,73 % de la lámina. Esa pantalla se sostiene con la costura y con el medallón.

- **El peso de la pasada no lo decide el gusto.** `contraste.test.ts` mezcla
  `--peso-pasada` con las diez tintas y falla si alguna deja el crédito por debajo de AA. Y
  falla **también por lo contrario**: si el salto sobre el fondo baja de 12 niveles de 255,
  porque una atmósfera que puede leerse como nada no es sutileza, es relleno con coartada.

- **Lo que esta decisión no dice.** No dice que la franja tenga que llevar la foto de la
  tapa: la tapa real sigue apareciendo donde una foto corresponde —la ficha del artículo,
  el zoom del juego, la estampa del acierto—. Y no saca la franja fija de *Oktubre* del
  portal: esa es la única imagen que hay sobre el pliegue de la pantalla de entrada, y
  cambiarla por un pie al que se llega desplazando era mal negocio.

## D-36 — El juego de ordenar no tiene colores de fila: tiene lugares de un recital

- **Fecha:** 2026-09-03
- **Estado:** aceptada. Ciclo 14, decidida antes de escribir una línea del juego y
  verificada con el juego construido.
- **Consume:** `D-09` (jugable con el pulgar, sin muro de entrada), `D-14` (molinetes
  abiertos), `D-17` (sin anglicismos), `D-19` (la mezcla: una sección viste un disco),
  `D-21` (la pantalla nombra qué tapas usó), `D-33` (el grito es del acierto),
  `BR-17`/`US-06` (el precedente del juego sin respuesta correcta), `BR-22`, `ADR-06`,
  `CTR-13`, `UX-23`.

- **Contexto.** El usuario pidió el juego de armar *tier lists* y compartirlas, con una
  instrucción explícita: *"investiga como funcionan en la web y como armar el tipico, no
  reinventes la rueda"*. La investigación se hizo (TierMaker y sus clones, el arrastre en
  táctil, cómo se comparte, qué rankean los fans de música) y trajo un choque que no era
  de gusto sino de significado.

  **El formato estándar pinta las filas de rojo a verde.** En este sitio `--acento-3` es
  el verde del acierto y `--acento-4` el rojo del error, los dos reservados por
  `.claude/rules/diseno-marca.md` y ya atados en `juego.css` a `.feedback.ok`,
  `.feedback.no` y a los tramos de victoria y derrota del quiz. Una fila verde arriba y
  una roja abajo **le dicen a cualquiera que ya jugó al quiz que la de arriba está bien**.

  Y esa es exactamente la afirmación que este juego no puede hacer. El sitio no tiene un
  orden correcto de los discos de esta banda; si lo tuviera, el juego dejaría de ser del
  jugador. Es el mismo criterio con el que `US-06` se negó a asignarles coordenadas a los
  105 temas: una posición fija por tema es una afirmación sobre la obra, y habría que
  defenderla tema por tema.

  Las letras del formato —**S A B C D F**— traen el mismo problema por otra puerta: son
  notas de boletín anglosajón, "F" es *fail*, y encima `D-17` veta el anglicismo.

- **La decisión, en tres partes.**

  **1. Las filas no tienen color. Tienen nombre, posición y contador.** Un sello de goma a
  la izquierda con el nombre, el borde completo teñido con el disco del juego —el mismo
  para las cuatro—, y el número de fichas. Ninguna de las cuatro se distingue de las otras
  por tinte. Se abren las cuatro a la vez cuando hay algo en la mano: destacar una sería el
  sitio opinando.

  **2. Las filas son lugares de un recital, no notas.** `CONTRA LA VALLA` · `EN EL MEDIO`
  · `ATRÁS DE TODO` · `EN LA VEREDA`, y la bandeja es `SIN UBICAR`. Un lugar ordena sin
  calificar: contra la valla se está más cerca que en el medio, y eso es geografía, no un
  juicio — nadie que se quedó atrás de todo *se equivocó*. Y es la imagen que este
  proyecto ya tiene en el centro desde `D-14`: los molinetes, la valla, el que entró y el
  que se quedó en la vereda.

  **Cuatro y no seis.** TierMaker trae seis porque es una fábrica de plantillas y quien la
  usa arma las suyas; acá el conjunto viene armado y las filas no se editan, así que el
  número lo decide otra cosa: cuántos lugares distintos hay de verdad en esa imagen. Hay
  cuatro, y ninguno se confunde con el de al lado. Un quinto —"en el pogo", "adelante"—
  obligaría al jugador a decidir si está más cerca o más lejos que la valla, y una fila
  cuyo orden se puede discutir no ordena nada.

  **3. Se toca, no se arrastra.** Tocás una ficha, tocás una fila. El arrastre queda como
  agregado para quien tiene mouse, llamando a la misma función.

- **Por qué no se arrastra, que es la parte que más parece un recorte y no lo es.** El
  arrastre de HTML5 tiene la API presente en iOS Safari y Chrome Android desde hace años,
  pero **ningún motor dispara `dragstart` con el dedo**: piden mouse, trackpad, lápiz o
  modo escritorio. O sea que "arrastrar en el celular" no es usar una función del
  navegador: es escribir un motor propio con Pointer Events, y con él `touch-action: none`,
  el clic fantasma del `touchend`, el desplazamiento automático de los bordes y
  `overflow-anchor`.

  Ese motor iría **encima de una vía sin arrastre que hay que escribir igual**, no en
  lugar de ella: WCAG 2.5.7 la pide, `D-09` dice "jugable con el pulgar", y `D-14` no deja
  poner un molinete nuevo con forma de gesto. Un juego que solo se puede jugar arrastrando
  le cierra la puerta a quien no puede hacer ese gesto — que es literalmente lo que este
  proyecto decidió no hacer nunca.

  De yapa, con botones el teclado y el lector de pantalla salen gratis, y el único atajo
  propio del juego es `Escape` para soltar lo que tenés en la mano.

- **Lo que sí se copia del formato, tal cual.** Bandas horizontales apiladas con la
  etiqueta a la izquierda; la bandeja de lo no ubicado debajo, con desplazamiento propio;
  sacar una ficha de una fila la devuelve a la bandeja y **nunca la borra**; el orden es
  100 % manual, sin sugerencia ni comparación por pares; y la salida es una imagen que se
  arma en el navegador y se baja. Eso es "no reinventar la rueda": la estructura es la del
  género y lo que cambia es lo que este sitio no puede decir.

- **Alternativas descartadas.**

  1. **La rampa rojo→verde con hexes medidos de `RES-37`.** Tentadora porque no inventaría
     ningún color. Descartada porque **lo que colisiona es el significado, no el hex**: en
     un sitio donde el verde ya significa acierto, un verde arriba de todo significa
     acierto aunque salga de la tapa de *Gulp!*.
  2. **Un disco distinto por fila.** Contradice `D-19` —una sección viste un disco— y,
     peor, **jerarquiza los discos entre sí**: pondría a Oktubre arriba de Momo Sampler por
     decisión del sitio.
  3. **S / A / B / C / D / F.** Ver arriba: notas, anglicismo, y "F" reintroduce el error.
  4. **Escribir el motor de arrastre táctil.** Ver arriba: cuatro trampas propias, encima
     de algo que hay que escribir igual, para un sitio de ratos sueltos.
  5. **Promedio de las listas de la gente** (los *Community Rankings* del formato).
     Necesita backend, que `D-15` cerró, y **sería el orden correcto que `BR-22` prohíbe**
     entrando por la puerta de atrás.

- **Consecuencias.**

  1. `voz.test.ts` suma `tier`, `list` y `top` al glosario de `D-17`. Hasta este ciclo
     "tier list" **pasaba el build**.
  2. `estilos.test.ts` verifica que el bloque del juego no use `--acento-3` ni `--acento-4`
     y que ninguna regla de fila pida tinta de disco. La barra de acento lateral —el
     significante del formato— ya rompía el build por la regla anti-slop.
  3. El juego viste **¡Bang! ¡Bang!… Estás liquidado**, el último de los diez discos que
     ninguna sección había tomado. *Cordero atado* quedó afuera porque `RES-37` lo midió
     junto con *Lobo suelto* y comparten hex; *Un baión*, porque su celeste choca con
     `--rotulo-testimonio`, que no rota.
  4. `D-33` no le presta el grito: no hay estampa por pasadas al terminar, porque no hay
     acierto. Lo que hay es una lámina, que llega ya impresa.
  5. El crédito de `D-21` se imprime **adentro de la lámina** —dice lo que hay en esa
     imagen y no lo que suele haber—, cerrando el caso que `D-33` había dejado abierto: una
     tapa que sale del sitio viajaba sin su firma.

---

## D-37 — La cinta pasa a poner temas, y de sus cinco candados caen dos

- **Fecha:** 2026-09-11
- **Estado:** **reemplazada por `D-50`** (2026-10-01: la cinta y la rocola se sacaron del
  sitio). Era: aceptada. Ciclo 14, decidida en `ADR-07` antes de escribir una línea y
  construida en `T-217`/`T-218`.
- **Consume:** `D-14` (molinetes abiertos, riesgo asumido), `D-22` (el sitio sirve los temas
  enteros en mp3), `D-23` (el audio en dos niveles), `D-26` (la escalera del reveal), `D-29`
  (ninguna isla arrastra `node:*`), `ADR-03` (tránsito entre documentos), `ADR-04` (la cama
  de cinta y sus cinco candados), `ADR-07`, `CTR-14`, `UX-21`, `UX-26`, `RES-50`.

- **Contexto.** El usuario pidió, textual: *"que encender la cinta toque uno de los temas al
  azar de los redondos con el filtro vintage, uno de los temas enteros, cuando no haya mas
  que ponga los recortes enteros y cambiando entre tema y tema haga un ruido como cambia el
  vinilo o el cassete medio vintage"*.

  Hasta el ciclo 13 la cinta era **ruido sintetizado**: cero archivos, cero bytes prendida o
  apagada, y adentro de un `Math.random()` filtrado no hay obra de nadie. `ADR-04` había
  dejado sus cinco candados escritos **con nombre**, y la instrucción de que quien afloje
  uno sepa cuál está aflojando. Este pedido afloja dos.

- **Decisión.**

  1. **El candado 2 ("cero archivos") cae, pero cae la mitad.** Apagada, la cinta sigue
     transfiriendo **cero bytes**, y la rocola **no agrega un solo archivo al repo**: usa los
     que ya están, los recortes de `US-02` y los temas enteros de `D-22`. Lo que cae es
     "prendida = cero bytes". La mitad que queda importa: un mp3 de siseo sigue prohibido, y
     ese es el argumento que hay que poder defender mañana.
  2. **El candado 4 ("no lleva información") cae en su letra y se conserva en su
     consecuencia.** El que prende una rocola quiere saber qué suena, y `UX-26` lo resuelve:
     el título y si es recorte o completo. **Nunca el disco** — hay diez discos contra
     noventa y cinco temas, así que nombrarlo soplaría una respuesta de "Adiviná la tapa"
     casi diez veces más fuerte.
  3. **Los candados 1, 3 y 5 se quedan**, y el 3 se refuerza: además de callarse cuando algo
     suena, ahora hay que preguntar antes **si esta ruta puede oír un tema**.
  4. **Una pantalla de juego no pone temas. Ninguna, sin excepción.** No se discute juego por
     juego si su respuesta es soplable: `dos-ejes` no tiene respuesta correcta y
     `ponelos-en-fila` no tiene orden correcto, y van igual, porque uno de sus conjuntos son
     doce temas sorteados. Afinar el criterio caso por caso significa que el octavo juego
     llegue con una discusión en vez de con una respuesta.
  5. **Ahí vuelve la cama, no el silencio.** La cama no puede soplar nada y cuesta cero
     bytes. Apagar la cinta entera en los juegos sería sacarle a la gente algo que ya tenía y
     que no molesta a nadie: molinete al revés.
  6. **La lista es blanca, y hay un censo que rompe el build.** Un juego nuevo nace mudo, y
     una página que nadie clasificó hace fallar `rutas-sonoras.test.ts` con el nombre del
     archivo. No se agrega sola, pero tampoco puede pasar de largo.
  7. **Se transmite, no se decodifica**, y no se precarga nunca. Un tema de cuatro minutos en
     `AudioBuffer` son decenas de MB de RAM en un teléfono, y son 3–4 MB de red en un sitio
     que promete partidas de dos minutos.

- **Por qué no lo contrario.** Apagar la cinta entera en los juegos era más simple de
  explicar y peor para la gente. Una lista negra era más corta de escribir y deja al juego
  nuevo naciendo sonando, con el error descubriéndose jugando. Y decodificar habría reusado
  el motor que ya existe, al precio de que el navegador mate la pestaña en el teléfono de
  alguien.

- **Consecuencias.**
  1. **El argumento de que la cinta era una pieza intocable se termina acá.** Estaba apoyado
     en el candado 2, y el candado 2 ya no está entero. Queda escrito para que dentro de dos
     meses no se cite como si siguiera en pie.
  2. `ADR-04` **no se versiona**: sigue vigente y describe la cama, que no cambió una
     constante. `ADR-07` es la capa de arriba.
  3. Apareció una hoja nueva, `src/lib/audio/rutas-de-audio.ts`, porque la rocola necesitaba
     saber dónde vive el audio y traerlo de `tema/audio.ts` **cruzaba la flecha** que `ADR-04`
     había puesto entre los dos motores. Lo cazó el test que ese ADR dejó puesto.
  4. El riesgo número uno del ciclo no es técnico: es que el mapa de rutas salga corto en una
     ruta y el sitio le sople la respuesta al que se sabe el tema. Por eso el mapa es parte de
     la decisión y no del código, por eso hay una prueba que falla si suena donde no debe, y
     por eso `T-225` lo mira ruta por ruta en vez de confiar en el test.

---

## D-38 — Dos personas vivas se pueden dibujar, y hay tres barandas que dicen hasta dónde

- **Fecha:** 2026-09-11
- **Estado:** aceptada. Decidida por el usuario sobre el relevamiento `RES-64`, con la
  medición legal sobre la mesa.
- **Consume:** `D-14` (los molinetes abiertos, y el "si llega un reclamo se baja"), `D-17`,
  `RES-04` (la muerte del Indio, 5-jun-2026), `RES-09`, `RES-64` entero
  (`INV-60-skayboy-poligirl.md`), `BR-15` consecuencia 1, `IDEA-14`, y la sección 1 de
  `.claude/rules/voz-ricotera.md`.

- **Contexto.** `IDEA-14` propone un juego cuyos dos personajes son **Eduardo Beilinson y
  Carmen Castro**, personas reales, vivas, de 74 y 75 años, dibujadas como muñecos con sus
  apodos por nombre. El relevamiento midió lo que hay debajo y no es lo que la intuición
  dice:

  - *"Sin fines de lucro no pasa nada"* es medio cierto, y por eso peligroso. Es cierto para
    el art. 31 de la ley 11.723, que se dispara con el **retrato fotográfico puesto en el
    comercio**: un dibujo gratis no lo activa. **No** es cierto para el art. 53 del Código
    Civil y Comercial, que dice "de cualquier modo que se haga" y no menciona fin comercial.
  - Y es directamente falso para el que importa: **el art. 71 inc. c está redactado para
    este caso exacto** — el nombre de una persona usado *"para la designación de cosas o
    personajes de fantasía"* —, solo exige **perjuicio**, y el Código vigente **eliminó el
    requisito de malicia**. No pide lucro. El art. 72 remata: el **seudónimo notorio** goza
    de la tutela del nombre, así que "Skay" y "la Negra Poli" no son apodos sueltos —usar
    el apodo **sube** el riesgo, no lo baja, porque es justo aquello por lo que se los
    identifica sin confusión.
  - **La parodia no es defensa legislada en Argentina** (`RES-64.18`). "Es un homenaje
    cariñoso" es un argumento de tono, no jurídico.
  - Y el dato que más pesa y no es legal: **estas dos personas concretas ya reclamaron**
    por uso no autorizado de su propia marca compartida, en 2020, contra el Indio
    (`RES-64.13`).

  **Por qué `D-14` no alcanza, y esto es lo único nuevo de esta decisión.** Todo el
  andamiaje de "si llega un reclamo, se baja y listo" está calibrado para el reclamo de un
  **titular de una obra**, a quien bajar el sitio le devuelve lo suyo. Acá el reclamante
  posible es un hombre que salió a tocar en agosto y su mujer, y lo que estaría en juego es
  **su nombre**. Bajar el sitio no le devuelve nada a quien se sintió mal representado. Es
  la misma excepción que `BR-15` consecuencia 1 ya escribió para la licencia del motor,
  entrando por otra puerta: **hay un segundo chequeo previo que `D-14` no cubre.**

- **Decisión.** Se autoriza usar el nombre, el apodo y la caricatura de Eduardo Beilinson y
  Carmen Castro como personajes de `IDEA-14`. **Con tres barandas, y no son de estilo:**

  1. **El personaje nunca dice "yo".** Sin bocadillo, sin cartel en primera persona, sin
     frase con su firma. Un sprite que corre y salta no habla, y por eso no es lo que veta
     la sección 1 de `voz-ricotera.md`; una línea atribuida sí lo sería, y envenena el
     rótulo `testimonio` de todo el sitio. El muñeco puede gruñir, no puede opinar.
  2. **Se dibuja por insignia, no por parecido.** Sombrero, pelo atado, SG roja: cosas que
     él exhibe ante cámaras todas las noches. Cuanto más se parezca el sprite a la insignia
     y menos a la cara, más lejos queda del derecho a la imagen.
  3. **Nada narra la relación real entre Skay, Poli y el Indio.** Ni por mecánica ni por
     texto. Que resuelvan un nivel juntos es mecánica; que se peleen, se separen o que uno
     abandone al otro es contar la historia real de tres personas, una de las cuales murió
     hace tres meses. Y **Poligirl no es la compañera de Skayboy**: el propio sitio publica
     sobre ella, rotulado `hecho`, que fue *"un pilar, con el mismo rango que la voz y la
     guitarra"*. Paridad de peso, de pantalla y de agencia — que es distinto de simetría de
     habilidades, porque el género existe justamente porque los personajes son asimétricos.

  Y un pie en registro 3, seco, en la pantalla del juego: que es un homenaje de fans, que
  no es oficial, y que ni Eduardo Beilinson ni Carmen Castro tuvieron nada que ver.

- **Alternativas descartadas.** **Nombrarlos solo por sus emblemas**, sin los nombres:
  sacaba el art. 71 de la mesa y conservaba casi todo el chiste, pero costaba el título del
  juego, que es lo que el usuario pidió textual. **Esperar**: deja la idea guardada sin
  costo, y el usuario decidió con la medición delante.

- **Consecuencias.**
  1. **El riesgo real no es que demanden: es que lo vean y les moleste.** Eso no lo mide un
     abogado, lo mide el tono. Las tres barandas son el instrumento de medición.
  2. **Hay una asimetría entre los dos que la ley no distingue y el criterio sí.** Skay sube
     a un escenario; Poli construyó cincuenta años de perfil bajo deliberado, y su método
     era el aislamiento mediático. El único dato jugoso que circula sobre ella está
     contradicho entre fuentes (`RES-64.11`, rotulado **leyenda**) y el juego no se apoya en
     ningún vínculo sentimental, bajo ningún concepto.
  3. **Queda una pregunta sin dueño y es de diseño, no de derecho:** un plataformas mata al
     jugador decenas de veces por partida. Nadie decidió todavía qué registro rige la muerte
     repetida del muñeco de alguien que está vivo, ni si el fracaso puede ser otra cosa que
     muerte. Es de `experiencia`, antes de dibujar la primera animación.

---

## D-39 — El juego de plataformas suena entero, y es la primera excepción a `D-37`

- **Fecha:** 2026-09-11
- **Estado:** **reemplazada en parte por `D-50`** (2026-10-01): el tema fijo sobre la cinta se
  fue con la rocola; los efectos de sonido siguen. Era: aceptada. Decidida por el usuario el mismo día que `D-37`, con la advertencia
  sobre la mesa.
- **Consume:** `D-37` punto 4, `D-22` (el sitio sirve los temas enteros en mp3), `D-14`,
  `ADR-07` y `CTR-14` (`ARQ-rocola.md`), `BR-15` consecuencia 3, `IDEA-14`, `D-38`.

- **Contexto.** `D-37` punto 4 se escribió esta misma mañana y dice, sin rodeos: *"Una
  pantalla de juego no pone temas. Ninguna, sin excepción."* El fundamento no era el
  derecho —`D-22` ya alojó los temas— sino **no soplarle la respuesta al que está
  jugando**, y sobre todo **no discutirlo juego por juego**: *"afinar el criterio caso por
  caso significa que el octavo juego llegue con una discusión en vez de con una
  respuesta."*

  Y el octavo juego llegó esa misma tarde. `BR-15`, la regla que gobierna los clones, fue
  escrita sobre una instrucción del usuario cuya segunda mitad era literal: *"ponerle un
  skin y **música redonda**"*. Las dos reglas son del usuario y se contradicen en este
  caso puntual.

- **Decisión.** `IDEA-14` **suena**: un tema entero de los Redondos durante la partida.
  Es una excepción declarada a `D-37` punto 4, para este juego y para el tipo de juego que
  representa — **el que no tiene una respuesta que soplar porque no hay nada que adivinar**.

  Tres condiciones, que salen del fundamento de `D-37` y no se negocian por separado:

  1. **Se transmite, no se decodifica, y no se precarga nunca** (`D-37` punto 7). Un tema de
     cuatro minutos en `AudioBuffer` son decenas de MB de RAM en un teléfono. Esa parte de
     `D-37` no se toca: es la que evita que el navegador mate la pestaña.
  2. **La ruta entra al censo igual que todas.** `modoEnRuta()` devuelve `cama` por defecto y
     `rutas-sonoras.ts` rompe el build con el nombre del archivo si nadie la declara. La
     excepción se escribe **ahí**, a la vista, nunca como un caso especial escondido en la
     isla del juego.
  3. **El tema no se nombra en pantalla durante la partida si eso sopla algo de otro juego.**
     Es la misma cautela que `UX-26` ya resolvió para la rocola: título sí, disco nunca,
     porque hay diez discos contra noventa y cinco temas.

- **Alternativas descartadas.** **Solo efectos de sonido** —salto, muerte, puerta— y ningún
  tema: era lo más barato, no tocaba `D-37` y era mi recomendación. **Mudo como los otros
  siete**: cero trabajo y cero decisiones, al precio de que la mitad del pedido original de
  `BR-15` no se cumpla nunca.

- **Consecuencias, y la primera es un costo que conviene mirar de frente.**
  1. **Se reabre la discusión caso por caso que `D-37` existe para cerrar.** Y el precedente
     ya es incómodo: **`dos-ejes` pidió esta misma excepción con este mismo argumento** —"no
     tiene respuesta correcta, no hay nada que soplar"— y `D-37` se lo negó por escrito, en
     su propia tabla. Hoy hay dos pantallas con el mismo fundamento y distinta respuesta. O
     el criterio se vuelve a escribir para que diga qué separa a una de otra, o el noveno
     juego llega con la discusión que `D-37` quería evitar. **Esto no lo resuelve esta
     decisión: lo deja anotado como deuda, con nombre.**
  2. **Los efectos de sonido siguen sin cubrir.** Un efecto de 200 ms no es un tema, no es la
     cama y no es un fragmento de `CTR-01.3`. `D-37` punto 7 prohíbe `decodeAudioData` sobre
     un tema entero y no dice nada de un sample corto. De dónde salen, quién los produce y si
     se decodifican es de `arquitectura`, y está traspasado en
     `Docs/SUGERENCIAS/HILO-para-arquitectura-el-motor-y-el-sonido-del-juego.md`.
  3. **Falta elegir el tema, y no es un detalle de producción.** `IDEA-04` ya tiene el suyo
     (*Gualicho*, porque el verbo del juego está cantado adentro). Acá el par elemental es
     cielo/infierno, así que el candidato natural sale de esa familia. Es de `contenido` con
     `experiencia`.
  4. **El peso deja de ser despreciable.** El arte de un plataformas no movía la aguja contra
     los límites de Vercel; un tema entero sonando en cada partida sí toca la transferencia
     que `RES-50` y `RES-15` acotan. Hay que medirlo antes de publicar, no después.

---

## D-40 — Un acompañante también es un molinete: el juego se puede jugar solo

- **Fecha:** 2026-09-11
- **Estado:** aceptada. Decidida por el usuario sobre la pregunta abierta 4 que `producto`
  dejó en `PRD-backlog-ideas.md`.
- **Consume:** `D-14` (los molinetes abiertos), `D-08`, `D-09`, `D-15`, `D-38`, `D-39`,
  `RES-65.1`, `RES-65.3`, `RES-65.4`, `IDEA-14`, `BR-01`.

- **Contexto.** `IDEA-14` se juega **de a dos en un teléfono en horizontal**: cada uno agarra
  una punta y usa los botones de su lado. Es lo que el usuario eligió para conservar el
  corazón cooperativo del género.

  `producto` levantó lo que eso arrastra, y es la mejor objeción que salió de toda la sesión:
  **si el juego pide una segunda persona para poder jugarse, el que llega solo por un enlace
  no juega.** `D-14` nombra por su nombre lo que no se le pide a nadie para entrar — cuenta,
  login, Premium, saber lo suficiente. **Un acompañante no está en esa lista, pero tiene
  exactamente la misma forma:** algo que el jugador tiene que aportar para poder pasar.

  Y este sitio se llega por un enlace compartido. Esa es su forma de circular.

- **Decisión.** El juego tiene **las dos puertas**: de a dos en horizontal, como está
  decidido, **y además un camino para uno solo**, con el botón de cambio de personaje — el
  inactivo queda quieto y a salvo donde lo dejaron.

  No es un invento para tapar el agujero: **es exactamente cómo resuelve este mismo problema
  la versión móvil oficial del juego de origen** (`RES-65.1`, su FAQ dice que en un teléfono
  se juega alternando), y *The Lost Vikings* y *Trine* muestran que el patrón aguanta puzzle
  y acción (`RES-65.3`, `RES-65.4`).

- **Alternativas descartadas.** **Declararlo de a dos y avisarlo antes**, en registro 3, como
  el sitio ya avisa cuánto dura un fragmento: honesto, barato, y no duplicaba nada. Se
  descartó porque avisar que hay un molinete no lo abre — deja al que llegó solo mirando la
  puerta con un cartel bien redactado.

- **Consecuencias.**
  1. **El diseño de niveles se duplica.** Cada nivel tiene que ser resoluble de las dos
     maneras: con dos personas moviéndose a la vez, y con una sola alternando. Eso prohíbe
     por construcción el puzzle que **exige** simultaneidad —el salto sincronizado, la
     plataforma que solo aguanta si los dos saltan juntos— salvo que tenga una segunda
     solución para el que juega solo. **Es una restricción de diseño, no una preferencia**, y
     va escrita antes de que se dibuje el primer nivel porque después sale carísima.
  2. **El piso de niveles no sube, pero el trabajo por nivel sí.** La lectura de `producto`
     —seis niveles, 2/2/2— sigue en pie; lo que cambia es que cada uno se verifica dos veces.
     El piso definitivo se fija al promover a `US-XX` (`BR-16`).
  3. **Hay que decidir cuál de los dos modos es el que se ofrece primero**, y eso es de
     `experiencia`: el que llega solo no tiene que elegir un modo antes de jugar, porque
     elegir un modo es una pantalla previa y `D-32` límite 3 no la deja.
  4. **Queda dicho para todo lo que venga:** un juego de este sitio no puede necesitar a otra
     persona para arrancar. Es la extensión natural de `D-14` al único caso que no estaba en
     su lista.

---

## D-41 — Pixel adentro, imprenta afuera: el sitio es un fichín, no una pantalla suelta

- **Fecha:** 2026-09-16
- **Estado:** aceptada. El usuario trajo la hoja de sprites y eligió esta salida sobre las
  otras dos.
- **Consume:** `D-18`, `D-19`, `D-21`, `D-33`, `D-38`, `UX-04`, `UX-20`, `UX-22`, `RES-06`,
  `IDEA-14`, `.claude/rules/diseno-marca.md`, `public/arte/README.md`.

- **Contexto.** `IDEA-14` necesita sprites, y el usuario produjo la hoja
  (`public/arte/skayboy_poligirl.png`, 1299×725): **pixel art 8 bits**, con las poses de
  quieto, correr, saltar y caer para los dos personajes.

  Eso choca con lo único que el sistema visual no había tenido que negociar nunca. El
  README de `public/arte/` manda *"PNG con fondo transparente, borde tipo tijera
  (irregular, con grano — **nunca vector liso**)"*, y `diseno-marca.md` resuelve todo en el
  idioma de la serigrafía: tinta plana, borde grueso, registro corrido. **El pixel art no es
  ninguno de los dos.** No es serigrafía y tampoco es el vector liso que la regla veta: es
  un tercer idioma, con su propia tradición y su propia honestidad — la grilla se ve, como
  se ve la trama de una serigrafía.

- **Decisión. La frontera es la pantalla de juego, y la metáfora no es decorativa: es un
  fichín.** Un fichín de verdad son dos cosas distintas pegadas: **un tubo que muestra
  píxeles** y **un mueble serigrafiado** alrededor. Acá igual.

  1. **Adentro del área de juego manda el pixel art.** Sprites, tiles, charcos, puerta,
     coleccionables. Grilla visible, paleta acotada, sin antialias: `image-rendering:
     pixelated` y escalado por múltiplos enteros, o el píxel se ensucia y deja de ser un
     idioma para pasar a ser un archivo mal escalado.
  2. **Afuera manda la imprenta, sin cambiar una coma.** El marco, el pie, los rótulos, los
     casetes del portal, la tarjeta al compartir, los botones y el HUD que vive fuera del
     área de juego siguen siendo `UX-22`: tinta plana, borde de tijera, sello de goma.
  3. **La frontera se ve.** El área de juego es un recorte con borde, como todo lo demás del
     sitio — no un `<canvas>` a sangre contra el borde de la ventana. El píxel está
     **adentro de** algo impreso, y esa es justamente la idea.
  4. **Los dos idiomas no se mezclan en la misma pieza.** Ni un sprite con borde rasgado ni
     un sello de goma pixelado. Cada pieza es de un lado de la frontera o del otro.

- **Alternativas descartadas.** **Que el pixel art mande en todos los juegos**: más simple
  de ejecutar, pero parte el sistema visual en dos mitades que no se hablan y obliga a
  explicar dónde está la frontera en cada pantalla nueva — que es el problema que esta
  decisión resuelve de una vez. **Redibujar los sprites en serigrafía**: el ensayo del
  2026-09-11 probó que se puede (`public/arte/ensayo/`), pero costaba redibujar catorce
  piezas que el usuario ya produjo, y perdía lo que el pixel art le da a un juego de
  plataformas: legibilidad a 32 px, que es justo donde el ensayo flaqueaba.

- **Consecuencias.**
  1. **`public/arte/README.md` deja de valer para todo y pasa a valer para el collage.** Hay
     que escribir la convención del pixel —grilla, paleta, tamaño de tile, alfa— al lado de
     la del recorte, y decir cuál rige dónde. Es de `experiencia` (`UX-04`).
  2. **El ensayo del 2026-09-11 queda como registro, no como camino.** Contestó su pregunta
     —se podía— y la respuesta dejó de ser la que se usa. No se borra.
  3. **Aparece un problema de contraste que el sitio no tenía.** `contraste.test.ts` mide
     pares declarados en CSS; adentro del área de juego el fondo es un tileset. Sigue sin
     vara corrible, y ahora con más superficie. El mecanismo lo debe `experiencia`, como el
     velo plano de `D-21`.
  4. **El píxel entra por el juego, no por la marca.** Ni el logo, ni los títulos, ni la
     tarjeta compartible se pixelan. Si algún día se quiere eso, es otra decisión.

---

## D-42 — La baranda 2 de `D-38` se enmienda: los muñecos tienen cara

- **Fecha:** 2026-09-16
- **Estado:** aceptada. **Enmienda `D-38`**, que no se versiona ni se borra: sigue vigente
  entera salvo su baranda 2, que esta decisión reemplaza.
- **Consume:** `D-38`, `D-14`, `RES-64` (`INV-60`), `D-41`, `IDEA-14`.

- **Contexto.** `D-38` autorizó dibujar a dos personas reales y vivas, con tres barandas. La
  segunda decía, textual: *"se dibuja por insignia, no por parecido facial. Sombrero, pelo
  atado y SG roja son cosas que él exhibe ante cámaras; cuanto más se parezca el sprite a la
  insignia y menos a la cara, más lejos queda del derecho a la imagen."*

  La hoja de sprites que trajo el usuario el 2026-09-16 **no cumple esa baranda**: los dos
  personajes tienen cara, y las dos cabezas de perfil son caricaturas reconocibles — la
  propia hoja rotula *"Nariz Aguileña"*. Se le planteó el choque con las tres salidas
  posibles y eligió enmendar.

  **Por qué la enmienda se sostiene, y no es solo "el usuario quiso".** La baranda 2 no era
  un principio: era una **estimación de riesgo**, y estaba escrita como tal. El razonamiento
  legal de `RES-64` sigue intacto y no cambia: el art. 71 inc. c del Código Civil y
  Comercial protege el nombre usado para designar personajes de fantasía y solo exige
  perjuicio; el art. 72 extiende la tutela al seudónimo notorio; la parodia no es defensa
  legislada en Argentina. Nada de eso se movió. Lo que se mueve es la lectura de dónde está
  el perjuicio: **el nombre ya está en el título del juego**, así que la cara no agrega
  identificación que el nombre no haya dado antes. Y `RES-64` ya había cerrado que el riesgo
  real *"no es que demanden: es que lo vean y les moleste"*, y eso lo mide el tono, no la
  nariz.

- **Decisión.** **La baranda 2 de `D-38` queda reemplazada por esta:**

  > **Se dibuja con cara, en caricatura declarada, y el tono es la baranda.** El muñeco
  > puede ser reconocible. Lo que no puede ser, nunca, es **denigrante, ridiculizante ni
  > sexualizado** — que es el eje que `RES-64.19` identificó como el que separa los fallos
  > permisivos del que terminó en resarcimiento, junto con el lucro, que acá no existe.

  Tres precisiones que la enmienda arrastra:

  1. **El pie en registro 3 pasa de conveniente a obligatorio.** Con cara, el aviso de que
     es un homenaje de fans, que no es oficial, y que ni Eduardo Beilinson ni Carmen Castro
     tuvieron nada que ver, tiene que estar en la pantalla del juego. Antes era criterio;
     ahora es condición.
  2. **La muerte del avatar se mira de nuevo.** `D-38` ya dejó abierto qué registro rige la
     muerte repetida del muñeco de alguien vivo. Con cara reconocible, la pregunta pesa más,
     no menos: un sprite con la cara de alguien muriéndose cuarenta veces por partida es
     exactamente la clase de imagen que "lo vean y les moleste" contempla. Sigue siendo de
     `experiencia`, y ahora es bloqueante antes de animar la derrota.
  3. **Las cabezas de perfil de la hoja son retrato, no sprite.** Entran a la producción
     solo si alguna pantalla las necesita, y esa pantalla la mira `experiencia` con esta
     decisión al lado. El sprite jugable es otra cosa: a 32 px la caricatura de 8 bits
     identifica mucho menos que un perfil dibujado.

- **Lo que NO se enmienda, y sigue igual de firme.** Las barandas **1** y **3** de `D-38`:
  el muñeco **nunca dice "yo"** —sin bocadillo, sin cartel en primera persona, sin frase con
  firma, porque eso envenena el rótulo `testimonio` de todo el sitio— y **nada narra la
  relación real entre Skay, Poli y el Indio**, ni por mecánica ni por texto.

- **Alternativas descartadas.** **Dejar la cara en el sprite y sacar los dos perfiles**: era
  el punto medio y no obligaba a tocar `D-38`; se descartó porque dejaba la regla escrita
  diciendo una cosa y el arte haciendo otra, que es peor que cambiarla. **Respetar `D-38`
  como estaba**: obligaba a retocar arte que el usuario ya produjo, para comprar un margen
  de riesgo que `RES-64` no mide como decisivo.

- **Consecuencias.**
  1. **Un `D-XX` no se contradice en silencio: se enmienda con número.** Es la primera vez
     que este proyecto enmienda una baranda en vez de reemplazar una decisión entera, y
     queda como precedente de cómo se hace.
  2. **El pie de homenaje entra al alcance de `IDEA-14`** como requisito, no como detalle de
     copy. Dueño: `contenido`, en registro 3.
  3. **Si alguna vez llega un reclamo, se baja igual** (`D-14`). Eso no cambió nunca.

---

## D-43 — El botón de cambio no era el mecanismo: era el nombre de un mecanismo peor

- **Fecha:** 2026-09-16
- **Estado:** aceptada. **Enmienda `D-40`**, que sigue vigente entera: lo que cambia es el
  mecanismo, no el principio.
- **Consume:** `D-40`, `D-14`, `D-32` límite 3, `D-42` consecuencia 1, `UX-28`, `CTR-17`,
  `FIND-63` (`REV-14`).

- **Contexto.** `D-40` decidió que el juego se puede jugar solo, y escribió el mecanismo con
  todas las letras: *"un camino para uno solo, **con el botón de cambio de personaje** — el
  inactivo queda quieto y a salvo donde lo dejaron"*. Venía del relevamiento (`RES-65.1`): es
  como la versión móvil oficial del juego de origen resuelve este mismo problema.

  `UX-28` lo eliminó, y lo argumentó bien: **cada columna de mando maneja siempre al mismo
  personaje**. Dos personas tocan una columna cada una y se mueven a la vez; una persona toca
  una columna, después la otra, y el que dejó atrás se queda parado y a salvo.

  Eso **es** el botón de cambio, palabra por palabra lo que `D-40` pedía — salvo que no es un
  botón: es tocar del otro lado. Y resuelve además la consecuencia 3 de la propia `D-40`, que
  exigía que el que llega solo no tenga que elegir un modo, porque `D-32` límite 3 no deja
  poner una pantalla previa. Con un botón de cambio hay algo que aprender antes de jugar. Con
  dos columnas no hay nada que elegir: **no hay dos modos, hay una pantalla y dos maneras de
  agarrarla.**

  Pero `D-40` sigue diciendo "botón" en el disco, y `D-42` consecuencia 1 acaba de fijar la
  regla: **un `D-XX` no se contradice en silencio, se enmienda con número.** Esta es la
  enmienda.

- **Decisión.** La frase *"con el botón de cambio de personaje"* de `D-40` queda reemplazada
  por:

  > **Cada columna de mando maneja siempre al mismo personaje.** El que no tiene un dedo
  > encima se queda quieto y a salvo donde lo dejaron — que es lo que hace cualquier
  > plataformas cuando no apretás nada. Con dos personas, las dos columnas se usan a la vez.
  > Con una, se usa una y después la otra. **No hay modo que elegir, ni botón que aprender.**

  Todo lo demás de `D-40` queda **intacto**: cada nivel resoluble de las dos maneras, y
  prohibido por construcción el puzzle que exige simultaneidad sin segunda solución.

- **Alternativas descartadas.** **Dejar el botón y que `UX-28` se ajuste**: era defender la
  letra de una decisión contra un diseño mejor, y el botón traía una pantalla que enseñarlo.
  **Dejarlo contradicho en silencio**: es exactamente lo que `D-42` consecuencia 1 prohibió
  hace unas horas, y el primer caso de esa regla no puede ser su primera excepción.

- **Consecuencias.**
  1. **El efecto de sonido "cambio" de `CTR-17.1` se queda sin disparador y hay que sacarlo.**
     Estaba fundado en *"lo pide `D-40`"* y `D-40` ya no lo pide. Dueño: `arquitectura`. Es
     `FIND-63`, y es la mitad que esta decisión no puede cerrar sola.
  2. **La verificación de `D-40` consecuencia 1 se abarata y se vuelve física**, como observó
     `UX-28`: si una persona sola no puede resolver el nivel con un dedo por vez, el nivel
     está mal. No hace falta un modo aparte para probarlo — y eso le saca la mitad del trabajo
     a `T-249`.
  3. **`RES-65.1` no queda desmentida.** El juego de origen alterna con un ícono porque su
     pantalla móvil es vertical y de un solo jugador. Acá la pantalla es horizontal y hay dos
     columnas desde el principio (`D-40`), así que el mismo problema tiene una salida mejor.
     La ficha sigue siendo cierta sobre aquel juego.

## D-44 — El pixel lo dibuja el hilo principal, como código

- **Fecha:** 2026-09-22
- **Estado:** aceptada. Decidida por el usuario al abrir el ciclo 16, con las tres salidas
  sobre la mesa.
- **Consume:** `D-38` (las tres barandas), `D-41` (pixel adentro, imprenta afuera), `D-42`
  (los muñecos tienen cara), `BR-23`, `UX-27`, `CTR-15`, `ORQ-plan-ciclo-15.md` §1.1 y §5
  punto 2, `Docs/EQUIPO.md`.

- **Contexto.** El ciclo 15 midió la hoja de sprites que trajo el usuario y el resultado fue
  el desenlace 2 de `CTR-15.2`: **no está sobre grilla de píxel**. 108.705 colores, un fondo
  que son 52 tintas y bordes repartidos parejo en todas las fases de `N`. No se recorta: se
  redibuja. Y el mismo plan dejó escrito el otro hueco, que es de equipo y no de dibujo: **de
  los siete roles, ninguno produce arte.** Salían dos caminos —justificarlo en
  `Docs/EQUIPO.md` o que lo produzca el usuario— y el juego quedó en tinta plana esperando.

- **Decisión.** **Los sprites y los tiles del área de juego los dibuja el hilo principal,
  como código**: cada cuadro es una grilla de texto donde cada caracter nombra una de las 16
  tintas `--px-*` de `tokens.css`, un script la imprime a PNG con alfa binario, y el auditor
  de paleta la controla. **La hoja del usuario pasa a ser referencia, no fuente**: de ahí
  salen la silueta, el sombrero, la SG y la mata de pelo, no los píxeles.

  **El usuario aprueba mirando.** Nada entra al atlas sin una hoja de contacto —los cuadros
  a tamaño de juego, y los mismos en blanco y negro para la prueba de siluetas de `BR-23`
  punto 3— que el usuario vio y dio por buena.

- **Alternativas descartadas.** **Que el usuario reexporte la hoja**: era la salida barata
  de `ORQ-plan-ciclo-15.md` §5 punto 1, y dejaba el juego esperando algo que no tiene fecha.
  **Tinta plana definitiva**: el juego se jugaría, pero `D-42` le dio cara a los muñecos por
  algo, y un rectángulo de dos tintas no la tiene.

- **Consecuencias.**
  1. **No es un rol nuevo, y por eso no toca el tope.** El hilo principal ya escribe todo
     `src/` (`Docs/EQUIPO.md`, "Quién escribe el código"); una grilla de tintas impresa por
     script es de la misma familia. La justificación quedó escrita en `Docs/EQUIPO.md`.
  2. **Las barandas de `D-38` y `D-42` rigen igual para el que dibuja**, sea quien sea: la
     cara sí, el cuerpo caído no, ninguna pose que narre la muerte (`BR-24`). La hoja de
     contacto es el punto donde eso se mira.
  3. **La paridad de `BR-23` punto 2 pasa a ser contable a máquina**: mismos estados y mismos
     cuadros en los dos atlas se prueban comparando los dos JSON, no mirándolos.
  4. **La cadena es reutilizable.** El día que `IDEA-04` (el bondi a Finisterre) se promueva,
     hereda la paleta, la imprenta y el auditor sin volver a pagarlos.
  5. **Si la hoja de contacto no convence, no se rompe nada**: la isla sigue dibujando en
     tinta plana, como hoy.

## D-45 — Fácil es lo más tocado en vivo, y los setlists se guardan enteros

- **Fecha:** 2026-09-22
- **Estado:** aceptada, **con una condición**: que `RES-73` muestre cobertura suficiente
  para ordenar el primer puñado de temas sin empates que lo decidan el azar. Si no alcanza,
  vuelve al usuario —no se cae en silencio a otra vara—.
- **Consume:** `BR-18` apartados (f) y (g), `BR-28`, `D-27`, `CTR-07.7`, `RES-05`, `RES-20`,
  `RES-51`, `RES-52`, `D-14`.

- **Contexto.** `US-02` tiene su piso de 30 temas cumplido con 95 y **0 de los 8 Fáciles**
  que `BR-01` le pide. La vara que fijó `BR-18` (f) son las vistas de YouTube, y la clave
  para medirlas (`YT_API_KEY`) no llegó nunca: se pidió en el ciclo 8, se volvió a pedir en
  el 10, y un mes después sigue sin estar. `BR-28` convirtió eso en un punto de control: si
  al cerrar el ciclo 15 seguía en cero —y sigue—, **no se abre un noveno juego** hasta que la
  clave llegue o hasta que una decisión escrita reemplace la cuota.

- **Decisión.**
  1. **"Fácil" en `US-02` pasa a ser lo más tocado en vivo**: dentro del pool de temas con
     fragmento de audio producido, los 8 que más veces figuran en los setlists de
     **setlist.fm**, que arma la gente que fue a los recitales. La cuota de 8 no se toca: se
     cambia de dónde sale el orden.
  2. **Los setlists se guardan enteros**, no solo la cuenta. Pedido del usuario, textual:
     *"Guardemos los setlist que encuentre también"*. Cada recital entra con su fecha, su
     lugar, los temas en el orden en que se tocaron y de dónde salió, como dato propio del
     sitio (`src/data/recitales.json`, contrato de `arquitectura`). El conteo de Fáciles se
     **deriva** de ese archivo en build y no se guarda —mismo motivo que `CTR-07.7`—.
  3. **El rótulo dice qué mide y de dónde sale**, en registro 3: lo más tocado en vivo según
     los setlists que carga la gente. Nunca "el más popular" ni "el más escuchado": un tema
     que se tocó en cada misa no es por eso el que más suena hoy, y el sitio no afirma lo que
     el dato no dice.

- **Por qué esta vara y no solo "la que hay".** En esta banda el recital fue el lugar donde
  la gente aprendió los temas: se cantaban enteros desde la tribuna. Lo que más veces se tocó
  es, casi literalmente, lo que más veces cantó la gente. Y es conocimiento popular con
  procedencia —cada setlist lo subió alguien que estuvo o que lo reconstruyó—, que es
  exactamente lo que `D-14` dice que vale, siempre que el rótulo no mienta.

- **Alternativas descartadas.** **Esperar la clave de YouTube**: un mes de espera y un juego
  de la v1 incompleto con siete títulos alrededor tapándolo, que es la forma del riesgo 4 del
  brief. **Retirar la cuota por escrito**: el argumento de la rampa de `BR-18` (g) se sostiene,
  pero dejaba a `US-02` sin escalón fácil para siempre. **Spotify o kworb**: `RES-51` y
  `BR-18` (a) ya los cerraron.

- **Consecuencias.**
  1. **`CTR-07.7` queda intacto.** Los recitales son otro archivo, otro contrato y otra
     cuenta. Si la clave de YouTube llega algún día, el ranking de vistas vive aparte y
     **no recupera el corte de Fáciles sin una decisión nueva**.
  2. **La puerta de `BR-28` se abre cuando los 8 Fáciles existan y un test los cuente, no
     cuando esta decisión se escribe.** Escribirla no alcanza: es la trampa de declarar un
     choque como resuelto.
  3. **`BR-18` (f) queda desactualizado** y lo enmienda su dueño, `producto`. Y queda una
     pregunta que no se contesta acá: si los tercios de `D-27` —la dificultad de "Sacalo por
     la letra", que hoy también esperan la clave— se alimentan de la misma cuenta. Es de
     `producto` con el usuario.
  4. **La única puerta a la web no se abre de más.** Qué se puede bajar de setlist.fm, con
     qué términos y con qué licencia lo trae `investigador` (`RES-73`); el script que lo baja
     es del hilo principal y corre por la vía que esa ficha diga, igual que
     `ingerir-popularidad.mjs` corre por la de `RES-52`.
  5. **Los setlists abren una puerta que esta decisión no cruza**: la Redondopedia puede
     tener recitales, y un juego puede salir de "qué se tocó en Huracán en el 93". Ninguna de
     las dos cosas entra con esta decisión.

- **Enmienda del 2026-09-23 — los setlists se guardan de fuentes que lo permiten.** Decidida
  por el usuario después de `RES-73` (`Docs/INVESTIGACION/INV-73-recitales-setlistfm.md`).
  - **Lo que encontró la ficha.** Los términos de setlist.fm dan una licencia **para ver**:
    prohíben reproducir el contenido y bajarlo con bots (`RES-73.1`, `RES-73.2`). La API es
    gratis con clave, pero prohíbe retener sus datos más allá de una caché corta
    (`RES-73.3`). El punto 2 de esta decisión, tal como estaba escrito, no se podía cumplir
    desde setlist.fm de forma legítima con una máquina, y el sitio no va a bajar 256 páginas
    contra los términos de nadie.
  - **Punto 1, precisado.** El orden de los Fáciles sale del **conteo por tema que publica la
    página de estadísticas de setlist.fm**, citado como dato —cuántas veces figura cada tema,
    con URL y fecha de consulta—, no de contar setlists guardados. Un número con su fuente no
    es reproducir el contenido de nadie. `RES-74` ya lo trae, y la condición de esta
    decisión **se cumple**: no hay empate en el puesto 8.
  - **Punto 2, reemplazado.** Los setlists enteros se guardan **solo desde fuentes cuya
    licencia lo permite** —MusicBrainz, Wikipedia, sitios de fans que lo digan—, con la
    fuente y la licencia de cada recital. De setlist.fm el sitio guarda el conteo citado y un
    índice con enlaces (fecha, lugar, página), nunca las listas. Las busca `investigador`
    (`T-281`).
  - **Descartadas:** guardar solo el conteo, que dejaba el pedido del usuario sin camino;
    transcribir a mano, que igual reproduce el contenido de setlist.fm y le cuesta el tiempo
    al usuario; y pedir permiso, que queda abierta para cuando haga falta y no traba nada.
  - **Arrastra:** `CTR-19` (`T-273`) pasa a contratar dos piezas, el conteo citado y el
    archivo de recitales, sin derivar una de la otra; `T-279` construye las dos.

## D-46 — La dificultad de todo juego con canciones sale de lo que más se tocó en vivo

- **Fecha:** 2026-09-24
- **Estado:** aceptada — decisión directa del usuario, al contestar la pregunta que `BR-18`
  apartado (h) le dejó pedida. Textual: *"La dificultad de todo lo que sea con canciones sale
  de ahí"*. **Enmienda `D-27`**, que sigue vigente en su principio.
- **Consume:** `D-27`, `D-45` (y su enmienda del 2026-09-23), `BR-18` (f) y (h), `CTR-07`,
  `CTR-19`, `RES-74`, `RES-75`.

- **Contexto.** `D-27` decidió que la dificultad de "Sacalo por la letra" no se etiqueta a
  mano, sino que **se infiere de cuánto circula el tema**, y eligió como medida las vistas de
  YouTube. La clave para medirlas no llegó nunca, así que hoy todos los temas dan `dificil`.
  `D-45` ya había llevado el corte de Fáciles de `US-02` al conteo de veces tocado en vivo
  que publica setlist.fm. `producto` le preguntó al usuario si `D-27` seguía el mismo camino,
  con la recomendación de no tocarlo todavía. El usuario contestó más amplio que la pregunta.

- **Decisión.** **La dificultad de todo juego del sitio que trabaje con canciones se infiere
  del conteo citado de veces tocado en vivo** (`CTR-19`, la pieza del conteo), no de las
  vistas de YouTube ni de una etiqueta a mano. El principio de `D-27` queda entero —la
  dificultad no se etiqueta, se infiere de cuánto circula el tema— y cambia la medida. La
  regla de reparto de `D-27` también queda: los temas con conteo se ordenan y se parten en
  tercios, y **un tema sin conteo es difícil** (*"sin escucha por ahora es difícil"*).

- **Por qué es la misma idea y no otra.** En esta banda la gente aprendió los temas en los
  recitales, cantándolos enteros. Lo que más veces se tocó es, casi literalmente, lo que más
  veces cantó la gente. Es la medida que `D-27` buscaba con las vistas, pero sin clave, con
  fuente citada, y más ricotera.

- **Consecuencias.**
  1. **El conteo tiene que cubrir el catálogo, no solo el top-25.** `RES-74` trajo los 25
     primeros de la página de estadísticas de setlist.fm; para partir en tercios hacen falta
     todos los temas que esa página lista. Lo trae `investigador`, como números citados
     (`RES-73.1`: la página se puede ver; lo que no se hace es bajarla con un bot).
  2. **Qué juegos son "con canciones" y cómo usa cada uno la dificultad lo fija
     `producto`**: `US-02` y `US-07` seguro; `US-03` (el hueco de la letra), `US-08` y las
     preguntas del quiz que son sobre temas, a revisar uno por uno. Un juego que hoy tiene
     dificultad escrita a mano y pasa a inferida cambia de contrato: eso es de
     `arquitectura`.
  3. **Las vistas de YouTube dejan de decidir nada.** `CTR-07` y `popularidad.json` quedan
     como estaban, sin uso para la dificultad. Si la clave llega algún día, es un ranking
     aparte y no recupera la dificultad sin una decisión nueva (`D-45` consecuencia 1).
  4. **El rótulo de cada juego dice qué mide**, en registro 3: lo más tocado en vivo según
     los setlists que carga la gente. Nunca "el más popular" ni "el más escuchado".

- **Precisión del 2026-09-24, decidida por el usuario: "Completá la letra" también.**
  `BR-30` (`T-283`) había leído *"todo lo que sea con canciones"* dejando afuera el quiz y
  `US-03`, con el argumento de que ahí la dificultad mide otra cosa (lo oscuro del dato, el
  contexto del hueco). El usuario lo contestó textual: *"Completá la letra también sale del
  conteo"*.
  - **`US-03` pasa a dificultad inferida del conteo en vivo**, como `US-07`. El hueco de un
    verso de un tema muy tocado es Fácil; el de un tema que casi no se tocó, Difícil.
  - **El quiz queda como `BR-30` lo dejó**: el usuario no lo incluyó, y su dificultad es la
    del dato, no la de una canción.
  - **Arrastra `BR-03`**: hoy la cantidad de versos de contexto alrededor del hueco sale
    del nivel del ítem (2, 1 o 0). Si el nivel pasa a salir del conteo, qué pasa con el
    contexto lo fija `producto` (`T-286`), el contrato `arquitectura` (`CTR-04`, `T-287`)
    y el código el hilo principal (`T-288`).

## D-47 — Skayboy y Poligirl a pantalla completa, con victoria bailada y un coleccionable para cada uno

- **Fecha:** 2026-09-24
- **Estado:** aceptada — decisión directa del usuario después de jugar el nivel 1 en su
  teléfono, en la vista previa del PR #17. Textual: *"me parece que la mejor idea es hacerlo
  pantalla completa con los controles medio transparentes en la pantalla. El scroll en
  horizontal rompe los controles, que la pantalla completa use la disposición de los
  controles del horizontal completo. Los controles se sienten bien, agrega la pantalla
  completa y larga los demás niveles. Además debe haber una pantalla de victoria en la que
  bailen los personajes. Skay debe juntar guitarras y Poli cigarrillos."*
- **Consume y enmienda:** `D-41` (el mueble alrededor del área), `UX-27 §5.1`, `UX-28`,
  `UX-32` (ganar: "nada más se mueve"), `BR-23` (la prohibición de "una animación de
  festejo al llegar juntos a la puerta"), `US-09` criterios 1, 6 y 9, el tesoro para los dos
  de `CTR-16.4`, `CTR-15.7` (los cinco estados de un muñeco).

- **Lo que dijo el teléfono.** Los controles se sienten bien: es la primera observación del
  pulgar que tiene el juego. Y el defecto que la máquina no podía ver: **en horizontal la
  página scrollea y el scroll rompe los controles.**

- **Decisión.**
  1. **Pantalla completa.** El juego tiene un modo en el que el área ocupa la pantalla y
     **los controles quedan superpuestos, medio transparentes, con la disposición del
     horizontal**: salto grande a cada lado y las flechas abajo. En ese modo la página no
     scrollea ni se mueve con el dedo. El mueble impreso de `D-41` sigue siendo la pantalla
     de entrada; la pantalla completa es la manera de jugar.
  2. **Los seis niveles, en fila.** Al ganar se pasa al siguiente, y el avance se guarda en
     el aparato (`US-09` criterio 9).
  3. **Pantalla de victoria: los personajes bailan.** Enmienda la prohibición de festejo de
     `BR-23` y el "nada más se mueve" de `UX-32`. **Lo que no se enmienda es por qué existía
     esa prohibición:** el juego no afirma ningún vínculo sentimental entre dos personas
     reales (`D-38` baranda 3). Por eso **cada uno baila su propio baile**, con la misma
     cantidad de cuadros (`BR-23` punto 2), y sin gestos de pareja: no se abrazan, no se
     toman de la mano, no bailan juntos.
  4. **Un coleccionable para cada uno: Skay junta guitarras, Poli junta cigarrillos.**
     Reemplaza al tesoro que servía para los dos. La paridad de `BR-23` se vuelve contable:
     la misma cantidad por nivel. Sigue sin ser condición para ganar. Y la guitarra se junta
     del piso: `UX-27 §8.2` (ni la guitarra ni ningún objeto en la mano) sigue en pie.

- **Una nota sobre el cigarrillo, sin veto.** Es un objeto que el sitio le asigna a una
  persona real y viva. `D-38` pidió cuidado con lo que se le atribuye; el usuario lo decidió
  sabiéndolo, y por `D-14`, si llega un reclamo, se cambia el objeto.

- **Consecuencias.**
  1. `producto` enmienda `US-09` y `BR-23` (`T-296`); `experiencia` diseña la pantalla
     completa y la victoria (`T-297`, `UX-33`); `arquitectura` fija los coleccionables en la
     leyenda, el sexto estado de los muñecos y el uso de la pantalla completa (`T-298`);
     `contenido` escribe lo que se lee (`T-299`); y el hilo principal dibuja y construye
     (`T-300`..`T-303`).
  2. **En iPhone no existe la pantalla completa de verdad para una página** (Safari solo la
     da para video). El modo tiene que andar igual sin ella: la página ocupa la ventana
     entera y bloquea el scroll. Donde el sistema sí la da (Android, escritorio), se pide.
  3. Los niveles siguen en `borrador` hasta que alguien juegue de a dos (`BR-25` a). Lo que
     dijo el usuario cuenta como la primera mitad de esa prueba, no como la prueba entera.

---

## D-48 — "Más o menos": preguntas de número sobre la banda, de todo tipo, y se juega hasta el primer error

- **Fecha:** 2026-09-25
- **Estado:** aceptada. **Reescrita el mismo día**, antes de que nadie la consumiera: la
  primera versión hacía de `IDEA-11` un juego de una sola cosa —en cuántos temas aparece
  una palabra— y el usuario la amplió mientras se construía. Lo que decía esa versión sobre
  las palabras sigue entero, como una de las familias (punto 4).
- **Los pedidos del usuario, textuales:** *"tomá un juego barato del estado que no esté
  hecho y resolvelo completamente"* (el hilo principal eligió `IDEA-11`: la otra barata del
  backlog, `IDEA-09`, ya es `US-06`), y después: *"que sean preguntas con respuesta de
  número pero diferentes, no todo sobre las letras, sino cuántos integrantes son, cuántos
  años tocaron, o sea sé creativo e investigá el juego para ver cómo debe ser"*.
- **Consume:** `IDEA-11` (`PRD-backlog-ideas.md`), `INV-93` (el género, `RES-93`..`RES-98`),
  `INV-100` (los números de la banda, `RES-100`+), `RES-20` (discografía, años, duraciones,
  y sus dos trampas), `RES-90` (el conteo de setlist.fm), `CTR-06`, `BR-15`, `BR-16`,
  `D-09`, `D-13`, `D-14`, `D-17`, `D-19`, `ADR-02`, `CNT-04`, `CNT-06`,
  `.claude/rules/voz-ricotera.md`, `.claude/rules/diseno-marca.md`.

- **Lo que dijo la investigación del género (`INV-93`).** El *Higher Lower Game* encadena
  pares y corta en el primer error (`RES-93`), pero **ningún derivado mezcla unidades dentro
  de una comparación** (`RES-94.1`). Lo que sí acepta cualquier pregunta con respuesta
  numérica es la mitad de encuesta de *Card Sharks* y *Play Your Cards Right*: **"¿el número
  real es más o menos que este?"** (`RES-95`). Y la familia de los diarios numéricos revela
  de golpe, sin el contador que sube (`RES-98`), que es lo único compatible con "solo se
  mueve la mosca".

- **Decisión.**
  1. **`IDEA-11` pasa a `US-10`: "Más o menos".** Vive en `/juegos/mas-o-menos/` y su
     desafío es `g=mas-o-menos` (`ADR-02`). El nombre es la mecánica dicha en rioplatense, y
     de paso el "más o menos" de quien no se la sabe toda.
  2. **Cada paso es una pregunta con respuesta de número y una referencia.** El jugador dice
     si la respuesta real es **más o menos** que la referencia. La referencia es de dos
     clases, y **siempre de la misma unidad que la respuesta** (`RES-94.1`):
     - **un número** que pone el juego ("¿Cuántos años tocaron juntos? ¿Más o menos que
       12?"), como la encuesta de *Card Sharks*;
     - **otro dato de la misma familia, con su número a la vista** ("*Jijiji* dura 5:34.
       ¿*Juguetes perdidos* dura más o menos?"), como el *Higher Lower Game*.

     De un paso al siguiente **cambia la familia**: es lo que pidió el usuario.
  3. **Para los años, los botones dicen "Antes" y "Después".** "¿Más o menos que 1990?" no
     lo dice nadie. Todo lo demás dice **Más** y **Menos** (`D-17`: no son infinitivos).
  4. **Las familias, y de dónde sale cada número.** Ningún número se escribe dos veces
     (`D-13`): el que ya está en una ficha o en un dato del repo **se deriva en build**, y
     solo los que no existen en otro lado se cargan en el dato del juego, cada uno con su
     ficha.
     - **La banda** (a mano, de `INV-100`): formación, años, integrantes, recitales, lo que
       tenga respuesta de número y ficha.
     - **Los discos** (de `RES-20`): el año de cada disco y cuántos temas tiene. ***Gulp!*
       queda afuera de "cuántos temas"** (11 o 12, según cuente el track oculto) y **nunca
       se pregunta cuántos discos son** (9 o 10): son las dos trampas que `RES-20` ya marcó.
     - **Lo que dura un tema** (de `RES-20`): la versión de disco, en minutos y segundos.
       Los once del vol. 2 de *Lobo suelto* sin duración no entran.
     - **En vivo** (de `RES-90`): en cuántos setlists de setlist.fm figura un tema. **Se
       rotula como lo que es**: setlists que carga la gente, no veces que se tocó.
     - **Las palabras** (del cancionero): en cuántos temas aparece una palabra. Acá sigue
       valiendo todo lo de la primera versión: **temas y no veces** (*criminal* suma 37
       apariciones en un solo tema porque cifraclub escribió cada vuelta del estribillo:
       "veces" mide al que transcribió), las formas escritas declaradas y mostradas al
       revelar, y la lista de temas enlazada a cada letra para que el número se pueda
       auditar (`src/lib/mas-o-menos/conteo.ts`).
  5. **Cada familia pesa lo mismo** en el sorteo, no importa cuántos datos tenga: si no, los
     94 temas con duración taparían a los datos de la banda, que son los que pidió el
     usuario.
  6. **El número tiene que ser un hecho, o un "según" con nombre.** Nunca una leyenda como
     respuesta (`CLAUDE.md`, lo único estricto). Una estimación de prensa entra como "según
     Clarín, N" y el rótulo lo dice. **Nada sobre muertes** (`CNT-04`, `CNT-06`): ni Bulacio,
     ni Olavarría, ni la muerte del Indio.
  7. **Se juega hasta el primer error**, y el puntaje es la racha (`RES-93.3`, `RES-93.4`). La
     mejor racha queda en el aparato (`localStorage`). No hay reloj.
  8. **Escalonado, sin muro (`BR-01`, `D-09`).** La referencia arranca lejos de la respuesta
     y se acerca con la racha: al principio alcanza con el sentido común ("¿tocaron más o
     menos que 3 años?"), después hay que saber. El que llegó sin idea juega igual.
  9. **No hay empates.** La referencia nunca es igual a la respuesta. Una regla de empate que
     hay que explicar es peor que un empate que no pasa (`RES-93.5`: ni el género se pone de
     acuerdo).
  10. **El revelado es de golpe**: el número real, ✔ o ✕ además del color, y de dónde salió,
      en registro 3. Sin contador que sube (`RES-98`, `diseno-marca.md`).
  11. **Compartir es texto y dirección** (`ADR-02`, forma `marcador`: `p` la racha, `t` la
      cantidad de preguntas posibles). Sin tarjeta-imagen en esta versión.
  12. **Casete propio en el lado A del portal.**

- **Alternativas descartadas.**
  1. **Solo palabras, en cadena** (la primera versión). Es un juego de una nota; el usuario
     pidió variedad.
  2. **Encadenar mezclando unidades** ("1986 contra 7 integrantes"). No lo hace ningún juego
     del género (`RES-94.1`), y con razón: comparar un año con una cantidad no es una
     pregunta.
  3. **Una familia por partida** (los modos del *Higher Lower Game*). Resuelve la unidad
     pero no la variedad, y las familias chicas (los diez discos) se agotan en tres pasos.
  4. **Estimar con tolerancia** (*Wits & Wagers*, `RES-96`). Más de un toque por pregunta:
     no entra en la sesión de dos minutos en el teléfono.
  5. **Que `contenido` fije a mano la referencia de cada pregunta.** La fija el juego según
     la racha, y así la misma pregunta sirve fácil al principio y difícil después sin
     escribirla dos veces. Lo que sí declara el dato es la escala de su número (un año, una
     cantidad, una duración), que es lo que le dice al juego cómo alejar la referencia.
  6. **El contador que sube al revelar** (`RES-94.3`). Movimiento decorativo.

- **Consecuencias y reparto.**
  1. `producto` escribe `US-10` y `BR-32`/`BR-33` (qué número puede ser respuesta y cómo se
     arma la partida) y marca `IDEA-11` promovida. `arquitectura` escribe `CTR-20` (el
     schema de `src/data/mas-o-menos.json`, las derivaciones, la referencia y el sorteo).
     `contenido` escribe `CNT-25` (los datos de la banda desde `INV-100`, las palabras, y
     todo lo que se lee). `experiencia` escribe `UX-34`. El hilo principal construye.
     `revisor` escribe `REV-16`.
  2. **Un dato del repo que se corrige se corrige en el juego solo.** Si `RES-20` cambia una
     duración o el cancionero una letra, el número cambia en el próximo build.
  3. **El juego hereda los huecos de sus fuentes y los dice.** Una palabra cantada en
     *San Telmo* no suma, porque de *San Telmo* el cancionero tiene solo la tablatura; el
     rótulo nombra cuántos temas se contaron (hoy, 100 de 105).

---

## D-49 — Octubre en el portal, una pieza de tapa distinta en cada casete, y una mosca que se acerca

- **Fecha:** 2026-10-01
- **Estado:** aceptada — pedido directo del usuario.
- **El pedido, textual:** *"Entramos en OKTUBRE, el mes del disco, hagamos que la página
  refleje esto. Además que la mosca en desktop vuele alrededor del mouse como una mosca y en
  mobile que vuele como ahora pero si el usuario toca trate de ir a volar alrededor de donde
  toca. Que todas las entradas de juegos del home tengan un detalle o un disco entero, no el
  svg del cassete, cada uno diferente."*
- **Consume:** `D-14`, `D-17`, `D-19`, `D-21`, `UX-04`, `UX-20` §5, `UX-25`, `RES-02`,
  `RES-20`, `.claude/rules/diseno-marca.md`, `.claude/rules/voz-ricotera.md`.

- **Contexto: por qué octubre es "el mes del disco", y no solo por el nombre.** *Oktubre*
  salió el **4 de octubre de 1986** (ficha de la Redondopedia, rotulada `hecho`, "sin
  discrepancia entre fuentes"), así que este mes cumple 40. Y al revisar las diez fichas
  apareció lo que hizo de esto un afiche y no un adorno: **seis de los diez discos salieron
  en octubre** — *Oktubre* (4-oct-1986), *¡Bang! ¡Bang!* (7-oct-1989), *La mosca y la sopa*
  (27-oct-1991), *Lobo suelto* y *Cordero atado* (los dos el 4-oct-1993) y *Luzbelito*
  (7-oct-1996). Los seis están rotulados `hecho` en sus fichas. La primera cuenta del hilo
  principal fue "cinco", mirando solo los artículos que tenían la fecha a mano; *Luzbelito*
  apareció al cruzar contra `INV-20`. Por eso la cuenta del afiche **no está escrita a mano**.

- **Decisión.**
  1. **En octubre, el portal lleva un afiche de *Oktubre*** entre la marca y la casetera: el
     sello OKTUBRE en la letra calcada de la tapa, la estampa del cumpleaños ("EL 4 CUMPLE
     40" / "HOY CUMPLE 40" / "CUMPLIÓ 40 EL 4"), la línea que canta ("Sacá el disco del
     sobre, soplale el polvo."), la cuenta ("De los diez discos, seis salieron en octubre.")
     y un almanaque con las seis fechas, cada una en la tinta de su disco y llevando a su
     ficha. El botón lleva a "Adiviná el tema" con *Oktubre* ya elegido
     (`/juegos/adivinar-el-tema/?disco=oktubre`).
  2. **Lo decide la fecha del teléfono, no el build.** Una línea en la cabeza del portal pone
     `data-mes="oktubre"` antes del primer cuadro (como el umbral), y el afiche no ocupa
     lugar sin ese atributo. La estampa la corrige una isla mínima (`scripts/oktubre.ts`) con
     la fecha de quien mira, y cuenta los años con esa fecha: en 2027 dice 41 sin tocar nada.
  3. **La cuenta sale de las fichas** (`lib/sitio/oktubre.ts`, `discosDeOktubre()`): solo
     entra un dato de salida rotulado `hecho`. Si una fecha pasa a discutida, sale del afiche
     sola. Es lo único estricto del proyecto aplicado a un adorno: el afiche no puede decir
     "salió en octubre" de algo que no se sabe.
  4. **Cada casete del portal lleva una tapa entera, un detalle de tapa o un recorte de una
     figura de tapa, y ninguno repite.** Nunca el casete dibujado ni el perro. Quedan:
     *Oktubre* entero (Preguntas), el lobo (Adiviná el tema), el medallón de Momo (Sacalo
     por la letra), la olla de *La mosca y la sopa* (Completá la letra), *¡Bang! ¡Bang!*
     entero (Ponelos en fila), el bondi (Adiviná la tapa), el antifaz de *Un baión* (Más o
     menos), *La mosca y la sopa* entero (Letras y acordes) y el "Patricio Rey" de *Gulp!*
     (La Redondopedia). Las dos del lado B también: el pedido dice "entradas de juegos", pero
     "cada uno diferente" no se cumplía con la mosca repetida en dos casetes, y el perro
     dibujado era el último dibujo sin tapa del portal.
  5. **Los tres materiales se pegan distinto** (`sitio.css`): el recorte con su alfa, como
     siempre; el detalle con borde grueso teñido, como el de la Redondopedia; la tapa entera
     con filete de papel y sombra dura corrida. Los tres miden 58 px por afuera, para que las
     nueve etiquetas arranquen en la misma columna.
  6. **La mosca revolotea alrededor de quien la busca.** Con mouse, en cuanto se mueve, va a
     volar alrededor del puntero y lo sigue; si el puntero sale de la ventana, vuelve. Con el
     dedo vuela el recorrido de siempre, y un toque —no un arrastre— la manda a revolotear
     alrededor del punto unos cuatro segundos y medio. "Volver" es volar hasta el primer
     cuadro de `vuelo-de-mosca` —mismo lugar, misma cara— y recién ahí soltar: el CSS
     retoma sin salto. La física es pura y está probada (`lib/sitio/mosca.ts`); la isla
     (`scripts/mosca.ts`) solo traduce eventos. Con movimiento reducido no toma nunca la
     mosca, y si la preferencia cambia con la página abierta, la suelta.

- **Alternativas descartadas.**
  - **Prender el afiche en el build.** El sitio no se reconstruye el 1.º de octubre ni el 1.º
    de noviembre: con un build del 30 de septiembre el afiche no salía, y con uno del 31 de
    octubre se quedaba todo noviembre.
  - **Recomponer la tapa de *Oktubre* en el afiche** (el título rojo sobre la multitud de la
    franja de fondo). Es armar la composición entera de una tapa con recortes, que
    `public/arte/README.md` veta; y la tapa entera ya está, honesta, en el casete de las
    preguntas.
  - **Teñir todo el portal de rojo en octubre.** La base no rota nunca y cada casete viste su
    disco (`D-19`): pintar los nueve del mismo color borraba justo lo que el punto 4 pide.
  - **Que la mosca siga al puntero con un resorte.** Se lee como un cursor de plantilla. Una
    mosca no persigue: pica hacia un punto cerca, frena, tiembla y vuelve a picar. El destino
    nunca es el puntero, es un punto a entre 26 y 110 px que se sortea de nuevo cada fracción
    de segundo.
  - **Que en el teléfono la mosca siga el dedo mientras arrastra.** El arrastre es la persona
    desplazando la página; ahí la mosca no tiene nada que ir a ver.

- **Consecuencias.**
  - En octubre la casetera arranca más abajo: medido a 375×812, el afiche suma unos 370 px y
    el primer casete queda asomando en el pie de la primera pantalla. Es un mes por año.
  - La mosca deja de ser "lo único vivo del sitio que no responde a nada": sigue siendo el
    único movimiento decorativo (`diseno-marca.md`), pero ahora responde.
  - **Queda pendiente reflejarlo en el lienzo** (hojas 08 componentes y 09 pantallas): no
    entró ni un hex, ni una fuente, ni una medida de marca nuevos —todo sale de tokens que ya
    existían—, pero el afiche y los tres materiales del casete son estructura nueva, y el
    circuito de `diseno-marca.md` pide que la estructura empiece en el diseño.
  - `public/arte/README.md` decía que las tapas enteras solo aparecen en las fichas y en
    "Adiviná la tapa": se corrige. `D-21` ya las había habilitado en cualquier pantalla.

---

## D-50 — Se saca la cinta de todo el sitio: el interruptor, la cama de ruido y la rocola

- **Fecha:** 2026-10-01
- **Estado:** aceptada — pedido directo del usuario. **Reemplaza** a `D-37` y a la parte de
  `D-39` que hacía sonar el tema fijo sobre la cinta; deja sin vigencia `ADR-04` (cama de cinta),
  `ADR-07` (rocola), `UX-21` (el interruptor), `UX-26` (la rocola) y el tema fijo de Skayboy
  de `ADR-08.9` / `CNT-20`. Esos documentos no se reescriben: son de sus roles, y queda el
  pedido en `Docs/SUGERENCIAS/HILO-para-todos-se-saco-la-cinta.md`.
- **El pedido, textual:** *"Saquemos lo de la cinta en todos lados, en el juego de adivinar
  el tema a veces salta sola y hace un ruido blanco molesto."*

- **Por qué "saltaba sola" — y no era un error de una línea, era el diseño.**
  1. La preferencia quedaba guardada para siempre (`arcade.cinta` en `localStorage`). Quien
     la había prendido una vez, en cualquier pantalla y quizás sin querer, la tenía prendida
     en todas.
  2. Ningún navegador deja sonar nada sin un gesto, así que cada pantalla armaba un escucha
     de un solo uso que **prendía la cama con el primer toque, cualquiera**
     (`rearmarCinta()`). En "Adiviná el tema" ese toque era "Empezá".
  3. Cada fragmento callaba la cama, y **seis segundos después de que paraba, la cama volvía
     a subir sola** (`ESPERA_PARA_VOLVER_SEG`), con una rampa de 1,2 s. En un juego hecho
     de escuchar fragmentos, eso es ruido que entra y sale entre pregunta y pregunta.
  4. Y no había cómo apagarla jugando: el interruptor vivía en la cabecera de `#portada`,
     que la partida esconde. El desvío ya estaba anotado en el propio `cinta.ts` contra
     `UX-21` §7.

- **Decisión.** Se va todo lo que existía solo para la cinta: la isla `scripts/cinta.ts`, los
  módulos `sitio/cinta.ts`, `rocola.ts`, `rutas-sonoras.ts` y `pua.ts` con sus tests, la
  siembra de la rocola en `Base.astro`, el bloque `CINTA` de la copia, sus estilos, y la
  señal de "algo está sonando" de `audio/contexto.ts`, que solo la escuchaba la cama.
  **Se queda todo el audio de los juegos**: la escalera de fragmentos, el reveal y el tema
  completo de "Adiviná el tema" (`D-22`) suenan igual que sonaban con la cinta apagada.

- **Skayboy y Poligirl, que era el único juego cuyo sonido dependía de la cinta.** Con la
  cinta apagada quedaba mudo del todo; ahora suenan sus tres efectos (salto, tesoro,
  puerta), armados con el primer toque o tecla de la página. Lo que se pierde: el primer
  salto, si es lo primero que se toca, sale callado; **el tema fijo** (*Ñam fri frufi fali
  fru*, `D-39`) se fue con la rocola —igual nunca había sonado: `public/audio/temas/` está
  vacía y caía a la cama—; y **Skayboy ya no tiene cómo callarse**. No se inventó un
  control: si hace falta, es una decisión de `experiencia` y `arquitectura`, y
  `soltarEfectos()` quedó en el módulo para ese día.

- **Alternativas descartadas.**
  - **Arreglar el arranque solo** (que el primer toque no la prenda, que no vuelva sola). Lo
    que molestaba era el ruido, no el mecanismo; el pedido fue sacarla "en todos lados".
  - **Dejar la rocola y sacar solo la cama.** La rocola se montaba sobre el mismo
    interruptor, la misma preferencia guardada y el mismo rearme por gesto: era la misma
    puerta para el mismo problema.

- **Consecuencias.**
  - Las pantallas ya no tienen ningún control de sonido en la cabecera; la portada pierde la
    fila que existía solo para colgar la estampa.
  - La clave `arcade.cinta` sigue en los navegadores de quien la usó, pero ya no la lee
    nadie.
  - `npm test` pasa de 1442 a 1373 casos: los de la cinta, la rocola, la púa y la señal de
    sonido se borraron con lo que probaban, más los nuevos de `D-49`.

---

## D-51 — Lo que estaba hecho y nadie podía encontrar entra al sitio: dos ejes, Skayboy, la casilla, y lo que se pudo sin el usuario

- **Fecha:** 2026-10-01
- **Estado:** aceptada. Pedido directo del usuario sobre un relevamiento de otro agente, textual:
  *"Resolvé esto que relevó otro agente. Resolvé todo de la mejor forma y dejalo integrado en
  el sitio."* Dos puntos los decidió él mismo esa tarde, a pregunta del hilo principal: **publicar
  Skayboy y Poligirl ya**, sin la prueba en el teléfono, y **la casilla de corrección**, que
  dio él.

- **Lo que se integró, punto por punto del relevamiento.**
  1. **"¿Qué tipo de ricotero sos?" tiene puerta.** Casete A2 del portal, vestido de
     *Luzbelito* con la cabeza de la vela (`UX-06` §5), segundo porque es el molinete más
     abierto del sitio; renglón del lugar y bajada de `CNT-26`. Era un olvido, no una decisión:
     ninguna `D-` lo había dejado afuera.
  2. **Skayboy y Poligirl se publica.** Los seis niveles pasan a `listo` con
     `verificaciones.deDos: true`. Ese booleano, dice su schema, *"no prueba que se jugó,
     prueba que alguien se hizo cargo de decir que sí"*: **se hizo cargo el usuario**, sabiendo
     que nadie los jugó de a dos en un teléfono. La máquina sí los juega en cada build (la traza
     de `CTR-18`). La victoria bailada (`D-47`) sale como está, sin la aprobación de la hoja del
     baile que pedía `D-44`: publicar fue la aprobación. Casete A9, vestido de *Gulp!* (`UX-30`).
  3. **La casilla de corrección.** Hasta hoy `CASILLA` era `null` por decisión del usuario
     (un mail personal en un sitio público es para los raspadores), y el botón cerraba por
     portapapeles: la corrección se armaba y **no llegaba a ningún lado**. Era la primera de
     las tres mitigaciones de `D-25`. El usuario dio la dirección sabiendo el costo; va
     **partida en el código** y se arma al cargar el módulo, así no queda escrita como `usuario@dominio`
     en el JavaScript publicado (un test lo vigila). El botón llegó también a la Redondopedia,
     que `PRD-correcciones.md` §4 ponía primera en la fila: al pie de cada artículo.
  4. **"Completá la letra" pasa de 21 a 72 versos** (24 fáciles, 23 medios, 25 difíciles, de
     15 a 39 temas), por la vía que `D-25` ya había abierto: la selección curada de fuente
     única, ampliada por `contenido` (`CNT-27`, +52) con el mismo criterio de riesgo bajo,
     ahora que la mitigación 1 llega de verdad. El hilo principal sacó una de las viejas,
     `CL-601` (`CNT-23`): su respuesta venía sin tilde ("volteo"), la misma errata por la que
     esta tanda dejó afuera a otras. Seis temas pasan de ocho versos visibles (`CTR-04.4`, que
     es precaución y no cerrojo); `CNT-27` §5 deja 19 versos más en reserva si se relaja. **La vía de dos fuentes se
     intentó primero y la red no dejó**: cifraclub y letras.com son del mismo dueño (`INV-23`),
     y lacuerda.net —la independiente— está bloqueada por la política de red del entorno
     (`INV-141`). Cuando se habilite `acordes.lacuerda.net`, los cuatro lotes de cotejo se
     regeneran y los versos que coincidan suben de `fuente-unica` a `dos-fuentes` solos.
  5. **El desafío de "Adiviná el tema" se lee**: el amigo ya no cae en la portada pelada.
  6. **Compartir** en "Adiviná la tapa", "Completá la letra" y dos ejes (texto y enlace, sin
     tarjeta, como "Más o menos"); dos ejes manda la identidad, nunca un número (`BR-17`).
  7. **Spotify en el quiz**: siete preguntas con el ID de cinco temas verificados (`INV-140`).
     Los dos ambiguos (*Mi perro dinamita*, *La bestia pop*) quedan sin botón hasta abrirlos.
  8. **"Más o menos"**: entran 10 de los 18 números que `CNT-25` había dejado por volumen; los
     otros 8 tenían un problema de veracidad que la primera pasada no vio (`CNT-25` §2).
  9. **Las bandas de después de la separación**: tres artículos `concepto` (`BR-34`, `BR-35`,
     `CNT-28`), sin tocar el schema.
  10. **Las dos calcomanías que faltaban**: el muñeco del antifaz para *Un baión*, recortado
     del máster como lo pedía el despiece, y para *La mosca y la sopa* **el rótulo de la tapa
     con la mosca adentro**, no el gato momificado: el gato no está en ninguna de las cuatro
     imágenes del disco que hay en el repo, y recortarlo era inventarlo.
  11. **Peso muerto, ~4,9 MB menos publicados**: el video de *Último bondi* (era copia exacta
     del máster de `Docs/UX/video-master/`), cinco derivados de tapa que ninguna pantalla
     mostraba, la fuente *Redonditos Fan* que se declaraba y nadie usaba, y la copia de las
     pantallas "en la cocina", que ya no existen. La hoja original de Skayboy, el lobo-lupus y
     el ensayo de Skayboy **no se borraron**: salieron de `public/` a `Docs/UX/`, porque son
     material de trabajo, no del sitio.

- **Lo que no se pudo sin el usuario, y sigue siendo suyo.**
  - **Los temas enteros en mp3** (`D-22`, `D-39`): salen de sus discos con
    `npm run generar-fragmentos -- "<carpeta>" --enteros`. Lo mismo los 9 temas sin fragmento
    (*Cordero atado* y "Pianito").
  - **La escucha de la letra**, si quiere subir versos al régimen más fuerte, o habilitar
    `acordes.lacuerda.net` en el acceso de red del entorno para el cotejo de dos fuentes.
  - **Jugar Skayboy en el teléfono**: ya está publicado; si algo no se siente bien, se corrige.

- **Consecuencias.**
  - El portal pasa de siete a nueve casetes en el lado A. `UX-25` midió el largo del portal
    con ocho; con once es más largo, y lo tiene que mirar `experiencia`.
  - El campo `temaFijo` de `skayboy.json` sigue ahí sin uso (resto de la cinta, `D-50`); sacarlo
    es un cambio de schema y es de `arquitectura`.

---

## D-52 — Las filas de "Ponelos en fila" pasan a ser el pogo

- **Fecha:** 2026-10-01
- **Estado:** aceptada — decisión directa del usuario. Pidió *"otras categorías más
  ricoteras"*, descartó una primera tanda de tres (el casete, el cuerpo, la misa), guardó la
  del cuerpo, vio dos en el tablero y eligió esta.
- **Decisión:** las cuatro filas de `US-08` pasan de lugares de un recital (CONTRA LA VALLA ·
  EN EL MEDIO · ATRÁS DE TODO · EN LA VEREDA) a **cuánto te mueve el cuerpo ese tema**:
  **EN EL POGO · SALTANDO · CABECEANDO · QUIETITO**.
- **Lo que no cambia, y es lo que importa:** `BR-22`. Las filas ordenan sin calificar: nadie
  que escucha un tema quietito se equivocó. Siguen siendo registro 3 (rótulos secos) y
  siguen siendo cuatro, con los mismos números de fila (`ADR-06`): **un enlace compartido con
  las filas viejas abre igual**, y lo que estaba contra la valla aparece en el pogo.
- **Descartadas:** el casete (en la casetera → prestado sin vuelta), la misa (adentro del
  estadio → en casa con la radio), los redonditos (recién horneados → en la bandeja), el
  canto (a garganta pelada → ni la letra). El cuerpo (en la piel → en el cajón) quedó como la
  segunda.
- **Consecuencias:** la bajada del casete del portal cambia su primera oración a *"Unos te
  tiran al pogo; otros, quietito."*. `UX-23` y `PRD-ponelos-en-fila.md` siguen nombrando las
  filas viejas: son de `experiencia` y `producto`, y describen la decisión de entonces.

---

## D-53 — Skayboy y Poligirl se juega con el teclado de la computadora: W A D y las flechas

- **Fecha:** 2026-10-02
- **Estado:** aceptada — pedido directo del usuario, textual: *"Agregá a skayboy y poligirl que
  en desktop se pueda jugar con awsd y las flechitas. Confirmo que los niveles son jugables"*.
- **Decisión:** **W A D mueven a Skayboy y las flechas a Poligirl** (W y ↑ saltan). El reparto
  no se eligió: sale de `D-43`, que le da la columna izquierda a Skayboy para siempre, así que
  la mano izquierda del teclado es la suya. Cada tecla **aprieta el mismo botón del mando** que
  el dedo (se ve hundido, y el motor lee lo de siempre): no hay un segundo camino de control.
- **Cómo:** el mapa vive en `src/lib/skayboy/teclado.ts` (módulo hoja, probado en Node) y lo
  leen la isla y la página. Se lee `KeyboardEvent.code` —la posición, no la letra—, así que en
  un teclado francés Z Q D mueven a Skayboy sin configurar nada. Con Ctrl, Alt o la tecla de
  sistema no se aprieta nada (`Ctrl+D`, `Alt+←` y `Cmd+W` siguen siendo del navegador); las
  seis teclas del mapa no desplazan la página; S y la flecha para abajo no hacen nada (nadie se
  agacha); si la ventana pierde el foco con una tecla apretada, se suelta todo.
- **Lo que se ve:** cada botón del mando lleva impresa su tecla (W, A, D, ↑, ←, →) **solo donde
  hay mouse** (`hover: hover` y `pointer: fine`): en un teléfono no hay teclado que nombrar. Y
  cada botón la declara en `aria-keyshortcuts` para el lector de pantalla.
- **Y la confirmación del usuario:** dijo que los seis niveles son jugables. Cierra las notas de
  excepción de `D-51` punto 2 en `PRD-skayboy-y-poligirl.md` y en `CTR-16.7`, en lo que dijo: que
  se juegan. No dijo si fue de a dos ni en qué aparato.

---

## D-54 — La mesa y la carátula: el sitio en una pantalla ancha deja de ser un teléfono en el medio

- **Fecha:** 2026-10-02
- **Estado:** aceptada — pedido directo del usuario.
- **El pedido, textual:** *"Hacé un ciclo entero y complejo de mejora visual de desktop para
  el home y todos los juegos. Debe quedar profesional y lindo en ambas formas desktop y
  mobile."*
- **Consume:** `D-09`, `D-14`, `D-17`, `D-19`, `D-21`, `D-49`, `UX-01`, `UX-04`, `UX-10`,
  `UX-24`, `UX-25`, `UX-28` §5, `.claude/rules/diseno-marca.md`,
  `.claude/rules/voz-ricotera.md`, y el traspaso
  `HILO-para-experiencia-el-escritorio-tampoco-cuenta-la-cabecera.md`.

- **Lo medido antes de tocar nada, a 1440 × 900.** El portal era una columna de 736 px: dos
  casetes por renglón, el noveno solo y torcido, y 350 px de negro a cada costado. Cada juego
  era una columna de 544 px; arrancada la partida **no quedaba nada en pantalla que dijera qué
  juego era**, y el tablero de las preguntas terminaba a un tercio del alto con dos tercios de
  negro abajo. Los ocho títulos de juego estaban escritos a mano en ocho páginas y habían
  derivado a cuatro formas (la rotulada a 1,5 rem, a 2,3 rem, la del sistema en negrita, la del
  sistema a 1,75 rem), los ocho con la negrita falsa que el navegador le pone a un `h1`. Tres
  botones principales iban en el rojo de la marca por defecto, sin que nadie lo hubiera
  elegido. Y Skayboy, a ×4, dejaba las teclas de abajo fuera de la ventana (el traspaso de
  `T-271`, abierto desde el ciclo 16).

- **Decisión.**
  1. **En una pantalla ancha la hoja se apoya en una mesa, al lado de la carátula del casete.**
     Desde 64 rem cada juego es una grilla de dos columnas: a la izquierda la carátula —la
     marca, la misma pieza de tapa que el juego tiene en el portal, la etiqueta de papel con el
     nombre y el número de pista, y la lista de temas del lado A y del lado B—; a la derecha la
     hoja, en `--ancho-tablero` (38 rem). La carátula se queda pegada mientras se desplaza.
  2. **La lista de temas no está mientras se juega.** Son salidas, y en plena partida no hay
     salidas: es el criterio que ya aplica la portada de cada juego —la cinta de regreso vive
     solo ahí, y la isla la esconde al arrancar (`quiz.astro`, sobre el flujo de `UX-01`, que
     lo dice como "un tap por decisión")—. Con un tablero a la vista (`#partida`, `#pregunta` o `#tablero`) la
     carátula muestra solo la pieza y el nombre. En la portada y en el resultado, la lista
     está, y es la forma de pasar de un juego a otro sin volver a la puerta.
  3. **En el teléfono la carátula es una calcomanía** en la esquina de la cabecera, en el hueco
     que estaba vacío a la derecha de "← AL ARCADE": la pieza y el número de pista ("A3"). Se
     va con la cabecera cuando arranca la partida.
  4. **El portal se ensancha a `--ancho-mesa` (76 rem):** el frente en dos columnas (la marca y
     el afiche de octubre), el lado A en tres por tres, el lado B centrado con el mismo ancho
     de casete. Desde 80 rem el casete crece (la pieza a 84 px) y la bajada se lee entera; en
     el teléfono sigue la primera oración sola (`UX-25` §2.4).
  5. **Un solo título para los ocho juegos** (`.pantalla > h1`): la rotulada en su peso, la
     tinta del disco que viste el juego. Las páginas no lo reescriben.
  6. **Un solo botón principal:** la tinta del disco de cada juego y un canto de sombra dura en
     su apoyo, que se hunde al apretar —lo que ya tenían dos juegos, ahora de todos—. El
     "Compartí" del resultado sigue en *Gulp!* (`D-19`: resultado = Gulp!).
  7. **Skayboy acuesta la cabecera en un renglón** cuando el alto no sobra (desde 980 de ancho,
     o entre 500 y 800 de alto), con la bajada al costado del título en vez de abajo, y los
     cortes de ×3 y ×4 la cuentan (620 y 760 de alto). Cierra el traspaso de `T-271` con una
     tercera salida: no se saca la bajada.
  8. **"Ponelos en fila" va en dos paños desde 80 rem** (las filas y la bandeja lado a lado,
     la bandeja pegada), y **"Sacalo por la letra" suelta el buscador del pie de la ventana**
     en la mesa: va pegado a la hoja de versos.

- **Alternativas descartadas.**
  - **Agrandar el teléfono** (columna más ancha, letra más grande). `UX-10` §2.3 y §3.1 ya
    explicaron por qué no: el tablero calibrado a 34 rem no se juega mejor a 60, el mouse
    viaja más, y la letra de 28 px se lee como interfaz de televisor.
  - **Llenar los costados con decoración** (la tira de cinta de `UX-10` §4). Decora el vacío
    en vez de usarlo, y no resuelve lo que más pesaba: que en partida no se sabía qué juego
    era.
  - **Una barra de navegación arriba, de sitio de noticias.** Es la plantilla de cualquier
    sitio, y pone las salidas a la vista en plena partida.
  - **La foto de tapa de cada juego a pantalla entera.** Los archivos miden 400 a 600 px de
    ancho (`D-21`, baja resolución a propósito): a 1440 se ven al 40 %. Se queda detrás de la
    hoja, con un margen de sangre, y la carátula trae la pieza del disco a 1×.
  - **Carátula también para Skayboy.** El mueble del fichín es su propia carátula y a ×4 ocupa
    la mesa entera. Es la única excepción, escrita en `caratula.test.ts`.
  - **Esconder la bajada de Skayboy en el escritorio** (la salida 2 del traspaso). Se iba
    justo donde más lugar hay; acostada al lado del título entra entera.

- **Consecuencias.**
  - Seis medidas de marca nuevas en `tokens.css` (`--ancho-hoja`, `--ancho-tablero`,
    `--ancho-tablero-amplio`, `--ancho-caratula`, `--ancho-mesa`, `--aire-mesa`). `--ancho-hoja`
    es el 34 rem de siempre, con nombre; `--ancho-tablero-amplio` (52 rem) es el de "Ponelos en
    fila" en dos paños, y entró como token después de `REV-18` (`FIND-106`): estaba escrito en
    `juego.css`.
  - Cada página de juego (menos Skayboy) pide `caratulaDe()` de su ruta y viste
    `.juego--<disco>`, que es el mismo mapa de `.casete--<disco>` del portal: el casete que se
    toca en la puerta y el juego que abre no pueden vestir discos distintos. El pie acredita la
    pieza de la carátula (`D-21`, condición 1), que se ve en el teléfono y en la computadora.
  - Entran ocho pares a `contraste.test.ts`: los cinco botones en la tinta de su disco que no
    tenían par con nombre, y el título en la tinta del disco sobre la tapa velada (texto
    grande, 3:1) para los tres juegos que tienen foto de fondo.
  - **Cambia el teléfono, y nada de lo que cambia es de lugar:** la calcomanía de la cabecera;
    el título único (en "Completá la letra" pasa de la letra del sistema a la rotulada, en las
    preguntas pasa a la rotulada en el texto claro, y en los ocho —Skayboy incluido— pierde la
    negrita falsa); el eco de segunda tinta del título, que pasa del borde del papel al apoyo
    del disco en seis juegos (lo midió `REV-18`, `FIND-109`); y el botón con canto en la tinta
    de cada disco. El orden, los anchos y los cortes del teléfono no se tocaron: `REV-18`
    comparó el portal a 375, 320, 414 y 600 contra el `HEAD` de antes y dio idéntico.
  - **Dos ajustes a la regla de la lista, después de `REV-18`.** La elección de conjunto de
    "Ponelos en fila" (`#eleccion`) también esconde la lista: ya se tocó "Empezá"
    (`FIND-103`). Y en "Adiviná la tapa" la carátula esconde también la pieza en partida,
    porque el ojo de buey es de *Último bondi*, la respuesta de `TP-006` (`FIND-102`; el mismo
    motivo del `sinPasada` de su pie, `D-35` excepción 3). Queda la etiqueta con el nombre.
  - **La carátula va última en el documento**, aunque se vea a la izquierda: primera, ponía
    once enlaces entre el teclado y el "Jugá" (`UX-35` §6.2, `FIND-105`). Tiene tope de alto y
    se desplaza por dentro si no entra en la ventana, y con puntero táctil sus renglones miden
    48 px (`UX-35` §6.1, `FIND-102`, `FIND-104`).
  - **Queda pendiente reflejarlo en el lienzo** (una hoja 15, "La mesa"): entraron medidas de
    marca nuevas, y también nacieron fuera del lienzo decisiones de tinta —el botón y el título
    en la tinta del disco, el canto en su apoyo (y el del "Compartí", que es el rojo de *Gulp!*
    hundido al 45 % en el fondo), el eco del título en el apoyo—; el circuito de
    `diseno-marca.md` pide que empiecen en el diseño. La hoja
    está escrita (`Docs/SUGERENCIAS/lienzo-hoja-15-la-mesa.dc.html`, con las instrucciones en
    `HILO-para-experiencia-la-mesa-y-la-caratula.md`); pegarla exige republicar el lienzo
    entero, y eso lo decide el usuario.
  - `experiencia` escribe la hoja de la pantalla (`UX-35`) y enmienda `UX-10`, `UX-28` §5 y
    `UX-04`. `REV-18` la revisó con el código.

---

## D-55 — En la computadora, Skayboy y Poligirl no muestran sus botones: cada columna dice sus teclas

- **Fecha:** 2026-10-02
- **Estado:** aceptada — pedido directo del usuario, al cerrar el ciclo 17, textual: *"En
  desktop que no muestre los botones de skauboy y poligirl. Luego integra todo"*.
- **Consume:** `D-43`, `D-53`, `D-54`, `UX-10` §1, `UX-28` §2, `UX-33` §1.4.
- **Decisión.** Con mouse —el corte de capacidad `(hover: hover) and (pointer: fine)`, el
  mismo que desde `D-53` imprimía la letra de cada tecla— los seis botones del mando no se
  ven. **La columna se queda** y en su lugar lleva una leyenda: el nombre de quien la maneja
  (Skayboy a la izquierda, Poligirl a la derecha, `D-43`) y sus tres teclas armadas como en el
  teclado, la de saltar arriba y las de caminar abajo, que se encienden mientras se aprietan.
  En pantalla completa, con mouse, la columna se va entera. Sin mouse —teléfono, tableta,
  pantalla táctil grande— nada cambia: los botones son la única forma de jugar.
- **Cómo.** Los botones siguen en el documento, escondidos: la isla guarda en ellos qué tecla
  está apretada y el motor lee eso (`mandoDe`), así que el teclado los aprieta igual. La
  leyenda se enciende leyendo ese mismo estado con CSS (`.tecla--apretada`), sin tocar la isla.
  Las letras salen de `teclado.ts`, el mapa que aprieta los botones, y la frase para el lector
  de pantalla, de `TECLAS.comoSeMueve` en `lib/skayboy/copy.ts`.
- **Alternativas descartadas.**
  - **Sacar las columnas y agrandar el área.** Cambiaba los cortes de escala y el reparto de
    `UX-28 §2` en todos los tamaños de escritorio, para ganar un escalón en pocas ventanas; y
    se perdía el único lugar donde decir qué teclas mueven a quién.
  - **Esconder por ancho.** Una pantalla táctil grande se quedaría sin forma de jugar
    (`UX-10` §1: el ancho no dice que haya mouse).
  - **Poner las teclas en la cabecera.** La cabecera acostada de `D-54` ya va justa, y las
    teclas de cada personaje pierden su lado.
- **Consecuencias.**
  - `estilos.test.ts` falla si los botones se esconden afuera del corte de mouse, si con mouse
    siguen a la vista, o si la leyenda no nace escondida (los dos rojos vistos).
  - Medido con Chrome sin cabeza: a 1440×900 con mouse no hay botones, la leyenda está, la D
    enciende su tecla y mueve a Skayboy, y al soltar se apaga; a 1280×800 táctil y a 812×375
    en un teléfono los botones siguen, sin teclas afuera.
  - `UX-28` §2 y `UX-35` §5 describen la columna con sus botones: queda para `experiencia`
    sumar la leyenda.

## D-56 — Entra la analítica de Vercel: cuánta gente entra y a qué pantalla

- **Fecha:** 2026-10-02
- **Estado:** aceptada — pedido directo del usuario, textual: *"Activa el web analitics de
  vercel en el repo"*, con la pantalla de "Get Started" del tablero de Vercel adjunta.
- **Consume:** `D-02`, `D-10`, `D-14`, `D-15` (y `RES-15`), `ADR-08.7`.
- **Reemplaza:** la frase *"La analítica sigue fuera de alcance"* de `D-10`, y la fila
  correspondiente de `BRIEF.md`. El rol `analitica` sigue descartado (`EQUIPO.md`): esto es
  un script, no un frente de trabajo.
- **Decisión.** Vercel Web Analytics en todas las pantallas. El paquete `@vercel/analytics`
  (pineado exacto, 2.0.1) entra por una isla propia, `src/scripts/analitica.ts`, que se
  engancha en `Cabeza.astro`: esa cabeza la llevan todas las páginas, el quiz incluido, que
  no pasa por `Base`. La isla solo corre en el sitio publicado (`import.meta.env.PROD`).
- **Por qué esta y no otra.** Ya vive donde vive el sitio: el script sale del propio dominio
  (`/_vercel/insights/script.js`), no deja cookies y no le pide nada a la gente, ni
  consentimiento ni cuenta. **No cierra ningún molinete** (`D-14`). Tampoco abre un costo:
  el proyecto está en Hobby, donde un cupo agotado se frena y no se factura (`RES-15`).
- **Alternativas descartadas.**
  - **El `<Analytics />` que trae el paquete**, que es lo que muestra el tablero. Pone una
    etiqueta propia (`<vercel-analytics>`) adentro del `<head>`, el navegador cierra la
    cabecera al encontrarla y todo lo que viene después —las etiquetas de la tarjeta
    compartida, la ranura `cabeza` de `Base`— pasa al cuerpo. Y además llegaría al teléfono
    sin pasar por `islas.test.ts`, que es el que lleva la cuenta de qué paquete de npm llega
    (`ADR-08.7`).
  - **El `<script>` pelado de Vercel, sin paquete.** Funciona igual, pero queda escrito a mano
    y sin versión: el paquete se actualiza con `npm` y se ve en la lista blanca.
- **Consecuencias.**
  - `@vercel/analytics` es el segundo miembro de `PAQUETES_DE_CLIENTE` (`islas.test.ts`), y
    `analitica.ts` entra al censo de `ISLAS` (`estilos.test.ts`) como isla sin tablero.
  - Pesa 974 bytes comprimidos por página, en línea en el `<head>`; el script de Vercel se
    baja aparte y con `defer`.
  - En `astro preview` la consola avisa que no encuentra `/_vercel/insights/script.js`:
    es lo esperado, ese archivo lo sirve Vercel en el sitio publicado, no el repo.
  - Los números son del tablero de Vercel y de nadie más. **El sitio no los muestra**: sigue
    en pie lo de `UX-01`, nada de "tantos ricoteros jugaron hoy".
  - Si un bloqueador lo frena, no se pierde nada: ninguna pantalla depende de esto.

## D-57 — "¿Qué tipo de ricotero sos?" se rehace: una noche en cinco momentos, cuatro maneras que se dicen con orgullo, y el libro de *Luzbelito* como única pieza

- **Fecha:** 2026-10-04
- **Estado:** aceptada — pedido directo del usuario, textual: *"Hacé un ciclo entero de
  mejora importante sobre el juego de qué tipo de ricotero sos, mejora artística, de
  preguntas, de resultado y de otras cosas que analices que se puedan mejorar."*
- **Consume:** `US-06`, `BR-17`, `CTR-08`, `ADR-02`, `UX-02`, `UX-06`, `UX-20` §2, `UX-22`
  §12.6, `UX-35`, `CNT-09`, `CNT-26`, `REV-07`, `D-14`, `D-17`, `D-19`, `D-21`, `D-33`,
  `D-50`, `D-51` punto 6, `D-52`, `D-54`, `D-56`, `RES-150`..`RES-171` (`INV-150`),
  `.claude/rules/voz-ricotera.md`, `.claude/rules/diseno-marca.md`.
- **Cómo se llegó.** Siete lectores relevaron el juego (contrato, contenido, visual, código,
  deudas, investigación y un crítico de completitud); tres diseñadores propusieron tres
  conceptos completos e independientes ("la noche del recital", "el libro de *Luzbelito*",
  "la identidad que se comparte") y tres jueces los puntuaron por reglas, por oficio y por
  factibilidad. Los tres jueces eligieron la tercera como base, con injertos de las otras dos.
  Esta decisión es esa síntesis.

- **Lo que estaba mal, medido el 2026-10-04 sobre `bc27cd4`.**
  1. Un doble toque contestaba la pregunta siguiente sin leerla: el clic avanzaba en el mismo
     tick y las opciones nuevas caían en el mismo lugar. Corrompía en silencio el único
     resultado que da el juego.
  2. El foco caía al `<body>` en cada pregunta y en el resultado; ninguna región viva.
  3. **Ni una escena del banco era del mundo ricotero** (asado, planta, mueble, playa): un test
     de revista con título ricotero. `CNT-09` le había dejado la pregunta a `producto` en el
     ciclo 8 y nadie la contestó. Siete ítems medían otra cosa o cruzaban de eje; quedaban
     marcas de género; once de veinte enunciados cerraban con "¿Qué hacés?".
  4. Los cuatro resultados eran astros (Estrella fija, Cometa suelto, Luna llena, Eclipse
     repentino): el horóscopo que la regla de voz veta, y **no halagaban parejo**: los de luz
     describían placeres, los de oscuridad cómo aguantás algo malo.
  5. El resultado no tenía arte; el rombo dejaba las dos caras de luz siempre arriba (la
     jerarquía que decía evitar), con el punto a 2:1 de contraste y las etiquetas a 9,5 px.
  6. Compartir era texto y enlace, con la vista previa genérica del sitio; el que llegaba leía
     "A alguien le salió «X»" sin saber qué era X, y al terminar no se comparaba.
  7. "Probá de nuevo" sonaba a haber fallado y repetía la mitad de las preguntas.

- **Decisión.**
  1. **La partida es una noche de recital en cinco momentos**: *la previa*, *la ida*, *la
     vereda*, *adentro* y *la vuelta* ("la ida" y no "el viaje": rima con la vuelta, y
     "viaje" es psicodelia de utilería en voz-ricotera §7). En cada momento sale un ítem de cada eje, en orden al
     azar dentro del momento: siguen siendo diez preguntas, cinco por eje, impar (`BR-17`
     regla 3 intacta). Cada momento tiene su sello y una línea que canta.
  2. **El recital es "un recital", sin dueño.** Nunca la banda, sus temas, el Indio, la misa,
     el pogo ni el aguante. Los Redondos no tocan desde 2001 y el Indio murió el 5-jun-2026:
     la noche es la de cualquiera que sale a ver música, contada en presente. Nada pide haber
     ido nunca, saber algo, tener plata ni un cuerpo capaz de algo, y nada es una cuestión de
     seguridad disfrazada de temperamento (volver de noche sin compañía, hablar con
     desconocidos, la multitud apretada). Las reglas las fija `producto` en `BR-36` y las
     vigila un test **escrito antes que el banco**.
  3. **Esto da vuelta, por escrito, el criterio con el que se retiró `EJ-011`** ("el sabor
     ricotero funciona como credencial de pertenencia"). `BR-17` prohíbe ejes que midan
     conocimiento, no escenas del ritual: la escena es de todos, y lo que no puede pasar es que
     una de las dos opciones sea "más de adentro" que la otra. Esa prueba es por ítem y la
     corre `REV-19` desde cuatro lugares: *nunca fui*, *sin plata*, *con silla de ruedas* y
     *volviendo de noche sin compañía*.
  4. **Treinta ítems nuevos** (`EJ-029`..`EJ-058`), tres por celda (momento × eje). Se retiran
     los veinte listos de hoy, con nota y sin reciclar ids. Con tres por celda, tres noches
     seguidas no repiten ninguna escena.
  5. **Cuatro maneras, con nombre de cosa y sin persona gramatical**, para que se digan igual
     en "me salió", "te salió" y "le salió" (es una excepción declarada a voz-ricotera §4.2: la
     segunda persona vive en "Esta noche te salió", no en el nombre):
     - `CU-1`, luz + orden: **«Mesa larga a las nueve»**
     - `CU-2`, luz + caos: **«Ronda en cualquier esquina»**
     - `CU-3`, oscuridad + orden: **«Radio bajita, misma hora»**
     - `CU-4`, oscuridad + caos: **«Mochila liviana, sin mapa»**

     El sistema se arma solo: luz es algo de gente (mesa, ronda), oscuridad algo de uno
     (radio, mochila); orden es una hora o un lugar puestos, caos lo abierto. Los ids y sus
     polos **no se mueven**: un enlace viejo con `r=CU-3` sigue diciendo oscuridad + orden, y
     un test lo ata. Las bajadas las escribe `contenido` (`CNT-30`): un placer y un costo,
     **los cuatro costos con la misma forma**, y ninguno de oscuridad dicho como exclusión.
     Alternativas que quedan anotadas por si el usuario prefiere otra, como en `D-52`:
     «Mate en cualquier esquina» (`CU-2`) y «Libro con señalador» (`CU-3`).
  6. **El resultado es "esta noche", no una esencia.** Rótulo "ESTA NOCHE TE SALIÓ" en vez de
     "Diste con esto"; "Empezá otra noche" en vez de "Probá de nuevo", con escenas que no
     salieron en la visita (en memoria, sin `localStorage`). Debajo, la línea seca que nombra
     los dos polos ("Con la gente, con plan."), que traduce las puntas que hoy nadie traducía.
  7. **El plano pasa a ser una grilla de dos por dos relativa**: tu manera primero, al lado la
     que comparte tu polo de luz-oscuridad, abajo la que comparte tu polo de orden-caos, y en
     diagonal la opuesta. Para cada persona "primero" es la suya, así que ninguna queda fija
     por encima de otra. Sin punto, sin graduación: los cuatro nombres en papel, cada uno con
     su bajada para leer. Es texto HTML, no un SVG escalado. *(Desde `D-62` enmienda 2, del
     2026-10-05, vuelve también un plano de dos ejes, relativo y sin punto, arriba de la
     grilla, que se queda; y desde la enmienda 3, fijo como el rombo, por decisión del usuario.)*
  8. **Una sola pieza de arte para los cuatro: el libro de *Luzbelito*.** El disco salió como
     un libro de tapas de cartón con lomo de cuero (`RES-168`): el mármol, el lomo y el
     esquinero se recortan del frente, **sin el óvalo, sin la figura y sin la palabra
     LUZBELITO**. Es la tapa de la portada del juego (con el índice de los cinco momentos en
     una etiqueta de papel), el canto de las hojas en la partida y la esquina de la última
     hoja en el resultado, la tarjeta y la vista previa. **Ninguna pieza se asigna a un
     cuadrante**: los tres jueces coincidieron en que un pedazo por identidad deja siempre una
     más linda.
  9. **Sin velas en lo nuevo y sin el verso de «Juguetes perdidos».** Dos velas encendidas, el
     verso de cierre de los shows del Indio y "esta noche", cuatro meses después del 5 de
     junio, se leen como un velorio aunque ningún texto lo diga. El verso, además, está en
     `borrador` en "Completá la letra" (`CL-1000`): nadie lo confirmó de oído. Si el usuario lo
     confirma y lo quiere, entra después sin tocar nada más. La vela de la carátula y del pie
     (`D-51`, `D-54`) no se toca: no es de este ciclo.
  10. **Compartir con imagen, y una vista previa por identidad. Revierte `D-51` punto 6 para
      este juego.** Como hay solo cuatro identidades y ninguna lleva un dato de la persona,
      todo se fabrica una vez y queda fijo: un taller en Node (`sharp` y `fontkitten`, con las
      letras reales del sitio) dibuja cuatro tarjetas de 1080 × 1350, cuatro vistas previas de
      1200 × 630 y la del juego, con un manifiesto que un test vigila. La isla baja la tarjeta
      al pintar el resultado, así `navigator.share({ files })` sale en el mismo toque.
  11. **Cuatro postales**, `/juegos/dos-ejes/cu-1/` a `cu-4/`, cada una con su `og:image` y su
      `og:title` ("Me salió «Mesa larga a las nueve»"). Muestran la manera del amigo —qué
      es X, antes de jugar— y un botón que arranca la noche directo, con el desafío puesto.
      El enlace que se comparte es la postal; los viejos `?g=dos-ejes&r=CU-n` siguen andando.
      Al terminar, una línea neutra de contraste (`CNT-29`): misma manera, comparten un polo,
      u opuestas. Nunca ganar ni perder.
  12. **El toque se confirma y se bloquea.** Las dos opciones quedan inertes en el acto, la
      elegida cambia de forma (borde grueso, apretada contra el papel, `aria-pressed`) y la
      otra no se apaga. La siguiente llega a los `--pausa-eleccion` (600 ms, un token de
      **espera** y no de movimiento: con movimiento reducido no se va a cero, porque es lo que
      tapa el doble toque). No choca con "el avance lo manda el dedo" del quiz: aquello es no
      cortar una explicación por reloj; acá el toque **es** el avance y no hay nada que leer.
  13. **Accesibilidad y teclado.** El foco va al enunciado de cada pregunta y al nombre del
      resultado; las opciones van en `role=group`; el avance se anuncia en una región viva.
      "Volvé a la anterior" desde la segunda pregunta (sin `pushState`: inflaría las vistas de
      `D-56`). Con teclado, 1 y 2 eligen y Retroceso vuelve.
  14. **La portada, la partida y el resultado en el idioma del sitio**: la tapa del libro con
      su etiqueta, la pregunta en una hoja de papel con el sello del momento y el canto de las
      que faltan, las opciones como etiquetas de papel de igual peso (lado a lado en la mesa,
      donde arriba y abajo ordenarían), el resultado como la última hoja con la marca arriba
      —la captura sale con contexto— y la cinta "Volvé al arcade" en vez del enlace subrayado.
      Ningún hex nuevo; nada se anima salvo el sello del momento con los tiempos de siempre.

- **Alternativas descartadas.**
  - **Una pieza de tapa por identidad** (las cuatro luces del libro, o cuatro pedazos en una
    sola tinta): aun con la luminancia igualada por máquina, a 72 × 96 px siempre hubo una más
    linda (la vela gruesa, el cielo) y una más pobre (la pared, las piedras). Y `UX-20` §2 ya
    advertía que estampar un resultado con una tapa sugiere que hay que reconocerla.
  - **Un tema o un verso por cuadrante**: ubica la obra en el plano, que el usuario descartó
    en `US-06`.
  - **"Sumá otra tanda" acumulando respuestas** (5 → 9 → 13 por eje): sostiene mejor la
    identidad, pero redefine "partida" en `BR-17` y lleva la sesión a 26 preguntas, contra los
    dos o tres minutos de `CLAUDE.md`.
  - **Siete por eje**: mejora la estabilidad de 4 a 8 puntos a cambio de cuatro preguntas más,
    y rompe los cinco momentos. La inestabilidad se asume en el texto ("esta noche").
  - **Un sello "EL 7 CUMPLE 30"** por el aniversario de *Luzbelito*: `RES-167` pone esa fecha
    en duda (`HILO-para-investigador-y-contenido-la-fecha-de-luzbelito.md`).
  - **Tarjeta dibujada en canvas en el teléfono**: pierde el gesto en Safari (dibuja con
    `await` antes de compartir) y no sirve como vista previa.

- **El contrato de datos que comparten todos los roles** (`CTR-08` v2 lo formaliza):
  - El banco suma `momentos`: cinco objetos `{ id, nombre, canta }` en el orden de la noche
    (`previa`, `ida`, `vereda`, `adentro`, `vuelta`). `nombre` es el sello (registro 3) y
    `canta` la línea de registro 1.
  - Cada ítem `listo` suma `momento` (uno de esos cinco ids). Los retirados no lo llevan.
  - `momentos.length === preguntasPorEje` (hoy 5) y cada celda momento × eje tiene al menos
    tres ítems listos: lo vigila el test.
  - Los cuadrantes conservan forma e ids; cambian nombre y bajada. `Resultado` sigue siendo
    tres strings sin números.
  - La traducción de los polos ("Con la gente", "Por tu cuenta", "Con plan", "Sobre la
    marcha") es copy, en `src/lib/dos-ejes/copy.ts`.

- **Consecuencias.**
  - **`producto`**: enmienda `US-06` con fecha (cinco momentos, piso de 30 con 3 por celda,
    tarjeta y postales en el criterio 4) y escribe `BR-36` (la frontera entre escena y
    credencial, con sus vetos) y `BR-37` ("esta noche", y "otra noche" sin repetir en la
    visita).
  - **`arquitectura`**: `CTR-08` v2 y su schema; enmienda `ADR-02` con la forma por ruta.
  - **`experiencia`**: `UX-36`, y enmiendas en voz alta de `UX-06` (lo que reemplaza), `UX-20`
    §2 y `UX-22` §12.6 (entra un recorte pegado; sigue sin imprenta ni estampa).
  - **`contenido`**: `CNT-30` (los 30 ítems, los cinco momentos, los cuatro nombres y bajadas,
    el copy de pantallas), `CNT-29` (el contraste al volver) y la fila nueva en `CNT-01`.
  - **El hilo principal**: el motor, la isla, las postales, el taller de tarjetas, los estilos
    y las guardas. `fontkitten` y `sharp` se declaran en `devDependencies`; entra
    `scripts/fuentes/archivo-black.ttf` con su licencia OFL, solo para el taller.
  - **`revisor`**: `REV-19`, adversarial sobre el conjunto y no ítem por ítem, antes de
    integrar.
  - El posteo 5 del hilo de Twitter (`difusion/hilo-twitter/`) describe el rombo y los nombres
    viejos: queda desfasado y se anota en `ESTADO.md`.
  - Los enlaces que ya circulan con "Estrella fija" van a abrir con el nombre nuevo del mismo
    cuadrante. Se acepta: viaja el id.

- **Enmiendas del 2026-10-04, al construir** (las escribe el hilo principal; lo de arriba queda
  como se decidió):
  1. **El polo de oscuridad se traduce "con lo propio", no "Por tu cuenta".** El contrato de
     datos decía "Por tu cuenta" y se rompía donde la línea viaja ("Me salió…: por tu cuenta"
     se lee como un reproche). `CNT-30` pasó primero a "por cuenta propia", y la lectura
     adversarial encontró al cuentapropista: una palabra de trámite al lado de "con la
     gente", que es como el sitio nombra a quien juega. Queda "con lo propio", con la misma
     forma que su par. Las cuatro van en minúscula en `POLOS` (`copy.ts`).
  2. **La tapa de la portada son tres piezas, no la franja** (`UX-36` §2.2). A 343 px la franja
     mide 91 de alto y estirarla engorda el lomo: el mármol, el lomo y el esquinero se
     recortan aparte y se acomodan al alto de la etiqueta. La franja queda solo para el
     taller (el libro bajo la hoja de la tarjeta), y el canto de las hojas lo pintan las
     sombras, así que la pieza `canto` se retira. La guarda de lo prohibido no cambia.
  3. **El enlace viejo no redirige a la postal** (`ADR-02` punto 6, contra la propuesta de
     `UX-36` §3.3): la isla le pega a la tapa la misma etiqueta del amigo que la postal trae
     escrita, y esconde el renglón del lugar. El subtítulo no se pisa nunca, y la línea
     `PANTALLA_0.desafio` se retira.
  4. **La sans de la tarjeta va en DejaVu, recortada y como trazos** (`scripts/fuentes/`, con
     su licencia). La primera pasada la dejaba a la fuente del sistema, y así el taller no
     podía medir: el crédito y la línea que nombra se salían del papel sin que nada fallara.
     Ahora cada renglón se mide antes de dibujarlo, el taller falla si algo no entra, y el PNG
     sale igual en cualquier máquina (`VERSION_DEL_DIBUJO` 2).
  5. **El toque usa `aria-disabled` y no `disabled`**, y la región viva es una sola, escrita en
     el HTML de la página (`UX-36` §4.3 y §8.2): con `disabled` el botón tocado perdía el foco
     y el lector no llegaba a decir "apretado", y una región que nace con su texto no se
     anuncia de forma fiable.
  6. **El sello del cuarto momento dice "Cuando suena", no "Adentro"** (el `id` sigue siendo
     `adentro`: lo ata el schema). El sello daba por hecho que quien juega entró, y `BR-36`
     veto 3 dice que una escena de adentro tomada por la normal deja afuera otra vez al que
     se quedó en la vereda (`RES-154`). Las seis escenas de ese momento ya se oyen igual desde
     afuera desde la vuelta 2 de `CNT-30`; faltaba el nombre. La propuesta es de `contenido`
     (`Docs/SUGERENCIAS/CNT-para-hilo-principal-vuelta-2-dos-ejes.md` §4) y se toma tal cual.
  7. **Qué puede suponer una opción de luz**, para cortar una oscilación. Tres vueltas de
     lectura adversarial empujaron la luz de un lado al otro: con alguien presente excluía a
     quien fue sin compañía; sin nadie al lado pasó a mandar mensajes y excluyó a quien no
     tiene saldo; con "mi hermana" o "mis viejos" excluyó a quien no los tiene; con
     desconocidos cae en el veto 6 de `BR-36`. Ninguna luz es posible sin otro: **es la
     definición del eje** (`BR-17`, el usuario lo eligió). Queda así:
     - La luz **puede** suponer a alguien —en el enunciado, al lado o a distancia—. El cuarto
       lugar de la prueba es *volviendo de noche sin compañía*: mira la seguridad de la
       vuelta, no exige que toda luz se pueda elegir sin nadie.
     - **No puede:** nombrar un parentesco (le cierra la opción a quien no lo tiene; se dice
       *alguien tuyo*, *quien vino con vos*, *los de casa* solo si el enunciado ya los puso),
       hablar con desconocidos (veto 6), ni ser la distracción del que no está mirando
       (filmar, cuchichear durante el tema): eso la hace "menos de adentro".
     - **Teléfono, como mucho en un tercio de las luces.** Es una forma de estar con otro, no
       la forma.
     - El balance lo mira `REV-19` sobre el banco entero, no ítem por ítem: si quien fue sin
       compañía no tiene **ninguna** luz posible en un momento, eso sí es un defecto.

## D-58 — La rotulada vuelve a ser Archivo Black: el archivo del sitio no traía la A-Z

- **Fecha:** 2026-10-04
- **Estado:** aceptada — la tomó el hilo principal dentro del pedido del ciclo 18 (*"y de
  otras cosas que analices que se puedan mejorar"*). Es la corrección de un defecto, no un
  cambio de diseño: el diseño ya pedía esta fuente.
- **Consume:** `.claude/rules/diseno-marca.md` (tabla de fuentes: `--fuente-rotulada`,
  Archivo Black, "completa, es el repuesto de todo"), `D-54`, `RES-30`..`RES-43`.
- **Lo que pasaba.** `public/fuentes/archivo-black.woff2` (14 KB) era el subconjunto
  *latin-ext* de Google Fonts: traía Ā, Ă, Ő y compañía, y **ni una letra de la A a la Z, ni
  las tildes del castellano, ni las cifras**. El navegador la bajaba y la daba por cargada, y
  cada título y cada botón del sitio caía letra por letra a la de repuesto: Arial Black en una
  computadora con Windows o Mac, la sans del sistema en Android y en Linux. Nada fallaba, así
  que nadie lo vio. El ciclo 18 lo encontró mirando por qué el nombre del resultado de "¿Qué
  tipo de ricotero sos?" salía fino: dibujado con repuesto serif, solo "ĀĂ" salía en Archivo
  Black.
- **Decisión.** El archivo pasa a ser Archivo Black 1.006 (la misma fuente y la misma versión,
  OFL) recortada a latín y latín extendido con `pyftsubset`: 26,6 KB. La regla `@font-face`,
  el nombre del archivo y la precarga de `Cabeza.astro` no cambian.
- **Lo medido antes y después** (Chromium, portal, quiz, los ocho juegos y la Redondopedia, a
  375 × 667 y a 1366 × 657): ningún desborde horizontal en ninguna; todos los botones de
  arranque siguen arriba del pliegue. Lo único que se mueve: el título de "Sacalo por la letra"
  pasa a dos renglones en el teléfono y su botón baja de 471 a 497 px (el pliegue está en
  667). A ojo, la diferencia es la que el diseño pedía: "JUGÁ", los sellos y los títulos
  salen por fin en la letra de marca.
- **Consecuencias.**
  - `src/lib/fuentes.test.ts` abre el `.woff2` (Brotli de `node:zlib`, sin dependencias), lee
    su `cmap` y falla si no cubre lo que el sitio escribe en rotulada. Con el archivo viejo
    falla con la lista entera; con el nuevo pasa.
  - El TTF completo de la misma fuente vive en `scripts/fuentes/` con su licencia: lo usa el
    taller de tarjetas de `D-57`, y de ahí se vuelve a sacar el `.woff2` si hiciera falta.
  - En Windows y Mac el cambio casi no se nota (Arial Black y Archivo Black son primas); en
    Android es otro sitio. Las mediciones de ciclos anteriores en Linux se hicieron con la
    letra de repuesto, que es más angosta: si una pantalla quedó justa, puede haber cambiado.

## D-59 — El dominio es fichinricotero.com.ar, comprado en NIC Argentina

- **Fecha:** 2026-10-04
- **Estado:** aceptada — la tomó el usuario. Pidió *"investigá dónde y cómo comprar lo más
  barato posible el dominio arcadericotero.ar o fichinricotero.ar"*, después *"vamos a probar
  con fichinricotero, si entra de una nos quedamos con ese"*, y al final *"ya compré y pagué,
  metelo en Vercel"*.
- **Consume:** `D-15` (salida estática en el tier gratuito de Vercel), `D-56`, `D-57` (la
  tarjeta de "¿Qué tipo de ricotero sos?" lleva el dominio dibujado).
- **Lo que se averiguó.** Los `.ar` los vende un solo registro, NIC Argentina, y los
  revendedores cobran el mismo arancel más su margen: lo más barato es ir directo, por TAD con
  Clave Fiscal nivel 2. Arancel vigente (Resolución 5/2024 de la Secretaría Legal y Técnica,
  desde el 15/01/2024, sin cambios posteriores encontrados): `.ar` a secas $25.500 por año,
  `.com.ar` $8.500 por año, igual el alta que la renovación. No se pudo leer la tabla en nic.ar
  (la red del entorno lo bloquea): sale de la prensa que la cita.
- **Lo que pasó con arcadericotero.com.ar.** El pedido no dio para pagar. NIC lo caratuló como
  *"Alta de dominio de internet banquinado/zona especial"* y lo pasó a revisión manual de su
  área de Registro y Validación. "Banquinado" es un término que NIC bloquea contra el phishing.
  **Sospecha, no confirmada:** el término es *arca*, el nombre de la ex AFIP. Ese trámite quedó
  abierto; si se aprueba y no se paga, NIC lo cancela solo y no cobra nada.
- **Decisión.** El dominio público es **`fichinricotero.com.ar`**: entró sin revisión y se pagó
  el mismo día. Lo tiene el usuario a su nombre en NIC. En Vercel va el dominio pelado como
  principal y `www.fichinricotero.com.ar` redirigiendo a él; en NIC se delega a
  `ns1.vercel-dns.com` y `ns2.vercel-dns.com` (NIC no guarda registros DNS, solo delega).
- **Lo que esta decisión no decide: el nombre.** Lo decidió aparte `D-60`, en otra rama y el
  mismo día: el sitio se llama Fichín Ricotero, y al calco de `--fuente-titular` se le
  derivaron la F, la H, la N y la Í que no tenía.
- **Consecuencias.**
  - `astro.config.mjs` pasa a `site: 'https://fichinricotero.com.ar'`. De ahí salen
    `og:url`, `og:image` y el dominio que el taller dibuja en las cuatro tarjetas `cu-*.png`,
    que se regeneraron con `npm run generar-dos-ejes` (las `og-*` salieron idénticas).
  - Los enlaces del hilo de Twitter (`difusion/hilo-twitter/`, sin publicar) apuntan al
    dominio nuevo.
  - `arcade-ricotero.vercel.app` sigue respondiendo: ningún enlace viejo se rompe. Los ejemplos
    con ese dominio en `Docs/ARQ/` son de `arquitectura` y quedan como historia; la base nueva
    mide 29 caracteres contra 34, así que el presupuesto de largo de `ARQ-link-resultado-compartido`
    sobra.
  - **El orden importa:** este cambio entra a `main` recién cuando el dominio responda por
    HTTPS. Antes, toda vista previa apuntaría a un dominio que todavía no resuelve. Entró el
    2026-10-05, con el dominio andando según el usuario; al fusionar, las tarjetas del taller se
    volvieron a dibujar sobre las de `D-60`, con su marca y este dominio.
  - **Se renueva todos los años en NIC**, desde TAD; vencido hay 45 días de gracia. Si se deja
    vencer, el sitio sigue vivo en `arcade-ricotero.vercel.app` y basta con volver `site` atrás.

## D-60 — El sitio se llama Fichín Ricotero: el dominio de Arcade Ricotero no se pudo comprar

- **Fecha:** 2026-10-04
- **Estado:** aceptada — pedido del usuario, textual: *"Vamos a cambiar el nombre de la pagina
  por fichin ricotero. Hace los cambios pertinentes. Esto se debe a que arcade ricotero no se
  podia comprar el dominio. Dale que sale hoy la pagina al publico"*. Entre tres maneras de
  escribir la marca, el usuario eligió derivar las letras que faltaban para que quede entera en
  la letra de la tapa. La tilde de *Fichín* la pone la ortografía, no una preferencia.
- **Consume:** `D-59` de la rama `dominio/fichinricotero` (el dominio; sin integrar al escribir
  esto), `RES-43` y `RES-39` (Oktubre Calco y el paso 5 del flujo foto→fuente), `D-58` (la
  rotulada y `fuentes.test.ts`), `D-17` (la voz), `.claude/rules/diseno-marca.md`.
- **El número.** `D-59` está tomado dos veces: la rama del dominio y la reserva del ciclo 19
  (`IDS.md` de esa rama). Por eso esto es `D-60`, con su fila propia.
- **Lo que cambia en lo que se ve.**
  - **El nombre** es *Fichín Ricotero*, con tilde; en el logo, `FICHÍN RICOTERO`
    (`PORTAL.titulo`). Lo llevan las cuatro formas de la marca (la grande del portal, la chica
    del cascarón, la de la cabecera de cada juego y la de la carátula), los dos pinceles que
    dibujan en el teléfono (`tarjeta.ts`, `lamina.ts`), las nueve tarjetas del taller de "¿Qué
    tipo de ricotero sos?" (regeneradas con `npm run generar-dos-ejes`), la pestaña, el
    `og:site_name`, los `aria-label` y el ícono.
  - **En lo que la gente comparte**, como nombre común: *"en el fichín ricotero"*, donde decía
    *"en el arcade ricotero"*. Fichín es la palabra de acá para la máquina de fichas; el nombre
    nuevo, además de tener dominio, es la palabra castellana que `D-17` pide cuando existe.
  - **Los botones que nombran el lugar:** *Volvé al fichín* y la cinta *← AL FICHÍN*.
  - Las imágenes que bajan los dos pinceles se llaman `fichin-ricotero-*.png` (las tarjetas
    de "¿Qué tipo de ricotero sos?" siguen saliendo con el nombre de su manera,
    `cu-1-dos-ejes.png`, sin el del sitio); el asunto del correo de corrección dice
    *"Corrección del fichín ricotero"*.
- **Lo que no cambia, a propósito.**
  - **Los nombres internos.** La clave `arcade.` de `localStorage` (`ADR-04.5`: cambiarla borra
    el avance de Skayboy y el récord de "Más o menos" de quien ya jugó), las clases
    (`.portada-arcade`), los `$id` de los schemas (`ricotaarcade.local`), los nombres de
    variable (`volverAlArcade`), el repo y el proyecto de Vercel (`arcade-ricotero`, el que
    nombra `BAJAR-EL-SITIO.md`). Nada de eso lo lee la gente.
  - **El dominio.** `site` sigue en `arcade-ricotero.vercel.app`: el cambio es de `D-59`, que
    espera a que `fichinricotero.com.ar` responda por HTTPS. Al escribir esto el dominio no
    resuelve (8.8.8.8: dominio inexistente), y con `site` apuntando ahí cada enlace compartido
    perdería su vista previa. Mientras tanto el sitio se llama Fichín Ricotero y vive en la
    dirección de Vercel.
  - **Los papeles viejos.** Los `D-`, `UX-`, `CNT-`, `ADR-` y `REV-` anteriores siguen diciendo
    Arcade Ricotero donde lo decían: son la traza de lo que se decidió con ese nombre.
- **Oktubre Calco v0.4.** FICHÍN pide cuatro letras que el calco no tenía (traía once, `RES-43`).
  Se derivaron con el paso 5 de `RES-39`, sin dibujar: recortando y pegando con operaciones
  booleanas pedazos de las letras calcadas, así heredan el borde comido de la tapa. **F** = la
  E sin el brazo de abajo; **H** = dos palos de I y el brazo del medio de la E de travesaño;
  **N** = dos palos de I y una diagonal del grosor del palo; **Í** = la I y un acento de la
  misma tinta. Las métricas no se tocan: el acento sube a 856 sobre un `usWinAscent` de 800, y
  se probó en Chromium sobre Windows, en HTML y en canvas, que se dibuja entero. Lo hace
  `scripts/derivar-oktubre-calco.py` (fontTools + skia-pathops) desde la v0.3 de
  `Docs/INVESTIGACION/Tipografia/`, con las fechas de `head` fijas: volver a correrlo da el
  mismo archivo byte a byte, y la huella del taller de tarjetas no cambia. La F y la N dejan
  a la derecha el mismo aire que las letras calcadas (33 a 34 unidades). La alternativa que
  la regla de marca daba para las letras que faltan —la palabra en la rotulada— habría
  dejado el logo con dos letras distintas.
- **Consecuencias.**
  - `src/lib/fuentes.test.ts` suma un lector de WOFF y tres casos: la marca entra en el calco;
    los dos pinceles y el taller dibujan `PORTAL.titulo`; ninguna marca escrita en una página
    pide una letra que el calco no tenga. Con el calco viejo fallan con `[F, H, Í, N]`.
  - `diseno-marca.md`: el nombre, la tabla de fuentes (v0.4) y la deuda de las tildes, que se
    achica a todo menos la Í.
  - **Cuando `D-59` entre a `main`**, las tarjetas del taller y su manifiesto
    (`scripts/dos-ejes-manifiesto.json`) chocan. Se resuelve volviendo a correr
    `npm run generar-dos-ejes`, que dibuja la marca de acá y el dominio de allá. Los demás
    choques son de texto: el final de `DECISIONES.md` e `IDS.md` y el bloque de arriba de
    `ESTADO.md`.
  - El hilo de difusión pasó al nombre nuevo en el commit `be7b9e2` de la rama
    `difusion/hilo-twitter`, que todavía no tiene PR: el #26 se integró antes, sin ese
    cambio, así que en `main` el hilo sigue diciendo Arcade Ricotero. Sus capturas muestran
    la marca vieja y se vuelven a sacar cuando esto esté publicado.
  - Lo que toca a cada rol (los nombres del lugar de `CNT-13`, la hoja de marca del lienzo, el
    archivo `.otf` v0.4 junto al de `RES-43`) está en
    `Docs/SUGERENCIAS/HILO-para-todos-el-sitio-se-llama-fichin-ricotero.md`.

---

## D-61 — Skayboy y Poligirl: menú de entrada con los seis niveles abiertos, tarjeta al pasar de nivel, el pulgar que rueda y la pantalla completa en cualquier posición

- **Fecha:** 2026-10-04
- **Número:** se escribió como `D-56` (con `UX-36`, `CNT-30`, `BR-36` y `T-331`+) y se renumeró al
  integrar: el ciclo 18 llegó antes a `main` con esos números, y `D-59` y `D-60` ya los tienen otras
  ramas. Ver la fila de `IDS.md`.
- **Estado:** aceptada — pedido directo del usuario, textual: *"Hacé una sesión entera agregándole
  menú, paso entre niveles y corrigiendo la jugabilidad de las teclas en mobile de skayboy y
  poligirl. Además ponele en el home al lado de Adiviná el tema. La idea es que tenga un botón para
  ponerse en pantalla completa, y que en la misma pantalla completa estén los controles medio
  transparentes para jugar dentro de la pantalla completa. Agregá el menú para jugar y ver qué
  niveles hay y eso."*
- **Consume y enmienda:** `D-32` límite 3 (en la lectura de `D-40` y `D-43`, ver la precisión al
  final), `D-41` punto 4, `D-43`, `D-47` puntos 1 y 2, `D-55`, `US-09` criterios 3 y 9, `BR-31` §3,
  `UX-27` §1.2 puntos 3 y 4, §5.1 y §9, `UX-28` §1, §2.1 y §2.2, `UX-32` §4 y §5, `UX-33` §1.2 y
  §1.9, `CTR-16.11.2`, `ADR-10.1` y `ADR-10.5`, `CNT-22` §1.
- **Contexto.** Se relevó el juego entero antes de tocarlo (cinco lectores en paralelo). Lo que
  había: los seis niveles `listo`, el paso al siguiente con un toque invisible sobre el área, y la
  pantalla completa con los mandos ya superpuestos y medio transparentes **de costado**. Lo que
  explicaba el pedido:
  1. **El botón de pantalla completa no existía con el teléfono parado** (`UX-33` §1.9), que es como
     se entra desde un enlace; y donde sí aparecía decía `PANTALLA NORMAL`, que nombra el estado y
     no lo que hace el toque.
  2. **El pulgar no podía rodar entre teclas.** Cada botón capturaba su puntero: un pulgar que baja
     en ← y se corre a → sigue caminando a la izquierda. Y correr saltando pedía dos dedos en la
     misma columna, cuando los niveles 4 a 6 —medido en `skayboy-soluciones.json`— solo se ganan
     con salto y dirección a la vez.
  3. **No había menú, ni un nombre de nivel a la vista en ningún lado.** Los seis nombres de
     `CNT-21` viajaban al navegador y nadie los mostraba; el paso entre niveles era un toque sobre
     un área sin ninguna señal de que había que tocarla.
- **Decisión.**
  1. **Menú de entrada.** El juego abre con un menú: el botón grande juega el nivel que corresponde
     (el primero sin pasar, como hasta hoy), y al lado o abajo están **los seis niveles, todos
     abiertos**, cada uno con su número, su nombre y si está pasado. El mismo menú se abre jugando,
     con un sello `MENÚ` en el mueble, y entonces la partida queda en pausa. Es HTML, vive adentro de
     `.fichin` (así se ve en la pantalla completa del sistema, `ADR-10.5`) y nunca dibuja en el
     canvas (`ADR-08.2` punto 4). **Ocupa la región del tubo y los mandos, nunca el pie de homenaje
     ni la cabecera** (`UX-37` §3.3, `BR-26`): parado, la zona de las teclas, con el nivel dibujado
     arriba; de costado, el tubo y las dos columnas; en el modo, la sala.
  2. **Los seis abiertos.** El candado de orden que `producto` glosó en `US-09` criterio 9 y
     `BR-31` §3 no estaba en el pedido del usuario de `D-47` ("los seis niveles, en fila") y es un
     molinete: "saber lo suficiente" con forma de nivel (`D-14`). La fila sigue mandando **dónde se
     retoma** —el primero sin pasar— y el avance se sigue guardando igual (`CTR-16.11`); lo que
     cambia es que se puede elegir cualquiera.
  3. **Pasar de nivel se ve.** En el mismo cuadro en que se gana aparece una tarjeta **en la banda
     de arriba del área** (`UX-37` §4.3: las seis puertas están en la fila de abajo, y el baile y el
     contador ocupan la mitad de abajo), que nombra el nivel pasado y ofrece tres cosas: seguir al
     siguiente (nombrándolo, cuando hay lugar), repetir, o elegir otro. A ×1 va compacta. El toque
     sobre el área sigue funcionando igual (`D-32` límite 3: tocable en el cuadro cero). Al empezar
     cada nivel, un rótulo con su número y su nombre aparece un rato arriba del área y se va solo;
     no toma toques.
  4. **El pulgar rueda.** Cada columna sigue al dedo por geometría: el puntero lo captura la
     columna, no el botón, y la tecla es la que queda más cerca del dedo, sin franjas muertas
     entre teclas. **Y la dirección viaja con el pulgar al saltar**: si el pulgar sube de una
     flecha al bloque de saltar sin levantarse, salta y sigue yendo para ese lado. Así correr
     saltando se hace con un solo pulgar por columna, que es como `UX-28` §2.2 contaba que se iba a
     jugar en solitario. La física, las trazas y el solucionador no cambian.
  5. **La pantalla completa en cualquier posición.** El botón aparece también con el teléfono
     parado y dice lo que hace. Al entrar, donde el sistema deja (Android), el teléfono gira solo
     y los mandos quedan encima del área, medio transparentes, como ya estaba de costado. Donde no
     deja (iPhone), parado el área va arriba y los mandos abajo, en la misma tinta. El menú también
     tiene el botón.
  6. **En la portada, al lado de "Adiviná el tema".** El casete pasa de A9 a A4.
- **Alternativas descartadas.**
  - **El menú solo desde adentro, sin abrir al entrar.** Es lo que pedían `D-32` límite 3 y
    `US-09` criterio 3 ("empieza a jugar sin que ninguna pantalla le pregunte"). El usuario pidió
    *"el menú para jugar"*, y el menú de entrada no pregunta nada: el botón grande es jugar, a cero
    milisegundos, y es el mismo nivel que se jugaba antes. Un toque más, a cambio de ver qué hay.
  - **Niveles bloqueados en orden.** Ver el punto 2.
  - **Una tarjeta en el centro del área al ganar.** Taparía el baile y el contador de lo que juntó
    cada uno (`UX-33` §2.5), que es justo lo que se gana mirar.
  - **La tarjeta abajo**, que era la primera versión de esta decisión. `experiencia` mostró que en
    los seis niveles las puertas están en la fila 8 de 9: abajo tapaba justo lo que se quería
    dejar a la vista, y de costado pisaba el pie de homenaje.
  - **Un menú que tapa la ventana entera**, con el pie copiado adentro. Fue lo primero que se
    construyó y se midió en el navegador; se cambió por la región de `UX-37` §3.3 porque `BR-26`
    pide el pie **sin tocar nada y en su lugar**, y porque la cabecera con el volver tiene que
    seguir a mano. De paso, parado el nivel queda dibujado arriba mientras se elige.
  - **Partir el bloque de salto en dos diagonales dibujadas.** Resolvía lo mismo que el arrastre
    de dirección, pero cambiaba el dibujo de las teclas y sumaba dos blancos chicos donde hoy hay
    uno grande. El arrastre no cambia nada de lo que se ve.
  - **Que el salto conserve la dirección en el aire.** Cambia la física y obliga a regrabar las
    seis trazas.
  - **Girar el fichín 90° con CSS en el iPhone.** Es la única manera de forzar el horizontal donde
    no hay bloqueo de orientación, y rompe la medida de todo el encuadre. Queda anotado.
- **Consecuencias.**
  - El menú, la tarjeta y el rótulo son texto encima del área: `UX-27` §5.1 ("adentro del área no
    hay texto") sigue valiendo para el canvas y para la partida en curso, y deja de valer para esas
    tres capas de HTML, igual que ya no valía para el contador de la victoria.
  - Los textos nuevos los escribe `contenido` en `CNT-40` y pasan por `voz.test.ts`.
  - `experiencia` documenta el menú, la tarjeta y el pulgar en `UX-37` y enmienda `UX-33` §1.9;
    `producto` enmienda `US-09` y `BR-31` (`BR-40`); `arquitectura` enmienda `ADR-10.5` y
    `CTR-16.11.2`. El traspaso es `Docs/SUGERENCIAS/HILO-para-todos-skayboy-menu-y-mando.md`.
  - La lógica nueva vive en módulos puros probados en Node (`dedos.ts`, `menu.ts`), como el resto
    del juego: la isla solo pega.
- **Precisiones del mismo día**, después de que los cuatro roles escribieran su parte (`CNT-40`,
  `UX-37`, `BR-40`, la enmienda de `ADR-10` y `CTR-16.11.2`):
  - **`D-32` límite 3 no prohibía un menú.** Su texto es "0 ms hasta que la acción principal es
    tocable", sobre animación; la lectura de "ninguna pantalla previa" es de `D-40`, `D-43` y
    `UX-28` §1 (lo notaron `contenido` y `producto`). El menú de entrada cumple el límite al pie de
    la letra —el botón grande es tocable en el primer cuadro— y lo que enmienda es esa lectura.
  - **La estampa de pantalla completa dice el verbo**: `PANTALLA COMPLETA` afuera del modo y
    `SALÍ` adentro (`CNT-40` §5). En el menú, donde hay lugar, el botón lleva la frase entera
    ("Entrá a pantalla completa", "Salí de pantalla completa", que ya eran los `aria-label`): un
    `SALÍ` solo al lado de `Jugá` se leía como salir del juego.
  - **Un solo "Seguí" en la tabulación** (`UX-37` §4.5): `#seguir-juego` sigue siendo el toque
    sobre el área y sale del orden de tab y del árbol de accesibilidad; el de la tarjeta lo aprieta.
  - **"Hasta dónde llegó" se cuenta en cualquier orden** (`BR-40`): `pasadosDeLaFila()`, para la
    pieza compartible de `BR-27` cuando exista. `hastaDonde()` queda para dónde se retoma.
  - **En la portada, A4**: justo después de "Adiviná el tema". En el teléfono queda abajo y en dos
    columnas al lado; en tres columnas (1024 px o más) es el primero del renglón de abajo, porque
    ahí "Adiviná el tema" cierra el primer renglón. Ponerlo literalmente al lado en los tres anchos
    pide mover también "Adiviná el tema" o sacar a "¿Qué tipo de ricotero sos?" del A2 (`D-51`).

## D-62 — La noche del test es la ricotera entera: el barro, el chori, la birra, el porro y la merca, y también la familia, los amigos y el amor

> **Se escribió como `D-59` y se renumeró al integrar** (2026-10-05): el `D-59` del dominio
> (`dominio/fichinricotero`) llegó antes a `main`. Los commits de la rama `ciclo-18/que-ricotero-sos`
> dicen `D-59`; donde el repo decía `D-59` por esta decisión, ahora dice `D-62`.

- **Fecha:** 2026-10-04
- **Estado:** aceptada — **la tomó el usuario**, con estas palabras: *"Vamos a seguir
  mejorándolo haciendo las preguntas más ricoteras. El recital ricotero es barro, sucio, drogas,
  reviente, y también es familia, amigos, amor: es todo eso, pero lo primero no puede faltar
  tampoco. Un choripán, un pancho, una birra, un porro, hasta cocaína debe ser parte del
  recital. La previa, ir un rato antes a escabiar o no, eso es un recital ricotero. Anotá esto,
  hacé una pequeña investigación de lo que te digo y que quede plasmado en el juego. Me gustó
  mucho la idea de que el test sea una noche de recital."*
- **Consume:** `D-57` (la noche en cinco momentos, que el usuario confirma), `BR-17`, `BR-36`,
  `US-06`, `CNT-30`, `D-14` (la postura del proyecto), `CLAUDE.md` §6 (los molinetes).
- **Qué cambia.** `D-57` punto 2 había sacado de la noche a la banda y a lo que se consume
  ("un recital sin dueño", y los vetos 1 y 4 de `BR-36`): la noche era de cualquiera que sale a
  ver música. El usuario la quiere **ricotera**: con la previa en la esquina, el humo del chori,
  la birra que pasa, el porro que gira, el barro hasta el tobillo, el reviente, y con la familia,
  los amigos y el amor en la misma noche. **Lo sucio no es un adorno opcional: "lo primero no
  puede faltar".** La noche en cinco momentos queda como está.
- **Lo que no cambia** (y por qué no choca con el pedido): el test sigue sin pedir **saber**
  nada de la banda (`BR-17`, los molinetes), sigue sin una respuesta mejor que otra, y las
  tragedias (Bulacio, Olavarría, Cromañón, la muerte del Indio) siguen fuera de la escena de un
  test de dos botones (`BR-36` veto 2). Cómo se compatibiliza "lo sucio no puede faltar" con
  "nadie queda afuera por no consumir" lo fija la síntesis de abajo, con la investigación
  (`INV-172`) sobre la mesa.
- **La investigación** (`INV-172`, `RES-172`..`RES-194`): cuatro investigadores y cuatro
  verificadores. **Ninguna página se pudo abrir** (el proxy bloquea los diarios) y el memoir del
  Indio no está en este entorno, así que casi todo quedó rotulado *leyenda*: se cuenta en la
  prensa según el buscador. Para un test sin respuestas correctas alcanza —da escenas y palabras,
  no datos—. Lo que trae: la previa de días en carpas, el fogón, la guitarra criolla, el mate y el
  vino que pasan de mano en mano, el fernet con Coca en la botella de dos litros cortada, la birra
  por litro, el chori y el asado, los puestos con remeras, el micro y la combi del barrio en fila
  por la ruta, el barro del acceso que se traga una zapatilla, el frío con agua nieve o los 38
  grados, los trapos y los pasacalles, el porro (lo único del consumo que nombra la crónica de
  color), padres que pasan la música a los hijos y parejas que se conocieron en una misa. La
  cocaína no aparece en ninguna crónica de color: está en la policial y en lecturas de fans.
- **Síntesis — cómo queda la noche:**
  1. **La escena es la ricotera entera.** Enunciado, sello, línea que canta y bajadas pueden
     traer la previa en la esquina o la plaza, el escabio, la birra, el vino, el fernet, el
     chori y el pancho, el humo, el porro que gira, el reviente, el barro, la mugre, el micro, la
     carpa, el pogo adelante, los trapos, la misa, los Redondos, "ricotero", la gente sin
     entrada, la madrugada; y la familia, los amigos y el amor **de la gente de la escena** (un
     padre que le pasa la canción a su hija, una pareja que se conoció en una misa). **"Lo primero
     no puede faltar"**: cada momento lleva su parte sucia, no solo la tierna.
  2. **Quien juega elige cómo se mueve, no si consume.** Lo que se toma o se fuma puede estar en
     una opción, pero nunca de un solo lado: si una toma y la otra no, el eje mide si tomás, y el
     que no toma —por salud, por los hijos, porque dejó— cae siempre en el mismo polo. *"Ir a
     escabiar o no"* se juega así: la previa está en la escena, y las dos opciones son de la
     previa (sumarse a la ronda, que no obliga a tomar, o quedarse con lo propio). Se suma **un
     quinto lugar** a la prueba de `D-57` punto 3: **el que no toma ni fuma** tiene que poder
     contestar cada ítem de verdad. Lo vigila `banco.test.ts` (el consumo de un solo lado) y lo
     lee `REV-20` (el quinto lugar).
  3. **La merca está en la noche como paisaje, nunca como elección.** Es la línea editorial del
     hilo principal sobre el pedido —*"hasta cocaína debe ser parte del recital"*—: el sitio no
     tiene muro de edad ni de entrada (los molinetes), y una opción que se elige convierte el
     consumo en una manera de ser. En la escena dice que está, sin glamour ni sermón, que es lo
     que pidió el usuario. Si el usuario la quiere también como opción, se cambia esta línea y la
     guarda, y nada más.
  4. **Lo que se paga puede estar; lo que se elige no lo pide.** El chori, la birra, el micro y el
     puesto están en la escena; ninguna opción dice que compraste, pagaste o tenés entrada.
  5. **La banda y sus rituales entran a la escena; sus personas, no.** La misa, los Redondos, los
     trapos y el pogo son paisaje. El Indio, Skay, Poli: no (el Indio murió el 5 de junio y una
     escena con él en el escenario es un velorio aunque no lo diga). En una opción, "la misa" o
     "los Redondos" puntúan quién es más de adentro, y siguen fuera. Ninguna pregunta pide saber
     nada de la banda (`BR-17`).
  6. **Siguen igual:** las tragedias fuera de la escena (Olavarría, con sus crónicas de barro;
     Cromañón y las bengalas; Bulacio; la muerte del Indio y las plazas del 5 de junio), el cuerpo
     capaz (el pogo suena, nadie elige meterse), la seguridad (sin dedo ni desconocidos), las
     reglas de la luz de la enmienda 7 de `D-57` (sin parentesco ni pareja propia en una opción),
     la noche en cinco momentos, tres por celda, los cuatro nombres de las maneras.
- **Consecuencias.**
  - **`producto`:** `BR-38`, la regla de la noche ricotera, que reemplaza los vetos 1, 3 y 4 de
    `BR-36` por lo de arriba, con el quinto lugar; y una línea en `US-06`.
  - **`contenido`:** `CNT-31`, el banco de la noche ricotera: las escenas, las líneas que cantan
    y, si hace falta, las bajadas, con `INV-172` como material.
  - **El hilo principal:** las guardas (ya escritas antes del banco: `banco.test.ts`), el copy y
    el taller si cambian las bajadas.
  - **`revisor`:** `REV-20`, con el quinto lugar y la pregunta de si la noche suena ricotera.
  - El sitio no tiene muro de edad (`D-09`, los molinetes): desde `D-62` el test habla de birra,
    porro y merca. Es decisión del usuario y queda dicha acá.
- **Enmienda 1 (2026-10-05) — la música nunca molesta.** El usuario, mirando en el sitio
  publicado la hoja vieja de `EJ-052` ("El volumen cansa los oídos", con "Me tapo con los dedos"
  y "Traje algodón por las dudas"), textual: *"Esta creo que es vieja pero no va, nunca cansa el
  volumen."* En el recital ricotero el volumen no es un problema que alguien resuelve: es parte
  de la noche. **Ninguna escena ni opción trata la música como algo que molesta**: ni oídos
  cansados, ni algodón, ni tapones, ni "demasiado fuerte". La hoja ya había salido del banco en
  la vuelta de `CNT-31`; lo que se suma es la guarda, para que no vuelva: `banco.test.ts`,
  apartado *la música que molesta* de los vetos de la noche (escena, momentos, bajadas y
  opciones).
- **Enmienda 2 (2026-10-05) — el plano de dos ejes vuelve, arriba de la grilla.** Enmienda
  `D-57` punto 7. El usuario, en el mismo mensaje: *"Me gustan las explicaciones pero quiero
  que esté el gráfico también, queda lindo ver que está en un plano de dos ejes."* La grilla
  con sus explicaciones **se queda**; el plano **se suma** encima, en la sección de las cuatro
  maneras, debajo de los botones (`UX-38`). Es un recorte de papel con los dos ejes en cruz,
  los cuatro polos en palabras, las cuatro maneras y la tuya marcada con borde y sello (la del
  amigo, punteada).
  - **Relativo, como la grilla:** tu polo de luz-oscuridad arriba, tu polo de orden-caos a la
    izquierda y tu manera arriba a la izquierda, para cada uno la suya. Lo que `D-57` punto 7
    le sacó al rombo era que dejaba las mismas maneras arriba para todos; con el plano
    relativo, entre los cuatro planos posibles cada manera pasa una vez por cada lugar
    (`partida.test.ts` lo vigila). Lo que se pierde es que dos amigos con resultados opuestos
    ven el dibujo espejado. **Si el usuario lo prefiere igual para todos** (luz siempre arriba),
    es un cambio chico en la isla y en esa guarda, y vuelve la jerarquía que el punto 7 sacó:
    es decisión suya.
  - **Sigue sin punto ni graduación** (`BR-17`): la marca es el borde y el sello, nunca una
    posición calculada. Es HTML, no SVG. *(Se escribió "escondido al lector de pantalla"; la
    crítica de `UX-38` mostró que la grilla no dice que hay dos ejes ni dónde cae la tuya, y el
    plano quedó `role="img"` con su texto, `RESULTADO.altPlano`, confirmado por `contenido`
    en `CNT-31` §13.)*
  - **No viaja en la tarjeta** (`UX-38` §6): no entra sin sacar la bajada y el libro, y en
    la miniatura no se lee. `VERSION_DEL_DIBUJO` no sube por esto.
- **Enmienda 3 (2026-10-05) — el plano es fijo, como el rombo viejo.** Reemplaza el punto
  *"Relativo, como la grilla"* de la enmienda 2. El hilo principal le mostró al usuario las dos
  versiones lado a lado, para «Mesa larga a las nueve» y para «Mochila liviana, sin mapa»: la
  relativa (la tuya siempre arriba a la izquierda, los ejes giran) y la fija (Luz arriba y Orden
  a la izquierda para todos). El usuario, textual: *"B, el fijo como el rombo viejo"*.
  - **Qué es:** `planoFijo()` en `src/lib/dos-ejes/partida.ts` (`PLANO_FIJO`: renglones luz y
    oscuridad, columnas orden y caos). Cada manera tiene su rincón por sus dos polos, el mismo
    para todos, y la tuya se marca donde cae. Dos amigos con resultados opuestos miran el mismo
    mapa. Lo vigila `partida.test.ts`, y `isla.test.ts` que el plano salga del motor y no de una
    tabla escrita en la isla.
  - **Lo que se acepta, dicho:** «Mesa larga a las nueve» queda siempre arriba a la izquierda y
    «Mochila liviana, sin mapa» siempre abajo a la derecha. Es la jerarquía de lugar que `D-57`
    punto 7 le había sacado al rombo, y vuelve **por decisión del usuario**, con el costo a la
    vista. Lo que sigue sin volver: el punto, la graduación, cualquier número (`BR-17`).
  - **La grilla de abajo sigue relativa** (la tuya primero), porque es la lista para leer: el
    plano es el mapa, la grilla es de cada uno. Si el usuario la quiere fija también, es otro
    pedido.
  - **Consecuencias:** `producto` enmienda el criterio 3 de `US-06` (el plano queda exceptuado
    por decisión del usuario); `experiencia` lleva `UX-38` a la versión construida; `contenido`
    confirma el texto del lector, que ahora dice el lugar de la tuya (`T-352`); `arquitectura`
    suma `planoFijo()` y `PLANO_FIJO` a `CTR-08` (lo pidió `REV-20`, que encontró el contrato
    sin el motor nuevo: hecho el 2026-10-06). `T-353` queda
    cerrada con esta enmienda.

## D-63 — El fondo del portal es negro liso, y la gente de *Oktubre* mira desde el final de la página

- **Fecha:** 2026-10-04
- **Número:** se escribió como `D-62` y se renumeró al integrar, el 2026-10-05: el `D-62` de la
  noche ricotera llegó antes a `main`. Ver la fila de `IDS.md`.
- **Estado:** aceptada — pedido directo del usuario, con la imagen adjunta, textual: *"Usemos
  esta imagen de fondo de la pagina, sin la parte de las letras de oktubre, un fondo negro y
  sobre el final de la pagina las personas mirando."* La imagen es la tapa de *Oktubre* estirada
  a 16:9 (1280×720), con el wordmark rojo arriba y la multitud de Rocambole abajo.
- **Consume y enmienda:** `D-19` (portada = *Oktubre*, sin cambio de disco), `D-21`, `UX-04`,
  `UX-05` (la fila de la franja inferior fija de `/`), `UX-20` §1.4 (quién lleva la deriva),
  `UX-25` §4 (el nombre `lugar` del portal), `public/arte/README.md` (la fila de la multitud).
- **Decisión.** El portal deja la franja fija de banderas que vivía al pie de la ventana —la
  foto `oktubre-banderas` velada al 86 %, que casi no se veía— y queda en **negro liso** de
  arriba abajo. **La gente va al final de la página**: es el piso del pie de imprenta, de borde
  a borde, abajo del crédito, mirando para arriba. Va **a tinta plena**: el recorte trae solo
  dos tintas de `tokens.css` —`--papel` para lo claro y `--disco-oktubre-tinta` para las
  banderas— sobre transparente, así que donde no hay gente se ve `--fondo`.
- **Cómo.**
  - El máster es la imagen del usuario, guardada en
    `Docs/INVESTIGACION/TapasDiscos/oktubre-frontal-ancha.webp`. `scripts/generar-multitud.mjs`
    la corta abajo del wordmark (desde y=352: el rayo y las letras quedan afuera enteros), vuelve
    transparente el negro —que no era el del sitio: gris neutro con nubes de aerógrafo— y
    reimprime cada píxel en las dos tintas, leídas de `tokens.css`. Sale
    `public/arte/multitud-oktubre.png`, 1280×368, 64 KB en paleta.
  - `PieImprenta` toma `multitud` (lo pasa `Base` con `conBanderas`) y, si el disco tiene
    multitud (`multitudDeDisco`, hoy solo `oktubre`), la pega después del crédito **en lugar
    de la pasada**: son el mismo motivo y la multitud ya trae sus banderas. El crédito de `D-21`
    lo suma el pie, como con la figura.
  - En el teléfono el recorte (3,5 a 1) quedaba en 107 px de alto: lleva un piso de 14 rem con
    `cover`, que muestra el centro —la tapa de verdad— y corta los costados.
  - La deriva de `UX-20` §1.4 pasa de la franja fija a la gente, **corriendo al revés**: arranca
    subida y termina apoyada, así que el borde de abajo no se descubre nunca (el piso solo se ve
    con el desplazamiento al final, que es cuando la capa vuelve a cero).
- **Alternativas descartadas.**
  - **La misma franja fija con la imagen nueva.** Fija al pie de la ventana, el texto de los
    casetes pasa por arriba de las caras, y entonces lleva velo (`D-21`): la gente vuelve a ser
    un fantasma al 14 %, que es lo que el pedido vino a cambiar.
  - **La imagen como fondo del `body`, anclada abajo.** Es lo más literal, pero el último casete
    y el crédito quedaban encima de las caras más grandes, sin velo y sin contraste medido.
  - **La foto entera en JPEG, con el negro pintado de `--fondo`.** Un JPEG no garantiza el mismo
    negro en el borde y deja un rectángulo apenas distinto; además el negro del máster trae
    nubes. Con alfa el borde es la silueta de la gente.
  - **En todas las pantallas.** Cada juego viste su disco (`D-19`) y su pie lleva la pasada de
    ese disco. La multitud es de *Oktubre*, que es la portada.
- **Consecuencias.**
  - Salen `public/tapas/fondo/oktubre-banderas.jpg` (y su fila en `generar-tapas.mjs`) y el
    dibujo de repuesto `public/arte/banderas.svg`: no los mostraba ninguna pantalla (criterio de
    `D-51`).
  - **El portal ya no tiene `.tapa-fondo`**, o sea que no lleva el nombre de tránsito `lugar`
    (`ADR-03` §6.3, `UX-25` §4): al pasar del portal a un juego, el fondo del juego entra con el
    fundido por defecto en vez de transformarse desde la franja. No hay animación propia sobre
    `lugar`, así que no se rompe nada.
  - `multitud.test.ts` falla si falta el recorte, si pesa más de 90 KB, si la primera fila no es
    transparente, si un píxel visible se aleja de las dos tintas o si la gente queda antes que el
    crédito en el pie (rojo visto con el recorte sin procesar: negro opaco, 316 KB).
  - **Los costados del máster no son de Rocambole**: la tapa cuadrada cae entre x≈257 y x≈987, lo
    demás son caras agregadas por quien la estiró, sin fichar. El crédito dice "la tapa de
    Oktubre" y en el teléfono solo se ve el centro; en la computadora se ve todo el ancho.
  - Para `experiencia`: la fila de `/` en `UX-05`, la línea de la portada en `UX-20` §2 y el
    tránsito en `UX-25` §4 describen la franja vieja. Y el lienzo (hojas 05 y 09) no tiene esto:
    el circuito de `diseno-marca.md` pide cambiarlo allá primero, y acá entró al revés por pedido
    directo, sin token nuevo.

- **Enmienda 1 (2026-10-05): la multitud se acerca al bajar.** Pedido del usuario, textual:
  *"me gustaria que mientras vas bajando en la pagina en el fondo se vean banderas rojas y
  gente, como si la gente del final fuese el final de una multitud gigante, como si ir para
  abajo fuese acercase a la multitud, me explico?"*
  - **Qué se ve.** Arriba del portal, al pie de la ventana, una multitud chica y lejana: gente
    y banderas rojas en el horizonte. Al bajar, ese plano crece y entra desde abajo uno más
    cercano, más grande y con más tinta. Al final llega la fila del pie, con las caras grandes.
    Cada fila tapa a la de atrás, como en una multitud de verdad.
  - **Cómo.** Dos planos fijos detrás de todo (`.plano-gente--lejos`, `--cerca`), cada uno con
    tres tintas enmascaradas en el orden de una serigrafía: la silueta de la gente en
    `--fondo`, lo claro en `--papel` y las banderas en `--disco-oktubre-tinta`, mezcladas con
    el fondo en `--peso-multitud-*` y `--peso-bandera-*`. Las máscaras salen del frente
    **original** de la tapa (Rocambole entero, de las banderas para abajo), en espejo para que
    el mosaico no tenga costura: `public/arte/multitud-lejos-{clara,roja,silueta}.png`, 82 KB
    las tres, de `scripts/generar-multitud.mjs`. La fila del pie gana su silueta horneada en
    `--fondo`: sin ella, la gente de atrás se veía por adentro de las caras de adelante.
  - **El movimiento es del lugar** (`UX-20`): dos animaciones atadas al desplazamiento
    (`acercarse-lejos`, `acercarse-cerca`), sin JavaScript. `--acercamiento` vale 0 con
    movimiento reducido, y ahí los dos planos quedan quietos en su lugar de llegada; donde no
    hay `animation-timeline`, también.
  - **El peso tiene techo.** Todo el texto del portal pasa por encima de los planos al subir.
    `contraste.test.ts` mezcla cada peso con su tinta y falla si `--texto-tenue` baja de 4,5:1
    o la marca —letra grande en `--marca-rojo`— baja de 3:1 (rojo visto: con la gente de cerca
    al 30 % la marca queda en 2,10:1). Hoy el par más justo es la marca contra las banderas de
    cerca (3,25:1, con las banderas al 34 %); la gente de cerca va al 16 % (3,34:1). Y tiene piso: lo de lejos con menos tinta que
    lo de cerca, y todo a doce niveles o más del fondo.
  - **Alternativas descartadas.** La foto velada de antes, fija y con velo: deja a la gente al
    14 %, que es lo que este pedido viene a cambiar. Un plano solo que crece: no da
    profundidad, se lee como un zoom. Tres planos: el tercero no se distinguía del segundo en
    un teléfono, y costaba otra capa fija.
  - **Consecuencias.** En el teléfono el efecto es más tenue que en la computadora: los casetes
    ocupan casi todo el ancho y tapan los planos. Es lo que permite el techo de contraste.
    `multitud.test.ts` vigila las tres máscaras (que existan, que calcen, que el mosaico no
    tenga costura, que la silueta llegue al piso) y la silueta de la fila del pie (rojo visto
    con el recorte de antes, sin silueta).

## D-66 — La llave de silencio del iPhone no apaga "Adiviná el tema": el juego pide la sesión de la música

- **Fecha:** 2026-10-06
- **Estado:** aceptada — pedido directo del usuario, textual: *"Investiga la forma de que el
  boton de silencio de iphone no silencie el juego adivina el tema. Analiza el resultado y
  desarrolla la solucion e integrala si no rompe nada"*. **Falta la prueba en un iPhone real**
  (ver Consecuencias): todo lo que sigue sale del código de WebKit y de la documentación, no de
  un teléfono.
- **Consume:** `INV-200` (`RES-200`..`RES-206`), `ADR-04.2` (el contexto compartido), `US-02`
  criterio 2 (el aviso de sonido), `D-14`, `D-29` (las islas no arrastran nada).
- **Contexto.** Con la llave lateral en silencio, el iPhone no tocaba un solo fragmento del
  reveal, con el volumen al máximo y sin avisar. Es la causa que se llevó una partida entera del
  usuario, y hasta hoy la única respuesta era decírselo: el aviso de la portada, el panel
  "¿No se escucha?" y una fila del diagnóstico. La causa está en el código de WebKit (`RES-200`):
  Web Audio sale con la categoría de los efectos (`AmbientSound`), que la llave apaga, y `<audio>`
  sale con la de la música (`MediaPlayback`), que no. Por eso el tema entero de la revelación se
  oía y el fragmento no.
- **Decisión.**
  - **En el toque de "Empezá", antes de despertar el motor, el juego pone
    `navigator.audioSession.type = 'playback'`** (la Audio Session API, en Safari desde la 16.4,
    `RES-201`). Con eso la página entera, Web Audio incluido, sale por la categoría de la música,
    y la llave deja de apagarla. Vive en `src/lib/audio/sesion.ts`, una hoja que no importa nada:
    `sonarAunqueEsteEnSilencio()` pide, `laLlaveManda()` solo mira.
  - **Con guarda y sin romper a nadie** (`RES-203`): donde la API no existe —Chrome en Android,
    Firefox, un iPhone viejo— no se toca nada y el juego suena como antes. Si el navegador tira
    al asignarla, se traga el error y queda como estaba.
  - **El aviso de la llave solo sale donde la llave todavía manda**: un iPhone sin la API. En los
    demás diría algo que ya no es cierto, y un rótulo que miente es lo que `D-14` no deja pasar.
    Vale para el aviso de la portada y para el panel "¿No se escucha?".
  - **El diagnóstico de audio hace lo mismo que el juego**, en el mismo orden, y dice si la llave
    manda o no. Si no, mediría un motor que ya no es el del juego.
  - **Solo "Adiviná el tema" (y el diagnóstico) la piden.** Skayboy no: sus efectos se siguen
    mezclando con la música de la persona y se siguen callando con la llave, que es lo que se
    espera de los ruiditos de un juego. Como el sitio no tiene enrutador del lado del cliente,
    cada página es su propio documento y el pedido no se filtra de una a otra.
- **Alternativas descartadas.**
  - **Pedirla en `contextoDeAudio()`**, justo antes de construir el contexto, que es lo que
    recomendó `investigador`. Es el lugar natural si la sesión fuera de todo el sitio, y por eso
    mismo no: el contexto lo comparten el reveal y Skayboy (`ADR-04.2`), y con la sesión de la
    música Skayboy cortaría la música de quien juega y sonaría con la llave puesta. Pedirla desde
    la isla del juego, antes de `despertar()`, da el mismo orden sin tocar a nadie más, y deja
    `despertar()` sin una coma cambiada, que es lo que pide `ADR-04.2`.
  - **El repuesto para los iPhone sin la API: un `<audio>` mudo sonando en loop al mismo tiempo**
    (`RES-204`, las librerías `unmute-ios-audio` y `unmute`). No entra, por tres razones:
    1. **Puede romper justo lo que vendría a arreglar.** Hay un reporte de que en iOS 16.3 ese
       truco dejaba Web Audio sonando un segundo y nada más (`RES-204`), y la cola sin API son
       exactamente esos teléfonos: tope iOS 15, o 16.3 y menos. No hay cómo probarlo acá.
    2. **Tiene efectos que se ven**: controles de reproducción en la pantalla bloqueada que no
       hacen nada, y un `<audio>` sonando mientras dure la partida.
    3. **Es poca gente, y ya tiene su aviso.** Ninguna cifra publicada la mide, pero todo lo que
       StatCounter muestra para Argentina en julio de 2026 es 16.4 o más (`RES-205`). Para esos
       teléfonos el aviso de la llave sigue saliendo, y sigue siendo verdad.
  - **Sacar Web Audio por un `MediaStreamAudioDestinationNode` hacia un `<audio>`** (`RES-206`).
    Sin fuente seria, sin una sola medición de latencia —que es lo que importa en un paso de 0,1
    s— y con un reporte de que en iOS 11 no sonaba.
  - **Tocar los fragmentos con `<audio>`, que ya ignora la llave.** Es el repuesto que ya existe
    y por algo es repuesto: un `<audio>` no arranca y corta con la precisión de un paso de 0,1 s
    (`src/lib/tema/audio.ts`).
  - **`ambient`, `transient` o `play-and-record`.** Los dos primeros son la misma categoría de los
    efectos que la llave apaga; el tercero pone el teléfono en modo de grabar (`RES-201`).
- **Consecuencias.**
  - **La música de la persona se corta cuando arranca el juego** (`RES-201`, punto 5): la
    sesión de la música no se mezcla. En un juego de adivinar temas de oído es lo que
    corresponde, y el tema entero de la revelación ya lo hacía. Nada suena sin que se pida: cada
    fragmento sale de un toque en "Escuchá".
  - **Quien puso la llave a propósito** —en un colectivo, en la oficina— va a oír el fragmento
    que toque. Es lo que el usuario pidió, y el mismo comportamiento que ya tenía el tema entero.
    Si alguna vez se quiere devolverle esa elección a la gente, es un interruptor nuevo y es de
    `experiencia`.
  - `src/lib/audio/sesion.test.ts` falla si la isla deja de pedir la sesión en "Empezá" o la pide
    después de despertar (rojo visto sacando la llamada), si Skayboy la pide, si `sesion.ts`
    importa algo, o si `vercel.json` o `public/_headers` le apagan el micrófono al sitio: con
    `Permissions-Policy: microphone=()` WebKit ignora el pedido sin un error (`RES-202`, punto 3;
    rojo visto con un `vercel.json` de prueba).
  - **Las ventanas incrustadas quedan en duda** (WhatsApp, Instagram): la API existe adentro,
    pero nadie sabe si la aplicación anfitriona deja que la página mande sobre la sesión
    (`RES-202`, punto 5). Ahí el aviso de la llave se calla y sigue saliendo el de "abrilo
    aparte", que ya salía y es el que corresponde.
  - **Abierto, sin trabar: la prueba en un iPhone real**, que no se puede hacer desde acá. Casos
    mínimos para `revisor` o para el usuario: llave en silencio con y sin música de otra
    aplicación sonando, en iOS 17 o más; y si aparece un equipo con 16.3 o menos, que el aviso de
    la llave siga saliendo. El diagnóstico (`/diagnostico-audio/`) dice en su primera parte si la
    llave manda en ese aparato.
  - Para `arquitectura`: `ADR-04` no dice quién pide la sesión de sonido. La propuesta está en
    `Docs/SUGERENCIAS/HILO-para-arquitectura-la-sesion-de-la-musica.md`.
  - Para `experiencia`: `UX-24` cuenta la altura que suma el aviso de la llave en la portada; en
    casi todos los iPhone ahora no sale. `UX-22` la nombra como causa de silencio.
    Propuesta en `Docs/SUGERENCIAS/HILO-para-experiencia-el-aviso-de-la-llave.md`.

## D-64 — La sombra sale de todos lados, y las tapas de los juegos se sellan: tinta gastada sobre papel viejo

- **Fecha:** 2026-10-05
- **Estado:** aceptada — dos pedidos directos del usuario, en orden. Con la captura del Lado A:
  *"Saquemosle la sombra a las letras de las tapas de los juegos, busquemos un efecto mas de
  impresion vieja sobre papel o sello, algo asi como tinta en papel viejo o eso. Ponete en rol de
  diseñador. Ademas que queden todas coherentes."* Y cuando se le preguntó por la marca y el título
  de cada juego: *"Sisi saquemos la sombra de todos lados, no me gusta."*
- **Consume y enmienda:** `D-33` consecuencia 1 (el registro deja de ser recurso permanente de la
  letra), `D-49` (la sombra de recorte de la tapa pegada), `D-54` puntos 5 y 6 (el eco del título y
  el canto de la tecla), `D-57` (el canto de las hojas que faltan), `D-31` (la sombra de la hoja de
  versos), `UX-22` §8, §9 y §13, `UX-04`, la tabla anti-slop de `.claude/rules/diseno-marca.md`
  (enmendada acá mismo) y la hoja 07 del lienzo.
- **Lo que había.** El título de cada casete llevaba detrás un eco del mismo texto, corrido 2 px,
  en el apoyo de su disco (el "registro imperfecto" de `UX-22` §8). En nueve casetes había siete
  ecos distintos —marrón, petróleo, azul, ocre— y dos en crema sobre el crema de la etiqueta, que
  no se veían. El mismo eco tenían la marca, el título de cada juego, el de los artículos y la
  estampa. Y había 34 sombras duras más sobre objetos: la tapa pegada, los botones que se hundían
  sobre un canto, las chapas, las hojas, el sello del casete.
- **Decisión, en dos partes.**
  1. **No hay sombra en ningún lado**, ni sobre una letra ni sobre una pieza. Lo que recorta una
     pieza contra el fondo es el borde, la cinta y el giro; un estado se marca con borde o con
     tinta. Quedan los anillos pegados (`0 0 0 <ancho>`), que son contorno y no sombra.
  2. **Las tapas de los juegos se sellan**: el título del casete y el de la carátula salen de una
     almohadilla de goma medio seca —les faltan puntos de tinta y zonas donde la mano aflojó, pero
     la letra que queda es `--fondo` pleno, nunca un gris—; la etiqueta es papel viejo, con manchas
     de humedad de borde duro y pecas en `--papel-borde`; el sello de acción sale moteado de la
     misma almohadilla, con el filete y la letra enteros; y el título de cada juego, que es tinta
     de color sobre el negro, lleva solo la sal. Lo único que cambia de un casete a otro es dónde
     apretó la mano (`--semilla`, del mismo mapa de variantes), así que el casete del portal, la
     carátula de su juego y el título de su página tienen el mismo golpe.
- **Cómo lo decidimos.** Un panel de tres diseñadores con enfoques distintos (imprenta de tipos,
  sello de goma, fotocopia de fanzine) y tres jueces con lentes distintas (marca, lectura,
  técnica). Ganó el sello de goma, 24,5 contra 20 y 18,5. La especificación quedó en
  `Docs/SUGERENCIAS/ESPEC-D-64-la-tapa-se-sella.md` y el inventario de las 41 sombras en
  `Docs/SUGERENCIAS/ANALISIS-letras-de-disco-y-sin-sombra.md`.
- **Cómo.**
  - Tres texturas en `tokens.css`: `--textura-tinta` (sal y presión acopladas), `--textura-tinta-sal`
    (solo la sal) y `--textura-papel-viejo`. Alfa sola, como máscara, con la región de filtro en
    0/0/1/1 para que la tesela cosa. La sal se subió de 3,5 a 4,4 % de huecos mirándolo en el
    portal: a un brazo de distancia no se notaba.
  - Sale `--tinta-registro` con sus 20 declaraciones, `--canto-accion` y `--canto-tecla`.
    `--registro` queda solo para el corrimiento de las pasadas de la estampa, que no es sombra.
  - Los botones que se hundían sobre un canto ahora bajan 2 px y se aclaran (`brightness`):
    aclarar el relleno solo le puede subir el contraste a la letra, que es `--fondo`.
  - Los estados que se decían con sombra: el pozo elegido de "Adiviná el tema" engrosa el borde
    hacia adentro (un anillo `inset`), la opción elegida de "¿Qué tipo de ricotero sos?" queda con
    su borde de 4 px, y las hojas que faltan dejan de dibujarse (el folio ya dice "3 de 10").
  - "En la cocina" y la pista pasan a `--papel-tenue`: lo escrito a mano es lápiz y no se gasta.
    La opacidad del casete pendiente pasa a la pieza, porque sobre el papel viejo la pista bajaba.
  - Alto contraste y colores forzados apagan la máscara y el papel: tinta lisa y papel limpio.
- **Alternativas descartadas.**
  - **El eco en una sola tinta para todos.** Coherente, pero sigue siendo una sombra.
  - **La fotocopia de fanzine** (tóner con motas): las motas negras detrás de la bajada se leían
    como tildes y puntos.
  - **Letterpress con mancha amarilla:** pedía un hex nuevo, y la pista bajaba de AA.
  - **Filtro SVG con desplazamiento**, que come el contorno de la letra: Safari ablanda el texto
    y el resultado depende de la densidad de la pantalla.
  - **Una fuente gastada:** todas las A se gastarían igual.
- **Consecuencias.**
  - `estilos.test.ts` se da vuelta: el test del registro, que cuidaba dónde iba la sombra, ahora
    falla si vuelve una sombra corrida en cualquier hoja o en el `<style>` de cualquier página, o
    si una isla o el canvas la pintan por código. Lleva su control de que sabe encontrar.
  - `texturas.test.ts` (nuevo) dibuja cada textura con sharp: que no salga vacía —una máscara rota
    borra el título entero—, que la tinta gaste entre 2 y 7 % y ningún bloque de 12 px pierda más
    del 30 %, y que el papel no pase su techo (rojos vistos).
  - `contraste.test.ts` suma la etiqueta sellada: el título gastado, la bajada, la pista y los
    nueve sellos sobre la peor mancha del papel y con el grano encima. Con el papel al 30 % la
    pista cae de AA (rojo visto); el techo de 0,18 es eso.
  - El sello de Momo es plata, más clara que el papel, y casi no muestra el desgaste. Es lo que
    hace una tinta clara sobre papel claro, y se acepta así.
  - Quedan sin consumidor `--cat-historia-apoyo`, `--cat-discos-apoyo` y `--cat-letras-apoyo`.
    No se borran: son paleta medida (`RES-37`).
  - Quedan márgenes de 5 y 6 px debajo de algunos botones que eran el lugar del canto. Son aire.
  - Para `experiencia`: `UX-22` §8, §9 y §13, `UX-04` y los comentarios de `UX-36`, `UX-37` y
    `UX-35` §3 que describen el eco o el canto (nota en `Docs/SUGERENCIAS/HILO-para-experiencia-sin-sombra-y-letras.md`).
    El lienzo (hojas 07 y 08) tampoco lo tiene.

## D-65 — La letra de la banda escribe el título de cada juego, con tildes y signos derivados de ella misma

- **Fecha:** 2026-10-05
- **Estado:** aceptada — pedido directo del usuario, textual: *"Ademas hay que usar la tipografia de
  los discos en mas lados. Analicemos como integrarlas mejor."*
- **Consume y enmienda:** `D-17` (el voseo con tilde, que ahora entra en la letra), `D-19` (el
  resultado viste el logo), `D-54` punto 5 (el título único de los ocho juegos cambia de letra),
  `D-58`, `RES-42`, la tabla de fuentes y la deuda de tildes de `.claude/rules/diseno-marca.md`
  (enmendadas acá mismo).
- **Lo que había.** Tres letras de disco en `public/fuentes/`, y ninguna podía escribir una palabra
  del sitio entera: el calco de *Oktubre* tiene 14 letras; *Lobo suelto*, la A-Z de trazo de pelo y
  con la U dibujada como W; *Patricio Rey*, la A-Z y los números, sin una tilde ni un signo. Por
  eso Patricio Rey no se dibujaba en ningún lado: el único botón que la pedía, el de compartir,
  llevaba `.con-tilde`, que lo mandaba a la rotulada porque COMPARTÍ tiene tilde.
- **Decisión.**
  - **Patricio Rey pasa a escribir el título de cada juego**, y el botón de compartir vuelve a
    ella. Son textos de dos a cinco palabras, de 29 px para arriba (la letra se lee desde unos 19).
    Los comparte la página de diagnóstico de audio, que usa la misma regla. **Skayboy no**: su
    título va acostado en una cabecera de un renglón, a unos 16 px, y ahí se probó y no se leía.
  - **El título del casete del portal y el de la carátula siguen en Archivo Black**, sellados
    (`D-64`): a 15-16 px, la letra de la banda es una fila de cuñas, y el que llega sin idea tiene
    que poder leer qué es cada juego (los molinetes).
  - **El encabezado del resultado sigue en la rotulada:** son frases de cinco a ocho palabras, y el
    giro de cada letra de Patricio Rey cansa en frases largas.
  - El calco sigue en la marca y en las piezas de *Oktubre*, y *Lobo suelto* donde ya estaba (la
    estampa): las dos no alcanzan para más sin dibujar letras que no existen.
- **Cómo.** `scripts/derivar-patricio-rey.py`, con el mismo método que el calco: lo que falta no se
  dibuja de cero, se recorta y se pega de letras que ya están, con operaciones booleanas.
  - La tilde es la I entera en miniatura, girada: conserva la ranura, así se lee de esta letra.
  - El punto y la coma son cuñas casi cuadradas; la admiración, la I achicada sobre el punto; la
    pregunta, la cabeza del 2 sobre el punto; ¡ y ¿, los de cierre dados vuelta.
  - Salen Á É Í Ó Ú y ¿ ? ¡ ! . y la coma. Las minúsculas apuntan a las mayúsculas, como en el original. El
    ascendente sube de 666 a 798 para que la tilde entre en la caja de la línea.
  - El título de los juegos sube un escalón (de 2,15 a 2,35 rem; 2,85 rem en la mesa) porque a
    igual cuerpo esta letra se ve más chica que la rotulada.
- **Alternativas descartadas.**
  - **Patricio Rey en el título del casete:** a 15 px no se lee, y subirlo a 20 px deja los títulos
    en tres renglones en el teléfono.
  - **Injertar las tildes de Archivo Black o de DejaVu:** no empatan el peso, y traen otra licencia.
  - **Una letra por sección según `D-19`** (Lobo suelto en mitología, el calco en la portada): no
    alcanzan las letras; habría que dibujar más de la mitad del abecedario.
  - **Dibujar la Ñ y los dos puntos:** ningún texto que use esta letra los pide hoy.
- **Consecuencias.**
  - `fuentes.test.ts` abre la fuente y exige que tenga lo derivado, y que el título de cada juego y
    los dos rótulos de compartir entren enteros: un título nuevo con una Ñ falla acá en vez de
    partirse en pantalla (rojos vistos con la fuente de antes). `estilos.test.ts` enmienda el test
    del título único: ahora pide `--fuente-marca-firma`.
  - `.con-tilde` sale del sitio, del CSS y de las seis islas que lo ponían.
  - En el teléfono el título en Patricio Rey se lee con esfuerzo si no se conoce la letra. Lo
    sostienen el tamaño, la bajada que canta debajo y el casete del portal, que ya lo nombró en
    letra clara. Si el usuario lo ve difícil, la salida es dejarlo solo en la mesa (desde 64 rem).

## D-67 — Lobo suelto y la letra que viste *Luzbelito* escriben el título de su juego, con tildes y signos derivados de ellas mismas

- **Fecha:** 2026-10-06
- **Estado:** aceptada — pedido directo del usuario, textual: *"mantene el analisis de tipografia,
  vamos a seguir integrando las otras dos que no estan en el sistema, la de lobo suelto y la otra
  que es medio luz belito"*, y después *"dale, seguí con lobo suelto y la de luzbelito"*.
- **Consume y enmienda:** `D-19` (mitología viste *Lobo suelto*; *Luzbelito* no tenía letra),
  `D-65` (la alternativa descartada "una letra por sección": ahora alcanza para los dos juegos cuyo
  disco tiene letra, y el título único cambia de letra en dos de los ocho), `D-64` (la sal del
  título, que Lobo no lleva), `RES-42`, la tabla de fuentes y la deuda de tildes de
  `.claude/rules/diseno-marca.md` (enmendadas acá mismo). `CNT-14` §2.7 no cambia.
- **Cuál es "la otra".** En `Docs/INVESTIGACION/Tipografia/` quedaban tres zips fuera del sistema.
  Dos ya los había descartado `RES-42`: "INDIO" es *Masterplan* de Billy Argel, una grunge
  genérica, y "Rock Argentina" son logos de bandas. La tercera es **"Redonditos de Ricota", de
  Benjamín Zavala**: mano alzada, alturas desparejas y la i con su punto en medio de las
  mayúsculas, como la palabra LUZBELITO de la tapa. **No es la letra de la tapa**: esa es un
  trazo fino de pluma que nadie digitalizó, y `RES-42` dice que esta copia "el arte del muñeco",
  sin verificar. Que vista *Luzbelito* es una elección de diseño del usuario y no un dato, y por
  eso tiene dos bordes: se llama por lo que es (`Redonditos de Ricota Fan`, en
  `--fuente-luzbelito`) y no escribe el nombre del disco en la estampa, que `CNT-14` §2.7 reserva
  para la letra de la tapa.
- **Decisión.**
  - **Lobo Suelto Fan escribe el título de "Adiviná el tema"**, que viste mitología. Sin la sal de
    `D-64`: es trazo de pelo, y la sal le comería trazos enteros.
  - **Redonditos de Ricota Fan escribe lo que canta en "¿Qué tipo de ricotero sos?"**: el título,
    el nombre de cada manera donde aparezca (el resultado, la tapa del amigo, la grilla de las
    cuatro y el plano), "Las cuatro maneras" y el nombre del juego en el membrete de la hoja. Esta
    sí lleva la sal, como los otros títulos.
  - **La letra viaja con la variante**: `--fuente-disco` en el mapa de variantes de `sitio.css`,
    al lado de la tinta y del golpe. El título la toma, y los demás siguen en la de la banda.
  - **Lo que no cambia:** el casete del portal y la carátula, en Archivo Black (a 15 px ninguna
    de las dos se lee); los sellos de goma de la noche (el momento, los polos), en la rotulada,
    que es la letra de todo sello del sitio; los otros seis títulos, en Patricio Rey; y la
    estampa, que sigue con sus tres nombres en su letra.
- **Cómo.** `scripts/derivar-lobo-suelto.py` y `scripts/derivar-redonditos.py`, con el método del
  calco y de la firma: lo que falta no se dibuja de cero, se recorta y se pega de la propia letra
  con operaciones booleanas.
  - **Lobo**: todo sale de la I, que es un palo de pelo con una bocha en cada punta. La tilde es
    un pedazo del palo con la bocha en la punta; el punto, la bocha; la coma, la bocha con un
    pedazo de palo; la admiración, la I sin travesaños. Salen Á É Í Ó Ú . , ! ¡, y vuelve la Ñ de
    Zavala, que estaba en el TTF y se había perdido al recortar la `.woff`.
  - **Redonditos**: casi todo sale de la i. El punto es su punto; la tilde, el dedo del pie
    estirado y girado; la Í, la i sin el punto y con la tilde; la admiración, la i dada vuelta; la
    pregunta, la cabeza del 2; la virgulilla de la Ñ, la S acostada. Salen Á É Í Ó Ú Ñ . , ! ? ¡ ¿.
  - **El renglón y la medida.** Zavala apoyó las dos letras unas cien unidades por debajo de la
    línea de base; suben (Lobo 112, Redonditos 91). Redonditos además venía grande (mayúscula de
    787 contra 688) y se escala a la mayúscula del sistema, así el mismo cuerpo sirve para los ocho
    títulos.
  - Contornos TrueType, como el original: Lobo pesa 9,1 KB (antes 8,3) y Redonditos 10,0 KB, que
    se bajan solo en la página que las usa.
- **Alternativas descartadas.**
  - **Lobo en el casete, en botones o en texto chico:** a 15 px es trazo de pelo, y su U se dibuja
    como W (SWELTO). En el título de su juego no hay U.
  - **Signos de pregunta y números para Lobo:** ningún texto en esta letra los pide, y la letra no
    tiene una curva de la que sacarlos sin inventarla.
  - **Redonditos en la estampa de *Luzbelito*:** no es la letra de la tapa (ver arriba).
  - **Redonditos en los sellos del momento:** el sello de goma del sitio va en mayúsculas
    rotuladas (`diseno-marca.md`), y esos son sellos.
- **Consecuencias.**
  - `fuentes.test.ts` abre las dos fuentes y exige lo derivado y que no vea lo que no hay; lee del
    CSS qué variante pone qué letra y exige que el título de ese juego entre entero; y vigila los
    nombres de las cuatro maneras, "Las cuatro maneras" y los dos nombres de la estampa en Lobo.
    Con la Lobo de antes, dos de esos tests fallan. `estilos.test.ts` enmienda el test del título
    único (`--fuente-disco` con la de la banda de repuesto), suma que solo Lobo se queda sin sal, y
    el control de la negrita falsa mira también las dos letras nuevas.
  - **Pendiente:** las postales de dos ejes (`R14`) todavía escriben el nombre en la rotulada: hay
    que pasar el taller (`scripts/generar-dos-ejes.mjs`) a esta letra y regenerar los PNG. Se dejó
    afuera para no pisar la rama `ciclo-18/que-ricotero-sos`, que trabaja sobre ese juego. Falta
    también la hoja 04 del lienzo, y que `contenido` sume Redonditos al mapa de `CNT-01`
    (propuesta en `Docs/SUGERENCIAS/HILO-para-contenido-redonditos-en-cnt01.md`).

## D-68 — El orden de los juegos en el portal

- **Fecha:** 2026-10-06
- **Estado:** aceptada — pedido directo del usuario, textual: *"Vamos a hacer un ordenamiento
  rapido de los juegos en el home, que queden en este orden: Adivina el tema, que tipo de
  ricotero sos, sacalo por la letra, skayboy y poligirl, completa la letra, preguntas y desp
  como esta"*.
- **Enmienda:** `D-61` punto 6 (Skayboy y Poligirl al lado de "Adiviná el tema": queda cuarto,
  después de "Sacalo por la letra"). `D-51` no cambia: "¿Qué tipo de ricotero sos?" sigue segundo.
- **Decisión.** El lado A queda así: A1 Adiviná el tema · A2 ¿Qué tipo de ricotero sos? · A3
  Sacalo por la letra · A4 Skayboy y Poligirl · A5 Completá la letra · A6 Preguntas ricoteras ·
  A7 Ponelos en fila · A8 Adiviná la tapa · A9 Más o menos. El lado B no cambia.
- **Consecuencias.** Solo cambia el orden del arreglo `JUEGOS` en `src/lib/sitio/copy.ts`. El
  número de pista lo calcula `pistaDe()` con el índice, así que la carátula de cada juego (`D-54`)
  sigue diciendo lo mismo que su casete en el portal sin tocarla. "Preguntas ricoteras" deja de
  ser el A1 y pasa a ser el A6.

## D-69 — "Ponelos en fila" se reparte de a una, las filas las nombra el que juega, y entran los 105 temas

- **Fecha:** 2026-10-10
- **Estado:** aceptada — pedidos directos del usuario, en una misma sesión y en este orden:
  1. *"Hagamos una pulida de ui/ux sobre el juego ponelos en fila. Dejemos al usuario poder
     editar las categorias por lo que el quiera y agregar. Agreguemos el tierlist de TODOS LOS
     TEMAS con nombre y disco para identificarlos."*
  2. *"Ademas que el juego se vea mas lindo y sea mas divertido y facil de jugar."*
  3. *"Un poco la gracia de los tierlist asi es que sean muchisimas cosas las que estas poniendo
     en orden asi que mas esta bien."*
  4. *"Me gustaria que al seleccionar una cancion suene el recorte que tenemos para el juego
     adivina el tema. Lo mismo con albumnes, que suenen temas de ese album."*
  5. *"Que en el album si termina el recorte que suene otro del mismo album."*
- **Enmienda:** `D-52` (las cuatro filas del cuerpo pasan a ser **las de siempre**, no las
  únicas); `US-08` y su test de tamaño (el tope de dieciséis fichas por conjunto se va: el techo
  es el del link, 120); `ADR-06` regla 1 ("ningún campo es texto": entra uno, con lista blanca);
  `UX-23` §3 y §5 (el "tocás una ficha, tocás una fila" deja de ser el gesto principal);
  `CTR-13` (un conjunto nuevo, `todos`, y el catálogo suma `conAudio`). `BR-22` **no cambia**: no
  hay puntaje, ni orden correcto, ni fila con tinte propio, ni festejo.

### Decisión

1. **Se reparte de a una.** Abajo, en la zona del pulgar, queda pegada *la que sigue*: la ficha
   grande, con su tapa, su disco y su pista. Debajo hay un botón por fila. Con un toque la ficha
   queda ubicada y aparece la próxima. También están "Salteala" (al fondo del mazo), "Elegí otra"
   (el mazo entero, con un filtro por disco), "Mezclá el mazo" y "Deshacé". Las filas siguen
   siendo destino, y una ficha ya puesta se toca para cambiarla de fila ("La estás moviendo").
   El orden del mazo vive en `src/lib/ponelos/mazo.ts`, no viaja en el link y se reconcilia
   siempre contra el tablero. Antes eran dos toques y un salto de pantalla por ficha, porque la
   bandeja y las filas no entraban juntas en un teléfono. Con ciento cinco eso no se jugaba.
2. **Las filas las nombra el que juega.** "Cambiá las filas" abre los nombres para escribirlos,
   "Sumá una fila" llega hasta siete, "Sacala" baja hasta dos (las fichas de la fila que se va
   vuelven al mazo, no se borran), y "Volvé a las de siempre" trae las cuatro de `D-52`. El número
   de una fila es su posición. Las filas propias se guardan en el navegador (`ponelos:filas`) y
   valen para todos los conjuntos. **Siete no es un número de diseño**: son los tres bits del link
   menos el cero de "sin ubicar".
3. **El link lleva las filas propias.** Con las de siempre, el link es el mismo de la versión 1 y
   los links viejos abren igual. Con filas propias es la versión 2:
   `#o=2.<conjunto>.<carga>&f=<fila>&f=…`. Se eligió una versión nueva y no un campo opcional
   porque un lector de la 1 habría abierto la lista con las fichas en su lugar y los carteles de
   otro, sin avisar. Los nombres son **el único texto libre que entra por el fragmento**. Pasan
   por `limpiarNombreFila` (lista blanca: letras, números, espacio y `- ' . , ! ? ¡ ¿`, hasta 24
   caracteres) al escribirlos y al leerlos, y se pintan con `textContent`. Un nombre que la
   limpieza deja vacío descarta el reparto entero.
4. **"Todos los temas"** es un conjunto nuevo (`todos`): los 105, en el orden canónico, cada ficha
   con el nombre de su disco al lado y vestida con la tinta del disco. Va primero en la elección,
   con las diez tapas en tira. La partida se guarda en el navegador, **una por conjunto**
   (`ponelos:partidas`, las ocho más recientes). Abrir de nuevo un conjunto que quedó a medias
   sigue donde quedó, y la elección ofrece arriba de todo "Te quedó a medias · Seguí con…", la
   más reciente. Las listas que llegaron por link no se guardan: son de otro, y pisarían la
   propia del mismo conjunto. Con un solo lugar de guardado, mover una ficha en otro conjunto
   borraba los 105, y lo encontró la revisión. Sacar el tope de dieciséis es
   decisión del usuario (punto 3 de arriba). La sesión corta ya no se cuida achicando el conjunto:
   se cuida repartiendo de a una y pudiendo seguir otro día.
5. **Suena al tocarte una ficha.** Cada vez que te toca una ficha —la que sigue, una que tomaste
   de una fila, una que elegiste del mazo— suena su recorte de diez segundos de "Adiviná el tema"
   (95 de los 105 lo tienen). En una ficha de disco suena un tema de ese disco al azar, la carta
   dice cuál ("Suena …"), y cuando termina arranca otro del mismo disco. Va con un `<audio>` (suena
   aunque el iPhone tenga la llave de silencio, `D-66`), dentro del toque que trae la ficha. Se
   apaga desde las herramientas ("Apagá el sonido") y esa preferencia se guarda. Lo único que
   suena es la banda: no hay festejo (`BR-22` punto 5, `D-33`).
6. **La lámina aguanta todo eso.** Van de dos a siete bandas, con los nombres propios en
   mayúsculas. Si no entra, primero se achica la letra hasta su piso y después se estira el lienzo
   (hasta 2700 px de alto) antes de cortar un tema. Los 105 en seis filas dan una lámina de
   1080 × 1724.
7. **Se ve como el resto del sitio.** Sellos de goma, borde grueso, rotación leve, tinta de cada
   disco en las fichas y en la carta, sin sombras, sin pastillas y sin barra lateral. Las filas
   siguen sin tinte propio. El único movimiento es el hundirse del botón al tocarlo.

### Consecuencias

- **Código:** `src/lib/desafio.ts` (versión 2 y `limpiarNombreFila`), `src/lib/ponelos/`
  (`filas.ts`, `tablero.ts`, `mazo.ts` nuevo, `conjuntos.ts`, `lamina.ts`, `copy.ts`),
  `src/scripts/partida-ponelos.ts` (reescrita), `src/scripts/lamina.ts`, `src/styles/juego.css`
  (el bloque de "Ponelos en fila"), y la página, que ahora manda `conAudio` en el catálogo.
- **Tests:** link v1 y v2 de ida y vuelta, nombres sucios, filas imposibles; filas propias del
  tablero; el mazo; "Todos los temas"; la lámina de dos a siete bandas, estirada y con su techo.
  `estilos.test.ts` suma los cuatro estados nuevos (`.pieza--recien`, `.carta--moviendo`,
  `.mazo--moviendo`, `.filas--editando`).
- **Quedan atrás, y lo dicen sus dueños, no este archivo:** `UX-23` (el gesto y la zona del
  pulgar), `ADR-06` (la versión 2), `CTR-13` (el conjunto `todos` y `conAudio`), y en
  `PRD-ponelos-en-fila.md` el tope de tamaño y el piso de conjuntos (quince desde ahora, con
  `todos`). La propuesta para cada uno está en
  `Docs/SUGERENCIAS/HILO-para-todos-d69-ponelos-mazo-y-filas.md`.
- **Revisión independiente** (tres revisores y tres verificadores, el 2026-10-10). De trece
  hallazgos se confirmaron siete, y se arreglaron todos antes de integrar:
  - el mazo pegado tapaba el foco del teclado: ahora hay `scroll-padding-bottom` medido;
  - el foco se caía al `<body>` al cambiar de pantalla y al deshacer con las filas abiertas;
  - el botón de escuchar tenía un nombre accesible que no decía "Pará";
  - había `aria-pressed` doble en botones que ya cambian de palabra;
  - el disco seguía sonando con el mazo abierto;
  - un nombre de fila con una letra de fuera del plano básico quedaba cortado al medio y dejaba
    sin compartir.
  Además, la partida guardada pasó a ser una por conjunto.
- **Lo que no se hizo, a propósito:** reordenar filas arrastrando (se suman al final y se sacan),
  y recortes para los diez temas que no tienen (esas fichas se juegan mudas, con el botón de
  escuchar escondido).

## D-70 — "Ponelos en fila" sube al A6 del portal, en el lugar de "Preguntas ricoteras"

- **Fecha:** 2026-10-10
- **Estado:** aceptada — pedido directo del usuario, textual: *"cambia el lugar de ponelos en fila
  por el de preguntas ricoteras en el home"*.
- **Enmienda:** `D-68` (el lado A). Quedan cambiados de lugar el A6 y el A7.
- **Decisión.** El lado A queda así: A1 Adiviná el tema · A2 ¿Qué tipo de ricotero sos? · A3
  Sacalo por la letra · A4 Skayboy y Poligirl · A5 Completá la letra · **A6 Ponelos en fila** ·
  **A7 Preguntas ricoteras** · A8 Adiviná la tapa · A9 Más o menos. El lado B no cambia.
- **Consecuencias.** Se cambia el orden del arreglo `JUEGOS` de `src/lib/sitio/copy.ts`, como en
  `D-68`. La pista de cada carátula sale del índice y acompaña sola. La bajada del casete de
  "Ponelos en fila" conserva la primera frase, que es la que canta y mide `voz.test.ts`, y la
  segunda dice lo que hay desde `D-69`: *"Los ciento cinco temas, los discos o las tapas, en las
  filas que vos nombres."*

## D-71 — Preguntas ricoteras se rehace entero: que se sienta como un fichín y que las preguntas se lean bien

- **Fecha:** 2026-10-15
- **Estado:** aceptada — pedido directo del usuario, textual: *"Hace un ciclo entero mejorando la
  ui/ux del juego de preguntas ricoteras. Que la mejora sea total de como se siente, hoy esta muy
  duro y feo. Mejoremos el banco de preguntas, como estan escritas las preguntas todo."* Es el
  ciclo 20 (el 19 fue la noche ricotera, `D-62`). Sin plan de `orquestador`: la escribe el hilo
  principal, `contenido` toma `CNT-41` y las tareas abiertas van de `T-412` en adelante.
- **Enmienda:** `UX-01` v2 y `UX-07` en lo que se ve (la lógica de `BR-19` no cambia), `CTR-02`
  (un campo opcional nuevo, `disco`, y `fuentes` acepta `RES-` de tres dígitos), `CNT-05` y
  `CNT-10` en el copy que `CNT-41` reemplaza.
- **El diagnóstico, jugado a 375 px.** Lo "duro" eran dos cosas. La primera, la dificultad: los
  fáciles no eran fáciles (la partida abría con leyendas oscuras marcadas `facil`) y el que
  escuchó «Ji Ji Ji» en una previa perdía dos vidas en las primeras cinco. La segunda, la
  pantalla: cuatro cajas grises de formulario, una cabecera de 13 px, el `SEGUÍ` abajo del
  pliegue y "Cerrá la partida" entre las opciones y la respuesta, justo donde baja el pulgar.
  Lo "feo": nada de la pantalla hablaba el idioma del sitio.
- **Decisión, la pantalla** (`src/scripts/partida.ts`, `juego.css`):
  - **El tablero**: tres fichas de vida grandes, el `Nº` de la pregunta y un riel con un paso
    por pregunta, partido en los escalones. "Cerrá la partida" sube ahí, arriba a la derecha:
    es lo más lejos del pulgar que hay (`BR-19` apartado 7 queda mejor cumplido que antes).
  - **La pregunta es un recorte** con cinta, torcido apenas y con el borde en la tinta de su
    categoría (`D-19`). Los sellos de categoría, nivel y rótulo van arriba. El aviso de
    escalón es una franja estampada adentro de la ficha, con su línea que canta.
  - **Las opciones llevan letra** (A–D), van en una columna en el teléfono y se eligen también
    con el teclado (1–4 o A–D). La elegida que no iba queda tachada; las otras dos se apagan.
  - **La respuesta** reusa la pieza de "Adiviná el tema": el acierto cae como sello de goma, la
    racha (3, 5 y 10 seguidas) cae como segundo sello, la respuesta correcta va escrita grande,
    y **la tapa del disco** del que se hablaba se fija al lado cuando el ítem tiene `disco`.
  - **`SEGUÍ` va pegado abajo**, en la zona del pulgar y siempre a la vista.
  - **El resultado** estampa el desenlace, pone grande el `Nº` al que llegaste y trae **la
    planilla**: pregunta por pregunta, por escalón, con ✔ ✕ y ·. La planilla viaja también en
    el texto de compartir, con ◆ y ✕ (símbolos de texto, no emoji).
  - **La portada** suma la línea que nombra cómo se juega, con las tres fichas a la vista.
  - Todo con lo que el sistema ya tenía: `sello-golpe`, `momento-entra` y `fijado`, ni un hex,
    ni una sombra, ni una pastilla, y solo pares de color que ya están en `contraste.test.ts`.
- **Decisión, el banco** (`src/data/quiz.json`, `CNT-41`): cada ítem que se queda se reescribe
  (enunciado corto y directo, explicación en registro 2 que regala un dato más en vez de
  repetir la pregunta), la dificultad se recalibra para que el fácil lo saque el que fue a una
  previa, se retiran los flojos y repetidos y entran nuevos con más variedad de forma y de
  tema. El detalle está en `CNT-41`.
- **Lo que no cambia.** Tres vidas, el escalón es el pozo, agotar el banco es la victoria, la
  retirada en dos pasos, sin temporizador, la insignia de rótulo antes de responder y el sello
  completo después (`BR-19`, `UX-01` v2, `UX-07`). La lógica (`vidas.ts`, `ronda.ts`) no se
  tocó; lo nuevo que hacía falta saber de la partida (historial, racha, escalones) vive en
  `src/lib/quiz/recorrido.ts`, con sus tests.
- **Consecuencias.** `experiencia` tiene que poner `UX-01` y `UX-07` al día y el lienzo no tiene
  esta pantalla (`T-412`, nota en `Docs/SUGERENCIAS/HILO-para-experiencia-y-arquitectura-d71-el-quiz.md`).
  `arquitectura` tiene que asentar el campo `disco` y el patrón de `fuentes` en `CTR-02`
  (`T-413`, misma nota).

## D-72 — Los recitales en pantalla ("En vivo") y el juego de armar tu propio recital

- **Fecha:** 2026-10-15
- **Estado:** aceptada — pedido directo del usuario, textual: *"Hace la idea 15, hace al mismo
  tiempo el juego de CREAR tu propio recital. Esta muy bueno aprovechar los recortes de temas
  para cuando aparece en pantalla mostrarlo."* Sin plan de `orquestador`: la escribe el hilo
  principal en la rama `ciclo-21/recitales`, sobre `main` en `afbe3ff`. Las tareas que quedan
  abiertas van de `T-421` en adelante.
- **Promueve** `IDEA-15` (los recitales en pantalla, reservada en `ORQ-plan-ciclo-16.md` §5 y
  nunca escrita) y abre y promueve en el mismo acto `IDEA-16` ("Armá tu recital"). `BR-16` pide
  pasar por un `US-XX` antes de entrar a un ciclo: acá el que decidió el alcance es el usuario,
  como en `D-51` y `D-69`, y `producto` escribe las dos historias después (`US-11`, `US-12`,
  reservadas en `Docs/IDS.md`).
- **Enmienda** `CTR-19.8` regla 4 (una página lee la pieza 2) y suma una quinta forma de link a
  `ADR-02` (en `desafio.ts`, fuera de la unión `Desafio`). Las dos, con propuesta escrita para
  `arquitectura` en `Docs/SUGERENCIAS/HILO-para-todos-d72-los-recitales.md`.

### Lo que hay en el repo, y lo que no

Antes de decidir se midió qué datos de recitales tiene el sitio (`CTR-19`):

- **Listas enteras que el sitio puede copiar: dos.** Concordia, 8 y 9 de diciembre de 1995, de
  MusicBrainz, bajo CC0 (`RES-76`..`RES-78`). Es todo lo que encontró la búsqueda de fuentes
  abiertas del ciclo 16.
- **El conteo citado de setlist.fm**: cuántas veces figura cada tema en 256 listas que cargó la
  gente (`RES-90`), y **un índice de 40 noches** con fecha, lugar y enlace. Las listas de
  setlist.fm se pueden mirar y no copiar (`RES-73.1`): no están en el repo y no van a estar.

Con eso la idea 15 no puede ser "todos los recitales con su lista": sería inventar lo que el
sitio no tiene. Es **lo que hay, rotulado como lo que es**.

### Decisión 1: la página "En vivo" de la Redondopedia (`/redondopedia/en-vivo/`)

- **Tres bloques, cada uno con el régimen de su dato.** Las dos listas enteras, con lo que pide
  `RNF-CTR-19-B` en el mismo bloque (fuente con enlace al recital, licencia de la fuente, qué le
  hizo el sitio, bajo qué licencia la ofrece, y que la fuente no dice si está completa). Lo que
  más aparece en las listas de setlist.fm, con `RNF-CTR-19-A` al lado (qué mide, de dónde sale,
  cuándo se consultó; "figura", nunca "se tocó"; quince a la vista y los otros plegados). Y el
  índice de las 40 noches por año, con el enlace a cada lista en setlist.fm.
- **Los bises salen de la fuente.** MusicBrainz marca «Encore», «Encore 2»… en la nota de cada
  tema; la página los muestra como "Bis", "Segundo bis", "Tercer bis", sin interpretar nada.
- **Cada tema con recorte suena al tocarlo**, y cada lista entera suena de punta a punta, diez
  segundos por tema, marcando el renglón que suena. Es el pedido del usuario: el tema que
  aparece en pantalla, se escucha.
- **No es un artículo.** No tiene casilla de hecho, leyenda ni testimonio: cada dato lleva el
  rótulo de su fuente. Por eso no entra al índice por tipo (`BR-07`): va como puerta aparte
  arriba de la portada de la Redondopedia.
- **La frontera de licencias.** `CTR-19.8` regla 4 decía que ningún módulo lee la pieza 2, para
  que el "compartir igual" de una fuente BY-SA no alcanzara a nada más. La única fuente es CC0 y
  la salida es CC0: no hay nada que compartir igual. Igual el borde queda angosto: **una sola
  página la lee**, y `en-vivo.test.ts` (t8) la nombra en una lista de una línea. Si entra una
  fuente BY-SA, esa lista se vuelve a mirar.

### Decisión 2: "Armá tu recital" (`/juegos/arma-tu-recital/`, el A10 del portal)

- **El juego.** Elegís un lugar donde tocó la banda, armás la lista con los temas de los diez
  discos —en orden, con bises— y la escuchás. Sin puntaje y sin lista correcta, como "Ponelos en
  fila" (`BR-22`): no se compara con ninguna lista de verdad. Las de verdad están en "En vivo",
  para mirarlas, y el resultado lleva el enlace.
- **Los lugares** ~~son de verdad y salen del índice de setlist.fm~~ — ver la enmienda de abajo:
  el juego es una expresión de deseo y los lugares son para soñar.
- **Lo que suena.** Un tema suena al sumarlo a la lista; se vuelve a escuchar desde sus acciones;
  y al cerrar la lista suena **la noche entera**, diez segundos por tema, con los bises al final,
  marcando el renglón que suena. Se silencia y la elección queda en el navegador. Con un
  `<audio>`, como "Ponelos en fila" (`D-69`), así suena aunque el iPhone tenga la llave de
  silencio puesta (`D-66`).
- **La lista y los bises.** Dos tiras: hasta 24 temas en la lista y 4 de bis, con 5 como mínimo
  para cerrar. El borde se cruza moviendo (bajar el último de la lista lo vuelve el primer bis),
  y hay un botón directo "Al bis" / "A la lista". La lógica es pura y tiene tests
  (`src/lib/recital/armado.ts`).
- **Cuánto dura**, sumando lo que dura cada tema en su disco (`RES-20`). Los que no tienen
  duración medida (*Cordero atado*) se dicen y no se cuentan como cero.
- **Se comparte** como dirección (la quinta forma de link: lugar, lista y bises en el fragmento,
  dos caracteres por tema) y como **hoja**: la misma lámina de "Ponelos en fila", con la tinta de
  *Oktubre* y un tema por renglón. Y se baja como imagen, para el que no tiene menú de compartir.
- **Viste *Oktubre***, como la portada (`D-19`): la tapa es la gente. El casete pega la multitud
  de cerca (`oktubre-zoom`), que ningún otro casete usaba (`D-49`).
- **La lista a medio armar** se guarda en el navegador y la puerta ofrece seguirla.

### Lo que no cambia

Ningún juego existente cambia de lógica. La lámina de "Ponelos en fila" suma dos campos
opcionales (`tintaJuego` y `renglonPorFicha`) y sin ellos dibuja lo mismo que antes. El orden
del portal no se toca: el nuevo entra al final del lado A, como entraron los anteriores.

### Consecuencias

- **`producto`**: escribir `US-11` ("En vivo") y `US-12` ("Armá tu recital") con criterios y,
  para `US-12`, decidir si 5/24/4 son los números o solo los del primer corte. Marcar `IDEA-15`
  e `IDEA-16` como promovidas en `PRD-backlog-ideas.md` (`T-421`).
- **`arquitectura`**: asentar en `CTR-19.8` la enmienda de la regla 4 y en `ADR-02` la quinta
  forma de link (`T-422`).
- **`experiencia`**: el flujo y la hoja de papel en un `UX-` y en el lienzo (`T-423`).
- **`contenido`**: leer la copia de `src/lib/recital/copy.ts` y el renglón de lugar nuevo de
  `LUGARES` contra `CNT-13` (`T-424`).
- **`investigador`**: buscar más listas enteras con licencia abierta. Cada una que entre suma una
  noche a "En vivo" sin tocar código (`T-425`).
- **Revisión independiente:** `REV-23` (`FIND-153`..`FIND-168`), sin altas; todo arreglado en la
  misma rama.

### Enmienda del 2026-10-15: "Armá tu recital" es una expresión de deseo

Pedido del usuario, textual: *"La idea de arma tu recital es que sea ficticio y actual, una
expresion de deseo. Que se puedan poner estadios de toda argentina, los teatros mas conocidos de
varias ciudades y que en un descampado en una localidad sea una opcion, ademas que pueda ser texto
libre osea que no sea una seleccion si no aparece."*

- **Los lugares ya no salen de recitales de verdad.** Salen de `src/data/lugares-recital.json`
  (con su schema, en `esquemas.test.ts`): veinte estadios y catorce teatros de todo el país. El
  archivo y la pantalla dicen que es una expresión de deseo: **no afirman que la banda haya tocado
  ahí**. El juego ya no lee nada de setlist.fm.
- **Cuatro pestañas**: Estadios, Teatros, **Un descampado** (se escribe la localidad: queda "Un
  descampado en Tandil") y **Otro lugar** (se escribe el lugar y, si se quiere, la ciudad). Cada
  estadio y cada teatro es una entrada de papel, con la ciudad en el talón.
- **El link lleva lo escrito a mano** (`l` y `c` en el fragmento), limpio por lista blanca al
  entrar y al salir (`limpiarLugar`, `desafio.ts`), como los nombres de fila de `D-69`. Con
  tests en `src/lib/recital/link.test.ts`.
- **De paso, una pulida del armado** pedida el mismo día: el cajón tiene buscador, los discos son
  una tira de tapas en vez de once botones, los temas van agrupados bajo su disco con la duración,
  el tema que suena se ve siempre en el pie (sello "SUENA", título y "Pará"), el tema sumado entra
  a la hoja con el gesto de `momento-entra`, y en la noche "Escuchá la lista" va arriba de la hoja
  con el sello "SUENA" estampado en el renglón. En "En vivo", saltos a los tres bloques arriba y
  botones de escuchar más livianos.
- **Lo que se cayó con esto:** `FIND-161` (los lugares como muestra de setlist.fm) ya no aplica, y
  `lugaresDe` salió de `listas.ts`. La verdad de los nombres de estadios y teatros queda pedida a
  `investigador` y la lista a `contenido` (`T-427`).
- **Probarlo en un teléfono de verdad**: la lista sonando de corrido en un iPhone, y el pie
  pegado abajo con la barra de Safari (`T-426`).

### Enmienda del 2026-10-15 (2): las listas de Discogs entran, rotuladas "sin revisar"

`T-425` la buscó una sesión aparte con `investigador` (`INV-425`, `RES-207`..`RES-239`): Discogs
publica sus datos bajo CC0 en volcados mensuales y tiene 29 grabaciones piratas de recitales con la
lista entera, transcriptas por sus usuarios y sin votar. El Fandom de la banda tiene páginas por
recital, pero su licencia sería CC BY-SA y no se pudo confirmar. Pedido del usuario, textual:
*"Cargá las listas de Discogs con el rótulo de cargadas por la gente y sin revisar. Fandom no,
hasta confirmar la licencia."*

- **Entran 25 noches de Discogs** (1987 a 2000: Cemento, Obras, Huracán 93 y 94, River 2000, Mar
  del Plata, La Plata, Rosario, Santa Fe, Tandil…), con las dos de MusicBrainz suman 27. Quedan
  afuera, por lo que dice la ficha: Concordia del 9/12/1995 (es una parte de la de MusicBrainz),
  Letoile (sin año), un release que no es de la banda y uno de un solo tema.
- **El rótulo.** La fuente lleva `revision: "sin-revisar"` (campo nuevo y optativo del schema de
  la pieza 2). "En vivo" pone el sello "SIN REVISAR" en el resumen de cada lista y, en el rótulo,
  *"La cargó la gente y nadie la revisó. Puede faltar algún tema, y la fecha o algún título pueden
  estar mal."* Cada lista suma el aviso que trae la ficha (fechas en disputa, numeración que salta,
  dos versiones de la misma noche) y, si la ciudad la completó el sitio, lo dice.
- **El script** (`scripts/ingerir-recitales.mjs`) aprende Discogs con las mismas reglas que
  MusicBrainz: User-Agent con contacto, pausa entre pedidos, todo validado antes de escribir. Lugar,
  ciudad y fecha no vienen en campos: salen de la ficha, en la tabla `GRABACIONES`. Un renglón con
  dos temas se parte solo si las dos partes cruzan con los 105.
- **Los alias.** Las erratas de quien transcribió el casete ("Lobo Caido", "La Hija Del Fletro",
  "TV Führer", "Vaca Cubana") entran a `ALIAS` de `temas.ts`, en un bloque con su comentario: son
  juicios sobre la obra, y ahí se discuten. De 531 renglones cruzan 466; lo demás son inéditos,
  cánticos y renglones con varios temas, y se muestran como los da la fuente.
- **"En vivo" se reordena**: con 27 noches, las listas van por año y plegadas; cada resumen dice la
  noche, cuántos temas y el sello.
- **Lo que queda abierto** (`INV-425`, "Sin resolver"): confirmar que esos releases están en el
  volcado CC0 y qué son los "datos restringidos" de los términos de la API de Discogs; la licencia
  del Fandom; y las fechas en disputa (River 15 o 16 de abril de 2000, Lanús 1 o 3 de mayo de 1992,
  Atenas 11 o 12 de mayo de 1990). Con `D-14` nada de eso frena: si llega un reclamo, se baja.

## D-73 — El bestiario redondo: los bichos y la gente de las letras, en un mapa que se recorre

- **Fecha:** 2026-10-16
- **Estado:** aceptada — pedido directo del usuario, textual: *"Analiza diseña y construi el
  bestiario redondo. Arma una lista de TODOS los personajes que son parte de la mitologia de los
  redondos. Mi idea es que cada "bestia" este en un entorno relacionado con ella y cerca de otras
  bestias parecidas. Por ejemplo el cordero que este en una pastura atado a un palo y que no se
  pueda alejar, cerca de el que este el lobo suelto, acechando al cordero, en un entorno que rodee
  la pastura pero sea diferente [...] el gordo pier que tenga una botella y este en un lugar
  inundado con un vidrio roto [...] un lugar que se puede recorrer desde arriba y entrar a ver el
  entorno mas en detalle cosas asi. Se creativo."* Sin plan de `orquestador`: la escribe el hilo
  principal en la rama `ciclo-22/bestiario`, sobre `main` en `fdaea84`. Las tareas abiertas van de
  `T-431` en adelante.
- **Dónde vive:** `/redondopedia/bestiario/`, con una puerta en la portada de la Redondopedia al
  lado de la de "En vivo". No es un juego: no puntúa, no hay acierto ni error (`BR-22`, como
  "Ponelos en fila" y "Armá tu recital").

### Decisión 1: la lista sale de las letras, y el verso se coteja a máquina

"Todos los personajes" se tomó al pie de la letra: se leyeron las 104 letras de `cancionero.json`
y se sacó **todo bicho y todo personaje con nombre o con figura** — 120 entradas. A cada uno lo
respalda **el verso exacto de su tema**, y `bestiario.test.ts` coteja cada verso contra el
cancionero, palabra por palabra (sin tildes ni signos, porque la transcripción de lacuerda.net no
siempre los trae). Es la regla que `CLAUDE.md` deja estricta: un dato mal puesto le marca error al
que se sabe el tema, y en el bestiario el dato es el verso.

- **Tres del mito no salen de ninguna letra:** Patricio Rey, los buñuelos de ricota y la bestia
  pop (que sí es un tema, pero cuya bestia nadie identificó). Van con lo que se cuenta, rotulado
  (`RES-22`, `RES-05`, `RES-341`, `RES-342`).
- **Lo que el sitio agrega es la estampa, y lo dice.** Cada ficha tiene "La estampa": el dibujo
  del sitio y lo que pone de más. Cuando el dibujo toma algo al pie de la letra (la rana rubia es
  una rana, el que mordió el anzuelo es un pescado, el Morta relincha), la estampa lo avisa. La
  botella del gordo Pierre es del dibujo, no de la letra, y también lo dice.
- **El gordo Pierre tiene historia, con tres versiones** (`RES-340`): la noche de lluvia en La
  Esquina del Sol con la sala inundada y el vidrio de la puerta roto (testimonio del Indio, en el
  memoir y en Rolling Stone), la de 1985 donde el Indio cuenta que Pierre niega haber roto nada
  (testimonio), y la del dueño del bar (leyenda). Las tres van, cada una con su rótulo.
- **La gente real fuera de las letras no se dibuja como bestia.** El Mufercho, Symns, el Soldado
  o la Negra Poli son personas con nombre y apellido: tienen su lugar en la Redondopedia, no en un
  bestiario. Patricio Rey sí, porque es un personaje inventado.

### Decisión 2: el mundo es redondo, y cada uno vive al lado de los que se le parecen

Un mapa circular visto desde arriba, como un disco o un buñuelo: el galpón de Patricio Rey en el
medio, once regiones alrededor y **la ruta del último bondi dando la vuelta por el borde, que es
el surco**. Cada región viste el disco de lo que vive ahí (`D-19`) y está pegada a las que se le
parecen:

- **La pastura es un claro adentro del monte del lobo.** El cordero está atado al palo en el
  medio, con un círculo pelado del largo de la soga; el lobo suelto acecha en el borde, justo
  afuera (un test lo mide). Al lado, la mesa servida del caníbal ("un cordero de mi estilo").
- **El bajo inundado** (el gordo Pierre, el amorcito que mordió el vidrio, el ahogado y su fiel
  fantasma, los nenes de oro nadando) toca **el infierno** por el barro de la anguila y por las
  sirenas, que le cantan a Luzbelito desde el agua. Al otro lado, los astilleros.
- **Los techos y el baldío**: los gatos arriba, los perros abajo. Al lado, la prisión de
  Barbazul, con la jaula vacía de la fiera más fiera.
- **El árbol del gran bonete** con los pájaros y los ángeles; **Cybersiberia**, la tele en la
  nieve (el Capitán Buscapina, el Alien Duce, el pac-man); **el templo de Momo** con la murga.

### Decisión 3: tres capas, y la de abajo alcanza sola (molinetes abiertos)

1. **El índice**: abajo de todo, cada bestia con su ficha entera en HTML, región por región. Se
   lee sin JavaScript y lo encuentra un buscador.
2. **El mapa**: un SVG armado en build (`lib/bestiario/mapa.ts`). Las figuras salen de una
   imprenta de piezas (`lib/bestiario/figuras.ts`): un cuadrúpedo con otras orejas, otro hocico y
   otra pose es un lobo, un perro o un cordero; la gente es una cabeza, la ropa y lo que lleva
   encima. Así las 120 tienen el mismo trazo de serigrafía, en las tintas de los tokens.
3. **La isla** (`scripts/bestiario.ts`): de lejos se toca una región y la cámara baja; de cerca se
   viaja a la de al lado sin volver a subir; una bestia abre su ficha (copiada del índice, una
   sola versión), suena diez segundos del tema con la rocola de `D-72`, y queda **anotada en el
   teléfono** ("Anotaste X de 120"), que es una comodidad: sin dónde guardar, anda igual.

### Consecuencias

- **Una cosa aprendida en el navegador, que queda escrita en `figuras.ts`:** las copias de un
  `<use>` no toman un selector con ancestro (`.bestiario-svg .tn`). Con esa forma, todas las
  figuras salían negras. Las tintas del bestiario llevan el prefijo `b-` y se pintan sin ancestro.
- `voz.test.ts` audita lo que el sitio escribe en el JSON (nombres y líneas de las regiones,
  estampas, lo que se cuenta), pero **no** los nombres de las bestias ni los versos: son citas.
- Los datos (`src/data/bestiario.json`) los cargó el hilo principal; la carpeta es de
  `contenido`, que puede revisar las estampas con `voz-ricotera.md` (`T-431`).

### Abierto, sin trabar

- `T-431`: que `contenido` lea las 120 estampas y lo que se cuenta, con el oído de `CNT-02`.
- `T-432`: que `investigador` lea el memoir con `pdftotext` y confirme de primera mano la noche
  de La Esquina del Sol (`RES-340`), que hoy está citada de segunda.
- `T-433`: que `experiencia` diga si el mapa entero necesita un modo para arrastrar con el dedo
  (hoy se recorre de región en región, con los botones de "Al lado").
- `T-434`: probarlo en un iPhone (la hoja de la ficha con la barra de Safari).

### Enmienda del 2026-10-16: el zoológico, con el lobo y el cordero de Rocambole vivos

Pedido del usuario, sobre el esqueleto de arriba, textual: *"Lo que quiero como objetivo final es
personajes con diseños lindos, al estilo rocambole, animados y viviendo en su entorno, que sea algo
scrolleable y explorable. Que sea interactivo. Algo asi como un zoologico ponele. Me gustan las
zonas. Los diseños del cordero y el lobo que ya existen deben ser una adaptacion fiel del diseño de
rocambole a una figura animada que vive en su entorno. Los entornos tambien con arte estilo
rocambole."*

- **El recorrido.** El mapa redondo queda como **plano de la entrada**: sus rótulos son enlaces que
  bajan a cada recinto. Abajo, los recintos uno detrás del otro, como un zoológico, cada uno con su
  cartel de sello. El monte y la pastura son un solo recinto, el primero (la pastura es un claro del
  monte). La ruta es la salida: una carretera recta por donde pasan los fierros.
- **El lobo y el cordero son títeres de Rocambole** (`lib/bestiario/titeres.ts`), armados por piezas
  que se mueven: patas, cola, cabeza, párpados, pupilas, boca. El lobo sale de la tapa de *Lobo
  suelto*: la cara de frente partida en claro y oscuro, el ojo grande con ojera, el hocico de dos
  almohadillas con los colmillos, el cuerpo a rayas como el pecho, y la cadena de papel recortado,
  que acá está rota y arrastra. El cordero sale de *Cordero atado*: azul pizarra con la lana en
  escamas, la máscara marrón con ojos verdes de párpado pesado, el hocico negro, los cuernos curvos
  y las pezuñas con uñas. Las tintas se muestrearon de las tapas y viven en `tokens.css`
  (`--bestia-*`, `--entorno-*`).
- **El aerógrafo de Rocambole se traduce como lo traduce todo el sitio** (`RES-06`): pasadas de
  tinta plana y una trama de puntos donde él soplaba sombra. Ni un degradé.
- **El entorno sale de las mismas tapas** (`lib/bestiario/escena-monte.ts`): el monte son las tiras
  dentadas en sepia de la contratapa de *Lobo suelto*, en tres planos; la pastura es el naranja de
  *Cordero atado* con los trazos de crayón y los espirales azules de la contratapa del disco 2.
- **Viven**: el lobo ronda la pastura por afuera, siempre del lado del cordero, y cuando lo alcanza
  se agazapa y lo mira; el cordero pasta masticando, deambula hasta donde le da la soga, y cuando el
  lobo se acerca huye al otro lado del palo hasta que la soga lo frena tensa. Se ordenan por
  profundidad: el lobo pasa por atrás de la pastura, entre las tiras, o por adelante. **El cordero
  se arrastra con el dedo, y no sale del círculo de la soga.**
- **Tocar un bicho** lo hace reaccionar (el lobo aúlla, el cordero bala y salta, los demás pegan un
  salto) y le hace decir su verso en un bocadillo; desde ahí se abre su ficha.
- **Los otros recintos** quedan con las figuras de la primera vuelta, que respiran, se balancean y
  saltan, mientras les llega su arte. En el del monte, los demás bichos viven con esas figuras en el
  fondo del monte y en la orilla de la pastura.

#### Excepción a la regla del movimiento

`diseno-marca.md` dice que el único movimiento decorativo del sitio es la mosca. **Los bichos del
bestiario se mueven, y no es decoración: es el contenido.** Un zoológico de bichos quietos es una
lámina. La excepción queda escrita en la regla y acotada: solo adentro de las escenas del bestiario,
solo lo que se ve (`IntersectionObserver`), con la animación en la isla y no en CSS, y con
movimiento reducido no se mueve nada.

#### Abierto, sin trabar

- `T-435`: que las tintas `--bestia-*` y `--entorno-*` pasen al lienzo (hoja nueva del bestiario):
  esta vez se cargaron primero en `tokens.css`, al revés del circuito de `diseno-marca.md`.
- `T-436`: el arte de los demás recintos, uno por ráfaga, con el mismo método: el títere sale de la
  tapa de su disco cuando la tapa tiene al bicho (la mosca, el perro de *Un baión*, Luzbelito, el
  bondi), y si no, se dibuja en el idioma de ese disco.
- `T-437`: probar en un teléfono de verdad el arrastre del cordero y los cuadros por segundo con los
  doce recintos.

### Enmienda del 2026-10-16 (2): el monte de noche, a aerógrafo

Pedido del usuario, textual: *"Que sea el arte más oscuro, no tan infantil. Tratá de que se note más
que se basa en arte de Rocambole. Que tenga toda su estética. Más espacio."*

Lo que hacía infantil a la segunda vuelta era la técnica: contorno negro, tinta plana sin volumen,
ojos de caricatura y las figuritas del mapa de relleno. Lo de Rocambole en las tapas del disco
doble es **aerógrafo**: volúmenes soplados, borde duro donde él ponía una máscara de papel y borde
blando adentro, grano, sombras hondas, ojos humanos en los animales, fondos oscuros.

- **El aerógrafo se imprime una vez, no se pinta en el teléfono.** `lib/bestiario/aerografo.ts`
  arma manchas sopladas, máscaras de borde duro y grano en SVG; `lib/bestiario/arte.ts` dibuja con
  eso las piezas del recinto; `scripts/imprimir-bestiario.mjs` (`npm run imprimir-bestiario`) las
  resuelve contra `tokens.css` y las imprime con `sharp` a `public/bestiario/*.webp` (20 piezas,
  272 kB). El navegador solo mueve imágenes: el desenfoque y el grano, que en cada cuadro serían
  carísimos, ya vienen hechos. Si se cambia `arte.ts`, se vuelve a correr la imprenta;
  `bestiario.test.ts` falla si una pieza que pide la página no está impresa.
- **Sin contornos.** Ningún títere ni pieza del entorno lleva borde negro: la forma la da la
  máscara y el volumen el soplo.
- **El lobo**: la cara de la tapa, con la mitad derecha hundida en sombra, cuencas hondas, el ceño
  que baja, el ojo grande ojeroso y el chico perdido en lo oscuro, iris humanos, colmillos
  amarillos. La cabeza va más chica que en la tapa (allá es un busto) y baja, en postura de acecho.
- **El cordero**: la lana en escamas como tejas, cada una con su luz; la máscara marrón con el ceño
  pesado; ojos humanos verdes; la trompa oscura con sus fosas, no una boca.
- **La escena es de noche y más grande** (900 × 640, `rig.ts`): las tiras de la contratapa de
  *Lobo suelto* oscuras con el canto encendido, y la pastura naranja que brilla en el claro y se
  apaga en la orilla. En el teléfono va de borde a borde y se recorre de costado; arranca con la
  pastura en el medio. El lobo ronda afuera de la pastura, entre las tiras, y el frente lo tapa
  cuando pasa por abajo.
- **Los demás del monte y la pastura ya no son figuritas: son ojos en lo oscuro**, que parpadean y
  se tocan igual. Oro los que acechan, papel los otros.
- **La isla no se lleva el dibujo**: la geometría que necesita vive en `rig.ts`, sin importar
  `arte.ts`.

#### Excepción a la regla de los degradados

`diseno-marca.md` veta los degradados decorativos. **El aerógrafo de las ilustraciones del
bestiario no es decoración: es la técnica de las tapas que el bestiario adapta.** La excepción queda
acotada en la regla: solo adentro de las piezas impresas del bestiario, y siempre con grano; la
interfaz alrededor (carteles, fichas, botones, bocadillo) sigue en tinta plana.

#### Abierto, sin trabar

- `T-438`: el mismo método para los demás recintos, uno por ráfaga (`T-436` queda adentro de esta).
- `T-439`: medir en un teléfono de gama baja la escena del monte (cuadros por segundo, memoria de
  las imágenes) antes de sumar más recintos a aerógrafo.

### Enmienda del 2026-10-16 (3): el lobo y el cordero son las tapas, recortadas

Pedido del usuario, textual: *"Animados se refiere a que se muevan, no estilo cartoon. Deben ser lo
más fiel posible al diseño real y los inventados lo más fiel a la estética posible."*

- **El lobo y el cordero ya no se redibujan.** Son el arte de Rocambole de los frentes del disco
  doble (`Docs/INVESTIGACION/TapasDiscos/`, 953 px), recortado en piezas como un títere de papel
  (`lib/bestiario/recortes.ts`, `scripts/recortar-bestiario.mjs`). Lo que se mueve son esas piezas.
  Se fueron el lobo y el cordero dibujados a aerógrafo de la vuelta anterior.
- **El lobo es un busto, como en la tapa, y no se le inventan patas.** Acecha como acecha en la
  tapa: asoma desde lo oscuro detrás de la pastura, del lado del cordero, sube despacio, ladea la
  cabeza hacia él, respira y parpadea, y se vuelve a hundir. Para eso el fondo se partió en dos
  capas (`monte-lejos` y `monte-cerca`) y el lobo vive entre las dos.
- **El cordero es la criatura entera de la tapa**: la máscara dada vuelta con los ojos verdes y los
  cuernos, el cuerpo de escamas y las dos patas con sus pies de uñas, en cuatro piezas. La silueta
  sale del recorte que ya estaba en el repo (`public/arte/cordero-rulo.png`, el frente entero
  achicado), llevada a 953 px. Camina con esas dos patas, que se turnan; pasta, huye cuando el lobo
  asoma cerca, y sigue atado: la soga va al cogote y no lo deja salir del círculo.
- **Lo único inventado del cordero** es el lomo que lo completa donde la tapa lo corta (arriba y a
  la izquierda), a aerógrafo, en los azules medidos de la tapa y del lado de la sombra, por debajo
  del recorte. **Los párpados** son elipses del color de la piel de arriba de cada ojo, medido en la
  tapa (`--bestia-*-parpado`), que bajan al parpadear.
- **El entorno sigue siendo inventado en la estética de las tapas** (`arte.ts`): las tiras de la
  contratapa de *Lobo suelto* y la pastura de *Cordero atado*. Los demás bichos del recinto siguen
  siendo ojos en lo oscuro.
- Los recortes pesan 150 kB y el monte, 330 kB. Son imágenes de las tapas, como el resto del
  collage del sitio (`D-14`: si llega un reclamo, se baja).

#### Abierto, sin trabar

- `T-440`: los demás recintos con el mismo criterio: si el bicho está en una tapa (la mosca, el
  perro de *Un baión*, Luzbelito, el bondi, el medallón de Momo), se recorta de ahí y se articula;
  si no, se inventa en la estética de su disco.
- `T-441`: con el lobo y el cordero ya recortados, sumar los eslabones de la cadena del lobo como
  piezas sueltas, para que se balanceen.

### Enmienda del 2026-10-16 (4): tres más de tapa — el perro, Luzbelito y Momo

Pedido del usuario: *"Elegí otras 3 bestias y continuá haciéndolas"*. Se eligieron con el criterio de
la tercera enmienda: bichos del bestiario que **tienen diseño real en una tapa**, para recortarlos y
no inventarlos.

- **"Ese perro que sigue allí"** (*Todo un palo*, de *Un baión*): el perro rojo de crayón de la tapa
  de *Un baión* (`RES-06`, `RES-22`), cortado en cabeza, mandíbula y fondo de boca. La tapa lo corta
  en el borde izquierdo, y así entra al baldío: por el borde. Sigue ahí, se asoma un poco más o
  menos, y de a ratos ladra abriendo la mandíbula. El baldío está en el violeta rayado a crayón de
  esa tapa, con los techos de chapa contra un farol.
- **Luzbelito**: la cabeza esculpida con la vela en la coronilla, de su tapa (`RES-06`), separada del
  fondo negro del óvalo por luminosidad. Está en su piedra en el infierno; la llama titila y el
  resplandor de la vela la sigue. **El fuego del infierno es la pincelada seca de la tapa de
  *Gulp!***, sin las letras y teñida de brasa: las llamas son pinceladas de Rocambole, no un dibujo.
- **Momo**: el medallón de *Momo Sampler*, que es la cara del rey del carnaval. Cuelga de un cordón
  en su templo, en el negro y la plata de esa tapa, bajo una guirnalda de focos; se mece, le pasa
  un brillo, y tocado gira como una moneda.
- **Los demás bichos de esos tres recintos** son ojos en lo oscuro, como en el monte: los gatos en
  los techos, los diablos con ojos rojos.
- El bocadillo dice las dos primeras líneas del verso cuando entran cortas: *"¿Cómo no sentirme así
  / Si ese perro sigue allí?"*.
- **Quedaron afuera, a propósito**: la mosca (en la tapa es chiquita y está pegada a las letras del
  rótulo, y recortada saldría sucia) y el bondi de *Último bondi* (la tapa es la banda, gente real).

#### Abierto, sin trabar

- `T-442`: la mosca, si aparece una imagen grande de la mosca de la tapa (la nota de `public/arte/`
  ya la pide); si no, inventada en la estética de *La mosca y la sopa*.
- `T-443`: los ocho recintos que quedan con figuras del mapa: el árbol, Cybersiberia, los astilleros,
  el bajo, la prisión, la mesa, el galpón y la ruta.

### Enmienda del 2026-10-16 (5): la pulida de UI/UX

Pedido del usuario: *"Hacele una pulida entera de UI/UX al bestiario"*. Se recorrió entero a 375 px y
a 1280 px, y se corrigió lo que se vio:

- **El bocadillo se iba de la pantalla** en las escenas de noche: se medía contra la escena entera y
  no contra lo que se ve después de correrla. Ahora se mide contra lo visible, la punta sigue al bicho
  aunque el bocadillo se corra, va abajo cuando arriba no entra, y dura ocho segundos en vez de cinco.
- **El perro arrancaba fuera de cuadro** en el teléfono: cada escena de noche arranca mirando a su
  protagonista (`data-foco`), y un rótulo seco avisa que se desliza de costado hasta que la gente lo hace.
- **En la compu las escenas de noche salen del renglón** (hasta 60rem) y entran enteras, sin correrse.
- **Los cinco de tapa se retratan con su recorte** en la ficha y en el índice, no con la figura del
  plano: el que tocó al perro en la escena ve al perro en la ficha.
- **El índice va en el orden del recorrido**, y cada recinto termina con "Volvé al plano".
- **Los rótulos del plano llegan a 44 px de toque**, y la barra de las escenas anchas va en la tinta.

### Enmienda del 2026-10-17 (6): el gordo Pierre, a pincel seco, en la Esquina del Sol inundada

Pedido del usuario, textual: *"hace otro ciclo sobre el bestiario redondo. Agrega otro personaje y
pulilo a fondo, se creativo que qeude como uno de rocambole."* La escribe el hilo principal en la rama
`ciclo-23/bestiario`, sobre `main` en `348ff26`.

- **Por qué Pierre.** Es el que el usuario pidió en el pedido que armó el bestiario (*"el gordo pier
  que tenga una botella y este en un lugar inundado con un vidrio roto"*), y el bajo era uno de los
  ocho recintos que seguían con las figuras del plano (`T-443`). No está en ninguna tapa, así que se
  inventa en la estética de su disco (`T-440`), que es *Gulp!* (1985).
- **La técnica es la de la tapa de *Gulp!*: pincel seco y fotocopia** (`lib/bestiario/pincel.ts`).
  Una pincelada son cerdas que siguen el recorrido del pincel, pegadas en mechones que se cargan y se
  secan juntos —eso deja las rayas largas de papel de la tapa, y no un picado parejo—, y la imprenta
  le pasa una fotocopia (`#xerox` en `aerografo.ts`) que corre el borde con ruido y lo deja duro.
  **Lo oscuro no es un contorno, es claroscuro**: en cada forma redonda (el cráneo, los cachetes, la
  nariz, la papada, la panza) la sombra es la medialuna del lado contrario a la luz, pintada con
  pasadas que le dan la vuelta a la forma (`volumen`). La luz entra por el vidrio roto. La primera
  prueba, a contorno, salió de dibujito; la que quedó es la segunda.
- **Pierre es un títere de papel**: pintado, recortado a tijera en seis piezas (cuerpo, cabeza, boca,
  mandíbula, brazo y antebrazo con la botella) y articulado. El canto del papel se dibuja solo donde
  se ve: donde una pieza tapa a otra no queda una costura cruzándole la cara. Los colores son los de
  *Gulp!*: el negro, la crema del papel, el rojo de las letras corrido sobre el amarillo (la nariz de
  vino, los cachetes, la corbata) y el verde de la letra del frente, que es la botella.
- **Lo único de Pierre que sale de una tapa es la etiqueta de la botella**: el «gulp.» pegado en la
  contratapa del disco. La imprenta aprendió a meter una tapa de verdad adentro de lo que imprime
  (`href="tapa:<archivo>"` en `scripts/imprimir-bestiario.mjs`), y con eso se recorta.
- **El bajo es la noche de la Esquina del Sol** (`RES-340`), con la ropa de *Un baión* (`D-19`): la
  pared es el crayón azul de la contratapa de ese disco, la tapa misma llevada a lo oscuro, y el agua
  es el mismo crayón, el pedazo sin letras, aplastado y espejado. La puerta deja ver la calle con el
  farol por un agujero despatarrado; por ahí entra el agua, que cae por la puerta, y afuera llueve. En
  el escenario, el bafle, el pie del micrófono con el cable que se va al agua y el bombo con un sol
  pintado: la banda tocó igual. Adelante flotan un bote dado vuelta, una silla y una botella vacía.
- **Pierre está metido hasta la panza**: el agua de adelante es la misma imagen del agua, cortada
  donde lo toca, así le tapa la panza de abajo sin costura. **Y se refleja**: una copia viva
  (`<use>`) dada vuelta y cortada en tiras, que hace todo lo que hace él.
- **Vive**: flota con el agua y respira; cada tanto se empina la botella (el brazo se dobla en el codo
  y el pico le llega a la boca: un test lo mide) o se ríe de algo que se acordó. **Tocado, se ríe a
  carcajadas hasta que tose**, que es lo que dice la letra. Cuando se sacude, la panza le hace ondas en
  el agua. En el teléfono el bocadillo le cuelga de la papada, para no taparle la cara.
- **Los demás del bajo son ojos en lo oscuro**, como en los otros recintos de noche; los que están en
  el agua llevan su reflejo. El amorcito que mordió el vidrio mira desde la ventana de al lado, rota
  también.
- **La estampa de Pierre dice qué es del dibujo**: la botella y la cara no salen de la letra ni de una
  foto (Pierre es una persona; el dibujo no la retrata). La etiqueta sí es de verdad.
- Las diez piezas nuevas pesan 268 kB.

#### La pulida que vino con la vuelta: la isla ya no se lleva el dibujo

Desde la quinta vuelta la isla importaba `escenas.ts` para leer dónde iban Luzbelito y Momo, y
`escenas.ts` arrastra `titeres.ts` y `arte.ts`: el teléfono corría el aerógrafo entero de los cinco
recintos al abrir la página para no usar nada (la isla pesaba 33,6 kB). La geometría de los recintos
de noche se pasó a `rig.ts`, que son números; con Pierre adentro la isla pesa 22,1 kB.
`bestiario.test.ts` sigue los imports de la isla de punta a punta y falla si vuelve a alcanzar un
módulo que dibuja.

#### Abierto, sin trabar

- Sin tareas nuevas. Siguen `T-431` (que `contenido` lea la estampa nueva de Pierre), `T-435` (las
  tintas nuevas, `--bestia-pierre-*` y `--entorno-bajo-*`, al lienzo: se cargaron primero en
  `tokens.css`, como las demás del bestiario), `T-437` y `T-439` (los cuadros por segundo en un
  teléfono de verdad: el reflejo con máscara es la capa más cara del bestiario, y con el panel del
  navegador oculto no se pudo medir) y `T-443`, que baja a siete recintos.
- Para el próximo inventado de *Gulp!* (Barbazul, el que no se cayó del cielo) la técnica ya está:
  `pincel.ts`.

### Enmienda del 2026-10-18 (7): el camino con cruces, empezando por el monte y la pastura

Pedido del usuario, en dos tiempos. Primero, textual: *"Me gustaria que los diferentes entornos esten
conectados y sea todo mas inmersivo en el bestiario. Quiero que sea una aventura scrolleable, que
vayan apareciendo los personajes y puedas elegir con flechas a donde ir y scrolleando avanzas o asi.
Investiga como hacer esto o diferentes formas de lograr mi deseo."* Se investigaron cinco caminos (la
bajada continua, el cuarto por cuarto con flechas, el mundo entero con cámara libre, un juego de
plataformas con `kaplay` y el camino que camina de costado) y se le mostró una maqueta. Eligió,
textual: *"Dale con el camino con cruces: una página por región, scroll que camina de costado y
flechas en el cruce. Arrancá por el monte y la pastura como prueba."* La escribe el hilo principal en
la rama `bestiario/camino-con-cruces`, sobre `main` en `159b1bc`. **Se escribió como novena**
porque el drácula y la carga de a una, de `ciclo-24/bestiario`, ya se habían escrito como séptima y
octava; **se renumeró a séptima al integrar**, porque esta llegó antes a `main` (PR #54). Las de
`ciclo-24/bestiario` pasan a octava y novena cuando entren, como dice `integrar.md`.

- **Una página por región** (`/redondopedia/bestiario/el-monte/`, `/la-pastura/`;
  `pages/redondopedia/bestiario/[region].astro`). Cada región que tiene su tramo en
  `lib/bestiario/camino.ts` es una página. El plano redondo y los recintos siguen donde estaban; el
  recinto del monte suma una puerta, "Entrá caminando".
- **Bajar es caminar.** La escena queda pegada a la pantalla mientras su sección pasa, y la isla
  (`scripts/camino.ts`) corre cada capa a su velocidad: lo lejano a 0,45, el piso con los bichos a la
  par del dedo, lo de adelante a 1,3. La sección mide de alto lo que hay que caminar: **un píxel de
  bajar es un píxel de caminar**. No se secuestra el scroll: la página baja como baja siempre, con su
  inercia y su barra, y la isla solo lee dónde está.
- **Los bichos aparecen al llegar.** Los ojos de lo oscuro se encienden cuando entran a la vista. El
  lobo suelto, en su monte, asoma desde atrás del borde del piso cuando lo tenés cerca, te sigue con la
  cabeza mientras pasás y se hunde cuando te alejás. En la pastura viven el lobo y el cordero como en
  su recinto: la lógica pasó a `scripts/bestiario/pastura.ts`, que comparten las dos islas, y el claro
  va corrido adentro del piso largo con las mismas coordenadas de `rig.ts`.
- **El cruce, al final de cada camino**: un cartel de papel por región vecina (`vecinas` en el JSON),
  con el borde en la tinta de su disco y **la flecha para el lado donde queda en el plano redondo**.
  Las que todavía no se caminan llevan a su recinto, con el borde cortado y el sello "EN EL PLANO".
  Antes de llegar, el cruce se anuncia: al final del monte se ve la luz naranja de la pastura entre los
  árboles, y al salir del claro, la vela de la mesa servida. Al pasar de una región a otra, la página
  cambia con el tránsito de todo el sitio (`ADR-03`); no se agregó una adhesión ni un nombre de tránsito.
- **El arte es el mismo monte, largo** (`lib/bestiario/arte-camino.ts`): las tiras de *Lobo suelto* y
  la pastura de *Cordero atado*, a lo largo de 2400 unidades. Lo lejano y lo de adelante los comparten
  los dos tramos, porque la pastura es un claro del monte: el que pasa de uno al otro sigue viendo los
  mismos árboles, y la segunda página carga del caché. Para apoyar el claro sin arrastrar el piso del
  recinto, `arte.ts` separa `claroDeLaPastura()` de `monteCerca()` (el recinto se imprime igual). Las
  cuatro piezas pesan 567 kB y cada página carga tres.
- **Una sola ficha**: la del índice pasó a `components/bestiario/FichaBestia.astro`, y la usan el
  bestiario y cada camino. Abajo de la escena va la lista de los que andan por ahí; el lobo, en la
  pastura, con el sello "DE PASO". La libreta es la misma: lo que anotás en un lado cuenta en el otro.

#### La capa de abajo alcanza sola (molinetes abiertos)

Sin JavaScript y con movimiento reducido, la escena es una tira que se corre de costado con el dedo,
como los recintos de noche: las capas van juntas, los ojos y el cruce están a la vista, y el lobo y el
cordero quedan en una pose quieta que trae el HTML. Por eso lo lejano mide lo mismo que el piso,
aunque su velocidad pida menos: si no, al final quedaba la noche vacía. Para el teclado, un salto
directo al cruce, y lo que recibe el foco adentro de la escena se trae a la vista.

#### El movimiento

Lo que se mueve con el dedo no es animación: es la escena siguiendo al scroll, y con movimiento
reducido no pasa. Lo que aparece solo (los ojos, el cruce) aparece con opacidad sobre
`--duracion-umbral`, que el corte lleva a cero. Sigue valiendo la excepción de la segunda vuelta: los
bichos se mueven adentro de las escenas, solo lo que se ve.

#### Abierto, sin trabar

- `T-470`: los tramos de las otras regiones, uno por ráfaga. La sesión de los fondos
  (`bestiario/fondos-rocambole`) arma el arte de seis entornos con funciones que reciben
  `(ancho, alto = 640)`, la geometría en `rig-entornos.ts` y una `luzQueAsoma(region, x, y)` para el
  final de los pisos vecinos, siguiendo la especificación de esta enmienda. Cada tramo nuevo suma sus
  tres piezas en `arte-camino.ts` y su entrada en `CAMINOS`.
- `T-471`: probarlo en un teléfono de verdad, gama baja e iPhone: los cuadros por segundo con tres capas
  de ~3000 px y `will-change`, y la escena pegada con `100svh` y la barra de Safari.
- `T-472`: que `experiencia` escriba el flujo del camino (`UX-`) y decida si los rótulos del plano
  tienen que llevar al camino en vez de al recinto cuando la región ya se camina.
- `T-473`: el recinto del monte de la página del bestiario, sin JavaScript, dibuja al lobo y al cordero
  sin pose (enormes, en la esquina): el mismo defecto que el camino resolvió con la pose quieta en el
  HTML. Se arregla igual en `escena-monte.ts`.
- `T-474`: el cartel del cruce y la puerta "Entrá caminando" al lienzo (hoja 08, componentes). No
  trajeron tintas nuevas: todo sale de `tokens.css`.

### Enmienda del 2026-10-18 (8): el drácula con tacones, tallado, en la prisión de Barbazul

Pedido del usuario, textual, el mismo de la sexta vuelta: *"hace otro ciclo sobre el bestiario
redondo. Agrega otro personaje y pulilo a fondo, se creativo que qeude como uno de rocambole."* Le
llegó a dos sesiones; al ver que la otra ya había hecho a Pierre, el usuario eligió *"Otro más,
encima del #52"*. La escribe el hilo principal en la rama `ciclo-24/bestiario`, sacada de
`ciclo-23/bestiario` en `b30b481`. Se escribió como séptima enmienda y pasó a octava al integrar:
el camino con cruces (PR #54) llegó antes a `main` con la séptima (`integrar.md`).

- **Por qué él.** La prisión de Barbazul viste *Oktubre* (`D-19`), y de los diez que viven ahí el
  único que sale de un tema de ese disco es el drácula con tacones (*"Preso en mi ciudad"*). Así el
  personaje y su recinto comparten la técnica de la tapa, que en el bestiario todavía no estaba. No
  está en ninguna tapa: se inventa en esa estética (`T-440`).
- **La técnica es la de la gente de *Oktubre*: grabado** (`lib/bestiario/grabado.ts`). La plancha
  es negra y la luz se le saca a gubia: cada corte es una línea con ancho, que engorda donde pega la
  luz hasta juntarse con la de al lado (queda un plano blanco) y se afina hasta cortarse donde la
  forma se da vuelta (queda el negro). Los cortes no son paralelos de regla: dan la vuelta a la
  forma (`envolventes`), bajan por el cachete (`siguiendo`) o salen de un punto (`rayos`). La luz
  se aprieta (`apretada`): en la tapa casi no hay medio tono, y la raya queda para el paso de lo
  blanco a lo negro. La imprenta le pasa la gubia al filo de cada corte (`#gubia`) y deja motas de
  papel en el negro, como la tinta de una prensa a mano (`#motas`). La primera prueba de la cara
  salió rayada como una cebra, por exceso de medio tono; la que quedó es la cuarta.
- **Los colores son los de la tapa.** La plancha es `--fondo`; el blanco de la gente se midió en las
  caras del frente (`--bestia-dracula-papel`); lo de atrás del recinto se talla con el gris que
  Rocambole contó que agregó (`--disco-oktubre-apoyo`), y así el drácula, tallado en blanco, se
  despega de la pared sin un contorno. **El único color es el rojo de las banderas**, y él lo lleva
  adentro: la boca, el cuello alto de la capa por dentro y el forro.
- **Es un títere de papel de trece piezas**: la espalda de la capa con el cuello alto, las dos
  piernas con medias y tacos aguja, el vestido con el escote, la cabeza (con la boca y la mandíbula
  adentro, como Pierre), las dos mitades negras de la capa, los dos forros, la mano de uñas largas
  que cierra la capa sobre el pecho y los dos mechones que caen encima. **La capa se abre como dos
  puertas de papel**: cada mitad negra se achica contra su hombro hasta quedar de canto, y del otro
  lado se despliega el forro, que es un ala de murciélago roja con el brazo levantado y la mano que
  tira del borde. Abierta, la capa es una bandera.
- **La prisión es un pasillo de celdas tallado**, visto de frente: hiladas de ladrillo, rejas de
  celda (en blanco las de adelante, en gris las del fondo), el charco de luz de la ventana en el piso
  con la sombra de cada barrote, un foco pelado, la jaulita del pajarito del Lavi-rap colgada del
  techo, la puerta de Barbazul con su manojo de llaves y la garita de la guardia. Adelante, la jaula
  de la fiera más fiera, abierta y vacía, con la cadena rota y un hueso.
- **Lo que sale de una tapa de verdad es la calle**: por la ventana enrejada del fondo se ve la
  gente de la tapa de *Oktubre*, y sus cinco banderas flamean afuera. Es *"Preso en mi ciudad"*
  dibujado sin dibujar nada: el preso mira la ciudad por la reja. La imprenta mete la tapa entera y
  la parte con dos filtros nuevos: a la calle le saca el rojo (`#sin-rojo`), y cada bandera es lo
  rojo de la tapa recortado por su polígono (`#solo-rojo`), así flamean sin quedar dobles. Son
  imágenes de la tapa, como el resto del collage del sitio (`D-14`: si llega un reclamo, se baja).
- **Vive.** Taconea por el pasillo: camina un tramo, se para, y cada taco que apoya suena con dos
  cortes blancos en el piso. Quieta, a veces se acomoda la capa (asoma el rojo) y a veces mira para
  la ventana. Mira siempre con los ojos a media asta (`entornados`). **Tocada, abre la capa**, echa
  la cabeza para atrás, abre la boca con los colmillos y entorna los ojos, y afuera las banderas
  flamean más fuerte. **La jaula vacía se toca aunque no tenga a nadie** (la estampa ya decía que a
  la fiera la estás buscando vos): la puerta chirría y va y viene. Los demás del recinto son ojos en
  lo oscuro, como en los otros recintos de noche: Barbazul en su puerta, la guardia en la garita, el
  pichón en el alféizar, el pajarito en su jaula.
- **La estampa del drácula dice qué es del dibujo**: la capa y la cara no salen de la letra; la
  gente y las banderas de la ventana sí son de verdad. La ficha lo retrata con la capa abierta.
- **Pulida de la vuelta.** La escala la decidió el navegador: a 0,94 era más alta que las puertas de
  las celdas y quedó en 0,8. La cara se apretó a planos (los ojos redondos le daban cara de asustada;
  ahora el párpado pesa y las cejas bajan en V). El foco se corrió a la derecha porque le quedaba de
  aureola. El fondo pasó de 215 kB a 118 kB: los planos de atrás van sin motas, que lejos no se ven
  y pesan mucho, y se imprime un poco más comprimido (`calidad` en `Pieza`, nuevo). Las 23 piezas
  nuevas pesan 385 kB.
- **Lo que vigila `bestiario.test.ts`**: que el drácula tenga cada parte que mueve la isla, con su
  imagen y su bisagra en el hombro; que el forro arranque plegado (sin la isla, la capa está
  cerrada); que la prisión tenga a sus diez y que la jaula de la fiera no tenga ojos; que el
  drácula camine por el piso del pasillo sin meterse en la jaula; que la calle y las banderas sean
  la tapa de *Oktubre*, con cada asta adentro de la ventana; que la talla salga igual en cada
  impresión y no corte nada donde no hay luz; y que la isla no se lleve `grabado.ts` ni
  `arte-prision.ts` al teléfono (pesa 26,1 kB, 4 más que con Pierre).

#### Abierto, sin trabar

- `T-444`: Barbazul, el dueño de la prisión, que hoy es un par de ojos en su puerta. Su tema es de
  *Gulp!*: puede ir a pincel seco (`pincel.ts`) como Pierre, o tallado como su recinto
  (`grabado.ts`); que lo decida la vuelta que lo haga.
- `T-445`: el bestiario baja cerca de 1,8 MB de imágenes de una al abrir la página, y con cada
  recinto nuevo crece. Diferir la carga de las escenas de noche hasta que el recinto se acerca, sin
  romper la página sin JavaScript. Es la mitad de `T-439` que se puede hacer sin un teléfono.
- Siguen `T-431` (que `contenido` lea la estampa nueva), `T-435` (`--bestia-dracula-papel` al
  lienzo), `T-437`/`T-439` (cuadros por segundo en un teléfono de verdad: con el panel del navegador
  oculto el navegador frena los cuadros, y la animación se vio con movimiento reducido simulado) y
  `T-443`, que baja a seis recintos.

### Enmienda del 2026-10-18 (9): lo que pesa llega cuando se acerca (`T-445`)

Pedido del usuario: que la tarea `T-445`, propuesta al cerrar la vuelta del drácula, se hiciera en
la misma sesión (*"Do this task here"*). La escribe el hilo principal en `ciclo-24/bestiario`, encima
de la octava vuelta. Se escribió como octava enmienda y pasó a novena al integrar, por la misma razón.

- **Lo que pasaba.** Cada recinto de noche y cada retrato de un títere son un SVG con `<image>` que
  apuntan a las piezas impresas, y el navegador las baja apenas carga la página. Medido en el HTML
  construido el 2026-10-18: **59 imágenes, 1673 kB**, antes de que la gente vea el plano. El índice
  no ayudaba: sus retratos (`retrato()`) usan las mismas piezas que las escenas, así que diferir
  solo las escenas no alcanzaba.
- **Lo que se hizo: cada escena y cada retrato esperan en un `<noscript>`** (`lib/bestiario/carga.ts`,
  `enEspera`). Adentro va el SVG entero; afuera, un SVG vacío con la misma clase y la misma caja que
  le guarda el lugar (`data-espera`). Con JavaScript, lo de adentro de un `<noscript>` es texto: no se
  dibuja ni baja nada. La isla lo pasa a SVG (`materializar`) cuando el recinto o la ficha quedan a una
  pantalla y media (`IntersectionObserver` de `150%`), y lo pone en el lugar del vacío, que ya medía lo
  mismo: la página no salta. El armado de cada recinto (su controlador, el foco, las anotadas) pasó a
  `montar()`, que corre en ese momento. Una ficha que se abre en la hoja antes de que su lugar en el
  índice se haya armado se arma en la copia.
- **Sin JavaScript se ve todo, igual que antes, y no hay nada repetido**: el `<noscript>` se dibuja
  como siempre y una regla que solo existe sin JavaScript (`SIN_ISLA`) esconde los vacíos. Se
  descartó poner la ruta en un atributo y que la isla la pase a `href`: sin JavaScript las escenas
  quedaban negras. También se descartó tener cada escena dos veces, una diferida y otra en un `<noscript>`:
  pesaba en el HTML de todos y repetía los `id` de los recortes.
- **Lo que no espera**: los recintos que no piden piezas (los de figuritas del plano) salen tal cual,
  y el plano redondo de arriba es vector.
- **Medido después.** En el HTML construido, la página no pide ninguna pieza de entrada, y las 59
  esperan en 20 `<noscript>` (6 escenas y los 14 retratos del índice). En el navegador del panel, a
  375 px y arriba de todo, baja solo el monte con el lobo y el cordero: **10 piezas, 466 kB, un 72 %
  menos**. Al bajar hasta la prisión se arman ella y sus dos vecinas (el baldío y el infierno); en el
  índice, los retratos que quedan cerca. La isla pesa 27,3 kB (1,2 más).
- **Una cosa aprendida en el navegador, que vale para probar**: con el panel del navegador oculto, el
  navegador no pinta, y un `IntersectionObserver` no avisa nada (tampoco uno nuevo hecho a mano). Una
  captura de pantalla fuerza el pintado, y ahí se arma lo que estaba cerca.
- **Lo que vigila `bestiario.test.ts`**: que el vacío no pida ni una pieza y mida lo mismo que el de
  verdad; que el de verdad esté entero en el `<noscript>`; que lo que no pide piezas no espere; y que la
  página no vuelva a dibujar de entrada una escena o un retrato, y que la isla arme lo que espera al
  montar un recinto y al copiar una ficha a la hoja.

#### Abierto, sin trabar

- **`T-445` queda hecha.** De `T-439` queda la mitad que necesita un teléfono: los cuadros por
  segundo y la memoria con varios recintos armados a la vez.
- Cuando entren los recintos nuevos de `bestiario/fondos-rocambole`, sus escenas tienen que pasar por
  `enEspera` como las demás: si llegan con `set:html={rc.svg}`, la prueba de la página falla.
- **Al integrar, con el camino ya en `main`**: la ficha se mudó a `FichaBestia.astro`, que comparte la
  página del camino. Los retratos esperan solo cuando la página lo pide (`espera`), y lo pide la del
  bestiario: el camino ya dibuja de entrada al lobo y al cordero que retrata, así que ahí diferirlos no
  ahorraba nada y le hubiera pedido a su isla armarlos.

### Enmienda del 2026-10-18 (10): los seis entornos, cada uno en la tapa de su disco

Pedido del usuario, textual: *"Armá un fondo bien rocambole para cada uno de los entornos del bestiario
redondo [...] un entorno adecuado para cada parte del mapa. Si ya tiene un entorno hecho bien buscá cómo
mejorarlo."* Y a mitad de camino: *"ahora el bestiario es una especie de aventura scrolleable. Que tus
fondos lo tengan en cuenta."* La escribe el hilo principal en la rama `bestiario/fondos-rocambole`, sobre
`main` en `159b1bc`, en paralelo con el drácula (`ciclo-24/bestiario`, que hizo la prisión) y el camino
con cruces (`bestiario/camino-con-cruces`). Por eso la prisión no está acá. Es la décima porque el camino entró
a `main` como la (7) (PR #54), y el drácula y la carga de a una como la (8) y la (9) (PR #56).

- **Cierra `T-443`**: los seis recintos que seguían con las figuras del plano pasan a ser de noche,
  pintados a aerógrafo en tres capas (`lib/bestiario/arte-entornos.ts`). Cada uno viste la tapa de su
  disco (`D-19`), con los colores medidos con k-medias sobre las tapas reales de
  `Docs/INVESTIGACION/TapasDiscos/` (los `--entorno-*` nuevos de `tokens.css`):
  - **El galpón** es la noche de *En directo*: la luz roja que revienta arriba a la derecha, la gente
    impresa en trama de puntos, de espaldas, con una bengala, y en el tablado la silla vacía bajo el
    seguidor, la fuente de buñuelos y la bestia pop, encorvada y con lentejuelas. De fondo cuelga un disco.
  - **El árbol del gran bonete** es *Luzbelito*: la llanura roja con huevos de plata bajo el cielo violeta
    del interior del disco, y el árbol hecho del mármol verde del frente. Del marco de cobre de la tapa,
    colgado vacío de una rama, se ve otra noche, con luna.
  - **Cybersiberia** es *Último bondi*: el cielo es la chapa remachada de la tapa, con las pistas de
    circuito en relieve, y la tele es el ojo de buey, prendida en la nieve, con el Alien Duce adentro. La
    fila de agujeros de la tapa son los puntos que se come el pac-man. **Nieva** (una animación en bucle,
    `nevar`, que se apaga con movimiento reducido como la mosca).
  - **Los astilleros** son la contratapa del disco 2 de *Cordero atado*: tiza azul y espirales sobre lo
    oscuro, los containers en el naranja del frente, y la luz de un farol de sodio.
  - **La mesa** es *La mosca y la sopa*: un collage de papel rasgado sobre el rojo de la tapa. La foto del
    escenario del frente tiene su seguidor, que se escapa de la foto y cae en la olla de la contratapa. Por
    la ventana se ve la pastura. **La mosca queda pintada acá** (`T-442`, en su estética).
  - **La ruta** es el surco del disco: el asfalto es vinilo, y en el horizonte se recorta el mundo redondo
    entero, cada región con su luz. Los cuatro fierros pasan pintados —el último bondi de chapa remachada
    con ojos de buey por ventanillas, la Mariposa Pontiac con alas, el camión del héroe del whisky y el
    toxi-taxi con su sombra atrás— y lo que espera en la banquina se queda quieto.
- **Los bichos siguen el régimen de los recintos de noche**: los que miran desde lo oscuro son ojos, y los
  que no tienen ojos —una cosa, como la silla, la tele o el balde de almejas, o uno que se ve de
  espaldas— se tocan donde están pintados (`cosa()` en `escenas-entornos.ts`). Cada uno tiene su silueta
  pintada debajo de los ojos, para que no floten.
- **Para el camino** (la aventura que se camina de costado): cada capa es una función de `(ancho, alto)`
  que siembra todo el ancho de una vez, lo lejano es ambiente y los hitos van en el piso, y la geometría
  vive en `rig-entornos.ts`, que son números. `luzQueAsoma(región, x, y)` pinta la luz de cada entorno
  para anunciarlo desde el vecino. El recinto imprime las capas a 900; las largas las suma el camino
  cuando arme cada tramo. Un test las arma a 1850, 2400 y 3036 sin imprimirlas.
- **Mejora de dos que ya estaban**: el infierno encantador tenía la mitad de abajo vacía y ahora es un
  salón de baile, con piso de damero en perspectiva que devuelve el fuego de *Gulp!*; el templo de Momo
  tiene serpentinas colgando de la guirnalda y papel picado en el piso, en la plata y el oro de *Momo
  Sampler*.
- **La ruta de papel del plano** (`dibujarRuta` en `mapa.ts`) se borró: ya no la usaba nadie.
- Las 23 piezas nuevas pesan 2,5 MB: lo lejano a 2 por unidad y lo transparente a 1,5, que con alfa pesa
  el doble y en un teléfono no se distingue.

#### Abierto, sin trabar

- Sin tareas nuevas. `T-435` suma las tintas nuevas al lienzo; `T-437` y `T-439` (los cuadros por segundo en
  un teléfono de verdad) ahora incluyen la nieve.

### Enmienda del 2026-10-18 (11): Barbazul, tallado, con la barba de otra plancha

Pedido del usuario, textual, el de la sexta y la octava enmienda: *"hace otro ciclo sobre el bestiario
redondo. Agrega otro personaje y pulilo a fondo, se creativo que qeude como uno de rocambole."* La
escribe el hilo principal en la rama `ciclo-25/bestiario`, sacada de `ciclo-24/bestiario` (PR #56) en
`82c4453`, como la vuelta anterior se sacó de la suya, y con `origin/main` adentro en `46d36d1`. **El
número:** en `main` la (7) es el camino con cruces, la (8) y la (9) son el drácula y la carga de a una,
y la (10), los seis entornos (PR #57); esta es la (11). Si otra rama llega antes con la (11), se
renumera esta al integrar (`integrar.md`).

- **Por qué él.** Era `T-444`: el dueño de la prisión seguía siendo un par de ojos en su puerta, y la
  octava enmienda dejó dicho que lo decidiera la vuelta que lo hiciera. Vive en la prisión, que no
  tocaba ninguna de las otras sesiones abiertas del bestiario (los entornos son de otros seis recintos).
- **Tallado, como su casa.** Su tema es de *Gulp!*, pero la prisión viste *Oktubre* (`D-19`) y él es
  el dueño: está tallado en la misma madera (`grabado.ts`, `arte-barbazul.ts`). La vara es **el barbudo
  de la contratapa de *Oktubre***: el pelo largo partido al medio, las cuencas hondas, las arrugas de
  la frente cortadas a gubia, las hebras largas. La luz le viene del foco del pasillo, a su derecha, y
  la mitad de la izquierda queda en lo negro. La cabeza se dibuja a su medida y se agranda un cuarto
  (`agranda`), porque a la medida del cuerpo se perdía.
- **La barba es otra plancha.** En la prisión no hay más color que el rojo de las banderas. La barba
  de Barbazul se imprime aparte, entintada de azul (`--bestia-barbazul-azul`, inventado: en *Oktubre*
  no hay azul, lo pide el nombre) y **corrida de registro**: lo tallado de la barba sale azul, y del
  lado donde se corrió la plancha asoma un filo azul afuera del negro. Es el error de imprenta de las
  letras de *Gulp!* (`corrido`, en `pincel.ts`), hecho con gubia. La primera prueba corría la plancha
  para arriba y le dibujaba una raya azul sobre el bigote; quedó corrida a la derecha.
- **Es un títere de ocho piezas**: la levita cruzada con los zapatos de punta, la cabeza, la barba
  (que cuelga de la cara), cada brazo en dos tramos y el manojo de llaves, que cuelga del puño. Las
  pupilas y los párpados no están impresos: son de la página, porque la isla los mueve.
- **Te recibe.** Barbazul está adelante a la izquierda, en la entrada del pasillo, delante del
  drácula y detrás de la columna: es lo primero que se ve, y en el teléfono la escena arranca con él
  entero. Respira; mira al drácula cuando taconea, y de a ratos te mira a vos; se alisa la barba con
  la mano (un brazo de dos tramos que alcanza la barba de verdad, sin que el codo salte de una solución
  a otra), o sacude el manojo. **La barba y el manojo cuelgan**: llegan tarde a cada movimiento y se
  mecen, con un resorte.
- **Tocado, hace la reverencia del anfitrión** (*"Esta vez, por fin, la prisión / te va a gustar"*):
  cabecea, se lleva la mano al pecho y con la otra te abre el paso, manojo en mano, mirándote por
  debajo de las cejas. **Al fondo, su puerta se entreabre sola**: del cuarto sale el rojo de las
  banderas y la luz corre por el piso en diagonal hasta sus pies, como una alfombra. Lo que hay adentro
  no se dibuja. La puerta se cierra antes de que él se enderece; y si el drácula está quieto, se da
  vuelta a mirarlo. La primera prueba derramaba la luz derecho para adelante, y el drácula, que camina
  por ahí, la tapaba casi siempre.
- **La llave chiquita del manojo tiene la mancha**: es la del cuento de Perrault, no la de la letra, y
  la estampa lo dice. Las llaves ya no cuelgan del clavo de la pared, al lado de la puerta: el clavo
  quedó vacío.
- **Se acomodó la prisión**: el drácula camina desde `x` 296 (antes 196), para no taparle la cara; la
  jaulita del pajarito y los ojos del reo y del esclavo se corrieron para no quedar detrás de él.
- Las diez piezas nuevas pesan 224 kB y esperan en el `<noscript>` de la prisión como las demás. La
  isla pasa de 27,3 a 31,3 kB.
- **Lo que vigila `bestiario.test.ts`**: que Barbazul tenga cada parte que mueve la isla, con su imagen
  y cada pivote adentro de su pieza; que la mano alcance la barba y el pecho; que el azul sea solo de la
  barba, corrido, con su token; que el manojo tenga una sola mancha roja; que entre entero en la escena
  sin meterse en la jaula y que el drácula no le tape la cara; que la puerta arranque cerrada y su luz
  llegue a sus pies; y que la isla no se lleve `arte-barbazul.ts`.

#### Abierto, sin trabar

- **`T-444` queda hecha.** Sin tareas nuevas. Siguen `T-431` (que `contenido` lea la estampa de
  Barbazul), `T-435` (`--bestia-barbazul-azul` al lienzo, cargado primero en `tokens.css` como las
  demás del bestiario) y `T-437`/`T-439`: la animación se vio con movimiento reducido simulado, porque
  con el panel del navegador oculto el navegador casi no avanza cuadros.

### Enmienda del 2026-10-18 (12): el negro Atila, a aerógrafo, en la medianera del baldío

Pedido del usuario, textual: *"Hace a El negro Atila para el bestiario redondo, diseñalo como rocambole,
integra todo, que tenga sentido y detalles bien redondos, se creativo, chisotos y acido"*. La escribe el hilo
principal en la rama `bestiario/negro-atila`, sobre `main` en `45777d4`, con `main` adentro en `46d36d1` (los
seis entornos, PR #57). Es la duodécima porque la (11) la tiene reservada Barbazul (`bestiario-25`); si
alguna entra antes con este número, se renumera al integrar, como dice `integrar.md`.

- **Por qué el Atila.** Es uno de los 27 que el usuario puso primero a diseño (`HILO-para-bestiario-prioridad-de-figuras`),
  y su fondo, el baldío, ya estaba. No está en ninguna tapa: se inventa en la de su disco (`T-440`), que es
  *Lobo suelto* (1993; el tema es la pista 2).
- **La técnica es la de esa tapa: aerógrafo en sepia** (`lib/bestiario/arte-atila.ts`, con las tintas
  `--bestia-lobo-*` que ya existían: no suma tokens). La cara va partida en una mitad de luz y otra hundida
  en sombra, como la del lobo; el ojo de la luz es grande, ojeroso y de iris humano, y el de la sombra,
  chico y amarillo. La bufanda va acanalada como el pecho del lobo, y el cuello levantado del gabán abre en
  punta, como sus orejas. El canto que da al farol lleva la luz lila del baldío: es un recorte de *Lobo
  suelto* pegado en la noche de *Un baión*.
- **Lo que sale de la letra**: el gabán donde se hunde (la cabeza baja detrás del cuello), el frío
  masticado (masca, y le sale vaho), el metálico brillo del bolsillo (se escapa cada tanto), el olfato del
  ratón (del gato matón no pasa: lo huele y se vuelve) y el ladrón al que nunca atrapan.
- **Lo que agrega el dibujo, y la estampa lo dice**: cada tanto barre los techos la sirena de la cana, una
  luz roja de ocasión que falla. Él se tira del otro lado de la medianera (lo que baja del canto del muro no
  se ve: `atila-pared`), y lo delata el vaho, que va afuera del recorte y sube igual. Después asoman el funyi
  y los ojos, miran para los dos lados, y vuelve. **Tocado, abre el gabán como un vendedor de vereda**, con
  las dos hojas que giran en la costura como la capa del drácula. En el forro tiene relojes, cucharitas,
  una llave, un eslabón de la cadena del lobo (por algo anda suelto), la dentadura del caníbal desdentado
  (por eso enseña a masticar sin dientes) y la sirena de la cana, que se prende (por eso compró matraca
  nueva, de ocasión). Y guiña. La ficha lo retrata así, abierto.
- **En los techos de la derecha, un tanque de agua** en el crayón del baldío. El gato que llamás con
  silbidos mira desde ahí.
- **Lo que se cuenta: tres testimonios del memoir** (`RES-21`, p. 321, cotejados con `pdftotext`): que el
  tema es una declaración de amor a los perejiles que iban a ver a la banda y que Atila es una invención;
  que hay gente que se calza el saco del personaje para tener más levante, como pasó con el Negro Cañón; y
  que la batería electrónica sonó rudimentaria y todavía le duele.
- **La isla no se lleva el dibujo**: la geometría vive en `rig.ts` (`ATILA`, `ATILA_ARMADO`) y la conducta en
  `scripts/bestiario/atila.ts`, aparte, como la pastura; la isla del bestiario solo lo arma en el recinto del
  perro. Lo compartido se tocó lo mínimo, porque otras sesiones están haciendo personajes al mismo tiempo.
- **El baldío arranca mirando entre el perro y el Atila** (`foco` 470): en el teléfono entran los dos.
- Las 17 piezas nuevas pesan 117 kB (119.572 bytes).

#### Cómo se verificó

`bestiario.test.ts` suma tres pruebas: el títere entero con sus bisagras, que escondido no se le ve ni el
funyi y asomado sí los ojos, y que lo que se llevó es de bestias que existen. La conducta se corrió en Node
contra un DOM de juguete, un minuto: mientras pasa la luz estuvo escondido el 100 % de los cuadros, caminó
entre 471 y 693, y al tocarlo abrió el forro y lo volvió a cerrar. En el navegador del panel, a 375 px: la
escena arranca con él a la vista, el bocadillo dice el verso colgado sobre la pared y la ficha lo muestra
con el gabán abierto. **El panel estuvo oculto**, así que la animación no se vio correr: eso queda para `T-480`.

#### Abierto, sin trabar

- `T-480`: ver al Atila animado con el panel visible o en un teléfono: el paso por la medianera, la sirena
  que barre, el vaho que lo delata y el gabán que se abre.
- Siguen `T-431` (que `contenido` lea la estampa y los testimonios nuevos) y `T-437`/`T-439` (los cuadros por
  segundo: el baldío suma una luz con `mix-blend-mode`).

### Enmienda del 2026-10-18 (13): la vaca cubana, a plumín, con la tele hecha satélite

Pedido del usuario, textual: *"Hace otro ciclo sobre el bestiario redondo. Agrega otro personaje y
pulilo a fondo, se creativo que qeude como uno de rocambole."* Y, con Limón tomado por otra sesión:
*"hace la vaca cubana"*. La escribe el hilo principal en la rama `ciclo-26/bestiario`, sobre `main` en
`c1355e0`, y junta `main` en `46d36d1` (#56 y #57 adentro). Se escribió como **duodécima**, porque la (11)
es de Barbazul, que todavía no entró, y **se renumeró a decimotercera** al juntar `main` en `352ef3a`: el negro
Atila (#60) llegó antes con la (12). Si llega antes otra, se renumera otra vez (`integrar.md`).

- **Por qué la vaca.** Era de la lista que el usuario pasó a diseño detallado
  (`Docs/SUGERENCIAS/HILO-para-bestiario-prioridad-de-figuras.md`) y su fondo ya estaba: la pastura.
  No está en ninguna tapa, así que se inventa en la estética de su disco (`T-440`). **El disco es
  *Un baión para el ojo idiota* (1988)**, pista 3, no *Cordero atado*: vive en la pastura del cordero
  pero viste otro disco, como Pierre viste *Gulp!* en la sala de *Un baión*.
- **La historia la cuenta el Indio** (`RES-360`): en el memoir dice que el tema viene de una cinta
  grabada en Valeria con un balde de plástico, y que *"a la pobre vaca le cayó encima un pedazo de
  satélite… ¡y la mató!"*. Pasó: el 30 de noviembre de 1960 un Thor-Ablestar se destruyó en vuelo y
  los restos cayeron en Cuba; un memo del Departamento de Estado de 1961 exceptúa de las víctimas,
  *según se informó*, a una vaca cubana. El funeral, el nombre Rufina y la indemnización circulan sin
  papel, y van como leyenda.
- **La técnica es la del frente de *Un baión*: plumín sobre aguada** (`lib/bestiario/plumin.ts`). La
  tele de la tapa está lavada en naranja, rojo y amarillo y raspada con rayas de tinta paralelas;
  la luz que larga es lila con garabatos en zigzag. Eso es la vaca: un contorno nervioso que se
  repasa y se pasa de largo en las esquinas, el raspado en tres pasadas que se aprietan hacia la
  panza (todas combadas para el mismo lado, que es lo que la redondea), las manchas llenas del
  garabato del fondo de la tapa. Las tintas se midieron en la tapa (`--bestia-vaca-*`): el cuero es
  la luz de la tele, las manchas el violeta del fondo, el rojo del perro en lo hondo, la ubre y el
  hocico en el rosa del muñeco. La luz le viene de dos lados: fría del cielo en el lomo, y el
  naranja de la pastura que le sube por la panza. Se le notan la cadera y las costillas.
- **Lleva cencerro**, colgado de una correa al pie del pescuezo, porque desde `D-76` es lo que suena
  cuando la tocan en el camino (`sonido.ts`). Se sumó al juntar `main` con el #59.
- **El ojo es humano**, como los que Rocambole les pone a los animales: párpado pesado, iris ocre,
  y vivo (el blanco y la pupila se dibujan en la página), para que siga al satélite.
- **El cielo es el chiste, y es del dibujo**: por arriba cruza la tele de la tapa hecha satélite,
  con las patas largas de la tele como las antenas de un Sputnik y la pantalla titilando. Lo que
  cae prendido fuego es **la llama de la contratapa de *Un baión***, recortada de la tapa de verdad
  por color (`tapa:` en la imprenta), como la etiqueta de Pierre. La estampa dice qué es del
  dibujo y que en el dibujo el pedazo cae al lado: en lo que contó el Indio, no.
- **Vive** (`scripts/bestiario/vaca.ts`, armada desde `pastura.ts`, así está en el recinto del monte
  y en el camino con cruces): rumia de costado, y cada tanto se le ve subir el bolo por el
  pescuezo y tragar; cuando no pasa nada por arriba baja la cabeza y pasta; cuando pasa el satélite
  lo sigue con la cabeza hasta donde le da el cogote, y después con el ojo; espanta moscas con la
  cola y sacude la oreja. **Tocada**, mira para arriba justo a tiempo: al satélite se le suelta el
  pedazo, que cae dejando una estela de garabato y pega en el pasto al lado de sus patas. Ella pega
  un respingo, mira el pozo humeando y vuelve a rumiar. El cordero bala y el lobo se esconde.
- **Sin JavaScript y con movimiento reducido** se ve la vaca mirando el satélite y nada más: el pozo,
  el pedazo y el golpe arrancan con opacidad cero (un test lo mira). Con movimiento reducido,
  tocarla solo le hace decir su verso.
- Los tests miden lo que importa del lugar: las patas de adelante en el pasto y las de atrás en la
  punta, el pedazo adentro de la pastura, lejos de la soga del cordero y al lado de la vaca, y el
  satélite cruzando por el cielo. La vaca dejó de ser ojos en lo oscuro y es títere en las dos
  páginas. Las 14 piezas pesan 228 kB.

#### Abierto, sin trabar

- `T-431` (que `contenido` lea la estampa y lo que se cuenta), `T-435` (las tintas `--bestia-vaca-*`
  al lienzo: se cargaron primero en `tokens.css`, como las demás del bestiario) y `T-437`/`T-439`
  (los cuadros por segundo en un teléfono de verdad).
### Enmienda del 2026-10-18 (14): Limón, el limón verde que corre por las chapas del baldío

Pedido del usuario, que eligió 27 bestias para dibujar con más detalle
(`Docs/SUGERENCIAS/HILO-para-bestiario-prioridad-de-figuras.md`) y largó con esta: *"que limón sea un limón
colombiano que corre por las chapas, es una leyenda interesante que parece ser real"*. La escribe el hilo
principal en la rama `bestiario/limon`, sacada de `ciclo-24/bestiario` en `82c4453`, con `origin/main`
adentro en `250fb04`. **Se escribió como (10), pasó a la (11) y quedó en la (14) al juntar `main`**: antes
llegaron la décima (los seis entornos, PR #57), la undécima (Barbazul, PR #61), la duodécima (el negro Atila,
PR #60) y la decimotercera (la vaca cubana, PR #62).

- **Por qué un limón.** La letra dice *"Me matan, Limón / Por los techos viene el bloque"*
  (*"Me matan, Limón!"*, *Luzbelito*, 1996). La figura del plano lo dibujaba como una persona con remera.
  El usuario lo quiso fruta: un limón de los verdes, que es el que en Colombia se llama así.
- **Lo que se cuenta, con su rótulo.** El usuario dijo que la historia *parece ser real*, y para un rótulo eso
  no alcanza. Se buscó: el propio Indio cuenta en *Recuerdos que mienten un poco* que el tema narra en primera
  persona el final de Pablo Escobar, con el Bloque de Búsqueda persiguiéndolo a él y a su ladero por los tejados
  (`RES-21`). Va como **testimonio**, porque es su versión y el libro lo avisa. Que el Limón existió (Álvaro de
  Jesús Agudelo, chofer y custodio de Escobar, muerto con él el 2-dic-1993) va como **hecho** (`RES-170`). La
  frase del hijo de Escobar que trae La Gaceta es de segunda mano y no entra. Ojo: el tema **no es de *Lobo
  suelto*** (1993), como se dijo al pasar en el chat; es de *Luzbelito*, casi tres años después de la muerte.
  De paso: `RES-170` pone como hecho que el tema cuenta los últimos minutos de Escobar, y según `D-14` eso es
  testimonio del Indio. Lo tiene que revisar `contenido`.
- **La técnica es la del recinto: crayón** (`arte-baldio.ts`). Limón no está en ninguna tapa. Vive en el
  baldío, que viste el crayón violeta de *Un baión*, como el perro de esa tapa. Está pintado con una mancha de
  base y unos 1500 rayones cortos que le dan la vuelta a la fruta. **El color de cada rayón lo decide la luz del
  farol del baldío**, arriba a la derecha: de ese lado el verde se va al amarillo, y del otro al violeta de la
  noche. El borde no es una línea: es donde los rayones se aprietan y se oscurecen. La cáscara tiene sus poros.
- **Es un títere de siete piezas**: la fruta con la cara, la boca, la hoja, las dos piernas y los dos brazos
  (los de atrás, más apagados). Tiene zapatillas gastadas, blancas de papel con una franja rosa. Las pupilas y
  los párpados no se imprimen: son tinta que la isla mueve, para que corra **mirando para atrás**.
- **La chapa y el bloque.** La medianera del baldío tiene ahora un remate de chapa acanalada (`baldio-chapa`),
  con tres chapas levantadas, y por ahí corre. **Las linternas del bloque** son dos haces de luz soplada, uno
  de cada lado, afuera de la escena, que barren los techos y lo buscan (`baldio-linterna`, sumado como luz).
- **Vive.** Una linterna asoma de un lado. Limón la ve, sale corriendo para la otra punta y la luz lo sigue.
  Allá se para a jadear, doblado, mirando para atrás; la luz se apaga, y al rato el bloque asoma del otro lado.
  Cuando abre las piernas la cadera baja, así las zapatillas no se despegan de la chapa. **Tocado, pega un
  salto** con las piernas recogidas y los brazos arriba, y el bocadillo dice el verso. Sin la isla, queda parado
  en el medio de la chapa con la linterna de la derecha prendida.
- **La estampa dice qué es del dibujo**: que sea un limón verde de Colombia no sale de la letra. La ficha lo
  muestra con su títere, y el plano tiene un limón que corre en vez de la persona.
- **Pulida de la vuelta**, vista en un primer plano quieto y en el teléfono. El brazo de adelante le cruzaba la
  boca y bajó el hombro. Un ojo se salía de la cáscara y la cara se corrió al centro. Las gotas de sudor caían
  adentro de la fruta como manchas y se fueron para atrás. La boca era una sonrisa y pasó a un hueco de susto.
  Flotaba a media zancada (eso lo arregla la cadera que baja), y al lado del perro quedaba chico: va a 1,2.
- **Con el negro Atila en el mismo baldío** (duodécima). El Atila camina por el canto de la medianera y se tira
  del otro lado cuando pasa la sirena de la cana. La chapa de Limón bajó a ese mismo canto (`CHAPA.piso` es
  `ATILA.piso`): los dos pisan la misma línea. La chapa va delante del Atila, así su borde le tapa los pies y
  esconde el corte cuando se tira del muro, y Limón corre delante de los dos. Las luces son dos y quedan las
  dos: la sirena es de la cana que busca al Atila, y las linternas son del bloque que persigue a Limón.
- **Pesos.** Las nueve piezas nuevas suman 93 kB, y la que más pesa es la chapa. La isla pasa de 27,3 a 30,1 kB.
- **Lo que vigila `bestiario.test.ts`**: que Limón tenga cada parte que mueve la isla, con su imagen, y los
  ojos, la boca, las caderas, los hombros y el cabito adentro de la fruta; que parado pise la chapa; que corra
  adentro de la escena sin meterse arriba del perro; las capas del baldío en orden; que las linternas salgan de
  afuera y barran los techos; que el baldío tenga al perro, a Limón y a los demás como ojos; y que la ficha
  rotule lo del Indio como testimonio y no como hecho.

#### Abierto, sin trabar

- Siguen las de la lista del usuario que no tienen títere todavía. Con la vaca, el Atila y Barbazul ya en
  `main`, las que tienen el fondo de noche más trabajado son el diablo que mea, el rato molhado y el esclavo;
  las de los seis entornos de la décima ya tienen escena.
- `T-435` suma las cuatro tintas de Limón al lienzo; `T-431`, que `contenido` lea su estampa y su cuenta.

### Enmienda del 2026-10-18 (15): el elenco de diez, uno por entorno

Pedido del usuario, textual: *"El objetivo de esta sesion es orquestar la creacion y diseño pulido al maximo al
estilo rocambole al menos 10 personajes/bestias mas. Tratando de dividir lo mas posible en entornos que tengan menos
personajes. El objetivo es integrar 10 personajes de maxima calidad al bestiario."* Y cuando se le preguntó cuáles y
cómo: *"no me tenes que preguntar tantas cosas. Te dije que hagas 10 arreglate"*. La escribe el hilo principal en la
rama `bestiario/diez`, sobre `main` en `4072abd` (el camino de los trece entornos, `D-77`, PR #65, adentro).

#### Cuáles, y por qué esos

Uno por entorno, empezando por los que no tenían ningún títere (los seis de la décima vuelta), después los que tenían
uno (el infierno, el bajo, el templo) y por último la prisión, que tenía dos. Salvo el del templo, que no tenía
ninguno en la lista, todos son de los 27 que el usuario puso primero a diseño
(`Docs/SUGERENCIAS/HILO-para-bestiario-prioridad-de-figuras.md`). En el galpón, la bestia pop; en el árbol, el monito
que trepa, con la animación en dos tiempos que el usuario pidió; en Cybersiberia, el Capitán Buscapina; en los
astilleros, el pibe; en la mesa, el caníbal; en la ruta, la Mariposa Pontiac; en el infierno, el diablo que mea en todas
partes; en el bajo, el rato molhado; en el templo, el Morta; en la prisión, el esclavo sensible y chillón.

#### Cómo se hizo: una base, y diez diseñadores en paralelo

- **La base** (`elenco.ts`, `scripts/bestiario/vivos.ts`). Diez lugares reservados que valen `null` hasta que el
  personaje existe. Cada uno vive entero en sus archivos: el dibujo en `arte-<slug>.ts`, los números (y la cuenta de la
  pose, como funciones puras) en `rig-<slug>.ts`, la conducta en `scripts/bestiario/<slug>.ts` y sus pruebas en
  `<slug>.test.ts`. Sus tintas van en un bloque propio de `tokens.css`, y sus clases en uno de `sitio.css`. Las escenas
  piden las capas del elenco (`atras`, `figura`, `delante`) y dejan de dibujar como ojos o como cosa a quien ya tiene
  títere. En la ruta, un fierro puede ser títere (`fierroDe`). El camino corre a cada uno con un marco
  (`ancla · (k − 1)`), así que adentro todo sigue en las coordenadas del recinto. Y `armarRecinto` suma la conducta del
  elenco a toda escena, la del bestiario y la del camino. Con las capas en `escenas-camino.ts`, eso **cierra `T-492`**:
  los diez caminan en sus caminos.
- **Diez subagentes**, uno por personaje, de a tres en paralelo, cada uno en su worktree y su rama `elenco/<slug>`, con
  un brief común: la técnica sale de las tapas, las tintas se miden en las tapas, sin contorno, ojos humanos en los
  animales, mínimo tres vueltas de corrección mirando lo impreso, una conducta que salga de la letra, y el toque como el
  verso hecho gesto. El hilo principal juntó cada rama en `bestiario/diez` y la miró en el navegador. Como cada uno tocó
  solo lo suyo, las diez fusiones salieron sin un conflicto.
- `elenco.test.ts` mira lo que vale para los diez: que el que tiene dibujo tenga conducta y retrato, que se toque una
  sola vez, que ya no esté como ojos, que sus piezas estén impresas y que entre en el camino corrido con `k`.

#### Los diez

- **La bestia pop, a pincel seco, con la cara de la gente** (*La bestia pop*, *Gulp!*). Es pincel seco y fotocopia, como
  Pierre: papel crema tapado de negro en diagonal, y lentejuelas del rojo de las letras corrido sobre el amarillo, que
  solo brillan del lado de la luz. Brilla con luz prestada. **La cara no es suya**: en el hueco negro va la de alguien de
  la gente, en la trama roja de *En directo*, y son cuatro, que se funden o que se tapa con la mano. Sale del memoir
  (`RES-21`, p. 190): la gente le cuelga al artista sus propias ilusiones. La silla vacía de al lado no tiene ninguna
  cara. Estira el brazo hasta el cono del seguidor, sin llegar a la silla. **Tocada, brilla**: se endereza, levanta los
  brazos como la gente levanta los puños, crece el halo y le pasan las caras. Hubo cuatro vueltas, y la segunda tenía un
  contorno de dibujito.
- **El monito que trepa, modelado en el barro del busto de *Luzbelito*** (*Juguetes perdidos*). Pelo de surcos de
  palillo, y cara, manos y culo de barro liso y picado, con ojos de persona. Trepa de espaldas, agarrado del canto del
  tronco: los puños y los pies quedan fijos en la corteza y el cuerpo sube a tirones. **Es el verso hecho movimiento**,
  como lo pidió el usuario: abajo, la cola enrulada le tapa el culo; al trepar la levanta, y el culo asoma más cuanto
  más alto. Arriba te mira por arriba del hombro pelando los dientes como el busto, baja ligero y lo primero que hace
  abajo es taparse. Hubo siete vueltas; la primera parecía un chimpancé de libro infantil.
- **El Capitán Buscapina, a aerógrafo frío, como si la tele lo soplara** (*Último bondi a Finisterre*). Lo vemos a
  contraluz de la pantalla, en bolas en la nieve, con la gorra, echado sobre la capa de látex del cómic que el Indio
  dibujó en Pinamar (`RES-21`, p. 390). Respira echando vaho, cambia de canal (si agarra el partido, la luz se pone
  tibia), se agarra el hígado y tirita. **Tocado, salda la deuda**: te mira por encima del hombro y te tira una boleta
  para atrás, que la nieve va tapando. Hubo nueve vueltas; la primera era un muñeco de yoga sobre un flotador.
- **El pibe de los astilleros, recortado de la contratapa de *La mosca y la sopa***. El disco del tema tiene un pibe en
  la contratapa, de buzo rojo, gritando con una caja en la cabeza. Cada pieza es una foto pegada, con el canto de papel
  rasgado: eso lo despega de los containers sin contorno. Le pega la luz de sodio del farol. Fuma, y la ceniza crece y
  no se cae nunca. Rapiña: saca un pedal de la caja y se lo guarda, porque un amigo apareció con *"una caja llena de
  pedales Vox"* (`RES-21`, p. 303). **Tocado, se para con la caja en alto y grita**: las manos arriba, como se rinde
  uno, pero con lo afanado en las manos. *Nunca se rendía.* Hubo cuatro vueltas.
- **El caníbal, con el saco del cordero que se va a comer** (*Yo caníbal*, *Cordero atado*). La cara es la máscara
  marrón de la bestia del frente, con el ojo verde de persona; las manos, su pezuña; **el saco, la lana azul en escamas
  del cordero**; y la sonrisa, la medialuna de dientes de la contratapa. La servilleta es papel de la mesa, con la salsa
  de la olla. Mira por la ventana para el lado de la pastura, olfatea, y golpea la mesa con el tenedor mirando el plato
  vacío; tres moscas lo rondan. **Tocado**, se le vuelan las moscas, te pela la sonrisa y afila el cuchillo contra el
  tenedor. Hubo seis vueltas.
- **La Mariposa Pontiac, el primer fierro que es títere** (*Mariposa Pontiac*, *Luzbelito*). Es un Pontiac de cola
  larga a aerógrafo, con la chapa de la tierra roja del interior, y encima una polilla luna. Sus alas son el mármol de
  la tapa de verdad (`tapa:luzbelito-frontal`), y cada ocelo es el óvalo de cobre con un ojo humano de yeso. En la punta
  del capó, el busto con su vela. El tránsito la lleva; ella respira con las alas y mira la luz del que va adelante,
  porque es polilla. **Tocada** (*"¿qué va a ser de mí?"*), despega asustada a los aletazos y la suspensión la recibe.
  Hubo cuatro vueltas; la primera tenía alas de libélula.
- **El diablo que mea en todas partes, hecho con las cosas de la tapa de *Luzbelito*** (*Juguetes perdidos*). La pelada
  y las manos son el cobre oxidado del óvalo, el frac es el cuero verde del lomo del libro con el marmolado de la tapa
  de verdad, y los cuernos son el yeso del busto. Se lo ve de espaldas. El chorro es un arco de brasa que barre el
  damero, y donde cae queda un brillo que se seca, unas chispas y vapor: **no hace espuma**. Se palpa la pelada (no
  está el gorro) y mira con desconfianza. **Tocado, lo pescaste**: te mira por encima del hombro con un ojo rojo, se
  lleva la mano a la pelada y sigue. Hubo seis vueltas. El tono, pedido en el brief: picaresco, nunca explícito.
- **El rato molhado, nadando en el bajo con el medallón de Momo** (*Rato molhado*, *Momo Sampler*). Es la cara del
  interior de *Momo Sampler*, a aerógrafo violeta casi negro con plata mojada, y la raya de la murga bajo los ojos de
  persona. Del cuello le cuelga **el medallón recortado de la tapa de verdad**. Está metido en el agua hasta el pecho,
  con su reflejo en tiras, como Pierre. Le gotea el hocico, huele para el lado de la botella de Pierre, y se le cansa el
  brazo de las botas nuevas hasta que tocan el agua (*"tan expresiva como el par de sus botas nuevas"*). **Tocado,
  brinda.** Se corrigió la estampa vieja: el Indio traduce el título como *ratón mojado* (`RES-21`, p. 430). Hubo seis
  vueltas.
- **El Morta, a aerógrafo, perdiendo aceite en el templo** (*Morta punto com*, *Momo Sampler*). Es medio caballo y medio
  tipo de barrio con panza, envuelto en un toallón de la plata del medallón, con la murga en el cachete y ojos de persona.
  Se bambolea a estribor como un resorte flojo y gotea aceite en una mancha que crece y se seca. **Tocado, relincha de
  más**: tira la cabeza para arriba con el grito del interior del disco, se le escapa un chorro de aceite, brinca y cae
  escorado (*"brinca y cae levemente hacia su estribor"*). Hubo cinco vueltas.
- **El esclavo sensible y chillón, tallado, preso en su celda** (*Preso en mi ciudad*, *Oktubre*, el tema del
  drácula). Está tallado como la gente de la tapa (`grabado.ts`), y la vara es el pibe del flequillo del frente: cara
  blanca, párpado pesado, pelo negro tupido y la mitad de la cara comida por la sombra. Vive en la celda del fondo a la
  derecha, al lado de la ventana, detrás de su reja, que se vuelve a tallar delante de él, idéntica a la del fondo. Está
  sentado en un catre, abrazado a las rodillas, con grillete y cadena. Su único color es el rojo de *"ojos al rojo
  vivo"*, el que la tapa le pone en el ojo al hombre de barba del frente. Mira la calle por la reja de la ventana.
  **Casi llora**: le dan tres hipos, y la lágrima baja y no cae (*"ahora ya casi no llora"*). Cuando el drácula taconea
  cerca, pega un respingo con cada taco: *fácil para el gatillo*, sin armas. **Tocado, chilla**: se agarra del barrote,
  echa la cabeza atrás, y el chillido se le corta de golpe; te mira, traga y vuelve a abrazarse las rodillas. La cuenta
  trae un testimonio del memoir sobre *atrapado en libertad* (`RES-21`, pp. 210-211). El tono, pedido en el brief: un
  preso de la ciudad, con la dignidad de la gente de la tapa, nunca un chiste sobre la esclavitud. Hubo cinco vueltas;
  la primera, de frente, se leía como alguien parado de sobretodo.

#### Lo que se arregló al integrar

- **El bocadillo del camino** se metía debajo del tablero que flota arriba (`D-77`): con los títeres altos, el cartel
  tapaba "Abrí la ficha". Ahora, si arriba del bicho no hay lugar debajo del tablero, va abajo (`scripts/camino.ts`).
- **El galpón** arranca mirando entre la bestia pop y la silla vacía (`foco` 360): con 450, en el teléfono la bestia
  quedaba cortada.

#### Cómo se verificó

Cada personaje trae su test (entre 9 y 13 pruebas), y casi todos corren su conducta contra un DOM de juguete. Con los
diez juntos: `npm test` (1825), `npm run check` (0 errores) y `npm run build`.
En el navegador del panel, a 375 px: la bestia pop en el camino del galpón, que respira, cambia de cara y brilla al
tocarla, con su bocadillo; la página del bestiario arma los diez recintos y todos los títeres se mueven, sin un error en
la consola; la ficha del Morta muestra su retrato. **No se vio cuadro por cuadro en un teléfono de verdad**, ni se
midieron los cuadros por segundo con diez títeres más (`T-437`, `T-439`, `T-490`).

#### Abierto, sin trabar

- `T-500`: los sonidos del elenco en el camino (`sonido.ts`, `D-76`): el zumbido de las moscas del caníbal, el relincho
  del Morta, el chorro de las botas del rato.
- `T-501`: que `investigador` coteje las páginas del memoir que citan las cuentas nuevas. El que hizo al Morta contó las
  páginas por el pie de página, y con esa cuenta la cita del caníbal (p. 328) caería en la 329.
- Siguen `T-431` (que `contenido` lea las diez estampas y las cuentas nuevas), `T-435` (los diez bloques de tintas al
  lienzo) y `T-437`/`T-439`/`T-490` (verlos en un teléfono de verdad).

### Enmienda del 2026-10-22 (16): tres más — la hija del fletero, el buen psicópata y Porco Rex

Pedido del usuario, textual: *"Agrega al bestiario con su diseño, animacion y todo bien pulido a estas bestias : La hija
del fletero, El buen Piscopata (que suene el inicio del tema "La parabellum del buen psicopata") y otro que elijas vos. Que
sean bien rocambolescos"*. La escribe el hilo principal en la rama `bestiario/tres`, sobre `main` en `0be8dc6` (el
`D-78` adentro). Esta vez sin subagentes: los tres los hizo el hilo principal, de a uno, con la misma base que el elenco.

#### Cuáles, y por qué el tercero

- **La hija del fletero**, en los astilleros: es de los 27 que el usuario puso primero. Hasta hoy era una silueta negra
  en la cubierta del ferry, pintada en el piso.
- **El buen psicópata** no estaba en el bestiario. Entra nuevo, en los techos y el baldío, que es la región que viste
  *Bang! Bang! Estás liquidado*, el disco de su tema.
- **Porco Rex**, elegido por el hilo principal, en Cybersiberia (que tenía uno solo). Es de los que más dice el memoir: un
  rey arrastrado al barro (`RES-21`, p. 397) y lo que quedó de Patricio Rey (p. 485). Y es un bicho, al lado de dos
  personas.

#### Los tres

- **La hija del fletero, en grisalla con un solo color** (*La hija del fletero*, *Lobo suelto*). Está pintada como la
  mujer del tubo del interior del disco 1: aerógrafo gris, casi foto, con el rosa del tubo como único color, que le pinta
  también la boca. El Indio dice que la canción es como una fotonovela (p. 327), y la grisalla con un color es eso. Está
  en la popa del ferry que sale, de espaldas al muelle, hablando por un tubo rojo cuyo cable rizado pasa por la baranda y
  se mete en el agua, para el lado del muelle. El viento del río le mueve el pañuelo, la pollera y la melena. *"Todavía
  su amor me da descargas"*: cada tanto sube una chispa rosa por el cable y, cuando le llega, se le suben los hombros y
  se le para el pelo de estática. **Tocada, te mira** (*"recuerdo cómo su mirada me volteó"*): baja el tubo, se da vuelta
  por encima del hombro con el ojo grande de la tapa, y la descarga baja por el cable hasta el agua. Hubo cuatro vueltas;
  la primera era gigante al lado de la cabina y el pañuelo parecía una lanza.
- **El buen psicópata, sacado de la tapa de *Bang! Bang!*** (*La parabellum del buen psicópata*). Es el hombre de gorra,
  barba y sobretodo de la tapa, pintado a guache: ocres que saltan al amarillo en el lomo de cada pliegue, a brochazos de
  borde nítido. Como en la tapa, mira de espaldas un fusilamiento en un museo; acá el museo es el baldío: el cuadro está
  en un caballete en la tierra, con una lamparita de museo, y **el cuadro es el de la tapa de verdad**, recortado
  (`tapa:bang-bang-estas-liquidado-frontal`), con el de la Cruz Roja que fusila (p. 252). Lleva atado un perro zorro al que
  la parabellum, una Luger, le crece en la cabeza, como el de la tapa. El perro, de la nada, tira un salto mortal (*"la
  noche tira un salto mortal"*). **Tocado, el perro dispara**: sale una banderita violeta que dice *BANG* en las letras
  amarillas de la contratapa, y el culatazo lo tira en un salto mortal para atrás; él se da vuelta y te saluda tocándose la
  gorra, como un señor. El tono, el del título: el buen samaritano aggiornado (pp. 253-254), nunca un tiro de verdad.
  Hubo cinco vueltas; en la primera el sobretodo era una bata a rayas.
- **Porco Rex, una postal virtual** (*Alien Duce*, *Último bondi a Finisterre*). No está en ninguna tapa: se inventa en la
  de su disco, que firma *"Postales virtuales: Rocambole"*, como las caras de la banda en el ojo de buey. Es un chancho de
  computadora de 1998: piel de plástico rosa con el brillo duro del render, el celeste de la tele en el borde, una corona
  del acero remachado de la tapa que le queda chica, los anteojos negros de la banda, un cuellito de armiño, y barro. Trota
  solo de punta a punta de su campo (*"la soledad es el campo de juego de Porco Rex"*, p. 486), resopla y pega la vuelta,
  larga vaho, mira la tele grande y se revuelca en su charco. **Tocado, va a Porno Rock**: se para en dos patas, hace los
  cuernos con las pezuñas partidas, chilla, y la corona le salta y le vuelve a caer torcida. Hubo cuatro vueltas; en la
  primera la cabeza era chica y el barro parecía una fila de uvas.

#### Lo que cambió alrededor

- **El elenco son trece** (`elenco.ts`): los diez de la decimoquinta, uno por entorno, y estos tres. `capasDe` acepta un
  `solo`, para que el test de cada personaje lo mire solo aunque comparta la región (los astilleros ya tienen dos).
- **El baldío llama a las capas del elenco** (`escenaBaldio`), que no tenía ninguno. Cuatro ojos del baldío se corrieron
  para que el psicópata y su cuadro no se los tapen: mi perro dinamita, los perros sin folleto, el perro manso y el que no
  mira el cielo.
- **La silueta de la hija** sale del piso de los astilleros y **la del chancho** del de Cybersiberia, reimpresos con sus
  tiras del camino. Porco trota más atrás que donde estaba la silueta: ahí le tapaba la cara a Drogocop y a las monjas.
- **Enmienda a `D-78`: el gesto antes que la ficha**, para estos tres. Tocarlos abre la ficha entre 1 y 1,2 s después,
  porque en el teléfono la ficha tapa la mitad de abajo de la escena, que es donde pasa el remate (la banderita, el rock,
  la mirada). Con movimiento reducido se abre enseguida. Los diez de antes siguen como estaban.
- **Enmienda a `D-78`: desde el arranque del tema.** `DESDE_EL_ARRANQUE` (`lib/bestiario/sincro.ts`) lista las bestias
  cuyo recorte va desde el segundo cero del máster, sin LRCLIB; el script las corta así y el schema del manifiesto lo
  acepta (`arranque: true`). El primero es el psicópata, por el pedido del usuario. **El máster no está en esta máquina**
  (se buscó en C: y en G:), así que queda en `sinSincronizar` con el comando que lo corta, y hasta entonces suena como los
  que no tienen recorte. El fragmento de "adiviná el tema" no sirve: se cortó a mano, desde un punto que no quedó anotado.

#### Cómo se verificó

Cada uno trae su test (11, 12 y 11 pruebas), con su conducta contra un DOM de juguete. Con los trece: `npm test` (1871),
`npm run check` (0 errores) y `npm run build` (179 páginas). Cada pieza se miró impresa con un rasterizador de la escena
entera, con zoom. En el navegador del panel, a 375 px: el psicópata en su camino dispara la banderita y el perro da el salto
mortal, Porco trota y se para, la hija habla en la popa, sin errores en la consola. **No se oyó nada**: el arranque de *La
parabellum* no está cortado.

#### Abierto, sin trabar

- `T-502`: cortar el arranque de *La parabellum*: `npm run sincronizar-bestiario -- "<carpeta de discos>" --ids=el-buen-psicopata`.
- `T-503`: que `investigador` coteje las páginas del memoir que citan las tres cuentas (252, 253-254, 327, 328, 397, 485 y
  486), contadas por el pie de página, como en `T-501`.
- Siguen `T-431` (que `contenido` lea las tres estampas y cuentas), `T-435` (los tres bloques de tintas al lienzo) y
  `T-437`/`T-439`/`T-490` (verlos en un teléfono de verdad).

### Enmienda del 2026-10-22 (17): tres más, elegidos por el hilo principal — el ángel de la soledad, el pac-man y la mosca

Pedido del usuario, textual: *"Agrega al bestiario con su diseño, animacion y todo bien pulido a 3 bestias que elijas
vos."* La escribe el hilo principal en la rama `bestiario/seis`, **sobre `bestiario/tres`** (el PR #69, sin integrar
todavía), porque las dos vueltas tocan los mismos registros: el elenco, la vida y los bloques de tintas. Sin subagentes:
los tres los hizo el hilo principal, de a uno.

#### Cuáles, y por qué

De los 27 que el usuario puso primero (`Docs/SUGERENCIAS/HILO-para-bestiario-prioridad-de-figuras.md`), tres de entornos
que tenían uno solo, o en el del fichín, y cada uno en una técnica distinta de las que ya hay:

- **El ángel de la soledad**, en el árbol, que tenía solo al monito. Era una silueta negra pintada en el piso.
- **El pac-man**, en Cybersiberia. Es el único bicho del mapa que nació en un fichín, en un sitio que se llama Fichín
  Ricotero: era la deuda más obvia.
- **La mosca**, en la mesa, que tenía solo al caníbal. Le da nombre al disco, y estaba pintada chiquita sobre la olla.

#### Los tres

- **El ángel, soplado en el sepia de la contratapa de *Lobo suelto*** (*Un ángel para tu soledad*, disco 1). La contratapa
  es aerógrafo de pliegues blandos cortados por máscaras de papel con el borde serruchado: la túnica son los pliegues y
  **las plumas son los dientes**, en filas a lo largo del ala, con el hueso liso y prendido arriba. La cara es la grisalla
  del lobo del frente, con un ojo más grande que el otro, los párpados pesados y la ceja que sube. Cerradas, las alas lo
  envuelven como una capa (*"con las alas cerradas"*, decía la estampa). Del nido de los pájaros de la noche, que le queda
  justo arriba, se cae un huevo de plata: lo ve venir, abre un poco las alas, lo ataja agachándose, **se lo lleva a la oreja,
  lo escucha con los ojos cerrados, levanta la ceja, dice que no con la cabeza** (*"tampoco cree en lo que oye"*) y lo tira
  de vuelta al nido. En el camino el nido se corre con la copa, y la caída se corrige con `k`. **Tocado, abre las alas del
  todo y las manos, para recibir al que se cae** (*"y caes en manos del Ángel de la soledad"*), las cierra abrazando el aire
  y dice que no. Hubo tres vueltas: en la primera las alas abiertas eran dos tablones serruchados.
- **El pac-man es pixel** (*Un Pac-Man en el Savoy*, *¡Bang! ¡Bang!*). Es la única excepción del bestiario al aerógrafo, y
  es a propósito: está dibujado en las tintas del fichín (`--px-*`, la hoja 14), con el borde vivo (`crispEdges`), y lo
  que le pasa alrededor sí es aerógrafo, el resplandor que larga en la nieve. Pixel adentro, imprenta afuera, como manda
  `D-41`. Ocupa la fila de puntos que ya estaba pintada, que sale del piso. Juega una partida sola: come la fila (y cuando
  la deja limpia los puntos vuelven), lo persigue un fantasma que aparece por la punta más lejana, le huye si lo tiene de
  frente, y **si lo arrinconan se muere como en el fichín** y vuelve a aparecer (*"nuestro pac-man no es de nadie"*). Si
  come la pastilla de la punta, el fantasma se pone azul, se lo come, sale el 200 y los ojos se van solos a su casa.
  **Tocado, le da el hambre** (*"todo el hambre del nuevo pac-man"*): el poder sin pastilla, y si no había fantasma, aparece
  uno ya azul. Como la fila es fina para un dedo, se toca el pasillo entero.
- **La mosca es un recorte de la mosca del rótulo de la tapa** (*Queso ruso*, *La mosca y la sopa*). En la tapa es una foto
  de mosca vista de arriba, pegada sobre el rótulo; en la mesa todo es collage, así que es esa foto recortada, con el canto
  blanco del papel, el lomo azul acero, la panza en damero, los ojos rojizos y las alas de vidrio con venas. La foto de la
  tapa es demasiado chica para recortarla de verdad: está pintada, con las tintas medidas en ella. Vuela en ochos sobre la
  olla, adentro del seguidor, y **se posa en el borde, en la punta del cucharón y en la sopa**, donde hace anillos; posada se
  frota las patas, da dos pasitos y se da vuelta. **Tocada, se te viene encima** (*"sentís la mosca joder detrás de la
  oreja"*): crece delante de la cara de quien mira, zumba en zigzag y se va de golpe por arriba, y al rato vuelve. También se
  toca el aire donde vuela, que ella es chica para un dedo. La de la portada del sitio no cambia.

#### Lo que cambió alrededor

- **El elenco son dieciséis** (`elenco.ts`). Los tests del caníbal y del monito pasan a mirar solo a su personaje (`solo`),
  como el del pibe en la vuelta anterior, y el ejemplo de "sigue con su figura" de `bestiario.test.ts` pasa a ser el moscón.
- **Salen del piso** la silueta del ángel (árbol), la fila de puntos y el pac-man (Cybersiberia) y la mosca (mesa), con los
  pisos y sus tiras del camino reimpresos.
- **Tintas nuevas** en `tokens.css`: un bloque del ángel (contratapa de *Lobo suelto*, medida con `sharp`) y uno de la mosca
  (el rótulo de *La mosca y la sopa*). El pac-man no suma ninguna: son las quince del fichín.
- **Cuentas nuevas, con testimonio fichado** del memoir (`RES-21`): del ángel, que es un himno y que es de las pocas
  canciones en las que habla a conciencia de la gente que lo va a ver (p. 324); de la mosca, lo que quiere decir el título
  del disco (p. 293) y lo de la revista *Hola* (p. 304). Del pac-man el memoir no dice nada: va sin cuenta. Las páginas se
  contaron por el número impreso al pie, con `pdftotext`.
- Los tres abren la ficha después del gesto (1 a 1,1 s), como los de la decimosexta.

#### Cómo se verificó

Cada uno trae su test (10, 9 y 8 pruebas), con su conducta contra un DOM de juguete: la del pac-man juega cinco partidas de
noventa segundos y mira que coma, que reponga la fila, que se muera y que se coma al fantasma. Con los dieciséis: `npm test`
(1898), `npm run check` (0 errores) y `npm run build` (179 páginas). Las piezas se miraron impresas, en hojas de poses con
zoom, sobre su fondo. En el navegador del panel, a 375 px: los tres se arman en su camino, el toque hace el gesto y abre la
ficha, y el pac-man juega solo. **El panel estaba oculto**, así que el navegador frenaba el reloj de las escenas: el ritmo de
las animaciones no se vio a velocidad real.

#### Abierto, sin trabar

- `T-504`: verlos a velocidad real en un teléfono de verdad (los tiempos del ataje del ángel, el ritmo de la partida del
  pac-man, si el zumbido de la mosca se lee), junto con `T-490`.
- `T-505`: que `investigador` coteje las páginas del memoir de las cuentas nuevas (293, 304 y 324), como en `T-501` y `T-503`.
- Siguen `T-431` (que `contenido` lea las tres estampas y cuentas), `T-435` (los dos bloques de tintas al lienzo) y `T-500`
  (los sonidos del elenco: el pac-man pide los suyos).

### Enmienda del 2026-10-23 (18): tres más, en los entornos con menos títeres — el verdugo, el Dr. Saturno y tu animal

Pedido del usuario, textual: *"Esta sesion esta encargada de que se diseñen bien rocambolescas y misteriosas e integren 3
bestias al bestiario. Analiza que entornos le faltan mas personajes detallados y hacelos."* La escribe el hilo principal en
la rama `bestiario/tres-del-fondo`, sobre `main` en `e1d1728`. Sin subagentes: los tres los hizo el hilo principal, de a uno.
Antes de tomar `T-506` se miraron `origin/main` y todas las ramas remotas: la última era `T-505`.

#### Cuáles, y por qué

Se contó, entorno por entorno, cuántos bichos tienen títere (los del elenco, los recortes de tapa y los títeres viejos de
`titeres.ts`) contra cuántos viven ahí. Los tres más flacos:

- **El monte**: 1 de 8 (el lobo, que es recorte de tapa). Nadie del elenco vivía ahí: hubo que conectarlo.
- **La mesa**: 2 de 12 (el caníbal y la mosca).
- **El templo**: 2 de 11 (Momo, que es recorte, y el Morta).

De cada uno se eligió el que más daba para lo rocambolesco y lo misterioso, y cada uno se viste con la tapa del disco de su
tema, que es lo que ya hacían los otros:

- **El verdugo que cena distinguido** (*Jijiji*, *Oktubre*), en la mesa. Era una capucha negra pintada en el piso.
- **El Dr. Saturno** (*Dr. Saturno*, *Momo sampler*, el disco del templo). Eran dos ojos en lo oscuro.
- **Tu animal** (*Unos pocos peligros sensatos*, *Gulp!*), en el monte. Eran dos ojos, y la estampa ya decía que es eso: una
  sombra con dos ojos.

#### Los tres

- **El verdugo está tallado y recortado.** Tallado como la gente de la tapa de *Oktubre* (`grabado.ts`), en el negro y el rojo
  medidos de esa tapa; y recortado con el canto de papel, porque en la mesa todo es collage. Capucha de punta con dos puntos
  al rojo por los agujeros, guantes blancos, el meñique parado con la copa, la guinda pinchada, y el hacha apoyada en la silla.
  El respaldo va en el gris que Rocambole agregó a esa tapa, como los planos de atrás de la prisión, para que la capucha negra
  se despegue. Solo, **cena eligiendo qué hacer**: pincha la guinda, se levanta el faldón de la capucha como una cortina y
  abajo asoma una pera blanca, toma de la copa (que se le vuelve a llenar sola), mira y se ríe (*"ji ji ji"*: tres sacudones
  con los ojos achinados). **Tocado, brinda por tu suerte**: la copa en alto, la luz le corre por el filo del hacha, y se ríe.
- **El Dr. Saturno es aerógrafo de *Momo sampler*.** La cara es la máscara de murga de la contratapa, violeta y honda, con los
  dientes que brillan; el guardapolvo es la plata del envase; el anillo del planeta, puesto en la cabeza, es el oro y el cobre
  de las letras del título. Los créditos de esa contratapa llaman *saturnales* a las estampas del disco. **No pisa**: flota, el
  guardapolvo termina en jirones y la sombra en el piso se achica cuando sube. Tres lunitas le dan la vuelta a la cabeza por el
  anillo, por delante y por detrás. Solo, ausculta su propio anillo con el estetoscopio (las lunitas se frenan para no hacer
  ruido), se le prende el espejo de frente de los doctores de antes, llama al que sigue y hace bailar el anillo. **Tocado, da
  un turno** (*"Dr. Saturno, dame un turno!"*): sale un boleto del turnero, vuela y cae dando vueltas al piso del templo, con el
  anillo desbocado y el halo prendido.
- **Tu animal es pincel seco de *Gulp!*.** La brocha del interior de esa tapa no es negra, es petróleo, medido; lo de color son
  el rojo y el amarillo corridos de las letras: los ojos, el collar y la boca. Qué animal es no lo dice la letra y el dibujo
  tampoco del todo: grande, flaco, encorvado, con la melena erizada en la cruz y el hocico largo. Hubo dos vueltas: la primera
  era un chanchito tierno con anteojos. Lleva collar, y **la correa se va para arriba y afuera del monte**: alguien lo cuida
  (eso es del dibujo; de la letra es que cada uno tiene el suyo). Solo, **se esconde**: el cuerpo se apaga y quedan los ojos,
  que siguen mirando; olfatea, mira, se acomoda, parpadea. **Tocado, se muestra**: sale entero, pela los dientes con la correa
  tensa, como si lo frenaran de arriba, y después baja la cabeza para que lo acaricies y mueve la cola.

#### Lo que cambió alrededor

- **El elenco son diecinueve** (`elenco.ts`), y por primera vez vive uno en el monte: `escena-monte.ts` llama al elenco, y el
  tramo largo del monte en el camino también, con `capasCorridas`, que corre a cada personaje adonde lo esperaban sus ojos en
  el tramo (el monte no se estira con `k`).
- **Se corrieron tres ojos**: el moscardón imaginario (de al lado del verdugo, donde ahora está el hacha, al costado de la
  ventana), Mister Ed (a la derecha, para dejarle aire al doctor) y el joven lobo (más arriba en el bosque: abajo, en el borde
  del monte, ahora está tu animal, lejos de la vaca y de las tiras de adelante).
- **Sale del piso de la mesa** la silueta del verdugo, con el piso y su tira del camino reimpresos.
- **Tintas nuevas** en `tokens.css`, medidas con `sharp`: un bloque del verdugo (*Oktubre*), uno del Dr. Saturno (contratapa
  de *Momo sampler*) y uno de tu animal (interior de *Gulp!*). Cada uno con su bloque de clases en `sitio.css`.
- **Estampas nuevas** para los tres, que dicen qué es de la letra y qué del dibujo. Sin cuentas nuevas: del memoir no se sacó
  nada esta vez. Los tres ya tenían su recorte de audio (`bestiario-sincro.json`).
- El test del Morta pasa a mirar solo a su personaje (`solo`), como los del caníbal y el monito.

#### Cómo se verificó

Cada uno trae su test (9 pruebas cada uno), con su conducta contra un DOM de juguete: que la pose de la isla sea la del HTML,
que viva noventa segundos sin romperse y sin repetirse, que tocado haga el gesto y diga su verso, y que con movimiento
reducido cambie de pose. Con los diecinueve: `npm test` (1948), `npm run check` (0 errores) y `npm run build` (180 páginas).
Las piezas se miraron impresas, sueltas y armadas sobre su fondo, y cada escena entera. En el sitio servido (`npm run
preview`), a 375 px: las tres escenas arman los títeres, ya no como ojos, con todas sus imágenes. **El panel estaba oculto**:
las animaciones no se vieron correr en el navegador.

#### Abierto, sin trabar

- `T-506`: verlos a velocidad real en un teléfono de verdad (el ritmo de la cena del verdugo, la vuelta de las lunitas, lo que
  tarda tu animal en esconderse), junto con `T-504`.
- `T-507`: pasar al lienzo los tres bloques de tintas nuevos, como `T-435`; y que `contenido` lea las tres estampas (`T-431`).

### Enmienda del 2026-10-23 (19): mi perro dinamita, con la mecha y la explosión

Pedido del usuario, textual: *"Diseña, e integra bien pulido y bien rocambolesco al perro dinamita. La venis rompiendo con
los diseños"*, y a mitad de camino *"Que tenga una buena animacion y explosion"*. La escribe el hilo principal en la rama
`bestiario/tres-del-fondo`, sobre la decimoctava (`29d3700`). Sin subagentes. Antes de tomar `T-508` se miraron todas las
ramas: la última era `T-507`.

#### El dibujo

- **Al pie de la letra, como Rocambole.** El cuerpo es un atado de tres cartuchos rojos con dos vueltas de alambre, y la cola
  es la mecha: *"no mueve el rabo con docilidad"* porque no puede. Del cuello para adelante es un callejero flaco, de hocico
  largo y orejas de punta, con la trufa que le late (*"con el hocico afiebrado"*). La letra no dice que sea dinamita de
  verdad: eso es del dibujo, y la estampa lo dice.
- **Las tintas son las de *La mosca y la sopa*, su disco**, medidas con sharp en la tapa y el interior
  (`⟨mi perro dinamita⟩` en `tokens.css`): el rojo del sobre para los cartuchos, las luces naranjas del escenario para el
  fuego, el negro de la sala, el blanco del cañón de luz para el ojo y la chispa, y el amarillo de las letras del rótulo. El
  pelo es el sepia de la foto del interior. El cartucho del medio lleva el rótulo negro torcido de esa tapa, con *DINAMITA*
  en palotes; la estrella de la explosión dice *BUM* en el mismo amarillo.
- **Aerógrafo con máscara**, como el resto del elenco: 16 piezas, 120 kB. El humo son bocanadas de borde duro con el volumen
  soplado adentro, no una mancha: la primera versión era un desenfoque gris y se rehízo.

#### La conducta (`scripts/bestiario/dinamita.ts`)

- **Solo**, nada en bucle: trota por la tierra del baldío y se da vuelta como un títere de papel, jadea, olfatea, aúlla, y de
  a ratos le salta una chispa sola en la punta de la mecha y la mira de reojo.
- **Tocado**: la chispa baja por la cola mientras él tiembla y se agacha; al llegar al cartucho estalla (fogonazo, estrella,
  esquirlas, humo y un sacudón de cámara de 0,72, entre el bombo y el meteorito de la vaca). Vuela en pedazos y se rearma como
  en los dibujos animados, tiznado y con la mecha corta; le dan vueltas los ojos, se sacude el hollín y aúlla. La ficha se
  abre a los 3,3 s, ya armado. La mecha vuelve a crecer y el tizne se le va en unos diez segundos.
- **Con movimiento reducido** no explota nada: el toque lo pasa a la pose del aullido, tiznado.
- **Al tocarlo no suena una explosión**: suena su tema desde el verso, como todo bicho con recorte (`D-78`). El efecto
  sintetizado se descartó por eso.
- Vive a la derecha del buen psicópata (`LUGAR.x` 772) y camina 110 unidades para cada lado sin taparle la cara a nadie.

`npm test` (1958), `npm run check` y `npm run build` en verde. Probado en la página del baldío en un iframe con rAF
reemplazado: trota, se da vuelta, aúlla, y la explosión corre entera hasta abrir la ficha.

### Enmienda del 2026-10-24 (20): cinco del fondo, en los entornos más flacos

Pedido del usuario, textual: *"Elegi 5 bestias del bestiario sin un diseño complejo y rocambolesco hecho y diseñalo e
implementalo correctamente bien pulido con su animacion y arte rocambole. Me encanta como estan quedando todos con sus
detalles de la letra reflejados en el arte"*. La escribe el hilo principal en la rama `bestiario/cinco-del-fondo`, sobre
`main` en `5c98d2b`. Sin subagentes. Antes de tomar `T-509` se miraron todas las ramas: la última era `T-508`.

#### Cuáles, y por qué esos

Se contó, entorno por entorno, quién ya era títere. Los más flacos eran el infierno (uno: el diablo que mea) y la ruta (uno:
la Pontiac), y después el árbol y el templo (dos cada uno). Entre los que seguían siendo ojos se eligieron los de letra con
más objetos para dibujar:

- **Zippo** (infierno, *Cruz diablo!*, *Luzbelito*): la cabeza es el encendedor, con la tapa que hace *clac*; vuela en una
  avioneta de lata hecha migas, con el asiento del copiloto vacío, la mala sombra con ojos en el damero, las fichas que se le
  caen y la risa de mil dientes de azufre. Lo sigue un nubarrón negro (*"su cielo ennegrece"*), que además lo recorta contra el
  fuego de *Gulp!* del fondo. Tintas: la galleta del compact.
- **El diablo más veloz** (infierno, *Fanfarria del cabrío*, *Luzbelito*): un cabrío que arrastra las pezuñas sacando chispas,
  con el reloj de bolsillo sin agujas, la manzana con el sello de prohibido, el fuego robado en el bolsillo del corazón, la
  lengua de oro y la Caja de los Truenos. La manzana la muerde en el aire: el brazo no llegaba a la boca, y tirarla es más del
  personaje. Tintas: la contratapa (el diablo que mea ya tenía el frente y el interior).
- **El santo fumador** (templo, *Templo de Momo*, *Momo sampler*): fundido en la plata del medallón (es de La Plata), duerme
  parado en el anda de una procesión con el pucho en la mano de la bendición; la aureola es un tubo de galpón que titila.
- **El que duerme colgado** (árbol, *¡Es hora de levantarse, querido!*, *Cordero atado*): cabeza abajo de la rama soldada,
  envuelto en el saco de plumas del bicho de la tapa como un murciélago; el temor es un carozo almibarado con moño sentado en
  su dedo, y el sueño de angelitos gangsters está dibujado con la tiza de la contratapa.
- **La bella señora desencarnada** (ruta, *Juguetes perdidos*, *Luzbelito*): una calavera con mantilla, peineta, guantes y
  rouge, parada en la banquina de este lado; los fierros pasan por detrás. Le late el corazón doble, y tocada se levanta el velo
  y se le viene el día en el pecho, en el resplandor del horizonte del interior de la tapa.

#### Lo que se tocó alrededor

- **Dos siluetas pintadas que se fueron**: la del colgado en el piso del árbol y la de la señora en el de la ruta. Se
  reimprimieron `arbol-piso`, `camino-arbol-piso`, `ruta-piso` y `camino-ruta-piso`.
- **Dos ojos corridos en el templo**: el sheriff y la murga, para dejarle el anda al santo.
- **El test del elenco mide el ancla contra el marco del recinto** (`marcoDelRecinto`), no contra los 900 de siempre: el santo
  vive en el ala izquierda del templo agrandado (x −104), como ya vivían ahí sus ojos.
- **`diablo.test.ts` mira al diablo solo** (`capasDe(..., 'el-diablo-que-mea-en-todas-partes')`), como el del Morta: ahora el
  infierno tiene otros dos títeres con partes del mismo nombre.
- **`trazos.ts`** junta la curva, la elipse, la caja y el grano que repetía cada dibujo, y **`juguete.ts`** el DOM de juguete
  de los tests. Los cinco nuevos los usan; los de antes siguen con su copia.

Cada uno trae su bloque de tintas medidas con sharp en `tokens.css`, su bloque en `sitio.css`, su conducta en
`scripts/bestiario/` y su test (9 cada uno). `npm test` (2002), `npm run check` y `npm run build` en verde. Se los vio
animar en el servidor de desarrollo, con el toque disparado a mano, y en sus escenas de verdad.

- `T-509`: verlos en un teléfono de verdad, y que `contenido` lea las cinco estampas; pasar los cinco bloques de tintas al
  lienzo, como `T-507`.

### Enmienda del 2026-10-24 (21): el esclavo encadenado, el dibujo que trajo el usuario

Pedido del usuario, textual, con la imagen: *"Diseña e implementa una bestia del bestiario redondo que sea esta, usa la
imagen de base, es uno de los de la tapa de oktubre, es importante."* La imagen es el estarcido blanco sobre negro del esclavo
que rompe las cadenas, el de Rocambole que ya estaba en la portada (`public/arte/oktubre-cadena.png`). La escribe el hilo
principal en la rama `bestiario/esclavo-encadenado`, en un worktree aparte desde `main` en `a206ce2`, porque otra sesión tenía
sin commitear `recortes.ts` y `recortar-bestiario.mjs` en el checkout principal. Sin subagentes. Antes de tomar `T-510` se
miraron todas las ramas: la última era `T-509`.

#### Qué es y cómo se hizo

- **Una bestia nueva, `el-esclavo-encadenado`**, en la prisión de Barbazul, que es de *Oktubre*. No sale nombrado en ninguna
  letra, pero no es del mito: su verso es *"Casi ya no llora, ¡atrapado en libertad!"* (*Preso en mi ciudad*, de ese disco), y
  también *"Nuestro amo juega al esclavo"*. El esclavo sensible y chillón sigue siendo otro: es el de la letra, en su celda.
- **No se redibuja.** El dibujo del usuario quedó como máster (`Docs/UX/recortes-master/esclavo-encadenado.png`) y
  `scripts/preparar-encadenado.mjs` le saca la **silueta maciza** (lo blanco con las rendijas cerradas y los agujeros tapados):
  así el negro de adentro es tinta y no deja ver la prisión, que es lo que le pasaba al busto de Luzbelito. Las cadenas, en
  cambio, quedan caladas, con un canto de tinta de tres píxeles que las despega de los barrotes de la celda de atrás.
- **La imprenta aprendió `href="master:…"`**, como ya sabía `href="tapa:…"`: mete el `.png` de `Docs/UX/recortes-master/`
  adentro de la pieza. Cada pieza es el máster recortado por un polígono (`rig-encadenado.ts`) y teñido con tokens
  (`--bestia-dracula-papel` y `--fondo`): siete piezas, 67 kB. No se tocaron `recortes.ts` ni `recortar-bestiario.mjs`.
- **Dónde**: arrodillado adelante de la celda de los reos (x 975), entre la jaula vacía de la fiera y la reja; se escapó de
  la celda y se quedó ahí. Los ojos de los reos se corrieron adentro de su celda, a la derecha (1056 → 1108).
- **Qué hace**: respira, tironea la cadena, ruge con la cabeza para atrás, aprieta el puño. Tocado, **rompe la cadena**: carga,
  da el tirón, el eslabón salta con una chispa en el rojo de las banderas, la cadena sale despedida hacia la jaula y él ruge.
  Después la cadena vuelve a estar en el puño y él baja un poco la cabeza: atrapado en libertad. Pide un sacudón de cámara.
  Con movimiento reducido, el toque lo pasa de la pose del dibujo a la de la cadena rota.

#### De qué disco: rotulado, no afirmado

El usuario lo pone en la tapa de *Oktubre*, y es lo que piensa casi todo el mundo. Pero `INV-02` reportó que la figura no
venía en el vinilo del 86 y que se difundió con la reedición en CD, y eso sigue sin ficha (`public/arte/README.md`, "Lo que NO
va acá"). La ficha lo dice como **leyenda**, con las dos versiones, y la estampa dice "el dibujo de Rocambole que la gente
asocia con Oktubre", que es cierto se cierre como se cierre. Si `investigador` cierra la pregunta, se cambia el rótulo y nada
más.

`encadenado.test.ts` (7), y los conteos de la prisión y del elenco. `npm test` (2009), `npm run check` y `npm run build` en
verde. Visto en la escena en un iframe de teléfono, y los cuadros del toque renderizados uno por uno.

- `T-510`: verlo en un teléfono de verdad; que `contenido` lea la estampa y la leyenda; la ficha `RES-` que cierre de qué
  edición es la figura sigue pedida en `Docs/SUGERENCIAS/HILO-para-investigador-figura-encadenada.md`.

### Enmienda del 2026-10-28 (22): cinco que eran ojos, con el Alien Duce que pidió el usuario

Pedido del usuario, textual: *"Elegi 5 bestias sin un diseño complejo y diseña e integra al bestiario. Diseños bien
rocambolescos, con personalidad y animaciones complejas. Que tengan buenos detalles de la letra."* Y en la mitad: *"Que una de
las bestias sea alien duce. Las demas elegilas"*. La escribe el hilo principal en la rama `bestiario/cinco-mas`, sobre `main` en
`0260770`. Sin subagentes. Antes de tomar `T-511` se miraron todas las ramas: la última era `T-510`.

#### Cuáles, y por qué esos

Se contó, entorno por entorno, quién seguía siendo ojos en lo oscuro. El bajo tenía uno solo del elenco (el rato) y dos ojos
con mucha letra; los techos, catorce bichos y dos títeres. Entre los que seguían siendo ojos se eligieron los de letra con más
objetos para dibujar. El reo semental, que estaba en la lista, salió para dejarle el lugar al Alien Duce.

- **El Alien Duce** (Cybersiberia, *Alien Duce*, *Último bondi a Finisterre*): adentro de la pantalla de ojo de buey de la tele
  grande, que ya era el ojo de buey de esa tapa, cortado por el círculo. Busto de dictador de opereta, con la quijada para arriba,
  charreteras y botones de cromo, banda roja y medallas (un disquito, un ticket, una tecla); el cráneo es una **bola de espejos**
  (*"su look bola de efectos"*) que tira puntos de luz por la nieve y el acero, y le tapa hasta las cejas. Antenas con lamparita.
  Tocado se aplasta contra el vidrio gritando (*"no quiere estar jamás en la TV"*), le sale por la boca, atravesando la pantalla,
  el ticket del súper con el evangelio garabateado, que llega a la nieve; lo chupa, mastica y lo escupe hecho un bollo (*"chupa y
  escupe al fin"*). El ticket no dice la marca del súper: la letra la dice, el dibujo no la pinta.
- **Las sirenas** (el bajo, *Barbazul versus el amor letal*, *Gulp!*): dos, porque la letra las nombra de a dos. La gata linda,
  con orejas y bigotes de gata, la camisa apretada y un prendedor radioactivo que brilla; y la llena, redonda como una luna, con
  el botín que reclaman para la prisión, que es un botín de cordones. El agua las corta en la cintura con un `clipPath` en sus
  coordenadas, y por adentro de ese corte se zambullen. Tocadas, cantan para el lado del fuego, golpean el agua con la cola, se
  zambullen y salen.
- **El amorcito que mordió el vidrio** (el bajo, *Ñam fri frufi fali fru*, *Gulp!*): colgada del marco de su ventana rota, con
  los codos apoyados, un vidrio entre los dientes y el sifón en la mano. Borracha: se mece, tiene hipo de soda, dormita. Tocada
  muerde alocada: el vidrio salta en migas, aparece el **¡ÑAM!** escrito en el aire con la letra a mano de la tapa, y cabalga en el
  marco revoleando el sifón. Al final ya tiene otro vidrio.
- **El gato matón** (los techos, *Rock para el negro Atila*, *Lobo suelto*): en la letra el gato matón es la cana, así que tiene
  gorra de vigilante con la sirena nueva arriba (naranja y azul de *Cordero atado*, la tapa gemela) y la matraca de ocasión con
  la etiqueta del precio colgando; el collar es la cadena de gillettes de la tapa. Agazapado en la chapa del canto, a la izquierda
  de donde camina el Atila. Tocado sale de operativo: sirena, matraca, meneo, salto adonde estaba el ratón, y nada.
- **Mandinga** (el infierno, *Rato molhado*, *Momo sampler*): como la letra lo llama sombra chinesca, **es un títere de sombra**,
  un recorte de perfil sostenido con varillas desde abajo, en el violeta casi negro de la contratapa con el calado de plata del
  medallón. Las botas nuevas son lo único que brilla (*"su cara es tan expresiva como el par de sus botas nuevas"*). Tiene un
  candil en el piso y su sombra en la pared del fondo, que muestra los cuernos largos, las garras y la cola que el recorte no
  muestra. Tocado saluda sacándose el sombrero (y se le ven los cuernos), la sombra crece, un fogonazo encandila y se pone de
  canto: se va. Las varillas de las manos son una raya de largo 1 que la cuenta gira y estira desde la mano hasta abajo del piso.

#### Lo que se tocó alrededor

- **Los ojos del ratón** bajaron a la chapa, delante de la cara del gato (344, 252 → 370, 282).
- **`rato.test.ts` mira al rato solo** (`capasDe(..., 'el-rato-molhado')`), como ya hacían el del diablo y el del Morta: ahora el
  bajo tiene otros títeres con partes del mismo nombre.
- Las cinco estampas se reescribieron con el molde de la vigésima; la de Mandinga entra justo en los 320 del schema.

Cada uno trae su bloque de tintas medidas con sharp en las tapas de `public/tapas/` (`tokens.css`), su bloque en `sitio.css`,
su conducta en `scripts/bestiario/` y su test (7 u 8 cada uno). `npm test` (2046), `npm run check` y `npm run build` en verde.
Se los vio en sus escenas con la imprenta, pose por pose, y en la página de cada recinto, en un iframe con `requestAnimationFrame`
reemplazado: viven, y el toque corre entero hasta abrir la ficha.

- `T-511`: verlos en un teléfono de verdad, que `contenido` lea las cinco estampas, y pasar los cinco bloques de tintas al lienzo.

### Enmienda del 2026-10-28 (23): siete que eran ojos o una silueta pintada, uno por entorno flaco

Pedido del usuario, textual: *"Elegi otras 7 bestias que no tengan un diseñp complejo y dales un buen diseño rocambolesco con
buenos detalles y una animacion compleja y acorde al personajes"*. La escribe el hilo principal en la rama `bestiario/siete`,
sobre `bestiario/cinco-mas` en `689266f` (la vigesimosegunda, todavía sin integrar). Antes de tomar `T-512` se miraron todas las
ramas: la última era `T-511`.

#### Cuáles, y por qué esos

Uno por entorno con pocos títeres para los bichos que tiene, entre los que seguían siendo ojos o una silueta pintada en el piso.
Se descartaron el drácula con tacones y el lobo suelto, que ya eran títeres de las primeras vueltas.

- **El chivato** (la prisión, *Murga purga*, *Momo sampler*): un chivito murguero parado en dos patas, con levita de lentejuelas,
  galera entre los cuernos, la oreja pegada a la reja de la celda del reo, la libretita y el lápiz atrás de la oreja. La palabra
  sirve para el animal y para el buchón. Solo escucha, anota, mastica la hoja o se hace el distraído; tocado canta la delación de
  murguero, se le vuela la lista adentro de la celda, y se encoge.
- **Los gallos sofocados** (el templo, *Templo de Momo* y *Pool, Averna y Papusa*, *Momo sampler*): dos gallos de fin de fiesta
  apoyados uno en el otro, el del espolón de oro con la botella de licor y el flaco con la flor chillona. Tocados arman una riña
  de opereta, se les ahoga el cacareo y terminan abrazados.
- **La anguila** (el bajo, *Cruz Diablo*, *Luzbelito*): medio hundida en un charco de barro; el cuerpo es una cadena de doce
  segmentos de largo fijo con una onda que viaja de la cabeza a la cola, y el barro corta lo que queda abajo. Tocada salta en arco
  chorreando, se le escapa la burbuja del último aire y el barro se la vuelve a tragar.
- **La lechuza que circula** (el árbol, *Mariposa Pontiac / Rock del país*, *Luzbelito*): lechuza de campanario en una rama seca,
  mordiendo un pito de vigilante, con un boleto pinchado en la rama y una anilla en la pata. Gira la cabeza de más; tocada pita y
  da la vuelta al árbol sin dejar de mirarte.
- **El que mordió el anzuelo** (los astilleros, *Esa estrella era mi lujo*, *Bang! Bang! Estás liquidado*): un pescado iluso
  colgado del labio en la caña del muelle, con la estrella de lata de cebo y los anzuelos viejos de las otras veces. Tocado se
  zafa, se hunde detrás del canto y vuelve a saltar a morder.
- **La piba con la remera de Greenpeace** (la ruta, *Momo sampler*): dormida en la banquina en un almohadón de sillón, o
  haciéndose. La remera lleva una ballena pintada a mano y no el logo (el precedente del ticket del Alien; lo mira su test).
  Abre un ojo cuando pasa un fierro; tocada ronca de mentira, espía, se pone colorada y se vuelve a tirar.
- **Las antiguas lobas** (el monte, *Barbazul versus el amor letal*, *Gulp!*): dos lobas viejas echadas como muertas, una con la
  boca pintada y el collar roto, la otra tuerta con catarata. Tocadas se paran crujiendo, aúllan a dúo, trotan de jóvenes un
  momento y se vuelven a echar.

#### Cómo se hizo, y lo que se tocó alrededor

- El hilo principal armó primero el andamiaje (esqueletos registrados en `elenco.ts` y `vivos.ts`, y bloques vacíos con sus
  marcadores en `tokens.css` y `sitio.css`), y cada bestia la dibujó y animó un subagente propio (siete en paralelo, en Opus), que
  escribió solo sus archivos y su bloque y miró sus poses impresas antes de entregar. Lo compartido lo integró el hilo principal.
- **Se sacaron del piso** las siluetas pintadas de la lechuza (árbol), del pescado colgando de la línea (astilleros, queda la caña)
  y de la piba (ruta), en `arte-entornos.ts`, y se reimprimieron esos tres pisos y sus versiones del camino. Sus tests miran que no
  vuelvan. Se sacó `ASTILLERO.pescado` de `rig-entornos.ts`, que ya no lo usa nadie.
- Los ojos viejos se quedan en sus listas (los cuenta `bestiario.test.ts`); `sinTitere` los saca de la escena.
- Las siete estampas, con el molde de la vigésima; los discos se cotejaron contra `cancionero.json`.

Cada uno trae su bloque de tintas medidas con sharp en su tapa, su bloque en `sitio.css`, su conducta y su test (8 o 9). `npm test`
(2105), `npm run check` y `npm run build` en verde. Los siete se vieron vivir y responder al toque en la página de su recinto,
en un iframe con `requestAnimationFrame` reemplazado, sin errores.

- `T-512`: verlos en un teléfono de verdad, que `contenido` lea las siete estampas, pasar los siete bloques de tintas al lienzo, y
  ver si `arte-desencarnada.ts` estira `ruta-piso` en su retrato (lo señaló el que hizo la piba: pinta en 0,0,900,640 una pieza
  de caja 0,200,900,440).

### Enmienda del 2026-10-29 (24): siete que seguían siendo ojos, uno por entorno y sin repetir bicho

Pedido del usuario, textual, igual que la vigesimotercera: *"Elegi otras 7 bestias que no tengan un diseñp complejo y dales un
buen diseño rocambolesco con buenos detalles y una animacion compleja y acorde al personajes"*. La escribe el hilo principal en la
rama `bestiario/siete-mas`, sobre `bestiario/siete` en `2dd328b` (la vigesimotercera, todavía sin integrar en el #86). Antes de tomar
`T-513` se miraron todas las ramas: la última era `T-512`.

#### Cuáles, y por qué esos

Uno por entorno entre los que seguían siendo ojos, sin repetir un bicho que ya tuviera títere (por eso no la rana rubia, que con la
princesita serían dos sapos, ni el joven lobo, al lado de las lobas). Entran cuatro entornos que la vigesimotercera no tocó: el
infierno, Cybersiberia, la mesa y los techos.

- **El diablo de muchos cuernos** (el infierno, *El infierno está encantador esta noche*, *Gulp!*): el portero del salón, de levita,
  monóculo y guantes, con ocho cuernos de ocho bichos distintos que le hacen de perchero (la galera de un invitado, la ficha del
  guardarropa). Solo convida, mira el reloj, se rasca entre los cuernos, se le cae el monóculo o golpea la cola; tocado cierra un
  ojo y se cuenta los cuernos de a uno, y cuando termina le brota otro.
- **La princesita sapito** (Cybersiberia, *Las increíbles andanzas del Capitán Buscapina…*, *Último bondi a Finisterre*): el cuento
  al revés, una sapa con corona de lata torcida, jirón de tul y un zapatito de cristal en la punta de los dedos, en un trono de
  nieve. Croa, caza copos con la lengua, se endereza la corona, tirita; tocada pone la trompa entre chispas, puf, y sigue sapo.
- **La tipa rapaz** (la mesa, *Un poco de amor francés*, *La mosca y la sopa*): señora de fiesta recortada de una revista de
  sociales, con nariz de pico, estola de plumas y uñas de garra, persona y no caricatura. Gira la copa, ojea los platos ajenos, se
  ríe de costado; tocada se queda con la billetera del mantel, se guarda el billete y brinda como si nada.
- **El ratón** (los techos, *Rock para el negro Atila*, *Lobo suelto*): ratón de canaleta todo hocico, con la oreja mordida, una
  curita en la cola y un queso de rallar robado. Olfatea, se lava la cara, se para a mirar, se esconde, roe; tocado huele al gato
  matón, se congela, se tira a la canaleta y vuelve a asomar el hocico.
- **La polilla** (el templo, *Murga de la virgencita*, *Momo sampler*): polilla de ropero colgada del cable de la guirnalda como
  del pasamanos del colectivo, con la estampita de la virgencita en las alas de adelante y un ala zurcida. Trae su foco; sola da
  rondas en espiral y se golpea contra el vidrio, que se hamaca y titila; tocada va derecho, se da el golpe, queda mareada e insiste.
- **El botija rapado** (los astilleros, *Botija rapado*, *Cordero atado*): pibe rapado a las apuradas, con la curita en la nuca, el
  boleto en los dientes y el bolso atado con cinta, en la planchada del ferry. Tararea, mira el reloj y para atrás; tocado corre,
  salta y cae con un pie en la borda, y el «¡Zafó!» de la letra con el boleto en el aire.
- **El jocker burlón** (el árbol, *El árbol del gran bonete*, *Último bondi a Finisterre*): bufón de baraja vieja colgado de un
  brazo de la rama baja, con la cara partida como una figura, el bonete de tres cascabeles, los cuatro ases y la estrella de lata
  del Sur. Se hamaca, abanica los naipes, se ríe del ángel de abajo; tocado da el molinete y se da vuelta como un naipe: el dorso,
  el as de picas, y otra vez él.

#### Cómo se hizo, y lo que se tocó alrededor

- El hilo principal armó primero el andamiaje (esqueletos registrados en `elenco.ts` y `vivos.ts`, bloques vacíos con sus
  marcadores en `tokens.css` y `sitio.css`, `elenco.test.ts` de 38 a 45), y cada bestia la dibujó y animó un subagente propio en
  Opus, **de a tres por vez** como pide la regla de la PC (la paginación estaba en 14 GiB): cada uno escribió solo sus archivos y
  su bloque y miró sus poses impresas antes de entregar. Lo compartido lo integró el hilo principal.
- **Se sacaron del piso** las siluetas pintadas de la princesita (Cybersiberia), la tipa (la mesa), el botija (astilleros) y el
  jocker (el árbol), con el ayudante `bonete` que quedó sin uso, en `arte-entornos.ts`; se reimprimieron esos cuatro pisos y sus
  versiones del camino. Sus tests miran que no vuelvan.
- Los ojos viejos se quedan en sus listas (los cuenta `bestiario.test.ts`); `sinTitere` los saca de la escena.
- Las siete estampas las propuso cada dibujante y las revisó el hilo principal contra el dibujo (a la de la polilla se le corrigió
  que la estampita va solo en las alas de adelante).

Cada uno trae su bloque de tintas medidas con sharp en su tapa, su bloque en `sitio.css`, su conducta y su test (8 o 9). `npm test`
(2164), `npm run check` y `npm run build` en verde.

- `T-513`: verlos en un teléfono de verdad, que `contenido` lea las siete estampas y pasar los siete bloques de tintas al lienzo.
  Queda una idea del que hizo el ratón: que cuando se toca al gato matón el ratón ya esté escondido, lo que pide que `vivos.ts`
  avise a un vecino del toque ajeno. Y del botija: el molinete de brazos del toque roza un instante el pañuelo de la hija del
  fletero.

### Enmienda del 2026-10-29 (25): cinco que seguían siendo ojos en la profundidad de la noche

Pedido del usuario, textual: *"Elegi diseña e integra 5 bestias del bestiario. Que hoy sean ojos en la profundidad de la noche, dales
vida, animalos, dales detalles unicos, estas haciendo un trabajo increible."* La escribe el hilo principal en la rama
`bestiario/cinco-noche`, sobre `bestiario/siete-mas` en `49351b3` (la vigesimocuarta, todavía sin integrar en el #88). Antes de tomar
el número se miraron todas las ramas y `T-513` era el último; la tarea se escribió como `T-514` y **se renumeró a `T-516`** al
fusionar, porque `T-514` y `T-515` ya eran de la pulida (`D-83`, #91), que llegó antes a `main`.

#### Cuáles, y por qué esos

Se contó, recinto por recinto, cuántos títeres del elenco tiene cada uno y cuántos siguen siendo ojos: el infierno ya no tiene
ninguno; el monte tenía dos títeres y ocho pares de ojos, la prisión tres y cinco, el bajo cuatro y cuatro, la mesa cuatro y ocho,
los techos cuatro y siete. Uno por cada uno de esos cinco, elegidos por lo que la letra deja animar y por lo que tienen de noche:

- **El rey de esta jungla** (el monte, *Etiqueta negra*, *Lobo suelto, cordero atado*): la tumba en la ladera, entre los árboles,
  arriba del borde del piso. La letra no dice qué bicho era el rey: acá es un león viejo, con la oreja mordida, una cicatriz cosida
  en la frente y un colmillo partido, enterrado en un montículo de tierra removida del que asoman los ojos, la frente y la melena
  con una raíz enredada: *mira crecer las flores desde abajo*. La cruz son dos palos de rama atados con alambre, con una etiqueta
  negra de botella clavada de epitafio; al pie, la corona recortada de una lata de tomate; al lado, el patín de lata con la llave
  colgando y una rueda floja; encima, cuatro flores, florcitas blancas y un hueso que asoma. Solo mira una flor y otra, se abre un
  capullo, la rueda gira con el viento, cae un pétalo, cruza un escarabajo que sigue con los ojos, o duerme un rato largo; tocado,
  la tierra tiembla y se parte, asoma hasta la boca, la corona le salta a la cabeza torcida, ruge sin voz, las flores crecen y se
  abren todas, el patín se suelta y rueda, la cruz se tambalea, y se hunde despacio.
- **El ahogado y su fiel fantasma** (el bajo, *Divina TV Führer*, *Oktubre*): dos en un títere, en el agua de la izquierda, entre el
  borde del recinto y el bote dado vuelta, con la línea del agua en 500. El ahogado tiene los ojos desorbitados con venitas, el pelo
  y el bigote pegados, la piel verdosa (el negro de la xilografía de *Oktubre* tira a verde de agua), una mano arriba que parece
  pedir auxilio pero tiene la moneda para el barquero, la otra agarrada a un salvavidas desinflado rojo de bandera, y el sombrero
  de fieltro flotando aparte. El fantasma es una sábana con agujeros de verdad (se ve la noche a través), la marca de la planchada,
  un remiendo en punto cruz y la etiqueta del lavadero en la espalda, atada con un piolín al tobillo del otro. Solos, él sube y baja,
  manotea, escupe, hace *glu glu*; ella flota, se infla, se da vuelta, lo sostiene de la cabeza; a veces se miran. Tocados, él se va
  a pique (la mano con la moneda es lo último), el fantasma hace BU con las mangas arriba y se zambulle detrás, silencio con
  burbujas, y salen los dos de golpe, él con un alga y un pescado en la cabeza, ella escurriendo la sábana. El verso lo dicen con el
  BU, a los 1,5 s.
- **El pichón** (la prisión, *Preso en mi ciudad*, *Oktubre*): un pichón de paloma de ciudad, de los feos, parado en el alféizar de
  la ventana del fondo, del lado de adentro de la reja (capa `atras`; las plumas, el fogonazo y los agujeros van delante de la reja,
  sin toque). Plumón crudo entre las plumas nuevas, cañones sin abrir en la panza, cuello tornasolado, pico blando con las
  comisuras amarillas, el ojo grande de susto, una pata vendada con un trapo, y en el ala el hueco de la pluma que le falta. En el
  alféizar, una lata con etiqueta roja y tres tiros, un casquillo entre las migas y una pizarrita con palitos de tiza: la cuenta de
  los tiros que esquivó. Solo picotea, se esponja, se sacude, se rasca, mira al pasillo con un ojo y después con el otro, duerme con
  un ojo cerrado, da dos pasos cabeceando. Tocado, fogonazo desde abajo, salta con las alas abiertas y se tira del lado de la calle,
  vuelan plumas, se abre un agujero nuevo en la piedra que se queda (cada tiro suma uno y un palito; al séptimo vuelve a empezar),
  asoma la cabeza, mira el agujero, se sacude y hace la raya. Los que practican están de este lado; él siempre zafa. Salió chico la
  primera vez (treinta unidades, menos que sus ojos en lo oscuro) y se agrandó al doble, con los ojos corridos en
  `VECINOS_DE_LA_PRISION`.
- **El club de mantis** (la mesa, *Superlógico*, *Gulp!*): tres mantis sentadas a la mesa como señoras de club de barrio, en x 552,
  600 y 638, con la servilleta atada al cogote, muy nerviosas: se hamacan siempre, cada una a su ritmo, como se hamacan las mantis
  de verdad. La de la izquierda tiene un abanico rojo y amarillo con puntilla; la del medio, ojos de oro (los que se veían en lo
  oscuro), collar de perlas y una M bordada; la de la derecha mastica con una pata de no se sabe qué asomándole de la boca y la
  servilleta manchada de tuco. Las tres tienen pseudopupilas que siguen al que mira, ocelos y pinzas con espinas; en la mesa hay
  una fuente de masitas sobre una blonda. El macho es más chico, de moño amarillo con lunares, y llega con un clavel por el mantel
  del lado de la tipa rapaz. Solas giran la cabeza de golpe y las otras la siguen, se limpian una antena, abanican, mastican y
  tragan, chasquean las pinzas, se pasan la fuente, se miran; un tirón de cabeza les hace de pestañeo. Tocadas, el macho llega y se
  quedan quietas siguiéndolo con las pseudopupilas, él saluda y se sienta en el plato, ellas lo rodean y en un cuadro, ÑAC: queda
  el clavel y una antena; mastican, se limpian con la servilleta, se calman, y al rato el macho vuelve a estar llegando. El verso
  sale recién comido el macho. Las tres mantis negras que pintaba el piso de la mesa se sacaron de `mesaPiso()` y se
  reimprimieron `mesa-piso` y `camino-mesa-piso`.
- **El que no se cayó del cielo** (los techos, *Yo no me caí del cielo*, *Gulp!*): sentado de frente en el filo de la chapa, a la
  derecha de todo, debajo del farol del fondo, con las piernas colgando delante de la medianera. El saco verde arrugado, con un
  botón del que queda solo el hilo; la corbata floja con una mancha de ginebra; la servilleta del bar en el bolsillo, con un
  teléfono anotado en birome roja; la medalla de la virgen, que cuelga a plomo; el ojo hinchado con moretón verde y amarillo, la
  ceja cortada, la barba de dos días, la nariz colorada y el pelo revuelto con canas; la media roja con el talón agujereado, el
  zapato a medio salir, un posavasos pegado a la otra suela y la botella vacía en la chapa. **El vaso nunca se vuelca**: `marcas()`
  lo endereza en cada cuadro, y el test lo comprueba en todas las poses. Solo bebe, mira el cielo y niega, se tambalea, bosteza,
  olfatea al gato matón (*hay mucho olor a gato*: está en la misma chapa, a la izquierda) con cara de asco y se tapa la nariz,
  cabecea y se despierta de golpe, hamaca los pies hasta que el zapato casi se sale, y la botella rueda y vuelve. Tocado, se
  tambalea, se cae y queda colgado de una mano del filo, se balancea y patalea, se sube con un codo y después con el otro, se
  sacude el saco y brinda mirando para arriba; ahí dice el verso.

#### Cómo se hizo, y lo que se tocó alrededor

- El hilo principal eligió los cinco contando títeres y ojos por recinto, armó primero el andamiaje (esqueletos registrados en
  `elenco.ts` y `vivos.ts`, bloques vacíos con sus marcas en `tokens.css` y `sitio.css`, `elenco.test.ts` de 45 a 50), y cada
  bestia la dibujó y animó un subagente propio en Opus, **de a tres por vez** como pide la regla de la PC (la paginación estaba en
  1 GiB y había 25 procesos `claude` abiertos, más de los 20 que la regla manda avisar): cada uno escribió solo sus cuatro
  archivos y sus dos bloques, midió sus tintas con sharp en la tapa de su disco y miró sus poses impresas antes de entregar. Lo
  compartido lo integró el hilo principal, que además miró cada títere en su recinto con un previsualizador propio del scratchpad
  (la escena entera a PNG con sharp; el lobo y el cordero del monte no traen pose en el HTML y hubo que posarlos a mano para que
  no taparan todo).
- **El pichón salió chico** la primera vez: treinta unidades de ancho, menos que el círculo de ojos que reemplazaba, imposible de
  tocar en un teléfono. Se le pidió al dibujante que lo agrandara: quedó a escala 1,45 (unas 70 unidades de alto, entre tres
  barrotes) y sus ojos se corrieron de [558, 324] a [506, 289] en `VECINOS_DE_LA_PRISION`, con el comentario de por qué.
- **El test del esclavo** armaba la capa `atras` de la prisión sin filtrar por id (era el único de esa capa); con el pichón al
  lado se le metían sus piezas y su `cabeza`. Ahora pide solo el esclavo (`capasDe(..., 1, ID)`), como ya hacían los demás.
- **Las estampas tienen tope**: el schema las limita a 320 caracteres y las cinco propuestas lo pasaban. Se acortaron a mano, sin
  perder lo que el dibujo pone de más respecto de la letra.
- **Se sacaron del piso** las tres mantis negras de `mesaPiso()` (`arte-entornos.ts`) y se reimprimieron `mesa-piso` y
  `camino-mesa-piso`. Los demás ojos viejos se quedan en sus listas; `sinTitere` los saca de la escena.
- Las cinco estampas las propuso cada dibujante y las revisó y acortó el hilo principal contra el dibujo.

Cada uno trae su bloque de tintas medidas con sharp en su tapa (rey 20 en *Lobo suelto, cordero atado*; ahogado 20 y pichón 18 en
*Oktubre*; mantis 17 y cielo 19 en *Gulp!*), su bloque en `sitio.css`, su conducta y su test de 9. Las piezas: rey 28 (171 kB),
ahogado 23 (129 kB), pichón 20 (98 kB), mantis 24 (95 kB), cielo 22 (91 kB).

- `T-516`: verlos en un teléfono de verdad, que `contenido` lea las cinco estampas y pasar los cinco bloques de tintas al lienzo.
  Queda la idea del dibujante del rey de avisar a un vecino del toque ajeno (que el lobo se asome cuando ruge el león), la misma que
  dejó el ratón en la vigesimocuarta.

### Enmienda del 2026-11-05 (26): cinco que seguían sin diseño, uno por región flaca, y el primero de la pastura

Pedido del usuario, textual: *"Elegi 5 bestias ricoteras sin diseños y haceles uno bien rocambolesco con su animacion y detalles de
la letra. Que sea bien detallado y pulido."* La escribe el hilo principal en la rama `bestiario/cinco-sin-diseno`, sobre `main` en
`9fe6a91`. Antes de tomar el número se miraron `origin/main` y las ramas remotas: `T-525` era el último (`D-86`), y `D-87` a `D-89`
están tomados en ramas sin integrar; esto es una enmienda de `D-73` y no toma `D-` nuevo.

#### Cuáles, y por qué esos

Se contó, región por región, cuántos títeres del elenco (o de tapa) tiene cada una y cuántos bichos siguen siendo ojos o una cosa
pintada: la pastura no tenía ninguno del elenco (solo el cordero y la vaca, que son de tapa), el monte tenía cuatro de ocho,
Cybersiberia cinco de quince, la prisión seis de once y la mesa cinco de doce. Uno por cada una, elegidos por lo que la letra deja
dibujar y animar al pie:

- **El Rey Garufa** (Cybersiberia, *Las increíbles andanzas del Capitán Buscapina en Cybersiberia*, *Último bondi*): un rey de fiesta
  al que se le terminó la fiesta, parado en la nieve donde estaba su silueta pintada y de donde salen sus huellas. El frac de la noche
  anterior con la camisa afuera y el moño desatado, una corona de lata con una punta doblada y confeti pegado, serpentina enredada en
  los hombros, nieve encima, y el corazón entre las manos al pie de la letra: de verdad, con la aorta cortada, que late y gotea, y en
  el pecho el agujero de donde lo sacó, que brilla con cada latido. **El corazón va donde van las manos**: `manosEn()` calcula las
  dos manos con los brazos girados y el corazón se corre a la mitad entre las dos, así nunca queda en el aire. Solo camina unos pasos
  (`VAGA`, de la sapita a los ojos de Comboman, y se da vuelta), mira el corazón, tirita y se le cae confeti, baila un pasito de la
  fiesta, suspira una nube de vaho. Tocado, ofrece el corazón con los brazos estirados, late fuerte y grande, el hueco le brilla al
  ritmo, gotea, le vuelve la sonrisa, cae el confeti, y lo guarda. Su silueta, la corona y el corazón pintados se sacaron de
  `cyberPiso()` y se reimprimieron `cyber-piso` y `camino-cyber-piso`; las huellas se quedan.
- **El joven lobo** (el monte, *La parabellum del buen psicópata*, *Lobo suelto*): sentado en el borde del cráter de un volcán chico,
  arriba a la derecha del monte donde estaban sus ojos, con la lava abajo que le prende la panza. Se quema de adentro, al pie de la
  letra: una brasa en el pecho que late y se ve entre las costillas, llamas cortas en el lomo como en un leño, la punta de la cola
  chamuscada que humea. Flaco y joven, con el aro azul en el ojo de los lobos de la tapa. Solo aúlla al monte con el vaho que sube,
  se rasca con la pata de atrás donde le arde, se mira la cola que humea, mira el cráter y saltan chispas, se sacude. Tocado se
  yergue, aúlla largo al cielo, la brasa al rojo y las llamas altas, el volcán hace erupción, y del aullido sube un humo con forma de
  corazón. **En el camino baja con el volcán entero** (`bajan`, 116): en el recinto está entre las tiras de arriba y en el tramo
  largo el cráter pisa el piso. El volcán se recortó para no salirse del recinto por la derecha.
- **El reo semental** (la prisión, *Barbazul versus el amor letal*, *Gulp!*): en la celda grande del ala de la izquierda, donde
  estaban sus ojos, detrás de la reja (capa `atras`, con su propia reja tallada delante como el esclavo, y recortado al hueco de la
  celda; el piso de esa celda cae fuera de la pantalla y el charco se arma en el borde de abajo). Un toro de preso: el cuello más
  ancho que la cabeza, el pecho peludo que abre la camisa a rayas, la chapa con el número, el jopo con gomina, la nariz rota, un
  tatuaje verde de un corazón con un puñal, los dos puños cerrados en los barrotes. Suda a chorros. Solo suda y sacude la cabeza,
  resopla, suelta un barrote y se mira el bíceps, se ablanda un poco y se asusta, mira para los costados. Tocado se licúa, al pie
  de la letra: la cara se estira desde la coronilla, el jopo cae, las rayas chorrean del ruedo, baja entero por la reja **con los
  puños todavía agarrados** (el brazo sube lo que baja el cuerpo y se estira desde el puño), queda hecho un charco a rayas con los
  dos ojos flotando, y se vuelve a armar de abajo para arriba. Sus barrotes van en el papel de la talla (`--bestia-dracula-papel`)
  y nada más: la reja es la de la prisión.
- **El moscón zumbón** (la mesa, *Murga purga*, *Luzbelito*): el vaso boca abajo que pintaba el piso de la mesa (`MESA.vaso`) pasa a
  ser el títere, con el moscón adentro: gordo, peludo, el tórax de bronce, el abdomen negro con el brillo de aceite, los ojos rojos
  compuestos con el facetado, la trompa de esponja, las alas de vidrio con las venas. El vaso tiene el vaho donde respira, los
  rayones de tanto pegarle, la pestaña saltada en la boca y la marca de vino en el mantel. **No se sale nunca del vidrio**:
  `adentroDelVaso()` frena lo que se pase, y el moscón va recortado a lo de adentro del vaso. Solo camina de una pared a la otra y se
  da vuelta, trepa por el vidrio y se resbala, zumba y se da contra el culo del vaso (el vaso tiembla, se empaña, estrellitas), se
  frota las patas. Tocado se vuelve loco: da cinco vueltas zumbando, le pega seis veces (el vaso tiembla y se corre por el mantel,
  se empaña entero, se raya más), cae de espaldas, patalea y se da vuelta. El vaso y la mosca del piso se sacaron de `mesaPiso()` y
  se reimprimieron `mesa-piso` y `camino-mesa-piso`.
- **El ovejero** (la pastura, *Vencedores vencidos*, *Un baión para el ojo idiota*): **el primero del elenco que vive en la pastura.**
  Echado sobre un manto negro —la frazada con el rayado a pluma de la tapa, los pliegues y un mordisco en la punta— en el borde de la
  izquierda del claro, donde estaban sus ojos, de donde ve al cordero sin moverse. Lomo negro, patas canela, el antifaz de ovejero,
  el ojo amarillo de fuego con la pupila clavada en el claro, el collar de púas con la chapa y un vellón de lana enganchado. Adelante,
  el plato de lata con los restos que no tocó: dos huesos pelados y una costilla. Solo mira al cordero, bosteza, se lame los belfos,
  aparta el plato con el hocico, se rasca, gruñe bajito; la cola golpea el manto cada tanto. Tocado se para, se le eriza el lomo, las
  orejas atrás, el belfo y los dientes, ladra tres veces sin ruido arremetiendo, patea el plato (los huesos vuelan) y se vuelve a
  echar despacio con el ojo en el cordero. Se dibujó parado y se echa como las lobas (`CAIDA` y `DOBLADA`).

#### Cómo se hizo, y lo que se tocó alrededor

- Todo lo hizo el hilo principal, sin subagentes: cada bestia con sus cuatro archivos (`arte-`, `rig-`, `scripts/bestiario/`,
  `.test.ts`), sus tintas medidas con sharp en la tapa de su disco (un medidor propio del scratchpad: zona, radio, filtro y
  percentiles, como anotan los bloques), y cada títere mirado en PNG con un visor propio (el retrato a imagen, con las piezas
  pasadas a PNG porque librsvg no lee webp) antes de dar por buena una pose. Del visor salieron el hocico más largo del lobo, los
  brazos estirados del rey al ofrecer, y la reja más fina del reo.
- **La pastura entra al elenco.** `capasDe('la-pastura', …)` se dibuja en el recinto del monte (`escena-monte.ts`, en las tres
  capas, detrás del cordero) y en el claro del camino (`escenas-camino.ts`, corrido `claro.dx` con `capasCorridas`); los ojos del
  claro del camino pasan por `sinTitere`, que no pasaban; y `elenco.test.ts` sabe que la escena de la pastura es la del monte.
- Las cinco estampas se escribieron largas y se acortaron al tope de 320 del schema sin perder lo que el dibujo pone de más.
- `elenco.test.ts` pasa de 50 a 55.

Cada uno trae su bloque de tintas (rey 20 en *Último bondi*; lobo 17 en *Lobo suelto*; reo 14 en *Gulp!*; moscón 17 en
*Luzbelito*; ovejero 18 en *Un baión*), su bloque en `sitio.css`, su conducta y su test de 7. Las piezas: rey 22, lobo 20, reo 19,
moscón 13, ovejero 18.

- `T-526`: verlos en un teléfono de verdad, que `contenido` lea las cinco estampas, y pasar los cinco bloques de tintas al lienzo.
  Sigue abierta la idea de avisar a un vecino del toque ajeno (que el cordero se asuste cuando el ovejero ladra), la misma que dejó
  el ratón en la vigesimocuarta y el león en la vigesimoquinta.

### Enmienda del 2026-11-13 (27): cinco más que eran ojos o una silueta, uno por región, dibujados por un subagente

Encargo del hilo principal a un subagente Fable (Claude Fable 5.2), en la rama `bestiario/cinco-de-fable`, sobre `9fa0b93`: pasar
de ojos en lo oscuro o de silueta pintada a títere entero a cinco bestias, con *"detalles sacados de la letra, al pie, y
rocambolescos"*. **Las dibujó, las animó y las probó el subagente; el hilo principal las audita después.** Es una enmienda de
`D-73` y no toma `D-` ni `T-` nuevo: el número de la tarea de seguimiento lo toma el hilo principal al integrar.

#### Cuáles

Las cinco las eligió el hilo principal, una por región: los astilleros, la pastura, el monte, la ruta y el bajo.

- **La rana rubia** (los astilleros, *El pibe de los astilleros*, *La mosca y la sopa*): el verso se toma palabra por palabra.
  Es una **rana**; es **rubia** porque tiene peluca, y se le corre; está **tibia** porque toma sol en una reposera arriba de la pila
  de containers, de noche y con llovizna, juntando el farol de la grúa con un reflector de papel de aluminio, y ya está colorada; es
  **haragana** porque le tira un lengüetazo a la mosca sin levantarse y le erra; y está **alquilada**: de la reposera cuelga la
  etiqueta del alquiler, con el piolín. El lustre del muslo es *"el más bello fuselaje que jamás lustró"*. Sola le erra a la mosca,
  mueve el pie, acomoda el reflector, mira de reojo al pibe (que es el que la alquiló, y está sentado al lado), croa bajito y se le
  corre la peluca. Tocada le salta la peluca, se levanta los anteojos, croa tres veces con el buche a pleno, **que la levanta de la
  reposera** (sube después que el buche, no con él), cae, y sin mirar se come la mosca; al rato llega otra. Su silueta se sacó de
  `astilleroPiso()` y se reimprimieron `astillero-piso` y `camino-astillero-piso`. `OJOS_DE_LOS_ASTILLEROS` conserva su lugar,
  porque el pibe la mira ahí (`rig-pibe.ts`).
- **El borrego** (la pastura, *Rock yugular*, *Luzbelito*): *"jugando al borrego te van a carnear"* se toma por el verbo. No es un
  borrego: **juega** al borrego. El vellón es un disfraz, con cierre en el lomo, costuras y etiqueta, y abajo hay un bicho flaco y
  pelado que ya tiene marcados en el cuero, a línea de puntos, los cortes del carnicero. Lleva el *pañuelo rojo* atado al cogote,
  en la yugular, con la herida copiada, y la línea de puntos más gruesa le cruza el cogote, con su tijerita. Suelto abajo y a la
  izquierda del palo, **justo afuera de donde llega el cordero con la soga tirante** (lo mide el test, también brincando). Solo
  brinca, pasta, mira al atado, tira una patada, se rasca y se le resbala el disfraz. Tocado pega un brinco y *caen los disfraces*:
  el vellón no sube con él, se le cae a las pezuñas; queda pelado, temblando, bala sin ruido, se lo sube con los dientes en tres
  tirones y se sacude. El vellón va adentro del cuerpo y descuenta el salto cuando está caído, así queda en el piso aunque brinque.
  **El cogote es una pieza aparte** que gira la mitad que la cabeza en el mismo punto (`COGOTE`): sin él, al agachar la cabeza
  quedaba un hueco. El pañuelo va de dos tintas, el rojo del marco con el canto oscuro de la base del busto y lunares de marfil:
  *Luzbelito* no tiene rojo, y ese naranja solo no se veía sobre el pasto.
- **La liebre muerta** (el monte, *Sorpresa de Shangai*, *Lobo suelto*): panza arriba sobre un retazo de terciopelo (*"voy a
  tumbarme a la Bartola sobre unos terciopelos"*), con la lengua afuera, el ojo cerrado y un montón de guindas al lado (*"¡toda esta
  guinda!"*). Se hace la muerta y le sale mal: espía, se le para una oreja, patea de reflejo, se relame, suspira, y cada tanto le
  pasa una piedra rodando (*"mis penas como piedras caen, ruedan y escapan"*). Tocada se muere más fuerte: las cuatro patas derechas
  para arriba, tiesa, temblando; después espía, levanta la cabeza (las orejas le cuelgan, no se paran), se come una guinda y se
  vuelve a tumbar. **Se mudó**: sus ojos
  estaban abajo a la derecha, en lo oscuro, donde las tiras de adelante le tapaban el terciopelo y la vaca, que se dibuja después,
  le tapaba las patas. Quedó en el borde de abajo del claro (*"tendida en un claro"*), fuera de la soga del cordero. En el tramo
  del camino sigue donde la esperaban sus ojos.
- **El taxi paranormal** (la ruta, *Pensando como una acelga*, *Momo Sampler*): volcado en la banquina de este lado, con las ruedas
  para arriba, donde estaba pintado; **no es del tránsito**, va en la capa de la figura y los fierros le pasan por detrás. Todo lo
  que tiene encima es del tema: *fuera de foco* (un doble soplado que se le despega), *parpadeando a lo gurú-vudú* (el faro prendido
  es un ojo con párpado), *tu cerebro es un jabón* (pompas por el escape), *flor de espadas* (tres naipes en el limpiaparabrisas),
  *chofer suicida* y *cara de loco esqueleto* (el brazo del chofer, puro hueso, con reloj, colgando de la ventanilla), *loco por una
  colilla* (una, humeando en el pasto) y *se te escapa un poquito el diablo* (una cola con punta de flecha, por el baúl). Solo gira
  una rueda y se frena sola, parpadea, larga pompas, se le escapa la cola, tamborilea el chofer, se va de foco y titila la bandera.
  Tocado levita, se va de foco, se le abre el baúl, asoma el diablo, el chofer saluda (*"así también te ves bien"*), cae de golpe y
  se aplasta. **Las ruedas tienen peso**: la isla guarda la velocidad de cada una, la toma rápido y la pierde despacio. **Es negro y
  amarillo**, como el toxi-taxi del carril (`--fondo` y `--acento-2`, las tintas del sitio), con el cartel de TAXI del techo
  aplastado contra el pasto y dado vuelta; las tintas de *Momo Sampler* van en los detalles. La chapa negra se despega de la
  banquina negra con el canto perfilado en plata y el brillo violeta en el lomo. **Va en la capa `delante`**, con sus propias matas
  bajas al pie: en `figura` los yuyos de `ruta-frente` lo rayaban entero. **El diablo cuelga cabeza abajo del baúl**, y en reposo ya
  asoma los cuernos y los ojos (`diablo: 0,6`). Se corrió 22 a la izquierda (`RUTA.volcado.x`, 668) y se agrandó a 0,7. Se sacó de
  `rutaPiso()` y se reimprimieron `ruta-piso` y `camino-ruta-piso`.
- **El polizón del remolque** (el bajo, *Salando las heridas*, *La mosca y la sopa*): el bote dado vuelta que flotaba adelante en
  `bajo-frente` pasa a ser suyo, y el títere es el bote. Verso por verso: *el bote volcó*; *el premio a pique se fue* (la copa,
  hundida de costado, al lado); *todos te daban por muerto* (una corona con su cinta y una vela apagada, arriba de la quilla); *en
  tu remolque* (la soga, que sale de la proa); *sin luz, como un polizón* (a oscuras no se le ve nada: `polizon` va con opacidad 0).
  Solo levanta una rendija por la proa y espía, saca un pocillo de café frío (*"el café con tu suerte se enfría"*), sala el agua
  con un salero, prende un fósforo y lo sopla, y golpea la tablazón tres veces. Tocado lo destapan: el bote se levanta girando en
  la popa, la corona se cae de costado más tarde que el bote, y él queda a la vista, *bien maquillado*, con una curita arriba del
  *lunar* y los *pómulos hundidos*, y *resplandece*; pide silencio con el dedo, baja el bote despacio, lo suelta, y desde abajo
  endereza la corona. Lo oscuro de abajo es una cuña que se abre con el bote, con el canto de la derecha roto a mano, y lo de abajo
  va recortado a la línea del agua. **A oscuras es una sombra con dos ojos** (`luz` y la pieza `polizon-sombra`): por la rendija, y
  cuando el bote baja, no se le ve la cara, que quedaba como una cabeza cortada pegada al agua. La luz se la dan el bote
  destapado y, a medias, el fósforo. El bote se sacó de `bajoFrente()` y se reimprimió `bajo-frente`.

#### Cómo se hizo, y lo que se tocó alrededor

- El molde es el de la vigesimosexta: cuatro archivos por bestia (`arte-`, `rig-`, `scripts/bestiario/`, `.test.ts`), el registro
  en `elenco.ts` y `vivos.ts`, un bloque de tintas en `tokens.css` y otro en `sitio.css`, la estampa nueva dentro del tope de 320.
- **Las tintas se midieron en `public/tapas/`** (las tapas de 320 px y sus contratapas de 320 × 252), con un medidor del
  scratchpad: zona, radio y percentil por luz, como anota cada bloque. Donde la tapa no tiene el color que pide la letra, se buscó
  el píxel más saturado y se anotó como tal: el rojo del pañuelo es el canto de abajo del marco de *Luzbelito*, y el magenta del
  terciopelo es el sello de la contratapa de *Lobo suelto*, el único color de ese disco.
- Cada títere se miró a PNG en su recinto y en su tramo del camino, quieto y en el pico del toque, y además en **una tira de seis
  cuadros del toque**, que es donde se ven las piezas que se separan. De mirar salieron: la mudanza de la liebre, la lengua de la
  liebre para arriba (caída sobre el cachete le tapaba el ojo), el reflector de la rana en abanico (derecho se leía como una
  notebook), las ruedas más altas del taxi, y el canto roto de la cuña del polizón.
- **Hubo una segunda vuelta, auditada por el hilo principal sobre esas capturas.** De ahí salieron: el taxi negro y amarillo, con
  cartel, en la capa de adelante y con el diablo a la vista; la sombra del polizón; el cogote y el pañuelo de dos tintas del
  borrego; los anteojos de la rana, que levantados eran una mata negra y ahora son dos lentes con marco que no se tocan, y su
  peluca, que salta más alto y más tiempo; y las orejas de la liebre, que con la cabeza levantada parecían cuernos.
- `elenco.test.ts` acepta la capa `delante` para un personaje de entorno corrido con `k`: es el taxi.
- Los ojos de `VECINOS_DEL_MONTE` y de `VECINOS_DEL_BAJO` de la liebre, el borrego y el polizón se corrieron adonde tienen el ojo,
  y con ellos los del claro en `camino.ts`. `COSAS_DE_LA_RUTA` se corrió con el taxi.
- `elenco.test.ts` pasa de 55 a 60.

Cada uno trae su bloque de tintas (rana 14 y polizón 12 en *La mosca y la sopa*; borrego 13 en *Luzbelito*; liebre 11 en *Lobo
suelto*; taxi 13 en *Momo Sampler*), su bloque en `sitio.css`, su conducta y su test de 7. Las piezas: rana 15, borrego 16,
liebre 15, taxi 14, polizón 18.

Queda para el hilo principal: la auditoría, verlos en un teléfono de verdad, que `contenido` lea las cinco estampas, pasar los
cinco bloques de tintas al lienzo, y sumarlos a `scripts/bestiario/mirada.ts` cuando ese archivo llegue a esta rama (hoy no
está). Lo que quedó flojo: en el camino, lo de adelante de la ruta es otra capa, con su paralaje, y sus matas le siguen pasando
por delante al taxi mientras se camina; el taxi apoyado asoma las ruedas sobre el carril de adelante; y al borrego, cuando se sube
el disfraz, la boca no llega a tocarlo.

### Enmienda del 2026-11-13 (28): diez más que eran ojos o una cosa pintada, una por región, dibujadas por tres subagentes a la vez

Pedido del usuario, textual: *"Volve a arrancar otra sesion de al menos 10 bestias nuevas."*, con la vara de la vigesimosexta
(*"bien rocambolesco con su animacion y detalles de la letra. Que sea bien detallado y pulido"*). Lo hizo el hilo principal en la
rama `claude/bestiario-diez-ffa47e`, sobre `main` en `8b0d80a`, con `T-528`. **Las dibujaron, animaron y probaron tres subagentes
Sonnet en paralelo, en el mismo worktree**, cada uno con un encargo común (las cuatro reglas del bestiario, el molde de la
vigesimoséptima, cómo convivir y cómo mirar a imagen) y tres o cuatro bestias repartidas según qué pisos tocaban, para no pisarse.
El hilo principal las auditó sobre sus capturas y les devolvió una segunda vuelta a cada uno.

#### Cuáles

Una por región, empezando por el galpón, que tenía un solo títere. Quedaron afuera el infierno (no le quedan ojos), la prisión y los
techos (ocho títeres cada una).

- **La fuente de buñuelos** (`redonditos-de-ricota`, el galpón, del mito y no de una letra): la pila despareja de buñuelos de
  ricota, dorados, con globitos y azúcar impalpable, la receta apoyada contra el plato y unas pinzas de resorte. Sola, el de arriba
  rueda hasta el borde y no se cae (lo afirma el test), la pila se asienta y las pinzas le erran. Tocada ofrece: el de arriba salta
  a las pinzas y sale hacia quien mira, con el azúcar cayendo. **La silla de Patricio Rey no se toca y nadie tiene cara** (también
  lo mira el test). Se sacó la pila de `fuenteDeBunuelos()` y se reimprimieron `galpon-piso` y `camino-galpon-*`. Como no sale en
  ninguna letra, el bocadillo dice el aviso del mito de siempre; su línea, *"Agarrá uno. Son de quien pase."*, va como
  `aria-description`.
- **El héroe del whisky** (la ruta, *Héroe del whisky*, *Bang! Bang! Estás liquidado*): **reemplaza la imagen del fierro**
  `ruta-camion` y viaja en el tránsito, como la Mariposa Pontiac. Tirado en la caja (*"en la caja de un camión"*), con gabardina y
  boina, la boca floja, el gorro hecho con el menú de Tony Soirée, una botella vacía y una guitarra de hueso (*"rock de las
  cavernas"*); las estrellas *"a su alcance"* cuelgan de una caña clavada en la cabina, como la zanahoria del burro, y el perro *"se
  hace notar"*. Solo alcanza una estrella a ciegas y se le escapa, toma de la vacía, se le vuela el gorro, y el perro salta a morder
  las estrellas. Tocado ladra cuatro veces y el héroe se levanta el gorro y abre un ojo. `FIERROS.caja` se agrandó y la Pontiac
  mira ahora la cabeza del héroe (`rig-pontiac.ts`).
- **El rebaño** (la pastura, *El pibe de los astilleros*, *La mosca y la sopa*): *"esos tipos soplan con el viento / al rebaño y su
  temor"*. Tres ovejas apretadas alrededor de una veleta con gallo de lata y una bolsa de nailon enganchada que se infla; miran para
  donde sopla, una más tarde que otra. Solas siguen al gallo (la tercera se pasa de rosca), se les escapa la bolsa por arriba, una
  asoma y la devuelve un ruido. Tocadas saltan en fila, sueltan copos de lana, la veleta gira y vuelven más apretadas. Afuera de la
  soga del cordero.
- **El angelito frito** (el árbol, *Estás frito angelito*, *Último bondi a Finisterre*): sentado en un cráter de pasto quemado, con
  el pelo parado, los ojos en espiral, la aureola torcida que titila como un tubo, plumas carbonizadas y peladas hasta el cañón, y
  el enchufe en la mano (*"vas a poner contacto"*). Un brote se le arrima al pie (*"tu naturaleza te quiere"*) y él lo patea. Tocado
  lo cruza la corriente: se le ven los huesos, se le abren las alas y la aureola sale volando y vuelve torcida para el otro lado. Se
  sacó su silueta de `arbolPiso` y se reimprimieron `arbol-piso` y `camino-arbol-piso`. La tapa no tiene verde: el brote es su píxel
  más verde, anotado.
- **Las almejas** (los astilleros, *La hija del fletero*, *Lobo suelto / Cordero atado*): *"sopa de almejas es todo lo que como"*.
  Un balde con almejas de ojos de persona, el plato de lata con la cuchara, el higo seco que *"nunca tuvo"* y dos cartas mojadas sin
  abrir. Solas charlan abriendo la valva, una se escapa por la tabla y vuelve, y la de la derecha le muerde la punta a la cuchara.
  Tocadas se cierran de golpe, el balde salta, tiran tres chorros y la del medio escupe una perla que cae en la sopa. Se sacó el
  balde pintado de `astilleroPiso` y se reimprimieron `astillero-piso` y `camino-astillero-piso`.
- **El lobo caído** (el monte, *El lobo caído*, *Lobo suelto*): *"dije que el lobo estaba sordo"*. Un lobo viejo, arena y flaco,
  tirado entre raíces, con una **trompetilla de latón** atada a la oreja con piolín y los muertos rayados en una raíz (*"maté y
  maté"*). Solo para la oreja para el lado equivocado, intenta pararse y se cae, raya un tanto y se duerme antes del quinto; cada
  tanto le pasa por detrás el lobo de plata y a la trompetilla no le llega nada. Tocado no se entera durante 1,3 s y después grita
  sin voz tres veces. **En la primera vuelta se leía como una rata**: el hocico largo, las orejas triangulares gachas y la cola
  peluda a la vista salieron de la auditoría.
- **Mister Ed y Huesito** (el templo, *Lavi-rap*, *Lobo suelto / Cordero atado*): *"van a saltar otra vez sin red"*. El caballo que
  hablaba, parado en dos patas sobre un tambor de lavarropas que rueda, con la jaula del pajarito en la pezuña, y Huesito, un
  esqueleto de galera, en el lomo; abajo, la red rota con un agujero. Del número del Morta llevan el toallón y la cadenita. Solos el
  caballo habla sin sonido y se tambalea, el tambor rueda. Tocados el caballo relincha de manos y Huesito da dos mortales, cae por el
  agujero de la red y vuelve a subir. **Ocupaba el hueco de las velas de adelante**: los ojos de la bailarina subieron (de 586 a 480)
  para dejar de contar como parados en el piso, y en `ofrendas.ts` la tanda de adelante de un hueco de menos de 300 cae a 0,3 del
  hueco y no a la mitad. `aire.test.ts` pasa sin cambiarlo y se reimprimió `aire-templo-ofrendas`.
- **Los buitres de la tele** (Cybersiberia, *Estás frito angelito*): *"hay buitres en la tele"*. Dos, en un travesaño oxidado atado
  a la antena con tirantes y alambre, esperando para cenar: servilleta a cuadros en la gorguera, uno con el tenedor y el otro con el
  cuchillo. Solos tamborilean, cuchichean, se afilan los cubiertos y a uno se le suelta la servilleta. Tocados giran de golpe, abren
  los ojos, cruzan los cubiertos y asienten tres veces. Ningún cubierto cruza un ojo (lo afirma el test). Se sacó `buitre()` de
  `tele()` y se reimprimieron `cyber-piso` y `camino-cyber-*`.
- **La hormiga dormida** (la mesa, *Caña seca y un membrillo*, *Lobo suelto / Cordero atado*): *"negrita yace asustada / la hormiga
  se le durmió"*. Panza arriba en el mantel, con el ceño fruncido dormida, la cabeza en un dedal de caña soplada, gorro de dormir,
  zapatillas de baile y la camisa chica colgada del membrillo a un palillo. Sola ronca una burbuja que revienta y la sobresalta,
  sueña que baila y se le duerme una pata. Tocada se despierta y baila de espaldas. **En la primera vuelta se leía como una araña**:
  las seis patas pasaron a salir del tórax, encogidas, con uñita, y la dormida cuelga floja. El membrillo es ahora del títere: se
  sacó con la silueta de `mesaPiso` y se reimprimieron `mesa-piso` y `camino-mesa-*`.
- **Los náufragos** (el bajo, *Canción para naufragios*, *Oktubre*): *"ya no estás solo, estamos todos en naufragar"*. Dos cabezas
  en el agua, agarradas de la mano, en el grabado a la gubia de *Oktubre*, con un salvavidas, un tubo de teléfono de baquelita con el
  cable mojado, una bomba con la mecha prendida y, atrás, la multitud que se adivina. Solos buscan un barco, estornudan, a uno se le
  resbala la mano y se hunde largando burbujas hasta que el otro lo agarra. Tocados cae el rayo dos veces, se alumbra la multitud y
  todos gritan con los brazos arriba. Entre el ahogado y el bote del polizón (lo afirma el test).

#### Cómo se hizo, y lo que se tocó alrededor

- El molde es el de la vigesimoséptima: cuatro archivos por bestia, el registro en `elenco.ts` y `vivos.ts`, su bloque de tintas
  medido con sharp en la tapa de su disco (o en la interior de *En directo* para los buñuelos, que no tiene tapa en `public/tapas/`)
  y su bloque en `sitio.css`. Los slugs de los archivos son cortos: `bunuelos`, `heroe`, `rebano`, `angelito`, `almejas`,
  `lobocaido`, `ed`, `buitres`, `hormiga`, `nau`. Las piezas: 6, 27, 13, 19, 11, 19, 20, 10, 12 y 20. Las tintas: 9, 18, 11, 14, 15,
  10, 13, 11, 13 y 7.
- Uno de los constructores sacó un reloj común de conducta, `scripts/bestiario/vida.ts` (elegir sin repetir, el toque, la pose
  quieta con movimiento reducido), que usan sus cuatro bestias. Las demás siguen con el reloj propio de cada una, como antes.
- **Para convivir tres en el mismo worktree**: cada uno escribía solo sus archivos y tocaba lo compartido con reemplazos chicos,
  imprimía con `--solo` y corría solo sus tests; ninguno hacía commit. Funcionó sin pisarse. Lo único que se cruzó fue un import a
  medio hacer de otro, que rompía la carga de `vivos.ts` en los tests del vecino mientras duró.
- Cada títere se miró a PNG de cerca, en su recinto, en su tramo del camino y en la tira del toque. El hilo principal auditó esas
  capturas y devolvió una segunda vuelta. Además de la rata y la araña: el torso de pan lactal del héroe (gabardina, cinturón, el
  brazo que cuelga por el borde de la caja), las plumas de palito del angelito, el travesaño de los buitres que flotaba, los buñuelos
  que parecían albóndigas en pirámide, la bolsa del rebaño que parecía un huevo, el teléfono de los náufragos que era una mancha
  negra y los chorros de las almejas, que no se veían. Después las diez se miraron vivas en el sitio armado, en el teléfono emulado.
- `elenco.test.ts` pasa de 60 a 70 y mira que las diez sean de regiones distintas.

- `T-528`: verlas en un teléfono de verdad, que `contenido` lea las diez estampas, y pasar los diez bloques de tintas al lienzo.
  Quedó flojo, según los constructores y la auditoría: el torso del héroe sigue parejo; la hormiga y el angelito se leen chicos a
  430 de ancho; los buitres, negros sobre pared negra, dependen del canto; las pinzas de los buñuelos son finas. Ninguna se sumó a
  `scripts/bestiario/mirada.ts`, y siguen sin hacerse los vecinos que reaccionan al toque ajeno (que el perro del héroe le ladre a la
  Pontiac, que el lobo de plata se pare ante el lobo caído).

### Enmienda del 2026-11-16 (29): diez rocambolescas, planificadas y criticadas por Opus, dibujadas por Fable

Pedido del usuario, textual: *"Hace otra sesion de diseño de bestias con opus como planificador y criticdor y fable como
diseñador. Que sea bien creativo y rocambolesco."* Lo hizo el hilo principal en la rama `claude/bestiario-rocambole-3238c6`,
sobre `main` en `57bdae8`, con `T-529`.

**El reparto.** El hilo principal, en Opus, eligió las bestias, escribió el encargo de cada una, miró cada entrega a PNG,
devolvió los arreglos y dio el visto bueno; no dibujó. Las dibujaron, animaron, midieron e imprimieron **tres subagentes Fable a
la vez en el mismo worktree** (A: prisión y techos; B: los tres pisos de `arte-entornos.ts`; C: templo, bajo y monte). Lo
compartido lo integró el hilo principal: las estampas de `bestiario.json`, `elenco.test.ts`, el pliegue final de `elenco.ts` y
`vivos.ts`, y esta documentación. Para que no se pisaran, `elenco.ts` y `vivos.ts` llevaron un andamio con una tanda por
diseñador (`TANDA_29_A`…`C` y marcas `[T-529 X]`), que se plegó en `LUGARES` al cerrar.

**Cómo se trabajó**, en cuatro fases: (1) cada diseñador leyó las cuatro reglas del bestiario, la letra entera y la tapa, y
propuso **dos o tres ideas distintas por bestia**; el hilo principal eligió la más fuerte y la ajustó. (2) Construyeron y
miraron a PNG de cerca, en el recinto, en el camino y en la tira de seis del toque. (3 y 4) **Dos vueltas de crítica** sobre esas
capturas. El encargo común quedó en las notas de la sesión (`encargo-bestias-vuelta-29.md`).

#### Cuáles

Las regiones flacas de títeres no tenían candidatos libres: a la pastura y al galpón no les queda nadie (la silla de Patricio Rey
no se toca), a la ruta solo el zumba y el toxi-taxi, que pisan a los fierros, y al infierno solo Luzbelito, que ya es títere
grande. Por eso hay dos en la prisión y dos en los techos.

- **La fiera más fiera** (la prisión, *Toxi taxi*): *"¿dónde está?"*. **No se dibuja nunca.** En la jaula abierta flota un collar
  de púas a la altura de un cogote que no está, con la chapita girando, la cadena del piso al collar, un hueso recién mordido y
  huellas en la paja. Sola roe y se le cae el hueso, encara la puerta y la puerta se le cierra en el hocico, da tres vueltas y se
  echa. Tocada se tira contra los barrotes, que se comban, y deja cuatro tajos tallados a gubia. Reemplaza al caso de la jaula
  vacía de `recintos.ts`; la jaula y la puerta salieron de `prisionFrente()`.
- **El pajarito del Lavi-rap** (la prisión, *Lavi-rap*): *"debieron preguntar cuánto costaba"*. El pajarito de la suerte que
  saca papelitos, flaco y medio pelado, en una jaula linda con una etiqueta de precio más grande que él. Casi siempre saca uno en
  blanco. Tocado da la buena, y la etiqueta se da vuelta: del otro lado los ceros siguen en una tira abrochada que cuelga. Salió la
  `JAULITA` de `prisionLejos()`.
- **El perro manso** (los techos, *Cruz diablo*): *"come la basofia y no dice nada"*. Un perro xilofón: las costillas afuera,
  numeradas con tiza, una olla con seis cucharones (*"tantos cocineros"*), moretones viejos. El palo lo lleva él, colgado de la
  cola. Tocado mueve la cola, el palo le cuenta las costillas y los cucharones se ríen; él no levanta la cabeza de la olla.
- **El gato que llamás con silbidos** (los techos, *Todo un palo*): gato linyera sentado de espaldas en una señal de tren, con el
  atadito a cuadros, la oreja mordida y nudos en la cola. Los silbidos que no le hacen caso se le apilan al lado como fósforos
  usados (hasta tres, y persisten). Tocado gira una oreja, baja la señal, pasa el tren lejos y se para tarde: *"el futuro llegó
  hace rato"*. Después barre la pila con la cola.
- **El ángel guardián** (el árbol, *La dicha no es una cosa alegre*): *"de todos el más tonto"*. Cara larga de yeso del busto de
  *Luzbelito*, casco de bombero con un cabo de vela, la lona de rescate tendida con su diana, atada a una estaca, mirando una
  percha vacía donde no cuelga nadie, al lado del colgado. Tocado le cae un nido entero en el casco, y recién ahí se tapa con la
  lona. Salió de `arbolPiso` y se corrió un huevo de `arbolLejos`.
- **Los camellos prestigiosos** (Cybersiberia, *Estás frito angelito*): *camello* en los dos sentidos. Dos camellos de sobretodo
  de pelo de camello y cucarda; uno pesa copos con lupa de joyero y los ensobra, el otro vigila. Venden nieve en la nieve. Tocados
  se hacen los camellos: a cuatro patas, rumiando, con el cajón tapado como una joroba más. Drogocop quedó pintado.
- **El as del Club París** (los astilleros, *Blues de la artillería*): *"cabe todo lo tuyo en una maldita valija"*, al pie de la
  letra. Es un naipe, el as de corazones, con galera de cartón, monóculo y bigote postizo. De canto casi desaparece. Tocado se
  pliega y se mete en la valija; queda la galera arriba.
- **El Sheriff** (el templo, *Sheriff*): atiende un tiro al blanco de feria en el ala del templo: *"tres tiros a un peso"*, la caja
  es un frasco de miel (*"la guita es miel"*) y en la fila de ladroncitos de chapa hay un lugar vacío con su cartelito: Alí Babá se
  fue. Tocado caen dos, el tercero erra y él lo tumba con el dedo sin mirar. Ninguna vela le cae encima (lo afirma el test).
- **Los nenes de oro** (el bajo, *Nuotatori professionisti*): dos trofeos de natación en un podio con dos primeros puestos, un
  suero de gaseosa sin marca. Cuando la marea les tapa la plaquita pagan con un pagaré doblado en barquito y el agua baja. Tocados
  se tiran y quedan clavados de cabeza, con las piernas doradas afuera.
- **El animal que no late** (el monte, *Lobo estás*): no late porque está relleno. Un bicho embalsamado de especie dudosa, en
  puntas de pezuña sobre su peana, con paja por la cintura, ojos de vidrio desparejos y su nube quieta que le llueve a él solo.
  Tocado cae el rayo, se abre la puertita del pecho y adentro hay una radio que hace rata-ta-ta: baila tieso tres compases. No
  se reimprimió nada del monte: otra sesión lo estaba rehaciendo (`D-91`).

#### Qué se devolvió en cada vuelta

- **Primera vuelta**: los tajos de la fiera, los fogonazos del Sheriff, el rayo del animal y la aureola del ángel eran haces con
  halo, es decir un glow, y pasaron a tinta plana con canto; las ondas "((( )))" de la radio eran un ícono de interfaz y se
  cambiaron por lo que tiembla. El precio del pajarito se salía del cartón como un error de diagramación. Los cucharones parecían
  bastones; los ladroncitos, teteras con cuernos; los trofeos, bolos. El ángel tenía cara de muñeco infantil y sostenía la lona
  como una mesa; el pajarito era un pájaro azul lustroso de libro de cuentos; el gato, un gato rosa prolijo, con el atadito como
  una fruta. Los camellos parados parecían llevar mochila, y la carta del as era un malvavisco.
- **Segunda vuelta**: el hocico del perro se leía como trompa de elefante; el casco del ángel seguía siendo gorra; un huevo del
  piso le asomaba detrás de la frente; el as salía de la valija con una sola pierna; el brazo del Sheriff era un palo; la marea de
  los nenes dejaba un manchón; el ojo ámbar del animal se perdía.

#### Cómo se hizo, y lo que se tocó alrededor

- El molde es el de la vigesimoctava. Los slugs de archivo son `fiera`, `pajarito`, `manso`, `silbido`, `guardian`, `camellos`,
  `asparis`, `sheriff`, `nenes` y `nolate`. Las piezas: 10, 15, 17, 13, 12, 16, 16, 22, 14 y 20. Las tintas: 9, 10, 14, 14, 17,
  13, 10, 16, 14 y 17, medidas en la tapa de cada disco; donde la tapa no tenía el color se anotó el píxel usado (los moretones del
  perro, la diana del ángel, el ojo verde del animal).
- Se reimprimieron `prision-lejos`, `arbol-piso`, `arbol-lejos`, `cyber-piso`, `astillero-piso` y sus versiones del camino.
  `elenco.test.ts` pasa de 70 a 80. Un diseñador sumó `juguete-tanda.ts`, el DOM de juguete común a sus cuatro tests.

- `T-529`: verlas en un teléfono de verdad y en el sitio armado, que `contenido` lea las diez estampas, y pasar sus tintas al
  lienzo. Quedó flojo, según los diseñadores y la crítica: el tren del gato le roza el sobretodo al Atila en su punta derecha; los
  nenes se ven chicos en el recinto del bajo; la aureola del ángel queda pegada al saco del colgado; el joyero de los camellos
  muestra la joroba menos que el campana; el pliegue del as todavía achica la carta a 0,84. Las piezas `prision-jaula.webp` y
  `prision-puerta.webp` quedaron sin uso y se borraron con el OK del usuario. Ninguna se sumó a `mirada.ts`.

## D-74 — El sitio se muda a una cuenta Hobby de Vercel

- **Reemplazada por `D-130`** (2026-12-28): el sitio volvió a la cuenta Pro. Lo de abajo queda como historia.
- **Fecha:** 2026-10-17
- **Estado:** cerrada — pedido directo del usuario, textual: *"Estoy pensando mudar el proyecto de
  vercel a una cuenta free para poder usar mi cuenta pro en otro proyecto de mayor importancia."*
  La mudanza la hizo el usuario en el panel, guiado por el hilo principal; esta decisión la escribe
  el hilo principal en la rama `vercel/hobby`, sobre `main` en `76cf504`.
- **Cierra** la acción pendiente que `RES-15` le dejó al usuario en `D-15`: el proyecto ya no vive en
  un equipo Pro. En Hobby no hay cargo posible; al agotar un cupo el recurso se frena.

### Dónde quedó

- **Cuenta:** una cuenta de Vercel aparte, con otro mail, cuyo equipo Hobby se llama `knesantos` y
  tiene conectado el GitHub `knesantos`. El proyecto conserva el nombre `arcade-ricotero` (`D-60`).
- **Direcciones:** `fichinricotero.com.ar` (redirige con 308 a `www`), `www.fichinricotero.com.ar` y
  `arcade-ricotero-ochre.vercel.app`. **`arcade-ricotero.vercel.app` murió** con el proyecto viejo:
  da 404 desde el 2026-10-17.
- **DNS:** en NIC no cambió nada, siguen `ns1.vercel-dns.com` y `ns2.vercel-dns.com`. El dominio pasó
  de cuenta con el *Verify & Claim* de Vercel: un TXT en `_vercel.fichinricotero.com.ar`, cargado en
  la zona que todavía servía la cuenta Pro.
- **Verificado desde afuera el 2026-10-17:** `www` responde 200, la raíz 308, un mp3 de
  `public/audio/` 200 con `audio/mpeg`, y `/_vercel/insights/script.js` 200.

### Por qué así y no con *Transfer Project*

La transferencia de Vercel no corta el servicio y mueve el dominio sola, pero pide ser miembro del
equipo de destino (https://vercel.com/docs/projects/transferring-projects, consultado 2026-10-17). El
login Pro no tenía equipo Hobby (su espacio personal era el que estaba en Pro), y a un Hobby no se le
suman miembros. Así que el proyecto se importó de nuevo en la otra cuenta y el dominio se reclamó
con el TXT.

### Lo que se perdió

- `arcade-ricotero.vercel.app`, y con él cualquier enlace viejo a esa dirección.
- La historia de la analítica (`D-56`). En Hobby hay 50.000 eventos por mes y un mes de historia
  (https://vercel.com/docs/analytics/limits-and-pricing, consultado 2026-10-17).

### El riesgo de los commits, y por qué el repo es público

El repo es privado y parte de los commits los firma `Claude <noreply@anthropic.com>`. La documentación
oficial de Vercel se contradice sobre si eso frena un despliegue en Hobby:

- https://vercel.com/docs/git#using-hobby-teams dice que el chequeo del autor solo aplica a
  repos de *GitHub organizations*, no a cuentas personales como `knesantos`.
- https://vercel.com/docs/deployments/troubleshoot-project-collaboration dice, sin esa excepción, que en
  Hobby el autor del commit tiene que ser el dueño del equipo. Y también: *"Collaboration is free for
  public repositories."*

Producción despliega el commit de fusión de cada PR, que firma `knesantos`, y el primero salió bien
(`76cf504`). **Si algún despliegue aparece como *Blocked*, el repo se hace público**: lo autorizó el
usuario el mismo día (*"Si hacer el repo publico facilita todo se puede hacer y corta"*). La historia
ya se revisó para eso: nunca se commiteó un PDF ni un `.env`, y no hay cadenas con forma de clave.
Quedarían a la vista los mp3 de `public/audio/`.

**Pasó el mismo día, y el repo ya es público.** La vista previa del PR #51 (`8217561`) salió *Blocked*
con *"Git author knesantos must have access to the project on Vercel to create deployments"*, y eso que
el commit lo firma `knesantos`, no Claude. El despliegue de `76cf504` había salido porque lo disparó la
importación, no un push: con el repo privado, el próximo push a `main` tampoco se habría publicado. El
usuario eligió hacerlo público (*"Sí, hacé público el repo"*), y el hilo principal lo cambió el
2026-10-17 con `gh repo edit --visibility public`.

### Pendiente del usuario

- Borrar el TXT `_vercel` de la zona del dominio, ahora en la cuenta Hobby.
- Confirmar que Web Analytics figure *Enabled* en el proyecto nuevo.
- Hacer un despliegue de prueba del otro proyecto de la cuenta Pro. Vercel ata cada GitHub a una sola
  cuenta, y conectar `knesantos` a la cuenta Hobby pudo haberlo desconectado de la Pro.

## D-75 — La Redondopedia de noche: un lugar en el borde de la hoja, hilos al pie, y la lectura quieta

- **Fecha:** 2026-10-17
- **Estado:** activa. Pedido directo del usuario, textual: *"Hace una pulida extrema de ui/ux a la
  redondopedia, debe sentirse inmersiva, misteriosa y mistica. Al mismo tiempo debe ser facil de leer
  y que leyendo algo te de ganas de seguir con otra cosa, no de forma forzada sino que cause interes
  real."* La escribe el hilo principal en la rama `diseno/redondopedia-inmersiva`, sobre `main` en
  `83f6172`. Antes de tomar el número se miraron `origin/main` y las ramas remotas: la última es `D-74`.
  `D-75`, `UX-39` y `T-450`+ se acordaron con las dos sesiones del bestiario que corrían a la vez (el
  ciclo 24 del bestiario usa `T-444`..`T-449`).
- **Enmienda** la fila "Redondopedia — un artículo" de `UX-20` §2 (*"Nada de movimiento nuevo"*) y la
  frase de `T-187` que decía que la inmersión de un artículo era *"tipográfica y nada más"*. **No toca**
  `UX-20` §3: rótulos, símbolos y las tres pantallas graves siguen igual que antes.

### El principio: el misterio en el borde, la lectura en el medio

El pedido trae dos cosas que tiran para lados distintos, y `T-187` ya había explicado por qué: un
artículo con clima propio puede ser más difícil de leer y **borrar la frontera entre el hecho y la
leyenda**. La salida fue no tocar el medio. Todo lo nuevo vive en el borde de la hoja (arriba la tapa
y el título, abajo los hilos), y el cuerpo rotulado sigue sobre tinta lisa, quieto, con los rótulos
fríos. Lo único que cambió en el medio es que la letra creció a 17 px.

### Lo que se hizo

1. **El lugar.** Cada artículo trae una tapa velada que sube desde arriba de la ventana, detrás del
   regreso y del título, y se pierde en la tinta antes del cuerpo (`.lugar` en `Base.astro`, prop
   `lugar`). Un disco se viste con su propia tapa, en el detalle de cerca (`<disco>-zoom.jpg`); los demás
   con el fondo de su categoría, el mismo que ya viste esa parte del sitio (`LUGAR_POR_CATEGORIA`, antes
   `DETALLE_POR_VARIANTE`); **los tres graves no llevan nada** (`UX-20` §3.4). Es una `.tapa-fondo` como
   cualquier otra: velo plano (`--velo-tapa`), racleta abajo (con `--desgaste` de 7rem, más lenta) y el
   nombre de tránsito `lugar`, así que **pasar de un artículo a otro corre la cámara de una tapa a la
   otra** sin un nombre nuevo (`ADR-03` sigue con tres). En la computadora se abre hasta 52rem
   (`--ancho-lugar`) con los costados gastados por la misma racleta puesta de canto
   (`--textura-rodillo-canto`). Lleva la deriva de `UX-20` §1.4 atada a su salida de la ventana
   (`view()`, tramo `exit`, la misma `deriva-de-capa` de la multitud, al revés), y con movimiento
   reducido se queda quieta. Reemplaza al recorte chico que flotaba junto al título.
   La portada de la Redondopedia usa el mismo lugar con *Gulp!*; dejó de ser un recuadro.
2. **El título en la letra de la banda.** Redonditos de Ricota Fan (`--fuente-luzbelito`), **si entra
   entero** (`sitio/letras.ts`, vigilado por `fuentes.test.ts` contra el `cmap`), en la tinta de su
   categoría o de su disco, con la sal de la almohadilla como el de cada juego. Hoy entran todos menos
   dos, y los dos van en la rotulada con la misma tinta y la misma sal: *Luzbelito*, porque la letra se
   le parece y no es la suya (`diseno-marca.md`), y Los Decoradores, por los paréntesis. Los graves van
   en la rotulada y en `--texto`, como siempre. *Oktubre* sobre su tapa va en `--texto`: su tinta es el
   rojo de marca, que `D-21` saca de encima de una tapa velada.
3. **Lo que hay adentro**, abajo del título y en registro 3: el sello del tipo (con chapa de `--fondo`),
   cuántos hechos, cuántas leyendas (◆), cuántos testimonios (❝) y cuánto se tarda en leerlo. Es la
   promesa de `D-14` en un renglón: el que va a encontrar una leyenda lo sabe antes de leerla.
4. **Los hilos del pie**, en orden de cercanía:
   - **"Seguí por acá"**: el "vea también" deja de ser un renglón de títulos pelados y pasa a tarjetas
     (`TarjetaArticulo.astro`, la misma de la portada) con el gancho —el arranque del resumen, cortado
     en palabra— y lo que hay adentro: si hay leyenda, **quién da testimonio** ("lo contó Rocambole") y
     los minutos. Un disco lleva su tapa chica.
   - **"Pará la oreja"**: el arranque de una leyenda que vive **en otro artículo**, mejor si es uno al
     que este no manda ya, con su rótulo entero y "Seguí en …". Determinista por artículo, como un libro.
     Entran solo las leyendas que **se cuentan** (circula, corre, cuentan, versión, rumor, se repite):
     la nómina de los Fakires es leyenda en su artículo porque no está confirmada, pero no es algo que
     se le cuente a nadie al oído. **Los graves no la llevan y no la prestan.**
   - **"También anda por"**: los artículos que nombran a este (los entrantes del grafo de `BR-09`) que
     no están ni en el "vea también" ni en la oreja. Al Indio lo nombran 32 artículos, y 27 quedan en
     esa línea. Cada enlace mide 48 px de alto tocable.
5. **La portada**, en este orden: el lugar con el título en la letra de la banda y en el rojo de *Gulp!*;
   **"Pará la oreja", una leyenda por noche** según la fecha del teléfono de quien mira
   (`scripts/oreja.ts`, que mueve un `hidden`; sin JavaScript queda la primera); la clave de los rótulos
   en tres renglones, en vez del párrafo de cinco; las dos puertas aparte; **los saltos a cada parte**,
   con cuántos artículos tiene; y el índice: **los diez discos con su tapa y su año**, y el resto con
   la tarjeta nueva. Lo ya leído se apaga (`:visited`).
6. **La lectura**: el cuerpo a 17 px (de 75 caracteres por renglón a entre 60 y 70), la bajada a 18, y
   más aire alrededor de cada párrafo rotulado.

### Lo que no se hizo, a propósito

- **Nada se mueve adentro del cuerpo.** Ni entrada, ni aparición al bajar, ni nada en los rótulos.
- **Ninguna frase nueva sobre la banda.** El gancho, el rumor y las voces salen de lo que el artículo ya
  dice; si `contenido` reescribe un resumen, cambian solos. La única copia nueva es de navegación y de
  rótulo (`REDONDOPEDIA` en `copy.ts`), y la clave dejó de decir "entre fans" (`voz-ricotera.md` §3.8).
- **Sin sombra, sin degradé decorativo, sin vidrio** (`D-64`, anti-slop): la tapa entra por velo plano y
  máscara cruzada con textura, como todas.

### Verificado

`npm test` (1668), `npm run check` (0 errores) y `npm run build` (163 páginas). Pares nuevos en
`contraste.test.ts` (los títulos sobre el lugar a 3:1, lo de adentro a 4,5:1, *Oktubre* en `--texto`),
en `fuentes.test.ts` (la letra de la banda), en `redondopedia.test.ts` (ganchos, voces, años, entrantes,
la oreja y su ronda diaria) y la isla nueva en el censo de `estilos.test.ts`. Mirado en el navegador a
375 px y a 1366 px: portada, un disco, una leyenda, un tema, la persona más nombrada, los dos títulos
que no entran en la letra y un artículo grave.

### Pendiente

- ~~`T-450`~~ **hecha el 2026-10-17**: la Redondopedia está en el lienzo como **hoja 17, "La
  Redondopedia de noche"** (versión 20, página Aplicación, debajo de la 11). Trae tres teléfonos a
  escala (un disco, una leyenda y un grave), el pie con los tres hilos, las medidas y un así no / así
  sí. La letra de la banda, las dos texturas y las tapas van embebidas, sacadas de `tokens.css` y de
  `public/` en el momento de pegarla. Las medidas llegaron a `tokens.css` primero, como con la mesa
  (`T-319`).
- ~~`T-451`~~ **hecha el 2026-10-17**: `experiencia` escribió `UX-39` y enmendó las dos filas de la
  Redondopedia en `UX-20` §2 (la de los graves y §3 no cambian). De sus huecos (§11), el hilo
  principal cerró el mismo día A1 (las tarjetas de los graves van en la rotulada), A2 (el toque de
  "También anda por"), A7 (12 px para la clave y los saltos) y la excepción de `:visited`, escrita en
  `diseno-marca.md`. Quedan A4 (En vivo podría tomar el lugar), A6 (los ganchos alrededor de los
  graves, de `contenido`) y los criterios M1 a M7 de su §10.
- `T-452`: que `contenido` lea los ganchos y la ronda de la oreja, y los "cuentan los fans" y "los fans
  se pasaron" que quedan en la prosa del Indio y de la leyenda de *Ji Ji Ji* (`voz-ricotera.md` §3.8:
  la gente). Ahora la oreja los muestra fuera de su artículo.
- `T-453`: probarlo en un iPhone. La deriva con `view()` y la máscara de los costados son lo más nuevo.

La propuesta para los tres roles está en `Docs/SUGERENCIAS/HILO-para-experiencia-y-contenido-d75-la-redondopedia-de-noche.md`.

## D-76 — Al bestiario se entra caminando, el camino es la pantalla entera, y suena

- **Fecha:** 2026-10-18
- **Estado:** activa. Pedido directo del usuario, textual: *"El entorno caminable debe ser lo
  principal del bestiario, es decir arrancar ahi y que para salir debas tocar algo, no puedas salirte
  scrolleando sin querer, al final de las escenas que no siga para abajo. Ademas que en cada personaje
  suene la parte del tema que habla de el si tiene, ahora no tenemos eso, hagamos que se escuchen
  recortes como lejos de el album donde esta inspirado o que mas personajes tenga ese entorno."* Y
  a mitad de camino: *"y que se escuchen otras cosas, pasos, sonidos de los personajes, ruidos del
  entorno, que sea todo bien inmersivo"*. La escribe el hilo principal en la rama
  `bestiario/entorno-primero`, sobre `main` en `46d36d1` (con el PR #57 adentro).
- **Es una decisión aparte y no una enmienda de `D-73`** porque cambia la puerta y suma un sentido
  (el oído). Además, las enmiendas de `D-73` las estaban esperando cuatro ramas a la vez. Antes de
  tomar el número se miraron `origin/main`, las ramas remotas y los worktrees: nadie usa `D-76`.
- **Enmienda** la frase de `D-73` que decía que al bestiario se entra por el plano. **No toca** los
  recintos, el plano, las fichas ni la regla de `enEspera`.

### Lo que cambia

1. **La puerta.** El casete B3 de la home y la tarjeta de la Redondopedia llevan a `ENTRADA`
   (`lib/bestiario/camino.ts`), que es el primer tramo: el monte. El plano con los recintos sigue en
   `/redondopedia/bestiario/` y se llega desde el camino con "Al plano".
2. **La pantalla entera.** Con la isla andando, `html.camino-pantalla`:
   - el camino es la página: la cabecera y el tablero (el cartel, la instrucción, la libreta y los
     botones) flotan encima de la escena;
   - no hay pie ni lista abajo, así que el documento termina en el cruce;
   - `overscroll-behavior` saca el rebote y el "tirá para recargar";
   - se sale tocando "Al plano" o un cartel del cruce;
   - la lista de fichas se abre con "Mirá la lista" y se cierra con la cruz o con Escape;
   - en el cruce, el tablero se achica al nombre de la región.

   **Sin JavaScript o con movimiento reducido no cambia nada**: todo queda en el flujo, la lista
   abajo y el pie al final (molinetes abiertos).
3. **El recital de lejos** (`scripts/bestiario/lejos.ts`). Suenan los recortes del disco de la región
   si tiene al menos tres. Si no, los del disco del que salen más bichos del camino (`fondoDe`, en
   `lib/bestiario/sonido.ts`). El monte suena a *Lobo suelto* y la pastura a *Cordero atado*. El
   recorte pasa por un pasabajos, un pasaaltos y un eco corto, todo bajito; a medida que se camina el
   filtro se abre un poco. Cuando suenan los diez segundos de una ficha, el recital se aparta. Un
   renglón dice qué disco suena: es registro 3, y dice la verdad sobre lo que se oye.
4. **Los ruidos del camino** (`scripts/bestiario/entorno.ts`), sintetizados, sin un solo archivo:
   - pasos atados a lo caminado (hojas o pasto), con tope de velocidad;
   - viento, grillos, la lechuza del monte y el cencerro de la pastura, que suena también al tocar a
     la vaca.

   Las recetas por región son números en `RECETAS`, y el test mira que no pidan un sonido que no se
   sabe hacer.
5. **Nada suena sin un toque** (como en `D-66`). Un botón prende el recital y los ruidos juntos, y
   pide la sesión de la música (`sonarAunqueEsteEnSilencio`). Si quedó prendido, la próxima región lo
   recuerda, pero espera el primer toque.

### Lo que queda afuera, y por qué

- **La parte del tema que nombra a cada personaje** (`T-481`). Los recortes del sitio son los
  primeros 15 segundos de cada tema, los temas enteros no están en el repo y no hay minuto de cada
  verso. Hacer sonar el arranque del tema con el verso escrito en el bocadillo sería un rótulo que
  miente. Queda pedido en `Docs/SUGERENCIAS/HILO-sonidos-del-bestiario.md`.
- **Las voces y los animales.** La risa del gordo Pierre la graba el usuario; los perros, los gatos,
  los balidos y los cristales salen de Freesound CC0. El reparto completo, región por región, está en
  la misma sugerencia (`T-482`).
- **Las otras diez regiones** suenan cuando tengan su camino: la receta es un renglón por región.

### Verificado

`npm test` (1691), `npm run check` (0 errores) y `npm run build`. En el navegador del panel, a
375×812:

- el monte arranca con la escena entera y el documento termina en el cruce;
- la lista abre y cierra;
- el botón de sonido baja los recortes de *Lobo suelto*, y la pastura anuncia *Cordero atado*.

**Falta:** oírlo en un teléfono de verdad (`T-483`): el filtro, el volumen relativo, los pasos al
scrollear rápido y la llave de silencio del iPhone.

## D-77 — Los trece entornos se caminan de costado, están conectados y son la pantalla entera

- **Fecha:** 2026-10-18
- **Estado:** activa. Pedido directo del usuario, textual: *"Todos los entornos deben ser caminables y
  conectados. En móvil que haya que scrollear para el lado donde avanzás, no para abajo"*. Y a mitad
  de camino: *"Si el entorno es chico por naturaleza del concepto está bien que no se camine pero debe
  ser inmersivo, siempre en pantalla completa. Que en móvil la ficha tampoco te saque de la inmersión,
  que sea una ficha flotando sin tapar toda la pantalla. El objetivo de esta sesión es conectar todos
  los entornos y hacerlos inmersivos"*, y *"si entrás al bestiario ya estás caminando y con el sonido
  activado"*. La escribe el hilo principal en la rama `bestiario/todo-caminable` (worktree
  `.claude/worktrees/camino-todo`), sobre `main` en `cc58d47`.
- **Es decisión aparte** y no enmienda de `D-73` ni de `D-76`, porque cambia el eje del camino
  (de bajar a deslizar de costado) y cierra `T-470`. Antes de tomar el número se miraron `origin/main`
  y las ramas remotas: nadie usa `D-77`. Se le avisó del número a la sesión que suma diez personajes
  (`bestiario/diez`), que corre al mismo tiempo.
- **Enmienda** de `D-73` (séptima vuelta) la frase *"un píxel de bajar es un píxel de caminar"*: ahora
  es de deslizar. **Enmienda** de `D-76` que sin JavaScript *o con movimiento reducido* todo quedaba en
  el flujo: con movimiento reducido el camino también es la pantalla entera, solo que quieto. Y que el
  sonido arrancaba apagado: ahora arranca pedido y suena con el primer toque.

### Lo que cambia

1. **Las trece regiones tienen su camino** (`lib/bestiario/camino.ts`), en tres formas:
   - **largo**: el monte y la pastura, como estaban.
   - **entorno**: los seis de la décima vuelta, pintados a 2400 de largo con las mismas funciones que
     pintan su recinto (`arte-entornos.ts`, que reciben el ancho: las cosas fijas se corren con
     `k = 2400/900` y lo suelto se siembra a lo largo). Los bichos van en `x·k`, donde el dibujo los
     espera. Tienen paralaje, y lo lejano se acomoda para caer justo detrás del piso cuando el centro
     del recinto (`foco`) pasa por la vista: el disco sigue colgado arriba de la silla vacía y la
     ventana arriba de la olla. Los de adentro (el galpón, la mesa) tienen la pared cerca: el fondo
     va a 0,8.
   - **recinto**: los cinco de títeres (techos, prisión, infierno, bajo, templo), enteros. Son chicos
     por naturaleza: no se caminan, se ven a pantalla completa y se recorren con el dedo, con la
     misma escena y la misma vida que en el bestiario.
2. **Conectados.** Los once nuevos terminan en una pieza de cruce (`camino-<región>-cruce`): la noche
   se come el borde de la escena, apenas (en el bajo hay sirenas en 862 de 900), y la picada se abre
   hacia la luz del disco de cada vecina, que asoma en el horizonte. Ahí, sin ningún bicho abajo, se
   paran los carteles. Todos los carteles llevan a otro camino. El test mira que desde el monte se
   llegue caminando a las trece regiones y que de todas se vuelva.
3. **De costado.** La escena es la pantalla entera (`position: fixed`) y se corre con el scroll de
   costado del navegador, con su inercia: el dedo que baja no hace nada. En la compu, la ruedita (que
   solo sabe bajar) camina de costado, y las flechas, Avance de página, Inicio y Fin también. Donde hay
   capas, la vista queda pegada a la pantalla (`sticky`) mientras la tira pasa, y la isla corre cada
   capa a su velocidad.
4. **La ficha y la lista flotan.** En el teléfono son un recorte despegado de los bordes, abajo, que
   ocupa como mucho el 58 % del alto: la escena sigue ahí arriba. Tocar afuera la cierra. En la compu,
   a un costado, como en el bestiario. Un enlace de "Anda cerca" a un bicho de otra región lleva a su
   camino con su ficha abierta (`#el-id`).
5. **Caminando, el tablero se achica** al nombre de la región y los dos botones.
6. **Se entra con el sonido pedido.** El botón arranca en "Pará", y el recital y los ruidos suenan con
   el primer toque (el navegador no deja antes). Apagado, queda recordado para la región que sigue.
   Cada región tiene su receta (`RECETAS`): suelos propios —tablas, baldosa, chapa, nieve, agua,
   tierra— y lo que pasa cada tanto, sintetizado: la gotera, el motor de los fierros, las moscas, la
   sirena de lejos, el bombo de la murga, las llaves de Barbazul, las brasas, el agua del muelle, la
   bocina del ferry, la tele y el murmullo de la gente.
7. **El plano** sigue en `/redondopedia/bestiario/`, a un toque desde cada camino. Sus rótulos llevan
   ahora a caminar cada región, y los doce recintos tienen su puerta "Entrá caminando".
8. **Por dentro:** la vida de cada recinto salió de la isla del bestiario a
   `scripts/bestiario/recintos.ts`, con un contexto que presta cada isla; el piso de cada tramo lo
   arma `lib/bestiario/escenas-camino.ts`. Las dos islas siguen llevándose solo números.

### Lo que queda afuera, y por qué

- **Los recintos de títeres no se alargaron.** Su arte es de 900 y sus títeres caminan por lugares
  fijos (el drácula por el pasillo, Pierre en el agua). Alargarlos pide pintar de nuevo cada fondo; el
  usuario dijo que lo chico por naturaleza está bien que no se camine.
- **El plano todavía muestra los recintos uno debajo del otro**, en el flujo de la página (`T-491`).
- **Los diez personajes nuevos** de la sesión que corre al mismo tiempo (`bestiario/diez`) entran a
  los recintos de títeres solos; en los seis entornos largos hay que llamar a su `capasDe(..., k)` y en
  la isla a `armarPersonajes` (`T-492`).

### Verificado

`npm test` (1707), `npm run check` (0 errores) y `npm run build` (179 páginas). En el navegador del
panel, a 375×812: la prisión, el galpón, la mesa, la ruta, Cybersiberia, el monte y la pastura de
punta a punta, con el cruce al final; el drácula tocado abre la capa y su ficha flota abajo. A
1280×800, la ruedita camina de costado en la mesa sin mover la página. El plano arma sus recintos con
el módulo nuevo. **No se oyó** nada: el panel no tiene parlantes (`T-490`).

### Abierto

- `T-490`: probarlo en un teléfono de verdad, gama baja e iPhone: el deslizar de costado con inercia,
  el gesto de volver de iOS en el borde, la vista pegada con paralaje, el primer toque que prende el
  sonido y cómo suena cada receta.
- `T-491`: que `experiencia` decida si el plano queda como galería de recintos o pasa a ser solo el
  mapa con las puertas (`T-472` lo preguntaba para los rótulos).
- `T-492`: los personajes de `bestiario/diez` en los caminos largos y en la isla del camino.
- `T-493`: la ficha flotante y la pieza del cruce al lienzo (hoja 08, componentes). No trajeron
  tintas nuevas: todo sale de `tokens.css`.

### Primera enmienda (2026-10-18): el camino liviano, la puerta y los postes del cruce

Pedido del usuario, textual, mirándolo en el teléfono: *"En móvil se ven muy grandes los textos y
tapan a los personajes y molestan. Que se achiquen, que haya para leer solo cuando el usuario quiera.
Usemos el mismo truco para poner la música que con el juego Adiviná el tema, que suene de una. Ahora
suena solo si tocás en la pantalla"*, y después: *"Lo mismo para las fichas, me gustaría que los
caminos estén representados por el entorno para definir a dónde ir, y que los carteles estén arriba
del camino"*. Rama `bestiario/camino-liviano`, sobre `main` en `4072abd`.

1. **El tablero se pliega.** Arriba queda un renglón: la salida chica a la izquierda y el nombre de
   la región chico a la derecha. El nombre es el botón: tocarlo despliega el sello, lo que canta, la
   bajada, la libreta y los botones; caminar un trecho lo vuelve a plegar. El papel de los dos se
   achica, y el toque sigue siendo de `--toque-min` con un borde invisible que se estira afuera. Sale
   el plegado automático de `.camino--caminando` y `.camino--al-final`, que ya no hacen falta.
2. **La puerta.** Deslizar no es un toque para el navegador, así que con el dedo corriendo la escena
   el sonido no arrancaba. El truco de "Adiviná el tema" es que "Jugá" es un toque de verdad y adentro
   de ese toque se despierta la salida. Acá es lo mismo: con el sonido pedido, se entra por una puerta
   que es la pantalla entera, con la escena atrás y el sello «Tocá y entrá con sonido». Ese toque
   prende el recital y los ruidos y abre el camino. Abajo, «Entrá sin sonido» lo apaga y lo recuerda;
   con el sonido apagado de antes no hay puerta. **No hay forma de que suene sin ningún toque**: el
   navegador no lo deja, en ningún teléfono.
3. **La ficha flotante, chica.** En el teléfono, la ficha ocupa como mucho el 42 % del alto (la
   lista, el 46 %), con letra más chica y la figura al costado del texto.
4. **Los carteles del cruce, en postes arriba de su camino.** Donde hay pieza de cruce (los once
   nuevos), cada cartel va clavado en un poste al final de su picada, frente a la luz de su disco: el
   entorno dice para dónde va cada camino. El cruce pasa a ser una capa más, que se corre con el piso,
   y los carteles se ven venir en vez de aparecer. Llevan la flecha y el nombre; lo que canta cada
   región queda para cuando se entra. Las picadas se juntaron en los últimos 250 del cruce
   (`destinosDelCruce`) para que entren en un teléfono parado, y se reimprimieron las once piezas.

**Queda afuera:** el monte y la pastura no tienen picadas dibujadas (su final es el claro del monte),
así que ahí los carteles siguen en columna. Darles picadas pide una pieza de cruce para los largos.

**Verificado:** `npm test` (1707), `npm run check` (0 errores), `npm run build` (179 páginas). En el
panel, a 375×812: la puerta en la prisión, el renglón de arriba plegado y desplegado, la ficha de
Barbazul abierta con él a la vista, y los cuatro postes del galpón sobre sus luces; a 1280×800, los
cuatro de la mesa. **No se oyó** (el panel no tiene parlantes) y falta el teléfono de verdad (`T-490`).

## D-78 — El "Escuchar" de la ficha arranca en el verso de la bestia

- **Fecha:** 2026-10-20
- **Estado:** activa. Pedido del usuario: que en el bestiario el tema *"comience a sonar en el momento
  de la letra que se muestra en pantalla"*; que no se haga a mano, *"probemos el procedimiento
  automático"*; y que de la discografía *"no deberíamos modificar ni eliminar ni crear nada, solo se
  deberían generar recortes en otra carpeta aparte, dentro del repo"*. La escribe el hilo principal en
  la rama `multimedia/redondos-letras-sincronizadas`. Antes de tomar el número se miraron las ramas
  locales y remotas: nadie usa `D-78`.
- **Contexto:** el "Escuchar" de la ficha tocaba el fragmento de "adiviná el tema": 10 s recortados a
  mano (PR #8) desde un punto que no quedó anotado, así que el verso de la bestia casi nunca caía
  adentro. Y en `public/audio/temas/` no hay ningún tema entero.
- **Decisión:** un recorte propio por bestia, que arranca en su verso.
  1. `desdeSeg` es el segundo **del máster** donde empieza el verso, no del fragmento. Sale de
     **LRCLIB** (lrclib.net), la base abierta de letras sincronizadas: se elige la versión de duración
     más parecida a la del máster (±2 s) y se busca el renglón del verso. **De LRCLIB se guarda solo el
     número**, nunca la letra.
  2. `npm run sincronizar-bestiario -- "<carpeta de discos>"` mide el máster con ffprobe, consulta
     LRCLIB y corta 10 s (lo que deja sonar la rocola) desde 0,35 s antes, a 96 kbps mono y -14 LUFS,
     como los fragmentos. Los deja en `public/audio/bestiario/<id>.mp3` y anota todo en
     `src/data/bestiario-sincro.json`, con su schema. **Los másteres solo se leen.**
  3. Lo que no se puede sincronizar queda en `sinSincronizar` con su motivo, y esa bestia sigue
     sonando como hasta hoy.
- **Alternativas descartadas:** guardar `desdeSeg` en `bestiario.json` (lo escribe un script, y
  `bestiario.json` es contenido curado a mano); archivos LRC enteros (la ficha muestra una sola frase,
  y obligarían a bajar el tema entero, 3–4 MB, para oír 10 s); marcar de oído (son 118 versos); y
  alinear con reconocimiento de voz (con esa voz y esa mezcla falla, y habría que revisar todo igual).
- **Primera tanda:** las once bestias con títere (`D-73`). Las once sincronizaron, con la duración de
  LRCLIB a ≤0,3 s del máster. *Yo caníbal* no está en la carpeta oficial y salió de una copia aparte,
  con autorización del usuario.

**Verificado:** `npm test` (1831), `npm run check` (0 errores), `npm run build` (179 páginas, los once
recortes en la ficha). Ningún archivo de las carpetas de discos cambió. **No se oyó** todavía: el
Morta coincide al 80 % con su renglón y es el primero a escuchar.

### D-78, segunda vuelta — Tocar abre la ficha; el verso se lee sin tocar

- **Fecha:** 2026-10-20. Pedido del usuario: *"Que no haya un pre mensaje 'Abrí la ficha'. Que la ficha
  se abra directamente y que, a veces sí y a veces no, las bestias hablen por sí solas [...] un 20%"*, y
  *"que la frase aparezca cuando pasás el mouse por arriba, y al tocar la criatura, suena el recorte y
  se abre la ficha"*.
- **Tocar** un bicho (suelto, el lobo o un títere, que primero hace su gesto) abre la ficha directo. En
  el camino, con el sonido prendido, suena su recorte desde el verso; tocarlo de nuevo lo para. Sin
  recorte propio suena lo sintetizado de siempre (`RECETAS.alTocar`), no un pedazo cualquiera del tema.
  **En el mapa no suena**: no tiene botón de sonido, y explorar de a uno se volvería ruidoso.
- **El verso sin tocar**: con mouse, al pasar por encima. Y solas: una de cada cinco que aparecen en
  pantalla, de a una, con 9 s de aire entre una y otra, nunca con la ficha abierta ni encima de otro
  bocadillo (`lib/bestiario/charla.ts`, con su test). En el teléfono es la única manera de leer un verso
  sin tocar.
- **Se sacó** el botón "Abrí la ficha" del bocadillo, y la bajada del bestiario dejó de explicar el doble
  toque. **Enmienda** a `D-73` en eso: el primer toque ya no es "te dice su verso".

**Verificado:** `npm test` (1836), `npm run check` (0 errores), `npm run build` (179 páginas). **Sin
probar en el navegador** (el panel no tuvo permiso): falta verlo con mouse y en un teléfono.

### D-78, tercera vuelta — Sin puerta: el sonido se intenta al cargar

- **Fecha:** 2026-10-20. Pedido del usuario: *"Sacar lo de tocar y que suene con sonido [...] que suene
  de una"*. **Enmienda** a `D-77`: se saca la puerta ("Tocá y entrá con sonido" / "Entrá sin sonido").
- Con el sonido pedido, el camino lo prende **al cargar**. Si el navegador lo deja, suena de una; si no,
  arranca con el primer toque en cualquier lado (los gestos que ya escuchaba `alTocar`). Deslizar no
  cuenta como toque para el navegador: en el teléfono el primer toque suele ser tocar un bicho, que
  ahora abre la ficha y prende el sonido en el mismo gesto. El botón del camino sigue apagándolo.

**Verificado:** `npm test` (1836), `npm run check`, `npm run build`. **Sin probar en el navegador.**

## D-79 — La entrada del bestiario y los ruidos que se tocan desde archivos

- **Fecha:** 2026-10-23. Pedidos del usuario: *"Mejora de ambiente en sonido del bestiario, mejores
  efectos de sonido, mejores pasos, pasos en el agua, botellas rotas etc"*; *"Que el mapa tenga un
  diseño rocambolesco también y se vea como si estuvieras parado en la entrada de un mundo misterioso
  con un mapa"*; y a mitad de camino: *"Los efectos de sonido van a quedar mejor si buscas una libreria
  con efectos ya hechos y cargados, que hacerlos vos"*.

### La entrada

- El plano del bestiario va **clavado en un cartel de tablones, en la puerta de un mundo de noche**
  (`lib/bestiario/arte-portal.ts`). Arriba asoma el horizonte del mundo redondo: el árbol, el galpón con
  la luz roja, el templo con la guirnalda, la grúa y la antena. Abajo, en la esquina que el círculo deja
  libre, está **el molinete abierto**, que es por donde se entra (los molinetes de `CLAUDE.md`).
- Son cuatro piezas a aerógrafo, que imprime `scripts/imprimir-bestiario.mjs` como las de los caminos
  (excepción declarada de `D-73`):
  - `portal-fondo`: el cielo, el horizonte y el cartel;
  - `mapa-tierra`: el papel viejo con cada región soplada en su disco, que va adentro del SVG del plano;
  - `portal-luz`: el farol y las esquinas oscuras;
  - `portal-frente`: el portón, el arco de hierro, el molinete y la niebla.
- El plano sigue siendo el SVG de siempre, con sus rótulos tocables. Las regiones, el paisaje y las
  bestias quedan en tinta plana encima de la tierra soplada, como sellos sobre un plano pintado. Suma
  un sello **«ESTÁS ACÁ»** sobre la ruta, del lado del molinete.
- Las tintas nuevas son los `--portal-*` de `tokens.css`: la noche sale de *Lobo suelto* y la madera
  del cuero de *Luzbelito*. Ninguna se usa como texto.

### Los ruidos

- `entorno.ts` ahora **toca archivos**. El manifiesto `EFECTOS` está en `sonido.ts`, y los archivos van
  en `public/audio/bestiario/fx/<efecto>-<n>.mp3`.
  - Cada efecto puede tener varias variantes. Nunca suena la misma dos veces seguidas, y el tono y el
    volumen cambian un poco cada vez.
  - Se carga solo lo que pide la región, y sin apuro.
  - **Si un archivo falta, suena la síntesis de respaldo**, que también se mejoró:
    - pasos en dos tiempos, con un modelo por suelo;
    - chapoteo con burbujas;
    - una botella que se rompe;
    - ramas, cubiertos, olla, campanas y metal.
- Cada región tiene **su sala**, una reverberación sintetizada: larga en la prisión y el templo, grande
  en el galpón, casi seca en el monte. Algunas tienen además **un fondo en bucle**: agua en el bajo,
  río en los astilleros, fuego en el infierno, zumbido eléctrico en Cybersiberia.
- **Hoy todas las variantes están en 0**, así que suena la síntesis. Los archivos todavía no se bajaron:
  bajar es un paso que aprueba el usuario, archivo por archivo (`HILO-sonidos-del-bestiario.md`). Los
  bancos candidatos están en `RES-371`. Cuando un archivo entra, se sube su número en `EFECTOS`, el test
  verifica que esté en disco, y se anota en `CNT-01`.
- Para oírlo todo, sin pasar por el juego: `/diagnostico-bestiario/`. Tiene `noindex` y ningún enlace.
  Al lado de cada botón dice si sonó el archivo o la síntesis.

**Verificado:** `npm test` (1838), `npm run check` (0 errores), `npm run build`. En el panel, a 375 px y en escritorio:
el portal armado con el plano y sus rótulos; el diagnóstico tocando por síntesis; el camino del bajo
carga sin errores. **Sin oír**: nadie escuchó todavía la síntesis nueva ni la sala.

### D-79, segunda vuelta — Cada zona del plano con su escena, el plano más grande y el molinete de cancha

- **Fecha:** 2026-10-23. Pedidos del usuario: *"que se sigan diferenciando las zonas, pero que sea más
  grande el mapa, con detalles de cada zona, un diseño más detallado y complejo. Más rocambolesco"*, y
  *"me encanta el molinete también, mejoralo que se vea mejor"*.
- **Las zonas.** Cada región tiene su escena vista desde arriba, a aerógrafo, en la paleta de su disco
  (`lib/bestiario/arte-mapa.ts`).
  - Están repartidas en tres archivos, de a cuatro zonas: `arte-mapa-norte.ts`, `-sur.ts` y `-oeste.ts`.
    Las pintaron tres subagentes, cada uno en el suyo.
  - Cada escena va recortada por el contorno de su región. Los dibujitos planos de `paisaje()` se
    esconden en la entrada, y el borde punteado de cada región sigue marcando dónde termina.
  - Debajo de cada bicho y de cada rótulo quedan valores medios o claros, para que los sellos en tinta
    se lean.
  - La tierra se imprime a 2000 px y pesa 467 kB.
  - Para mirarla mientras se pinta: `node --experimental-strip-types scripts/mirar-mapa.mjs <png> [--zona <id>]`.
- **Más grande.** El plano sale de la columna de lectura: en el teléfono va de borde a borde, y en la
  computadora crece hasta 52 rem. Adentro del cartel también creció: pasó de 920 a 960 unidades.
- **El rótulo del monte** caía justo debajo del de la pastura y no se leía. `lugarDelRotulo` ahora lo
  corre a la punta libre del sector cuando hay un claro debajo.
- **El molinete**, de cancha:
  - el gabinete de chapa gastada, con óxido;
  - la lucecita de paso prendida;
  - el eje y el cubo;
  - tres brazos de caño cromado, con el de arriba levantado, que es el que alguien dejó pasar.

## D-80 — La cámara del camino, la ficha que no tapa y los bichos que no se enciman

- **Fecha:** 2026-10-23. Pedidos del usuario: *"agreguemos también unas animaciones de caminata para la
  cámara y cosas así, que con el meteorito que cae de la vaca cubana se mueva la cámara [...] pensá las
  que hacen falta para que sea más inmersiva la aventura"*; *"agrandar el espacio de los entornos que
  están muy cargados, o separar un poco bestias, como el cordero y la vaca se enciman mucho"*; y *"que
  las fichas se abran de una pero sin tapar nunca a la bestia de la ficha"*.

### La cámara

Son siete movimientos, y todos se apagan con movimiento reducido (`lib/bestiario/camara.ts`, con su
test):

1. **La caminata**: un vaivén atado a lo caminado, con la zancada de los pasos que suenan.
2. **La inercia**: un resorte que adelanta y abre el plano al caminar ligero.
3. **El respirar**: quieto, la escena se mueve apenas.
4. **El sacudón**: un trauma que se suma y se apaga.
5. **El retumbo**: en la ruta, cuando un fierro pasa cerca.
6. **El acercarse**: al tocar un bicho, la cámara se arrima a él.
7. **La entrada**: al llegar, la cámara se asoma y se asienta.

La escena va siempre agrandada un 6 %, y ningún corrimiento pasa ese margen: no se ve el borde.

Los sacudones van por un evento del documento (`scripts/bestiario/sacudon.ts`), así que nadie tiene que
conocer a la cámara. Hoy los piden:

- el meteorito de la vaca, cuando pega (0,95);
- el grito del pibe (0,4);
- el bombo, el vidrio, el metal y la campana, cuando suenan.

### La ficha

Se abre del lado donde no tapa al bicho tocado (`lib/bestiario/hoja.ts`, con su test). Vale en el
camino y en la página del bestiario, si el bicho está en pantalla.

- **En el teléfono**: arriba o abajo, achicada hasta el lugar libre (entre 26 % y 46 % del alto).
- **En la computadora**: a la izquierda o a la derecha. Si igual no entra, la escena se corre lo justo.

### Los encimados

- **La vaca** pasó de x 652 a 712, y el pedazo de satélite cae en (626, 510). El test ahora mide también
  las cabezas: el hocico de la vaca y el del cordero en la punta de la soga.
- **Los recintos cargados** se miden en el navegador:
  - los techos tienen 13 bichos y el templo 11, en 900 unidades; los entornos tienen de 7 a 10 en 2400;
  - los que se enciman están en el bajo, el templo, la prisión y los techos.
- **Los cuatro recintos cargados se ensancharon.** Lo hizo un subagente, uno por uno.
  - La escena sigue en sus 900 y el dibujo se extiende hacia afuera: no se estira nada. El ancho de cada
    uno lo fija `MARCO_DEL_RECINTO` en `rig.ts`.
  - El templo va de −300 a 1200, con una columna y una guirnalda más de cada lado.
  - Los techos van de 0 a 1500, con un segundo farol y más chapas. Limón ahora corre de 560 a 1340.
  - La prisión va de −250 a 1150, con una celda grande en cada ala.
  - El bajo va de −250 a 1200: la pared sigue con la contratapa, y la ventana y el escenario se corren.
  - Los bichos chicos salieron de encima de Momo, Barbazul, Pierre y Limón. El test nuevo
    `recintos-anchos.test.ts` falla si dos pares de ojos quedan a menos de 60, o unos ojos a menos de 40
    de un títere.
  - En el teléfono, los caminos pasaron de 1692 px a entre 2323 y 2449.
  - El templo, la prisión y el bajo ahora se entran por el ala izquierda, no de frente al protagonista.

**Verificado:** `npm test` (1854), `npm run check` (0 errores), `npm run build`.

En el navegador, con un iframe porque el panel oculto no corre `requestAnimationFrame`:

- caminando, la cámara va y viene unos 3 px y se bambolea ±0,1°;
- el meteorito sacude 0,75° al pegar y se calma;
- la ficha de la vaca se abre arriba, sin tocarla;
- ya no se enciman bichos en el bajo, la prisión, los techos ni la pastura. Lo que queda en el templo es
  la caja del brillo del medallón de Momo, no un bicho.

**Sin probar** en un teléfono de verdad, y sin oír.

## D-81 — Las redes: un octavo rol, `difusion`, y la cola en Buffer

- **Fecha:** 2026-10-23. Pedido del usuario: *"Vamos a armar un instagram y un twitter para la
  pagina, arma el rol, la carpeta, las cuentas, las herramientas todo lo necesario para manejar de la
  forma mas automatica y simple las redes."* Y, a mitad de camino, sobre Metricool (que ya tenía con
  la marca de otro proyecto): *"no se usa mucho para torneo, no me gusto"*.
- **Estado:** aceptada. Deja atrás la alternativa descartada de `D-10` (sumar `difusion`), que
  `Docs/EQUIPO.md` ya nombraba como el candidato número uno para cuando hubiera algo jugable.

### Qué se decidió

1. **Entra `difusion` como octavo rol**, con carpeta `Docs/DIFUSION/` y prefijo `DIF-`. La
   justificación del octavo está en `Docs/EQUIPO.md`. Escribe posteos en borrador; no corre
   nada, no busca en la web y no publica.
2. **La cola es Buffer, plan gratis, con su API** (`RES-402`, `RES-407`). Cuesta 0, el plan
   gratis trae clave de API, y Buffer tiene el reloj: ni la API de Instagram ni la de X
   programan (`RES-405`, `RES-406`, `RES-408`), y el sitio no tiene servidor para correr uno.
3. **Las piezas las imprime el navegador** con los tokens y las letras reales del sitio
   (`scripts/redes.mjs`), y viven en `public/redes/`: Buffer baja la imagen por URL, así que se
   publican con el sitio.
4. **Un solo gesto del usuario por semana**: decir que sí a una lista de posteos (`/redes`). Nada
   sale sin ese sí en el chat; publicar es hacia afuera.
5. **Las cuentas las abre el usuario.** Claude no crea cuentas ni escribe contraseñas. El paso a
   paso y la clave de Buffer (en `.env`, que no se sube) están en `DIF-01`.

### Alternativas descartadas

- **Metricool**: el usuario lo descartó. Además el plan gratis no tiene X y la segunda marca
  cuesta 16 EUR por mes (`RES-400`).
- **Publicar directo por las API de X e Instagram**: X cobra hasta 0,20 USD por posteo con
  enlace (`RES-405`), Instagram pide una app de Meta, y las dos piden un reloj propio, que acá
  sería un cron en otro lado.
- **Meta Business Suite**: gratis, pero solo Instagram y a mano (`RES-403`).
- **El programador de X**: es de Premium (`RES-404`).
- **Que `contenido` escriba los posteos**: su vara es el banco y la nota de derechos; un posteo
  tiene otro largo, otra vidriera y un calendario, y meterlo ahí mezcla dos ritmos.

### Camino B, si Buffer no deja X gratis

Instagram sigue por Buffer. X: o Buffer Essentials (5 USD por mes por canal, `RES-402`), o el
lote a mano (`npm run redes -- lote` deja el texto y la imagen de cada uno). Lo decide el usuario
cuando se sepa.

### Consecuencias

- `scripts/redes.mjs`: `validar`, `piezas`, `perfil`, `lote`, `canales` y `cola`.
- `src/lib/difusion/calendario.ts` con su test; `voz.test.ts` lee también los posteos.
- `.claude/agents/difusion.md`, `.claude/skills/difusion-metodo/` y `.claude/skills/redes/`.
- `Docs/DIFUSION/`: `DIF-01` (cuentas y perfil), `DIF-02` (línea editorial) y el calendario, con
  tres borradores (`DIF-10` … `DIF-12`) para la primera semana.
- `INV-400` con `RES-400` … `RES-408`.
- **Sin probar todavía**: la cola contra Buffer de verdad, que necesita las cuentas y la clave.

## D-82 — La marca es la FR coronada, y el sistema de marca vive también en un artifact

- **Fecha:** 2026-10-23. Pedidos del usuario: *"Hay que armar también un diseño de marca, un logo
  todo. Armá un artifact de design system para la marca. Me gusta que el logo sea FR con la
  tipografía del PR de Patricio Rey"*, y después *"Hacé más detallado el logo, o sea que sea más
  parecido al PR real, que no sea simplemente la FR con la tipografía"*.
- **Estado:** aceptada.

### Qué se decidió

1. **La marca es un homenaje al PR coronado.** Toma la composición del logo de la banda, calcada
   sobre la referencia que trae la fuente (`RES-42`, `FOTO.png` del zip de Patricio Rey): la F grande
   que baja a la izquierda en el lugar de la P, la R más chica y más alta, apenas tocándose, y la
   corona torcida arriba, con cuatro puntas de llama, tres joyas, dos perlas y el ala vista desde
   abajo. Las letras son los glifos de la fuente pasados a trazo y girados para calzar, y la F
   reemplaza a la P. **La corona es la misma del original** (enmienda de abajo).
2. **Cinco archivos** en `public/marca/`, impresos por `scripts/generar-logo.py` con los colores de
   `tokens.css`: `fichin-ricotero` (con el nombre abajo, como PATRICIO REY), `fr`, `fr-redondo` (en el
   disco de tinta, como el original), `fr-tinta` y `fr-papel`.
3. **Las redes ya la usan**: la foto de perfil es `fr-redondo` y el banner de X es `fichin-ricotero`
   (`npm run redes -- perfil`).
4. **El sistema de marca se publicó como artifact** (tipo Design System):
   https://claude.ai/artifact/49r6PNWPk241GcQBfNWbZL. Es la versión que leen otros agentes y otras
   herramientas: tokens, letras, voz, logos y cuatro componentes (botón, sello, rótulo y la pieza de
   redes). **No reemplaza al lienzo** de `diseno-marca.md`, que sigue siendo la fuente de verdad: los
   valores del artifact son copia exacta de `tokens.css`.

### Alternativas descartadas

- **La FR sola, con la R encimada sobre la F** (la primera versión de esta misma decisión): el
  usuario la encontró pobre, "simplemente la FR con la tipografía".
- **Usar el PR original**: es el logo de la banda y el sitio no firma en su nombre.

### Enmienda 1 (2026-10-23): la misma corona, y el sitio la usa

Pedidos del usuario: *"está como medio cortada la corona, que sea la misma corona"* y
*"actualizá los logos en la página"*.

- **La corona se vectoriza del original** cada vez que corre `generar-logo.py` (contornos del
  blanco con `contourpy` y Douglas-Peucker, lo negro calado). La dibujada a mano se veía cortada
  y tenía un gris en la cara izquierda que el original no tiene.
- **El sitio usa la marca**, en las cuatro formas que comparten la transición `marca`: el logo
  completo en la portada (`.marca-grande`), en la hoja de cada juego (`.marca`) y en la mesa del
  escritorio (`.caratula-marca`); la FR sola en la cabecera de regreso (`.marca-chica`), a 56 px.
- **Favicon, ícono de inicio y tarjeta para compartir** salen ahora de `public/marca/`
  (`generar-marca-social.mjs`, reescrito sobre `sharp`). La tarjeta dejó la figura encadenada
  de Rocambole, así que su `og:image:alt` ya no lleva ese crédito.
- `fuentes.test.ts` acepta que una forma de la marca sea una imagen, siempre que salga de
  `public/marca/`.
- **Salteó el circuito de `diseno-marca.md`** (primero el lienzo) por pedido directo del usuario.
  Queda pegar la marca en la hoja 01 del lienzo.

## D-83 — La pulida del bestiario: el primer paso, los sellos que se asientan y el anotado a la vista

- **Fecha:** 2026-10-29
- **Estado:** activa. Pedido del usuario, textual: *"Hace una pulida entera del bestiario redondo.
  Mejora diseños, mejora inmersion, animaciones y todo lo que haga mas inmersivo y pulido al sitio."*
  La escribe el hilo principal en la rama `bestiario/pulida` (worktree
  `.claude/worktrees/pulida-bestiario`), sobre `bestiario/siete-mas` en `49351b3` (PR #88, con
  `main` adentro). Antes de tomar el número se miraron las ramas remotas: `D-82` era el último.
- **Es decisión aparte** y no enmienda de `D-80`: no cambia la cámara ni la ficha que decidió aquella.
  Les suma lo que faltaba para que el camino se entienda sin leer, y para que lo que pasa se vea pasar.

### Lo que se vio antes de tocar nada

Se recorrió el bestiario en el panel, a 375×812 y a 1280×800, y se midió en el DOM:

- **Al entrar al monte en un teléfono no había ningún bicho a la vista.** Las antiguas lobas, las
  primeras del camino, arrancan en el píxel 398 de una pantalla de 375, y el tablero plegado (`D-77`,
  primera enmienda) esconde la única línea que decía que se camina deslizando de costado. Se veían
  árboles y tierra, y ninguna pista: un muro en la primera pantalla, que es lo que `CLAUDE.md` prohíbe.
- **Nada confirmaba que un toque anotara.** La libreta vive en el tablero plegado: en el camino,
  "Anotaste 3 de 122" no se veía nunca.
- El bocadillo y la hoja de la ficha aparecían de golpe, sin asentarse, al revés de todo el sitio.
- En la compu la escena no se agarraba con el mouse: solo la ruedita y las flechas caminaban.
- El piso impreso de cada camino vive adentro del SVG, donde el navegador no lo pide hasta armar el
  documento entero.

### Lo que cambia

1. **El primer paso** (`lib/bestiario/camara.ts`, `PRIMER_PASO`; `scripts/camino.ts`). Al llegar a
   un camino por el principio, la cámara camina sola un trecho corto —el 30 % de la vista, 150 px
   como mucho, en 1,6 s, arrancando y llegando despacio— y se para. Se ve que el mundo se corre de
   costado y asoma lo primero que hay: en el monte, las lobas entran en la pantalla. Cualquier gesto
   lo corta (el dedo, la ruedita, una tecla); con movimiento reducido no se da; llegando por `#cruce`
   o a un bicho, tampoco. Es el espíritu de la entrada de `D-80` (la cámara se asoma y se asienta),
   un paso más adelante.
2. **La invitación a caminar.** Hasta que la mano camine por primera vez, el aviso que ya existía
   ("Deslizá de costado para caminar.", registro 3) es un sello flotando abajo de la escena, con la
   flecha de los carteles del cruce, en el papel y el borde de la región. Se va con el primer trecho
   caminado por la mano (80 px que no sean del primer paso) y queda anotado en el teléfono
   (`fichin-bestiario-sabe-caminar`), como la libreta: la región que sigue no lo repite. Solo donde
   no hay mouse (`hover: none`): en la compu alcanzan el primer paso, la ruedita y el agarre. Sin
   isla, el aviso sigue abajo de la escena como estaba, ahora con la flecha.
3. **Los sellos se asientan** (`sitio.css`; `--duracion-sello` en `tokens.css`, 220 ms, a cero con
   movimiento reducido). Nada aparece con un fundido: el umbral de la portada lo dice y es el tic
   anti-slop número uno. Un sello llega ya estampado y termina de apoyar. El bocadillo gira apenas
   alrededor de su punta; la hoja de la ficha baja (o sube, o entra de costado, según el lado que
   eligió `D-80`) los últimos diez píxeles; el sello «Anotado» recién puesto baja de más arriba, que
   es un golpe de sello; la libreta se vuelve a sellar cuando la cuenta sube. `movimiento.test.ts` las
   conoce (`sello-apoya`, `hoja-apoya`) y verifica que el corte las lleve a cero. Cuando el bocadillo
   o la hoja ya estaban a la vista con otro bicho, la isla los vuelve a apoyar
   (`scripts/bestiario/sellos.ts`, compartido por las dos islas).
4. **Lo anotado se ve donde se anota.** La hoja de la ficha lleva, al lado del sello de clase, el
   sello «Anotado» (el mismo del índice) y la cuenta de la libreta: "Anotaste 2 de 122." Las dos
   islas lo ponen en la copia de la ficha. Es la primera vez que en el camino se ve crecer la colección.
5. **La escena se agarra con el mouse.** Con el botón apretado, seis píxeles de movimiento la
   convierten en un arrastre: la escena se lleva como con el dedo, la mano se cierra
   (`cursor: grabbing`) y el clic que cierra el arrastre no toca a nadie. Los bichos siguen con su
   mano de tocar. Es respuesta al gesto: con movimiento reducido anda igual.
6. **Lo impreso que se ve al llegar se pide antes** (`<link rel="preload">` del piso y de lo lejano,
   con prioridad alta) desde la cabeza del documento.
7. **Los chips, las acciones, los rótulos del plano y los botones del camino** responden al dedo en
   `--duracion-toque`, como `.opcion`.

### Lo que no cambia, y por qué

- El resto de la cámara, la ficha que no tapa y los recintos ensanchados de `D-80`.
- No hay anillo ni vibración al tocar un títere: tocarlo abre la ficha, suena el recorte y la cámara
  se arrima. Con eso alcanza, y un anillo más sería el tic del "ripple".
- Las escenas no se alargaron ni se movió ningún bicho de lugar: el primer paso resuelve la pantalla
  vacía del monte sin tocar el arte.

### Verificado

`npm test`, `npm run check` y `npm run build` en verde (los números, en `ESTADO.md`). En el panel,
**con el panel a la vista** —escondido no corre `requestAnimationFrame`, y una espera de un cuadro
cuelga el `javascript_tool`—:

- A 375×812: el primer paso lleva el monte de 0 a 113 px y las lobas entran en la pantalla; el sello
  «Deslizá de costado para caminar» aparece abajo y se va con el primer trecho, y queda anotado; la
  ficha de las lobas abre abajo con `hoja-apoya`, el sello «Anotado» y "Anotaste 1 de 122"; la del
  animal que no late estampa el sello nuevo (`sello-apoya`) y vuelve a sellar la libreta.
- A 1280×800: en la mesa el primer paso llega a 150 px, la mano sobre la escena es `grab`, el sello
  de invitación no se muestra, un arrastre de 400 px camina de 150 a 549 sin abrir ninguna ficha, y
  el mouse sobre la mula de la enfermedad apoya el bocadillo con `sello-apoya` desde su punta.

### Abierto

- `T-514`: verlo en un teléfono de verdad: el primer paso con la inercia del scroll de iOS, el sello
  sobre la barra de Safari, y la hoja al asentarse.
- `T-515`: la hoja 08 del lienzo (componentes): el sello de invitación y el renglón «Anotado · cuenta»
  de la hoja. No hubo tintas nuevas: todo sale de `tokens.css`.

## D-84 — El almanaque del portal: un mes, un afiche

- **Fecha:** 2026-10-29
- **Estado:** aceptada — pedido del usuario, textual: *"Actualicemos la portada de la página, quedó
  vieja de oktubre, que quede hasta el fin del mes, pero ya pensemos otra cosa."*, y sobre la
  propuesta escrita (`Docs/SUGERENCIAS/HILO-para-todos-el-almanaque-del-portal.md`): *"Sí,
  armalo"*. La escribe el hilo principal en la rama `portal/almanaque`, sobre `main` en `b0b0bc2`.
  Antes de tomar los números se miraron las ramas remotas: `D-83` era la última decisión, y
  `T-518` y `T-519` ya eran de `x-sin-scroll` y `x-bestiario-sonido`, así que esta tarea es
  `T-520` y la hoja de `experiencia`, `UX-40`.
- **Consume:** `D-14`, `D-17`, `D-19`, `D-49`, `D-65`, `D-72`, `D-75`, `UX-25` §1, `UX-35` §2.4,
  `UX-40`, `RES-210`, `RES-211`, `RES-225`, `.claude/rules/diseno-marca.md`,
  `.claude/rules/voz-ricotera.md` §5.
- **Enmienda `D-49`:** sus puntos 1 a 3 se generalizan a cualquier mes (abajo), y el almanaque se
  lee por día, como un almanaque, y ya no del disco más viejo al más nuevo. El punto 4 (una pieza
  de tapa por casete) y el 6 (la mosca) no cambian.

### Contexto

El afiche de *Oktubre* se apaga solo el 1.º de noviembre: `D-49` lo dejó prendido por la fecha del
teléfono, no por el build, así que "que quede hasta el fin del mes" no exigió tocar nada. La
pregunta era qué viste la portada después. Al mirar las fichas apareció que el mecanismo de
octubre ya era general: un mes, un afiche, con las fechas sacadas de la Redondopedia y solo las
rotuladas `hecho`. Y que noviembre y diciembre tienen con qué:

- **Noviembre**: *Momo Sampler* (17-nov-2000) y *Último bondi a Finisterre* (18-nov-1998), los dos
  discos que no salieron en octubre; **Huracán, 19 y 20 de noviembre de 1993**, la primera vez en
  esa cancha, más de 70.000 personas, *Lobo suelto, cordero atado* presentado ahí (ficha
  `huracan-93-94`, todo `hecho`); el Lozanazo del 26-nov-1977, donde nació el nombre; y la
  oficialización de la separación, 2-nov-2001 (ficha `la-separacion`, `hecho`). El sitio tiene
  además las dos listas de Huracán cargadas (`RES-210`, `RES-211`) y sonando en "En vivo".
- **Diciembre**: el debut en Obras (2-dic-1989), Huracán 94 (16 y 17-dic-1994) y la fundación que
  circula, **28 de diciembre de 1976**, que la ficha `la-formacion` tiene rotulada `leyenda` ("nunca
  confirmada ni desmentida del todo"). En diciembre de 2026 son cincuenta años, y la prensa lo va a
  decir sin rótulo.

### Decisión

1. **El afiche de octubre pasa a ser el almanaque del portal.** Una tabla mes → afiche
   (`ALMANAQUE` en `lib/sitio/copy.ts`): cada mes que está es un afiche entero; los que no están
   no muestran nada, y el portal es el corto de siempre (`UX-25`). Hoy: octubre, noviembre y
   diciembre. Mayo, cuando se construya (*Un baión* el 9, Rocambole el 12, Huracán el 14-5-1994).
2. **El almanaque solo festeja.** Los meses de duelo —Olavarría en marzo, Bulacio en abril, la
   muerte del Indio en junio— no tienen afiche nunca: eso se cuenta en la Redondopedia, en registro
   3, y no en un afiche. Un mes sin afiche es un mes sin afiche: no se rellena.
3. **Lo prende la fecha de quien mira.** La cabeza del portal pone `data-mes` con el nombre del mes
   y `data-afiche` si ese mes tiene afiche impreso, antes del primer cuadro; la lista de meses con
   afiche la inyecta Astro desde el build (`define:vars`), así vive en un solo lugar. La isla
   `scripts/almanaque.ts` corrige la estampa con la fecha del teléfono, como antes.
4. **Las fechas salen de las fichas** (`lib/sitio/almanaque.ts`, `fechasDelMes()`): un disco entra
   por su salida y nada más (*Gulp!* tiene tres versiones y no cumple años); un hito entra por
   cualquier dato que empiece con un día, con el año del valor o de la etiqueta ("Fechas 1993");
   "19 y 20 de noviembre" son dos tacos. Solo `hecho`, salvo la **única excepción declarada**: la
   leyenda que un mes nombra como cumpleaños entra **con el rótulo ◆ LEYENDA pegado a la estampa**,
   para que nunca se lea el número sin su casilla (`UX-40` §5). Un test (`almanaque.test.ts`,
   "regla 3") falla si la ficha del cumpleaños pierde el rótulo que el afiche declara: sin
   cumpleaños, ese afiche no se imprime.
5. **El mes como fue.** Los tacos no eligen: noviembre trae el principio (el Lozanazo) y el final (la
   separación). Lo que festeja el afiche es el cumpleaños, no cada taco.
6. **Noviembre: HURACÁN.** Estampa "EL 19 CUMPLE 33" (cuenta desde el 19); canta *"Trepate al
   alambrado, que ya salen."*; cuenta *"El 19 y el 20 de noviembre del 93, más de setenta mil
   personas en el Ducó, para presentar el disco doble."*; seis tacos (2, 17, 18, 19, 20, 26); botón
   **MIRÁ QUÉ SE TOCÓ EL 19**, a la lista de esa noche en "En vivo", que suena diez segundos por
   tema. Viste la tinta de *Lobo suelto*, el disco que se presentó esas noches. `contenido` leyó las
   líneas el 2026-10-29: "para presentar" es lo que dice la ficha ("recién salido" era inferencia), y
   "mirá qué se tocó" es una lista que se mira, no la grabación de la noche, que el sitio no tiene.
7. **Diciembre: CINCUENTA.** Estampa "EL 28 CUMPLE 50" con el ◆ LEYENDA al lado; canta *"Soplá las
   velitas, por las dudas."*; cuenta *"Circula que la banda nació el 28 de diciembre de 1976, Día de
   los Inocentes. Nadie lo confirmó ni lo desmintió del todo."* (el rótulo ya dice qué es; la línea
   no lo repite); cuatro tacos (2, 16, 17, 28); botón **LEÉ CÓMO EMPEZÓ**, a la ficha. Viste la tinta
   de *Gulp!*, historia en la mezcla y el primer disco.
8. **El componente es uno** (`.afiche` en `sitio.css`, antes `.oktubre`): lo que rota por mes es la
   tinta (`--tinte-afiche`), la letra del sello y los textos. Octubre sigue escribiendo su sello con el
   calco de su tapa; los demás van en la letra de la banda (`--fuente-marca-firma`, que tiene la Á
   desde `D-65`; el calco no la tiene, y es la letra de *ese* disco). Ningún hex, ninguna fuente ni
   ninguna medida nueva: cada tinta ya tiene su par AA sobre `--fondo` en `contraste.test.ts`.
9. **"En vivo" se ancla por fecha** (`anclasPorFecha()` en `lib/recital/listas.ts`): `lista-<fecha>`,
   y `-2` si dos cargas comparten noche (Mar del Plata 13/8/94, `RES-225`); antes era `lista-N` por
   posición, que cargar una lista más movía. La isla abre el `<details>` al llegar por el `#`:
   `:target` no lo abre solo, y llegar a una lista plegada es llegar a una puerta cerrada.
10. **El lienzo primero.** La hoja 18, "El almanaque del portal", en la página Aplicación debajo de
    la 16 (versión 21 del lienzo): los tres afiches a 320 px, el mismo componente con tres tintas y
    dos letras, la tabla de lo que rota y las reglas. `D-49` había dejado el afiche sin hoja; el
    almanaque la trae.

### Alternativas descartadas

- **Un afiche de noviembre escrito a mano, y otro de diciembre.** Es el mismo componente tres veces,
  y tres versiones de una cosa se desincronizan. La tabla es veinte líneas por mes.
- **Los dos discos como cumpleaños de noviembre.** Cumplen 26 y 28; nada que *Oktubre* no haya tenido
  mejor. Huracán es el ejemplo que `CLAUDE.md` usa para describir al que sabe, y el sitio tiene qué
  se tocó. Los discos entran igual, como tacos.
- **El botón de noviembre al juego "Armá tu recital" con el Ducó elegido.** El juego no acepta un
  lugar por URL (la quinta forma del link lleva la lista entera); sería un parámetro nuevo para
  llegar a una lista inventada cuando el sitio tiene la real.
- **Obras 89 como cumpleaños de diciembre, con la fundación como un taco más.** Pierde la gracia del
  28 sin ganar honestidad: el rótulo pegado a la estampa ya dice qué clase de número es.
- **Personas en el almanaque** (Rocambole 12-may-1943, Dawi 20-oct-1955). Cambiaba el afiche de
  octubre en sus últimos dos días y nadie lo pidió. Entra cuando se construya mayo.
- **Un afiche más chico fuera de la semana del cumpleaños**, para que el portal no se alargue tres
  meses al año. Es un segundo componente para ahorrar una pantalla.

### Consecuencias

- El portal suma ~370 px a 375×812 tres meses al año (cuatro con mayo), no uno. Se anota contra
  `UX-25` y se acepta.
- `D-49` punto 3 pasa a tener una excepción, declarada y testeada: la leyenda del cumpleaños, con su
  rótulo a la vista. Ninguna otra leyenda entra.
- La propuesta queda en `Docs/SUGERENCIAS/` con la nota de que se decidió acá; `UX-40` es la
  doctrina de `experiencia`; `T-520` es la tarea.
- `difusion` tiene la semana del 17 al 20 de noviembre para un `DIF-`: el calendario termina el 7.
- Lo que queda: mayo, cuando llegue (`T-521`, reservada); mirar el afiche de noviembre en un teléfono
  de verdad el 1.º.

---

## D-85 — Noviembre se sube al último bondi: el primer modo del portal

- **Fecha:** 2026-11-02
- **Estado:** aceptada. Pedido del usuario, textual: *"Hagamos el home en modo 'Un baion para el ojo
  idiota' […] algo como la multitud de oktubre que sea inmersivo. El disco se estreno el 7 de nov.
  Ponete en rol de diseñador bien rocambolesco"*. La fecha no cerraba: la ficha dice 9 de mayo de
  1988 (`RES-20`), `investigador` lo reconfirmó y no encontró ninguna fuente del 7 de noviembre. El
  usuario: *"ah no flashe no salio el 7 de nov. Que disco si salio en nov?"*, y entre *Último bondi* y
  el Baión para mayo eligió *"Último bondi, sin Huracán"*. La escribe el hilo principal en la rama
  `modo/ultimo-bondi`, encima de `portal/almanaque` (PR #100, sin integrar) con `main` adentro.
  Antes de numerar se miraron las ramas remotas: `D-84` era la última y `T-523` la última tarea; esta
  es `T-524`.
- **Consume:** `D-14`, `D-19`, `D-21`, `D-63` (y su enmienda 1), `D-64`, `D-84`, `UX-20`, `RES-20`,
  `RES-22`, `.claude/rules/diseno-marca.md`, `.claude/rules/voz-ricotera.md` §5.
- **Enmienda `D-84`:** su punto 6 (noviembre: HURACÁN) queda reemplazado por este. El resto del
  almanaque no cambia.

### Decisión

1. **Noviembre es *Último bondi a Finisterre*** (18-nov-1998, `hecho`). Estampa "EL 18 CUMPLE 28";
   sello **ÚLTIMO BONDI** en la letra de la banda; canta *"Agarrate del pasamanos, que arranca."*;
   cuenta *"Salió el 18 de noviembre del 98. Diez temas, y sello nuevo: Patricio Rey Discos."* (lo que
   la ficha tiene en `hecho`); botón **ADIVINÁ TEMAS DEL BONDI**, al juego con el disco elegido. Viste
   la plata de la tapa (`--disco-ultimo-bondi-a-finisterre-tinta`).
2. **Sin Huracán**, por pedido textual: el almanaque suma `fuera` (las fichas que un mes deja afuera
   aunque sean `hecho`) y noviembre deja afuera `huracan-93-94`. Las noches del 93 siguen en su ficha
   y en "En vivo", y diciembre conserva las del 94. Los demás tacos siguen: el Lozanazo y la
   separación son el principio y el final del mes (`D-84` punto 5).
3. **El primer modo del portal**: además del afiche, el mes viste la portada entera. Es la tapa leída
   como un lugar: estás adentro de la nave.
   - **El ojo de buey** reemplaza a la cinta del afiche: dos cortes del frente de 953 px (el aro y el
     vidrio con la banda, `public/arte/bondi-ojo-*.webp`, 14 y 15 KB). Al bajar, lo que se ve por el
     vidrio se corre un poco respecto del aro, como lo que está del otro lado de una ventana.
   - **El sello es la chapita del nombre**, como la de la tapa: plata maciza, letra `--fondo`, un
     remache en cada punta y marco doble (contorno, no sombra: `D-64`). Par nuevo en
     `contraste.test.ts`.
   - **Los tacos son boletos**: el borde de arriba y el de abajo, picados, como el talonario. La lista
     se llama "Las paradas de noviembre".
   - **El casco de la nave** reemplaza a la multitud de lejos y de cerca (`D-63`): la chapa repujada
     de la tapa, con costuras, remaches, caños que doblan en ángulo recto y ranuras de tres agujeros,
     leída en nuestra línea. Es una baldosa de 320 px que se repite sin costura
     (`lib/sitio/casco.ts`, servida en el build por `pages/arte/casco-bondi.svg.ts`) y se usa como
     máscara sobre tinta plana, sin foto y sin velo. Pesa `--peso-casco` (24 %), que mide
     `contraste.test.ts` como mide la multitud. Al bajar, la chapa se corre dos baldosas: queda atrás
     de la hoja, y el bondi avanza. La gente del pie de *Oktubre* se queda, mirando.
   - **La última parada**: al final de la hoja, antes del pie, una chapa dice "ÚLTIMA PARADA ·
     FINISTERRE". El final de la página es el fin de la tierra.
4. **El movimiento es del lugar** (`UX-20`): atado al desplazamiento, sin JavaScript, anotado en
   `movimiento.test.ts` y quieto con movimiento reducido (`--acercamiento: 0`). Con colores forzados no
   hay casco.

### Alternativas descartadas

- **El modo Baión en noviembre, como se pidió.** El Baión salió el 9 de mayo de 1988: el portal le
  festejaría el cumpleaños en el mes equivocado, y eso es lo único estricto del proyecto (`D-14`). El
  boceto del modo Baión (la tele de Rocambole tirándole luz al muñeco del antifaz, el perro mordiendo
  abajo y los temas como canales) quedó en la rama local `modo/baion-ojo-idiota`, para mayo (`T-521`).
- **Un afiche aparte para el modo.** El almanaque ya decide qué mes está prendido y qué cumpleaños se
  festeja; el modo es lo que el afiche de ese mes arrastra con él, no otro interruptor.
- **El relieve de la chapa con luz y sombra**, como en la tapa. Sería una sombra con otro nombre (`D-64`).
- **El ojo de buey de 231 px que ya estaba** (el del casete). A 184 px en una pantalla de doble
  densidad se veía lavado; el corte nuevo sale del master.

### Consecuencias

- `ALMANAQUE` gana dos campos opcionales: `fuera` y `modo`. Un mes nuevo con modo necesita además su
  arte en `OJO_DE_BUEY` (portal) y su capa de fondo en `sitio.css`.
- **El lienzo va después del código, y es deuda**: la hoja 18 de `D-84` todavía muestra HURACÁN.
  `diseno-marca.md` pide el orden contrario. Los valores no cambian (no hay hex ni fuente nueva, solo un
  peso), pero la hoja tiene que mostrar el afiche del bondi y el casco.
- Este cambio no puede entrar a `main` antes que el PR #100: va encima de él.
- Falta mirarlo en un teléfono de verdad.

---

## D-86 — Skayboy y Poligirl, la mejora entera: doce niveles, el menú con plano y un cigarrillo que se entiende

- **Fecha:** 2026-11-04
- **Estado:** activa. Pedido del usuario, textual: *"Hace una mejora total del juego Skay boy y poli
  girl, mejora el menu, arma mas niveles, basate en los niveles reales de fireboy y water girl. Hay
  que mejorar el cigarrillo de poli, no se entiende del todo bien que es."* La escribe el hilo
  principal en la rama `skayboy/mejora-total`, sobre `main` en `90583d6`. Antes de tomar el número
  se miraron las ramas remotas: `D-85` (en `modo/ultimo-bondi`, PR #104, sin integrar) era el último.
- **Consume:** `D-47` (los coleccionables y la pantalla completa), `D-61` (el menú y la tarjeta),
  `CTR-16` (los niveles), `CTR-18` (la traza grabada), `BR-29` (la tolerancia por escalón),
  `UX-33 §3` (la guitarra gorda y el cigarrillo flaco), `UX-37` (el menú).

### Las tres cosas, en el orden en que las pidió

1. **El cigarrillo se entiende.** El tile `tesoroPoligirl` de la sala era un palito en diagonal de
   un píxel de espesor con un hilo de humo: a ×2 en un teléfono era una aguja. Ahora es un cigarrillo
   acostado: tubo de papel en luz con contorno de clave, el filtro de corcho en la tinta de objetos
   a la izquierda con su anillo, la brasa en la misma tinta a la derecha, y el humo de clave subiendo
   serpenteando. Sigue siendo "flaco" contra la guitarra "gorda" (`UX-33 §3.3`: 12 píxeles de tinta
   de objetos contra 49, y la vara es el doble) y sigue con aire alrededor. El atlas sube a
   **`sala.v4`** (`CTR-15.8`); la v3 se queda en `public/sprites/` hasta que nada la pida.
2. **El menú muestra el plano.** Cada ficha lleva **el plano del nivel**: la sala en miniatura, un
   sello de 15 × 9 celdas con las tintas del pixel —sólido en clave, cielo, infierno, el de los dos,
   el tesoro en oro, puertas y piezas en clave aclarada—, armado en el build desde la grilla
   (`planoDelNivel()`, `menu.ts`). No marca las entradas: eso contaría la solución. Y debajo del
   título de la lista, un renglón seco: **"Pasaste N de M"** (nada con cero). La grilla de fichas
   pasa de dos a tres o cuatro por renglón según el ancho, y seis por renglón en la composición baja.
3. **Doce niveles.** Seis nuevos (`NIV-07` a `NIV-12`), todos de escalón 3 porque combinan lo
   enseñado y no traen mecanismo nuevo (`E6`), y por lo mismo con el piso de tolerancia de Difícil
   (`BR-29`: 4 cuadros). Toman del *Forest Temple* de Fireboy y Watergirl lo que el motor permite
   —charcos de cada uno en el piso, escaleras de bloques hacia una repisa con las dos puertas,
   palancas que se dejan puestas, placas que uno sostiene, la caja que se empuja hasta una placa
   para que la compuerta quede abierta, el salto largo— y nada de lo que no: ascensores y plataformas
   que se mueven no entran porque `CTR-16.10` dice que ninguna pieza tiene reloj ni le mueve el piso
   a nadie.

| Nivel | Nombre (`voz-ricotera.md §4`) | Qué junta |
|---|---|---|
| `NIV-07` | Cada cual con su charco | los dos charcos en el piso, cada uno cruza el suyo caminando y salta el otro; dos bloques y la repisa con las puertas |
| `NIV-08` | Dejale la palanca puesta | dos palancas en el piso, cada una abre la compuerta del otro; la de cada uno se cruza y se deja |
| `NIV-09` | No te muevas de ahí | una placa contra la pared que uno sostiene para que el otro pase; la palanca del otro lado la deja abierta |
| `NIV-10` | Una caja y una promesa | la caja se empuja hasta la placa y la compuerta de arriba queda abierta; dos bloques para subir |
| `NIV-11` | Un piso para cada uno | dos pisos separados, uno por personaje: la placa de arriba abre la compuerta de abajo, la palanca de abajo abre la de arriba |
| `NIV-12` | Saltá y no mires | el charco de los dos, de tres de ancho, y la escalera de bloques hasta las puertas |

**Se publican `listo`**, con `deDos: true`: el usuario lo decidió el mismo día, textual, *"Pasalos a
listo"*, sabiendo que nadie los jugó de a dos en un teléfono, como hizo `D-51` con los seis primeros.
El booleano, dice su schema, prueba que alguien se hizo cargo de decir que sí: se hizo cargo él. La
máquina sí los juega en cada build (`CTR-18`).

### Lo que la máquina enseñó al dibujarlos

La traza de uno (`CTR-18`) se grabó para los seis, y para llegar hubo que tirar cuatro diseños.
Lo que se aprendió queda acá porque el que dibuje el 13 lo va a necesitar:

- **Un techo a menos de dos tiles sobre el que salta mata el salto de dos tiles.** El cuerpo mide
  20 y sube 40,5 px; si la celda de despegue tiene sólido dos filas arriba del cuerpo (una repisa
  encima), el salto se corta a 28 px y no llega a la cornisa. Se mira la columna de despegue, no la
  de llegada.
- **La pared de una compuerta es un techo.** Salir de la compuerta y saltar enseguida no sale: el
  muro de arriba deja 12 px de aire. Entre la compuerta y el charco van dos celdas de piso.
- **Una palanca en la celda donde se aterriza es una moneda al aire.** Si el salto cae a la
  izquierda del centro de la celda, al caminar se cruza y se activa; un píxel más a la derecha, no.
  La palanca va a dos celdas de cualquier aterrizaje.
- **Tapar un charco con cajas no se puede forzar.** Con el perdón tardío de 0,1 s (`PERDON_TARDE_SEG`)
  todo hueco de dos tiles se cruza desde el borde, y una caja al lado del charco es un escalón que
  alarga el salto: siempre hay un camino de un píxel de margen que la búsqueda encuentra y la vara
  de `BR-29` rechaza. La caja queda como escalón y como peso sobre la placa, que es lo que
  `CTR-16.10.5` prometió.
- **Los charcos de dos tiles van a cielo abierto.** Bajo un techo de tres filas el salto alcanza
  33,7 px y un charco de dos pide 23: queda margen para tres cuadros, y `BR-29` pide cuatro.
- **El que termina primero entra apenas a su puerta.** La búsqueda corta en el cuadro en que entra,
  y correr cualquier borde anterior lo deja afuera. Por eso el ensanchador (`robustecer()`,
  `solucionador.ts`) suma desde hoy tres candidatas: alargar la última corrida de la columna del
  borde apretado, alargarla junto con el gesto que se alarga, y probar los dos sentidos cuando el
  borde aguanta lo mismo para cada lado. Con eso `NIV-11` pasó de 1 a 10 cuadros sin tocar el
  nivel. Los 30 casos de `solucionador.test.ts` siguen en verde.
- **Una placa contra la pared, o dos seguidas**, para el que la sostiene: así no se pasa de largo.

### Lo que no cambia

- La física (`mundo.ts`): ninguna constante se tocó. Los seis niveles viejos conservan su traza.
- Los textos de `contenido`: los seis nombres nuevos los escribió el hilo principal con la vara de
  `voz-ricotera.md §4` (ocho palabras, imperativo o imagen, sin explicar la mecánica) y `voz.test.ts`
  los audita; `contenido` puede proponer otros en `Docs/SUGERENCIAS/`. El renglón "Pasaste N de M"
  es registro 3.
- La paridad de `BR-23.1` sobre el banco entero la cuenta `soluciones.test.ts` como siempre.

## D-90 — El bestiario con músculo: el aire entre las capas y la lupa

- **Fecha:** 2026-11-13
- **Estado:** activa, primera ronda. Pedido del usuario, textual: *"busca cosas que no se vean bien,
  ambientes mejorables y diseños que se puedan mejorar [...] Quiero mejorar la inmersión. Que se
  pueda hacer zoom, que tenga más misterio y efectos, nieblas, mejores animaciones, una mejora total
  manteniendo la esencia y el alma y el diseño rocambolesco ante todo, pero darle músculo."* La
  escribe el hilo principal (un subagente en su worktree) en la rama `bestiario/inmersion`, cortada
  de `bestiario/cinco-sin-diseno` (PR #108, sin integrar) en `9fa0b93`. `D-87` a `D-89` están
  tomados en otras ramas; la tarea es `T-527`.
- **Consume:** `D-73` (el bestiario, y sus dos excepciones: el aerógrafo con grano y el movimiento
  de los bichos), `D-77` (caminar de costado con el scroll del navegador), `D-80` (la cámara),
  `D-83` (la pulida), `T-522` (que se pueda tocar a todos), `diseno-marca.md` (cero sombras, velo
  plano, nada de degradé), `D-64`.

### La idea

Hasta acá un camino eran tres capas duras —lo lejano, el piso, lo de adelante— y entre una y otra
no había nada: se veía todo de una, y en un teléfono parado la mitad de abajo de la pantalla era
piso vacío. La mejora mete **aire** entre las capas y deja **arrimarse** a mirar. Nada de eso se
sopla en el teléfono: se imprime, como todo el bestiario.

### 1. El aire (`lib/bestiario/aire.ts`, `arte-aire.ts`)

- **Tres planos nuevos**, además de las capas de siempre: `fondo` (entre lo lejano y el piso: la
  bruma que sale de atrás del borde), `medio` (encima del piso y de los bichos: la niebla rasante, la
  ventisca, el humo) y `cerca` (encima de todo: lo que está pegado a la cámara, fuera de foco).
  El plano `cerca` es la respuesta al **piso muerto en vertical**: tapa el borde de abajo con matas,
  médanos o fierros desenfocados que pasan más rápido que nada (`f` 1,75).
- **Cada capa es una baldosa impresa** con el aerógrafo y el rociado (grano incluido) por
  `scripts/imprimir-bestiario.mjs`, que se repite de costado. La isla la corre con `transform` y le
  cambia la `opacity`: ni `filter`, ni `backdrop-filter`, ni un `linear-gradient`. Va en el mismo
  reloj del camino; no hay un segundo `requestAnimationFrame`. Tres capas por región, como tope
  (`aire.test.ts`), y menos de 520 kB de aire por región.
- **La lengua**: la niebla rasante tiene el canto de abajo duro, como cortado con una máscara de
  papel apoyada en el piso, y para arriba se pierde soplada. Es el gesto de las tapas (borde duro
  afuera, volumen blando adentro) aplicado a la niebla: se posa, no flota.
- **Se abre al paso**: cada capa tiene `abre`. Caminando, la niebla se deshace enseguida; quieto,
  se vuelve a cerrar despacio. Quedarse quieto tiene premio, y es la base para lo que venga de
  misterio (lo que solo aparece si no te movés).
- **La receta es por región** y sumar una es escribir sus números y pintar su baldosa. En esta
  ronda: el monte y la pastura (bruma, rasante, matas), Cybersiberia (vaho contra la chapa, ventisca
  con viento, médanos), los astilleros (bruma del río, vaho del agua, norays y cadenas) y el
  infierno (humo que se arrastra y ceniza encendida que sube, que es la primera capa que se repite
  también para arriba). El infierno es un recinto de una sola capa: el aire anda igual ahí.
- **Con movimiento reducido** el aire queda impreso en su lugar con su alfa: no se corre ni respira,
  y no se pierde nada. **Sin JavaScript**, igual.
- **Dos cosas de la imprenta que costaron**, anotadas para el que pinte la próxima baldosa: el
  filtro del grano mide lo que filtra por la caja de las formas *sin contar el soplo*, así que cada
  baldosa lleva una hoja entera sin tinta (si no, la bruma sale cortada a cuchillo); y lo que cruza
  el borde de la baldosa necesita lo de afuera para cerrar, así que se imprime con **sangría**
  (`Pieza.sangria`, 120 unidades de más a cada lado, y se recorta).

### 2. La lupa (`lib/bestiario/lupa.ts`, `scripts/bestiario/pellizco.ts`)

- **Dónde**: en los trece caminos y en el plano redondo. **Cómo**: pellizco de dos dedos,
  Ctrl + ruedita (que es también el pellizco de un panel táctil), doble toque (sobre un bicho, va a
  él y lo deja en el medio; con la lupa puesta, es la vuelta), `+` `−` `0` en el teclado, y dos
  sellos `+` `−` donde hay mouse. Tope en 2,6. La vuelta es un sello, **"Mirá todo"**, que aparece
  con la lupa puesta.
- **No se usa el zoom del navegador** porque agranda todo: el cartel, la ficha y los botones se van
  de la pantalla con la escena. Acá se agranda la escena y nada más.
- **Caminar sigue siendo del navegador (`D-77`)**. Con la lupa en `z`, la tira del camino mide `z`
  veces su ancho: un píxel de deslizar sigue siendo un píxel de pantalla y el scroll nativo, con su
  inercia, no se entera. La lupa va adentro del encuadre de la cámara (`transformDe`), así el
  cabeceo, el sacudón y el paralaje siguen andando acercado.
- **El toque que abre la ficha (`T-522`) no se toca**. Un doble toque son dos toques: el primero
  hace lo de siempre (abre la ficha) y el segundo, si cae enseguida y en el mismo lugar, es la lupa
  y se traga antes de llegarle a nadie. Los toques que la isla le pasa a un títere no cuentan
  (`isTrusted`). Probado con dedos emulados: pellizco, caminar con la lupa puesta, mirar para abajo,
  la vuelta, un toque y doble toque.
- **Con la lupa, lo pegado a la cámara se corre del medio** (`despejeDeLupa`): acercarse es meterse
  adentro del aire. Si no, la lupa agrandaba las matas justo encima de lo que se fue a mirar.
- **En el plano** lo que se agranda es una lente nueva (`#lente`: el dibujo, la luz y los carteles)
  adentro del marco, que es la ventana. Con la lupa puesta el dedo lleva el plano; sin ella, la
  página baja como siempre. Los carteles siguen siendo los enlaces.
- **Con movimiento reducido** la lupa llega de una, sin viaje.

### Lo que se eligió no hacer, y por qué

- **Imprimir todo a más resolución para la lupa.** Las piezas van a 2,5 píxeles por unidad y los
  fondos a 1,25; a 2,6 de lupa en un teléfono de densidad 3 los títeres aguantan (el aerógrafo y el
  grano perdonan) y los fondos se ven blandos, que acercado se lee como profundidad de campo.
  Reimprimir los 18 MB de `public/bestiario` al doble son más de 50 MB en el repo y en el teléfono.
  Queda para una ronda con medición: un segundo tamaño solo de los títeres que se miran de cerca.
- **El póster posterizado del infierno y la cara del bajo** se dejan: son la tapa de verdad metida
  en la escena (`href="tapa:"`), no un descuido. La ceniza y el humo los integran mejor que antes.
- **El aro punteado amarillo** del bicho que habla es también el foco del teclado: cambiarlo pide
  repensar los dos estados juntos. Va a la próxima ronda.

### Qué lo verifica

`aire.test.ts` (10) y `lupa.test.ts` (9): las recetas, las baldosas impresas y su peso, que la
baldosa nunca muestre el borde, que la isla solo escriba `transform` y `opacity`, que el reloj sea
uno, que la lupa no se salga del mundo y deje quieto lo que está debajo del dedo, y que caminar y
tocar sigan siendo lo que eran. `npm test` 2313, `npm run check`, `npm run build` (200 páginas).

### Enmienda — segunda ronda (2026-11-13): el piso, la niebla rasgada, la luz y los ojos sin dueño

Auditoría de la primera ronda: la niebla rasante se leía como escalones (franjas parejas que
cruzaban la pantalla), el piso seguía liso debajo, y el camello de Cybersiberia tenía un halo.

- **La lengua pasa a jirón.** El canto de abajo sigue siendo duro (máscara de papel) pero **rasgado**:
  tramos rectos desparejos, torcido y combado, con dos a cinco bocanadas de distinto alto adentro.
  Van sueltos, cada uno a su altura y con aire entre uno y otro; el más largo mide 260 unidades y un
  teléfono parado ve 320, así que **ninguna franja cruza la pantalla**. Las manchas de la bruma
  también tienen tope de ancho. `aire.test.ts` lo cuida.
- **El piso deja de ser liso** (`arte-suelo.ts`): charcos que reflejan lo de atrás (en el monte, las
  puntas de las tiras dadas vuelta; en la nieve y en el muelle, rayas de luz que bajan temblando),
  raíces, piedras, tiras caídas y costillares en el monte; placas de hielo, chapas remachadas, cables
  y cascotes en Cybersiberia; charcos de sodio, cadenas, aceite y tablones en los astilleros. **No
  son capas**: se imprimen adentro del piso de cada camino, debajo de los bichos, y no le cuestan nada
  al teléfono. El infierno no lleva: su piso es el damero de la tapa y es un recinto con su propio
  arte; ahí el piso lo hace la brasa.
- **El halo del camello** era previo: `canto()` en `arte-entornos.ts` soplaba la silueta entera en
  celeste detrás de los de la nieve, y asomaba para todos lados. Ahora es un filo duro, la silueta
  corrida un pelo hacia la luz y tapada por el cuerpo: se ve de un solo lado. Alcanza al camello, al
  robot, a Comboman y al pilar, en el recinto y en el camino.
- **Bichos cortados**: medidos los cinco caminos de la ronda en 430×860, con cada bicho llevado al
  medio. Ninguno queda cortado: los tres que el barrido marcó son la soga de tu animal (que sube
  fuera de cuadro a propósito), el Alien Duce (que es más ancho que la pantalla por diseño) y la caja
  de Mandinga, que incluye piezas escondidas.
- **La luz que se ve en el aire** (`LUCES` en `aire.ts`): una forma soplada impresa, con grano,
  clavada en un punto de la escena, que la isla gira, agranda y le cambia el alfa. El haz es
  aerógrafo con máscara: los dos cantos duros de cartulina, tres bocanadas adentro y el pie
  deshecho. Una por región: el **cono del farol de sodio** de los astilleros, que se hamaca y titila
  como un tubo viejo; la **brasa** al pie de Luzbelito, que late (dos golpes y una pausa); y el
  **haz de la cámara** que barre la nieve de Cybersiberia. Ni `filter`, ni sombra, ni modo de mezcla.
- **Los ojos sin dueño** (`ACECHOS`): si te quedás quieto cinco o seis segundos, en lo oscuro se
  abren unos ojos que no son de ningún bicho de la libreta. Parpadean, y **se apagan si los mirás**:
  caminar, tocar cerca, pasarles el mouse, sacar la lupa o abrir una ficha los cierra, y vuelven más
  tarde en otro lado. Es un sistema: receta por región (la pieza y los lugares donde pueden abrirse),
  y cada región con aire tiene la suya. En el monte son de bicho; en Cybersiberia, dos lentes con su
  piloto rojo; en los astilleros miran desde el agua, con su reflejo; en el infierno son de brasa.
  No se tocan ni abren ficha. Con movimiento reducido no están.
- **De paso**: al cambiar el tamaño de la pantalla, lo deslizado se lee del scroll y no de la cámara.

Lo que se eligió: los ojos se abren en puntos de la pantalla (abajo, en lo oscuro, o lejos entre lo
de atrás), no atados a una mata en particular de la capa `cerca`, que pasa volando y se repite.
Como solo existen con la cámara quieta, no se nota; atarlos a la mata queda para cuando haga falta.

`aire.test.ts` pasa de 10 a 15. `npm test` 2318, `npm run check`, `npm run build` (200 páginas).

### Enmienda — tercera ronda (2026-11-13): rendimiento medido, cuatro regiones más y lo que cruza lejos

**Lo que se midió.** Edge sin ventana (sin GPU: el pintado es por software), teléfono emulado de
430×860 a densidad 2, CPU estrangulada ×4, ocho segundos caminando. Hilo principal por cuadro, y
cuadros por segundo:

| Camino | Antes de la ronda | Sin aire, luz ni vida | Al cerrar la ronda |
|---|---|---|---|
| Cybersiberia | 23,4 ms · **12 c/s** | 24,5 ms · 13 c/s | 15,7 ms · **54 c/s** |
| El monte | 15,9 ms · 59 c/s | 12,5 ms · 60 c/s | 13,1 ms · 60 c/s |

- **Cybersiberia andaba a 12 cuadros por segundo y el aire no tenía nada que ver** (sin él daba 13).
  Era la nevada, que es previa: dos copias de los copos adentro del dibujo del piso, bajando con una
  animación de CSS. Cada cuadro obligaba a repintar el piso entero. **Ahora la nevada es una capa de
  aire** (la misma pieza `cyber-nieve`, marcada `ajena`): la mueve el compositor, cae lo mismo que
  caía (640 unidades en 16 s) y el camino pasa a 51 cuadros por segundo. El recinto de la página
  del bestiario conserva la suya.
- **Las capas se pintaban dos veces por cuadro** (al leer el scroll y después de mover la cámara),
  y cada pintada es un estilo que el navegador recalcula. Ahora una. Con eso el monte baja de 15,9 a
  13,1 ms y Cybersiberia de 19,5 a 15,7.
- **Lo que cuestan el aire, la luz y la vida**: 2,4 ms por cuadro con la CPU ×4 en los dos caminos
  (13,1 contra 10,7 en el monte; 15,7 contra 13,3 en Cybersiberia), casi todo recálculo de estilo.
- **El tope de ~12 ms no se cumple con la CPU ×4**: quedan 13,1 y 15,7. Pero la escena sola, sin
  nada de esta decisión, ya da 10,7 y 13,3: lo que falta está en los títeres, no en el aire. Los dos
  caminos sostienen 54 a 60 cuadros por segundo así estrangulados.
- **El alivio** (`ALIVIO` en `aire.ts`): la isla mide tandas de cuadros (90, o dos segundos y medio)
  y, si el promedio pasa de 28 ms, sube un escalón: en el primero se apaga lo de atrás del piso (la
  bruma, que es lo que menos se extraña) y en el segundo la luz y lo que cruza lejos. La niebla del
  medio y lo pegado a la cámara no se apagan nunca. Un teléfono que avisa dos núcleos o un giga de
  memoria arranca en el primer escalón. **No se disparó en ninguna medición** (ni a 12 cuadros por
  segundo, porque entonces la tanda tardaba más que la medición; por eso ahora tiene tope de tiempo).
  Sin probar en un teléfono de verdad.

**Arreglos de la auditoría.**

- **La losa negra** del monte no era de `cerca`: era la tira alta de lo de adelante, que es previa
  (110 de ancho, de arriba abajo; un tercio de un teléfono). Ahora mide 26 y arranca a media altura.
  De paso, `cerca` tiene tope en las cuatro regiones: matas más bajas, tiras de 30, médanos más
  chicos; todo arranca de la mitad para abajo, y `aire.test.ts` lo cuida.
- **El farol de los astilleros** apoya: base abulonada al muelle, con su mancha (en el camino y en
  el recinto).
- **El jirón blanco** del monte bajó de tinta y de alfa. **La brasa** del infierno cambió de tinta
  (del rojo de la brasa, que se perdía sobre el damero rojo, al naranja del fuego con corazón claro).
- **El medio del piso del monte**: tres claros con peso (un charco grande que refleja siete tiras,
  una raíz gorda que lo cruza, dos piedras, un costillar, una tira caída) en vez de todo salpicado
  parejo.
- **El cierre de los ojos, probado en el navegador**: con mouse y con dedo, se abren a los 7 u 8
  segundos de quietud, un puntero lejos no los cierra, y uno a menos de 84 píxeles los apaga. No
  abren ficha.

**Cuatro regiones más, cada una con su mano.** La ruta es aerógrafo. Los otros tres son recintos
que visten el disco de su tapa, y el aire la respeta: **no hay soplo ni grano donde la mano es otra**.

- **La ruta**: bruma baja en el horizonte, el polvo que levantan los fierros y los pastos de la
  banquina con algún mojón torcido. La luz son **los faros del último bondi**, que van colgados de
  él (`sigue`) y alumbran el polvo. En la banquina, charcos que reflejan las estrellas, latas y
  piedras. Cruza una estrella que se cae.
- **El bajo** (crayón, *Gulp!* y la contratapa de *Un baión*): el vaho del agua es rayado de crayón,
  con el borde corrido de la fotocopia; los juncos, de espaldas. La luz es el reflejo del pucho de
  Pierre en el agua, una escalerita de rayas que tiembla. Los ojos miran desde el agua. Cruza un
  barquito de papel.
- **Los techos** (pastel, *Un baión*): hollín que cae en rayitas, la ropa tendida que se hamaca
  (`mece`), y el farol del baldío con su cono, que titila. Los ojos son los gatos. Cruza un murciélago.
- **La prisión** (gubia, *Oktubre*): el frío es un rayado blanco a ras del piso; lo pegado a la
  cámara son **los barrotes, de arriba abajo**, finos y separados: se mira desde la celda de enfrente.
  La luz es el reflector del muro, un cono de canto duro lleno de rayas, que barre. Los ojos son
  blancos con la pupila roja. Cruza un pájaro blanco por arriba del muro: el único que sale.
- Los recintos son una sola capa, así que **no llevan nada detrás del piso** (no se vería), ni piso
  nuevo: su piso es el de la tapa.

**Lo que cruza lejos** (`VIDAS`): de a uno, y muy cada tanto (entre 14 y 40 segundos según la
región; la primera vez, la mitad). Un pájaro en el monte, la pastura y los astilleros, y los de
arriba. No se toca ni dice nada. Con la lupa no cruza, y con movimiento reducido tampoco.

`aire.test.ts` pasa de 15 a 21. `npm test` 2324, `npm run check`, `npm run build` (200 páginas).

### Enmienda — cuarta ronda (2026-11-13): los títeres miran, lo que no se ve no se mueve, y el alivio a la vista

**La mirada** (`scripts/bestiario/mirada.ts`). Los cinco más vistos saben dónde está el dedo o el
mouse. Lo único compartido es dónde se vio el puntero por última vez y hace cuánto; cada uno decide
qué hace. En un teléfono cuenta el dedo mientras está apoyado y dos segundos y medio después. Si
nadie movió nada hace rato, no se mide nada (ni se toca el DOM).

- **El lobo suelto** (en su monte): la cabeza es pesada. Persigue con un resorte, y cuando asoma,
  cabecea y se pasa. Con el dedo cerca te clava la vista: baja la cabeza hacia vos, entorna los ojos
  y respira más corto. Respira con peso (se llena despacio, se vacía más rápido).
- **Las antiguas lobas**: la que tiene el dedo más cerca para la oreja y entreabre el ojo; la otra
  sigue durmiendo. Se hacen las muertas, pero espían. La cola y la oreja acompañan la respiración
  con retraso.
- **Pierre**: te sigue con la cara, despacio, y achina los ojos (el de ese lado, más). La panza se
  llena despacio y se vacía de golpe, y la cabeza llega después que la panza.
- **Momo**: el medallón cuelga de verdad. Al caminar se va para atrás y queda hamacándose; con el
  dedo cerca se ladea hacia él y el brillo le cruza más seguido.
- **Luzbelito** (el quinto): el busto se vuelve hacia el que lo mira y la llama se le inclina para
  ese lado, con retraso.

**Lo que no se ve no se mueve.** En un camino de 2400 unidades un teléfono ve 320.

- El elenco (`vivos.ts`): cada veinte cuadros, y antes de que nadie escriba nada en ese cuadro, se
  mira quién está a la vista, todos juntos. Los que no, no se mueven. La pose quieta va para todos.
- Los ojos y las cosas sueltas (`recintoDeMapa`): por la vista que presta el camino, con media
  pantalla de margen a cada lado, así lo que está por entrar ya se mueve.
- **Agrupar las escrituras**: lo que se hizo es que cada capa se pinte una vez por cuadro (tercera
  ronda) y que lo que no se ve no escriba. Juntar las escrituras de cada títere en una tanda al
  final del cuadro pide reescribir los cuarenta y pico de controladores, y no se hizo.

**Vuelto a medir** (lo mismo de la tercera ronda: Edge sin ventana, 430×860, CPU ×4, ocho segundos
caminando; hilo principal por cuadro y cuadros por segundo):

| Camino | Tercera ronda | Cuarta ronda | Cuarta, sin aire, luz ni vida |
|---|---|---|---|
| El monte | 13,1 ms · 60 c/s | **10,5 ms** · 60 c/s | 9,5 ms |
| Cybersiberia | 15,7 ms · 54 c/s | 16,4 ms · 48 c/s | 11,0 ms |

El monte queda debajo de los 12 ms. Cybersiberia no: la escena sola bajó de 13,3 a 11,0 con el
descarte, pero el aire le cuesta más que al monte (son cuatro capas, la luz, la vida y los ojos, y
cada una es un estilo que se recalcula). Entre una medición y otra hay un par de milisegundos de
ruido. Es el camino que primero va a pedir el alivio.

**El alivio, a la vista.** `?liviano=1` o `?liviano=2` en la dirección de un camino fuerza ese
escalón (y `?liviano=0`, ninguno aunque el teléfono avise que es flojo); con la bandera puesta no se
mide. Mirado en captura: en el 1 se va la bruma de atrás del piso, y casi no se nota; en el 2 se van
además la luz (el cono del farol) y lo que cruza lejos, y la escena sigue entera.

**Arreglos de la auditoría.**

- **Los barrotes de la prisión** ya no cruzan la cara de nadie: son una reja a la que le limaron el
  medio. Arriba cuelgan los cabos, abajo quedan los tocones, y el medio queda libre. **El
  reflector** está clavado lejos de donde se para el drácula y barre más ligero: las rayas le pasan.
- **Ninguna pieza de adelante tapa más de un quinto del alto**, y lo mide un test en la imagen
  impresa de todas las regiones: en ventanas del ancho de un dedo, el alto medio de lo opaco (así una
  hoja de pasto fina no cuenta y una tira ancha sí). La losa del monte era otra vez la tira alta de lo
  de adelante: se sacó. La única excepción, escrita en el test, es la bengala del galpón.
- **Lo tirado en el piso apoya** (`asentar` en `arte-suelo.ts`): la mancha húmeda donde toca, la
  tierra que lo tapa por abajo, y más apagado cuanto más lejos. Lo que está tirado (las tiras
  caídas, los tablones, las cadenas, el costillar) va en escorzo, no de frente.
- **Lo lejano del monte no es una cinta**: cada fila va por tramos a distinta altura, con huecos, y
  cada tanto un tramo vencido, caído contra los vecinos. Hay bruma soplada entre fila y fila, y el pie
  de las tiras se hunde en ella; el canto del piso va más soplado.
- **Los techos, rehechos**: la ropa tendida cruza arriba y lejos, de antena a antena, clara contra
  las medianeras; y el hollín, que no se leía, pasó a humo de chimenea. No llevan nada pegado a la
  cámara.

`aire.test.ts` queda en 24 y se suma `mirada.test.ts` (4). `npm test` 2331, `npm run check`,
`npm run build` (200 páginas).

### Enmienda — quinta ronda (2026-11-13): las trece regiones, la luz que toca, el aire que suena y la tiza

**Las cuatro que faltaban.** Las trece regiones tienen aire y ojos sin dueño.

- **La mesa**: el humo que sube, del lado de la olla. La tapa es un afiche (*La mosca y la sopa*),
  así que el humo es **tinta plana con grano**: volutas del color del papel, sin un soplo. Ojos
  abajo del mantel; arriba cruza una polilla. No lleva luz propia: ya tiene pintado el seguidor
  que cae sobre la olla.
- **El templo**: el incienso, que sí va soplado, en hebras tibias del color de los focos; y **un
  foco de la guirnalda** que cae al costado del medallón y titila. (Primero lo clavé encima de la
  cara de Momo: era el reflector de la prisión otra vez. Se corrió.)
- **El árbol**: las hojas que se le caen (la baldosa cierra para los dos lados) y la racha que las
  lleva de costado. Cruza un pájaro.
- **El galpón**: el polvo del recital, en motas parejas como la trama de puntos del público, y el
  seguidor de atrás, que barre.
- **La bengala del galpón queda como excepción** del tope del quinto (tapa el 39 %). Es una sola, es
  fina, es arte previo y es la luz del público: achicarla era sacarle al galpón lo único que tiene
  de recital. Está escrita con su porqué en `aire.test.ts`.

**La luz toca a los bichos** (`Luz.filo`). Cuando el cono del farol de los astilleros o el reflector
de la prisión le pasan por encima a un bicho, se le prende un **filo**: una medialuna impresa en la
coronilla, de aerógrafo con grano en los astilleros y de gubia en la prisión. Cuánto se prende
depende de a cuántos grados le quedó el haz (`tocaLaLuz`). A quién le toca (los tres más cercanos
que no anden) se mide cada medio segundo y antes de mover nada. Es una medialuna genérica estirada
al ancho del bicho, no el contorno de cada uno: un filo a medida pediría imprimirlo por títere.

**El aire suena**, por el motor del camino (`entorno.ts`), con el mismo botón y bajito (los topes
están en `TOPE_DEL_AIRE`: 0,05 el viento, 0,014 el zumbido, 0,05 la chispa, sobre un general de 0,7).
Todo atado a algo que se ve: el **viento** sube y baja con el alfa de la ventisca de Cybersiberia y
de la racha del árbol; el **tubo** de los faroles que titilan (astilleros, techos, templo) zumba y se
corta cuando se apagan, más fuerte cuanto más en el medio de la pantalla están; la **brasa** del
infierno chisporrotea una vez por latido. Con movimiento reducido no suenan. **No se escuchó**: la
máquina donde se hizo corre el navegador sin ventana y en silencio; está probado que no rompe nada
y que el motor recibe los pedidos, no cómo suena.

**Arreglos de la auditoría.**

- **Los charcos del monte** reflejaban triángulos de punta abajo, parejos y en fila: una guirnalda.
  Ahora el reflejo es **roto**: tres o cuatro manchas acostadas por tira, cada vez más angostas y más
  corridas, más oscuras, que arrancan contra el canto de atrás (ahí las corta la máscara) y no llegan
  a la mitad del charco.
- **El aro punteado amarillo** del bicho que habla pasó a **una vuelta de tiza**: del papel, con el
  trazo que se corta donde la tiza salta (doce tramos, ninguno igual al de al lado), apenas ovalada y
  torcida, de punta redonda. **El foco del teclado** es la misma vuelta en el oro del foco de todo el
  sitio (`--acento-2`) y más gruesa; el de los títeres, un contorno entero de 3 px despegado del
  dibujo (era una raya punteada fina). Sigue siendo una forma y no solo un color.
- **Los títeres grandes tampoco se mueven si no se ven** (`vigia.ts`): Luzbelito, Momo, Pierre y
  Barbazul. Se miran en la misma tanda que el elenco. El drácula no: anda por el pasillo, y quieto
  fuera de la vista no volvería.
- **El lobo de la pastura mira** igual que el del monte.

**Cybersiberia no bajó de 12 ms**, y conviene decirlo sin vueltas. Medido tres veces seguidas al
cerrar la ronda, con la CPU ×4: 12,7, 15,4 y 15,2 ms por cuadro, a unos 50 cuadros por segundo; la
escena sola, sin aire ni luz, 11,1. Entre una corrida y otra hay hasta 3 ms de ruido en esa máquina,
así que sacar o poner una capa no se distingue. Lo que se hizo: lo de atrás del piso se corre un
cuadro sí y uno no, y el alfa se reescribe con menos frecuencia. Lo que queda es el costo de
componer cuatro capas grandes más la luz sobre una escena que sola ya gasta 11; bajarlo de verdad es
sacar capas, y para eso está el alivio. El monte quedó en 9,9 ms y 60 cuadros por segundo.

**Lo que no entró**: la mirada y la respiración de Barbazul, el drácula y Limón.

`aire.test.ts` queda en 29 y `mirada.test.ts` en 5. `npm test` 2337, `npm run check`,
`npm run build` (200 páginas).

### Enmienda — sexta ronda (2026-11-13): el canto a medida, la nevisca, las ofrendas y tres que miran

Pedido de la auditoría de la quinta: bajar Cybersiberia, el filo a medida, mirada para Barbazul, el
drácula y Limón, el piso de tres regiones, la franja muerta y el haz liso del templo, y el doble toque.

1. **Cybersiberia: una capa menos, y no alcanzó.** La nevada y la ventisca se fundieron en una sola
   baldosa, la **nevisca** (`aire-cyber-nevisca`): copos y rachas que caen al sesgo, cerrando para los
   dos lados. La ventisca vieja se borró. Y la región **arranca en alivio 1** en cualquier teléfono
   (`ALIVIO_DE_LA_REGION`, que `alivioDeEntrada` lee). **Medido tres veces** con la CPU ×4 en Edge sin
   ventana: 20,9, 21,6 y 21,0 ms de hilo principal por cuadro; **mediana 21,0** (unos 40 cuadros por
   segundo). La escena pelada, sin aire ni luz, dio 15,4 ese mismo día. **El objetivo de 12 ms no se
   cumple.** Dos avisos sobre el número: la máquina estaba cargada (ese día el monte, que no se tocó,
   midió 17,4 contra los 9,9 de la quinta ronda), así que estos valores no se comparan con los de
   rondas anteriores; y fundir las capas casi no movió la aguja en el raster por software. Lo que
   cuesta es la nieve de pantalla entera (entre 2,6 y 3,8 ms): sacarla sería sacarle la nieve a
   Cybersiberia, y eso no se decide sin medir en un teléfono de verdad.
2. **El filo a medida** (`FILO_PROPIO`, `tieneFiloPropio`, `rutaDelFilo`). La imprenta lee cada pieza
   ya impresa de los títeres que pasan bajo una luz y le saca **el canto que mira para arriba**: lo
   que está en la pieza y no está 7 píxeles más arriba, en la tinta de esa luz. Son 82 imágenes
   `filo-de-*.webp`. La isla clona cada `<image>` del títere con su canto (`vestirConFilo`) y lo
   prende con una variable por títere (`--filo`), solo `opacity`. La medialuna genérica queda para
   los bichos pintados en el piso. Prisión (esclavos, pichón, drácula), techos (Atila, Limón, el
   psicópata, el perro, Dinamita; el farol ahora tiene filo) y astilleros (el botija). De paso se
   arregló un error de la quinta ronda: en los recintos el filo genérico se medía sin sumar lo
   deslizado y caía corrido. **Lo que se vio:** en captura el canto se prende (`--filo` entre 0,6 y
   0,9 en el esclavo; 0,6 en Dinamita) pero **se ve poco**: es un borde de dos unidades, blanco sobre
   grabado blanco en la prisión y lila bajo la lluvia en los techos. En los astilleros el botija queda
   fuera del cono y no se lo vio prendido. El templo no tiene títeres de piezas bajo el foco.
3. **Barbazul, el drácula y Limón miran y respiran** (`recintos.ts`). Barbazul deja de mirar al
   drácula y te sigue con las pupilas, levantando los párpados; el drácula, parado, vuelve la cabeza
   y abre los ojos; Limón, cuando no corre, mira de reojo al dedo. Los dos de la prisión crecen apenas
   desde los pies al tomar aire; Limón se hincha desde donde apoya, a los tirones cuando jadea.
4. **El piso del árbol, la mesa y el galpón** (`arte-suelo.ts`). El árbol, aerógrafo: montoncitos de
   hojas, raíces, frutos caídos, piedras de mármol, de la línea del horizonte para abajo. La mesa,
   tinta plana: migas, una cuchara, corchos, la servilleta, la fila de hormigas. El galpón, tinta
   plana: cables, púas, vasos y **una** lista de temas.
5. **El templo.** El haz (`haz()`, que usan seis luces) ya no tiene canto de regla: la silueta es
   cartulina cortada a mano, en tramos desparejos con algún tajo, y la máscara se cruza con textura
   (vetas que nacen en la boca y motas de polvo). Y en la franja muerta van **las ofrendas**
   (`aire-templo-ofrendas`): velas, platitos, una botella, flores, con el piso.
6. **El doble toque**: 520 ms y 44 px (eran 350 y 28), y el reloj es el del dedo que se apoya
   (`pointerdown`), no el del aviso de toque. Probado seis veces seguidas con la batería de tests
   corriendo al mismo tiempo: seis de seis.

**Tests que cambiaron a propósito:** el de la nevada pedía la capa `cyber-nieve` aparte y ahora pide
una sola capa de pantalla entera; el del filo aceptaba hasta 3 por luz y dos regiones, ahora 4 y
tres; el de la mirada contaba tres `miradaDe(g, …)` en los recintos y ahora cuatro; y el del incienso
buscaba la primera capa del templo, que ahora son las ofrendas. Cinco tests nuevos.

**Verde:** `npm test` 2342, `npm run check` 0 errores, `npm run build` 200 páginas.

### Enmienda — séptima ronda (2026-11-13): los techos sin ahogar, el canto que se ve, y una pasada buscando roturas

1. **Los techos.** Lo que tapaba todo **no era lluvia ni era de esta decisión**: son los rayones de
   crayón de `baldio-lejos`, el telón del recinto (`arte.ts`, de `D-73`/`D-80`), la mano de *Un baión*.
   Con 900 parejos en el cielo y 700 en el piso se leía como ruido de televisor. Quedaron 380 en el
   cielo, a 0,6 de fuerza y sin el lila; 230 en el piso, a media fuerza y sin el lila (era el que
   saltaba delante de los bichos); 150 en la medianera. **Los de los faroles no se tocaron**: el
   crayón queda donde hay luz. El haz de las linternas (`baldio-linterna`, también previo) pasó de 90
   rayones a 40. De lo mío, el humo de las chimeneas bajó de 0,8 a 0,55. El telón lo comparten los
   retratos de Atila, el psicópata, el matón y Dinamita: cambian igual.
2. **El canto a medida se ve.** Tres cambios: 12 píxeles en vez de 7 y de tinta llena (era la media
   tinta del borde); en la prisión va en el **rojo de las banderas** (`--disco-oktubre-tinta`), porque
   blanco sobre grabado blanco no se veía; y la opacidad va al doble (`calc(var(--filo) * 2)`), así
   con medio haz encima ya está prendido. Dos arreglos de medición: a los títeres altos no les tocaba
   nunca (se medía el ángulo a la coronilla; ahora al medio del cuerpo) y se los descartaba por altos.
   En los astilleros el cono se inclinó 24° hacia el agua (`rumbo`), que es para donde mira el brazo
   del farol, y ahora cruza al botija. **Visto:** el drácula, prendido en rojo, claro. El botija se
   prende a 0,2 o 0,25: el cono le pasa por encima pero el canto naranja sobre él **casi no se
   distingue** en la captura.
3. **Las seis luces con el haz nuevo, miradas en escena.** Astilleros, Cybersiberia, techos, galpón y
   templo: las vetas se leen como luz que pasa por una rejilla sucia y no hizo falta ajustarlas por
   región. La de la ruta va atada al bondi: se la vio bien a 1280 y chica en el teléfono.
4. **El templo.** El humo que baja (`aire-templo-humo-baja`, de pantalla entera como todo lo que cae)
   y una fila de velas más lejos. Y un arreglo: las ofrendas eran una baldosa repetida y **caían
   encima de las patas del Morta y del Doctor Saturno** (se vio a 1280). Ahora son una sola pieza del
   ancho del templo (1940), con cada tanda en un hueco entre los que están parados; lo mide un test.
5. **Cybersiberia no se tocó**, por decisión de la coordinación: hasta medir en un teléfono de verdad.
   **Qué hacer si ahí pasa de 16 ms**, en este orden y midiendo entre uno y otro: (a) la nevisca a
   media pantalla de alto (de 640 a 320 unidades, arriba; abajo la nieve ya está en el piso), que
   saca la mitad de lo que se compone; (b) la nevisca a medio ritmo, como ya va el plano de fondo
   (`mediaVuelta`); (c) alivio 2 de entrada en esa región, que apaga el haz; (d) recién al final, la
   capa de adelante. No se saca la nieve: sin nieve no es Cybersiberia.
6. **La pasada.** Las trece regiones a 1280×800 y a 430×860 con movimiento reducido: sin errores de
   consola, sin desbordes, sin piezas que falten. Dos cosas vistas: lo de las velas del templo
   (arreglado) y, con movimiento reducido, el haz de la linterna de los techos queda quieto y prendido
   como un paño claro de borde duro en medio del baldío (previo; con menos rayones se nota más). Queda
   anotado, sin tocar.

**Tests que cambiaron a propósito:** el del canto (la opacidad pasó a `calc`). Tres nuevos.

**Verde:** `npm test` 2345, `npm run check` 0 errores, `npm run build` 200 páginas.

### Enmienda — octava ronda (2026-11-13): el botija en tiza, la linterna quieta, el templo medido y un paseo de recién llegado

1. **El canto del botija** va en la tiza clara del muelle (`--entorno-astillero-tiza-clara`): moreno y
   bajo una luz naranja, el canto naranja se le perdía. El haz le pega desde más lejos (`abre` 60).
   **Visto:** de cerca (recorte ×3, o con la lupa) se distingue en la cabeza, los hombros, el bolso y
   las zapatillas; a tamaño de teléfono el botija mide 46 unidades y el canto es un hilo: se nota que
   está iluminado, no se lee como contorno.
2. **La linterna de los techos con movimiento reducido** queda a un tercio (0,28 en vez de 0,85): se
   sabe de dónde viene y no es un paño. Miradas las trece regiones quietas, no hay otra luz que haga lo
   mismo: las de `LUCES` son formas sopladas o rayadas que quietas se leen bien.
3. **Los que comparten el telón de los techos.** En la página de los techos, con Atila, el psicópata,
   el gato matón y Dinamita en escena, ninguno perdió fuerza: se recortan mejor que antes. Sus retratos
   de la ficha miden 80 píxeles y el cambio ahí no se ve. El plano no usa ese telón (lo pinta
   `arte-mapa-oeste.ts`): no cambió. No se devolvió nada.
4. **El templo, medido** con la CPU ×4, tres corridas, con el monte de control en la misma tanda:
   monte 11,3 / 16,4 / 16,0 (mediana 16,0); templo 22,3 / 22,4 / 18,0 (mediana 22,3); templo pelado,
   15,5. La máquina estaba cargada (el monte en 16, no en 10), así que el número no vale solo; la
   proporción sí: el templo gastaba 1,4 veces el monte, y su aire 7 ms. **Se sacó el humo que baja**
   (séptima ronda): era la segunda capa de pantalla entera y, aislada, costaba entre 2 y 5 ms. Vuelto
   a medir, con la máquina todavía más cargada: monte 24,0, templo 26,6 (1,1 veces). Queda pendiente
   medirlo con la máquina libre.
5. **Las ofrendas salen de los datos de la escena** (`lib/bestiario/ofrendas.ts`): los parados son los
   títeres del elenco del templo (su ancla) y los vecinos que pisan el piso (`VECINOS_DEL_TEMPLO`),
   corridos con `marcoDelRecinto`. Las velas van en los huecos, y nunca en el cruce. Quedó una tanda
   de cinco velas abajo del medallón y tres grupos atrás: menos que en la séptima ronda, porque los
   márgenes ahora son los de los datos y no los de una medición a ojo. El test guarda también las
   posiciones medidas en la página, como control independiente.
6. **El paseo de alguien que llega** (430×860, sin nada guardado; capturas en el informe). Lo que
   frenó o confundió, sin arreglar:
   - En el plano, el mapa arranca debajo del pliegue: lo primero que se ve es el cartel y medio mapa.
   - Tocando el medio de la zona de «El monte» se entró a la pastura: las zonas del oeste están muy
     apretadas y el medio de una cae adentro de la otra.
   - La primera pantalla del monte y de la pastura no tiene ningún bicho: árboles arriba y media
     pantalla de piso oscuro abajo. El cartel «Deslizá de costado para caminar» es lo único que invita.
   - «← Al plano» mide 35 de alto, menos que el mínimo de toque del sistema (48).
   - El lobo caído es una silueta negra sobre piso negro y su retrato en la ficha, una mancha.
   - Con la lupa al máximo la imagen se ve blanda: hace falta el segundo tamaño impreso.
   - Al volver al plano el navegador tira un error de transición de vista (previo, no rompe nada).
   - En los techos, tocando a Atila se abrió la ficha de Limón, que le corre por delante.

**Tests:** el del humo y las ofrendas de la séptima ronda se reescribió (ya no hay humo que baje y
las posiciones no están a mano); uno nuevo para la linterna quieta.

**Verde:** `npm test` 2346, `npm run check` 0 errores, `npm run build` 200 páginas.

### Enmienda — el velo de llegada (2026-11-13, dentro de la octava ronda)

Pedido del usuario: *"una mejor transición entre las zonas, que dé tiempo a que cargue la región
siguiente y además sea más inmersiva. Algo relacionado a la zona a la que vas."*

**Qué es.** Cada página del bestiario (las trece regiones y el plano) llega **tapada por una hoja
impresa** con la firma del lugar, y la hoja se va: para arriba, para abajo o de costado. Lo último
que se ve es su canto roto. Las catorce firmas están en `lib/bestiario/velos.ts`: la niebla del monte
que se levanta, la polvareda de la pastura, el mantel de la mesa, la bruma con sodio de los
astilleros, la ventisca de Cybersiberia, las nubes violetas del árbol, el telón de trama de puntos
del galpón, los faros de uno que pasa en la ruta, el telón de crayón de los techos, la reja de la
prisión que se corre, el humo de las brasas del infierno, el agua del bajo que baja, el humo del
incienso del templo, y la hoja de papel de la imprenta en el plano. Se pintan en `arte-velos.ts`,
con la mano de cada tapa (soplado con grano, crayón, gubia o tinta plana), y las imprime la imprenta.

**La vía elegida, y las descartadas.** El velo es **de la página a la que se llega**: está en su
HTML, tapa desde el primer cuadro y se retira con una animación de CSS de 900 ms
(`--duracion-velo`; el primer quinto quieto, que es lo que dura el fundido de `ADR-03`, y después se
va). **Sin JavaScript.** Sobre el fundido entre documentos que ya había, se lee así: la pantalla
vieja se funde en la niebla de la nueva, y la niebla se levanta.

- *Un velo que tapa al tocar el cartel y espera a la página siguiente*: necesita interceptar el toque
  y demorar la navegación. Alarga la espera, y si la isla falla deja a alguien mirando un velo.
  `ADR-03` ya había decidido que el paso entre pantallas no tiene JavaScript.
- *El velo como pieza de la transición de vista* (`view-transition-name`): la captura no espera a
  que la imagen cargue y depende de cómo cada navegador captura algo que después hay que esconder.
  Y no anda donde no hay transiciones entre documentos. La animación de CSS anda en todos.

**Lo que cumple y lo que no.**
- No alarga la espera: no frena nada (`pointer-events: none`); se puede caminar con el velo yéndose.
- Tope: 900 ms. Con la curva de la casa, a los 300 ms ya dejó ver media pantalla.
- Si algo falla, la navegación funciona igual: si la imagen del velo no llegó, no se ve nada y listo.
- Con movimiento reducido es un corte: el token vale cero y la hoja arranca afuera y escondida.
- Vale para la entrada desde el plano, entre regiones y para la vuelta al plano. También al llegar
  de afuera con un enlace: la primera vez también se ve.
- **No espera a que la región esté lista**: son 900 ms fijos. Dar tiempo, da; saber si alcanzó, no.
  Eso pedía JavaScript y se eligió no ponerlo. Para ayudar, cada página pide su velo antes que nada
  (`preload`) y los de adonde se puede ir desde ella, de antemano y sin apuro (`prefetch`).
- La página incrustada en X (`/en-x/bestiario/`) abre sin errores; adentro de X no se probó.

**Peso.** 469 kB entre los catorce; cada uno, menos de 60. Una región pide el suyo y los de sus
vecinas; el plano pide el suyo y, sin apuro, los trece (unos 420 kB que antes no pedía).

**Visto:** las catorce a mitad de camino en el teléfono emulado, dos a 1280×800, y una navegación de
verdad (del monte a la pastura por el cartel del cruce, y de ahí al plano) con y sin movimiento
reducido. No se vio en un teléfono, ni con la red lenta.

**Tests:** `velos.test.ts` (4) y tres entradas en `movimiento.test.ts`. El token nuevo es una
duración, no una tinta: no lleva par de contraste.

**Verde:** `npm test` 2350, `npm run check` 0 errores, `npm run build` 200 páginas.

### Resumen de las ocho rondas, y cómo se lee esta decisión

`D-90` creció por enmiendas. Lo que quedó en pie:

1. **El aire** (rondas 1 a 8): tres planos de capas impresas entre las del camino, en las trece
   regiones, cada una con la mano de su tapa. La niebla es de jirones rasgados y se abre al paso.
2. **La lupa** (ronda 1): pellizco, Ctrl + ruedita, doble toque, teclado y sellos, en los caminos y
   en el plano.
3. **El piso** (rondas 2 a 6): lo tirado, impreso adentro del piso, apoyado y en escorzo.
4. **La luz** (rondas 2 a 8): una forma impresa por región, que se mueve y toca a los bichos, desde
   la sexta con el canto de cada pieza.
5. **El misterio** (rondas 2 y 3): los ojos sin dueño y lo que cruza lejos.
6. **Los títeres** (rondas 4 a 6): miran, respiran con peso, y los que no se ven no se mueven.
7. **El rendimiento** (rondas 3 a 6): la nevada fuera del piso, una pintada por cuadro, el descarte y
   el alivio. Cybersiberia sigue sin llegar a los 12 ms con la CPU ×4.
8. **El sonido del aire** (ronda 5).
9. **El velo de llegada** (ronda 8): una hoja impresa por región que tapa al llegar y se va, sin JavaScript.

Dos cosas se aprendieron por el camino y valen para lo que venga: **lo que más pesaba no era nada
de esta decisión** (era una animación de CSS adentro de un dibujo, previa), y **cada vez que algo
pegado a la cámara subió más que un quinto de la pantalla hubo que bajarlo**; por eso ahora lo mide
un test en la imagen.

## D-91 — El bestiario, región por región: pulir de a tres hasta cerrar, y el plano con sus títeres

- **Fecha:** 2026-11-15 a 2026-11-17
- **Estado:** activa. Pedido del usuario, textual: *"Hacé una auditoría sobre el bestiario ricotero
  [...] Quiero mejorar la inmersión [...] una mejora total manteniendo la esencia y el alma y el
  diseño rocambolesco ante todo [...] hacer las vueltas en 3 ambientes máximo [...] pulirlos al
  máximo y luego pasar a otros tres"*; después *"pasa a otro entorno [...] hasta que hayan sido
  auditados todos al menos 1 vez"*, y sobre el plano *"que mejore los titeres en mapa"* y *"que no
  esten todos los titeres en cada zona, maximo 2"*. La escribe el hilo principal en la rama
  `worktree-bestiario-tres-ambientes`, sobre `main` en `57bdae8`; construyó Fable, auditó el hilo
  principal mirando capturas. La tarea es `T-530`. Antes de numerar se miraron las ramas remotas:
  `D-91` y `T-530` estaban libres (`T-529` es la rama `claude/bestiario-rocambole-3238c6`).
- **Consume:** `D-90` (el aire, la lupa, la luz, el velo), `D-73` (el aerógrafo con grano y el
  movimiento de los bichos), `bestiario-inmersion.md`, `diseno-marca.md`.
- **Encargos:** `Docs/SUGERENCIAS/encargo-T-530-tres-ambientes.md`, `-tanda-2.md` a `-tanda-5.md` y
  `-plano.md`. Cada uno trae lo que dejó la tanda anterior y sus lecciones.

### La idea

`D-90` mejoró las trece regiones a la vez en ocho rondas. Esta decisión hace lo contrario:
**profundidad antes que amplitud**. Tres regiones por tanda, varias vueltas, cada vuelta auditada con
capturas antes y después, hasta que la región queda cerrada; recién ahí se pasa a otras tres.

### Las tandas

| Tanda | Regiones | Vueltas | Lo central |
|---|---|---|---|
| 1 | el monte, la pastura, la ruta | 4 | el velo que de verdad es carga; troncos de papel, sendero en escorzo, alambrado y molino, el tren; la lupa congela el paralaje |
| 2 | el galpón, el infierno, la mesa | 5 | la gente figura por figura con el seguidor que les prende el canto; la mesa con candelabro, vapor y reloj; lo de adelante se corre con la lupa (`FRENTE_QUE_SE_CORRE`) |
| 3 | los astilleros, Cybersiberia, el árbol | 4 | el carguero en su capa (`PLANOS`), grúas y río; escarcha, torres y aurora; ramas, péndulos (`.pendula`), la luna con ojo y el gran bonete caído |
| 4 | los techos, el bajo, el templo | 3 | el baldío con su fuga, el agua de verdad del bajo, el piso y las columnas del templo; lo del camino entra en el recinto después del telón (`EN_EL_RECINTO`) |
| 5 | la prisión | 2 | hundir sin llenar: la escalera que baja, el arco de las cárceles, el haz de la ventana en gubia, manos en los barrotes; el grabado sigue blanco y negro |
| 6 | el plano | 4 | dos títeres por zona (26 de 122), redibujados en cartón recortado con pose propia los trece protagonistas; nubes solo por el borde; la llegada en una línea; el cielo que se cierra al bajar a una región |

### Lo que no se tocó

La rama `T-529` (sin integrar) convirtió en títeres a figuras de ocho recintos y editó sus funciones
en `arte-entornos.ts`. Esta decisión **no edita esos recintos** ni `escenas.ts`, `rig-*.ts`,
`recintos.ts`, `elenco.ts`, `vivos.ts`, `figuras.ts` o `sitio.css`: lo nuevo entra por el camino, el
aire, `PLANOS`, piezas propias y manos por debajo y por encima del piso (`SOBRE_EL_RECINTO`). Tests
afirman que los lugares de esos títeres siguen libres. **Cuando `T-529` se integre** hay que
reimprimir sus pisos y mirar los títeres contra las piezas nuevas.

### Medido

- **Memoria de imágenes decodificadas** (techo propio: +20 % sobre `main` por región): astilleros
  +3,9 %, Cybersiberia +1,0 %, árbol +4,2 %, mesa +1,8 %, techos +10,2 %, bajo +9,7 %, templo +7,9 %,
  prisión +4,6 %, plano +13,1 %.
- **Cuadros:** la PC estuvo cargada casi todas las tandas y el control rara vez cayó en 27–35 ms. No
  hay medición limpia de varias corridas; lo que se movía y costaba sin leerse se apagó (las nubes que
  giraban, el balanceo de los títeres del plano, la cadena de la prisión).

### Lo que quedó abierto

- Las trece segundas figuras del plano siguen con el molde de `figuras.ts`.
- El cierre de nubes del plano se vio quieto, no en movimiento con un toque real.
- La corona colgada de la silla de Patricio Rey sale del nombre, no de una letra.
- El vigía del puente de la prisión casi no se ve; el canto de las columnas del templo, con lupa,
  queda en barras naranjas fuertes.
- Una medición de cuadros con la PC tranquila.

**Verde:** `npm test` 2523, `astro check` 0 errores, `astro build` 200 páginas.

---

## D-92 — Los diez juegos, pulidos: el objeto de cada bajada y el movimiento atado al estado

- **Fecha:** 2026-11-17 a 2026-11-21
- **Estado:** activa. Pedido del usuario, textual: *"Vamos a empezar una ronda de pulida y subida de
  nivel de los juegos, a nivel ui/ux. Agregar efectos, animaciones que parezca mas profesional
  manteniendo la estetica y nuestra alma."*, aclarado con *"cuando esta andando el tema que giren las
  ruedas del cassete, cosas asi para que te metas mas en el juego y detalles que quedan bien"*, y
  después *"que el proceso siga al menos con 3 rondas por juego, luego pasar al siguiente. El objetivo
  es dar un salto de calidad"*. La escribe el hilo principal en la rama `pulida/juegos-ui`, sobre `main`
  en `bea8712`. Construyó Fable, un agente por juego con tres rondas cada uno, y auditó el hilo
  principal con capturas antes y después. La tarea es `T-537`. Antes de numerar se miraron las ramas
  remotas: `D-91` era el último, y `worktree-pulida-jugabilidad` tiene tomados `T-531` a `T-536`.
- **Consume:** `diseno-marca.md`, `voz-ricotera.md`, `bestiario-inmersion.md` §7–12 y `D-19` (la mezcla
  de discos).
- **Detalle por juego:** `Docs/SUGERENCIAS/pulida-juegos-*.md`, con lo hecho, lo medido, lo que pide
  decisión ajena y lo aprendido en cada ronda.

### La idea

Cada juego tiene un **objeto** y casi siempre ya estaba nombrado en la bajada de su portada. La pulida
lo hizo protagonista: está en la portada, viaja a la partida, y el resultado se marca sobre él.

| Juego | El objeto |
|---|---|
| Adiviná el tema | el casete que gira y bobina mientras suena |
| ¿Qué tipo de ricotero sos? | la noche en cinco lugares, impresa en serigrafía |
| Sacalo por la letra | el papel que sale del bolsillo y se desdobla |
| Skayboy y Poligirl | el mueble del fichín: marquesina, tubo y tablero de cartuchos |
| Completá la letra | la pintada en la pared, con plantillas de cartón |
| Ponelos en fila | la batea de discos y la funda que se apoya en su cajón |
| Preguntas ricoteras | la ficha del fichín: las vidas son fichas y la pregunta es la pantalla |
| Adiviná la tapa | la mesa de serigrafía y la tirada colgada en la soga |
| Más o menos | las dos fichas, una boca abajo, y la pila de la racha |
| Armá tu recital | la boletería, la hoja del setlist con cinta y el fibrón |

### Lo que se decide

1. **Movimiento atado al estado (enmienda a `diseno-marca.md`).** La tabla anti-slop decía que el único
   movimiento decorativo del sitio es la mosca. Desde acá también se mueven los objetos de los juegos
   cuando un estado de la partida lo pide: suena, se revela, se apoya, se erra, termina. Las condiciones:
   - nunca en bucle permanente;
   - solo `transform` y `opacity` (el alto, únicamente para acompañar un achique);
   - cada animación entra en `ANIMACIONES` de `movimiento.test.ts`;
   - con movimiento reducido todo queda quieto y en su estado final.
2. **La gramática común del cierre.** Funciona igual en todos los juegos:
   - el sello grande cae donde está el ojo y deja la marca chica;
   - después llega la ficha, con "Seguí" adentro y el zócalo con la fuente y "Corregí esto";
   - el cierre se adelanta con un toque, siempre con `click` y no con `pointerdown`.

   El resultado usa `.pie-resultado` con `.tarjeta-asoma`, y el anillo de foco se dibuja solo con
   teclado (`conPuntero`). Enmienda a `D-71`: "Seguí" va adentro de la ficha, no pegado abajo.
3. **Ruidos de interfaz (enmienda a `D-69` y `CTR-17`).** Los sintetiza `efectos.ts` y nunca suenan
   encima de la música. Quedan detrás de un interruptor visible, que se recuerda en `localStorage`, y en
   Skayboy gobierna también los efectos del motor. Al tipear no suena nada.
4. **Excepciones declaradas:**
   - el botón redondo de Jugá en Skayboy es un botón de fichín, no una pastilla;
   - los versos de Completá la letra van en rotulada mayúscula porque son pintadas cortas, a 16 px como
     mínimo (14 px en 320×568);
   - en Skayboy, las chispas y el sello del nivel completado enmiendan `D-32` y `UX-32` §2.3, y los
     créditos del final duran 7 s.
5. **Reglas de cada juego que cambian:**
   - **Preguntas ricoteras:** al llegar la ficha se van las dos opciones que no dicen nada.
   - **Adiviná la tapa:** al errar, el pedazo queda en color y pegado con cinta sobre la tapa entera
     (`UX-22` §11), y el sello cae al terminar la tirada.
   - **Más o menos:** la mejor racha es una chapa en oro (`--acento-2`), nunca en el verde del acierto
     (`UX-34`, `D-48`).
   - **Ponelos en fila:** la fila vacía sale apagada en la lámina, no desaparece.
6. **Lo que no cambió:** preguntas, respuestas, números, fuentes, rótulos de leyenda y testimonio, ni
   cuánta letra se muestra.

### Lo que queda

- **Nadie escuchó los ruidos** y no se jugó con dedo en un teléfono real. Tampoco se probó con lector de
  pantalla ni con `?incrustado`. Todo lo visto fueron capturas de Edge sin ventana.
- **Cuadros largos sin aislar** (CPU ×4): unos 300 ms al tocar en Preguntas ricoteras, unos 200 ms al
  "Salí a tocar" del recital y 130–170 ms al elegir en Completá la letra.
- **Tokens nuevos que no pasaron por el lienzo:** los tiempos del jugo, `--textura-barrido`,
  `--textura-estria` y `--duracion-creditos`.
- **Textos nuevos sin el visto de `contenido`.** `UX-` y `CNT-` describen las pantallas de antes.
- **La rama `worktree-pulida-jugabilidad`** (`T-531` a `T-536`) toca los mismos archivos de cuatro
  juegos. La que se integre segunda va a tener choques.

## D-93 — La poda de texto: una línea que nombra, una que canta, y nada más antes del botón

- **Fecha:** 2026-12-03
- **Estado:** activa. Pedido del usuario, textual: *"Hay que hacer una pulida a las interfaces, tiene mucho texto al pedo,
  las bajadas son muy largas, sobre todo en los juegos y en el home"*. El hilo principal midió cada portada y propuso qué
  borrar; el usuario aceptó todo, *"con una pequeña corrección: Entrá, que los molinetes están abiertos."*. Rama
  `worktree-poda-textos`, sobre `main` en `7f9dc01`. La tarea es `T-538`. Antes de numerar se miraron todas las ramas:
  `D-92` era la última.
- **Deshace:** los renglones de lugar de `CNT-13` (y su undécimo, `CNT-26`), y el resto de la bajada que el escritorio
  sumaba en los casetes (`UX-35` §2).
- **Consume:** `voz-ricotera.md` §5 (la regla de las dos líneas), la memoria *texto mínimo en piezas*.

### Qué salió

- **Los renglones de lugar, en todas las pantallas** ("La aguja te tiembla sobre el surco.", "Estás en la puerta, con las
  dos cintas.", los del lado B, el bestiario y la noche en vivo). Eran una segunda línea que canta al lado de la bajada, y
  `CNT-13` ya decía que el sitio se entendía igual sin ellos. En *Completá la letra* el paño de la pared no quedó vacío:
  ahí va pintada la bajada, que pasa a ser el `#subtitulo` del juego.
- **El home:** la bajada queda en *"Entrá, que los molinetes están abiertos."* (lo demás pasa a `PORTAL.descripcion`, que
  solo lee la pestaña y la tarjeta al compartir); los casetes muestran la primera oración también en la computadora; el
  afiche del mes pierde la línea que contaba, que repetía los tacos.
- **Los juegos, una frase cada uno:** las tablas de puntos de *Adiviná el tema* y *Sacalo por la letra* (se aprende
  jugando), los contadores de temas sueltos, la segunda frase de cada bajada, el "arranca fácil y se pone bravo" del quiz y de
  la tapa. El aviso de sonido queda en *"Sin sonido no se juega: subí el volumen."*.
- **El quiz se llama como su casete:** el `h1` es *Preguntas ricoteras* (era *"Entrá, sepas lo que sepas."*), y el
  subtítulo ya no se imprime: el hueco solo se llena cuando llega un desafío.
- **Al desplegable de créditos** (`PieImprenta`, prop `nota`): de dónde salen los números de *Más o menos*.

### Qué no salió, y por qué

- **El pie de homenaje de *Skayboy y Poligirl*** se queda a la vista: `BR-26` pide que esté *"visible sin tocar nada… No
  detrás de un `<details>`"*, y la propuesta lo mandaba a los créditos. Si se quiere mover, primero se enmienda `BR-26`.
- **La hoja de *Armá tu recital*** (los cuatro pasos escritos en la lista, de `D-92`) se queda: es el objeto del juego, y la
  bajada larga que la propuesta quería cortar ya era solo para el lector de pantalla. Esa sí quedó en una frase.
- Las leyendas de teclas de *Skayboy* no estaban repetidas: la frase larga es solo para el lector de pantalla, y la del menú
  aparece solo en pantalla completa con mouse, cuando las teclas dibujadas se esconden.

### Ningún código interno en pantalla (2026-12-21)

- Pedido del usuario, textual: *"En la poda de textos entra todo lo que suene como codigo interno, como RES-05 o algo asi, si es
  una fuente que haya un link a la redondopedia o lo que sea pero en ningun lado de la pagina nada de codigos internos"*.
- **Los datos siguen guardando la ficha.** Lo que se imprime sale de `src/lib/fuentes-publicas.ts`: cada ficha, con el nombre de
  su fuente pública y el enlace que la investigación ya citaba. Un libro va sin enlace. Una ficha sin fuente declarada rompe el
  build, y `codigos.test.ts` falla si un código vuelve al texto de los datos.
- Cambia la Redondopedia, el bestiario, «Más o menos», cuatro notas de «En vivo», dos datos de «Criminal Mambo» y tres
  explicaciones de «Adiviná la tapa».
- **No cambia** el reporte de corrección que se manda por correo: lleva el código de la ficha porque es para quien lo arregla.

### Tres recortes en las pantallas que llegaron después (2026-12-22)

- Aprobados por el usuario, textual: *"Sumá los tres"*.
- *Último bondi*: la portada deja qué hacer y saca la línea de los naipes (la cinemática del gualicho la sigue contando).
- *Jugá sin fin*: la regla queda en *"Cinco fichas. Cada error se come una."*.
- *Llevate el fichín*: sale la frase que explicaba qué es ponerlo en la pantalla de inicio. Los pasos quedan.

## D-94 — Último bondi a Finisterre: un plataformas de vereda sobre «Gualicho»

- **Fecha:** 2026-12-09
- **Estado:** activa. Pedido del usuario, textual: *"diseñar y construir el juego "Ultimo bondi a
  finisterre" basado en la letra de gualicho, el zumba recorre plataformas con el objetivo de llegar al
  final del nivel para "colgarse del bondi" como en el tema. El juego transcurre en una vereda argentina,
  paradas de bondi, linyeras, birra, faso, todo eso presente, puntos y vidas."*, y el criterio de fin:
  *"que el juego se pueda jugar entero y se vea lindo"*. La escribe el hilo principal en la rama
  `worktree-ultimo-bondi`, sobre `main` en `7f9dc01`. La tarea es `T-539`. Antes de numerar se miraron
  las ramas remotas: `D-93` y `T-538` son de `worktree-poda-textos`, sin integrar.
- **Consume:** `IDEA-04` (el backlog de producto), `D-41` (pixel adentro del canvas, imprenta afuera),
  `D-54` (la carátula), `D-19` (la mezcla: viste *Último bondi*), `diseno-marca.md`, `voz-ricotera.md`
  y el criterio del usuario del 2026-11-21 (juegos de nicho: no se ablandan por el novato).

### La idea

El tema cuenta a alguien que raja del amor y se cuelga del último bondi. El juego es eso y nada más:
el Zumba corre una cuadra de noche, de izquierda a derecha, y al final hay una parada. El bondi arranca
apenas lo ve, así que no se lo espera: se lo corre. Colgarse de la baranda de atrás pasa la cuadra;
caerle al techo desde un toldo o un balcón vale el triple.

### Lo que se decide

1. **Tres cuadras, una por clima**, con el nombre sacado de la letra: `BON-01` «Rajando del amor»
   (noche), `BON-02` «Puede ser chaparrón» (charcos que patinan) y `BON-03` «Pero también tormenta»
   (rayos que avisan antes de caer). Relojes: `BON-01` 120 s, `BON-02` 130 s, `BON-03` 140 s.
2. **Lo que hay en la vereda**, que es lo que pidió el usuario: paradas con refugio, linyeras con su
   fueguito (son el punto de vuelta), birra (puntos), faso (cae despacio siete segundos), el gualicho
   (ocho segundos sin que lo toquen), ratas y palomas que se pisan, perros que solo se asustan, macetas
   que se caen de los balcones, vidrios, pozos con caballetes, cajones, volquetes, autos, toldos que
   rebotan y balcones.
3. **Puntos y vidas.** Tres vidas, tope de cinco. Cinco naipes por cuadra arman un full: 2000 puntos y
   una vida. Colgarse 1000, el techo 3000, y 10 por cada segundo que sobró. Si el reloj llega a cero no
   se pierde: aparece el amor (un corazón) y lo corre. La mejor marca queda en `localStorage`.
4. **Motor propio y chico, no un genérico vestido.** `BR-15` pide adoptar un motor hecho; acá se hizo
   lo mismo que en Skayboy: un mundo puro de paso fijo (`src/lib/bondi/mundo.ts`, sin DOM y sin azar)
   que se juega solo en los tests. Es original en sus niveles, sus personajes y su dibujo: no copia
   ningún juego existente.
5. **El dibujo es código, no archivos.** Las figuras son grillas de caracteres (`figuras.ts`) y la
   cuadra la pinta `pintor.ts` con rectángulos. Las tintas son 85 `--bn-*` nuevas en `tokens.css`; la
   baldosa es la plata de la tapa. Ni un hex fuera de la hoja: `dibujo.test.ts` pinta las tres cuadras
   con un pincel de mentira y falla si aparece una tinta ajena.
6. **Excepción declarada al degradado:** adentro del tubo, el cono de luz de los faroles y el del faro
   del bondi son tinta plana con alfa. Afuera del tubo no hay sombra ni degradado.
7. **El sonido es sintetizado** (`sonido.ts`), por el contexto compartido del sitio: efectos y una
   rueda de acordes propia. No usa ninguna grabación de la banda, y se puede apagar.
8. **Se juega con tres teclas en pantalla o con el teclado** (flechas o A/D, y arriba, W o la barra;
   P o Escape pausa). Las dos de caminar son una sola zona, para correr el pulgar sin levantarlo.
9. **Casete nuevo en el portal**, quinto, pegado a Skayboy, con el detalle ampliado de la tapa
   (`/tapas/detalle/ultimo-bondi-a-finisterre-zoom.jpg`), que no usaba nadie (`D-49`).

### Verificado

- `src/lib/bondi/mundo.test.ts`: el piloto (`piloto.ts`) pasa las tres cuadras y alcanza los quince
  naipes, con las mismas tres teclas que la gente.
- En el navegador, a 375 × 812: las tres cuadras jugadas por el piloto de punta a punta, la colgada, la
  tarjeta de cuadra pasada, la del final y la de la vereda. A 1280 × 800, con la carátula.
- `npm test` (2752), `npm run check` y `npm run build`, en verde.

### Lo que queda

- **Nadie lo jugó con el dedo en un teléfono** ni escuchó el sonido: todo lo visto fueron capturas, y
  lo que jugó fue el piloto. La dificultad está sin calibrar con gente.
- **Las tintas `--bn-*` no pasaron por el lienzo** de marca, y la pantalla no tiene `UX-` ni los
  textos el visto de `contenido` (`src/lib/bondi/copy.ts`; `voz.test.ts` sí los audita).
- **`IDEA-04` sigue en el backlog de `producto`** sin historia `US-`: la nota está en
  `Docs/SUGERENCIAS/ultimo-bondi-para-producto.md`.
- Sin probar con lector de pantalla ni adentro de `?incrustado`.

### Enmienda del 2026-12-09 (`T-540`): cinco cuadras, la historia contada y un final

Pedido del usuario, textual: *"extendelo y armale unas cinematicas con el tema que expliqeun el juego
y la historia. Que tenga un final con su nuevo amor pero no pudiendo olvidar"*. No toma un `D-`
nuevo: cambia tres puntos de esta decisión y le suma uno. Antes de tomar `T-540` se volvieron a mirar
las ramas remotas (`main` sigue en `7f9dc01`; `worktree-poda-textos` llega hasta `T-538`).

1. **El punto 1 pasa a cinco cuadras.** Se suman `BON-04` «Atrás del beso nuevo» (clima `madrugada`:
   paró de llover, luna baja y niebla; 140 s) y `BON-05` «Antes de que aclare» (clima `amanecer`: el
   cielo en bandas y el sol asomando; 150 s). Son más largas y el bondi avisa antes y empuja más. Los
   dos climas nuevos solo cambian el dibujo: ni charcos ni rayos.
2. **El punto 5 pasa a 95 tintas**: diez `--bn-*` nuevas para el alba y el mar.
3. **El punto 7 deja de ser cierto entero.** Los efectos y la música de la partida siguen
   sintetizados. El menú y las cinemáticas, en cambio, tocan **el tema entero, por tramos**. El
   usuario lo trajo el mismo día (*"estoy descargando el tema entero"*) y pidió: *"usemos varias
   partes del tema en diferentes partes, que el menú tenga solo el inicio por ejemplo"*.
   - **El archivo** es `public/audio/temas/gualicho.mp3` (`D-22`), y el manifiesto lo marca
     (`entero: true` en `adivinar-tema.json`). Es el mp3 del usuario **tal cual**: 320 kbps, 11 MB,
     4:48. No pasó por `generar-fragmentos` porque en esta PC no hay `ffmpeg`; la carpeta pide
     128 kbps y volumen emparejado, y eso queda como deuda.
   - **Los tramos** están en `bondi.json` (`partes`), en segundos, para poder correrlos sin tocar
     código. Cada uno arranca en el primer tiempo de un compás, medido sobre el audio (un compás
     son 2,46 s) y cruzado con los tiempos de los versos de LRCLIB (la ficha `20878050`, la misma
     de `bestiario-sincro.json`; se usaron los tiempos, no la letra).
     | Momento | Tramo | Qué es |
     |---|---|---|
     | menú | 0:02 → 0:29, en bucle | el arranque: ambiente, casi sin volumen, por eso va levantado 3,5 veces |
     | entrada | 0:32,6 → 1:03 | el riff; la banda entra justo con el plano del bondi y la voz un segundo después |
     | antes de la 2.ª | 2:11,5 → 2:16,5 | el arranque del solo |
     | antes de la 3.ª | 2:21,5 → 2:27 | el solo |
     | antes de la 4.ª | 2:46 → 2:56 | el puente bajo para el beso, y la banda vuelve cuando ella se va |
     | antes de la 5.ª | 2:31,4 → 2:37 | el solo |
     | final | 3:53 → el fin | el último verso; el cierre entra con el último plano y el tema termina atrás de la tarjeta |
   - **El menú** es la portada (desde el primer toque adentro del juego: antes ningún navegador
     deja sonar) y las tarjetas de cuadra pasada y de vereda.
   - **Cómo suena:** un `<audio>` que baja lo que toca y nada más (pide por rangos; no se precarga),
     enchufado al volumen maestro del juego, así que el sello de sonido lo calla y no abre otra
     sesión. Con la pestaña escondida se corta.
   - **El repuesto:** si el tema entero no está, suenan los dos pedazos de diez segundos que el
     sitio ya servía (el riff de `/audio/fragmentos/gualicho.mp3` y el verso de
     `/audio/bestiario/el-zumba.mp3`), como en la primera versión de esta enmienda.
4. **Punto nuevo, las cinemáticas** (`src/lib/bondi/cine.ts`). Seis funciones, catorce planos: la
   entrada (cinco planos, que dicen de qué se raja y qué son el reloj, el gualicho, los naipes y el
   bondi), una antes de cada cuadra desde la segunda (por qué está otra vez a pie: el frenazo; mira
   para atrás y se suelta; el beso nuevo bajo el refugio; bajó por un alfajor y el bondi arrancó con
   ella) y el final en Finisterre: llegan, ella apoya la cabeza, él abre la mano con el gualicho que
   no hizo nada, y el corazón que lo corrió todo el juego queda sentado al lado en el murallón.
   - **Están hechas con el juego**: las de la calle arman el mundo a mano y lo pinta el mismo pintor
     de la partida. Solo la pieza, la costa y la gente nueva tienen dibujo propio.
   - **Cada plano lleva una sola línea**, abajo del área, en la letra del sistema, y el lector la oye
     por la región viva. Los textos son propios (`CINE` en `copy.ts`): no citan la letra, y el sitio
     no habla por la banda. El amor viejo es el rosa del corazón; el nuevo, celeste y ámbar.
   - **Se pasan** de a un plano ("Seguí", Enter, la barra o la flecha) o enteras ("Pasá de largo",
     Escape). La entrada se ve sola la primera vez; después "Jugá" va derecho a la vereda y queda el
     botón "Mirá la historia" (`localStorage`, clave `fichin.bondi.historia`).
   - **Con movimiento reducido** cada plano es un cuadro quieto y no pasa solo.
   - **Excepción de `D-73`/`D-92`, declarada:** adentro del tubo las cinemáticas se mueven solas,
     porque ahí el movimiento es el contenido. Afuera del tubo no se anima nada.

**Verificado:** `cine.test.ts` (el guion: una función por cuadra, cada plano con su línea, que se lea
en lo que dura, que la función se juegue sola), `dibujo.test.ts` (los catorce planos pintados a tres
anchos, en movimiento y quietos, solo con tintas de la paleta) y `mundo.test.ts` (el piloto pasa las
cinco cuadras y alcanza los veinticinco naipes). En el navegador, a 375 × 812: los catorce planos
mirados uno por uno, y el recorrido real de la primera cuadra a su cinemática y a la segunda, y de la
quinta al final y a la tarjeta. `npm test` (2768), `npm run check` y `npm run build`, en verde.

**Verificado del tema por tramos:** en el navegador, cada tramo arranca en su segundo, el de un
intermedio se para solo donde termina, el del menú vuelve a empezar, y el del final sigue sonando
atrás de la tarjeta (se leyó por dónde iba el `<audio>`, que pedía por rangos). `cine.test.ts`
comprueba que ningún tramo se termine antes que su cinemática, que no se pisen, y que en la entrada
la voz llegue con el plano del bondi.

**Queda:** **nadie escuchó nada de esto.** Los cortes están puestos por medición, no por oído: hay
que oír si cada tramo entra y sale bien, si el menú levantado no sopla, y si el volumen del tema
contra los efectos es el justo (`NIVEL_ENTERO` en `sonido.ts`). El archivo pesa 11 MB a 320 kbps:
falta pasarlo a 128 kbps con el volumen emparejado. El panel del navegador estaba oculto, así que el
ritmo de los planos se vio cuadro por cuadro y no corrido; sin probar con el teléfono acostado, con lector de pantalla ni con movimiento reducido de
verdad. Los textos no tienen el visto de `contenido`
(`Docs/SUGERENCIAS/ultimo-bondi-cinematicas-para-contenido.md`).

### Enmienda del 2026-12-09 (`T-541`): la pantalla completa, y el mando encima del área

Pedido del usuario, textual: *"agrega tambien que en mobile ocupe toda la pantalla y tenga para poder
jugar en pantalla completa con el control integrado en la pantalla medio translucido para poder jugar
bien en mobile"*.

**Qué se decidió.** El mismo camino que ya abrió Skayboy (`ADR-10`, `UX-33 §1`), con atributo propio
porque `ADR-10.6` deja `data-pantalla` para `skayboy.css`:

1. **Es un modo de la página, no otra página.** La isla pone `data-bondi-pantalla="completa"` en
   `<html>` (`src/lib/bondi/pantalla.ts`) y `bondi.css` es la única hoja que lo lee: clava el mueble a
   la ventana, corta los gestos del navegador y la página deja de desplazar.
2. **En un teléfono se entra con "Jugá"** (y con "Mirá la historia"): donde el puntero es un dedo, el
   juego ocupa la ventana sin pedirle nada al sistema. En cualquier lado se entra con el sello
   `Pantalla completa`, que además le pide al sistema la suya **sobre el mueble, nunca sobre el canvas**,
   y la orientación de costado si el sistema la dio. En un iPhone no existe ninguna de las dos: queda el
   modo, que alcanza. Adentro del modo ese sello dice `Agrandá` (pide la del sistema) y a su lado está
   `Achicá`, que sale. Las otras dos puertas de salida: `Escape` sin sistema, y el sistema cuando termina
   la suya.
3. **Parado**, el mueble es una columna: marcador, área de borde a borde, sellos, y las teclas abajo,
   más altas. Sobra alto, así que ahí nada tapa nada y las teclas no son transparentes.
4. **De costado**, el área es la ventana entera y todo va encima: el marcador arriba a la izquierda, los
   sellos arriba a la derecha, caminar abajo a la izquierda, saltar abajo a la derecha, y la línea de la
   cinemática al pie con un botón a cada lado. **Medio transparentes** como en Skayboy: `--fondo` con el
   alfa bajado por `color-mix`, nunca desenfoque; el borde y la figura, opacos, con dos anillos
   (`--papel` afuera, `--fondo` adentro). Las teclas van al 56 % y lo que lleva palabra al 70 %: son los
   mínimos que dejan 3:1 y 4,5:1 sobre la tinta más clara del área, que es el rayo.
5. **El área llena su caja.** `medidaEnPantalla()` manda por el alto y estira el ancho hasta 400 pixeles
   propios (el mueble topea en 320, y un teléfono 20:9 de costado pide 391). El pixel cae entero en el
   aparato solo si cuesta menos del 6 % del alto; si no, se llena la caja. Afuera del modo la medida es
   la de siempre.
6. **Mientras se corre, dos sellos**: `Pará` y `Achicá`. El del sonido y el de agrandar vuelven con la
   pausa. El marcador, de costado, solo se ve jugando. Con una tarjeta en el medio, los sellos van en
   columna contra el borde: en un renglón le tapaban el título (visto a 740 × 360).
7. **Entrar, salir o girar el teléfono frena la partida** y suelta las teclas: el mando cambia de lugar
   abajo de los dedos.

**Descartado.** Pedirle al sistema la pantalla completa en el "Jugá" de un teléfono: gira el aparato de
prepo y muestra el cartel del navegador sin que nadie lo haya pedido; queda a un toque, en el sello.
Girar el área con CSS cuando el teléfono está parado: los dedos quedarían cruzados con lo que ven.
Subir la transparencia de las teclas por debajo del 56 %: la figura deja de dar 3:1 sobre el rayo.

**Verificado.** `src/lib/bondi/pantalla.test.ts` (las medidas en ocho ventanas y el modo jugado con
utilería: las tres puertas, el pedido sobre el mueble, el iPhone sin API), los controles nuevos de
`estilos.test.ts` (la página quieta, el relleno medido contra las 85 tintas `--bn-*`, los anillos
opacos, el modo leído solo por `bondi.css`) y `dibujo.test.ts` a 400 de ancho. En el navegador, con
teléfono emulado: 375 × 812 parado, 740 × 360 y 667 × 375 de costado —el área ocupa 740 × 352 y
667 × 375—, la pausa, la tarjeta de vereda, la del final, una cinemática en cada orientación, la salida
con `Achicá`, y el escritorio a 1024 × 768. `npm test` (2791), `check` y `build` en verde.

**Queda.** **Nadie lo jugó con el dedo en un teléfono de verdad**: ni la pantalla del sistema ni el giro
de Android, ni la barra de Safari en iPhone, ni si las teclas de costado quedan cómodas. Al arrancar
cada cuadra el Zumba queda un momento atrás de la tecla de caminar, que es transparente pero lo tapa a
medias. A 568 × 320 (un iPhone SE viejo de costado) los sellos en columna pisan el borde de la tarjeta.
Y falta el visto de `experiencia` al modo, y pasar por el lienzo las dos medidas del relleno.

### Enmienda del 2026-12-19 (`T-549`): nueve cuadras

Pedido del usuario, textual: *"Hace mas niveles de ultimo bondi a finisterre"*. Cuántas, cuáles y dónde
van lo decidió el hilo principal.

**Lo que se decide**

1. **Cuatro cuadras nuevas, metidas en el medio.** La noche sigue terminando en el amanecer y en el
   mismo final. El orden en que se juegan es el del banco, no el del número: `BON-01`, `02`, `03`, `06`,
   `04`, `07`, `08`, `05`, `09`. Los ids viejos no se corrieron.
2. **Cada una trae algo propio:**
   - `BON-06` «El barrio a oscuras»: clima `apagon`. Se ve lo que alumbran el Zumba, los fuegos y el
     bondi; las ventanas y los faroles están apagados.
   - `BON-07` «Por arriba de los techos»: terrazas, tanques de agua y sogas con ropa, que se atraviesan
     de abajo y rebotan como un toldo.
   - `BON-08` «La feria todavía dormida»: pilas de cajones y toldos encadenados.
   - `BON-09` «Con el viento en la cara»: clima `viento`. Ciclo fijo de siete segundos: calma, un
     segundo de aviso y dos de ráfaga, una en contra y la siguiente a favor. Empuja en el salto, apenas
     al caminar y nada al que está quieto. No hay azar.
3. **Una cinemática antes de cada una** (`rama`, `corte`, `chancho`, `rafaga`), de un plano y una línea.
   Las que antes eran `entre-3` y `entre-4` ahora son `entre-4` y `entre-7`, sin cambios adentro.
4. **Cuatro tramos más de «Gualicho»** en `partes`, calculados por compás. Nadie los escuchó.
5. **Al perder se puede seguir desde esa cuadra** (2026-12-21, con el visto del usuario: *"Agregalo"*).
   Desde la segunda cuadra, la tarjeta ofrece primero "Seguí desde acá": tres vidas y los puntos en
   cero, así la marca sigue midiendo una noche de un tirón. "Jugá de nuevo" vuelve a la primera. No se
   guarda en el aparato: si se cierra la página, se arranca de nuevo. En esa tarjeta no va "Volvé al
   fichín", porque con cuatro botones no entra en un teléfono y el enlace ya está arriba.

**Verificado**

- El piloto pasa las nueve y junta los 45 naipes; a tres de ellos llega con un desvío escrito en
  `mundo.test.ts` (`RUTAS`), porque derecho no los agarra. En `BON-09` pierde una vida.
- En el navegador, a 375 × 812: `BON-06` y `BON-09` jugadas de punta a punta por el piloto, `BON-07` en
  juego, el plano del chancho y el paso de la última cuadra al final. Lo demás se miró pintado a PNG.
- `npm test` (2821), `check` y `build` en verde.

**Lo que queda**

- Nadie las jugó con el dedo ni escuchó los tramos nuevos.
- Las cuatro líneas nuevas y los cuatro nombres no tienen el visto de `contenido`.

## D-95 — Toxi Taxi: un fichín de taxi visto de arriba, sobre «Toxi-Taxi»

- **Fecha:** 2026-12-10
- **Estado:** activa. Pedido del usuario, textual: *"arma diseña y construi crazy toxi taxi el juego de
  la cancion toxi taxi una parodia del juego crazy taxi."* La escribe el hilo principal en la rama
  `worktree-toxi-taxi`, sobre `main` en `dc3813b`. La tarea es `T-542`. Antes de numerar se miraron las
  ramas remotas: `D-93` y `T-538` son de `worktree-poda-textos`, y `T-541` lo tomó
  `worktree-ultimo-bondi` (la pantalla completa del bondi), las dos sin integrar.
- **Consume:** `D-94` (el molde: mundo puro, piloto, pintor con tintas de la hoja), `D-41` (pixel
  adentro del canvas, imprenta afuera), `D-54` (la carátula), `D-19` (la mezcla: viste *La mosca y la
  sopa*), `D-17`, `D-49`, `diseno-marca.md`, `voz-ricotera.md` y el criterio del 2026-11-21 (juegos de
  nicho: no se ablandan por el novato).

### La idea

Un taxi de noche por una ciudad chica, vista de arriba. Se levanta pasaje, se lo lleva y se cobra, con
el reloj corriendo; cada viaje cobrado le suma segundos. Es el género del taxi contra reloj, y nada más
que el género.

### Lo que se decide

1. **Se llama «Toxi Taxi», y es un juego propio.** Del pedido toma el género (levantar, llevar, cobrar,
   contra reloj) y la broma del título, que ya es de la banda. No toma el nombre del juego de las
   maquinitas, ni su vista, ni sus personajes, ni su ciudad: acá la ciudad es una grilla de manzanas
   vista de arriba y las reglas salen del tema. `D-17` además no deja un título en inglés.
2. **La letra no se copia.** Las mecánicas salen de sus imágenes y los textos están escritos de nuevo;
   el pie dice de qué tema viene. Al terminar suena el recorte de diez segundos que el sitio ya tenía
   (`/audio/fragmentos/toxi-taxi.mp3`), no el tema entero.
3. **Las cinco reglas**, una por imagen del tema:
   - **La sombra.** Un taxi oscuro repite tu camino unos metros atrás. Si frenás contra una pared, te
     enredás o volvés sobre tus pasos, te alcanza: ocho segundos menos.
   - **Las moscas.** Enjambres que vagan por las calles; adentro de uno el taxi anda a menos de la mitad.
   - **El toque.** La bocina: clava a la sombra un rato y espanta a las moscas cercanas. Hay tres, tope
     cinco, y cada viaje cobrado devuelve una.
   - **Cada noche se ve menos.** Cada tres viajes cae una noche: el círculo de luz se achica, la sombra
     viene más pegada, cada viaje suma menos segundos y hay un enjambre más.
   - **La fiera.** Uno de cada cuatro pasajes: paga el triple, el taxi va más rápido, y nunca sube ni
     baja en el zoológico.
4. **Reloj y plata.** Arranca en 60 segundos con el primer movimiento y termina cuando llega a cero. La
   tarifa es la distancia por la calle; llegar antes del par deja propina de la mitad. La mejor marca
   queda en `localStorage`. No hay vidas.
5. **Motor propio y chico**, como en `D-94`: `src/lib/taxi/mundo.ts` es puro, de paso fijo y con azar de
   semilla, y `piloto.ts` lo juega solo en los tests. La ciudad es dato: `src/data/taxi.json`, con su
   schema; `problemasDeLaCiudad` falla el build si hay un callejón sin salida o un lugar sin vereda.
   **El JSON y el schema los escribió el hilo principal**, por el precedente de `D-94`.
6. **El dibujo es código.** `pintor.ts` pinta con rectángulos y 31 tintas `--tx-*` nuevas en
   `tokens.css`; `dibujo.test.ts` falla si aparece una tinta ajena. **Excepción declarada, adentro del
   tubo:** la noche es un círculo de luz con el borde tramado en damero, no un degradado.
7. **Sonido sintetizado**, por el contexto compartido del sitio, y se puede apagar.
8. **Se juega con una cruz y un botón en pantalla, deslizando el dedo sobre el área, o con el teclado**
   (flechas o WASD, barra o X para el toque, P o Escape pausa). El giro se pide antes de la esquina y el
   taxi dobla cuando puede.
9. **Casete nuevo en el portal**, sexto, pegado al del bondi, con el detalle ampliado de la tapa de
   *La mosca y la sopa* (`/tapas/detalle/la-mosca-y-la-sopa-zoom.jpg`), que no usaba nadie (`D-49`).

### Verificado

- `src/lib/taxi/mundo.test.ts` (15) y `dibujo.test.ts` (7): la ciudad es válida, el piloto juega
  partidas enteras y cobra viajes, y cada regla de arriba tiene su test.
- En el navegador, a 375 × 812: portada, partida jugada por el piloto hasta la noche 4, la tarjeta del
  final, «Jugá de nuevo», el teclado, la cruz, el toque y la pausa. El casete en la portada del sitio,
  y la pantalla a ancho de escritorio. Sin errores en la consola.
- `npm test` (2791), `npm run check` y `npm run build`, en verde.

### Lo que queda

- **Nadie lo jugó con el dedo en un teléfono ni escuchó el sonido.** Las partidas enteras las jugó el
  piloto; a mano se probó cada control, no una partida. La dificultad está sin calibrar con gente.
- **Las tintas `--tx-*` no pasaron por el lienzo**, la pantalla no tiene `UX-`, los textos
  (`src/lib/taxi/copy.ts`) no tienen el visto de `contenido` y no hay `IDEA-` ni `US-` en `producto`.
- Sin probar con el teléfono acostado, con lector de pantalla, con movimiento reducido de verdad ni
  adentro de `?incrustado`.

### Enmienda del 2026-12-10 (`T-543`): elegir pasaje, la racha y el jugo

Pedido del usuario, textual: *"megjoralo mucho"*. No toma un `D-` nuevo: cambia los puntos 3 y 4 de
esta decisión y le suma tres. Primera ronda, hecha por el hilo principal en la misma rama.

1. **Hay que elegir.** Ya no espera un pasaje sino **tres a la vez**, cada uno en su parada. Sobre la
   cabeza llevan una, dos o tres monedas según lo lejos que van (menos de 16 cuadras, de 16 a 23, 24 o
   más). El que va lejos paga más y suma más segundos; el reloj ya no suma lo mismo por cualquier viaje
   (`bono(noche, cuadras)`). Si al bajar uno hay otro esperando en esa parada, sube de una.
2. **Nadie espera toda la noche.** Cada pasaje aguanta 24 segundos (la fiera, 16); los últimos 6
   titila, él y su flecha. Si se va, a un segundo y medio aparece otro en otra parada.
3. **La fiera cambia** (punto 3 de arriba): es uno de cada cinco pasajes que *aparecen*, no el cuarto
   viaje. Se la ve esperando y hay que decidir si se va por ella antes de que se canse.
4. **La racha.** Cada viaje cobrado sin que alcance la sombra hace valer un 20 % más el siguiente,
   hasta el doble. La sombra la corta. Se ve como un sello al lado de los sellos del mueble.
5. **La propina se gana**: el par bajó de 1,4 a 1,2 veces el viaje derecho, y una barrita sobre el taxi
   muestra cuánto queda.
6. **El jugo** (`src/lib/taxi/jugo.ts`, aparte del mundo y sin reglas): monedas que saltan al cobrar,
   el número cobrado y los segundos subiendo en una letra propia de 3 × 5, el pasaje que se baja y
   camina a su puerta, humo del caño (fuego con la fiera), el anillo del bocinazo, el sacudón cuando
   alcanza la sombra (y la vibración del teléfono), la luz adelantada hacia donde va el taxi y la noche
   que baja de a poco en vez de saltar. Con movimiento reducido no se pinta nada de eso salvo los
   números, quietos.
7. **La ciudad de noche**: sendas peatonales en las bocas de cada esquina, un farol por esquina y los
   carteles de los lugares prendidos, que se ven aunque esté oscuro. El taxi tiene ruedas y luz de
   freno; las luces de la sombra se ponen azules cuando un toque la clava.
8. **Un pulso de fondo** (`latir()` en `sonido.ts`): un bajo propio de ocho notas, sintetizado, que
   acelera cada noche, sube una quinta con la fiera y suma un tic en los últimos diez segundos.
9. **El final dice más en menos**: una chapa según la plata (de «Peón de una noche» a «El que no
   frena»), la cuenta en una línea y la mejor racha. Entra en el área sin correrla.

Sin tintas nuevas: todo se pinta con las 31 que había.

**Calibrado con el piloto** (30 semillas): entre 2 y 3 minutos por partida y de 8.000 a 18.000 de
guita. El piloto no frena nunca, así que una persona va a quedar bastante abajo.

**Verificado.** `mundo.test.ts` (19) y `dibujo.test.ts` (10). En el navegador a 375 × 812: los tres
pasajes con sus monedas, las flechas, la racha, los números, la noche 5 con faroles y carteles, el
final con la chapa, teclado y bocina. `npm test` (2798), `check` y `build` en verde.

**Queda.** Lo mismo de arriba, y más fuerte: **el pulso de fondo no lo escuchó nadie** (puede cansar o
tapar los efectos; el nivel es `NIVEL_PULSO`), y elegir pasaje, la paciencia y la racha están
calibrados con el piloto, no con gente. Para la próxima ronda, en orden: probarlo con el dedo y ajustar
dificultad y volumen; tránsito o cortes de calle que obliguen a cambiar de camino; una pantalla de
arranque que muestre las reglas dibujadas en vez de escritas; y una segunda ciudad.

### Enmienda del 2026-12-17 (T-544): la pasada antes de integrar

Pedido del usuario: *"en que estado quedo el juego? Ahora ya tiene mas costo subir juegos que no esten muy
bien pulidos. Exploto de gente"*. No se integra hasta pasar una vuelta de pulido: se jugó en el navegador
a 375 × 812, acostado y en la computadora, y un revisor en frío (subagente) leyó el código buscando lo que
sufre un teléfono.

1. **Se lee lo que hay que hacer.** El que espera para el taxi con el brazo en alto y lo agita (más
   ligero si se está por ir); la fiera para las orejas. Las monedas de lo que paga van adentro de la
   marca, donde frena el taxi: arriba del pasajero pisaban el cartel del lugar. Las flechas, dibujadas a
   mano en ocho poses: la cuenta de triángulos daba manchas que no apuntaban a ningún lado.
2. **La primera noche se ve la ciudad entera** (`LUZ_ENTERA`). Con el taxi contra un borde, media
   pantalla negra parecía un juego roto. Desde la segunda noche oscurece como antes, corrido una noche, y
   baja en unos tres segundos en vez de diecisiete.
3. **El sonido vuelve** después de bloquear el teléfono: «Seguí» y «Jugá de nuevo» vuelven a despertar
   la salida, que iOS suspende y no devuelve sola.
4. **Acostado, el área se queda con el alto que dejan** el marcador, el rumbo, los sellos y el pie, en
   vez de un porcentaje fijo que tiraba los sellos bajo el pliegue.
5. **Las animaciones van por el reloj**, no por la cuenta de cuadros: a 120 Hz titilaban al doble. Fuera
   de la partida se pinta a 15 cuadros por segundo, no a 60.
6. Detalles: una notebook con pantalla táctil conserva la cruz y la bocina; el pulgar apoyado no
   selecciona ni abre la lupa; P o Escape apretadas no alternan la pausa; el dedo que se suelta afuera
   del área no queda armado; el sello de racha se va en la tarjeta final; el botón de sonido no dice
   además "pulsado"; el piloto de desarrollo maneja una sola partida.

**Queda, y es lo que importa:** jugarlo con el dedo en un teléfono de verdad y escucharlo. Eso no lo
puede hacer el hilo principal.

### Enmienda del 2026-12-19 (`T-548`): tránsito, pantalla completa y la portada que se juega sola

Pedido del usuario: *"continua mejorando el juego."* (`T-547` es de `sin-conexion`, sin integrar.)

1. **Tránsito.** Autos y colectivos que andan por su mano: tres la primera noche, uno más por noche, ocho
   a lo sumo, uno de cada tres colectivo. Toparse con uno deja al taxi al 30 % medio segundo (un colectivo,
   tres cuartos), y ahí la sombra se acerca. **Nunca traba:** el topado se corre al cordón y el taxi sigue.
   La bocina los corre antes. Parado no se topa con nadie. Entre ellos hacen fila y ceden en el cruce, con
   un tope de espera. No corta la racha. De noche se les ven los faros, blancos: los rojos son de la sombra.
2. **Pantalla completa**, el modo del bondi (`T-541`) con atributo propio (`data-taxi-pantalla`):
   `montarPantalla()` recibe el atributo y lo demás es lo mismo. En un teléfono se entra con «Jugá». **Nada
   va encima del área**, al revés que en el bondi: acá se va para los cuatro lados y un pasaje tapado por el
   mando no se ve. De costado, el mando y el marcador van en las dos columnas que sobran. Lo que se gana de
   pantalla se gasta en ver más ciudad (`medidaEnPantalla`, hasta la ciudad entera), no en agrandar el pixel.
3. **La portada se juega sola.** Maneja el piloto, callado, y la tarjeta queda en un renglón y el botón. Las
   reglas escritas bajan a dos frases. **Excepción declarada a «nada se mueve en bucle»** (`diseno-marca.md`):
   el movimiento es el juego mismo, no un adorno; el sello «Pará» la frena y con movimiento reducido no arranca.
4. **Lo que había dejado anotado la revisión:** la barra apretada al terminar ya no toca «Jugá de nuevo» (el
   foco va a la tarjeta); un arrastre en diagonal no dobla hasta que un eje gana claro; el recorte del tema
   que tardó en bajar no suena en la partida siguiente, y si falló se vuelve a pedir; las flechas no corren la
   página en pausa; Escape solo frena, y se sigue con P o con el sello.

**Calibrado con el piloto** (200 semillas): de 96 a 162 segundos, mediana 131; 10.164 de guita y 3 topadas de
mediana. **Verificado** con `transito.test.ts` y `pantalla.test.ts`, y en el navegador con teléfono emulado
(375 × 812 y 740 × 360, puntero táctil) y a 1280 × 800: la portada, «Jugá», la cruz y la bocina tocadas, la
pausa, el final, «Achicá», «Jugá de nuevo» y Escape. Sin errores en la consola.

**Queda.** El dedo y el oído de alguien en un teléfono de verdad, incluida la pantalla del sistema y el giro.
Para otra ronda: una segunda ciudad.

**Y la música (2026-12-21, misma tarea).** Cuando entró `D-101` a `main`, el taxi dejó el bajo inventado
que sonaba de fondo, porque al usuario no le gustó la música de fichín inventada. Pasó a la de 8 bits, pero
no a «Ji ji ji», que ya suena en los otros dos: el usuario pidió *"agrega musica de 8 bits de los redondos
que se hay usado menos al juego"* y trajo «Motorpsico» en 8 bits («MOTORPSICO - PATRICIO REY Y SUS
REDONDITOS DE RICOTA ~ 8 BITS ~ Tribute», sin el nombre de quien la hizo). Es
`public/audio/8bits/motorpsico.mp3`, tal como llegó: 4:55, estéreo, 3,2 MB. **Pasa el tope de la bajada sin
señal (2,5 MB), así que sin señal el taxi juega callado**; en la PC no hay ffmpeg para pasarla a mono, y
recortarla le comía el último minuto. `prepararMusica()` recibe ahora qué tema. Suena mientras el taxi anda, apurada en los
últimos segundos, y se calla sola en la pausa, en la tarjeta y en la portada que se juega sola. Al final
sigue sonando el recorte de «Toxi-Taxi». Verificado en el navegador: el primer toque baja el archivo y no
hay errores. Nadie la escuchó.

**Las obras y una revisión en frío (`T-551`, 2026-12-21).** Pedido del usuario: *"continua mejorando el
juego"*. Desde la tercera noche, **cada noche cortan una calle más, hasta cuatro**: una valla amarilla y
negra atravesada en una cuadra recta, con baliza que titila y que se ve en lo oscuro. La segunda noche no,
porque ya oscurece y dos cambios juntos eran mucho. Una obra nunca va en una esquina, ni a menos de tres
baldosas de una parada, ni a menos de cinco del taxi, ni encima de un auto o de las moscas, y nunca deja
una calle sin salida: `obras.test.ts` lo prueba en treinta semillas, y el piloto termina igual. Con obras,
las partidas del piloto duran de 96 a 161 s, con mediana de 128 (antes, 131).
Una revisión de `revisor` con contexto fresco no encontró nada grave. Se corrigieron sus cuatro detalles:
- el foco vuelve a «Jugá» al parar en la portada;
- los avisos que caen juntos se leen todos;
- un segundo dedo no corta el deslizamiento del primero;
- el área no se pasa del tubo con algunas densidades de pantalla.

Además, la cruz y el toque andan con un clic sin puntero, el de un lector de pantalla o del teclado.

**En el celu, el dedo es el mando (`T-552`, 2026-12-21).** Pedido del usuario: *"que en el celu funcione
con swaps para jugar en vez de el teclado y doble toque para el "toque" asi se puede jugar en pantalla
completa re facil"*. Donde hay pantalla táctil (`pointer: coarse`) ya no se dibujan la cruz ni el botón de
bocina:
- **deslizar dobla** hacia donde va el dedo;
- **dos toques seguidos**, en menos de 340 ms y a menos de 60 px uno de otro, tocan bocina;
- un toque solo no hace nada.

En pantalla completa vale cualquier lugar menos los sellos y la tarjeta. Fuera de ella, solo el área,
para que el resto deje correr la página. Al empezar, un aviso dice cómo se maneja, y la portada trae la
línea del celu. Para un lector de pantalla, la cruz y la bocina quedan recortadas a un pixel.
Verificado en el navegador emulando un teléfono: deslizar dobló, el doble toque gastó un toque y uno solo
no hizo nada. Falta probarlo con un dedo de verdad: el tiempo del doble toque puede necesitar ajuste.

---

## D-96 — El matamarcianos del bondi: los bichos del disco, 8 bits con *Alien Duce* y tres vidas

- **Fecha:** 2026-12-17
- **Estado:** aceptada — decidida por el usuario en la fase 0 de `IDEA-17`, eligiendo entre tres
  opciones por pregunta; **el mismo día cambió el punto 2** (ver abajo). La escribe el hilo
  principal en la rama `worktree-matamarcianos`, sobre `main` en `dc3813b`. Antes de numerar
  se miraron las ramas remotas: `main` llega a `D-94` y `worktree-toxi-taxi` tiene `D-95`.
- **Consume:** `IDEA-17` (`PRD-backlog-ideas.md`), `D-94` (el plataformas de *Último bondi*, ya en
  `main`), `D-73` (bestiario), `D-37` punto 4 y `D-50` (ningún tema suena adentro de un juego),
  `D-41`, `D-19`, y el criterio del usuario del 2026-11-21 (juegos de nicho: no se ablandan).

### Lo que se decide

1. **Los invasores son los 17 bichos del bestiario que salen de temas de *Último bondi a
   Finisterre*.** Cada oleada es un tema del disco: el Alien Duce con Porco Rex y el gavilán, los
   buitres de la tele y los camellos prestigiosos, Drogocop, el Capitán Buscapina con el Rey
   Garufa, Súper Wálter, Comboman y la princesita sapito, el señor de los cielos, el bicho del
   gran bonete y el jocker burlón, el angelito frito, la pequeña novia del carioca y el Zumba.
   Todo queda adentro del disco de la nave. Se pixelan de nuevo (`D-41`): el dibujo del
   bestiario es la referencia, no el sprite.
2. **Efectos en 8 bits y *Alien Duce* sonando durante la partida.** Cambiado por el usuario el
   mismo día, textual: *"que suenen efectos en 8 bits y ademas un tema alien duce de bondi a
   finisterre"*. La primera respuesta había sido solo efectos, sin tema.
   - **Los efectos** se sintetizan en onda cuadrada, como los de `D-94`: disparo, explosión,
     cambio de oleada y un pulso de marcha que se acelera a medida que bajan los invasores.
   - ***Alien Duce* suena durante la partida.** Es una **excepción declarada** a `D-37` punto 4
     (*ninguna pantalla de juego pone temas*), como fue `D-39` para Skayboy y como lo es
     *Gualicho* en el menú y las cinemáticas del plataformas (`D-94`, `T-540`). El fundamento
     de `D-37` era no soplarle la respuesta al que juega, y acá no hay nada que adivinar.
   - **El archivo:** hoy el sitio tiene solo los pedazos de diez segundos
     (`public/audio/fragmentos/alien-duce.mp3`). El tema entero va en
     `public/audio/temas/alien-duce.mp3` (`D-22`) y lo trae el usuario, como trajo
     *Gualicho*. Hasta entonces, el repuesto son los pedazos, igual que en `D-94`.
   - El molde es `src/lib/bondi/sonido.ts`: el tema por un `<audio>` que va bajando de a
     tramos, colgado del mismo volumen maestro, que se puede apagar y no se pide antes del
     primer toque. Cómo convive el pulso de marcha con el tema lo resuelve `arquitectura`.
3. **Tres vidas y récord local.** Se pierde cuando se acaban las naves o los invasores llegan
   abajo. La mejor marca queda en `localStorage`, sin cuenta. Las oleadas se calibran para que
   una partida dure dos o tres minutos.

### Alternativas descartadas

- **Todo el bestiario (122 bichos)** como invasores: más variedad, pero pierde la unidad con el
  disco de la nave y multiplica el dibujo. **Los de *Último bondi* más un jefe final**: queda
  abierto para una enmienda si el juego lo pide, no para la primera versión.
- **Solo efectos, sin tema** (la primera respuesta): la cambió el usuario el mismo día.
- **El tema de la oleada al terminar**: quedó atrás del tema sonando en la partida. Si suena
  entero o solo en ciertos momentos (la oleada de los bichos de *Alien Duce*, el final) queda
  abierto: el usuario puede ajustarlo.
- **Una vida** (más corta y más dura de entrada) y **oleadas fijas sin perder** (blanda: va contra
  el criterio de juegos de nicho).

### Lo que queda

- **El nombre, provisorio: *Alien Duce invaders*.** Lo puso el usuario el mismo día, textual: *"Por
  ahora el nombre es Alien Duce invaders"*. *Último bondi a Finisterre* ya era el plataformas de
  `D-94`. *Invaders* es un anglicismo, y `D-17` los veta en lo que se lee: queda como excepción
  declarada y provisoria, elegida por el usuario. `voz.test.ts` no lo atrapa porque la palabra
  no está en su glosario, y no se agrega. Las alternativas de `contenido` están en `CNT-43`.
- **La ficha de `IDEA-17` quedó vieja en dos puntos** porque se escribió sobre una rama atrasada
  respecto de `main`: trata a `IDEA-04` como guardada (en `main` ya es el juego de `D-94`) y da
  Kaplay como motor, cuando `D-94` eligió un mundo propio de paso fijo con figuras en grilla y
  sonido sintetizado, que es el molde que conviene reusar acá. Lo corrige `producto` al promoverla.
- Promover `IDEA-17` a `US-XX` con su piso de oleadas (`BR-16`).
- **El mp3 entero de *Alien Duce***: el usuario lo bajó el mismo día. Entra a `public/audio/temas/` con
  los parámetros del tema entero de `generar-fragmentos.mjs` (128 kbps estéreo, `loudnorm` a −14 LUFS).

### Enmienda del 2026-12-19: la racha, un paisaje por oleada y tiros propios

Pedido del usuario, textual: *"Continua mejorando el juego"*. La elige el hilo principal, sin tocar el
alcance de `US-13`: siguen afuera el jefe final, las armas que mejoran y las naves de regalo.

**El problema.** Las siete oleadas se veían iguales y se jugaban parecido, y tirar sin parar rendía lo
mismo que apuntar. Con el dedo apoyado disparando (`UX-41` §1), soltarlo no tenía ninguna ventaja.

**Lo que cambia:**

1. **La racha.** Cada bicho que cae sin errar un tiro suma uno. A los 5, 12 y 24 seguidos cada bicho
   vale el doble, el triple y el cuádruple. La cortan un tiro que se va por arriba y una nave rota;
   un tiro que choca con otro en el aire, no. Se ve en el marcador (`×2`), en la estela del tiro y en
   las chispas, y se oye: el bicho que cae suena más agudo. La regla se dice una vez por partida,
   cuando la racha sube por primera vez. Premia la puntería sin ablandar nada.
2. **Un paisaje por oleada** (`src/lib/invaders/escenas.ts`), sacado del tema: las teles prendidas, las
   antenas, el árbol del gran bonete, los monoblocks con el patrullero, la barca en el mar, la nieve
   de Cybersiberia y el amanecer con el faro. Es una noche que avanza y termina cuando aclara. Cuál va
   en cada oleada lo dice `invaders.json` (`escena`). Son dibujos, no datos: ninguno afirma de qué
   habla el tema.
3. **Tiros propios** (`BR-42`): Drogocop tira ráfagas de tres y la pequeña novia tira corazones que
   bajan meciéndose.
4. **La formación entra por los costados** y la nave se puede acomodar entre oleadas. Antes quedaba
   clavada un segundo y medio.
5. **El golpe se siente:** el área se sacude un pixel nativo durante un quinto de segundo.

Con movimiento reducido no hay chispas ni sacudida, el paisaje queda quieto y la formación aparece en
su lugar. No se agregó ninguna tinta.

**De paso:** el sello «Marca nueva» iba crema sobre papel crema y no se leía. Va en la tinta del fondo.

**Calibración:** el piloto limpia las siete con las tres semillas del test; con la 1996 tarda 2:09 (antes, 1:56).
El que apunta y no esquiva sigue sin llegar a la séptima. Con gente no se midió.

### Enmienda del 2026-12-21: el jefe final

El hilo principal lo propuso al cerrar la ronda 1 y el usuario lo aprobó, textual: *"Armá la ronda 2"*.
**Cambia el alcance de `US-13`**, que lo dejaba afuera salvo enmienda. Las armas que mejoran, las naves de
regalo, el modo infinito y el ranking siguen afuera.

1. **Quién es.** El último bondi, grande, con el Zumba colgado del estribo: *«El zumba se colgó / del Bondi
   a Finisterre»*. Viene después de la séptima, en el mismo amanecer, y su rótulo es el verso que sigue.
2. **Cómo se le gana.** Solo le duele el Zumba. La chapa del bondi se come el tiro y no corta la racha: hay
   que apuntar, como desde la ronda 1. Aguanta 24 tiros, en tres tramos.
3. **Qué hace.** Abre un abanico de balas hacia la nave, el Zumba tira ráfagas de tres y desde el segundo
   tramo el bondi suelta zumbas en picada y él se pasa de estribo. En cada tramo va más rápido. Antes de
   atacar prende las luces del techo casi medio segundo: el aviso se ve, no solo se oye.
4. **También se pierde por invasión** (`BR-43`): baja un poco en cada borde.
5. **El final.** El bondi se cae a los estallidos y el Zumba queda parado en la vereda. El bono por nave
   (`BR-41`) se cobra acá y no al limpiar la séptima.
6. **La curva vive en datos** (`BR-42`): `jefe` en `invaders.json`. Ninguna tinta nueva.

**Calibración:** el piloto lo baja en 22 a 24 segundos con las seis semillas probadas, y la partida entera le
lleva entre 2:13 y 2:34. El que apunta y no esquiva pierde las tres naves en el último tramo. Con gente no
se midió.

### Enmienda del 2026-12-21: las paradas, el bondi que pasa y una curva pareja

Pedido del usuario, textual: *"Armá la ronda 3"*. Qué entra lo elige el hilo principal. Las armas que mejoran,
las naves de regalo, el modo infinito y el ranking siguen afuera.

**El problema, medido** con el que apunta y no esquiva nunca, 12 semillas. Naves rotas por oleada: 0,4 · 0,8 · 0,9 ·
**4,6** · 1,8 · 2,0 · 3,4. Las tres primeras casi no apretaban, Drogocop era un salto y después aflojaba. Además abajo
no había nada que cuidar, y arriba nada que tentara a arriesgar la racha.

1. **Dos paradas de bondi en la vereda.** Se comen las balas de los dos lados, de a pedazos. No se arreglan en toda la
   partida. El tiro que da en una no corta la racha, y un bicho que baja se la lleva puesta.
   - **Son dos y no tres** porque la nave arranca en el medio: con tres, el primer tiro de cualquiera rompía su parada.
2. **El último bondi pasa de lejos**, una vez por oleada, por arriba de la formación. Darle vale 200 por la racha, y
   **llega a la final con un golpe menos de vida** (`bondi.abolla`). Errarle corta la racha: ahí está la decisión.
3. **La curva sube pareja.** Tiran más seguido desde la primera, y Drogocop, que ya aprieta con las ráfagas, tira de a
   una ráfaga por vez.
4. **La nave rota vibra** en los teléfonos que lo permiten, salvo con movimiento reducido.

Ninguna tinta nueva. La curva sigue en `invaders.json` (`pasa`, `bondi`).

**Calibración, corregida el 2026-12-22 por `REV-27`.** En la primera versión de esta ronda Drogocop seguía de pico.
- **La curva:** el mismo que no esquiva, con 100 semillas, pierde 0,8 · 1,7 · 1,6 · 2,6 · 3,5 · 4,2 · 4,1. La cadencia baja en
  las siete, y un test lo pide (`BR-42`).
- **El jefe:** la enmienda anterior decía que el que no esquiva pierde las tres naves, y se había medido un solo recorrido.
  Según dónde arrancaba la nave, ganaba 11 de 29. Ahora el jefe anda más rápido (0,6 · 0,9 · 1,2) y ese jugador gana 2 de 142.
- **El piloto** gana con las doce semillas probadas y tarda entre 2:27 y 2:58. La pelea con el jefe le lleva 27 a 31 segundos.
- Con gente no se midió.

---

## D-97 — El reto de «Adiviná el tema»: los mismos temas, una largada y un duelo

- **Fecha:** 2026-12-17
- **Estado:** activa. Pedido del usuario, textual: *"te reto a adivinar las mismas que yo a ver quién
  es más rápido"* y *"que haya como una largada porque la gente está muy manija"*. La escribe el hilo
  principal en la rama `worktree-reto-tema`, sobre `main` en `dc3813b`. La tarea es `T-545`. Antes de
  numerar se miraron las ramas remotas: `D-93` es de `worktree-poda-textos`, `D-95` y `T-541`…`T-544`
  de `worktree-toxi-taxi`, sin integrar. `D-96` no aparece en ninguna rama remota y queda sin usar.
- **Consume:** `ADR-02` (el desafío por link y la limpieza del nombre), `ADR-06` (la carga va en el
  fragmento), `D-72` (el recital, otra partida entera que viaja fuera de la unión `Desafio`), `D-14`
  (un link roto no deja a nadie en la puerta), `voz-ricotera.md` §5.

### Lo que se decide

1. **El reto lleva la vuelta entera, no un número.** El desafío de siempre manda un puntaje y el otro
   juega una vuelta sorteada de nuevo. El reto manda los temas, en orden, y lo que hizo el que retó en
   cada uno: el escalón en que lo sacó (0 si no salió) y el tiempo en décimas. Forma:
   `?g=tema#t=1.<slugs con ~>.<un dígito por tema>.<décimas con ~>&n=<nombre>`
   (`armarLinkReto` y `leerReto` en `src/lib/desafio.ts`).
2. **Viaja por slug, no por índice.** El pozo crece con cada fragmento nuevo; un índice corrido haría
   jugar otros temas que los que dice el link. Si un slug ya no está, la portada lo dice en registro 3
   y el juego abre como siempre.
3. **Gana el que suma más puntos; si empatan, el más rápido** (`duelo()` en `src/lib/tema/reto.ts`).
   El reloj solo no puede decidir: pasar los seis escalones sin escuchar es el camino más rápido, y
   ganaría siempre. Entre dos que la clavan parejo decide el reloj, que es lo que se pidió.
4. **El reto se mide en décimas**, solo en su pantalla: 27,4 contra 27,9 no es un empate.
5. **La largada:** "Largá" dispara 3, 2, 1, Ya, y recién ahí arranca el reloj. Durante la cuenta baja
   el primer fragmento, así que el reloj no le cobra a nadie la conexión lenta.
6. **Durante la partida hay dos relojes**, el propio y la marca del otro. Al final, el duelo arriba del
   resultado: veredicto, por qué (puntos o reloj), las dos marcas, tema por tema con símbolo y palabra
   (nunca solo color), y la regla al pie. Después, "Devolvele el reto" (o "Retá a alguien" en una
   vuelta común), con el nombre opcional guardado en `localStorage`.
7. **Las marcas no se pueden confiar**, como el puntaje de `ADR-02`: cualquiera edita la URL. Se dicen
   como lo que el otro *dice* que hizo.

### Verificado

- `src/lib/tema/reto.test.ts`: el link de ida y vuelta, los links rotos o imposibles, y el duelo
  (puntos, desempate por reloj, empate, tema por tema).
- En el navegador (Edge sin ventana, `puppeteer-core`, 430 × 860 táctil, sitio compilado): el link roto
  abre el juego con el aviso; la portada del reto ("Santi te reta", la marca, "Largá", la salida a una
  vuelta propia); la cuenta 3, 2, 1, Ya; los dos relojes; una vuelta entera pasando escalones; el duelo
  ("Le ganaste a Santi. Mismos puntos: decidió el reloj."); y "Devolvele el reto", que copia un link
  nuevo con los mismos temas, las marcas propias y el nombre.
- Al mirarlo apareció un defecto y se arregló: en el reto, el bloque del nombre quedaba entre la
  tarjeta que asoma y "Compartí", y la tarjeta (que se asoma con margen negativo detrás del botón que
  la sigue) tapaba el rótulo. Ahora el bloque va arriba de la tarjeta.
- `npm test` (2782), `npm run check` y `npm run build`, en verde.

### Lo que queda

No se probó un duelo con aciertos de los dos lados en el navegador (lo cubre el test del duelo), ni en
un teléfono de verdad con sonido, ni el `navigator.share` real: en Edge sin ventana se lo sacó para ver
el respaldo del portapapeles. Los textos de `RETO` en `src/lib/tema/copy.ts` no tienen el visto de
`contenido`.

---

## D-98 — «Jugá sin fin»: Adiviná el tema hasta gastar cinco fichas

- **Fecha:** 2026-12-18. **Tarea:** `T-546`. **Lo escribe:** el hilo principal, en la rama
  `worktree-tema-infinito`, sobre `main` en `dc3813b`. Antes de tomar los números se miraron las ramas
  remotas y los worktrees: `D-96` es del matamarcianos, `D-97` del reto de `worktree-reto-tema` (sin
  integrar, y toca la misma isla), y `T-545` era el último.
- **Pedido del usuario, textual:** *"Agregar un modo infinito, que te siga tirando temas para adivinar
  hasta que erres 5 veces. Cada vez que pasas ganas menos puntos pero la gracia es mas que nada ver que
  tan lejos llegan."*
- **Qué es:** un segundo botón en la portada de «Adiviná el tema», **«Jugá sin fin»**, debajo de
  «Empezá», con la regla en un renglón. Usa el mismo pozo (todos los discos, o el elegido) y la misma
  pantalla de partida. La lógica está en `src/lib/tema/sin-fin.ts`, con su test.
- **Cómo se leyó el pedido** (decidido por el hilo principal, que el usuario lo corrija si no era):
  1. **"Errar" es arriesgar mal**, y cada error se come una de **cinco fichas** (las monedas del fichín,
     dibujadas redondas en la cabecera). También se come una el tema que se cierra sin salir por haber
     pasado en el último escalón; si el último intento fue un error, es esa misma ficha, no dos.
  2. **"Pasar" no gasta fichas: baja lo que vale el tema**, que es la escalera de siempre (100, 80, 60,
     40, 20, 10). Así "cada vez que pasás ganás menos puntos" ya estaba en el juego, y el que llega sin
     idea puede pedir hasta el resto de cada tema perdiendo, como mucho, una ficha por tema: molinete
     abierto.
  3. **Lo que se mide es hasta dónde llegás**: la cifra grande del resultado es la cantidad de temas
     sacados; abajo, cuántos sonaron y los puntos. La mejor corrida de cada pozo se guarda en el aparato
     (`localStorage`, `arcade.tema.sin-fin.mejor[.<disco>]`, como `D-48` en Más o menos).
- **El orden:** la cola es el pozo entero **sin repetir**, escalonado de lo más tocado en vivo a lo más
  oscuro (`escalonar`, `BR-01`): la corrida se pone difícil a medida que avanza. Si se acaba el pozo con
  fichas en la mano, termina con su propia línea («Sonaron todos y seguías ahí.»).
- **Compartir:** la tarjeta lleva «Llegué a N temas» y los seis temas mejor sacados (la tarjeta tiene
  seis filas, `MAX_FILAS`). El enlace es la página pelada, sin el desafío de `ADR-02`: ese dice "x de y
  puntos" y una corrida no tiene techo; lo que se cuenta va en el texto.
- **Los textos los puso el hilo principal** (`SIN_FIN` en `tema/copy.ts`), en la voz de
  `voz-ricotera.md`: los tramos cantan una noche de recital (irse antes del bis, quedarse hasta el
  último). Deuda declarada, la misma del resto de ese archivo: falta el visto de `contenido`.
- **Descartado:** contar como error cada pase (cinco pases son un tema y medio: el modo duraría dos
  temas); puntos que bajan con cada tema que avanzás (el pedido dice que la gracia es la distancia, no
  el puntaje, y la escalera ya castiga pedir audio); y una pantalla aparte para el modo (es el mismo
  juego con otra regla de salida).

---

## D-99 — La dificultad de los juegos con canciones combina lo tocado en vivo y lo escuchado en Spotify

- **Fecha:** 2026-12-18
- **Estado:** aceptada — decisión directa del usuario. Textual: *"Quiero que marquemos la
  'dificultad' o que tan conocidos son los temas de los redondos por las cantidades de escuchas
  en spotify"*. Puesto a elegir entre reemplazar el conteo en vivo, combinarlo o solo mostrar las
  escuchas como sello, contestó: *"Se combina"*. **Enmienda `D-46`**, que sigue vigente en su
  principio.
- **Consume:** `D-27`, `D-46`, `RES-51`, `RES-440` (`INV-440`), `CTR-19`. **Crea:** `CTR-21`
  (`src/data/_schema/spotify.schema.json`).
- **Números:** `D-99` y no `D-98`, que lo usan dos PR abiertos (#125, el modo sin fin, y #126,
  por fuera de la banda). `RES-440` … `RES-459` (`INV-440`) porque `RES-420` … `RES-439` los
  reservó #126. Nació como `D-98`/`RES-420` y se renumeró antes de subir.

- **Contexto.** `D-46` llevó la dificultad de todo juego con canciones al conteo citado de
  setlist.fm. Spotify estaba cerrado por `RES-51`: la API nunca publicó reproducciones y desde
  febrero de 2026 tampoco el índice `popularity`. `RES-440` encontró la vía que faltaba, que es la
  misma de `D-45`: la página de canciones de kworb.net publica las reproducciones acumuladas en
  Spotify de cada tema, y se citan a mano con URL y fecha. Cubre 104 de los 105 temas; falta
  `pianito-jam`. Y corrige a `RES-51`, que había mirado la página equivocada de kworb.

- **Decisión.** La dificultad de "Adiviná el tema", "Sacalo por la letra" y "Completá la letra"
  sale de **las dos medidas a la vez, por puesto**:
  1. En cada fuente, cada tema del pozo tiene un **alcance**: cuántos temas del pozo tienen al
     menos tanto como él (la misma medida que ya usaban los tercios de `CTR-19.15`).
  2. El tema vale la suma de sus dos alcances. **Las dos fuentes pesan igual.** Los números
     crudos no se suman nunca: 101 veces en setlist.fm y 97 millones de reproducciones no son
     cosas que se puedan sumar (`CTR-07.7`, `CTR-19`).
  3. Un tema que una fuente no lista toma ahí el **peor puesto** (*"sin escucha por ahora es
     difícil"*, `D-27`, aplicado a cada mitad). Uno que no figura en ninguna queda `dificil`.
  4. Con ese puntaje se reparte con las reglas de siempre, sin cambiarles una línea: el corte de
     8 Fáciles de `US-02` y los tercios de `US-07` y `US-03`, con empates que bajan enteros.

- **Dónde vive.** `src/lib/escuchas.ts` (`combinarConteos()`, pura, con sus tests en
  `escuchas.test.ts`) arma un conteo combinado para cada pozo, y lo reciben `catalogo()`,
  `scripts/generar-por-la-letra.mjs` y `scripts/generar-letra.mjs`. `en-vivo.ts` no cambió. Los
  datos están en `src/data/spotify.json` (`CTR-21`), escrito a mano desde la ficha. Ningún script
  lee kworb.

- **Por qué combinar y no reemplazar.** Las dos miden lo conocido desde lados distintos. El
  recital es donde la gente aprendió los temas (`D-46`), y Spotify es donde los escucha hoy el que
  llegó después. Y no dicen lo mismo: *Un poco de amor francés* es el más escuchado en Spotify y
  queda 32.º de 99 en los setlists; *Ñam fri fruli fali fru* es el segundo de los setlists y queda
  31.º de 104 en Spotify. Cada una sola deja afuera algo que la gente sabe.

- **Lo que movió.** "Adiviná el tema": 17 temas cambiaron de nivel. "Sacalo por la letra": 21
  (los Fáciles siguen siendo 30). "Completá la letra": se regeneró con `--reanclar`. Las confirmaciones a mano siguen
  apuntando al mismo verso que se eligió; lo que se corrió fue el id.

- **Consecuencias.**
  1. **`D-46` consecuencia 3 sigue en pie**: las vistas de YouTube (`CTR-07`) no entran.
  2. **El campo `dificultadSegun` de los bancos sigue diciendo `en-vivo`** aunque ahora mida las
     dos cosas. Cambiarle el nombre es un cambio de contrato (`CTR-09`, `CTR-04`) y es de
     `arquitectura`. Hoy no se lee en ninguna pantalla.
  3. **El rótulo de `D-46` consecuencia 4** ("lo más tocado en vivo según los setlists") no llegó
     nunca a una pantalla. Si se escribe, tiene que nombrar las dos fuentes y decir que el número
     de Spotify es de kworb y no de Spotify. Registro 3, sin "el más popular".
  4. **Los números se cotejaron el 2026-12-21** contra la tabla real de kworb (`RES-440` salvedad
     3): los de la primera lectura estaban todos un poco abajo y se corrigieron, sin mover ningún
     nivel. La vigencia es de 180 días, como la del conteo.
## D-100 — El fichín en el bolsillo: el ícono en la pantalla de inicio y los juegos sin señal

**Fecha:** 2026-12-18 · **Tarea:** `T-547` · **Decide:** el usuario (el pedido) y el hilo principal (cómo).

Pedido del usuario, textual: *"hay que hacer un video para instagram de como hacer para guardarla en
favorito y que parezca una app, tambien hay que pensar en la funcionalidad de poder jugar sin
conexion [...] poder jugar sin conexion al adivina el tema seria muy bueno"*.

1. **Se instala como una app.** El sitio trae su ficha (`/manifest.webmanifest`) y los íconos de
   Android. Antes tenía solo el ícono del iPhone y se abría como una pestaña más. El nombre de abajo
   del ícono es «Fichín».
2. **`/llevatelo/`** muestra los pasos de cada teléfono, con los nombres que usa el teléfono, y
   tiene el botón que baja los juegos. Se entra desde la tercera cinta del portal y desde abajo del
   botón de «Adiviná el tema».
3. **Se bajan los once juegos**, no solo «Adiviná el tema»: son 15 MB, 7,6 de los recortes de ese juego
   y 2,4 de la música de 8 bits (`D-101`). Quedan afuera los temas enteros, la Redondopedia, el bestiario y las letras con acordes.
   «Último bondi» suena con sus dos pedazos de repuesto.
4. **Se baja solo si la persona lo pide.** Nadie gasta 15 MB de datos por entrar. Y el guardián
   (`/sw.js`, un *service worker*) se instala recién ahí: quien no lo pidió no lo tiene, así que un
   error en esa pieza no le puede romper el sitio.
5. **La lista sale del build** (`src/integraciones/sin-conexion.ts`): parte de las pantallas de juego
   y sigue lo que nombran. Un juego o un recorte nuevo entra solo.
6. **Con señal se ve siempre lo último.** Las pantallas van primero a la red; la copia sale si no hay
   red o si tarda más de cuatro segundos. Cuando el sitio cambia, se baja solo lo que cambió.
7. **En iPhone la bajada se hace desde el ícono**, no desde Safari: la app de la pantalla de inicio
   guarda sus cosas aparte (https://webkit.org/blog/14403/updates-to-storage-policy/), y lo bajado en
   Safari no aparecería. La pantalla lo dice y ahí no muestra el botón.

**Molinetes (`D-14`):** nada de esto hace falta para jugar, y no pide cuenta ni tienda.

**Consecuencia para `D-14`:** lo que alguien bajó queda en su teléfono aunque el sitio se dé de baja.
`BAJAR-EL-SITIO.md` dice cómo se borra también de ahí.

**Verificado** con `chrome-headless-shell` a 375 × 812: se bajaron los juegos, se apagó el servidor, y
abrieron los once; «Adiviná el tema» se jugó entero (los recortes sonaron y las tapas se vieron). Con
una versión nueva en la que cambió una pantalla, se pidió solo esa. `sin-conexion.test.ts` cubre la
lista, el modo sin red y el audio por pedazos que exige Safari.

**Queda:** probarlo en un iPhone y en un Android de verdad, que desde acá no se puede. Los textos no
tienen el visto de `contenido`.

---

## D-101 — Los juegos de pixel y el reel suenan con «Ji ji ji» en 8 bits

**Fecha:** 2026-12-18 · **Tarea:** `T-547` · **Decide:** el usuario (que sea un 8 bits de verdad) y el hilo principal (cuál y dónde).

Al usuario no le gustó la música de fichín inventada (*"creo que es mejor o dejar un tema o armar un 8bits
o buscar un 8bits real de los redondos"*), encontró una compilación en YouTube y pidió *"usemos un tema de
estos de 8 bits para los juegos y para los videos"*.

1. **El tema es «Ji ji ji»**, el más reconocible de los ocho de la compilación. Es
   `public/audio/8bits/jijiji.mp3`: 3:56, mono, 2,4 MB.
2. **Suena en los dos juegos de pixel**, mientras se juega. En «Último bondi» reemplaza el arpegio que
   armaba el sitio (cambia ese punto de `D-94`); el menú y las cinemáticas siguen con «Gualicho». En
   «Skayboy y Poligirl» es nueva: desde que se sacó la cinta no tenía música.
3. **Se calla con lo que ya había**: el sello de sonido de «Último bondi» y la tecla del menú de
   «Skayboy», que ahora dice «Apagá el sonido» porque calla todo. En pausa y en el menú no suena.
4. **«Adiviná el tema» no la usa**: ahí la grabación original es el juego.
5. **También sin señal**: entra en la bajada de `D-100`.
6. **El reel `DIF-33`** usa el mismo archivo, sin pitidos encima.

**Procedencia:** «Redondos en 8 Bit, Pixel Art & Chiptune Compilation!», de YouTube, bajada por el usuario.
**Falta el nombre del canal** para darle crédito. Si llega un reclamo, se baja (`D-14`).

**Verificado** en `chrome-headless-shell` con la política de sonido de un teléfono: arranca con el primer
toque, para en el menú, retoma donde estaba y se calla con la tecla, con señal y sin señal. `ocho-bits.test.ts`
cubre lo mismo. Nadie la escuchó todavía: el volumen está puesto por medición.

## D-102 — Adiviná la tapa de cuatro maneras: imprenta, detalle, remolino y colores

- **Fecha:** 2026-12-20
- **Estado:** aceptada — pedido directo del usuario, textual: *"hay que mejorar el adivina la tapa,
  el detalle es el modo facil, hay que hacer uno que sea con una barra de colores osea mostrando
  los colores por proporcion, otra que sean las tapas en un super remolino de efecto que la
  deforme mucho, y otra mas facil con los efectos que usamos nosotros de revelacion."* La escribe
  el hilo principal en la rama `difusion/salida`. Antes de numerar se miraron las ramas remotas:
  la más alta llega a `D-99`, y otra sesión reservó `D-100` y `D-101` en `worktree-sin-conexion`.
- **Consume:** `US-04`, `UX-13` (el zoom y su regla: no se gana leyendo el título), `ADR-05.4`
  (las pasadas de serigrafía), `D-21`, `D-14`, `BR-01`.

### Lo que se decide

1. **La portada elige el modo**, cuatro botones del más fácil al más bravo (`src/lib/tapa/modos.ts`):
   - **Imprenta** (la más fácil): la tapa entera se imprime de a una tinta —las mismas pasadas
     clara, media y clave del reveal—. Arranca con la clara y quien juega pide las otras con
     "Pedí otra tinta". Se contesta cuando se quiere.
   - **Detalle**: el zoom de `UX-13`, sin cambios. Es el modo fácil que ya existía.
   - **Remolino**: la tapa entera retorcida alrededor del centro (`remolino.ts`), 9, 12 o 15
     radianes según la dificultad del ítem. El borde no gira; lo que deforma es la diferencia.
   - **Colores** (la más brava): una barra con las tintas de la tapa, cada una del ancho de lo
     que ocupa (`colores.ts`, k-medias sobre la ficha a 64 px). Hasta 8, 6 o 5 tintas según la
     dificultad. La primera versión cortaba por la mediana y daba cuartos y octavos con cualquier
     tapa; se corrigió el 2026-12-21.
2. **Una cinta tapa el título en la imprenta.** Dónde cae el de cada tapa está en
   `src/data/tapa-cintas.json`; Gulp! y ¡Bang! ¡Bang! no llevan (`UX-13` §1). Se despega al
   contestar. El remolino la llevó un día y salió: con esa torsión ningún título se lee, y la
   cinta se volvía una espiral de papel que tapaba medio dibujo.
3. **El banco no cambia.** Los cuatro modos usan los mismos diez ítems y la misma ronda de seis;
   la tapa entera sale por convención de slug (`slugDeRecorte` → `estampaDe`), como ya hacía el
   reveal. Si un disco no tuviera estampa, el modo cae al recorte.
4. **El reveal es el de siempre** en los cuatro: acertar imprime las tintas que faltan y fija la
   foto; fallar deja la clave. En colores la tapa se imprime arriba de su barra.
5. **El resultado dice el modo** ("Jugaste en remolino.") y el texto para compartir también. El
   enlace del desafío no lo lleva: quien lo recibe elige el suyo. Se suma "Probá de otra manera".

### Lo que queda abierto

- `UX-13` y la ficha de palabras del juego no nombran los modos. Está pedido a `experiencia` y a
  `contenido` en `Docs/SUGERENCIAS/HILO-para-experiencia-y-contenido-modos-de-la-tapa.md`.
- La cinta se ubicó mirando las diez, no la vigila un test. Si cambia una ficha de `public/tapas/`, se vuelve a mirar.

---

## D-103 — Adiviná el tema al milisegundo, y los diez mejores con tres letras

- **Fecha:** 2026-12-20. **Tarea:** `T-566` (era `T-554`, que en `main` es de `D-111`). **Lo escribe:** el hilo principal, en la rama
  `worktree-tema-fichin-tiempos`, sobre `main` en `2fc44ce`. Antes de numerar se miraron las ramas
  remotas, los worktrees y el checkout principal: `D-99` es de `worktree-dificultad-spotify`, `D-100` y
  `D-101` de `worktree-sin-conexion`, `D-102` de la tapa en `difusion/salida`, y `T-548` era el último.
- **Pedido del usuario, textual:** *"Hay que agregar mas detalle en el tiempo a adivina el tema, osea que
  diga hasta milisegundos y darle mas bola como en lo visual, nose bien como. hay jugadores haciendo 9
  segundos. Tambien me gustaria poder guardar los buenos tiempos y anotar 3 caracteres como en los
  fichines de antes, osea si quedas en los mejores 10 podes poner tus 3 caracteres"*.
- **Consume:** `reloj.ts` (`US-02`), `D-97` §3 (la regla del duelo), `D-98` (la mejor corrida en
  `localStorage`, por pozo), `D-14` (molinetes), `.claude/rules/codigo-juegos.md` (sin backend).

### Lo que se decide

1. **El tiempo se escribe al milisegundo, en todo el juego:** `9,412 s`, con las tres cifras siempre
   (`duracion()` en `src/lib/tema/reloj.ts`). **Desde el minuto, sin milésimas:** `1 m 04 s`, redondeado
   al segundo; lo corrigió el usuario al verlo, textual: *"desp del minunto no importa los milisegundos"*.
   La tabla sigue ordenando al milisegundo: se redondea lo que se escribe, no lo que se mide. Cambia la revelación, el resultado, el
   resumen tema por tema, la tarjeta y el texto de compartir. El reto sigue en décimas (`D-97` §4): su
   link las lleva así y no se tocó.
2. **Más presencia visual, sin reloj corriendo mientras se adivina.** La regla 1 de `reloj.ts` (corre
   callado) queda: el número a la vista mientras se juega es presión para el que llega sin idea. Lo que
   crece es cómo se muestra después. En la revelación, el tiempo sale del renglón tenue del pie y pasa a
   un **display** propio, abajo del grito: un recorte de papel con borde grueso, la parte entera grande y
   las milésimas más chicas, que también aparece cuando el tema se escapa. En el resultado, el número
   grande cuenta hasta el total con el mismo partido (cifras de ancho fijo, para que no bailen).
3. **Los diez mejores son de este aparato** (`src/lib/tema/records.ts`): `localStorage`, una tabla por
   pozo (todos los discos o el disco elegido), como la mejor corrida del sin fin. Sin backend, no hay
   tabla del mundo: es la del fichín del bar.
4. **Manda el puntaje y el reloj desempata**, al milisegundo. Es la regla del duelo (`D-97` §3): una tabla
   solo de tiempos la ganaría el que pasa los seis escalones sin escuchar. Empate exacto: arriba la más
   vieja. Una vuelta sin aciertos no entra. El reto no anota (sus temas se pueden repasar antes de jugar).
5. **Las tres letras, como en el fichín:** A–Z con la Ñ, y los números. Cada casilla tiene su flecha
   arriba y abajo, que gira la letra como una rueda, y un campo para escribirla directo (en el teléfono
   abre el teclado; escribir pasa a la casilla siguiente). La vuelta entra a la tabla apenas termina, con
   las últimas letras usadas en el aparato (o `AAA`), y cada cambio se guarda al toque: irse sin tocar
   «Anotá» no pierde la marca. La fila propia lleva borde y la palabra `VOS`: no se marca solo con color.
6. **La pantalla de iniciales, en cuadraditos.** Segundo pedido, textual: *"que la sensacion de dejar las
   letras sea mas vintage mas fichin"*. Las letras y la tabla entera se prenden en la letra de 3 × 5 de
   los carteles del bondi (`LETRA` en `src/lib/bondi/figuras.ts`, con la Ñ y la coma sumadas en
   `src/scripts/letra-pixel.ts`), en SVG y con el texto al lado para el lector de pantalla. Cada casilla
   es una pantallita de papel con un cursor que titila abajo de la letra elegida; las flechas giran la
   letra como una rueda, en dos saltos, con el clic de una tecla; «Anotá» estampa el sello y deja
   «ANOTADO» con las letras prendidas. Con movimiento reducido el cursor queda fijo y la rueda no gira
   (`--duracion-titila`, `--duracion-rueda` en `tokens.css`; las dos animaciones en `movimiento.test.ts`).
   El cursor que titila es movimiento que no es la mosca: se acepta porque dice dónde vas a escribir.
7. **El reel que lo anuncia: `DIF-36`** (`npm run reels -- diez DIF-36`, `scripts/reels/diez.mjs`). Pedido del
   usuario, textual: *"arma un reel anunciando el top"*. 17 s: el reloj corre y frena en 9,412 s, se sella el puesto,
   tres ruedas giran hasta `LOB`, «Anotá» y la tabla se prende renglón por renglón; cierra el cartel de Adiviná el
   tema. Se arma de cero: reloj con `partirDuracion`, letra de `LETRA`, textos de `RECORDS`. Las otras nueve
   iniciales son de ejemplo y el cartel dice que la tabla queda en el teléfono: no promete un ranking de todos. De
   fondo, «Ji ji ji» en 8 bits desde el segundo 24. Falta la entrada en `Docs/DIFUSION/calendario.json`, que es de
   `difusion` y está a medio hacer en otra rama.

### Verificado

- `src/lib/tema/records.test.ts` (orden, desempate, tope de diez, pozos, letras, tabla rota, sin
  `localStorage`) y `reloj.test.ts` al milisegundo. `npm test` (2830), `npm run check` y `npm run build`.
- En el navegador del panel, sitio compilado: una vuelta entera con *Cordero atado* a 1024 × 768 (el display
  de la revelación, el total, la entrada en el puesto 1, flechas, teclado, la Ñ, «Anotá») y otra a 375 × 812
  con nueve filas cargadas (entra cuarta, desempata por reloj contra otra de 240, la undécima se cae).
  Al mirarlo apareció un defecto y se arregló: la columna de las letras era angosta para la Archivo Black y
  las letras se pisaban con el tiempo.

### Lo que queda

La pantalla de iniciales en cuadraditos se probó a 375 × 812 (flechas, teclado, cursor, «Anotá»). Los
textos de `RECORDS` y `REVELACION.rotuloReloj` no tienen el visto de `contenido`. No se probó en un
teléfono de verdad (el teclado en pantalla sobre las casillas). La hoja de componentes del lienzo no tiene
todavía el display del reloj ni la tabla.

---

## D-104 — La tabla de todos de «Adiviná el tema»: un Worker de Cloudflare con D1

- **Fecha:** 2026-12-21
- **Estado:** aceptada
- **Contexto:** `D-103` dejó los diez mejores en cada aparato. El usuario, textual: *"Me explique mal,
  quiero que el top sea global, osea entre las personas, me gusta un top personal tambien pero tiene que
  ser entre todos"*. Eso choca con `D-02` y con `D-15`, que dejaron el ranking global fuera de alcance y
  el sitio sin backend; `D-15` decía que, si algún día se quería ranking, ahí se discutía. Se le
  presentaron tres caminos: Cloudflare (Worker + D1), Supabase (ya pago, pero el plan gratis pausa
  proyectos quietos) y funciones de Vercel. Eligió Cloudflare.
- **Decisión:**
  1. **El sitio sigue estático en Vercel.** La tabla de todos es un Worker aparte, `fichin-tabla`, con
     una base D1, en el plan gratis de la cuenta de Cloudflare conectada (`ondadatasoluciones`). El plan
     gratis no se pausa por poco tráfico: el costo cero de `D-15` se mantiene. Atiende en
     `https://fichin-tabla.ondadatasoluciones.workers.dev`.
  2. **Todo es opcional.** Sin red, o con el Worker caído, el juego dice que la tabla de todos no
     contesta y la vuelta queda en la del aparato (`records.ts`), que sigue igual.
  3. **Sin cuentas** (los molinetes, `D-14`). Se guardan tres letras, puntos, tiempo, aciertos y el
     pozo. Ni IP ni navegador; `global.test.ts` lo vigila.
  4. **Cómo se defiende sin cuentas** (`src/lib/tema/global.ts`): la vuelta se abre en el servidor
     con sus temas y la hora; el reloj del servidor es el techo del tiempo que se anota; los puntos los
     recalcula el servidor con la escalera; hay un piso de 0,6 s por tema; cada vuelta se cierra una vez;
     solo escribe el sitio (`Origin`). Un programa decidido igual puede jugar contra el servidor: para
     un sitio de fans es proporcionado, y la basura se borra a mano (`servicios/tabla-global/README.md`).
  5. **Las dos tablas, en el resultado:** primero la de todos, después la del aparato. El editor de
     letras aparece si la vuelta entra en cualquiera de las dos y cambia las dos filas. Una tabla por
     pozo, como la del aparato. El reto y el sin fin no anotan en ninguna.
- **Alternativas descartadas:** Supabase, por la pausa del plan gratis (el motivo de `D-15`).
  Funciones de Vercel, porque le sacan al sitio lo de ser puramente estático. Firmar las vueltas con
  una clave en el cliente, porque la clave estaría a la vista en el JavaScript del sitio: no agrega nada.
- **Consecuencias:**
  - `D-02` y `D-15` quedan enmendadas para este caso; `CLAUDE.md` y `.claude/rules/codigo-juegos.md`
    dicen la excepción.
  - Cuando entra o sale un tema con audio hay que regenerar `servicios/tabla-global/src/pozo.json`
    y volver a desplegar el Worker; `global.test.ts` falla si quedó viejo.
  - El dominio de workers.dev nombra la cuenta de Cloudflare: se ve en los pedidos del navegador. Si
    molesta, se le pone un dominio propio al Worker.
  - El reel `DIF-36` se rehízo para anunciar la tabla de todos.
- **Verificado:** el Worker entero contra una SQLite en memoria (`global.test.ts`, 15 tests); el Worker
  desplegado, con vueltas de *Cordero atado* jugadas desde el navegador a 375 × 812: abre la vuelta,
  la cierra, da el puesto entre todos, cambia las letras, y sin red avisa y sigue. Las marcas de
  prueba se borraron de la base.
- **Dueños:** la decisión es del usuario; el código, del hilo principal.

### Enmienda del 2026-12-31: la tabla está en la cuenta propia

El Worker y la base pasaron de la cuenta `ondadatasoluciones` a la del usuario, que es donde va el Fichín. Atiende en
`https://fichin-tabla.santiagocanedo123.workers.dev`. La base vieja estaba vacía: no hubo marcas que pasar. También puede
escribir el sitio de prueba de Cloudflare (`D-132`). Cuando el dominio esté en Cloudflare, el Worker puede atender en una ruta
del sitio y la dirección `workers.dev` deja de verse en los pedidos del navegador.

---

## D-105 — «¿Qué tipo de ricotero sos?»: cada respuesta contesta la pregunta, y el convite se acepta o se pasa

- **Fecha:** 2026-12-21
- **Estado:** aceptada — **la pidió el usuario**: *"algunas no se entienden o como que no tienen que ver
  con lo que se pregunta. Por ejemplo la de la merca, no se entiende si estás aceptando o no, que la droga
  se pueda aceptar todo bien o dejar pasar todo bien también, que no tenga nunca nada malo. Que sea lógico
  y fácil de entender."*
- **Enmienda:** `D-62` puntos 2 y 3. **Consume:** `US-06`, `BR-36`, `BR-38`, `CNT-31`.
- **Qué cambia.**
  1. **El convite se contesta de frente.** En los tres ítems donde algo pasa de mano en mano y te llega
     —el fernet (`EJ-029`), el porro (`EJ-048`), la merca (`EJ-049`)— las opciones dicen si aceptás o
     pasás: «Tomo y lo paso» / «Lo paso sin tomar», «Pego una y lo paso» / «Lo paso sin probar», «Acepto
     y sigo la fiesta» / «No, gracias, estoy bien». Aceptar es luz (sumarse a la ronda), pasar es
     oscuridad (quedarse con lo propio), que es lo que `D-62` punto 2 ya decía con otras palabras. Las
     dos se dicen con el mismo orgullo: ninguna es la mala, y el resultado nunca juzga.
  2. **La sustancia la nombra la escena, no la opción.** La guarda de `banco.test.ts` sigue igual: ninguna
     opción dice merca, birra ni porro. Lo que se retira de `D-62` es la idea de que la merca solo podía
     ser paisaje y de que el que no toma no podía caer en un polo por eso.
  3. **Cada respuesta contesta lo que se pregunta.** Vuelta 8 del banco: 28 de los 30 ítems activos
     cambian el enunciado, una opción o las dos. Lo que se arregló: opciones que no respondían la escena
     («Le encuentro un detalle», «Me pongo medias gruesas», «Me doy una ducha»), opciones que no se
     entendían («Le doy el dato justo», «Lo parto en tramos», «Le busco el ritmo»), y `EJ-050`, que
     estaba en el momento «adentro» y hablaba de mañana. Lo de antes queda en la `notaInterna` de cada ítem.
- **Lo que no cambia:** los vetos de `BR-36` y `BR-38`, el largo de las opciones (cinco palabras, 28
  caracteres), los ids, los polos y el sorteo. `CNT-30` y `CNT-31` (carpeta de `contenido`) citan los
  textos viejos como historia; manda `src/data/dos-ejes.json`.
- **Verificación:** `node --test src/lib/dos-ejes/*.test.ts` (79 en verde).

---

## D-106 · Dieciocho niveles en Skayboy y Poligirl, en dos lados

- **Fecha:** 2026-12-19
- **Pedido del usuario, textual:** *"Hace mas niveles y puli skay boy y poli girl"*.
- **Los seis nuevos** (`NIV-13` a `NIV-18`, escalón 3), todos de a dos: «Vos por abajo, yo por arriba»,
  «Un paso vos, un paso yo», «Tirámela desde arriba», «Abajo no hay nada», «El que llega primero,
  espera» y «Cerrá la puerta cuando salgas». Cada uno tiene su traza grabada (`CTR-18`) y cumple la
  tolerancia de cuatro cuadros (`BR-29`); entre los dos se abren paso la misma cantidad de veces
  (`BR-23.1`). No se tocó ninguno de los doce de antes.
- **Las trazas largas se graban con guion.** La búsqueda ciega de `resolver-niveles.mjs` agota su
  presupuesto en `NIV-16`, `NIV-17` y `NIV-18`. `scripts/guiar-nivel.mjs` la lleva por tramos y
  graba el mismo renglón; el test las vuelve a jugar enteras, igual que a las otras.
- **El menú muestra nueve niveles por vez, «Lado A» y «Lado B».** Los dieciocho juntos no entraban
  en un teléfono parado sin desplazar. Abre del lado del nivel que toca. En la computadora, con el
  tubo a x4, vuelve el nombre de cada nivel al lado del plano.
- **La compuerta abierta se dibuja solo arriba.** Se dibujaba en cada celda del tramo y quedaba una
  reja flotando en medio del paso, que parecía cerrada; `sala.txt` ya decía que iba una sola.
- **Los créditos del final** duran 10 s: medio segundo por renglón, como antes, con seis más.
- **Descartado:** la lista de dieciocho que se desplaza (en la primera pantalla no se ve que hay
  más), y agrandar el tubo del teléfono parado a una escala que no es entera (rompe el pixel,
  `ADR-08.3`).

---

## D-107 — En la computadora el juego se juega en grande

- **Fecha:** 2026-12-21
- **Estado:** aceptada — **la pidió el usuario**: *"que en desktop aproveche todo el espacio posible, que se
  lean las cosas en grande y que sea cómodo de leer y jugar. Pasó que lo jugaron en algunos streams y los
  juegos y letras quedaban medio chicos en desktop"*.
- **Enmienda:** `D-54` (carátula y tablero de 38 rem), que había descartado agrandar el teléfono. La evidencia
  nueva es el stream: ahí la ventana se ve achicada, y una letra de 11 px no se lee.
- **Qué cambia**, desde 64 rem de ancho y solo en las pantallas de juego:
  1. **La letra crece con la ventana.** El cuerpo base va de 16 a 36 px según ancho y alto. A 1920 × 950 es de
     23: la pregunta pasa a 44 px y las opciones a 32.
  2. **La hoja ocupa lo que hay.** De 608 a 1426 px a 1920 de ancho; la carátula baja a 15 rem.
  3. **Dos columnas donde hay dos cosas**: de un lado lo que se mira, del otro lo que se contesta. La
     respuesta aparece al lado, sin bajar a buscarla.
  4. **La lista del buscador abre para abajo.** En el teléfono sigue abriendo para arriba, por el teclado.
  5. **Skayboy sigue en múltiplos enteros** (`UX-28`), con cuatro escalones más, de ×5 a ×8, y el menú y las
     teclas crecen con él.
- **Lo que no cambia:** el teléfono (medido a 375 × 812: los mismos cuerpos de letra), la portada, la
  Redondopedia y la pieza que se incrusta en X.
- **Dónde vive:** `src/styles/escritorio.css`, que cada juego importa al final; las dos medidas, en
  `tokens.css`; Skayboy, en `skayboy.css`.
- **Lo que queda más largo que la ventana:** Ponelos en fila con todos los temas, las listas de Armá tu
  recital y el resultado de «¿Qué tipo de ricotero sos?». Son listas: se bajan.
- **Pendiente:** llevarlo al lienzo y a `UX-10`, `UX-28` y `UX-35`
  (`Docs/SUGERENCIAS/HILO-para-experiencia-escritorio-en-grande.md`).
- **Número:** la `D-106` está tomada en la rama `worktree-skayboy-niveles`.

---

## D-108 — «Adiviná el tema» se acuerda de lo que sonó: no repetir de una partida a la otra

- **Fecha:** 2026-12-22
- **Estado:** activa. Pedido del usuario, textual: *"mucha gente lo esta jugando muy seguido, es importante
  que el modo infinito y el normal no sean repetitivos, osea que no salgan siempre las mismas canciones en
  el mismo orden"*. La escribe el hilo principal en la rama `temas-sin-repetir`, sobre `main` en `250c057`.
  La tarea es `T-553`. **Enmienda `D-98`** en el orden de «Jugá sin fin».
- **Números:** `D-102` … `D-107` y hasta `T-552` estaban tomados en ramas remotas sin integrar.

**El problema, medido.** El sorteo ya barajaba, pero sin memoria, y «sin fin» ponía los 8 fáciles
adelante: con cinco fichas, de los primeros cinco temas de una corrida se repetían en promedio 3,1 de la
anterior.

**Lo que se decide.**
1. El aparato guarda en `localStorage` (`arcade.tema.oidos`) los temas que sonaron, del más viejo al más
   nuevo. No sale del teléfono. Sin dónde guardar, dura lo que dure la página.
2. En el sorteo, **por nivel**, la mitad que sonó más recién queda al final. La mitad y no todo lo
   escuchado, para que con pocos temas no se termine saliendo siempre en el mismo orden.
3. «Jugá sin fin» abre con **2 fáciles** y no con todos. Los otros salen mezclados en el tramo del medio.
4. El reto (`D-97`) no cambia: los dos juegan los temas que viajan en el link. Lo que suena en un reto
   también queda anotado.

**Lo que cambia de `D-98` y de `BR-01`.** En «sin fin», un fácil puede salir entre medios. La cola sigue
siendo el pozo entero sin repetir, y los difíciles siguen al final. La alternativa era dejar los otros
fáciles afuera de la corrida, que respetaba el orden a costa de que un disco solo dejara temas sin sonar.

**Lo que no cambia.** La vuelta de cuatro sigue siendo un fácil y tres entre medios y difíciles, en la
misma proporción. Ningún tema sale del pozo. No se tocó ningún texto.

---

## D-109 — "Adiviná el tema" sube un escalón: por fuera de la banda

- **Fecha:** 2026-12-18
- **Estado:** aceptada. **El nivel está armado y se ve, pero no se juega: falta el audio.**
- **Pedido del usuario, textual:** *"Hay que meter temas del indio solari y los fundamentalistas,
  skay y los ineditos al adivina el tema como una subida de dificultad"*. Cuando se le explicó que el
  audio tenía que salir de sus discos, dijo: *"Armá lo demás"*.
- **Contexto:** `PRD-redondopedia.md` §3 prohibía usar en los juegos material de los Fundamentalistas,
  de Skay o de Los Decoradores. El modo de falla era concreto: un tema del Indio solista en la vuelta
  de siempre, el que se sabe los 105 contesta "eso no es de los Redondos" y el juego se lo marca
  error. La misma regla dejó una sola forma de abrirla: *una categoría separada y rotulada*, con una
  `BR-` explícita. Por ahí entra esto.
- **Decisión:**
  1. **Un pozo más en la portada, "Por fuera de la banda"**, abajo de "Todos los discos". Se ve
     siempre y no tiene candado: el molinete es para entrar, no para la dificultad (`D-14`). Un
     renglón chico dice quiénes están adentro: el Indio con los Fundamentalistas, Skay y los inéditos.
  2. **No se mezcla.** Con ese pozo se sortean solo temas de afuera; con cualquier otro, solo los 105.
     Ningún tema de afuera aparece en la vuelta de siempre ni en su buscador.
  3. **En la subida, el buscador ofrece todo**, los 105 y los de afuera. Así el que cree que suena a
     *Oktubre* lo puede arriesgar, y si era del Indio solista el juego le dice que no con la verdad.
     Si el desplegable ofreciera solo los de afuera, sería la respuesta.
  4. **Al revelar, el tema dice de quién es**, entero y en registro 3: "Indio Solari y los
     Fundamentalistas del Aire Acondicionado", "Skay y los Fakires", o la banda madre si es un
     inédito. Un inédito además cuenta qué se sabe; si no tiene fuente, va con el sello `◆ LEYENDA`.
  5. **Todo el nivel es Difícil.** No hay Fácil que abra la vuelta: es la subida.
  6. **Entra la obra de estudio entera de los dos**: los cinco discos de los Fundamentalistas (66
     temas) y los ocho de Skay (86). Se decidió incluir toda la obra de Skay, no solo la etapa con los
     Seguidores de la Diosa Kali (2007–2010): para la gente es todo "lo de Skay". Cada disco firma con
     el nombre de su etapa (`RES-423`).
  7. **Los inéditos son los que no están en ningún disco de estudio y no pisan los 105 de `RES-20`.**
     Entran ocho: siete como hecho (`RES-427` a `RES-430`) y *Un tal Brigitte Bardot* como leyenda
     (`RES-433`). Quedan afuera *Mariposa Pontiac* (está en *Último bondi*), *El blues del noticiero*
     (está en el vivo *En directo*) y los falsos inéditos de `RES-432`.
- **Cómo se hace cumplir:** `src/lib/tema/por-fuera.ts` corre en build y lo tira si pasa cualquiera
  de estas cosas: un título de afuera da el mismo slug que uno de los 105; dos temas de afuera
  comparten slug; un inédito está rotulado como hecho sin citar su ficha; o un mp3 no es de la lista.
  La lista está en `src/data/por-fuera.json`, valida contra `_schema/por-fuera.schema.json` y sale de
  `INV-420`. El audio tiene su manifiesto aparte, `src/data/adivinar-tema-por-fuera.json`, para que
  las seis pantallas que leen el de los 105 nunca vean un tema que no es de la banda. Los mp3 van en
  las mismas carpetas (`public/audio/fragmentos`, `public/audio/temas`), con el slug del título.
- **Números:** nació como `D-98` y `BR-41`; al integrar (2026-12-22) pasó a `D-109` y `BR-46`, porque `D-98` es
  de «Jugá sin fin» y `BR-41` de Alien Duce invaders. `D-109` y no `D-97`, que lo usa la rama `worktree-reto-tema` (el reto de este mismo
  juego, sin integrar). `BR-46` (la pega `producto`), `RES-420` a `RES-433` (`INV-420`).
- **Consecuencias:**
  - `PRD-redondopedia.md` §3 queda reabierta, en la dirección que ella misma previó. Lo que tiene que
    escribir `producto` está en `Docs/SUGERENCIAS/HILO-para-producto-br-46-por-fuera-de-la-banda.md`.
  - **La respuesta correcta sigue siendo lo único estricto.** Los títulos salen de Wikipedia, y
    `INV-420` avisa que los signos y las mayúsculas no son parejos. **Antes de que un tema tenga
    audio**, `revisor` lo coteja contra su carátula (duda 2 de `INV-420`). Que el buscador perdone una
    mayúscula no tapa un título mal escrito.
  - **El reto de `D-97` y el nivel nuevo tocan la misma isla** (`partida-tema.ts`). La que llegue
    segunda a `main` resuelve el choque. El reto con un tema de afuera no está pensado.
- **Lo que falta, y es del usuario:** el audio. Hay que copiar los mp3 (fragmentos de 15 s y, si se
  quiere, el tema entero) con el slug del título en `public/audio/fragmentos/` y
  `public/audio/temas/`, y después correr `npm run ingerir-fragmentos` y
  `npm run medir-fragmentos -- --por-fuera`. `generar-fragmentos` (el que recorta con ffmpeg desde
  los discos) todavía no conoce esta lista.

### Enmienda del 2026-12-24: todavía no sale

Pedido del usuario, textual: *"que no salga nada de por fuera de la banda y eso, todavia no lo sumamos"*. `SALE_POR_FUERA`,
en `src/lib/tema/por-fuera.ts`, queda en `false`: «Adiviná el tema» no muestra el nivel (antes se veía apagado) ni manda su
lista al teléfono, y «Más o menos» no pregunta por los discos solistas, que salían del mismo archivo (24 datos de `D-116`: el
pozo queda en 560 y «La gente», en 29). Los datos y sus tests se quedan. Prenderlo es decisión del usuario.

---

## D-110 — «Más o menos»: una contra la otra, y la pregunta nombra las dos

- **Fecha:** 2026-12-21, numerada al integrar el 2026-12-22 (el 107 y el 109 ya eran de otros).
- **Estado:** activa. Pedido del usuario: no se entendía contra qué se compara y la pregunta pesaba de más.
- **Qué se decide:** en un duelo la pregunta nombra las dos cosas (`DUELO`, en `src/lib/mas-o-menos/copy.ts`), cada ficha
  dice qué es, en el medio va «contra» y cada tecla dice contra qué. Los duelos salen 3 de cada 4 veces; antes, la mitad.
  Se reescribieron las preguntas que no decían de quién hablaban. Ningún número cambió.
- **Con `D-93`:** la bajada es la de la poda (una frase) y las fuentes se nombran sin códigos internos.
- **Pendiente:** `CTR-20` (`arquitectura`) y el PRD (`producto`) todavía dicen "la mitad de las veces".

---

## D-111 — Ningún juego de banco repite de una partida a la otra

- **Fecha:** 2026-12-23
- **Estado:** activa. Pedido del usuario, textual: *"Que los juegos que no son tipo arcade, no sean
  repetitivos, que se puedan jugar una y otra vez sin que se sientan repetitivos"*. La escribe el hilo
  principal en la rama `sin-repetir`. La tarea es `T-554`. **Extiende `D-108`** a los demás juegos.
- **Quedan afuera** los arcade: Alien Duce invaders, Skayboy y Poligirl, Toxi Taxi y Último bondi.
- **Números reservados:** `D-103` y `D-104` son del PR #130. `D-112` quiz, `D-113` Completá la letra,
  `D-114` Sacalo por la letra, `D-115` Adiviná la tapa, `D-116` Más o menos, `D-117` ¿Qué tipo de
  ricotero sos?, `D-118` Ponelos en fila y Armá tu recital. Las tareas, de `T-555` a `T-561`, en ese orden.

**El problema, medido sobre `main` en `3db16f5`.** El quiz sirve el banco entero de fácil a difícil, así
que toda partida abre con las mismas 12 fáciles. «Completá la letra» juega 69 versos de 1.315. «Adiviná la
tapa» usa 6 de 10 discos por ronda. «¿Qué tipo de ricotero sos?» tiene 3 ítems por casillero. Y salvo
«Adiviná el tema», ninguno se acuerda de lo que ya salió al recargar la página.

**Lo que se decide.** Cada juego guarda en el teléfono (`arcade.<juego>.vistos`) lo que ya mostró, y en el
sorteo de cada nivel sale primero lo que nunca salió, después lo que salió hace mucho y al final la mitad
más nueva (`turnos()`). El que saca de a uno agota el banco antes de repetir (`enEspera()`). Hasta la
segunda vuelta de crítica eran dos escalones y volvía lo visto con banco sin estrenar: el quiz repetía
desde la cuarta partida. El cambio alcanza a «Adiviná el tema» (`D-108`). El código es uno solo, `src/lib/memoria.ts`, y
`armarRonda()` y `escalonar()` lo reciben en `despues`. Además cada juego agranda su banco o sus maneras
de preguntar; eso se decide en la decisión de cada uno.

**Lo que no cambia.** Ningún ítem sale del banco por haberse visto, la dificultad no baja adentro de la
partida (`BR-01`), y nada sale del teléfono.

---

## D-112 — El quiz juega una tirada de 40, sorteada de un banco de 152

- **Fecha:** 2026-12-23
- **Estado:** activa. Aplica `D-111` al quiz. **Reemplaza el apartado 2 de `BR-19`** (la partida como banco
  entero y el escalón que dura lo que su pozo). Las vidas y los tres desenlaces no cambian.

**El problema.** La partida era el banco entero: 44 preguntas, siempre las mismas. De las 10 primeras se
repetían 8,3 de una partida a la siguiente.

**Lo que se decide.**

1. **La partida es una tirada de 40:** 12 fáciles, 16 medias y 12 difíciles (`src/lib/quiz/tirada.ts`). Cada
   escalón trae las mismas de cada categoría: 3, 4 y 3. Son múltiplos de cuatro por eso, y 40 porque es el
   largo que tenía `BR-19`. La victoria es llegar al final de la tirada con vidas en pie.
2. **La memoria de `D-111`, con la clave `quiz`.** Se anota la pregunta cuando se muestra.
3. **El banco pasa de 44 a 152:** 38 por categoría; 52 fáciles, 52 medias y 48 difíciles (`QZ-067` a `QZ-174`).
4. **El libro del Indio entra como testimonio, casi todo en el escalón difícil**, a pedido del usuario: *"no
   todo el mundo leyo el libro pero sirven mucho"*. Los hechos van con palabras propias y con la página del PDF.
5. **El piso de `US-01` en `pisos.test.ts` sube a 150:** 35 por categoría, 50 fáciles, 50 medias y 45 difíciles.
6. **La victoria deja de decir «Llegaste con las tres vidas prendidas»**, que mentía si habías perdido alguna
   (ya lo marcaba `REV-24`). Dice «Llegaste al final y seguís en pie.»

**Medido** (simulación; repetidas de la partida anterior, según cuántas se llegaron a ver):

| Se vieron | Antes | Tirada sin memoria | Ahora |
|---|---|---|---|
| 10 | 8,3 | 1,8 | 0 |
| 20 | 15,8 | 3,9 | 0,01 |
| la partida completa | todas | 10,6 | 0 |

**La firmeza, revisada contra las fichas.** `QZ-135` pasó a leyenda (`RES-334` lo es). `QZ-118`, `QZ-119`,
`QZ-150`, `QZ-153` y `QZ-155` pasaron a testimonio, porque los sostiene el libro. `QZ-109` cambió de pregunta: su
ficha decía "según fuente". En `QZ-080`, `QZ-082`, `QZ-108`, `QZ-112`, `QZ-113`, `QZ-154` y `QZ-160` se sacó o se
atribuyó un detalle de la explicación. `src/lib/quiz/firmeza.test.ts` compara cada ítem con el rótulo de su ficha;
no ve las fichas mixtas ni los detalles de la explicación, que los lee una persona.

**Descartado.** Cambiar la mezcla de `armarRonda()`: la comparten letra y tapa. Achicar la partida a 20: con
tres vidas la mayoría termina mucho antes, y el que sabe se quedaba sin escalón difícil.

**Consecuencia.** Un desafío compartido con el quiz de 44 se muestra pero no se compara con uno de 40: es la
regla que ya tenía `ADR-02` para escalas distintas.

**Queda para otros roles.** `producto`: `BR-19` apartado 2 y el piso de `US-01` en `PRD-alcance-v1.md` todavía
dicen banco entero y 40. `contenido`: el visto de las 108 nuevas y sumarlas a `CNT-41`, y poner al día
el título de la victoria en `CNT-10`. `revisor`: las dudas
de abajo.

**Dudas que quedaron.**

- `QZ-117` (el medallón de *Momo Sampler*) va como leyenda: `RES-06` lo da por reportado y `RES-334` es la wiki.
- `QZ-089` usa «Vivir solo cuesta vida», como el cancionero. La wiki lo escribe «cuesta la vida»; esa forma no
  es una opción, así que nadie pierde una vida por eso.
- Cultura general sin ficha: Finisterre, el baión, el rey Momo, Mister Ed, Barbazul, *Canción animal*, el Dakota.

---

## D-113 — «Completá la letra» con banco grande y memoria

- **Fecha:** 2026-12-23
- **Estado:** activa. Extiende `D-111`. La tarea es `T-556`.

**Lo que se decide.** El banco pasa de 69 a 308 versos listos, elegidos leyendo cada verso, con sus tres
distractores a mano. El juego se acuerda de lo que ya salió (`arcade.letra.vistos`).

| | Antes | Ahora |
|---|---|---|
| Listos | 69 | 308 |
| Fácil / media / difícil | 31 / 15 / 23 | 103 / 95 / 110 |
| Temas | 38 | 69 |

**La memoria usa una clave propia**, `slug|antes|respuesta|despues` (`src/lib/letra/visto.ts`), y
`recientes()` en vez de `despuesDe()`. Los ids `CL-xxx` son posicionales: al agregar versos se corren, y
la memoria quedaría apuntando a otro.

**Repetición, simulada** (200 tandas de 10 rondas de 8, `src/lib/letra/repeticion.test.ts`):

| | Versos repetidos de una ronda a la siguiente | Repetidos en diez rondas (de 80) |
|---|---|---|
| Antes (69, sin memoria) | 1,32 | 35,8 |
| 308 sin memoria | 0,28 | 11,8 |
| 308 con memoria | 0 | 0 |

**Se tocó un test del quiz**, carpeta que no era de esta rama: en `src/lib/quiz/ronda-grupo.test.ts` el
«rojo» de un verso por tema pedía más de 300 rondas con tema repetido sobre 1000 sin agrupar; con el banco en 310
versos dan 289, así que el umbral quedó en 150. Va en un commit aparte (`67db1fb`).

**Anotaciones de la tablatura.** Se colaban como verso («4to VERSO: (igual)», «Sólo de viola»). El
filtro nuevo es `src/lib/cancionero/notas.ts`, común a los dos juegos, con su test (`notas.test.ts`).
De lo publicado en este banco salieron 14 líneas y se limpiaron 11. Dos versos elegidos se quedaron sin
vecino al sacarlas y se quitaron.

**La respuesta no está en el título.** El título se lee arriba del verso, así que el generador descarta
todo hueco con una palabra suya. Siete ítems cambiaron de hueco.

**Ortografía y palabras cortadas.** Los errores de tipeo, las tildes que faltan, los espacios sueltos y las
sílabas partidas por los acordes se corrigen al armar los bancos (`src/lib/cancionero/tipeo.ts`); lo dudoso
quedó como estaba. `cancionero.json` no se tocó. `tipeo.test.ts` falla si a un juego llega un verso sin corregir.

**Queda dicho.**
- Muchos distractores no están en el cancionero y van declarados en `fuera`
  (`src/data/letra-distractores.json`).
- Con el banco más grande, el generador avisa (no frena) que varios temas pasan las 8 líneas distintas de
  letra publicadas (precaución de `CTR-04.4`). Según `D-14` no bloquea.
- Tres versos elegidos antes siguen en `baja`.

---

## D-114 — «Sacalo por la letra» con varios tramos por tema y memoria

- **Fecha:** 2026-12-23
- **Estado:** activa. Extiende `D-111`. La tarea es `T-557`.

**Lo que se decide.** Cada tema tiene hasta tres tramos de letra y en cada partida sale uno. El primero es
el de siempre; los otros no arrancan la canción, no son estribillo ni interjección, y pasan el mismo
filtro contra regalar el título. No se aflojó ninguna compuerta. El juego no repite tema de una ronda a la
otra y, cuando un tema vuelve, sale un tramo que no se vio (o el más viejo).

**Tramos sobre los 89 temas:** 28 tienen tres, 25 tienen dos y 36 tienen uno (170 tramos).
`por-la-letra.json` pesa 110 KB.

**Anotaciones y arranques** (filtro `CNT-11` v12). Se leyeron los tramos de a uno. De lo publicado
salieron 28 líneas de tablatura y se limpiaron 14 (`src/lib/cancionero/notas.ts`, con `notas.test.ts`).
En una segunda lectura, pedida por el usuario, cayeron de «Todo preso es político» el crédito del
transcriptor («Trancripcion de rodrigo martin tomas») y una marca suelta («medio»), y se corrigió «S, de
alguien» por «Sé de alguien» en *Maldición*.
Los versos que son la segunda mitad de una frase ya no abren un tramo (`src/lib/por-la-letra/arranques.ts`,
lista a mano). El piso de `pisos.test.ts` quedó en 53 temas con dos tramos o más y 165 tramos.

**El primer verso no canta el título.** No puede traer ninguna palabra con peso del título
(`cantaElTitulo`, sin tildes y con plurales). Cuando ningún arranque sirve, el tramo se ordena para
empezar por otro bloque. Queda una salvedad: `pierre-el-vitricida` abre con «es un viticida...», que
casi es el título y es el único verso del tema sin «Pierre». También salió un verso comido por la
fuente («as, lo tuyo no es el Rock»), de los dos juegos.

**Cambia la forma del archivo** (`contratoVersion` 3): `tramos: [{desde, versos}]` en lugar de `desde` y
`versos`. Se actualizaron el schema, `banco.test.ts` y `scripts/reels/jugador.mjs` (usa el primer tramo).

**Repetición, simulada** (20 rondas de 5, `src/lib/por-la-letra/repeticion.test.ts`):

| | Temas repetidos de la ronda anterior | Temas con letra ya vista, en 100 apariciones |
|---|---|---|
| Antes | 0,28 | 39,2 |
| Ahora | 0 | 4,6 |

**Queda dicho.** `CTR-09`, el documento de `arquitectura` en `Docs/ARQ/`, todavía describe la versión 2 del
archivo: es de su dueño y no se tocó. Con más tramos hay más letra publicada por tema (`CTR-04.4`,
precaución que según `D-14` no bloquea).

---

## D-115 — «Adiviná la tapa»: las mismas diez tapas, miradas de otra manera

- **Fecha:** 2026-12-23
- **Estado:** activa. La pide `D-111`; la tarea es `T-558`. Extiende `D-102`. Pedido del usuario en la
  misma sesión, textual: *"diferentes efectos y con diferentes parametros, es decir tipo el remeloino pero
  para el otro lado o efectos diferentes de ese tipo defornmando mucho"*.

**El problema.** Hay diez tapas y no va a haber más; la ronda usa seis, y cada tapa tenía un encuadre fijo,
una sola torsión y las mismas tres opciones. La segunda partida ya era la misma.

**Lo que se decide.**

1. **Detalle:** cinco recortes por tapa (50 en total), de zonas distintas y sin título ni letras que lo
   regalen, cada uno con su descripción. El recorte de siempre queda como el primero.
2. **La deformadora** (el modo del remolino): seis efectos con parámetros sorteados en cada partida:
   remolino en los dos sentidos y con el centro corrido, ondas, vidrio de baldosas, bulto (infla o chupa),
   tiras corridas y caleidoscopio. «Momo Sampler» no usa el caleidoscopio: queda irreconocible. El título
   se pixela antes de deformar.
3. **Colores:** varían las tintas (una más o una menos), el orden (de mayor a menor, al revés, por luz o
   revuelto) y la barra puede ir acostada.
4. **Opciones:** los tres distractores se sortean entre `parecidos` (cinco discos por tapa); en las
   difíciles salen los tres más parecidos.
5. **«Barajalas»**, un quinto modo donde cada tapa llega de otra manera. Va primero en la lista.
6. **Memoria** (`arcade.tapa.vistos`): primero las tapas que no salieron, después el recorte, el efecto,
   la manera y el orden de barra menos vistos.

**El pie, mientras se juega,** es igual para las diez («Tapa en baja resolución. El crédito, cuando
respondas.»): el autor solo ya delataba el disco. El crédito se escribe en el mismo pie al revelar
(`D-21`, condición 1; `src/lib/tapa/pie.test.ts`).

**El contrato.** `CTR-05` pasa a la versión 3: `parecidos` reemplaza a `opciones` y
`imagen.encuadres[]` reemplaza al encuadre único.

**Medido** (2000 partidas simuladas, `src/lib/tapa/sorteo.test.ts`): de las seis combinaciones
tapa y recorte de una partida, antes se repetían 3,66 en promedio en la siguiente; ahora 0. Las cuatro tapas
que no salieron entran siempre en la partida que sigue. Las 40 imágenes nuevas pesan 1,0 MB.

**Queda para después:** `Docs/ARQ/ARQ-schema-adivinar-tapa.md` sigue describiendo la v2; los textos de los
modos nuevos no pasaron por `contenido` ni `experiencia`; `scripts/redes/historias-juga.mjs` se adaptó a la
forma nueva; las tres imágenes salen (probadas en el scratchpad, el video no porque no hay `ffmpeg`), pero el
guion se frena antes: `CL-267` de `letra.json` está en `borrador` (ya era así en la rama de base).

---

## D-116 — «Más o menos»: más datos, otras preguntas y memoria del teléfono

- **Fecha:** 2026-12-23
- **Estado:** activa. Extiende `D-111`. La tarea es `T-559`.

El pozo tenía 273 preguntas y 190 eran de dos clases. Pasa a 584:

| Familia | Antes | Ahora |
|---|---|---|
| La banda | 16 | 29 |
| La gente | 16 | 53 |
| Los recitales | 12 | 24 |
| Los discos | 19 | 156 |
| Las palabras | 20 | 132 |
| Lo que dura | 94 | 94 |
| En vivo | 96 | 96 |

- **Lo derivado sale en build (`D-13`):** el año del disco que trae cada tema, lo que dura cada disco,
  su tema más largo, cuántos pasan los cuatro minutos, el tema más anotado de cada disco, los discos
  del Indio y de Skay (año y cantidad de temas) y cuántas palabras distintas tiene cada letra.
- **Lo cargado a mano:** 38 datos nuevos (`MM-46` a `MM-93`, sin el 51) y 20 palabras (`MP-21` a `MP-40`).
  Varios datos de año que eran sueltos ahora se comparan de a dos (`anio-hito`).
- **Maneras nuevas de comparar:** «¿El tema «Jijiji» salió antes o después que «Juguetes perdidos»?»,
  «¿El disco «Oktubre» entero dura más o menos que «Luzbelito»?» y «¿La letra de «X» usa más o menos
  palabras distintas que la de «Y»?». La de letras va solo de a dos, con 50 % de diferencia o más.
- **Sorteo:** primero la familia, después la clase de pregunta (pesa la raíz de lo que le queda sin
  ver) y después el dato.
- **Segunda vuelta, después de jugarlo:**
  - La mesa nunca pone un número absurdo: cada pregunta tiene su rango (edades 16 a 45, años de la
    banda 1976 a 2001, los de después 2002 a 2025, cantidades entre el menor y el mayor de su clase).
  - Salieron las catorce restas de almanaque (`MM-06`, `09`, `23`, `58`, `63` a `66`, `77`, `94` a `98`):
    quedan como `retirado`. No se reemplazaron.
  - Ninguna pregunta pasa de 100 letras: frases cortas, nombres cortos para los títulos eternos y un
    cupo por duelo. Un nombre de más de 24 letras no va en la tecla: queda «Antes» o «Más» sola.
  - Los hitos se cruzan entre parientes: la historia de la banda, lo de después y los nombres de banda.
  - La pregunta de las letras sale menos (cerca de 1 de cada 20).
- **Memoria (`D-111`):** `arcade.mas-o-menos.vistos` con lo que se mostró, y
  `arcade.mas-o-menos.arranque.vistos` para no arrancar con las tres familias de las últimas partidas.
- **Lo que viaja:** lo repetido va una vez (`moldes` y `titulos`); así 584 preguntas entran en el tope
  de 160 KB (unos 120 KB; antes 110 con 273).

**Medido** (diez corridas seguidas de ocho preguntas): se repetía el 26 % de los datos; ahora 15 % sin
memoria y 3 % con memoria.

**Lo que quedó afuera y por qué**

- *La banda* (29) y *Los recitales* (24) quedan abajo de 35: mejor menos que preguntar restas.
- *A través del mar de los sargazos* (12 o 13 temas según la fuente) y *Espejismos* (compilado) no
  preguntan cantidad de temas. *Gulp!* y *Cordero atado* no entran en las sumas de duraciones.
- «amigo», «tiempo», «rock», «fin» y «sol» no son palabras del juego: el cancionero trae anotaciones
  tipeadas como letra que les inflan la cuenta, o son también un acorde.

**Para revisar**

- `MM-57` (unos 15 músicos, «según Wikipedia») es cifra redonda.
- Las cuentas de palabras distintas dependen de cómo se transcribió cada letra.
- `src/lib/fuentes-publicas.ts` es compartido: se sumaron fichas (`RES-74` sin enlace, `RES-73.1`).
- Las cuentas de palabras saltean las anotaciones con el mismo filtro de los juegos de letras
  (`notas.ts`). Al sumarlo cambiaron dos: «ojo» baja de 17 a 16 temas (contaba «OJO ESCUCHEN LA
  CANCION», de *La bestia pop*) y «negro» de 6 a 5 («(album negro)», de *El lobo caído*).
- Seguimiento: el cancionero todavía muestra esas líneas en la página de letras y acordes.

---

## D-117 — «¿Qué tipo de ricotero sos?»: ocho escenas por casillero, textos que se turnan y memoria entre visitas

- **Fecha:** 2026-12-23
- **Estado:** activa. Baja `D-111` a este juego. La tarea es `T-560`.
- **Enmienda:** `BR-37` regla 3 (*«nada se guarda entre visitas»*), el borde del criterio 6 y el piso de
  `US-06` (de 30 a 80). **Consume:** `D-57`, `D-62`, `D-105`, `BR-17`, `BR-36`, `BR-38`, `CTR-08`.

**El problema.** Había 3 escenas por casillero (5 momentos por 2 ejes) y la memoria se perdía al recargar.

**Lo que se decide.**

1. **Ocho escenas listas por casillero, 80 en total.** Entran 50, `EJ-059` a `EJ-108`, con la vara de `D-105`:
   las dos respuestas contestan lo que se pregunta y ninguna es la buena. El piso lo vigilan
   `banco.test.ts` y `pisos.test.ts`.
2. **La línea que canta de cada momento tiene cuatro versiones** (`canta` y `otrasCantan`). Se sortea una por
   momento y por noche.
3. **La bajada del resultado tiene cuatro versiones** (`bajada` y `otrasBajadas`). La sorteada se lee en la hoja
   y en tu casilla de la grilla. **La tarjeta y las otras tres casillas usan siempre `bajada`**, así que no hubo
   que regenerar ninguna imagen. Los nombres, los ids `CU-n` y la cuenta no cambian: los enlaces compartidos
   abren igual.
4. **Memoria en el teléfono** (`arcade.dos-ejes.vistos`, `memoria.ts`): escenas, líneas y bajadas. En cada
   casillero sale primero lo que nunca se vio; cuando se vio entero, espera la mitad más nueva. Se anota al
   mostrar, no al sortear.

**Por qué se enmienda `BR-37`.** Decía que guardar no compraba nada, porque con tres por casillero la cuarta noche
repetía igual. Con ocho sí compra: ocho noches limpias, en el mismo día o en ocho. A su pregunta de qué ve la persona
con esa memoria: nada, solo deja de repetírsele. **No se guarda qué se eligió ni qué manera tocó**, y sigue sin haber
historial ni cuenta de noches.

**Medido** (mil simulaciones, una noche por visita, 10 escenas por noche). Escenas ya vistas en cada noche:

| Noche | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|
| Antes | 0 | 3,3 | 5,6 | 7,0 | 8,1 | 8,6 | 9,1 | 9,4 | 9,6 |
| Ahora | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 10 |

Desde la novena se repite todo, pero ninguna escena vuelve antes de cinco noches.

**Contra las muletillas** (lectura de la orquestadora, 2026-12-23). La oscuridad era casi siempre mirar, oír o callarse:
17 respuestas de ese lado pasan a hacer algo propio (juntar yuyos, un crucigrama, barquitos de papel), y cuatro de luz
cambian de gesto. El barro, el humo y la mugre quedan en 2 de las 50 escenas nuevas (eran 15), solo donde son lo que
pasa; el piso por casillero de `BR-38` se sigue cumpliendo.

**Una noche no se parece a sí misma.** `sortearPartida()` reparte juntas las noches que quedan y cambia escenas hasta que
en ninguna haya dos con la misma palabra fuerte ni dos respuestas con la misma palabra de peso (`parecidos()`). Al azar
eran unos 2,6 parecidos por noche; ahora, casi ninguno en las seis primeras y alguno en 4 de cada 100 en la séptima y la
octava. Se probó antes quedarse con la mejor de 60 noches sorteadas y se descartó: amontonaba lo que chocaba en la octava.
Un test corre 400 noches y falla si más del 5 % trae algo parecido.

**La forma del archivo.** El schema suma `otrasCantan` y `otrasBajadas`, obligatorias. `contratoVersion` sigue en 2.
**Para `arquitectura`:** anotarlo en `CTR-08`. 

**La lectura de `revisor`** (2026-12-23, a pedido del usuario; tres vueltas, un solo lector). A ciegas acertó qué mide
cada respuesta en las 50. Observó 25 (10 altas, 15 medias): una respuesta mejor parada que la otra, escenas que
repetían otra, opciones que se podían hacer a la vez. Se reescribieron las 25 y una respuesta de `EJ-086`. En la segunda
vuelta, 26 de 26 a ciegas y seis observaciones más (`EJ-078`, `088`, `091`, `092`, `099`, `101`), también corregidas;
releídos en una tercera vuelta,
junto con lo que se reescribió por las muletillas (27 de 27 a ciegas; cinco retoques más, ya hechos y sin otra lectura). Se sacó además un «cuándo no» de una bajada
de `CU-4`. Las líneas que cantan quedaron sin observaciones.

**La guarda que se afinó.** «Ninguna opción apunta al nombre de una manera» lee ahora también las bajadas nuevas, y
deja pasar ocho palabras que no nombran nada (*queda, quedo, rato, falta, cuánto, viene, quien, mira*).

**Verificación:** `npm test`, `npm run check` y `npm run build` en verde; dos noches completas en el build a 375 × 667,
con una recarga en el medio: ninguna escena repetida, sin desborde y sin errores del juego (en la última corrida, solo el 404 del contador de visitas de Vercel, que en la PC no existe). La postal `cu-3` y el enlace viejo
`?g=dos-ejes&r=CU-3` abren con su nombre.

---

## D-118 — «Ponelos en fila» y «Armá tu recital»: motivos para volver

- **Fecha:** 2026-12-23
- **Estado:** activa. Extiende `D-111`. La tarea es `T-561`.

Ninguno de los dos tiene banco ni puntaje: la repetición venía de abrir la misma hoja en blanco.
No se les agrega puntaje ni respuesta correcta (`BR-22`); se les agregan ideas que cambian lo que
se arma.

**Ponelos en fila**

- Siete conjuntos derivados del catálogo, sin títulos copiados (`D-13`): los que más figuran (16),
  los que casi no figuran (22), los más largos (12), los más cortos (12), los que tienen bicho (38),
  los personajes del bestiario (50) y los que nombran un lugar (11). Los dos de «figura» citan
  setlist.fm y la fecha (`CTR-19`). Los lugares salen de una lista corta de palabras de lugar.
- La pantalla de elección no crece: debajo de «Todos los temas» hay tres estantes («De siempre»,
  «Por cómo suenan», «Por lo que dicen») y se ve uno por vez.
- Quince juegos de filas, que se sortean como propuesta al abrir un tablero vacío y se aceptan o
  se dejan pasar. Las filas de siempre son las de arranque.
- «Doce al azar» elige una semilla que no repita temas de los últimos cuatro sorteos. El barajado
  y el orden canónico no se tocaron (`ADR-06`).

**Armá tu recital**

- 36 consignas (`src/lib/recital/consignas.ts`), 32 que la pantalla puede verificar. Se sortean al
  armar una lista nueva, se cambian o se sacan. Solo dicen «Cumplida», «Todavía no está» o
  «Esta vez quedó afuera».
- La consigna viaja en el link (`k=`), en el texto y en la imagen. Los links sin `k` abren igual.
- Memoria `recital` (`D-111`): no repite las consignas recientes, y «Sorteá uno» saltea los temas
  que sorteó hace poco.
- La página ahora lee el conteo de setlist.fm (no las listas de recitales) para las consignas.

**Segunda pasada (2026-12-23): el bestiario y las pantallas**

- **«Todo el bestiario»** (122 fichas), **«Doce del bestiario»** (con memoria) y «Los personajes»
  viven en una solapa propia, «Bestiario». Las solapas quedaron en un renglón: Clásicos, Sonido,
  Letra, Bestiario. El sorteo por región no se hizo: pedía otra fila de botones.
- Cada ficha del bestiario muestra su dibujo: `scripts/miniaturas-bestiario.mjs` los imprime desde
  el índice del bestiario a `public/bestiario-mini/` (251 KB en total, se bajan al abrir el
  conjunto). **Se vuelve a correr si cambia un dibujo o se suma una ficha.**
- Links: «Doce del bestiario» lleva cuántas fichas había (`bz122-…`), así no cambia si se suma un
  bicho **al final** de `bestiario.json`. «Todo el bestiario» y «Los personajes» no abren un link
  viejo si se suma una ficha.
- El techo del reparto (`ADR-06`) pasó de 120 a **160** fichas. Hay que pasarlo al ADR.
- El bestiario tiene sus cuatro juegos de filas y abre con uno puesto; los de temas no se le
  proponen. «Con tu viejo» pasó a «Con los de casa» y «La escuchás callado» a «Ni respirás».
- La propuesta de filas es una pregunta con «Usalas» y «Otras»; se ignora repartiendo.
- Recital: la consigna sin cumplir dice «Así como está, no la cumple.». El estado sigue saliendo
  recién con los temas mínimos para salir a tocar.

**Tercera pasada (2026-12-23)**

- **Links del bestiario, reemplaza lo dicho arriba:** el orden canónico es
  `src/lib/ponelos/orden-bestiario.ts`, que solo crece por el final; los ids llevan cuántas fichas
  había (`bestiario-122`, `personajes-122`, `bz122-…`) y un link viejo abre con las de entonces.
  **Al sumar un bicho hay que agregar su id abajo** (el test falla si falta) e imprimir su
  miniatura.
- El nombre de la ficha en mano se achica según su palabra más larga: medidos los 227 a 375 px,
  ninguno se corta (cuerpo mínimo 12,3 px).
- La barra del recital dice «Faltan 5 para tocar.» y puede ocupar dos renglones.

---

## D-119 — «Un pacman en el Savoy»: el fichín de siempre, con la letra y la banda adentro

- **Fecha:** 2026-12-23. Nació como `D-112` y se renumeró al armar el release: ese número lo tomó el quiz.
- **Estado:** activa. Pedido del usuario, textual: *"Un Pacman en el Savoy esta hecho y jugable, una parodia de el juego
  "pacman" y la cancion con ese nombre. Esteticamente como un pacman pero rocambolesco. Lleno de detalles sobre el team,
  manteniendo el gameplay de un pacman. Al menos 5 niveles."* «Team» puede ser «tema»: están los dos, la letra y la banda.
- **Qué se decide:**
  1. **Las reglas son las del original:** limpiar el laberinto, cuatro que persiguen (cada uno con la cabeza de los cuatro
     del original), una pastilla que los da vuelta, un regalo al medio, un túnel, tres vidas y una ficha extra. Lo único
     agregado es **el mono**: pasa una vez por piso y, si lo agarrás, paga el próximo golpe por vos.
  2. **De la letra:** redonditos de ricota por puntos, ojos de vidrio por pastillas, «las nuevas supersticiones» por
     fantasmas (el Sermón, el Ladrido, el Rayo y la Risa rubia), el mono, el casino donde el hambre dura distinto cada vez,
     y un verso por título de piso. La gorra del pac-man es la del hombre de la tapa.
  3. **Siete pisos, de menor a mayor:** hall, salón, cocina, casino, piezas, galería y azotea. Entre uno y otro sube el
     ascensor con uno de la banda y su instrumento, y suena el pedazo del tema; en la azotea están los siete.
     Las paredes van lisas, sin objetos clavados: a cada piso lo distinguen sus tintas (el usuario, 2026-12-24:
     *"que queden mas limpios y simples los escenarios"*).
  4. **Qué es invento:** el hotel entero, qué hay en cada piso, la ropa y los disfraces. Queda anotado acá y no en la
     pantalla (el usuario, textual: *"no hace falta aclarar que el hotel es un invento o cosas asi"*).
     El sitio no le hace decir nada a nadie de la banda.
  5. **Motor propio y no uno adoptado**, contra la letra de `BR-15`, por lo mismo que `D-94`: así un piloto lo juega
     entero en los tests y no suma una dependencia.
  6. **Quien pierde puede seguir desde el piso donde quedó**, con los puntos en cero y sin anotar marca. Los molinetes
     abiertos, sin ablandar los pisos.
- **Cómo se hace cumplir:** `src/lib/savoy/mundo.test.ts` (un piloto limpia los siete pisos con cinco semillas),
  `dibujo.test.ts` (cada tinta existe y se usa), `savoy.schema.json`, y `problemasDelPlano`, que tira el build si un
  laberinto no se puede recorrer.
- **El sonido:** en la partida suena la figura de guitarra del tema en 8 bits. En el ascensor suena el tema de verdad:
  un tramo distinto por piso si el sitio lo tiene entero (`D-22`, mismo mecanismo que *Gualicho* en `D-94`), y si no, el
  fragmento de diez segundos. Lo pidió el usuario, textual (2026-12-23): *"Me gusta que los juegos de canciones tengan
  recortes de sus temas"*. Los cortes están en `savoy.json`, en `partes`.
- **Pendiente:** la historia `US-14` y sacar `IDEA-07` del backlog (`producto`), y las tintas `--sv-*` en el lienzo. Está en
  `Docs/SUGERENCIAS/HILO-pacman-en-el-savoy.md`.

---

## D-120 — «El impostor»: el primer juego para la ronda, con un solo teléfono

- **Fecha:** 2026-12-23. **Tarea:** `T-563`. La escribe el hilo principal en la rama `worktree-el-impostor`, sobre
  `main` en `3db16f5`, con `D-111` adentro (usa `src/lib/memoria.ts`). `D-119` y `T-562` quedan libres para el modo de
  la ronda de «Adiviná el tema», que se arma en otra sesión.
- **Estado:** activa. Pedido del usuario, textual: *"arma el impostor, me imagino mostrando a el bicho y con su nombre
  para los que no saben ayuda mas. Hay que pensar bien como hacer que no lo vea el impostor y no se note quien es el
  impostor. Algo como mostrar impostor o no, una cuenta regresiva para pasar y que el proximo espere. El tema es que se
  pueden olvidar del dibujo"*.
- **Qué es:** de tres a ocho personas y un teléfono que va de mano en mano. Todos ven el mismo bicho del bestiario menos
  uno. Tiran una palabra cada uno, dos vueltas, y señalan. No es multijugador en tiempo real: sigue sin backend.

**Lo que se decide.**

1. **La tarjeta es la misma para todos.** Igual tamaño, papel claro (que es casi toda la luz que rebota en la cara) y
   tres renglones. El nombre reserva tres líneas: si uno largo la estirara, la corta sería la del impostor.
2. **Los tiempos son fijos y nada los acorta:** 3 segundos para que el teléfono cambie de mano, 3 para tapar la
   pantalla y 5 de tarjeta, que se cierra sola. Con un botón para cerrar, el que no tiene nada que mirar cierra primero.
   Si el teléfono se apaga con la tarjeta abierta, vuelve al pase.
3. **Contra el olvido, la mesa de nueve.** Mientras hablan quedan a la vista nueve bichos con su nombre, y el secreto es
   uno. Al que se olvidó le alcanza con verlo, y al impostor le da con qué disimular. Además hay «Me olvidé cuál era»,
   que recorre el mismo camino para cualquiera y por eso no delata.
4. **Al impostor cazado le queda una:** elegir el bicho entre los nueve.
5. **Puntos:** escaparse, 2 al impostor. Cazado, 1 a cada uno del resto. Cazado y saca el bicho, 1 al impostor.
6. **El azar no da pistas:** el impostor puede ser el que arranca, y los secretos que ya salieron no entran a la mesa ni
   de relleno.
7. **Juegan 91 de los 122 bichos:** los que tienen retrato en su ficha. Los imprime `scripts/imprimir-impostor.mjs` en
   `public/impostor/`; un títere nuevo entra volviendo a correrlo.

8. **Tres mazos: bichos, temas o discos** (sumados el mismo día). Pedido del usuario, textual: *"que el impostor pueda ser de
   bestiario o de temas directamente"* y *"o con albumes que se pueda jugar tambien"*. Se elige en la portada. Los 104 temas salen del cancionero y llevan la tapa de su
   disco, que comparten entre 8 y 12 temas: ayuda a ubicarse y no canta cuál es. Los discos son los
   diez: la mesa muestra nueve y deja afuera el de la ronda anterior. Con temas y discos tampoco vale decir una palabra
   del título. Cada mazo se acuerda por separado de lo que ya salió, y la tabla de la noche sigue al cambiar de mazo.

**Descartado:** mostrar el bicho mientras se mantiene apretado (cada uno mira un tiempo distinto) y decirle al impostor
un bicho parecido en vez de avisarle (el que no conoce la banda no se entera de que es él).

**Pendiente:** jugarlo con gente de verdad, que es lo que dice si 5 segundos y dos vueltas están bien. Los textos esperan
a `contenido`, la pantalla a `experiencia` y la historia `US-` a `producto`.

---

## D-121 — «Otros modos»: cinco vueltas de tuerca de «Adiviná el tema», detrás de una sola puerta

- **Fecha:** 2026-12-24.
- **Estado:** activa. Pedido del usuario: *"Armalo en el sitio ahora, diseña bien como se integra en el juego ya hecho,
  debe darte las variantes pero sin apabullar"*. Eligió los modos y los probó antes en un prototipo.
- **Qué se decide:**
  1. **Los cinco:** Al revés, Dos a la vez, Picado (la cinta cortada y desordenada), Pista por pista (batería, bajo,
     guitarra y voz) y Pasá el teléfono (de dos a seis, un solo aparato).
  2. **Una sola puerta en la portada:** «Otros modos», a la par de «Jugá sin fin». Los cinco viven en su página,
     `/juegos/adivinar-el-tema/variantes/`; `?modo=` abre uno directo. No suman un casete al fichín.
  3. **Se le recomiendan al que vuela** (*"que hace menos de 45 segundos que che proba con estots"*): si sacó **los
     cuatro** temas en menos de 45 segundos, el resultado le muestra tres modos, primero los que no jugó. Se piden los
     cuatro para que pasar rápido no cuente como ser bueno. No sale en «sin fin».
  4. **En «Pasá el teléfono» no hay opciones para elegir:** el que toca escribe, con 20 segundos. Si le erra queda
     afuera de ese tema y se larga de nuevo con una cuenta de cinco, para que estén todos listos. Gana el que llega a 5.
- **Qué suena:** los temas de la banda que ya se jugaban, con la memoria de `D-108`. «Pista por pista» se juega con los
  12 temas que tienen las pistas separadas (`src/data/pistas-tema.json`, 3,8 MB en `public/audio/pistas/`).
  «Por fuera de la banda» no entra. Los cinco se juegan sin señal (`D-100`).
- **Dónde está:** cuentas en `src/lib/tema/variantes/cuentas.ts`, textos en `copy.ts` de ahí mismo, pantallas en
  `src/scripts/variantes/`, estilo en `src/styles/variantes.css`.
- **Pendiente:** los textos los puso el hilo principal; cuando `contenido` pase por el juego, los toma en su `CNT-XX`.

---

## D-122 — Entra Speed Insights, la gratis: qué tan rápido le anda el sitio a la gente

- **Fecha:** 2026-12-24
- **Estado:** reemplazada por `D-131` el 2026-12-29. Pedido del usuario: *"Se pueden activar las speed insigths gratis? no las plus solo las normales?"*
  y, con la respuesta a la vista, *"Agregalo"*, midiendo todas las visitas.
- **Consume:** `D-15`, `D-56`, `ADR-08.7`. **Reemplaza** la parte de `D-15` que dejaba Speed Insights sin activar.
- **Qué se decide:** `@vercel/speed-insights` (pineado exacto, 2.1.1) entra por la isla de `D-56`,
  `src/scripts/analitica.ts`, en todas las pantallas y solo en el sitio publicado. Va por isla y no con el componente
  del paquete por las mismas razones de `D-56`. Es el tercer miembro de `PAQUETES_DE_CLIENTE`.
- **Qué da la gratis** ([documentación de Vercel](https://vercel.com/docs/speed-insights/limits-and-pricing), leída el
  2026-12-24): un puntaje general (Real Experience Score) de las últimas 24 horas o 7 días, y el conteo por página de
  las que dan bien o a mejorar. El detalle por métrica y las páginas que dan mal son de Plus, que es paga y no se activa.
- **El cupo:** 10.000 eventos cada 30 días, compartidos por los proyectos gratis del equipo. Si se pasa, Vercel deja de
  medir al menos 14 días; el sitio sigue andando y no se cobra nada.
- **No sigue el recorte de la analítica,** que desde el 2026-12-19 mide una de cada diez vistas porque cada una se
  cobra: acá no hay cobro, y el usuario eligió medir todas.
- **Si el cupo queda chico:** se baja `sampleRate` en la isla, que mide solo una parte de las visitas.
- **En `astro preview`** la consola avisa que no encuentra `/_vercel/speed-insights/script.js`, igual que con `D-56`.

---

## D-123 — Los gorros de Navidad, y se sacan solos después de Reyes

- **Fecha:** 2026-12-24.
- **Estado:** reemplazada por `D-124` el 2026-12-28. Pedido del usuario: *"navidad argentina, nada de nieve ni cosas asi [...] cambiaria la corona del logo
  por un gorrito navideño nada mas"*, y después *"ponele un gorrito a la mosca"*.
- **Qué se decide:** en temporada la marca lleva un gorro en vez de la corona, y la mosca de la portada lleva el suyo. Nada
  más: ni textos, ni nieve, ni luces, ni movimiento nuevo.
- **El encadenado de *Oktubre* va sin gorro.** Estaba en el pedido; el usuario vio las pruebas y lo sacó: *"na oktubre va sin
  gorrito"*.
- **Cuándo:** del 24 de diciembre de 2026 al 6 de enero de 2027 inclusive, hora de Argentina. Lo decide el navegador en
  `src/lib/sitio/navidad.ts`, antes del primer cuadro. `?navidad=si` y `?navidad=no` lo fuerzan. Sin JavaScript, corona.
- **Cómo:** `Cabeza.astro` pone `data-navidad` y `src/styles/navidad.css` cambia cada imagen por su ruta. Ninguna página de
  juego se toca, y un juego nuevo toma el gorro solo. Los dibujos los imprime `scripts/generar-logo.py` en
  `public/marca/navidad/`; los originales no cambian. El gorro de la mosca va impreso con ella, así la sigue cuando vuela, y
  sus tonos de luz y sombra se mezclan de los tokens.
- **Qué queda con la corona:** el favicon, los iconos, `tarjeta.png`, las tarjetas para compartir y las redes.
- **Número:** nació como `D-122`; pasó a `D-123` porque Speed Insights entró antes a `main`.
- **Pendiente:** pegarlo en el lienzo (`Docs/SUGERENCIAS/lienzo-los-gorros-de-navidad.md`).

---

## D-124 — Los gorros de Navidad se sacan antes de Reyes

- **Fecha:** 2026-12-28.
- **Estado:** activa. Pedido del usuario: *"Saca el gorrito de navidad de la pagina"*. Reemplaza a `D-123`.
- **Qué se decide:** la marca vuelve a la corona y la mosca va sin gorro, desde ya y para todos.
- **Cómo:** se borraron `src/lib/sitio/navidad.ts`, su test y `src/styles/navidad.css`, y `Cabeza.astro` ya no pone
  `data-navidad`. `?navidad=si` no hace nada.
- **Qué queda:** los dibujos de `public/marca/navidad/` y su receta en `scripts/generar-logo.py`. Los usa el reel `DIF-40`
  y sirven para otro año.
- **Para volver atrás:** revertir el commit de esta decisión.

---

## D-125 — Que el sitio se encuentre en Google

- **Fecha:** 2026-12-28.
- **Estado:** activa. Pedido del usuario: *"Quiero que hagas una mejora de SEO, que la pagina aparezca lo mas alto posible en
  google sin pagar nada cuando busquen letras, acordes, juegos de los redondos, cosas de los redondos, canciones etc"*.
- **Qué había:** ni `robots.txt`, ni mapa del sitio, ni dirección canónica. `og:url` apuntaba a la dirección sin `www`, que
  redirige. `arcade-ricotero.vercel.app` vuelve a responder 200 (`D-74` la daba por muerta) con una copia entera. Los títulos
  no nombraban a la banda: «Jijiji — letra y acordes — Fichín Ricotero».
- **La dirección que vale es la que lleva `www`:** es la que contesta. `site` pasa a `https://www.fichinricotero.com.ar`, y toda
  página se declara canónica a sí misma. Los desafíos, `?incrustado` y la copia de Vercel cuentan como la misma página; las cuatro
  postales de «¿Qué tipo de ricotero sos?» apuntan al juego. En lo que se dibuja sigue sin `www`.
- **`sitemap.xml` y `robots.txt` salen del build** (`src/integraciones/mapa-del-sitio.ts`): 181 páginas. Una página nueva entra
  sola; si no declara canónica ni `noindex`, el build falla.
- **Los títulos y las bajadas para el buscador** viven en `BUSCADORES` (`sitio/copy.ts`) y dicen qué hay con las palabras con que
  se lo busca. La tarjeta al compartir no cambia. Un juego nuevo sin los suyos rompe `seo.test.ts`.
- **Datos estructurados:** el nombre del sitio, las migas y, en cada tema, la canción con su disco.
- **Lo único nuevo que se ve:** abajo de cada letra, el tema de antes y el que sigue en el disco y la historia en la Redondopedia; en
  la ficha de cada disco, el enlace a sus letras. No se agregó texto de relleno para el buscador.
- **Lo que no se puede asegurar:** el puesto. En letras y acordes compiten sitios enormes; en juegos hay lugar.
- **Falta, y es del usuario:** dar de alta el sitio en Search Console y mandar el mapa. Pide su cuenta de Google.

---

## D-126 — Una página por disco, los temas fáciles y el aviso a Bing

- **Fecha:** 2026-12-28.
- **Estado:** activa. Sigue a `D-125`. Pedido del usuario: *"hace una investigacion de como subir aun mas sin pagar nada y
  aplicala"*.
- **Qué se encontró** (consultado el 2026-12-28; los resultados son de un buscador de terceros, orientan y no son el puesto en Google):
  - Google dice que lo que más pesa es el contenido útil y propio, que la mayoría de las páginas las encuentra por enlaces, y que
    no indexa imágenes puestas por CSS (<https://developers.google.com/search/docs/fundamentals/seo-starter-guide>,
    <https://developers.google.com/search/docs/appearance/google-images>).
  - Para "letras de Oktubre" salen páginas de disco (letras.com, CMTV). Nosotros teníamos los diez juntos en una sola.
  - Para "canciones fáciles en guitarra de los Redondos" salen sobre todo videos y páginas generales de la banda.
  - Crónica y La Posta Digital ya enlazan al sitio. LU24 lo nombra y no se le encontró enlace.
- **Qué se hizo:**
  - `/letras-y-acordes/discos/<disco>/`: la tapa como imagen de verdad, los temas en orden y los acordes de cada uno.
  - `/letras-y-acordes/faciles-para-guitarra/`: sin cejilla, o con una sola. Lo decide `faciles.ts` con la cifra. Afuera quedan los
    que se resuelven más con tablatura y los que tienen menos de doce acordes escritos.
  - Los artículos de tema se titulan «significado e historia» para el buscador, y los de disco, «la historia del disco».
  - `npm run avisar-buscadores` avisa a Bing y a los demás de IndexNow (<https://www.indexnow.org/documentation>). Google no
    participa. Se corre a mano, después de publicar.
- **Qué se descartó:** comprar o canjear enlaces y texto de relleno (va contra las reglas de Google y contra las nuestras).
- **Sin medir:** la velocidad con PageSpeed, que contestó cupo agotado. El servidor contesta en unos 0,2 s.

## D-127 — Los acordes se tocan, y muestran cómo se hacen

- **Fecha:** 2026-12-28.
- **Estado:** activa. Pedido del usuario: *"Agrega a las letras y acordes, imagenes de como hacer el acorde, de varias
  formas […] que tocando las letras del acorde se muestre, es importante que se vea bien y se entienda"*.
- **Qué se decide:** cada tema muestra arriba sus acordes dibujados, y tocar cualquiera, ahí o adentro de la letra, abre
  «la mano»: un panel pegado abajo con hasta seis variantes una al lado de la otra. No tapa la letra ni pide cerrarse para
  mirar otro acorde.
- **Las posiciones se calculan** (`src/lib/cancionero/posiciones.ts`), no se copian de una tabla: así hay dibujo también
  para lo transportado y para cifras como `Eb/Ab`. Va primero la forma de siempre; si lleva cejilla, después la más fácil;
  las demás suben por el mástil. Son 87 cifras en los doce tonos, y `posiciones.test.ts` cuida que ninguna quede sin
  dibujo, que suene a lo que dice y que se pueda tocar con cuatro dedos.
- **Dos lecturas que siguen a cifraclub**, de donde salen casi todas: `C9` es la novena agregada, sin séptima, y `C°` es el
  disminuido con séptima.
- **De paso:** los acordes que la fuente escribió como texto (`D    G    RIFF`) ahora se tocan y se transportan; antes
  quedaban en el tono viejo. El renglón de acordes sin JavaScript venía corrido un espacio, y ya no. El cancionero que se
  descarga lleva los dibujos.
- **Número:** nació como `D-125`, y así lo nombra su commit; pasó a `D-127` porque `worktree-seo` tomó `D-125` y `D-126`.
- **Falta:** el visto de `experiencia`, y pegar el panel en el lienzo.
- **Para volver atrás:** revertir el commit de esta decisión.

## D-128 — Letras y acordes, pulido para tocar con el teléfono apoyado

- **Fecha:** 2026-12-28.
- **Estado:** activa. Pedido del usuario: *"Hace una sesion entera de pulido y mejora de ui/ux de letras y acordes"*.
- **Los versos se parten en vez de correrse de costado.** El verso y sus acordes se cortan en la misma columna
  (`src/lib/cancionero/pliegue.ts`), así cada acorde sigue sobre su sílaba en cualquier ancho y tamaño de letra. La
  tablatura no se puede partir: se corre ella sola, sin llevarse la letra.
- **La barra pegada es una fila, no tres:** el tono con sus dos flechas (tocarlo vuelve al del disco) y «Que baje solo».
  Mientras baja, en el teléfono el lugar del tono lo toma la velocidad, y la pantalla no se apaga.
- **Se guarda en el aparato** el tamaño de la letra, si va la tablatura, la velocidad y los temas elegidos
  (`aparato.ts`). No sale del teléfono.
- **El índice se busca** por título o por un pedazo de letra, se salta a un disco por su tapa y se filtran los temas sin
  cejilla. El sello «cifra», que tenían casi todos, pasó a decir cuántos acordes lleva cada tema.
- **El cancionero se junta leyendo:** cada tema se suma desde su ficha y el armador ya lo trae marcado. La barra va abajo,
  y se puede marcar un disco entero.
- **Errores que había y se fueron:** tocar «Frenar» con el dedo frenaba y arrancaba de nuevo; cambiar la velocidad frenaba;
  en el archivo descargado los acordes y la letra se corrían de costado por separado; y los acordes que la fuente trae
  marcados y también escritos salían dos veces.
- **Falta:** el visto de `experiencia`, y pegar las tres pantallas en el lienzo.
- **Para volver atrás:** revertir el commit de esta decisión; `D-127` queda como estaba.

## D-129 — Cada acorde suena, el capo que lo hace fácil, y las palabras enteras

2026-12-28, hilo principal, pedido del usuario («Continua mejorando»). Mismo PR que `D-127` y `D-128`.

- **Cada manera de hacer un acorde se toca y suena.** Es una guitarra sintetizada en el momento (`src/lib/audio/cuerda.ts`):
  no baja archivos y suena la posición exacta del dibujo. No es audio de la banda.
- **El capo.** Si ponerlo entre el traste 1 y el 5 saca dos cejillas o la única que hay, va primero en la tira de acordes.
  Al tocarlo cambian las posiciones y el tono que suena sigue siendo el mismo (`capo.ts`). La tablatura no se mueve.
- **Las palabras rotas se corrigen al mostrar** (`renglon.ts`): la ingesta había leído notas adentro de palabras («G  O DE
  GUITARRA», «D PITE», «E  amor»). La ficha usa además el corrector de los juegos (`tipeo.ts`, `D-113`), que acá no se
  aplicaba. Los acordes siguen a su sílaba, y `cancionero.json` queda como vino.
- **Descartado:** el tema entero en la ficha. Hay mp3 de tres temas sobre 104.
- **Falta:** oírlo en un celular de verdad, y el visto de `experiencia`.
- **Para volver atrás:** revertir el commit de esta decisión.

---

## D-130 — El sitio está en la cuenta Pro de Vercel, y la gratuita se saca

- **Fecha:** 2026-12-28, cuando se anotó. Cuándo volvió a la Pro no quedó registrado.
- **Estado:** activa. Reemplaza a `D-74`. El usuario, textual: *"esta es la cuenta que tiene a fichin, la gratis que lo tenia
  antes es la que sacamos, porque no podia tener dos cuentas diferentes con el mismo github"*.
- **Dónde está:** proyecto `arcade-ricotero` del equipo Pro. Sirve `www.fichinricotero.com.ar`, la raíz (308 a `www`) y
  `arcade-ricotero.vercel.app`, que por eso volvió a responder. `arcade-ricotero-ochre.vercel.app`, la dirección que `D-74` anotó
  para la gratuita, contesta 503.
- **El check rojo «Deployment was blocked» de los PR** enlaza a `vercel.com/knesantos`, el equipo gratuito que falta
  descolgar. No frena una fusión.
- **El dominio también está en la Pro desde el 2026-12-28.** La zona DNS de `fichinricotero.com.ar` seguía en la gratuita; se pasó con
  *Move* y se aceptó desde las notificaciones de la Pro. Llegaron los registros propios (TXT y CAA) y el sitio respondió sin
  corte. A futuro el usuario quizás la lleve a Cloudflare.
- **Queda en la gratuita** el proyecto viejo `arcade-ricotero`, pausado.
- **El TXT `google-site-verification` de la raíz no se borra:** sostiene la verificación en Search Console.

---

## D-131 — Menos pedidos al CDN: sale Speed Insights y se cachean el manifest y los íconos

- **Fecha:** 2026-12-29.
- **Estado:** activa. Reemplaza a `D-122`. El usuario: *"Hubo un aumento de consumo muy grande en las cdn request y me estan
  cobrando mas de lo que querria"* y, con la propuesta a la vista, *"Dale, las dos cosas"*.
- **Qué se midió** (panel de Vercel, 2026-12-29): el ciclo pasó los 10 millones de pedidos incluidos y cada millón más sale
  unos US$ 3,2. En 12 horas el sitio hizo 416 mil: 57 mil eran de Speed Insights (14 %) y unos 29 mil, del manifest y dos
  íconos de la app (7 %).
- **Speed Insights sale entera.** La gratis admite 10.000 eventos cada 30 días y al pasarse deja de medir al menos 14
  ([documentación](https://vercel.com/docs/speed-insights/limits-and-pricing)), pero los teléfonos siguen mandando: el panel
  cuenta esos pedidos igual. `D-122` daba por hecho que no costaba nada, y no miró eso.
- **Caché en `vercel.json`:** los tres íconos de la app, una semana, como el resto de la marca; el manifest, un día. Iban con
  `max-age=0`. Si cambia un ícono, a quien ya entró le puede tardar una semana en llegar.
- **No se tocó:** el JavaScript de «Adiviná el tema», que baja más de veinte archivos chicos y es el próximo recorte posible.
- **Para volver atrás:** revertir el commit de esta decisión.

---

## D-132 — El sitio se muda a Cloudflare, con Vercel detrás hasta el final

- **Fecha:** 2026-12-30
- **Estado:** en curso. El dominio sigue en Vercel. Cuando se corte, reemplaza a `D-130` y lo que `D-15`, `D-56` y `D-59`
  tienen de Vercel. `D-131` (PR #153) entró después.
- **Pedido del usuario, textual:** *"Si ademas probablemente nos bajemos del plan pro de vercel, comenza a mudarlo, es
  importante no que no se cuelgue nunca"*.
- **Por qué:** el Fichín consumió 20,68 de los 26,25 dólares de infraestructura del ciclo, contra 20 de crédito. En Cloudflare
  los archivos estáticos son gratis y sin tope.
- **Qué se decidió:** el mismo código anda en los dos hostings; el Worker se pone delante de Vercel con una ruta, así volver
  atrás es sacarla; y el plan Pro no se baja hasta una semana después del corte.
- **El audio:** Cloudflare no contesta por pedazos y Safari lo necesita, así que todo `<audio>` pide por `/suena/`, un Worker
  chico. Lo que se baja con `fetch` sigue por `/audio/`. Los recortes se bajan enteros y suenan desde la memoria
  (`src/lib/audio/corto.ts`), porque un día como el 17/12 se pasaba del tope diario del Worker.
- **Descartado:** cambiar el dominio de golpe con *Custom Domain*, porque volver atrás dependería del DNS.
- **Los pasos:** `Docs/SUGERENCIAS/mudanza-cloudflare.md`.
- **Integrada a `main`** el 2026-12-31 (PR #154). **Falta:** un iPhone de verdad y el corte.

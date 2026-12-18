# CNT-43 — El matamarcianos del bondi: nombre y textos

- **Consume:** `IDEA-17`, `D-96`, `D-94` y `src/lib/bondi/copy.ts` (el molde), `voz-ricotera.md`,
  `CNT-02`, `diseno-marca.md` (tabla de fuentes).
- **Estado:** propuesta de `contenido`. Los textos van a un `copy.ts` propio (donde los audita
  `voz.test.ts`); acá se fija qué dicen. Nadie habla en primera persona como el Indio, y los
  versos son citas de una línea, con el nombre del tema en el pie.
- **Ningún dato de este documento es un hecho que haya que fichar.** Los versos salen del corpus
  del repo (`bestiario.json`, `cancionero.json`); donde la ortografía de la fuente no tiene tilde o
  coma ("Estas frito Angelito"), se normaliza para leerse y se dice en el pie del juego. No se
  afirma quién o qué es el Alien Duce ni el Zumba: eso lo cuenta su ficha del bestiario.

## 1. El nombre

| # | Nombre | Por qué | Letra |
|---|---|---|---|
| 1 | **Matamarcianos del bondi** | Nombra: la palabra del género en castellano, sin la marca ajena. El que llega por un enlace sabe qué es. | Patricio Rey Fan (sin Ñ ni tildes que falten: no lleva ninguna) |
| 2 | **Estás frito, angelito** | Canta: verso de «Estás frito angelito» dicho a quien se le dispara; segunda persona. | Patricio Rey Fan (Á, coma y mayúsculas: las tiene, `D-65`) |
| 3 | **Wálter invade la Tierra** | Canta: verso de «Las increíbles andanzas del Capitán Buscapina…»; la invasión en cinco palabras. | Patricio Rey Fan (Á la tiene) |

**Elegido por el usuario (provisorio): *Alien Duce invaders*.** Va como título que nombra. Letras:
Patricio Rey Fan tiene todas (A C D E I L N R S U V; no lleva Ñ, tildes ni dos puntos).
Los tres de la tabla quedan como alternativas registradas. **Mi recomendado era el 1 + 2 juntos**
(título que nombra, *Estás frito, angelito.* que canta). El nombre 3 también es el título de una
oleada. Ninguno usa *Space Invaders* ni *Último bondi a Finisterre*; el calco de *Oktubre* solo
tiene la Í.

*Invaders* es un anglicismo y `D-17` los veta en lo que se lee. Lo puso el usuario a sabiendas y
es provisorio: no se corrige ni se agrega al glosario de `voz.test.ts`.

## 2. El casete del portal

```
titulo: 'Alien Duce invaders'            // nombra
baja:   'Estás frito, angelito.'         // canta; una sola línea
```

La bajada es una sola línea, la que canta (3 palabras, sin exclamación). Sin explicación: el
usuario veta las bajadas que explican. **Alcanza:** para quien conoce el género el título ya lo
nombra, y quien no lo conoce lo aprende con la portada (§4, `como`).

## 3. Una oleada por tema

Orden de `US-13` (`Docs/PRODUCTO/PRD-matamarcianos.md`, por dificultad); 17 bichos en total
(`D-96`). Todo título es un verso del corpus (una línea).

| N.º | Tema | Título de la oleada | Bichos |
|---|---|---|---|
| 1 | Alien duce | Alien Duce dice desde la TV | Alien Duce, Porco Rex, gavilán |
| 2 | Estás frito angelito | Hay buitres en la tele | angelito frito, buitres de la tele, camellos prestigiosos |
| 3 | El árbol del gran bonete | Su cuchillo de herrero afiló | señor de los cielos, bicho del gran bonete, jocker burlón |
| 4 | Drogocop | Su chumbo ya venía con la bronca | Drogocop |
| 5 | La pequeña novia del carioca | La barca pasó | la pequeña novia del carioca |
| 6 | Las increíbles andanzas del Capitán Buscapina… | Wálter invade la Tierra | Capitán Buscapina, Rey Garufa, Súper Wálter, Comboman, la princesita sapito |
| 7 | Gualicho | El zumba se colgó | el Zumba |

Los temas *Pogo*, *Scaramanzia* y *¡Esto es to-to-todo amigos!* no tienen bichos en el
bestiario: no hay oleada. El título de la oleada 7 sale de la ficha del Zumba del bestiario («El zumba se colgó
del Bondi a Finisterre»).

## 4. Los textos de la partida

Registro 1 en los títulos de pantalla (≤ 8 palabras, no explican); registro 3 en todo el resto:
seco, sin imagen. Botones en voseo imperativo (`D-17`). Se dice *marca*, no *récord*, como en el
plataformas. *Oleada* es el término del juego.

```
PORTADA
  acotacion: 'Bajan de a uno y de a muchos.'              // canta
  como:      'Movete de lado y disparale a los bichos antes de que lleguen a la vereda.'
  teclas:    'En la computadora: flechas o A y D para moverte; espacio para disparar.'
  boton:     'Jugá'
  sinDibujo: 'Este navegador no deja dibujar el juego.'

MARCADOR     Vidas · Puntos · Oleada
  oleada:    (n, total) => `Oleada ${n} de ${total}`
  dicho:     (vidas, puntos, n, total) => `${vidas} vidas, ${puntos} puntos, oleada ${n} de ${total}.`

CAMBIO DE OLEADA   (arriba el título del §3; abajo, seco)
  entra:     (n, total) => `Oleada ${n} de ${total}`
  limpia:    'Oleada limpia.'
  seguir:    'Seguí'

PERDER UNA VIDA
  tocaron:   (quedan) => quedan === 1 ? 'Te tocaron. Te queda una vida.' : `Te tocaron. Te quedan ${quedan} vidas.`
  bajaron:   'Bajaron hasta la vereda.'                 // cuando llegan abajo y es lo que cuesta la vida

FIN DE LA PARTIDA (se acaban las vidas)
  titulo:    'Se acabó la función.'
  hasta:     (n, titulo) => `Llegaste a la oleada ${n}: ${titulo}.`
  bichos:    (b) => b === 1 ? 'Un bicho abajo.' : `${b} bichos abajo.`
  puntos:    (p) => `${p} puntos.`

FIN DE LA PARTIDA (se limpian las siete)
  titulo:    'Limpiaste el disco.'
  puntos:    (p) => `${p} puntos.`

MARCA
  marca:       (p) => `Tu marca en este aparato: ${p}.`
  marcaNueva:  'Marca nueva en este aparato.'

PAUSA Y SONIDO   (son sellos del mueble: dicen lo que hace el toque)
  pausa: 'Pará'    seguir: 'Seguí'    enPausa: 'En pausa.'
  sinSonido: 'Sacá el sonido'    conSonido: 'Poné el sonido'

RESULTADO
  compartir: 'Compartí'
  deNuevo:   'Jugá de nuevo'
  volver:    'Volvé al fichín'
  copiado:   'Se copió el enlace.'
  aManoTitulo: 'Copiá esto y mandalo'
```

### La tarjeta compartible

- **En la imagen** (letra de la marca, `D-60`): *Matamarcianos del bondi* arriba; el puntaje
  grande; debajo, `Oleada n de 7` y la marca. Una línea que canta, la del encabezado:
  *Estás frito, angelito.* si llegó a la 7 o la limpió; si no, el título de la oleada donde cayó.
- **El texto que acompaña** (como el del plataformas, primera persona del que juega, no de la banda):
  - corta: `Bajé ${b} bichos del último bondi y caí en la oleada ${n}. ¿Llegás más lejos?`
  - completa: `Limpié el disco: ${p} puntos. ¿Llegás?`

## 5. El pie y el mapa de derechos (`D-14`)

```
PIE: 'Sobre los temas de Último bondi a Finisterre (1998). Efectos en 8 bits y «Alien duce».'
```

Qué se usa y de dónde sale (mapa, no cerrojo):

- **Versos**: una línea por título de oleada, del corpus del repo, citada con el nombre del
  tema. Nada de estrofas.
- **Dibujos**: el bestiario es la referencia; los sprites se pixelan de nuevo (`D-41`), no se
  copian de ninguna tapa.
- **Audio**: efectos sintetizados en onda cuadrada (propios). *Alien Duce* entero lo trae el
  usuario a `public/audio/temas/alien-duce.mp3` (`D-22`); hasta entonces suenan los pedazos de
  diez segundos, igual que en `D-94`. Fuente y duración, a la nota de derechos `CNT-01`.

## 6. Conflictos y alertas

1. **«8 bits» en el pie**: el glosario de `D-17` es de anglicismos; *bit* es término técnico y
   no figura, pero conviene que `voz.test.ts` lo confirme al correr. Alternativa: «efectos de
   cuadro y onda cuadrada» (peor). El usuario pidió «8 bits» textual.
2. **«Matamarcianos» no es marca**; *Space Invaders* sí, y no aparece en ninguna cadena.
3. **Sin voz del Indio**: ningún texto de la partida dice «yo» como la banda, y los versos
   quedan como citas con tema nombrado en el pie.
4. **Orden de las oleadas**: la de Buscapina (5 bichos) como primera es la más pesada; la
   dificultad se decide en `US-XX`, no acá. Si Alien Duce abre, se corre el §3 sin tocar títulos.
5. **Fuente de los títulos de oleada**: 4 de 7 son versos con la ortografía del corpus
   corregida (tildes, comas); *Patricio Rey Fan* escribe todas esas letras.

## 7. Textos agregados en la construcción (`FIND-174`)

El hilo principal escribió siete textos en `src/lib/invaders/copy.ts` sin pasar por este
documento (`REV-25`). Se leen con `.claude/rules/voz-ricotera.md`: todos son registro 3 (el que
rotula), así que van secos, sin imagen, sin suspensivos, sin exclamación, con voseo donde le
hablan a quien juega. Ninguno canta, así que el techo de ocho palabras no los toca. Los siete
**quedan tal cual**:

| Clave | Texto | Por qué queda |
|---|---|---|
| `PORTADA.dedo` | `Arrastrá el dedo en la tira para moverte. Mientras lo tenés apoyado, disparás.` | Instrucción con voseo, dos frases cortas, dice qué hacer y se calla (`D-17`, 3.1). |
| `MARCADOR.vidas` | `Vidas` | Rótulo seco, una palabra, sin anglicismo. |
| `MARCADOR.puntos` | `Puntos` | Ídem. |
| `MARCADOR.oleadaRotulo` | `Oleada` | Ídem; es la palabra del §3, no una inventada. |
| `SELLOS.sigue` | `Sigue la partida.` | Lo oye el lector de pantalla: es un hecho en indicativo, no un botón, así que no pide voseo. Corto y sin adorno. |
| `SELLOS.tira` | `Tira de mando: arrastrá para moverte, apoyá para disparar` | El `aria-label` nombra la pieza y dice los dos gestos; voseo en ambos. Sin punto final, como todo `aria-label`. |
| `AREA` | `El juego: una formación de bichos que baja de a pasos y la nave abajo, sobre la vereda.` | Describe lo que hay en el lienzo para quien no lo ve. «Vereda» es un objeto concreto de la escena, no psicodelia ni arenga. Es larga, pero es descripción, no verso. |

Pendiente de máquina, no de oído: que `voz.test.ts` confirme que ninguno cae en el glosario de
`D-17`.

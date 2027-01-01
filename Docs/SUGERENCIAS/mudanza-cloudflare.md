# La mudanza a Cloudflare, sin que el sitio se caiga (`D-132`)

- **Fecha:** 2026-12-30. Reemplaza al plan del 2026-12-21, que quedó sin integrar.
- **Pedido del usuario, textual:** *"Si ademas probablemente nos bajemos del plan pro de vercel, comenza a
  mudarlo, es importante no que no se cuelgue nunca"*.
- **La regla de todo el corte:** en cada momento hay un hosting que responde, y ningún paso depende de que
  el DNS se propague a tiempo.

## 1. Lo que ya está

El mismo código anda en los dos hostings. La prueba está en
https://fichin-ricotero-prueba.santiagocanedo123.workers.dev (con `noindex`), y el 2026-12-30 se comparó:

- los 2.901 archivos del build, uno por uno: idénticos;
- las 192 páginas del `sitemap.xml` en vivo: todas responden;
- el audio de `/suena/` pedido por pedazos: 206, con los bytes exactos al principio, en el medio y al final;
- adelantar un tema entero en un navegador de escritorio: anda.

**Probado en Safari de iPhone simulado** (sección 4). Queda para un teléfono de verdad la llave de silencio y el ícono en la pantalla de inicio.

| Pieza | Para qué |
|---|---|
| `wrangler.jsonc` | El Worker con los archivos de `dist/`. Los estáticos son gratis y sin tope |
| `src/cloudflare/audio.ts` | La puerta `/suena/`: Cloudflare contesta el archivo entero aunque le pidan un pedazo, y Safari necesita el pedazo |
| `rutas-de-audio.ts` | `paraEtiqueta()` manda cada `<audio>` por la puerta. Si falla, `cuidarPuerta()` sigue por `/audio/` |
| `corto.ts` | Los recortes (rocola y «Ponelos en fila») se bajan enteros de `/audio/` y suenan desde la memoria, sin gastar cupo. Si la bajada falla, van por la puerta |
| `public/_headers` | La caché. `mudanza.test.ts` falla si difiere de `vercel.json` |
| `404.astro` | En Cloudflare no hay una página de error por defecto |

## 2. El corte

Nadie publica ni integra nada entre los pasos 5 y 8: los dos hostings tienen que servir el mismo commit.

1. **Integrar esta rama a `main`.** En Vercel no cambia nada para la gente: `vercel.json` ya conoce `/suena/`.
2. **Publicar el Worker definitivo.** Se cambia `name` a `fichin-ricotero` en `wrangler.jsonc` y se conecta
   *Workers Builds* al repositorio (build `npm run build`, deploy `npx wrangler deploy`). La autorización de
   GitHub la da el usuario. Una versión nueva puede tardar unos minutos en verse en todos lados: en la prueba,
   recién publicada, algunas páginas nuevas dieron 404. Por eso se publica y se compara **antes** de darle tráfico.
3. **Dar de alta la zona** `fichinricotero.com.ar` en la cuenta propia, plan gratis, **con todo en «DNS only»**
   (nube gris) y los mismos registros de Vercel, comparados a mano uno por uno:

   | Nombre | Tipo | Valor |
   |---|---|---|
   | raíz | A | los dos que da Vercel (el 30/12: `216.150.16.193` y `216.150.1.1`) |
   | `www` | A | los dos que da Vercel (el 30/12: `216.150.16.1` y `216.150.16.65`) |
   | raíz | TXT | `google-site-verification=…`, copiado del DNS actual. **No se borra nunca** |
   | `_vercel` | TXT | los tres `vc-domain-verify=…` |
   | raíz | CAA | `letsencrypt.org`, `pki.goog`, `sectigo.com`. Cloudflare suma los suyos solo |

   Las direcciones de Vercel rotan: se copian las que muestre su panel ese día. No hay MX ni DNSSEC.
   *SSL/TLS* va en **Full (strict)**.
4. **El usuario cambia la delegación en NIC** a los dos servidores que asigne Cloudflare. No se nota: los dos
   DNS contestan lo mismo y todo sigue yendo a Vercel. La zona de Vercel **no se toca**.
5. **Esperar** a que la zona figure *Active*, el certificado *Universal* figure *Active* (hasta 24 horas) y
   pasen 48 horas del cambio en NIC (el TTL de los NS es de 24).
6. **Poner el Worker delante de Vercel.** Primero la ruta `www.fichinricotero.com.ar/*` → `fichin-ricotero`,
   después la nube naranja en `www`. Los registros A siguen apuntando a Vercel, detrás.
   Va un día tranquilo: no a la hora de un reel.
7. **Verificar en el momento** con la comparación de la sección 1, ahora sobre `www`. Después la raíz: una
   regla de redirección con 308 a `www` (conservando ruta y parámetros) y la nube naranja.
8. **Prender Cloudflare Web Analytics** en la zona. Los scripts de Vercel no van en el build de Cloudflare
   (`EN_CLOUDFLARE`). El historial de Vercel no se pasa.

**Fecha:** la delegación del 2 al 4 de enero, y el paso 6 dos días después, lejos de los reels del 6 y el 7
a las 21. El ciclo de Vercel cierra el 10.

## 3. Volver atrás

| Si falla | Se hace | Tarda |
|---|---|---|
| Algo después del paso 6 | Sacar la ruta del Worker: responde Vercel, que está detrás | segundos |
| Cloudflare entero | En NIC, volver a `ns1/ns2.vercel-dns.com` | horas, por la propagación |

**Vercel queda prendido y en Pro por lo menos una semana después del paso 6.** En Hobby el consumo que tenía el
Fichín pasa los topes y el sitio se pausa: bajarse antes es la única forma segura de cortarlo. Recién después,
y con un OK por cada cosa, se pasa la ruta a *Custom Domain*, se baja el plan y se borra el proyecto.

## 4. La prueba en el iPhone

**Hecha el 2026-12-31 en el simulador de Apple** (iOS 18.6 y 26.2), con Safari, toques reales y la dirección de
prueba. Los controles dan bien: sin toque Safari frena el audio (`NotAllowedError`) y con un toque suena.

| Suena en los dos | Cómo |
|---|---|
| «Ponelos en fila», «Armá tu recital», bestiario | desde la memoria, con un toque |
| «En vivo» | con la bajada demorada 3 segundos, y la lista pasa sola de un tema al otro |
| «Adiviná el tema» | el fragmento, por Web Audio |
| Tema entero (`gualicho`) | por `/suena/`, y se adelanta al 60 % |
| «Último bondi a Finisterre» | la música, por `/suena/` |
| «Ponelos en fila» sin conexión | con lo bajado y la red cortada |

El tema entero se probó en un botón aparte: solo tres temas lo tienen (`alien-duce`, `gualicho` y
`un-pacman-en-el-savoy`), así que al revelar casi nunca aparece.

La prueba vive en la rama `prueba-iphone`, que no se integra. Corre en las Mac de GitHub con cada subida a esa rama.

**Lo que un simulador no puede decir**, y queda para el primero que tenga un iPhone a mano:

1. Con la llave de silencio puesta, que «Ponelos en fila» suene igual.
2. `/llevatelo/`: ponerlo en la pantalla de inicio, bajar los juegos desde ahí y jugar en modo avión.

## 5. Lo que hay que mirar después

- **Los 100.000 pedidos por día** del plan gratis cuentan solo `/suena/`, y se comparten con lo demás de la
  cuenta. Vercel no muestra el total de audio, así que es una estimación (2026-12-30, con las vistas de cada juego y
  los pedidos de «Gualicho»). Los recortes, casi dos tercios del total, ya no pasan por ahí:

  | Pedidos a `/suena/` por día | Tranquilo (11.500 vistas) | 29/12 (35.000) | Pico, 17/12 (114.410) |
  |---|---|---|---|
  | Con los recortes por la puerta | 13.000 a 30.000 | 40.000 a 93.000 | 129.000 a 300.000 |
  | Como quedó | 5.000 a 11.000 | 14.000 a 33.000 | 46.000 a 106.000 |

  El extremo alto del pico se pasa apenas. El respaldo es Workers Paid: 5 dólares por mes, 10 millones de pedidos.
  Las vistas del panel desde el 19/12 van por diez (`analitica.ts` mide una de cada diez). Si se pasa, ese audio da 429 y el sitio sigue por `/audio/`:
  se pierde un intento, y en iPhone puede no sonar hasta la medianoche UTC. Se mira el panel los primeros días.
- **Las condiciones de Cloudflare** permiten limitar un sitio gratis que sirva sobre todo audio. Son unos
  320 GB en veinte días, con audio en el medio. Si avisan, el audio pasa a R2.
- **Los otros proyectos del equipo Pro** (torneofc, costa-gijon, viaje-compartido): si se baja el plan no
  entran en Hobby como están: del 10 al 30/12 el equipo procesó unas 12.000 imágenes (tope: 5.000 por mes) y usó 3 de las
  4 horas de procesador. Se achican o se mudan antes. Falta confirmar si Hobby permite uso comercial.
- **Al cerrar:** reescribir `BAJAR-EL-SITIO.md`, la línea de hosting de `CLAUDE.md` y `codigo-juegos.md`, y
  sacar `vercel.json`, `@vercel/analytics` y `VERCEL_ENV`.

# DIF-01 — Las cuentas, el perfil y la cola

> Consume: `D-81`, `D-60` (el nombre), `D-14` (la postura), `RES-400` … `RES-408` (`INV-400`).
> Dueño: `difusion`. Las cuentas las abre el usuario: Claude no crea cuentas ni escribe
> contraseñas.

## Los nombres

| Red | Usuario | Nombre visible |
|---|---|---|
| Instagram | `@fichinricotero` (confirmado por el usuario, 2026-12-17) | Fichín Ricotero |
| X | **sin cuenta propia**: se postea desde la cuenta personal del usuario | — |

Es el dominio sin el punto, así alcanza con acordarse de uno.

**Cambio del 2026-12-17, decisión del usuario:** *"en tw voy a usar mi cuenta personal para subir cosas, que ya fue la
que quedó relacionada al juego, y mandar a seguir a la cuenta de instagram"*. Instagram es la única cuenta del sitio. En
X no se abre `@fichinricotero`. **Los enlaces van siempre al fichín**, desde las dos redes, nunca a otra página (el
usuario, el mismo día: *"la idea es siempre mandar al fichín, no a otra página"*). Cuando un texto de X invita a seguir el
Instagram, lo nombra sin arroba ni enlace (`Seguilo en Instagram: fichinricotero.`, como `DIF-32`): en X,
`@fichinricotero` sería un enlace a una cuenta de X con ese nombre, que no es la nuestra. Lo de
abajo sobre la bio, el banner y Buffer para X queda como historia: X no tiene perfil del sitio que armar.

## El perfil

**Foto:** `public/redes/perfil.jpg`, la ficha del fichín (`DIF-04`): un canto de bronce acuñado con la
FR coronada (`D-82`). Las dos redes la recortan en círculo y la ficha es un círculo. **Banner de X:**
`public/redes/banner-x.jpg`, la marquesina del mueble con el nombre y el INSERT COIN tachado; abajo a la
izquierda queda libre, que ahí X pone la foto. Las dos se vuelven a imprimir con `npm run redes -- perfil`
si cambia la marca. (Hasta el 2026-11-17 eran la FR redonda sola y la marca con el nombre; están en el
historial de git.)

**Bio de Instagram y de X** (topes 150 y 160): desde `DIF-03` la manda
`Docs/DIFUSION/salida.json`, que la valida contra los topes. Habla como la máquina (`DIF-04`):

```
Juego libre: sin ficha y sin cuenta. Juegos sobre Patricio Rey y sus Redonditos de Ricota, desde el teléfono. Sitio de fans.
```

El día que salen las cuentas y en qué orden se publica todo está en `DIF-03`.

**Enlace:** `https://fichinricotero.com.ar` en los dos.

Cuenta de Instagram **profesional, tipo creador** (es gratis y no pide página de
Facebook): sin eso no se puede programar desde afuera (`RES-401`, `RES-408`).

## La cola: Buffer, plan gratis

Por qué Buffer y no otra está en `D-81`. Lo que importa para operar:

- Plan gratis: **3 canales y 10 posteos en cola por canal**; el lugar se libera cuando sale
  (`RES-402`). Con tres posteos por semana (`DIF-02`) la cola cubre tres semanas.
- La API es gratis también: una clave personal, 250 pedidos por día (`RES-407`).
- X en el plan gratis **no está confirmado** (`RES-402`). Si al conectar X lo pide pago, el
  camino B está en `D-81`.

## Paso a paso (lo hace el usuario, una sola vez)

1. **Instagram.** Abrí la cuenta con el usuario de arriba. En Configuración → Tipo de
   cuenta, pasala a **profesional → creador**, categoría "Sitio web de entretenimiento" o
   parecida. Cargá foto, bio y enlace.
2. **X.** Abrí la cuenta con el usuario de arriba. Cargá foto, banner, bio y enlace.
3. **Buffer.** Abrí una cuenta en buffer.com (plan Free). Conectá los dos canales:
   Instagram (con login de Instagram) y X.
4. **La clave.** En https://publish.buffer.com/settings/api generá una clave y pegala en
   el archivo `.env` de la raíz del repo, en una línea:
   `BUFFER_API_KEY=...`. El `.env` no se sube (está en `.gitignore`), y Claude no lo lee.
5. Avisale a Claude. Corre `npm run redes -- canales` para ver que aparezcan los dos.

Después de eso, cada semana es `/redes`.

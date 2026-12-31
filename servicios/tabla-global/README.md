# La tabla de todos (`D-104`)

Un Worker de Cloudflare con una base D1 que guarda los diez mejores de «Adiviná el tema» entre
toda la gente. El sitio sigue siendo estático en Vercel: si esto se cae, el juego anda igual y
cada aparato conserva su propia tabla (`records.ts`).

- **Dónde:** `https://fichin-tabla.santiagocanedo123.workers.dev` (la constante es
  `URL_TABLA_GLOBAL`, en `src/lib/tema/global.ts`).
- **Cuenta:** la de Cloudflare del usuario, plan gratis (no la de Onda Data). Worker `fichin-tabla`, base
  D1 `fichin-tabla`.
- **Las reglas** (quién entra, cómo se cuenta, cómo se defiende sin cuentas) están en
  `src/lib/tema/global.ts` y las prueba `src/lib/tema/global.test.ts`, Worker incluido, contra
  una SQLite en memoria.

## Cuándo hay que volver a desplegar

Cuando cambia `src/lib/tema/global.ts`, `escalera.ts`, este Worker, **o cuando entra o sale un
tema con audio**: el Worker sabe qué temas hay por `src/pozo.json`, y
`global.test.ts` falla si quedó viejo.

```
node scripts/tabla-global.mjs pozo
npx wrangler deploy --config servicios/tabla-global/wrangler.toml
```

`wrangler` pide entrar a la cuenta de Cloudflare la primera vez. La base se creó una sola vez
con `schema.sql`.

## Borrar una marca

Si alguien anota basura (letras feas, una trampa que pasó), se borra a mano:

```
npx wrangler d1 execute fichin-tabla --remote --command "DELETE FROM marcas WHERE iniciales = 'XXX'"
```

## Bajarlo

`npx wrangler delete --config servicios/tabla-global/wrangler.toml` y la base desde el panel. El
juego deja de mostrar la tabla de todos y sigue con la del aparato.

-- La tabla de todos de «Adiviná el tema» (`D-104`). Se aplica una vez sobre la base vacía.
-- Sin datos de nadie: ni IP, ni cuenta, ni navegador. Solo tres letras, puntos y tiempo.

-- Una vuelta abierta: el pozo, los cuatro temas y cuándo arrancó, en el reloj del servidor.
CREATE TABLE IF NOT EXISTS vueltas (
  id TEXT PRIMARY KEY,
  pozo TEXT NOT NULL,
  temas TEXT NOT NULL,
  arranque INTEGER NOT NULL,
  cerrada INTEGER NOT NULL DEFAULT 0
);

-- Una marca: la vuelta cerrada, con el mismo id (es el secreto para cambiar las letras).
CREATE TABLE IF NOT EXISTS marcas (
  id TEXT PRIMARY KEY,
  pozo TEXT NOT NULL,
  iniciales TEXT NOT NULL,
  puntos INTEGER NOT NULL,
  ms INTEGER NOT NULL,
  aciertos INTEGER NOT NULL,
  cuando INTEGER NOT NULL
);

-- El orden de la tabla: más puntos, menos tiempo, más vieja (la regla de `records.ts`).
CREATE INDEX IF NOT EXISTS marcas_orden ON marcas (pozo, puntos DESC, ms ASC, cuando ASC);
CREATE INDEX IF NOT EXISTS vueltas_arranque ON vueltas (arranque);

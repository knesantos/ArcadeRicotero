/** Lo que dicen las tres pantallas de Letras y acordes. */

/* La mano: cómo se hace un acorde. */
export const CERRAR = 'Cerrá el acorde';
export const LEYENDA = '1 índice · 2 mayor · 3 anular · 4 meñique · ✕ no se toca · ○ al aire. Tocá un dibujo y suena.';
export const TODOS_LOS_ACORDES = 'Acordes del tema. Tocá uno para ver cómo se hace';

export const variantes = (n: number): string => (n === 1 ? 'Una manera' : `${n} maneras`);
export const oirVariante = (donde: string, dedos: string): string => `Escuchalo. ${donde}: ${dedos}`;
export const verAcorde = (nombre: string): string => `Mirá cómo se hace ${nombre}`;

/* La ficha de un tema. */
export const TEMA = {
  tono: 'Tono',
  bajaMedio: 'Bajá medio tono',
  subiMedio: 'Subí medio tono',
  volverAlDisco: 'Volvé al tono del disco',
  bajaSolo: 'Que baje solo',
  frena: 'Frená',
  masLento: 'Más lento',
  masRapido: 'Más rápido',
  achica: 'Achicá la letra',
  agranda: 'Agrandá la letra',
  suma: 'Al cancionero',
  sumado: '✔ Cancionero',
  sumar: 'Sumalo a tu cancionero',
  tablatura: 'Tablatura',
  conTablatura: '✔ Tablatura',
  anterior: 'Antes, en el disco',
  siguiente: 'Después, en el disco',
} as const;

/** La ficha del capo: el traste, y para qué. */
export const CAPO = { facil: 'más fácil', puesto: '✔ puesto' } as const;
export const capoEn = (traste: number): string => `Capo ${traste}`;
export const ponerCapo = (traste: number): string => `Más fácil, con capo en el traste ${traste}`;
export const armaloCon = (n: number): string => (n === 1 ? 'Armalo con 1 tema' : `Armalo con ${n} temas`);

/* El índice y el armador comparten la búsqueda. */
export const BUSCAR = {
  rotulo: 'Buscá un tema',
  ayuda: 'Título o verso',
  limpia: 'Borrá lo que escribiste',
  nada: 'No hay ningún tema con eso.',
  sinCejilla: 'Sin cejilla',
} as const;

export const encontrados = (n: number): string => (n === 1 ? '1 tema' : `${n} temas`);
export const cuantosAcordes = (n: number): string => (n === 1 ? '1 acorde' : `${n} acordes`);

export const ARMADOR = {
  arma: 'Armalo',
  juntando: 'Juntando los temas',
  vacia: 'Vaciá',
  todo: 'Todos',
  ninguno: 'Marcá los que quieras',
  fallo: 'No salió. Probá de nuevo.',
} as const;

export const elegidos = (n: number): string => (n === 0 ? ARMADOR.ninguno : n === 1 ? '1 elegido' : `${n} elegidos`);
export const todoEl = (disco: string): string => `Todos los de ${disco}`;
export const LISTO = 'Está en tus descargas';

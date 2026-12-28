/** Lo que dice la pantalla de un tema cuando muestra cómo se hace un acorde. */

export const CERRAR = 'Cerrá el acorde';
export const LEYENDA = '1 índice · 2 mayor · 3 anular · 4 meñique · ✕ no se toca · ○ al aire';
export const TODOS_LOS_ACORDES = 'Acordes del tema. Tocá uno para ver cómo se hace';

export const variantes = (n: number): string => (n === 1 ? 'Una manera' : `${n} maneras`);
export const verAcorde = (nombre: string): string => `Mirá cómo se hace ${nombre}`;

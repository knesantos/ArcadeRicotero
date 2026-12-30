/**
 * Las tintas de "Un pacman en el Savoy" (`D-119`): los nombres, nunca los valores.
 *
 * Los valores viven en `tokens.css` con el prefijo `--sv-` (`diseno-marca.md`). `dibujo.test.ts`
 * mira las dos puntas: que cada nombre tenga su token y que no haya un token que nadie use.
 */

/** Los siete pisos, de abajo para arriba. Cada uno viste su papel, su moldura y su suelo. */
export const PISOS = ['hall', 'salon', 'cocina', 'casino', 'habitaciones', 'galeria', 'azotea'] as const;
export type IdPiso = (typeof PISOS)[number];

const DEL_HOTEL = PISOS.flatMap((p) => [`papel-${p}`, `mota-${p}`, `borde-${p}`, `suelo-${p}`, `raya-${p}`] as const);

export const TINTAS = [
  ...DEL_HOTEL,
  'pac', 'pac-sombra',
  'gorra', 'gorra-luz', 'gorra-sombra',
  'ricota', 'ricota-sombra',
  'vidrio', 'iris', 'iris-luz',
  'sermon', 'sermon-sombra',
  'ladrido', 'ladrido-sombra',
  'rayo', 'rayo-sombra',
  'risa', 'risa-sombra',
  'rubia', 'rubia-sombra',
  'susto', 'susto-sombra', 'susto-cara', 'susto-claro',
  'mono', 'mono-cara',
  'piel', 'piel-sombra', 'pelo', 'pelo-luz', 'cana',
  'blanco', 'gris', 'gris-sombra', 'negro',
  'rojo', 'rojo-sombra',
  'oro', 'oro-sombra',
  'madera', 'madera-luz',
  'verde', 'azul', 'violeta',
  'noche', 'luna', 'lluvia',
] as const;

export type Tinta = (typeof TINTAS)[number];
export const PREFIJO = '--sv-';
export type Paleta = Readonly<Record<Tinta, string>>;

/** Lee las tintas de la hoja. `null` si falta una: a medio pintar es peor que no arrancar. */
export function leerPaleta(valorDe: (nombre: string) => string): Paleta | null {
  const paleta: Partial<Record<Tinta, string>> = {};
  for (const t of TINTAS) {
    const valor = valorDe(PREFIJO + t).trim();
    if (!valor) return null;
    paleta[t] = valor;
  }
  return paleta as Paleta;
}

/**
 * El remolino de "Adiviná la tapa" (`modos.ts`): retuerce una imagen RGBA alrededor de su
 * centro. Puro, sin DOM: la isla le pasa los píxeles de un canvas y pinta lo que vuelve.
 *
 * Cada píxel de salida busca su origen girado `fuerza · (1 − r/R)` radianes, con `R` la
 * media diagonal: el centro gira entero, la esquina nada, y en el medio el dibujo se estira
 * en espiral. Cada píxel promedia cuatro muestras bilineales: cerca del borde la espiral es
 * más fina que un píxel, y con una sola muestra salía moteada.
 */
const SUBMUESTRAS = [-0.25, 0.25] as const;

export function retorcer(
  origen: Uint8ClampedArray,
  ancho: number,
  alto: number,
  fuerza: number,
): Uint8ClampedArray {
  if (fuerza === 0) return origen.slice();
  const salida = new Uint8ClampedArray(origen.length);
  const cx = (ancho - 1) / 2;
  const cy = (alto - 1) / 2;
  const radio = Math.hypot(cx, cy) || 1;
  const suma = [0, 0, 0, 0];
  for (let y = 0; y < alto; y++) {
    for (let x = 0; x < ancho; x++) {
      suma.fill(0);
      for (const my of SUBMUESTRAS) {
        for (const mx of SUBMUESTRAS) {
          const dx = x + mx - cx;
          const dy = y + my - cy;
          const giro = fuerza * Math.max(0, 1 - Math.hypot(dx, dy) / radio);
          const cos = Math.cos(giro);
          const sen = Math.sin(giro);
          const sx = Math.min(ancho - 1, Math.max(0, cx + dx * cos - dy * sen));
          const sy = Math.min(alto - 1, Math.max(0, cy + dx * sen + dy * cos));
          const x0 = Math.floor(sx);
          const y0 = Math.floor(sy);
          const x1 = Math.min(ancho - 1, x0 + 1);
          const y1 = Math.min(alto - 1, y0 + 1);
          const fx = sx - x0;
          const fy = sy - y0;
          for (let c = 0; c < 4; c++) {
            const a = origen[(y0 * ancho + x0) * 4 + c]!;
            const b = origen[(y0 * ancho + x1) * 4 + c]!;
            const d = origen[(y1 * ancho + x0) * 4 + c]!;
            const e = origen[(y1 * ancho + x1) * 4 + c]!;
            suma[c]! += (a * (1 - fx) + b * fx) * (1 - fy) + (d * (1 - fx) + e * fx) * fy;
          }
        }
      }
      const o = (y * ancho + x) * 4;
      for (let c = 0; c < 4; c++) salida[o + c] = suma[c]! / 4;
    }
  }
  return salida;
}

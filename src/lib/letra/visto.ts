/**
 * Con qué se anota un verso en la memoria del teléfono (`D-111`, `D-113`).
 *
 * No es el id: `CL-045` es posicional y una regeneración del banco lo corre, y entonces el
 * teléfono recordaría otro verso. El tema con la palabra y su renglón no se mueve.
 *
 * Módulo hoja: lo lee la isla (`islas.test.ts`).
 */
export const llaveDeVisto = (item: {
  readonly tema: { readonly slug: string };
  readonly hueco: { readonly antes: string; readonly respuesta: string; readonly despues: string };
}): string => `${item.tema.slug}|${item.hueco.antes}|${item.hueco.respuesta}|${item.hueco.despues}`;

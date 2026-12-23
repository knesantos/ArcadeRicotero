/**
 * Errores de tipeo y sílabas que la fuente partió para acomodar los acordes (`D-113`, `D-114`).
 * Se corrigen al armar los bancos; `cancionero.json` queda como vino. Lo que no se sabe cómo se
 * canta no va acá: va a `VERSOS_COMIDOS`, afuera de los dos juegos.
 */
export const CORRECCIONES: readonly (readonly [string, string])[] = [
  ['in des crip ti bles', 'indescriptibles'],
  ['tru cos de pla cer', 'trucos de placer'],
  ['tiem - po', 'tiempo'],
  ['cere-bro', 'cerebro'],
  ['Me est  por', 'Me estoy por'],
  ['del qeu ', 'del que '],
  ['depronto', 'de pronto'],
  ['S, de alguien', 'Sé de alguien'],
  ['Se de alguien', 'Sé de alguien'],
  ['Aquí¡ y allá', 'Aquí y allá'],
  ['aquí¡ y allá', 'aquí y allá'],
  ['cromo-ñiquel', 'cromo-níquel'],
  ['saharalies', 'saharauíes'],
  ['¿Comó te vá en estos dias?', '¿Cómo te va en estos días?'],
];

export const corregirTipeo = (texto: string): string =>
  CORRECCIONES.reduce((t, [mal, bien]) => t.replaceAll(mal, bien), texto);

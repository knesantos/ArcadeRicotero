/**
 * Tipos y carga del banco de "adivinar la tapa". Implementa `CTR-05`
 * (`Docs/ARQ/ARQ-schema-adivinar-tapa.md`, v3 desde `D-115`) y la historia `US-04`.
 *
 * Es hermano de `src/lib/quiz/banco.ts` y hace lo mismo: pone tipos sobre el JSON y
 * saca del payload lo que el jugador no tiene que ver. Lo que cambia es que acá la
 * pregunta **es una imagen**, y eso trae dos cuidados propios:
 *
 *  1. **El crédito viaja siempre.** `D-21` y `D-04` no admiten una tapa en pantalla sin
 *     nombrar a Rocambole. Acá se hace imposible de olvidar: si un ítem no trae crédito,
 *     el banco no carga y el build se cae.
 *  2. **La edición no se inventa.** Un ítem cuya auditoría (`RES-44`) quedó en
 *     "no determinable" no puede ser la respuesta correcta. Si el archivo es un CD
 *     yanqui del 93 y la respuesta dice LP argentino del 86, el juego le marca error
 *     justo al que se sabe el disco — que es lo único que este proyecto dejó estricto.
 *
 * El armado de la ronda no vive acá: se reusa el de `../quiz/ronda.ts`, que ya
 * implementa `BR-01` y el barajado de opciones. Copiarlo sería copiar el defecto que
 * ese archivo arregla.
 */

import type { Dificultad } from '../quiz/banco.ts';

export type Estado = 'borrador' | 'listo' | 'retirado';
export type Auditoria =
  | 'original confirmada'
  | 'reedicion confirmada'
  | 'coincide con la original, sin marcador que lo pruebe'
  | 'no determinable';

/**
 * La auditoría que **impide** que un archivo sea la respuesta correcta (`RES-44`).
 *
 * Es una sola: `no determinable`. Si no se pudo determinar qué es la imagen, no se puede
 * afirmar nada sobre ella, y una respuesta que el juego premia es una afirmación.
 *
 * **Una reedición sí sirve, y conviene decir por qué**, porque la primera versión de este
 * archivo la rechazaba y estaba de más. `RES-44` no dice que una reedición esté vetada:
 * dice que no sirve *cuando la pregunta dependería de la edición*. Acá la pregunta es de
 * qué disco es la tapa, y la tapa de una reedición sigue siendo la de ese disco. Además el
 * schema obliga a declarar `edicion`, y la pantalla la muestra al revelar: el jugador se
 * entera de qué está mirando.
 *
 * **Lo que este chequeo NO puede ver, y hay que saberlo.** El caso que de verdad rompe el
 * juego no es una reedición: es una imagen que **no es el arte de ese disco** — el frontal
 * de *La mosca y la sopa* resultó un rediseño con una foto de recital (`RES-44`), y bajo el
 * enum de `CTR-05` eso se anota igual que una reedición legítima. El enum no distingue las
 * dos cosas. Hoy el riesgo está cerrado por otro lado —`scripts/generar-tapas.mjs` ya no
 * genera nada desde ese frontal— pero cerrarlo de verdad pide un campo nuevo en el
 * contrato. Pedido dejado a `arquitectura`.
 */
const VETADAS_COMO_CORRECTA: readonly Auditoria[] = ['no determinable'];

export interface Credito {
  readonly autor: string;
  readonly origen?: string;
}

/** Un recorte de la tapa (`CTR-05` v3, `D-115`): cada partida sale uno. */
export interface EncuadreCrudo {
  readonly archivo: string;
  /** Dónde cae y cuánto ocupa, en fracciones de la tapa. Con esto lo imprime el generador. */
  readonly centro: readonly [number, number];
  readonly lado: number;
  /**
   * Qué se ve en el recorte, para quien no lo ve (`T-534`). Es el `alt` de la imagen mientras
   * se juega: no nombra ningún disco. Obligatoria en un ítem `listo`.
   */
  readonly descripcion?: string;
}

export interface ImagenCruda {
  readonly disco: string;
  readonly edicion: string;
  readonly auditoria: Auditoria;
  readonly credito: Credito;
  readonly encuadres: readonly EncuadreCrudo[];
}

export interface RotuloCrudo {
  readonly tipo: 'leyenda' | 'testimonio';
  readonly texto: string;
}

export interface ItemCrudo {
  readonly id: string;
  readonly us: readonly string[];
  readonly dificultad: Dificultad;
  readonly imagen: ImagenCruda;
  /** Los discos que más se confunden con este, del que más al que menos (`sorteo.ts`). */
  readonly parecidos: readonly string[];
  readonly explicacion?: string;
  readonly rotulo?: RotuloCrudo;
  readonly fuentes: readonly string[];
  readonly sensibleA: readonly string[];
  readonly estado: Estado;
  /** Nota de trabajo de `contenido`. Interna: no viaja al cliente. */
  readonly notaInterna?: string;
}

export interface BancoCrudo {
  readonly contrato: string;
  readonly contratoVersion: number;
  readonly juego: string;
  readonly actualizado: string;
  readonly items: readonly ItemCrudo[];
}

export interface Encuadre {
  readonly ruta: string;
  readonly centro: readonly [number, number];
  readonly lado: number;
  /** El `alt` del recorte mientras se juega. Nunca nombra el disco. */
  readonly descripcion: string;
}

export interface Imagen {
  readonly disco: string;
  readonly edicion: string;
  readonly credito: Credito;
  readonly encuadres: readonly Encuadre[];
}

/** Lo que efectivamente viaja al navegador. Sin notas internas. */
export interface Item {
  readonly id: string;
  readonly dificultad: Dificultad;
  readonly imagen: Imagen;
  readonly parecidos: readonly string[];
  readonly explicacion?: string;
  readonly rotulo?: RotuloCrudo;
}

export class BancoInvalido extends Error {}

/** Los recortes los imprime `scripts/generar-tapas.mjs` en `public/tapas/detalle/` (`D-21`, `UX-04`). */
export function rutaImagen(archivo: string): string {
  return `/tapas/detalle/${archivo}.jpg`;
}

/** Quita del ítem todo lo que el jugador no tiene que ver. */
export function aPayload(item: ItemCrudo): Item {
  return {
    id: item.id,
    dificultad: item.dificultad,
    imagen: {
      disco: item.imagen.disco,
      edicion: item.imagen.edicion,
      credito: item.imagen.credito,
      encuadres: item.imagen.encuadres.map((e) => ({
        ruta: rutaImagen(e.archivo),
        centro: e.centro,
        lado: e.lado,
        descripcion: e.descripcion ?? '',
      })),
    },
    parecidos: item.parecidos,
    ...(item.explicacion ? { explicacion: item.explicacion } : {}),
    ...(item.rotulo ? { rotulo: item.rotulo } : {}),
  };
}

/** Los diez títulos, para que ninguna descripción nombre un disco, sea o no opción del ítem. */
export const TITULOS_DE_DISCO: readonly string[] = [
  'Gulp!',
  'Oktubre',
  'Un baión para el ojo idiota',
  '¡Bang! ¡Bang!... Estás liquidado',
  'La mosca y la sopa',
  'Lobo suelto',
  'Cordero atado',
  'Luzbelito',
  'Último bondi a Finisterre',
  'Momo Sampler',
];

/** Palabras de un título que no delatan nada: artículos y preposiciones. */
const VACIAS = new Set(['a', 'el', 'la', 'las', 'los', 'para', 'un', 'una', 'y']);

/** Minúsculas, sin tildes y sin signos: así "¡Bang!" y "bang" son la misma palabra. */
function palabras(texto: string): string[] {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z0-9ñ]+/)
    .filter(Boolean);
}

/**
 * Lo que una descripción del recorte regala (`T-534`). Devuelve la lista de fugas; vacía si
 * no hay ninguna.
 *
 * Dos reglas, porque hay dos maneras de contar la respuesta:
 *
 *  1. **El título entero de cualquiera de los diez discos**, esté o no entre las opciones.
 *  2. **Una palabra con peso del título de alguna de las cuatro opciones del ítem** —"lobo",
 *     "sopa", "bondi"—: describir un hocico como "de lobo" es elegir por el jugador. Se
 *     compara palabra entera: "ojos" no es "ojo", pero "ojo" sí, cuando el baión es opción.
 *
 * Lo que esto **no** puede ver: una descripción que cuenta la respuesta sin usar sus palabras
 * ("un animal que aúlla"). Eso lo audita quien lee, con esta regla como piso.
 */
export function fugasDeDescripcion(descripcion: string, opciones: readonly string[]): readonly string[] {
  const dichas = palabras(descripcion);
  const corrida = ` ${dichas.join(' ')} `;
  const fugas: string[] = [];
  for (const titulo of TITULOS_DE_DISCO) {
    if (corrida.includes(` ${palabras(titulo).join(' ')} `)) fugas.push(`el titulo "${titulo}"`);
  }
  const vistas = new Set(dichas);
  for (const opcion of opciones) {
    for (const p of palabras(opcion)) {
      if (!VACIAS.has(p) && vistas.has(p)) fugas.push(`"${p}", de "${opcion}"`);
    }
  }
  return [...new Set(fugas)];
}

/** Lo mínimo para que una descripción describa algo. El schema fija el mismo piso. */
export const DESCRIPCION_MIN = 30;

/**
 * Invariantes que el código necesita. Fallan ruidoso en build, no en la cara del jugador.
 *
 * Las dos últimas son las de este juego y no existen en el quiz: sin ellas, una tapa
 * puede llegar a pantalla sin firmar, o una edición sin confirmar puede terminar siendo
 * la respuesta que el juego premia.
 */
export function verificarInvariantes(items: readonly ItemCrudo[]): void {
  const vistos = new Set<string>();
  for (const it of items) {
    if (vistos.has(it.id)) throw new BancoInvalido(`id repetido: ${it.id}`);
    vistos.add(it.id);

    // Los distractores se sortean en cada partida y en las difíciles salen de acá (`D-115`).
    const parecidos = new Set(it.parecidos);
    if (parecidos.size < 3 || parecidos.size !== it.parecidos.length || parecidos.has(it.imagen.disco)) {
      throw new BancoInvalido(`${it.id}: hacen falta tres parecidos distintos, y distintos del disco`);
    }
    const desconocido = [it.imagen.disco, ...it.parecidos].find((t) => !TITULOS_DE_DISCO.includes(t));
    if (desconocido) throw new BancoInvalido(`${it.id}: "${desconocido}" no es uno de los diez discos`);
    // D-21 y D-04: ninguna tapa llega a pantalla sin nombrar a Rocambole.
    if (!it.imagen.credito?.autor?.trim()) {
      throw new BancoInvalido(`${it.id}: la imagen no trae credito y ninguna tapa se publica sin firmar`);
    }
    // D-21, lo unico estricto: la respuesta correcta tiene que ser correcta.
    if (VETADAS_COMO_CORRECTA.includes(it.imagen.auditoria)) {
      throw new BancoInvalido(
        `${it.id}: la imagen quedo como "${it.imagen.auditoria}" en RES-44 y no se puede afirmar nada sobre ella`,
      );
    }
    // El schema ya lo pide, pero acá importa por otro motivo: la edicion es lo que
    // vuelve honesta a una reedicion. Sin ella, el jugador no sabe que esta mirando.
    if (!it.imagen.edicion?.trim()) {
      throw new BancoInvalido(`${it.id}: la imagen no declara que edicion es`);
    }
    // `T-534`: cada recorte se describe, y ninguna descripcion cuenta la respuesta.
    // Va aca y no solo en el schema: `cargarBanco` es lo que corre el build.
    if (it.imagen.encuadres.length === 0) throw new BancoInvalido(`${it.id}: no tiene ningun recorte`);
    for (const e of it.imagen.encuadres) {
      const descripcion = e.descripcion?.trim() ?? '';
      if (it.estado === 'listo' && descripcion.length < DESCRIPCION_MIN) {
        throw new BancoInvalido(`${it.id}: el recorte ${e.archivo} no trae descripcion y no se puede jugar sin ver`);
      }
      // Cualquiera de los diez puede salir como opcion: se mira contra todos.
      const fugas = fugasDeDescripcion(descripcion, TITULOS_DE_DISCO);
      if (fugas.length > 0) {
        throw new BancoInvalido(`${it.id}: la descripcion de ${e.archivo} regala la respuesta: ${fugas.join('; ')}`);
      }
    }
    if (it.fuentes.length === 0) {
      throw new BancoInvalido(`${it.id}: no cita ninguna ficha`);
    }
  }
}

/**
 * Carga el banco y devuelve solo los ítems jugables.
 *
 * `borrador` y `retirado` no llegan al jugador: es el mismo mecanismo del quiz, que
 * permite retirar un ítem sin perderlo.
 */
export function cargarBanco(crudo: BancoCrudo): readonly Item[] {
  const jugables = crudo.items.filter((i) => i.estado === 'listo');
  verificarInvariantes(jugables);
  return jugables.map(aPayload);
}

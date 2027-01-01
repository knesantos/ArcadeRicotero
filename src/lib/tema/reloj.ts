/**
 * El reloj de "adiviná el tema" (`US-02`): cuánto tardaste en decidir.
 *
 * ## Por qué el juego mide tiempo, si ya puntúa
 *
 * El puntaje de `escalera.ts` mide **cuánto audio necesitaste**. Es la mitad del juego.
 * La otra mitad es lo que cualquiera cuenta cuando sale de una partida: *la saqué al
 * toque*. Eso no estaba escrito en ningún lado, y sin embargo es lo que se comparte.
 *
 * El pedido del usuario lo dice sin vueltas (2026-08-27): "más que el puntaje es
 * importante y divertido saber en cuánto tiempo y qué temas adivinó".
 *
 * ## Las tres reglas del reloj, y las tres tienen motivo
 *
 * **1. Corre callado.** No hay número subiendo en pantalla mientras se juega. Un
 * cronómetro a la vista convierte un juego de dos minutos en una prueba, y el que llega
 * sin idea ya tiene bastante — es la línea de los molinetes abiertos (`D-14`). Se mide
 * todo y se muestra recién al revelar, que es cuando el dato es premio y no presión.
 *
 * **2. Solo cuenta lo que se jugó de verdad.** El reloj para cuando la pestaña se
 * esconde (`pausar()` / `reanudar()`), así que atender el teléfono no arruina la vuelta.
 * Un número que castiga por vivir no lo quiere compartir nadie.
 *
 * **3. Solo cuenta el tema, no la ficha.** Arranca cuando el tema queda listo para
 * jugar y para cuando se cierra. Leer la revelación es gratis: el total del resultado es
 * la suma de los cuatro temas, no el reloj de pared de la vuelta entera.
 *
 * ## El formato es registro 3
 *
 * `.claude/rules/voz-ricotera.md` reparte el sitio en tres voces, y un tiempo es un
 * rótulo: dice qué hay adentro y se calla. Sin chiste, sin adorno, sin suspensivos.
 *
 * **La regla 1 se mantiene con la tabla de los diez (`records.ts`)**: el número sigue sin
 * correr a la vista mientras se adivina. Lo que creció es cómo se muestra al revelar y al final.
 */

/** Lo que devuelve el reloj al cerrar un tema. Milisegundos, sin redondear todavía. */
export type Milisegundos = number;

/**
 * Arriba de esto, el número deja de ser un dato y pasa a ser un accidente: alguien dejó
 * la pestaña abierta y volvió al rato. Cien minutos es holgado a propósito — el tema más
 * lento imaginable no llega —, así que topearlo no le recorta la partida a nadie.
 */
export const TOPE_MINUTOS = 99;

/**
 * Cómo se escribe una duración en pantalla y en la tarjeta: **al milisegundo**.
 *
 * Hasta el 2026-12-20 iba en segundos enteros. Lo cambió el pedido del usuario: *"hay que
 * agregar mas detalle en el tiempo a adivina el tema, osea que diga hasta milisegundos (...)
 * hay jugadores haciendo 9 segundos"*. Con vueltas de nueve segundos, el segundo entero deja a
 * media tabla empatada, y la tabla de los diez mejores (`records.ts`) desempata por reloj.
 *
 * Abajo del minuto va `9,412 s`, con las tres cifras siempre, aunque sean ceros: un reloj que a
 * veces dice `9,4 s` y a veces `9,412 s` parece roto. La coma es la decimal de acá. La décima de
 * la escalera de audio (`0,1 s`) no se confunde: tiene una cifra y dice de audio.
 *
 * **Desde el minuto, sin milésimas:** `1 m 04 s`, redondeado al segundo y con el cero adelante,
 * que es como se lee un tiempo y como se alinea una columna. Lo pidió el usuario al verlo
 * (2026-12-20): *"desp del minuto no importa los milisegundos"*. La tabla de los diez sigue
 * ordenando al milisegundo: lo que se redondea es lo que se escribe.
 *
 * Quien pinta el número grande lo parte en la coma (`partirDuracion`): lo de antes va grande,
 * las milésimas más chicas, como el display de un fichín.
 */
export function duracion(ms: Milisegundos): string {
  const total = Math.max(0, Math.round(ms));
  if (total < 60_000) {
    return `${Math.floor(total / 1000)},${String(total % 1000).padStart(3, '0')} s`;
  }
  const totalSeg = Math.round(total / 1000);
  const min = Math.floor(totalSeg / 60);
  if (min > TOPE_MINUTOS) return `+${TOPE_MINUTOS} m`;
  return `${min} m ${String(totalSeg % 60).padStart(2, '0')} s`;
}

/**
 * Una duración partida para dibujarla: lo grande (`9`) y lo chico (`,412 s`). Desde el minuto
 * no hay milésimas, y el tiempo va entero en lo grande (`1 m 04 s`).
 */
export function partirDuracion(ms: Milisegundos): { readonly grande: string; readonly chico: string } {
  const texto = duracion(ms);
  const coma = texto.indexOf(',');
  return coma < 0 ? { grande: texto, chico: '' } : { grande: texto.slice(0, coma), chico: texto.slice(coma) };
}

/**
 * Un cronómetro que se puede parar y seguir, y que no sabe nada de pantallas.
 *
 * **Usa el reloj monótono del navegador (`performance.now()`), no la hora.** Un
 * cronómetro contra `Date.now()` se corre solo cuando el sistema ajusta la hora, y puede
 * devolver una duración negativa. Acá eso no puede pasar.
 *
 * La fuente de tiempo entra por el constructor para que los tests midan sin esperar.
 */
export class Cronometro {
  private readonly ahora: () => number;
  /** Cuándo arrancó el tramo en curso, o `null` si está parado. */
  private desde: number | null = null;
  /** Lo acumulado de los tramos ya cerrados. */
  private acumulado = 0;

  constructor(ahora: () => number = () => performance.now()) {
    this.ahora = ahora;
  }

  /** Empieza a contar de cero. Un tema nuevo nunca hereda el tiempo del anterior. */
  arrancar(): void {
    this.acumulado = 0;
    this.desde = this.ahora();
  }

  /** Para el reloj sin perder lo contado. Idempotente: pausar dos veces no cambia nada. */
  pausar(): void {
    if (this.desde === null) return;
    this.acumulado += this.ahora() - this.desde;
    this.desde = null;
  }

  /** Sigue contando. Idempotente, por el mismo motivo que `pausar`. */
  reanudar(): void {
    if (this.desde !== null) return;
    this.desde = this.ahora();
  }

  /** Lo transcurrido hasta ahora, esté corriendo o parado. */
  leer(): Milisegundos {
    return this.acumulado + (this.desde === null ? 0 : this.ahora() - this.desde);
  }

  /**
   * Para el reloj y devuelve el total, en milisegundos enteros. Es lo que se llama al cerrar un
   * tema. Se redondea acá y no al sumar: la tabla de todos suma enteros (`global.ts`), y si el
   * aparato redondeara la suma, la misma vuelta diría `8,537 s` en una tabla y `8,538 s` en la otra.
   */
  cerrar(): Milisegundos {
    this.pausar();
    return Math.round(this.acumulado);
  }
}

/** La suma de los tiempos de una vuelta. Se separa para que el test la mire sola. */
export function total(tiempos: readonly Milisegundos[]): Milisegundos {
  return tiempos.reduce((a, b) => a + b, 0);
}

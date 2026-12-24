/**
 * La tarjeta compartible de "Alien Duce invaders" (`US-13` criterio 8, `UX-41` §3.8).
 *
 * Es **la chapa de la máquina con la partida anotada**, el mismo molde que `tarjeta-fichin.ts`:
 * - **Arriba:** la firma del sitio y el nombre del juego.
 * - **A la izquierda:** el desenlace estampado, los puntos grandes, la oleada a la que se llegó y
 *   el sello de marca nueva si la hubo.
 * - **A la derecha:** la última pantalla de la partida, tal cual quedó, en pixel y a escala entera.
 *   Es la pieza que viste el disco: son los bichos y la nave de *Último bondi a Finisterre*,
 *   dibujados para este juego (`D-96`), con las tintas `--bn-*` del plataformas.
 * - **Al pie:** la línea que canta (`CNT-43` §4), cuántos bichos cayeron y dónde se juega.
 *
 * Mismas reglas que `tarjeta.ts`, de donde salen el grano, la espera de las letras y la lectura
 * de tokens: **ni un hex acá**, ninguna sombra, ningún degradado. Nunca tira: si el canvas no
 * está, devuelve `null`. No lleva ningún dato de la persona.
 */

import { LIENZO, FRANJA } from '../lib/tarjeta/plan.ts';
import { tinta, esperarLetras, granular } from './tarjeta.ts';

const ROTULADA = '"Archivo Black", "Arial Black", sans-serif';
const CALCO = '"Oktubre Calco", "Archivo Black", "Arial Black", sans-serif';
const MARCA = 'FICHÍN RICOTERO';

export interface DatosDeInvaders {
  readonly juego: string;
  /** El desenlace, seco: "Se acabó la función." o "Limpiaste el disco." */
  readonly titulo: string;
  readonly puntos: number;
  readonly rotuloPuntos: string;
  /** "Oleada 3 de 7". */
  readonly oleada: string;
  /** La línea que canta: el verso de la oleada donde cayó, o la bajada del casete (`CNT-43` §4). */
  readonly canta: string;
  /** "Tu marca en este aparato: 1234." */
  readonly marca: string;
  /** "12 bichos abajo." */
  readonly bichos: string;
  /** El texto del sello de marca nueva, o `null` si no la hubo. */
  readonly marcaNueva: string | null;
  /** La última pantalla de la partida, en píxeles nativos (160 × 208). */
  readonly pantalla: CanvasImageSource & { readonly width: number; readonly height: number };
  /** Dónde se juega. Es la única forma de volver que tiene una imagen suelta. */
  readonly sitio: string;
  /** Por cuánto se agranda la pantalla. El Savoy (`D-112`), que es más grande, va a ×2. */
  readonly escala?: number;
  /** El token del borde de la pantalla: la tinta del disco que viste el juego. */
  readonly disco?: string;
}

export async function dibujarInvaders(datos: DatosDeInvaders): Promise<Blob | null> {
  const lienzo = document.createElement('canvas');
  lienzo.width = LIENZO.ancho;
  lienzo.height = LIENZO.alto;
  const ctx = lienzo.getContext('2d');
  if (!ctx) return null;
  await esperarLetras();

  const W = LIENZO.ancho;
  const H = LIENZO.alto;
  const MARGEN = 80;
  const UTIL = W - MARGEN * 2;
  const c = {
    fondo: tinta('--fondo'),
    texto: tinta('--texto'),
    tenue: tinta('--texto-tenue'),
    borde: tinta('--borde'),
    marca: tinta('--marca-rojo'),
    destaque: tinta('--acento-2'),
    disco: tinta(datos.disco ?? '--cat-discos'),
  };

  ctx.fillStyle = c.fondo;
  ctx.fillRect(0, 0, W, H);

  // La chapa: un marco atornillado, como el de la portada.
  ctx.strokeStyle = c.borde;
  ctx.lineWidth = 6;
  ctx.strokeRect(34, 34, W - 68, H - 68 - 14);
  for (const [x, y] of [[62, 62], [W - 62, 62], [62, H - 76], [W - 62, H - 76]] as const) {
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, Math.PI * 2);
    ctx.stroke();
  }

  /** Escribe achicando hasta que entre. Devuelve el ancho de lo escrito. */
  const escribir = (texto: string, x: number, y: number, cuerpo: number, familia: string, color: string, anchoMax: number): number => {
    let k = cuerpo;
    ctx.font = `400 ${k}px ${familia}`;
    const ancho = ctx.measureText(texto).width;
    if (ancho > anchoMax) {
      k = Math.max(cuerpo * 0.4, (cuerpo * anchoMax) / ancho);
      ctx.font = `400 ${k}px ${familia}`;
    }
    ctx.fillStyle = color;
    ctx.textBaseline = 'top';
    ctx.fillText(texto, x, y);
    return ctx.measureText(texto).width;
  };

  /** Un sello de goma: rectángulo de borde fino, apenas torcido, la palabra adentro. */
  const sello = (texto: string, x: number, y: number, maximo: number, giro: number, color: string, anchoMax: number): void => {
    ctx.font = `400 ${maximo}px ${ROTULADA}`;
    // Achica hasta que el sello entero, con su aire, entre en la columna.
    const cuerpo = Math.min(maximo, (maximo * anchoMax) / (ctx.measureText(texto).width + maximo));
    ctx.font = `400 ${cuerpo}px ${ROTULADA}`;
    const ancho = ctx.measureText(texto).width;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(giro);
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(4, cuerpo / 9);
    ctx.strokeRect(0, 0, ancho + cuerpo, cuerpo * 1.7);
    escribir(texto, cuerpo / 2, cuerpo * 0.32, cuerpo, ROTULADA, color, ancho + 1);
    ctx.restore();
  };

  // ---- Arriba: quién firma y qué juego es.
  escribir(MARCA, MARGEN, 84, 62, CALCO, c.marca, UTIL);
  escribir(datos.juego.toUpperCase(), MARGEN, 170, 60, ROTULADA, c.texto, UTIL);

  // ---- A la derecha: la última pantalla, a ×3 y con su bisel.
  const ESCALA = datos.escala ?? 3;
  const anchoPantalla = datos.pantalla.width * ESCALA;
  const altoPantalla = datos.pantalla.height * ESCALA;
  const xPantalla = W - MARGEN - anchoPantalla;
  const yPantalla = 278;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(datos.pantalla, xPantalla, yPantalla, anchoPantalla, altoPantalla);
  ctx.strokeStyle = c.disco;
  ctx.lineWidth = 8;
  ctx.strokeRect(xPantalla - 4, yPantalla - 4, anchoPantalla + 8, altoPantalla + 8);

  // ---- A la izquierda: el desenlace, los puntos y hasta dónde se llegó.
  const COLUMNA = xPantalla - MARGEN - 48;
  sello(datos.titulo.replace(/\.$/, '').toUpperCase(), MARGEN + 6, 300, 30, -0.05, c.texto, COLUMNA);
  escribir(String(datos.puntos), MARGEN, 420, 190, ROTULADA, c.destaque, COLUMNA);
  escribir(datos.rotuloPuntos.toUpperCase(), MARGEN, 624, 30, ROTULADA, c.tenue, COLUMNA);
  escribir(datos.oleada.toUpperCase(), MARGEN, 720, 40, ROTULADA, c.texto, COLUMNA);
  escribir(datos.marca, MARGEN, 778, 26, ROTULADA, c.tenue, COLUMNA);
  if (datos.marcaNueva) sello(datos.marcaNueva.toUpperCase(), MARGEN + 10, 836, 28, -0.07, c.destaque, COLUMNA);

  // ---- Abajo: el verso de la oleada, y cuántos cayeron.
  // Con una pantalla baja, el verso espera a que termine el sello de la marca.
  const yAbajo = Math.max(yPantalla + altoPantalla + 56, 940);
  escribir(datos.canta, MARGEN, yAbajo, 44, ROTULADA, c.texto, UTIL);
  escribir(datos.bichos, MARGEN, yAbajo + 66, 32, ROTULADA, c.tenue, UTIL);

  // ---- Al pie: dónde se juega, y la franja roja que ancla la composición.
  escribir(datos.sitio, MARGEN, H - 150, 44, ROTULADA, c.texto, UTIL);
  ctx.fillStyle = c.marca;
  ctx.fillRect(0, H - FRANJA, W, FRANJA);

  granular(ctx);

  return new Promise((listo) => lienzo.toBlob((b) => listo(b), 'image/png'));
}

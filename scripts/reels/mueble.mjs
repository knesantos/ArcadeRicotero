// El mueble del fichín (`D-41`: pixel adentro, imprenta afuera): la caja serigrafiada que rodea la pantalla.
// Lo comparten el reel `Sin ficha` (`DIF-27`) y el adelanto de la salida (`DIF-24`). Es un SVG de 360x640,
// el tamaño de la página de los reels, y se escala solo. Tinta plana de `tokens.css`, borde grueso, sin sombras
// ni degradados: el pixel vive solo adentro del tubo (`PANTALLA`), que el que lo usa tapa con lo suyo.

/** El rectángulo del tubo, en unidades del mueble: ahí va el pixel. */
export const PANTALLA = { x: 46, y: 118, ancho: 268, alto: 204 };
/** La tarjeta de abajo del tablero: ahí va lo impreso (la ficha del jugador, un cartón). */
export const TARJETA = { x: 40, y: 466, ancho: 280, alto: 82 };
/** La ranura de las fichas y la boca de la devolución. */
export const RANURA = { x: 150, y: 584 };
export const DEVOLUCION = { x: 214, y: 600 };

/** `marca`: la ruta de la FR para la marquesina (`/marca/fr.svg` en el reel, una URL de archivo al imprimir). */
export function mueble({ marca = '/marca/fr.svg', pantalla = '' } = {}) {
  const P = PANTALLA;
  return `<svg class="mueble" viewBox="0 0 360 640" xmlns="http://www.w3.org/2000/svg">
  <style>
    .m-linea{fill:none;stroke:var(--papel);stroke-width:4;stroke-linejoin:round}
    .m-rojo{fill:none;stroke:var(--marca-rojo);stroke-width:4}
    .m-fino{fill:none;stroke:var(--papel-borde);stroke-width:2}
    .m-rot{font-family:var(--fuente-rotulada);fill:var(--papel);letter-spacing:.08em}
    .m-firma{font-family:var(--fuente-marca-firma);fill:var(--marca-rojo)}
  </style>
  <!-- La caja: un poco más ancha abajo, como los de salón. -->
  <path class="m-linea" d="M22 10 H338 L346 632 H14 Z"/>
  <!-- La marquesina. -->
  <rect class="m-rojo" x="30" y="18" width="300" height="76"/>
  <image href="${marca}" x="40" y="26" width="58" height="58"/>
  <text class="m-firma" x="106" y="66" font-size="21" textLength="214" lengthAdjust="spacingAndGlyphs" transform="rotate(-2 106 66)">FICHÍN RICOTERO</text>
  <!-- El tubo, con su bisel. -->
  <rect class="m-linea" x="${P.x - 12}" y="${P.y - 12}" width="${P.ancho + 24}" height="${P.alto + 24}" rx="5"/>
  <rect x="${P.x}" y="${P.y}" width="${P.ancho}" height="${P.alto}" fill="var(--px-clave)" stroke="var(--papel-borde)" stroke-width="2"/>
  ${pantalla}
  <!-- El tablero: palanca y dos botones. -->
  <path class="m-linea" d="M26 346 H334 L342 452 H18 Z"/>
  <circle class="m-fino" cx="104" cy="404" r="22"/>
  <line x1="104" y1="404" x2="96" y2="378" stroke="var(--papel)" stroke-width="5" stroke-linecap="round"/>
  <circle cx="95" cy="374" r="11" fill="var(--marca-rojo)" stroke="var(--papel)" stroke-width="3"/>
  <circle cx="224" cy="396" r="14" fill="var(--acento-2)" stroke="var(--papel)" stroke-width="3"/>
  <circle cx="268" cy="410" r="14" fill="var(--marca-rojo)" stroke="var(--papel)" stroke-width="3"/>
  <text class="m-rot" x="218" y="434" font-size="8">1</text><text class="m-rot" x="262" y="440" font-size="8">2</text>
  <!-- La tarjeta impresa de abajo del tablero. -->
  <rect class="m-fino" x="${TARJETA.x}" y="${TARJETA.y}" width="${TARJETA.ancho}" height="${TARJETA.alto}"/>
  <!-- La puerta de las fichas. -->
  <rect class="m-linea" x="110" y="562" width="140" height="62"/>
  <rect x="${RANURA.x}" y="${RANURA.y - 9}" width="8" height="22" fill="var(--papel)"/>
  <text class="m-rot" x="122" y="${RANURA.y + 30}" font-size="9">FICHA</text>
  <rect class="m-fino" x="${DEVOLUCION.x - 18}" y="${DEVOLUCION.y - 10}" width="36" height="20"/>
</svg>`;
}

/** Una ficha de bronce, acuñada con la FR o con una palabra. Impresa: tinta oro y tinta de fondo. */
export function ficha({ palabra = 'FR', tam = 100, fuente = 'var(--fuente-rotulada)' } = {}) {
  const largo = [...palabra].length;
  const letra = largo <= 2 ? 40 : largo <= 4 ? 26 : 20;
  return `<svg class="ficha" viewBox="0 0 100 100" width="${tam}" height="${tam}" xmlns="http://www.w3.org/2000/svg">
  <circle cx="50" cy="50" r="46" fill="var(--fondo)" stroke="var(--acento-2)" stroke-width="6"/>
  <circle cx="50" cy="50" r="36" fill="none" stroke="var(--acento-2)" stroke-width="2" stroke-dasharray="3 3"/>
  <text x="50" y="${50 + letra * 0.36}" text-anchor="middle" font-size="${letra}" fill="var(--acento-2)" style="font-family:${fuente}" transform="rotate(-6 50 50)">${palabra}</text>
</svg>`;
}

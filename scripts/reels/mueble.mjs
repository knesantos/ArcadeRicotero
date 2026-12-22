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

/**
 * El mueble compacto del reel `Sin ficha` (`DIF-27`): la ranura y la devolución suben al tablero, al lado de los
 * botones, y la tarjeta se achica, así la ficha y los jugadores quedan arriba de donde Instagram pone el texto.
 */
export const COMPACTO = {
  tarjeta: { x: 40, y: 430, ancho: 280, alto: 58 },
  ranura: { x: 218, y: 378 },
  devolucion: { x: 276, y: 384 },
};

/**
 * El tubo alto de los reels de cada jugador (`DIF-28` … `DIF-31`): la consigna entra en la pantalla, arriba de la
 * partida, y la tarjeta de abajo se va. Pedido del usuario: con la consigna afuera no se entendía qué pasaba.
 */
export const PANTALLA_ALTA = { ...PANTALLA, alto: 324 };

/**
 * `marca`: la ruta de la FR para la marquesina (`/marca/fr.svg` en el reel, una URL de archivo al imprimir).
 * `alta`: el tubo alto, sin tarjeta; el tablero y la puerta bajan y se aprietan.
 */
export function mueble({ marca = '/marca/fr.svg', pantalla = '', alta = false, compacto = false } = {}) {
  if (compacto) return muebleCompacto({ marca, pantalla });
  const P = alta ? PANTALLA_ALTA : PANTALLA;
  // El tablero: de 346 a 452 con el tubo bajo; con el alto arranca abajo del bisel y se achica a 84.
  const t0 = alta ? P.y + P.alto + 24 : 346, k = alta ? 84 / 106 : 1, ty = (y) => Math.round(t0 + (y - 346) * k);
  const puerta = alta ? ty(452) + 10 : 562, dp = puerta - 562;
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
  <path class="m-linea" d="M26 ${ty(346)} H334 L342 ${ty(452)} H18 Z"/>
  <circle class="m-fino" cx="104" cy="${ty(404)}" r="22"/>
  <g id="palanca" data-x="104" data-y="${ty(404)}">
    <line x1="104" y1="${ty(404)}" x2="96" y2="${ty(404) - 26}" stroke="var(--papel)" stroke-width="5" stroke-linecap="round"/>
    <circle cx="95" cy="${ty(404) - 30}" r="11" fill="var(--marca-rojo)" stroke="var(--papel)" stroke-width="3"/>
  </g>
  <circle id="boton1" data-x="224" data-y="${ty(396)}" cx="224" cy="${ty(396)}" r="14" fill="var(--acento-2)" stroke="var(--papel)" stroke-width="3"/>
  <circle id="boton2" data-x="268" data-y="${ty(410)}" cx="268" cy="${ty(410)}" r="14" fill="var(--marca-rojo)" stroke="var(--papel)" stroke-width="3"/>
  <text class="m-rot" x="218" y="${ty(396) + 32}" font-size="8">1</text><text class="m-rot" x="262" y="${ty(410) + 30}" font-size="8">2</text>
  ${alta ? '' : `<!-- La tarjeta impresa de abajo del tablero. -->
  <rect class="m-fino" x="${TARJETA.x}" y="${TARJETA.y}" width="${TARJETA.ancho}" height="${TARJETA.alto}"/>`}
  <!-- La puerta de las fichas. -->
  <rect class="m-linea" x="110" y="${puerta}" width="140" height="${alta ? 56 : 62}"/>
  <rect x="${RANURA.x}" y="${RANURA.y + dp - 9}" width="8" height="22" fill="var(--papel)"/>
  <text class="m-rot" x="122" y="${RANURA.y + dp + 30}" font-size="9">FICHA</text>
  <rect class="m-fino" x="${DEVOLUCION.x - 18}" y="${DEVOLUCION.y + dp - 10}" width="36" height="20"/>
</svg>`;
}

/** El mismo mueble con el tablero de arriba abajo en 76: palanca y botones a la izquierda, la puerta de la ficha a la derecha. */
function muebleCompacto({ marca, pantalla }) {
  const { tarjeta: c, ranura: r, devolucion: d } = COMPACTO;
  const base = mueble({ marca, pantalla });
  const desde = base.indexOf('<!-- El tablero'), hasta = base.indexOf('</svg>');
  return `${base.slice(0, desde)}<!-- El tablero, con la puerta de las fichas adentro. -->
  <path class="m-linea" d="M26 346 H334 L342 422 H18 Z"/>
  <circle class="m-fino" cx="72" cy="390" r="19"/>
  <line x1="72" y1="390" x2="65" y2="368" stroke="var(--papel)" stroke-width="5" stroke-linecap="round"/>
  <circle cx="64" cy="364" r="10" fill="var(--marca-rojo)" stroke="var(--papel)" stroke-width="3"/>
  <circle cx="124" cy="380" r="13" fill="var(--acento-2)" stroke="var(--papel)" stroke-width="3"/>
  <circle cx="162" cy="390" r="13" fill="var(--marca-rojo)" stroke="var(--papel)" stroke-width="3"/>
  <rect class="m-fino" x="194" y="354" width="118" height="60"/>
  <rect x="${r.x}" y="${r.y - 14}" width="8" height="24" fill="var(--papel)"/>
  <text class="m-rot" x="202" y="406" font-size="9">FICHA</text>
  <rect class="m-fino" x="${d.x - 20}" y="${d.y - 11}" width="40" height="22"/>
  <!-- La tarjeta impresa. -->
  <rect class="m-fino" x="${c.x}" y="${c.y}" width="${c.ancho}" height="${c.alto}"/>
  <!-- La panza del mueble: nada que leer, ahí Instagram pone el texto. -->
  <rect class="m-linea" x="64" y="506" width="232" height="104"/>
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

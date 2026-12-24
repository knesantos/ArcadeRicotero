"""
El logo del Fichín Ricotero: la FR coronada, en la letra de Patricio Rey (`D-82`).

    python scripts/generar-logo.py

Escribe en `public/marca/`:

  · fr.svg                — la marca: la corona y la FR, a color, para apoyar sobre la tinta
  · fichin-ricotero.svg   — la marca con FICHÍN RICOTERO abajo, como PATRICIO REY en el original
  · fr-redondo.svg        — la marca adentro del disco de tinta: avatar, favicon, sello de esquina
  · fr-tinta.svg          — la marca a una tinta (`--fondo`), para apoyar sobre el papel
  · fr-papel.svg          — la marca a una tinta (`--papel`), para apoyar sobre una tapa o un color

Y en `public/marca/navidad/`, las de la temporada (`D-123`), con las mismas cajas que las de arriba
para que una reemplace a la otra sin mover nada:

  · fr.svg, fichin-ricotero.svg — la marca con el gorro en el lugar de la corona
  · fr-tinta.svg                — la misma, a una tinta (la medalla de la ficha de «Más o menos»)
  · mosca.svg                   — la mosca de la portada con el gorro puesto

**Es un homenaje al PR coronado.** La composición es la del logo de la banda —la letra grande
que baja a la izquierda, la R más chica y más alta a la derecha, apenas tocándose, y la corona
torcida arriba—, con la F en el lugar de la P. La referencia es la imagen que trae la fuente
(`RES-42`, `FOTO.png` en `Docs/INVESTIGACION/Tipografia/Patricio-Rey-Regular.zip`).

**La corona es la misma del original**: se vectoriza de esa imagen cada vez que corre esto
(contornos del blanco, con lo negro calado), así que las joyas, el filete y el adentro del ala
dejan ver el fondo. El usuario la pidió así: *"que sea la misma corona"*. Una corona dibujada a
mano, la primera versión, se veía cortada.

**Las letras salen de la fuente**: son los glifos de `public/fuentes/patricio-rey.woff` pasados
a trazo, girados y escalados hasta calzar en el lugar de la P y la R del original. **Los
colores salen de `tokens.css`**, como en `generar-marca-social.mjs`.

Las coordenadas son las de la referencia a 2000 × 1600 (dos tercios de la imagen): así se
puede volver a calcar encima. Necesita `fonttools`, `numpy`, `pillow` y `contourpy`.
"""
import base64
import io
import re
import zipfile
from pathlib import Path

import numpy as np
from contourpy import FillType, contour_generator
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont
from PIL import Image, ImageFilter

RAIZ = Path(__file__).resolve().parent.parent
TOKENS = (RAIZ / 'src/styles/tokens.css').read_text(encoding='utf-8')
SALIDA = RAIZ / 'public/marca'
REFERENCIA = RAIZ / 'Docs/INVESTIGACION/Tipografia/Patricio-Rey-Regular.zip'


def token(nombre: str) -> str:
    hallado = re.search(rf'{nombre}\s*:\s*(#[0-9a-fA-F]{{6}})', TOKENS)
    if not hallado:
        raise SystemExit(f'tokens.css no declara {nombre} como hex')
    return hallado.group(1).lower()


ROJO = token('--marca-rojo')
TINTA = token('--fondo')
PAPEL = token('--papel')

fuente = TTFont(RAIZ / 'public/fuentes/patricio-rey.woff')
glifos = fuente.getGlyphSet()
mapa = fuente.getBestCmap()


def glifo(letra: str) -> tuple[str, float]:
    nombre = mapa[ord(letra)]
    trazo = SVGPathPen(glifos)
    glifos[nombre].draw(trazo)
    return trazo.getCommands(), glifos[nombre].width


# ---------------------------------------------------------------- la corona

# La caja de la corona en la imagen original (3000 × 2400), y cuánto se suaviza el borde.
CAJA_CORONA = (870, 150, 1700, 880)
UMBRAL = 110
TOLERANCIA = 0.9  # en píxeles de la imagen: lo que se le permite a la simplificación


def simplificar(puntos: np.ndarray, tolerancia: float) -> np.ndarray:
    """Douglas-Peucker: saca los puntos que no cambian la forma más que la tolerancia."""
    if len(puntos) < 4:
        return puntos
    guardar = np.zeros(len(puntos), dtype=bool)
    guardar[0] = guardar[-1] = True
    pila = [(0, len(puntos) - 1)]
    while pila:
        i, j = pila.pop()
        a, b = puntos[i], puntos[j]
        tramo = puntos[i + 1:j]
        if not len(tramo):
            continue
        ab = b - a
        largo = np.hypot(*ab) or 1.0
        dist = np.abs(ab[0] * (tramo[:, 1] - a[1]) - ab[1] * (tramo[:, 0] - a[0])) / largo
        k = int(np.argmax(dist))
        if dist[k] > tolerancia:
            guardar[i + 1 + k] = True
            pila += [(i, i + 1 + k), (i + 1 + k, j)]
    return puntos[guardar]


def trazar_corona() -> str:
    """Los contornos del blanco de la corona del original, en coordenadas de la referencia."""
    with zipfile.ZipFile(REFERENCIA) as z:
        imagen = Image.open(io.BytesIO(z.read('FOTO.png'))).convert('L')
    x0, y0, x1, y1 = CAJA_CORONA
    gris = np.asarray(imagen.crop(CAJA_CORONA).filter(ImageFilter.GaussianBlur(1.2)), dtype=float)
    polis, codigos = contour_generator(z=gris, fill_type=FillType.OuterCode).filled(UMBRAL, 256)
    trazo = []
    for pts, cods in zip(polis, codigos):
        # Cada polígono trae su borde de afuera y sus agujeros: se parte en anillos.
        inicios = list(np.flatnonzero(cods == 1)) + [len(pts)]
        for i, j in zip(inicios, inicios[1:]):
            # El anillo cierra repitiendo el primer punto: se parte en el punto más lejano y se
            # simplifica cada mitad, que si no Douglas-Peucker ve un tramo de largo cero.
            anillo = pts[i:j - 1] if np.allclose(pts[i], pts[j - 1]) else pts[i:j]
            if len(anillo) < 3:
                continue
            k = int(np.argmax(np.hypot(*(anillo - anillo[0]).T)))
            anillo = np.vstack([simplificar(anillo[:k + 1], TOLERANCIA)[:-1],
                                simplificar(np.vstack([anillo[k:], anillo[:1]]), TOLERANCIA)[:-1]])
            if len(anillo) < 3:
                continue
            xy = [f'{(x + x0) / 1.5:.1f},{(y + y0) / 1.5:.1f}' for x, y in anillo]
            trazo.append('M' + 'L'.join(xy) + 'Z')
    return ''.join(trazo)


CORONA = trazar_corona()


def corona(tinta: str) -> str:
    return f'<path fill="{tinta}" fill-rule="evenodd" d="{CORONA}"/>'


# ---------------------------------------------------------------- el gorro de Navidad (`D-123`)

# Recortado como un estarcido: tres piezas de tinta plana con el fondo pasando entre ellas. El
# origen es el centro del ribete; las medidas son las de la referencia, como la corona.
GORRO_PANO = ('M-172,-66C-166,-140-152,-206-124,-262C-158,-252-190,-220-216,-160L-272,-184'
              'C-238,-300-140,-384-22,-372C112,-358 168,-214 176,-66C118,-44 60,-36 2,-36C-58,-36-116,-46-172,-66Z'
              # Los dos pliegues, calados: donde el paño dobla y donde cae.
              'M-124,-262C-88,-276-52,-272-22,-252C-54,-260-90,-256-124,-262Z'
              'M98,-226C122,-184 134,-138 136,-88C120,-136 108,-182 98,-226Z')
GORRO_RIBETE = ('M-196,-48C-214,-34-220,2-206,24C-196,42-172,40-160,46C-140,60-112,52-96,58'
                'C-70,70-40,60-20,66C10,74 36,62 58,64C86,66 104,52 126,52C152,52 164,38 182,36'
                'C210,30 220,-6 206,-32C200,-50 186,-54 176,-46C120,-24 60,-16 2,-16C-58,-16-120,-26-172,-46C-182,-52-190,-54-196,-48Z')
GORRO_BORLA = ('M-262,-162C-234,-168-212,-150-206,-128C-194,-104-204,-76-226,-66C-248,-50-280,-54-296,-72'
               'C-318,-88-320,-118-306,-138C-298,-156-280,-162-262,-162Z')


def gorro(pano: str, blanco: str, donde: str) -> str:
    return (f'<g transform="{donde}"><path fill="{pano}" fill-rule="evenodd" d="{GORRO_PANO}"/>'
            f'<path fill="{blanco}" d="{GORRO_RIBETE}{GORRO_BORLA}"/></g>')


# En la marca va donde va la corona, con su misma inclinación.
EN_LA_MARCA = 'translate(955,475) rotate(-22)'


# ---------------------------------------------------------------- el gorro de la mosca

# La mosca es un recorte de foto y vuela: el gorro va impreso con ella en un solo archivo, así la
# sigue sin que nadie los sincronice. Es un dibujo propio, no el de la marca: tiene luz, sombra y
# contorno oscuro como la foto, en tintas planas mezcladas de los mismos tokens. Va encajado entre
# las dos patas de adelante, con la punta caída para el lado libre. Las coordenadas son las de
# `mosca.png` llevada a 900 de ancho.
MOSCA = RAIZ / 'public/arte/mosca.png'
MOSCA_PANO = 'M532,262C540,160 596,66 686,40C776,18 850,62 872,146L828,164C812,132 790,124 768,140C786,214 776,300 742,374C660,372 584,330 532,262Z'
MOSCA_SOMBRA = ('M768,140C786,214 776,300 742,374C708,374 676,366 646,352C700,318 730,236 716,150'
                'C742,96 800,84 846,96C860,110 868,126 872,146L828,164C812,132 790,124 768,140Z')
MOSCA_LUZ = 'M562,262C568,184 606,112 664,76C634,128 612,192 610,282C592,280 576,272 562,262Z'
MOSCA_PLIEGUE = 'M768,140C738,142 708,158 688,188C698,146 730,120 768,140Z'
MOSCA_RIBETE = ((534, 262, 31), (562, 296, 33), (596, 325, 34), (634, 350, 35), (674, 368, 34), (712, 380, 33), (746, 382, 29))
MOSCA_BORLA = ((844, 178, 38), (868, 178, 21), (856, 199, 21), (832, 199, 21), (820, 178, 21), (832, 157, 21), (856, 157, 21))


def mezcla(a: str, b: str, parte: float) -> str:
    """El tono de `a` con esa parte de `b`: así no entra ningún color que no salga de los tokens."""
    canal = lambda i: round(int(a[i:i + 2], 16) * (1 - parte) + int(b[i:i + 2], 16) * parte)
    return f'#{canal(1):02x}{canal(3):02x}{canal(5):02x}'


def copos(circulos: tuple, tinta: str, crece: float = 0, corre: tuple = (0, 0)) -> str:
    return ''.join(f'<circle cx="{x + corre[0]}" cy="{y + corre[1]}" r="{r + crece:g}" fill="{tinta}"/>' for x, y, r in circulos)


def peluche(circulos: tuple) -> str:
    """Tres pasadas: el contorno, el lado de la sombra y el de la luz."""
    return copos(circulos, TINTA, 9) + copos(circulos, mezcla(PAPEL, TINTA, 0.42)) + copos(circulos, PAPEL, -7, (-5, -6))


def mosca_con_gorro() -> str:
    foto = base64.b64encode(MOSCA.read_bytes()).decode()
    return (f'<image width="103" height="111" href="data:image/png;base64,{foto}"/>'
            f'<g transform="scale({103 / 900:.5f})">'
            f'<path fill="{mezcla(ROJO, TINTA, 0.12)}" stroke="{TINTA}" stroke-width="18" stroke-linejoin="round" paint-order="stroke" d="{MOSCA_PANO}"/>'
            f'<path fill="{mezcla(ROJO, TINTA, 0.48)}" d="{MOSCA_SOMBRA}"/>'
            f'<path fill="{mezcla(ROJO, PAPEL, 0.28)}" d="{MOSCA_LUZ}"/>'
            f'<path fill="{TINTA}" d="{MOSCA_PLIEGUE}"/>'
            + peluche(MOSCA_RIBETE) + peluche(MOSCA_BORLA) + '</g>')


# ---------------------------------------------------------------- las letras

# Dónde cae cada letra: centro en la referencia, escala y giro. El centro del glifo es el de
# su caja en la fuente (y para arriba). Calcado sobre la P y la R del PR coronado.
LETRAS = {
    'F': {'centro': (735, 895), 'escala': 0.95, 'giro': 13, 'glifo': (366, 233)},
    'R': {'centro': (1345, 795), 'escala': 0.86, 'giro': -1, 'glifo': (405, 227)},
}


def letra(c: str, tinta: str) -> str:
    d, _ = glifo(c)
    l = LETRAS[c]
    (cx, cy), s, giro, (gx, gy) = l['centro'], l['escala'], l['giro'], l['glifo']
    return (f'<g transform="translate({cx},{cy}) rotate({giro}) scale({s},{-s}) translate({-gx},{-gy})">'
            f'<path d="{d}" fill="{tinta}"/></g>')


def nombre(tinta: str) -> str:
    """FICHÍN RICOTERO en una línea, debajo, como PATRICIO REY en el original."""
    partes, cursor = [], 0.0
    for c in 'FICHÍN RICOTERO':
        if c == ' ':
            cursor += 300
            continue
        d, avance = glifo(c)
        partes.append(f'<path transform="translate({cursor:.0f},0)" d="{d}"/>')
        cursor += avance - 40
    ancho = 1460
    s = ancho / cursor
    return (f'<g transform="translate({1010 - ancho / 2:.0f},1400) scale({s:.4f},{-s:.4f})" fill="{tinta}">'
            + ''.join(partes) + '</g>')


def marca(letras: str, cabeza: str) -> str:
    return corona(cabeza) + letra('F', letras) + letra('R', letras)


def marca_navidad() -> str:
    return gorro(ROJO, PAPEL, EN_LA_MARCA) + letra('F', ROJO) + letra('R', ROJO)


def svg(caja: tuple[int, int, int, int], cuerpo: str) -> str:
    x, y, w, h = caja
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {w} {h}" role="img" '
            f'aria-label="Fichín Ricotero"><title>Fichín Ricotero</title>\n{cuerpo}\n</svg>\n')


ISOTIPO = (370, 70, 1290, 1170)
COMPLETO = (240, 70, 1540, 1450)


def main() -> None:
    (SALIDA / 'navidad').mkdir(parents=True, exist_ok=True)
    # A color: las letras en el rojo de Oktubre y la corona en el papel, que es el blanco de la marca.
    color = marca(ROJO, PAPEL)
    salidas = {
        'fr.svg': svg(ISOTIPO, color),
        'fichin-ricotero.svg': svg(COMPLETO, color + nombre(ROJO)),
        'fr-tinta.svg': svg(ISOTIPO, marca(TINTA, TINTA)),
        'fr-papel.svg': svg(ISOTIPO, marca(PAPEL, PAPEL)),
        # El disco de tinta, como el del original: la marca entra entera en el círculo.
        'fr-redondo.svg': svg((300, -50, 1400, 1400),
                              f'<circle cx="1000" cy="650" r="700" fill="{TINTA}"/>'
                              f'<g transform="translate(1000 650) scale(0.76) translate(-1015 -655)">{color}</g>'),
        'navidad/fr.svg': svg(ISOTIPO, marca_navidad()),
        'navidad/fichin-ricotero.svg': svg(COMPLETO, marca_navidad() + nombre(ROJO)),
        'navidad/fr-tinta.svg': svg(ISOTIPO, gorro(TINTA, TINTA, EN_LA_MARCA) + letra('F', TINTA) + letra('R', TINTA)),
        'navidad/mosca.svg': svg((0, 0, 103, 111), mosca_con_gorro()),
    }
    for archivo, texto in salidas.items():
        (SALIDA / archivo).write_text(texto, encoding='utf-8')
        print(f'  public/marca/{archivo}  {len(texto.encode()) // 1024} KB')


if __name__ == '__main__':
    main()

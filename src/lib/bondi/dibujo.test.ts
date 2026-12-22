import { test } from 'node:test';
import { ANCHO_TOPE_COMPLETA } from './pantalla.ts';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { CINES, abrirFuncion, armarTelon, pintarPlano, type CualCine } from './cine.ts';
import { CARTELES } from './copy.ts';
import { CON_TILDE, FIGURAS, LETRA } from './figuras.ts';
import { ALTO, MANDO_SUELTO, avanzar, crearMundo } from './mundo.ts';
import { armarNivel, type Banco } from './niveles.ts';
import { armarEscena, armarTaller, camaraDe, pintarCuadro, pintarTodaLaCuadra, type Hoja, type Pincel } from './pintor.ts';
import { PREFIJO, TINTAS, leerPaleta } from './tintas.ts';

/**
 * El dibujo de "Último bondi a Finisterre" (`D-94`), auditado sin navegador.
 *
 * La regla del sitio es que un color vive en `tokens.css` y en ningún otro lado
 * (`diseno-marca.md`). Adentro de un canvas esa regla no la puede mirar `estilos.test.ts`,
 * que lee hojas de estilo: acá se pinta **todo** con un pincel de mentira que anota cada tinta
 * que le pasan, y se comprueba que ninguna venga de afuera de la paleta.
 */

const CSS = readFileSync('src/styles/tokens.css', 'utf-8');

/**
 * El valor de un token, como lo daría el navegador: si apunta a otro (`var(--…)`), lo sigue. La
 * vereda es la plata de la tapa del disco y no un gris propio, así que dos tintas son eso.
 */
function valorDe(nombre: string): string {
  const m = CSS.match(new RegExp(`${nombre}:\\s*(#[0-9a-fA-F]{6}\\b|var\\((--[a-z0-9-]+)\\))`));
  if (!m) return '';
  return m[2] ? valorDe(m[2]) : m[1]!;
}

test('cada tinta del juego está en tokens.css, con su hex', () => {
  const faltan = TINTAS.filter((t) => valorDe(PREFIJO + t) === '');
  assert.deepEqual(faltan, [], 'una tinta sin token deja el área sin pintar');
  assert.ok(leerPaleta(valorDe), 'la paleta entera se lee de la hoja');
});

test('y tokens.css no guarda tintas del juego que nadie usa', () => {
  const enLaHoja = [...CSS.matchAll(/--bn-([a-z0-9-]+):/g)].map((m) => m[1]!);
  const sobran = enLaHoja.filter((t) => !(TINTAS as readonly string[]).includes(t));
  assert.deepEqual(sobran, []);
});

test('ni el pintor ni las figuras traen un color escrito a mano', () => {
  for (const archivo of ['pintor.ts', 'figuras.ts', 'tintas.ts', 'cine.ts']) {
    const fuente = readFileSync(`src/lib/bondi/${archivo}`, 'utf-8');
    assert.equal(/#[0-9a-fA-F]{3,8}\b/.test(fuente), false, `${archivo} tiene un hex`);
    assert.equal(/\brgba?\(|\bhsla?\(/.test(fuente), false, `${archivo} tiene un color de función`);
  }
});

test('las figuras están bien cortadas: cada renglón mide lo que dice y cada tinta existe', () => {
  const mal: string[] = [];
  for (const [nombre, figura] of Object.entries(FIGURAS)) {
    assert.ok(figura.cuadros.length > 0, `${nombre} no tiene cuadros`);
    figura.cuadros.forEach((cuadro, i) => {
      if (cuadro.length !== figura.alto) mal.push(`${nombre}[${i}]: ${cuadro.length} renglones, tenían que ser ${figura.alto}`);
      cuadro.forEach((renglon, y) => {
        if (renglon.length !== figura.ancho) mal.push(`${nombre}[${i}] renglón ${y}: ${renglon.length} de ancho, tenían que ser ${figura.ancho}`);
        for (const ch of renglon) {
          if (ch !== '.' && !figura.tintas[ch]) mal.push(`${nombre}[${i}] renglón ${y}: «${ch}» no tiene tinta`);
        }
      });
    });
    for (const tinta of Object.values(figura.tintas)) {
      if (!(TINTAS as readonly string[]).includes(tinta)) mal.push(`${nombre}: la tinta ${tinta} no existe`);
    }
  }
  assert.deepEqual(mal, []);
});

test('la letra de pixel sabe escribir todos los carteles', () => {
  const faltan = new Set<string>();
  for (const cartel of Object.values(CARTELES)) {
    for (const ch of cartel.toUpperCase()) {
      if (ch === ' ') continue;
      if (!LETRA[CON_TILDE[ch] ?? ch]) faltan.add(ch);
    }
  }
  assert.deepEqual([...faltan], []);
});

// ---- El pincel de mentira --------------------------------------------------------------

function tallerDePrueba() {
  const paleta = leerPaleta(valorDe)!;
  const deLaPaleta = new Set(Object.values(paleta).map((v) => v.toLowerCase()));
  const ajenas = new Set<string>();
  let trazos = 0;
  let hojas = 0;

  const pincelNuevo = (ancho: number, alto: number): Pincel => {
    let tinta = '';
    return {
      get fillStyle() {
        return tinta;
      },
      set fillStyle(valor: string | CanvasGradient | CanvasPattern) {
        tinta = String(valor);
      },
      globalAlpha: 1,
      fillRect(x: number, y: number, w: number, h: number) {
        trazos++;
        if (!deLaPaleta.has(tinta.toLowerCase())) ajenas.add(tinta);
        assert.ok(Number.isFinite(x + y + w + h), `un trazo sin número: ${x}, ${y}, ${w}, ${h}`);
        void ancho;
        void alto;
      },
      clearRect() {},
      drawImage(...args: unknown[]) {
        trazos++;
        for (const n of args.slice(1)) assert.ok(Number.isFinite(n as number), 'una estampa pegada en un lugar que no es un número');
      },
    } as unknown as Pincel;
  };

  const fabrica = (ancho: number, alto: number): Hoja => {
    hojas++;
    assert.ok(ancho > 0 && alto > 0, 'una hoja sin tamaño');
    return { lienzo: {} as CanvasImageSource, pincel: pincelNuevo(ancho, alto), ancho, alto };
  };

  return { taller: armarTaller(paleta, fabrica, CARTELES), pincelNuevo, ajenas, cuenta: () => ({ trazos, hojas }) };
}

const banco = JSON.parse(readFileSync('src/data/bondi.json', 'utf-8')) as Banco;
const niveles = banco.niveles.map(armarNivel);

test('las cinco cuadras se pintan enteras, y con tintas de la paleta y de ninguna otra', () => {
  const { taller, pincelNuevo, ajenas, cuenta } = tallerDePrueba();
  for (const nivel of niveles) {
    for (const ancho of [168, 232, 320, ANCHO_TOPE_COMPLETA]) {
      const escena = armarEscena(taller, nivel, ancho);
      assert.ok(pintarTodaLaCuadra(taller, escena) >= 10, `${nivel.id}: una cuadra son más de diez tramos`);

      // Y la capa que se mueve, en varios momentos de la cuadra: quieto al principio, después
      // caminando, y al final con el Zumba llevado a la parada para que entre el bondi.
      const m = crearMundo(nivel);
      const pantalla = pincelNuevo(ancho, ALTO);
      let camara: number | null = null;
      for (let i = 0; i < 400; i++) {
        avanzar(m, i < 30 ? MANDO_SUELTO : { izquierda: false, derecha: true, salto: i % 50 === 0 });
        if (i % 20 !== 0) continue;
        camara = camaraDe(m, ancho, camara);
        pintarCuadro(pantalla, taller, escena, m, camara, {
          destello: i % 40 === 0 ? 0.6 : 0,
          chispas: [{ x: m.zumba.x, y: m.zumba.y, vx: 0, vy: 0, vida: 10, tinta: 'amarillo', tam: 1, texto: '+100' }],
          quieto: i % 80 === 0,
        });
      }
      m.zumba.x = nivel.paradaX - 40;
      m.zumba.y = nivel.pisoBondi - 60;
      for (let i = 0; i < 240; i++) {
        avanzar(m, { izquierda: false, derecha: true, salto: false });
        if (i % 12 !== 0) continue;
        camara = camaraDe(m, ancho, camara);
        pintarCuadro(pantalla, taller, escena, m, camara, { destello: 0, chispas: [], quieto: false });
      }
    }
  }
  assert.deepEqual([...ajenas], [], 'una tinta que no sale de tokens.css');
  assert.ok(cuenta().trazos > 10_000, 'el pincel trabajó');
});

test('las cinemáticas se pintan enteras, quietas y en movimiento, con tintas de la paleta', () => {
  const { taller, pincelNuevo, ajenas, cuenta } = tallerDePrueba();
  for (const ancho of [168, 232, 320, ANCHO_TOPE_COMPLETA]) {
    const telon = armarTelon(niveles, ancho);
    const pantalla = pincelNuevo(ancho, ALTO);
    for (const cual of Object.keys(CINES) as CualCine[]) {
      CINES[cual].forEach((plano, i) => {
        const f = abrirFuncion(cual);
        f.plano = i;
        // El principio, el final y cada tercio de segundo del medio: ahí caen todos los cambios.
        for (let k = 0; k < plano.cuadros; k += k < 4 || k > plano.cuadros - 6 ? 1 : 20) {
          f.cuadro = k;
          f.total = k;
          const antes = cuenta().trazos;
          pintarPlano(pantalla, taller, telon, f, false);
          assert.ok(cuenta().trazos - antes > 5, `${plano.id}, cuadro ${k}, a ${ancho}: casi no pintó nada`);
        }
        // Y como lo ve quien pidió menos movimiento: un solo cuadro, quieto.
        f.cuadro = 0;
        const antes = cuenta().trazos;
        pintarPlano(pantalla, taller, telon, f, true);
        assert.ok(cuenta().trazos - antes > 5, `${plano.id} quieto, a ${ancho}: casi no pintó nada`);
      });
    }
  }
  assert.deepEqual([...ajenas], [], 'una tinta que no sale de tokens.css');
});

test('una cinemática quieta se pinta siempre igual: no depende del reloj', () => {
  const { taller, pincelNuevo } = tallerDePrueba();
  const telon = armarTelon(niveles, 232);
  for (const cual of Object.keys(CINES) as CualCine[]) {
    CINES[cual].forEach((plano, i) => {
      const dibujos: string[] = [];
      for (const total of [0, 137]) {
        const anotado: string[] = [];
        const pantalla = pincelNuevo(232, ALTO);
        const pintar = pantalla.fillRect.bind(pantalla);
        pantalla.fillRect = (x: number, y: number, w: number, h: number) => {
          anotado.push(`${String(pantalla.fillStyle)} ${x} ${y} ${w} ${h}`);
          pintar(x, y, w, h);
        };
        const f = abrirFuncion(cual);
        f.plano = i;
        f.cuadro = Math.min(plano.cuadros - 1, total);
        f.total = total;
        pintarPlano(pantalla, taller, telon, f, true);
        dibujos.push(anotado.join('|'));
      }
      assert.equal(dibujos[0], dibujos[1], `${plano.id}: quieto, y sin embargo cambia`);
    });
  }
});

test('la cámara no se sale de la cuadra, ni al principio ni al final', () => {
  const nivel = niveles[0]!;
  const m = crearMundo(nivel);
  assert.equal(camaraDe(m, 232, null), 0, 'al arrancar, el borde izquierdo es el de la cuadra');
  m.zumba.x = nivel.columnas * 16 - 20;
  const alFinal = camaraDe(m, 232, null);
  assert.ok(alFinal <= nivel.columnas * 16 - 232, 'al final no muestra lo que no hay');
  assert.ok(alFinal >= 0);
});

# Los temas enteros

El nivel 2 del audio (`D-23`). Acá vive un mp3 por tema, **completo**, a 128 kbps estéreo,
con el nombre `<slug>.mp3` — el mismo slug que usa el fragmento de al lado, el que sale de
`resolverTema()` contra los 105 títulos de `RES-20`.

## Quién los pone

Vos, desde los discos que tenés en la máquina. **No salen de este repo y ningún rol los
puede producir**, igual que los recortes:

```
npm run generar-fragmentos -- "D:/Musica/Redonditos" --enteros
```

El script deja el fragmento de 15 s en `../fragmentos/` y el tema entero acá, normaliza los
dos al mismo volumen, y marca `"entero": true` en `src/data/adivinar-tema.json`. Lo que no
puede emparejar contra un título real no lo genera y te lo dice por consola: es preferible
un archivo sin emparejar que un mp3 con el nombre equivocado adentro del sitio, porque eso
último sería el juego revelando un título falso.

## Por qué la carpeta está vacía y versionada igual

Porque `.gitignore` ignora `*.mp3` en todo el repo —los másteres WAV y la discografía en
calidad de archivo se quedan afuera, `CTR-01` y `D-23`— y la excepción de esta carpeta es
una línea sola. Sin este archivo, git no guarda una carpeta vacía y la excepción queda
apuntando a un lugar que no existe.

**Y eso ya había mordido una vez:** hasta el ciclo 14 la excepción no estaba, así que
correr `--enteros` dejaba los archivos en disco, a la vista, y no llegaba ni uno a
producción. En silencio, que es la peor forma de fallar.

## Quién los usa

- **La revelación de "adiviná el tema"** (`D-22`): al cerrar un tema, si el archivo está,
  aparece el reproductor para escucharlo entero. Si no está, no se promete nada — la
  pantalla simplemente no lo muestra.

- **"Último bondi a Finisterre"** (`D-94`, enmienda del 2026-12-09): si está `gualicho.mp3`, el
  menú y las cinemáticas lo tocan por tramos. Qué tramo va dónde está en `src/data/bondi.json`.

Hasta el 2026-10-01 los usaba también la rocola de la cinta (`ADR-07`), que se sacó del
sitio.

## El que no salió del script

`gualicho.mp3` es, desde el 2026-12-09, el mp3 que trajo el usuario **tal cual**: 320 kbps y 11 MB,
sin emparejar el volumen. No pasó por `generar-fragmentos` porque en esa PC no había `ffmpeg`, y el
manifiesto se marcó a mano. Queda pendiente rehacerlo a 128 kbps:

```
ffmpeg -i <el original> -af loudnorm=I=-14:TP=-1:LRA=11 -codec:a libmp3lame -b:a 128k -ar 44100 -ac 2 -map_metadata -1 public/audio/temas/gualicho.mp3
```

`un-pacman-en-el-savoy.mp3` entró igual, el 2026-12-23: el mp3 que trajo el usuario tal cual (3,3 MB), con el
manifiesto marcado a mano. Lo toca por tramos "Un pacman en el Savoy" (`D-112`); los cortes están en
`src/data/savoy.json`, en `partes`.

**Ojo con correr el script sobre una carpeta con un solo tema:** reescribe el manifiesto entero con
lo que encontró, y los otros 94 fragmentos dejan de figurar.

## El peso

Los 105 a 128 kbps son unos 160 MB. `RES-50` midió que eso no molesta ni a Vercel Hobby ni
a GitHub, y que hay alternativas gratis si algún día molestara. Lo que sí importa es del
lado del que escucha: son 3–4 MB por tema, así que nada de acá se precarga nunca.

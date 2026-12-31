/** Lo que tiene que valer igual en los dos hostings mientras dura la mudanza. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

test('todo `<audio>` pide por la puerta que contesta por pedazos: sin eso Safari no suena', () => {
  for (const f of readdirSync('src', { recursive: true }) as string[]) {
    if (!/\.(ts|astro)$/.test(f) || f.endsWith('.test.ts')) continue;
    const codigo = readFileSync(join('src', f), 'utf-8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    if (!/new Audio\(|\bel\('audio'|createElement\('audio'\)|<audio[\s>]/.test(codigo)) continue;
    assert.match(codigo, /paraEtiqueta\(|sonarCorto\(/, `${f} crea un <audio> sin paraEtiqueta() ni sonarCorto()`);
  }
});

test('`_headers` (Cloudflare) guarda lo mismo que `vercel.json`', () => {
  const lineas = readFileSync('public/_headers', 'utf-8').split(/\r?\n/);
  const cf = new Map<string, string>();
  let ruta = '';
  for (const l of lineas) {
    if (/^\S/.test(l) && !l.startsWith('#')) ruta = l.trim();
    const v = /^\s+Cache-Control:\s*(.+)$/i.exec(l)?.[1];
    if (v) cf.set(ruta, v.trim());
  }
  const reglas = JSON.parse(readFileSync('vercel.json', 'utf-8')).headers as { source: string; headers: { key: string; value: string }[] }[];
  const vistas = new Set<string>();
  for (const { source, headers } of reglas) {
    const valor = headers.find((h) => h.key.toLowerCase() === 'cache-control')?.value;
    if (!valor) continue;
    // `/:carpeta(a|b)/:archivo*` son dos rutas; `/suena/` hereda la de `/audio/` en el Worker.
    const grupo = /:\w+\(([\w.-]+(?:\|[\w.-]+)+)\)/.exec(source);
    for (const parte of grupo ? grupo[1]!.split('|') : ['']) {
      if (parte === 'suena') continue;
      const una = (grupo ? source.replace(grupo[0], parte) : source).replace(/\/:\w+(\*|\(.*\))$/, '/*');
      vistas.add(una);
      assert.equal(cf.get(una), valor, `${una} no coincide`);
    }
  }
  assert.ok(vistas.size > 5);
});

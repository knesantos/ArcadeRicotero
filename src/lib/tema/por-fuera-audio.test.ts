/**
 * El audio de "Por fuera de la banda" (`D-109`): las mismas guardas de `arranque.test.ts`,
 * sobre el manifiesto del nivel. Los recorta `scripts/generar-por-fuera.mjs`.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { decidirArranque, decodificarEnvolvente, nivelDb, UMBRAL_DB } from './arranque.ts';
import { DURACION_FRAGMENTO_SEG } from './escalera.ts';
import type { Manifiesto } from './catalogo.ts';

const leer = (ruta: string) => JSON.parse(readFileSync(ruta, 'utf-8'));
const { fragmentos } = leer('src/data/adivinar-tema-por-fuera.json') as Manifiesto;
const envolventes = leer('scripts/fragmentos-envolvente-por-fuera.json').fragmentos as Record<
  string,
  { sha1: string; duracionSeg: number; env: string }
>;

test('🔴 cada fragmento del nivel tiene su mp3, y la medición es de ese archivo', () => {
  assert.ok(fragmentos.length > 0);
  assert.equal(Object.keys(envolventes).length, fragmentos.length);
  for (const f of fragmentos) {
    const ruta = `public/audio/fragmentos/${f.slug}.mp3`;
    assert.ok(existsSync(ruta), `falta ${ruta}`);
    const sha1 = createHash('sha1').update(readFileSync(ruta)).digest('hex');
    assert.equal(sha1, envolventes[f.slug]?.sha1, `${f.slug}.mp3 cambió: npm run generar-por-fuera`);
  }
});

test('🔴 cada número del manifiesto sale de la regla, no de una mano', () => {
  for (const f of fragmentos) {
    const e = envolventes[f.slug]!;
    assert.deepEqual(
      { inicioSeg: f.inicioSeg, sorteo: f.sorteo, motivo: f.motivo ?? null },
      decidirArranque(decodificarEnvolvente(e.env), e.duracionSeg),
      f.slug,
    );
  }
});

test('🔴 ninguno arranca en silencio: suenan los pasos de 0,1 y 0,5 s, y duran 10 s', () => {
  for (const f of fragmentos.filter((x) => x.sorteo !== false)) {
    const env = decodificarEnvolvente(envolventes[f.slug]!.env);
    const ini = f.inicioSeg ?? 0;
    assert.ok(ini <= 0.1, `${f.slug} trae ${ini} s de silencio adelante`);
    assert.ok(nivelDb(env, ini, ini + 0.1) >= UMBRAL_DB - 0.5, `${f.slug}: 0,1 s mudo`);
    assert.ok(nivelDb(env, ini + 0.1, ini + 0.5) >= UMBRAL_DB - 6, `${f.slug}: 0,5 s no agrega nada`);
    assert.ok(f.duracionSeg + 0.05 >= DURACION_FRAGMENTO_SEG, `${f.slug} dura ${f.duracionSeg}`);
  }
});

/**
 * Los versos de cada tema, para encontrarlo por un pedazo de letra. Lo baja `buscar-tema.ts` recién
 * cuando alguien toca el buscador: el que entra a leer un tema no lo paga.
 */

import type { APIRoute } from 'astro';
import crudo from '../../data/cancionero.json';
import { cargar, type Cancionero } from '../../lib/cancionero/banco.ts';
import { versosParaBuscar } from '../../lib/cancionero/buscar.ts';

export const GET: APIRoute = () =>
  new Response(JSON.stringify(versosParaBuscar(cargar(crudo as unknown as Cancionero))), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });

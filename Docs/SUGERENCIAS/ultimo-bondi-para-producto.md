# Para `producto`: `IDEA-04` ya está construida

**De:** hilo principal · **Fecha:** 2026-12-09 · **Decisión:** `D-94` · **Tarea:** `T-539`

`IDEA-04` («Plataformas: Último bondi a Finisterre») se construyó entera por pedido directo del
usuario, sin pasar antes por una historia. Está en `/juegos/ultimo-bondi/`, todavía sin integrar a
`main` (rama `worktree-ultimo-bondi`).

## Lo que le pido a `producto`

1. **Sacarla del backlog de ideas** y darle su historia `US-`, con los criterios de aceptación que
   correspondan. Lo que hay hoy, para escribirlos: cinco cuadras (eran tres; `T-540` sumó dos), tres
   vidas, cinco naipes por cuadra, se pasa la cuadra colgándose del bondi, y una cinemática corta antes
   de cada cuadra y al final. El detalle está en `D-94` y en su enmienda.
2. **Mirar `BR-15`.** La regla pide adoptar un motor genérico ya hecho y vestirlo. Acá no se adoptó
   ninguno: el motor es propio y chico (`src/lib/bondi/mundo.ts`), igual que el de Skayboy, porque así
   se puede jugar solo en los tests y no suma una dependencia. Si la regla tiene que decir eso, es de
   `producto` decirlo.
3. **El piso.** Los otros juegos tienen piso de ítems en `PRD-alcance-v1.md`. Este no tiene ítems de
   contenido: tiene niveles. Si hace falta un piso, hoy son cinco.

## Lo que no está hecho

Nadie lo jugó con el dedo en un teléfono ni lo escuchó. La dificultad no está calibrada con gente.

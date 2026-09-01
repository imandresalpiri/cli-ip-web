---
paths:
  - 'src/shared/precio.ts'
  - 'src/shared/precio.test.ts'
  - 'src/secciones/**'
  - 'src/features/catalogo/**'
---

# Precios — siempre rango, nunca fijo

Es una decisión de negocio, no de diseño, y no se negocia en la implementación.

## La regla

```ts
// src/shared/precio.ts — el ÚNICO lugar donde se decide cómo se ve un precio.
// Ajustar el rango es cambiar estas dos constantes y desplegar. Nada de base de
// datos, nada de pantalla de configuración: así lo pidió el negocio.
export const MARGEN_INFERIOR = 0.1 // −10 %
export const MARGEN_SUPERIOR = 0.12 // +12 %
```

- Con `precio_usd`: **rango**, redondeado a la centena más cercana.
  `21.400` → «Entre $us 19.300 y 24.000».
- Sin `precio_usd` (es NULL en la mayoría de los lotes de subasta): **«Consultar precio»**. Nunca
  `$0`, nunca `—`, nunca ocultar la tarjeta.
- `precio_bob` solo aparece si viene (solo oficina, y solo si `mostrar_bob` está prendido en
  `web.ajustes`). Mismo tratamiento de rango.
- `precio_nota` se muestra debajo, en pequeño, cuando existe: es donde el equipo aclara qué incluye.

## Formato

`$us 19.300 – 24.000`. Punto como separador de miles, sin decimales, guion medio con espacios finos
a los lados. Siempre con `font-variant-numeric: tabular-nums`.

En listados, la etiqueta va antes: «Puesto en Bolivia». El visitante tiene que saber en un vistazo
que el número ya incluye flete, aduana y póliza — es la mitad del argumento del sitio.

## Lo que nunca se hace

- Calcular el precio en el cliente a partir de otra cosa. El único insumo es `precio_usd`, que
  **escribe un humano** en el CRM.
- Usar `compra_inmediata_usd` o `valor_mercado_usa_usd` como si fueran el precio. Son datos de la
  subasta y se muestran etiquetados como tales, o no se muestran.
- Correr la fórmula de importación en el sitio. El motor existe en la base
  (`quote_formula_versions`) y exponerlo mal publica el margen. Está fuera de alcance en
  `docs/PRODUCTO.md`.

## Test obligatorio

`src/shared/precio.test.ts`, y se cierra la tarea solo con él en verde: valor normal, NULL, cero,
número muy chico (que el margen inferior no lo deje en negativo), número muy grande, y que el
redondeo a centenas no produzca un rango invertido.

---
paths:
  - 'src/shared/precio.ts'
  - 'src/shared/precio.test.ts'
  - 'src/secciones/**'
  - 'src/features/catalogo/**'
---

# Precios — rango, o precio único cuando el CRM lo publica

Es una decisión de negocio, no de diseño, y no se negocia en la implementación. Desde el
2026-10-10 el rango **se configura en el CRM, por origen** («Holgura del rango» en
`/configuracion/sitio-web`), no en este repositorio. Ver `docs/DECISIONES.md`, que revierte la
decisión del 2026-09-01.

## La regla

`web.vehiculos` publica `precio_usd` (piso) y `precio_hasta_usd` (techo), y lo mismo en
bolivianos (`precio_bob`, `precio_bob_hasta`). El sitio no calcula nada de eso: lo pinta.
`src/shared/precio.ts` es el ÚNICO lugar que decide cómo se ve.

| El CRM publica                  | El sitio muestra                      | Ejemplo               |
| ------------------------------- | ------------------------------------- | --------------------- |
| techo **mayor** que el piso     | el rango tal cual, sin margen         | `$us 14.500 – 16.800` |
| techo **igual** al piso         | **un solo número** (holgura 0)        | `$us 14.500`          |
| techo **menor** que el piso     | el piso solo, nunca un rango al revés | `$us 14.500`          |
| techo **NULL**                  | el respaldo −10 % / +12 % (abajo)     | `$us 13.100 – 16.200` |
| piso NULL, 0 o que redondea a 0 | «Consultar precio» (Bs: `null`)       |                       |

- **Nunca `$us 0`, nunca `—`, nunca ocultar la tarjeta.** Sin precio es «Consultar precio».
- La comparación piso/techo es sobre los valores ya redondeados al entero: lo que se compara es
  lo que se vería escrito.
- `precio_bob` solo aparece si `mostrar_bob` está prendido en `web.ajustes`. Mismo tratamiento.
- `precio_nota` se muestra debajo, en pequeño, cuando existe: es donde el equipo aclara qué incluye.

### El respaldo −10 / +12

```ts
// src/shared/precio.ts
export const MARGEN_INFERIOR = 0.1 // −10 %
export const MARGEN_SUPERIOR = 0.12 // +12 %
```

Rige **solo con el techo NULL**, que es lo que publica el CRM mientras
`web_settings.show_price_ranges` esté apagado (o para un vehículo cuyo sello no coincide). Rango
redondeado a la centena más cercana: `21.400` → `$us 19.300 – 24.000`. Cuando el interruptor se
prenda, el respaldo deja de verse en la práctica y las constantes quedan como red de seguridad.
No las retires.

## Formato

`$us 19.300 – 24.000` o, con precio único, `$us 19.300`. Punto como separador de miles, sin
decimales, guion medio con espacios finos a los lados. Siempre con `font-variant-numeric: tabular-nums`.

En listados, la etiqueta va antes: «Puesto en Bolivia». El visitante tiene que saber en un vistazo
que el número ya incluye flete, aduana y póliza — es la mitad del argumento del sitio.

## Lo que nunca se hace

- Calcular el precio en el cliente a partir de otra cosa. Los insumos son `precio_usd` y
  `precio_hasta_usd`, que el CRM sella contra su fórmula. No escribas `public_price_*` a mano.
- Armar a mano un texto con dos extremos («Entre … y …», un `aria-label`, un `title`) o un
  `lowPrice`/`highPrice` de JSON-LD: con precio único hay un solo número. Todo sale de
  `formatearPrecioUsd`/`formatearPrecioBob`.
- Usar `compra_inmediata_usd` o `valor_mercado_usa_usd` como si fueran el precio. Son datos de la
  subasta y se muestran etiquetados como tales, o no se muestran.
- Correr la fórmula de importación en el sitio. El motor existe en la base
  (`quote_formula_versions`) y exponerlo mal publica el margen. Está fuera de alcance en
  `docs/PRODUCTO.md`.

## Test obligatorio

`src/shared/precio.test.ts`, y se cierra la tarea solo con él en verde: valor normal, NULL, cero,
número muy chico (que el margen inferior no lo deje en negativo), número muy grande, que el
redondeo a centenas no produzca un rango invertido, y los cuatro casos del techo: mayor que el
piso (rango), igual (un número, en USD y en Bs), menor (el piso solo) y NULL (el respaldo).

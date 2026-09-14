import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

// El número de lote y el VIN parcial dejaron de publicarse en el sitio
// (docs/DECISIONES.md, 2026-09-14): se sacaron de `Vehiculo` y de su mapper,
// el único archivo de todo el repositorio que conoce los nombres de columna
// de `web.vehiculos` (`.claude/rules/superficie-publica.md`). Cualquier
// consumidor público (`tabla-vehiculos.tsx`, `galeria.tsx`, `panel-accion.tsx`,
// `tabla-tecnica.tsx`, `hero.tsx`, `tabla-comparacion.tsx`) ya no puede volver
// a leer `vehiculo.lote`/`vehiculo.vinParcial` sin que `pnpm typecheck` falle
// primero, así que el candado real está acá, en el único lugar donde ambos
// campos podrían resucitar de forma silenciosa.
//
// No es una búsqueda de la palabra "lote" en todo `src/`: "lote" es también
// la palabra genérica del sitio para "un vehículo del catálogo" (`LoteVehiculo`,
// "48 lotes", "el lote que elegiste"...) y una búsqueda así solo daría falsos
// positivos. El portal (`entities/portal/`) sigue mostrando los dos campos a
// su propio cliente autenticado —una superficie distinta, fuera de este
// candado— y `src/shared/tipos/web.ts` (generado, `.gitignore`) sigue
// trayendo las columnas de la vista sin cambios.
const ARCHIVOS = [
  join(process.cwd(), 'src/entities/vehiculo/tipos.ts'),
  join(process.cwd(), 'src/entities/vehiculo/mapper.ts'),
]

const PATRONES_PROHIBIDOS = [/\blote\s*[?:]/i, /vin_parcial/i, /vinParcial/]

describe('lote y VIN retirados del sitio público', () => {
  it.each(ARCHIVOS)('%s no vuelve a declarar lote ni vinParcial', (archivo) => {
    const contenido = readFileSync(archivo, 'utf-8')
    const patronEncontrado = PATRONES_PROHIBIDOS.find((patron) => patron.test(contenido))

    expect(
      patronEncontrado,
      `${archivo} volvió a mencionar algo que coincide con ${String(patronEncontrado)} — ` +
        'el número de lote y el VIN (parcial o completo) no se publican más en el sitio.',
    ).toBeUndefined()
  })
})

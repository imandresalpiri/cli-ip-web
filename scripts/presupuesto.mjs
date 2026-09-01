#!/usr/bin/env node
// Presupuesto de rendimiento verificado, no aspiracional.
// Lee el manifiesto de build de Next y falla si una ruta pasa el techo.
// Un presupuesto que no falla el build es una intención, y las intenciones se
// erosionan en la tercera semana.
import { readFile, readdir, stat } from 'node:fs/promises'
import { join } from 'node:path'

const TECHO_JS_RUTA = 180 * 1024 // bytes, por ruta
const TECHO_IMAGEN = 200 * 1024 // bytes, imágenes de public/

let fallos = 0
const rojo = (m) => {
  console.error(`\x1b[1;31m✗ ${m}\x1b[0m`)
  fallos = 1
}
const verde = (m) => console.log(`\x1b[1;32m✓ ${m}\x1b[0m`)

// ── JS por ruta ──────────────────────────────────────────────────────────────
// Turbopack no escribe .next/app-build-manifest.json (el formato de Webpack).
// El equivalente real es page_client-reference-manifest.js bajo
// .next/server/app/**: declara, por página, qué chunks de .next/static/chunks/
// hacen falta para cargarla — layout compartido incluido, que es justo lo que
// pide CLAUDE.md con "todo lo que carga, no solo lo propio".
async function buscarManifiestosDePagina(dir) {
  const encontrados = []
  for (const entrada of await readdir(dir, { withFileTypes: true })) {
    const ruta = join(dir, entrada.name)
    if (entrada.isDirectory()) encontrados.push(...(await buscarManifiestosDePagina(ruta)))
    else if (entrada.name === 'page_client-reference-manifest.js') encontrados.push(ruta)
  }
  return encontrados
}

function extraerEntryJSFiles(contenidoJs) {
  const inicioClave = contenidoJs.indexOf('__RSC_MANIFEST[')
  const inicioObjeto = contenidoJs.indexOf('] = {', inicioClave) + '] = '.length
  const finObjeto = contenidoJs.lastIndexOf('}')
  const datos = JSON.parse(contenidoJs.slice(inicioObjeto, finObjeto + 1))
  return Object.values(datos.entryJSFiles ?? {}).flat()
}

try {
  const manifiestos = await buscarManifiestosDePagina('.next/server/app')
  const pesos = new Map()

  for (const archivoManifiesto of manifiestos) {
    // .next/server/app/vehiculos/page_client-reference-manifest.js → /vehiculos
    const ruta =
      archivoManifiesto
        .replace('.next/server/app', '')
        .replace('/page_client-reference-manifest.js', '') || '/'

    const chunks = new Set(extraerEntryJSFiles(await readFile(archivoManifiesto, 'utf8')))
    let total = 0
    for (const chunk of chunks) {
      try {
        total += (await stat(join('.next', chunk))).size
      } catch {
        /* chunk que no resuelve a un archivo estático (p. ej. de servidor) */
      }
    }
    pesos.set(ruta, total)
  }

  for (const [ruta, peso] of [...pesos].sort((a, b) => b[1] - a[1])) {
    const kb = (peso / 1024).toFixed(0)
    if (peso > TECHO_JS_RUTA) rojo(`${ruta} — ${kb} KB de JS (techo ${TECHO_JS_RUTA / 1024} KB)`)
    else console.log(`  ${ruta} — ${kb} KB`)
  }
  if (!fallos) verde('Todas las rutas por debajo del techo de JS')
} catch (error) {
  console.error('⚠ No se pudo leer el manifiesto de build. Corré `pnpm build` antes de `pnpm presupuesto`.')
  console.error(error)
  process.exit(1)
}

// ── Imágenes de public/ ──────────────────────────────────────────────────────
async function recorrer(dir) {
  for (const entrada of await readdir(dir, { withFileTypes: true })) {
    const ruta = join(dir, entrada.name)
    if (entrada.isDirectory()) await recorrer(ruta)
    else if (/\.(png|jpe?g|webp|avif)$/i.test(entrada.name)) {
      const { size } = await stat(ruta)
      // Los íconos y la imagen de Open Graph no compiten por el LCP.
      const esIcono = /icon-|favicon|apple-touch|og\./i.test(entrada.name)
      if (!esIcono && size > TECHO_IMAGEN) {
        rojo(`${ruta} — ${(size / 1024).toFixed(0)} KB (techo ${TECHO_IMAGEN / 1024} KB)`)
      }
    }
  }
}
await recorrer('public')
if (!fallos) verde('Imágenes dentro del presupuesto')

process.exit(fallos)

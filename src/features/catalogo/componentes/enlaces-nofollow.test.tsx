import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { EstadoUrlCatalogo } from '../esquemas/filtros'
import { BandejaComparacion } from './bandeja-comparacion'
import { CasillaComparar } from './casilla-comparar'
import { ChipsFiltroActivo } from './chips-filtro-activo'
import { SelectorOrden } from './selector-orden'
import { SelectorVista } from './selector-vista'
import { columnasOrden, EncabezadoTabla } from './tabla-vehiculos-encabezado'

const ESTADO: EstadoUrlCatalogo = {
  origen: ['usa'],
  marca: null,
  carroceria: null,
  dano: null,
  codigoTitulo: null,
  enciendeYAnda: null,
  tieneLlave: null,
  anio: null,
  combustible: null,
  transmision: null,
  precioMin: null,
  precioMax: null,
  incluirSinPrecio: null,
  q: null,
  pagina: 1,
  orden: 'cierre',
  comparar: ['usa:uno', 'usa:dos'],
  vista: 'tabla',
}

const props = { estado: ESTADO, basePath: '/vehiculos' }

// Las combinaciones del catálogo son casi infinitas: además de cerrarlas en
// `robots.txt`, ningún enlace que las arma invita a seguirlas.
describe('los enlaces de orden, vista, filtros y comparación llevan nofollow', () => {
  it.each([
    ['orden', <SelectorOrden key="orden" {...props} />],
    ['vista', <SelectorVista key="vista" {...props} />],
    ['chips', <ChipsFiltroActivo key="chips" {...props} />],
    [
      'casilla',
      <CasillaComparar key="casilla" {...props} id="usa:uno" comparar={[]} etiqueta="uno" />,
    ],
    [
      'encabezado',
      <table key="encabezado">
        <EncabezadoTabla columnas={columnasOrden(ESTADO, '/vehiculos')} />
      </table>,
    ],
    ['bandeja', <BandejaComparacion key="bandeja" {...props} vehiculos={[]} />],
  ])('%s', (_nombre, elemento) => {
    const { container } = render(elemento)
    const enlaces = [...container.querySelectorAll('a')]
    expect(enlaces.length).toBeGreaterThan(0)
    for (const enlace of enlaces) expect(enlace).toHaveAttribute('rel', 'nofollow')
  })
})

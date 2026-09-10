import { describe, expect, it } from 'vitest'
import { construirBreadcrumbListJsonLd } from './breadcrumb'

describe('construirBreadcrumbListJsonLd', () => {
  it('numera la posición desde 1 en el orden de entrada', () => {
    const breadcrumb = construirBreadcrumbListJsonLd([
      { nombre: 'Inicio', url: 'https://x.test/' },
      { nombre: 'Vehículos', url: 'https://x.test/vehiculos' },
    ])
    expect(breadcrumb).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://x.test/' },
        { '@type': 'ListItem', position: 2, name: 'Vehículos', item: 'https://x.test/vehiculos' },
      ],
    })
  })

  it('soporta tres niveles, como una ficha de vehículo', () => {
    const breadcrumb = construirBreadcrumbListJsonLd([
      { nombre: 'Inicio', url: 'https://x.test/' },
      { nombre: 'Vehículos', url: 'https://x.test/vehiculos' },
      { nombre: 'Toyota Hilux 2020', url: 'https://x.test/vehiculos/usa/toyota-hilux-2020' },
    ])
    expect(breadcrumb.itemListElement).toHaveLength(3)
    expect(breadcrumb.itemListElement[2]).toEqual({
      '@type': 'ListItem',
      position: 3,
      name: 'Toyota Hilux 2020',
      item: 'https://x.test/vehiculos/usa/toyota-hilux-2020',
    })
  })

  it('una lista vacía produce itemListElement vacío', () => {
    expect(construirBreadcrumbListJsonLd([]).itemListElement).toEqual([])
  })
})

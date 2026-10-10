import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { LoteVehiculo } from '@/shared/ui/tarjeta-vehiculo'
import { InventarioSinRemate } from './inventario-sin-remate'

function lote(indice: number, origen: 'oficina' | 'china' = 'oficina'): LoteVehiculo {
  return {
    id: `id-${indice.toString()}`,
    slug: `lote-${indice.toString()}`,
    origen,
    titulo: `Lote ${indice.toString()}`,
    imagen: `https://ejemplo.test/${indice.toString()}.jpg`,
    precioUsd: 21400,
    precioHastaUsd: null,
    precioNota: null,
    valorMercadoUsaUsd: null,
    condicion: origen === 'china' ? 'new' : 'used',
    ubicacion: origen === 'oficina' ? 'Santa Cruz' : null,
    enciendeYAnda: null,
    tieneLlave: null,
    estado: origen === 'china' ? 'stock-china' : 'stock-oficina',
    badge: null,
  }
}

const SEIS = [lote(1), lote(2, 'china'), lote(3), lote(4, 'china'), lote(5), lote(6)]

describe('InventarioSinRemate', () => {
  it('sin lotes no se renderiza', () => {
    const { container } = render(
      <InventarioSinRemate lotes={[]} total={0} deChina={0} enOficina={0} />,
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('lleva la etiqueta en mono, y un título más chico que los de las secciones de subasta', () => {
    render(<InventarioSinRemate lotes={SEIS} total={18} deChina={4} enOficina={14} />)
    expect(screen.getByText('Inventario de hoy · sin remate')).toHaveClass('remate-rotulo')
    const titulo = screen.getByRole('heading', { level: 2 })
    expect(titulo).toHaveTextContent('Listos en oficina y a pedido de China')
    expect(titulo).toHaveClass('text-[clamp(1.35rem,2.2vw,1.8rem)]', 'font-bold')
    expect(titulo).not.toHaveClass('remate-titulo-seccion')
  })

  it('la línea de apoyo cuenta todo el inventario, no solo las tarjetas', () => {
    render(<InventarioSinRemate lotes={SEIS} total={18} deChina={4} enOficina={14} />)
    expect(screen.getByText('18 lotes · 4 de China · 14 en oficina')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(6)
  })

  it('con un solo lote: singular, una tarjeta y el título de su origen', () => {
    render(<InventarioSinRemate lotes={[lote(1)]} total={1} deChina={0} enOficina={1} />)
    expect(screen.getByText('1 lote')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Listos en oficina')
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
  })

  it('solo catálogo China: el título no promete unidades en oficina', () => {
    const lotes = [lote(1, 'china'), lote(2, 'china')]
    render(<InventarioSinRemate lotes={lotes} total={2} deChina={2} enOficina={0} />)
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('A pedido de China')
    expect(screen.getByText('2 lotes')).toBeInTheDocument()
    expect(screen.queryByText(/en oficina/u)).not.toBeInTheDocument()
  })

  it('con ocho o más lotes pinta las tarjetas que recibe, en su orden y compactas', () => {
    const ocho = Array.from({ length: 8 }, (_, i) => lote(i + 1, i % 2 === 0 ? 'oficina' : 'china'))
    const { container } = render(
      <InventarioSinRemate lotes={ocho} total={23} deChina={9} enOficina={14} />,
    )
    expect(screen.getAllByRole('link', { name: /^Lote \d$/u }).map((a) => a.textContent)).toEqual(
      ocho.map((item) => item.titulo),
    )
    expect(screen.getByText('23 lotes · 9 de China · 14 en oficina')).toBeInTheDocument()
    // Compactas: foto al 40 % y `lazy`, sin la foto 4:3 de la rejilla.
    const fotos = [...container.querySelectorAll('[data-zona="foto"]')]
    expect(fotos).toHaveLength(8)
    for (const foto of fotos) expect(foto).toHaveClass('basis-2/5')
    for (const img of container.querySelectorAll('img')) {
      expect(img).toHaveAttribute('loading', 'lazy')
    }
  })

  it('la rejilla es minmax(340px, 1fr) y no hay casilla de comparar', () => {
    render(<InventarioSinRemate lotes={SEIS} total={6} deChina={2} enOficina={4} />)
    expect(screen.getByRole('list').className).toContain('minmax(min(100%,340px),1fr)')
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
  })

  it('cierra con el enlace a todo el inventario', () => {
    render(<InventarioSinRemate lotes={SEIS} total={6} deChina={2} enOficina={4} />)
    expect(screen.getByRole('link', { name: 'Ver todo el inventario' })).toHaveAttribute(
      'href',
      '/vehiculos',
    )
  })

  it('va sobre papel, sin retícula y sin signos de exclamación', () => {
    const { container } = render(
      <InventarioSinRemate lotes={SEIS} total={6} deChina={2} enOficina={4} />,
    )
    const seccion = container.querySelector('section')
    expect(seccion).toHaveClass('bg-papel')
    expect(seccion).not.toHaveClass('remate-reticula')
    expect(container.textContent).not.toMatch(/[!¡]/u)
  })
})

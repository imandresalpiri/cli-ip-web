import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { vehiculoOficina, vehiculoUsa } from '@/entities/vehiculo/filas-comparacion.fixtures'
import { Plano } from './plano'

const PERFIL = 'https://ejemplo.test/perfil.webp'
const PRINCIPAL = 'https://ejemplo.test/principal.webp'

describe('Plano, modo de respaldo (sin foto de perfil)', () => {
  it('usa la foto principal, sin puntos ni guías, y los rótulos como lista', () => {
    const { container } = render(
      <Plano vehiculo={vehiculoUsa({ imagen: PRINCIPAL })} fotoPerfil={null} />,
    )
    expect(container.querySelector('figure')).toHaveAttribute('data-modo', 'respaldo')
    expect(screen.getByRole('img')).toHaveAttribute('src', PRINCIPAL)
    expect(container.querySelector('[data-punto]')).toBeNull()
    expect(container.querySelector('svg')).toBeNull()

    const lista = screen.getByRole('list')
    expect(
      within(lista)
        .getAllByRole('listitem')
        .map((li) => li.textContent),
    ).toEqual([
      '1Daño: Frontal · Lateral',
      '2Título: Salvage',
      '3Condición: Enciende y anda · sin llave',
      '4Precio: $us 19.300 – 24.000, puesto en Bolivia',
    ])
  })

  it('la lista no se esconde en ningún ancho', () => {
    render(<Plano vehiculo={vehiculoUsa({ imagen: PRINCIPAL })} fotoPerfil={null} />)
    expect(screen.getByRole('list').className).not.toMatch(/hidden/u)
  })

  it('un lote de oficina solo lista lo que tiene, y el pie no habla de subasta', () => {
    render(<Plano vehiculo={vehiculoOficina({ imagen: PRINCIPAL, km: 45000 })} fotoPerfil={null} />)
    const items = within(screen.getByRole('list')).getAllByRole('listitem')
    expect(items.map((li) => li.textContent)).toEqual([
      '1Condición: 45.000 km',
      expect.stringMatching(/^2Precio: /u),
    ])
    expect(screen.getByText('Así se publica cada lote')).toBeInTheDocument()
    expect(screen.queryByText(/subasta/u)).not.toBeInTheDocument()
  })
})

describe('Plano, pie de foto', () => {
  it('bajo 600 px el pie no se dibuja (el reloj entra entero en el teléfono) y sigue en el HTML', () => {
    render(<Plano vehiculo={vehiculoOficina({ imagen: PRINCIPAL, km: 45000 })} fotoPerfil={null} />)
    const pie = screen.getByText('Así se publica cada lote').closest('figcaption')
    expect(pie).toHaveClass('max-[599px]:hidden')
    expect(pie).toHaveTextContent(/^Así se publica cada loteFoto: /u)
  })
})

describe('Plano, modo con puntos (con foto de perfil)', () => {
  it('usa la foto de perfil y dibuja un punto, una guía y un rótulo por dato', () => {
    const { container } = render(
      <Plano
        vehiculo={vehiculoUsa({ imagen: PRINCIPAL, carroceria: 'SUV' })}
        fotoPerfil={PERFIL}
      />,
    )
    expect(container.querySelector('figure')).toHaveAttribute('data-modo', 'puntos')
    expect(screen.getByRole('img')).toHaveAttribute('src', PERFIL)
    expect(
      [...container.querySelectorAll('[data-punto]')].map((p) => p.getAttribute('data-punto')),
    ).toEqual(['dano', 'titulo', 'condicion', 'precio'])
    expect(container.querySelectorAll('line.remate-guia')).toHaveLength(4)
    expect(screen.getByText('01 · Daño')).toBeInTheDocument()
    expect(screen.getByText('04 · Precio')).toBeInTheDocument()
    expect(screen.getByText('Así se marca cada lote de subasta')).toBeInTheDocument()
  })

  it('los puntos son de papel, nunca rojos, y sus posiciones son las de la carrocería', () => {
    const { container } = render(
      <Plano vehiculo={vehiculoUsa({ carroceria: 'SUV' })} fotoPerfil={PERFIL} />,
    )
    const punto = container.querySelector<HTMLElement>('[data-punto="dano"]')
    expect(punto).toHaveClass('bg-papel')
    expect(punto?.className).not.toMatch(/rojo/u)
    expect(punto?.style.left).toBe('93%')
    expect(punto?.style.top).toBe('60%')
  })

  it('si falta un dato, ese punto, su guía y su rótulo no se dibujan', () => {
    const { container } = render(
      <Plano
        vehiculo={vehiculoUsa({ codigoTitulo: null, enciendeYAnda: null, tieneLlave: null })}
        fotoPerfil={PERFIL}
      />,
    )
    expect(
      [...container.querySelectorAll('[data-punto]')].map((p) => p.getAttribute('data-punto')),
    ).toEqual(['dano', 'precio'])
    expect(container.querySelectorAll('line')).toHaveLength(2)
    expect(screen.queryByText(/Título/u)).not.toBeInTheDocument()
  })

  it('la lista existe solo para el tramo estrecho (bajo 900 px)', () => {
    render(<Plano vehiculo={vehiculoUsa()} fotoPerfil={PERFIL} />)
    expect(screen.getByRole('list')).toHaveClass('min-[900px]:hidden')
  })

  it('una moto con foto de perfil cae al respaldo: los puntos de un auto caerían en el aire', () => {
    const { container } = render(
      <Plano
        vehiculo={vehiculoUsa({ imagen: PRINCIPAL, carroceria: 'Motocicleta' })}
        fotoPerfil={PERFIL}
      />,
    )
    expect(container.querySelector('figure')).toHaveAttribute('data-modo', 'respaldo')
    expect(screen.getByRole('img')).toHaveAttribute('src', PRINCIPAL)
  })
})

describe('Plano, la foto es el LCP', () => {
  it('eager, fetchpriority alto, con ancho y alto, y en duotono por CSS', () => {
    render(<Plano vehiculo={vehiculoUsa({ imagen: PRINCIPAL })} fotoPerfil={null} />)
    const img = screen.getByRole('img')
    expect(img).toHaveAttribute('loading', 'eager')
    expect(img).toHaveAttribute('fetchpriority', 'high')
    expect(img).toHaveAttribute('width', '1280')
    expect(img).toHaveAttribute('height', '720')
    expect(img).toHaveClass('remate-duotono')
    expect(img.className).not.toMatch(/opacity-0/u)
  })
})

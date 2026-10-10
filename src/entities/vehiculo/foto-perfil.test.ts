import { describe, expect, it } from 'vitest'
import { fotoPerfil } from './foto-perfil'

describe('fotoPerfil', () => {
  it('sin señal de ángulo en la base, no adivina: devuelve null aunque haya fotos', () => {
    expect(
      fotoPerfil({
        imagen: 'https://ejemplo.test/a.webp',
        imagenes: ['https://ejemplo.test/a.webp', 'https://ejemplo.test/b.webp'],
      }),
    ).toBeNull()
  })

  it('sin fotos, null', () => {
    expect(fotoPerfil({ imagen: null, imagenes: [] })).toBeNull()
  })
})

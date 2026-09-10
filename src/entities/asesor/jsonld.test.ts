import { describe, expect, it } from 'vitest'
import type { Asesor } from './tipos'
import { construirPersonJsonLd } from './jsonld'

function asesorBase(): Asesor {
  return {
    id: 'id-1',
    handle: 'ana',
    nombre: 'Ana Pérez',
    whatsapp: '59171234567',
    avatar: null,
    cargo: null,
    bio: null,
    especialidades: null,
    desde: null,
    facebook: null,
    tiktok: null,
  }
}

const contexto = {
  urlSitio: 'https://elimportador.example',
  urlOrganizacion: 'https://elimportador.example#organizacion',
}

describe('construirPersonJsonLd', () => {
  it('arma el objeto completo con cargo, bio y avatar', () => {
    const persona = construirPersonJsonLd(
      {
        ...asesorBase(),
        cargo: 'Asesor de importación',
        bio: 'Diez años importando',
        avatar: 'https://x.supabase.co/a.png',
      },
      contexto,
    )
    expect(persona).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'Ana Pérez',
      url: 'https://elimportador.example/a/ana',
      jobTitle: 'Asesor de importación',
      description: 'Diez años importando',
      image: 'https://x.supabase.co/a.png',
      worksFor: { '@id': 'https://elimportador.example#organizacion' },
    })
  })

  it('sin bio, no imprime description', () => {
    const persona = construirPersonJsonLd(asesorBase(), contexto)
    expect(persona).not.toHaveProperty('description')
  })

  it('sin avatar, no imprime image', () => {
    const persona = construirPersonJsonLd(asesorBase(), contexto)
    expect(persona).not.toHaveProperty('image')
  })

  it('sin cargo, no imprime jobTitle', () => {
    const persona = construirPersonJsonLd(asesorBase(), contexto)
    expect(persona).not.toHaveProperty('jobTitle')
  })

  it('nunca imprime whatsapp', () => {
    const persona = construirPersonJsonLd(asesorBase(), contexto)
    expect(persona).not.toHaveProperty('whatsapp')
    expect(JSON.stringify(persona)).not.toContain('59171234567')
  })

  it('nunca imprime sameAs, aunque el asesor tenga redes', () => {
    const persona = construirPersonJsonLd(
      { ...asesorBase(), facebook: 'ana.perez', tiktok: 'ana.perez' },
      contexto,
    )
    expect(persona).not.toHaveProperty('sameAs')
  })

  it('worksFor referencia el @id de la organización', () => {
    const persona = construirPersonJsonLd(asesorBase(), contexto)
    expect(persona.worksFor).toEqual({ '@id': contexto.urlOrganizacion })
  })
})

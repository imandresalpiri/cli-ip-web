import { describe, expect, it } from 'vitest'
import { mapearFilaGuia, type FilaGuia } from './mapper'

function filaBase(): FilaGuia {
  return {
    slug: 'como-importar-un-vehiculo',
    titulo: 'Cómo importar un vehículo',
    resumen: 'El proceso completo, paso a paso.',
    cuerpo_html: '<h2>Cómo importar</h2><p>El proceso completo.</p>',
    portada: 'https://proyecto.supabase.co/storage/v1/object/public/guias/portada.webp',
    categoria: 'proceso',
    categoria_etiqueta: 'Proceso',
    minutos: 6,
    seo_title: 'Cómo importar un vehículo a Bolivia',
    seo_description: 'Guía paso a paso del proceso de importación.',
    publicado_en: '2026-09-01T10:00:00+00:00',
    orden: 1,
    autor: 'Diego Vargas',
    autor_avatar: 'https://proyecto.supabase.co/storage/v1/object/public/avatares/diego.webp',
    autor_handle: 'diego-vargas',
  }
}

describe('mapearFilaGuia', () => {
  it('mapea una fila completa', () => {
    const guia = mapearFilaGuia(filaBase())
    expect(guia).toEqual({
      slug: 'como-importar-un-vehiculo',
      titulo: 'Cómo importar un vehículo',
      resumen: 'El proceso completo, paso a paso.',
      cuerpo: '<h2>Cómo importar</h2><p>El proceso completo.</p>',
      portada: 'https://proyecto.supabase.co/storage/v1/object/public/guias/portada.webp',
      categoria: 'Proceso',
      minutos: 6,
      seoTitulo: 'Cómo importar un vehículo a Bolivia',
      seoDescripcion: 'Guía paso a paso del proceso de importación.',
      publicadoEn: '2026-09-01T10:00:00+00:00',
      autor: 'Diego Vargas',
      autorAvatar: 'https://proyecto.supabase.co/storage/v1/object/public/avatares/diego.webp',
      autorHandle: 'diego-vargas',
    })
  })

  it('no incluye orden en el dominio', () => {
    const guia = mapearFilaGuia(filaBase())
    expect(guia).not.toHaveProperty('orden')
  })

  it('acepta autor, portada, resumen, minutos y seo en null', () => {
    const guia = mapearFilaGuia({
      ...filaBase(),
      resumen: null,
      portada: null,
      minutos: null,
      seo_title: null,
      seo_description: null,
      autor: null,
      autor_avatar: null,
      autor_handle: null,
    })
    expect(guia.resumen).toBeNull()
    expect(guia.portada).toBeNull()
    expect(guia.minutos).toBeNull()
    expect(guia.seoTitulo).toBeNull()
    expect(guia.seoDescripcion).toBeNull()
    expect(guia.autor).toBeNull()
    expect(guia.autorAvatar).toBeNull()
    expect(guia.autorHandle).toBeNull()
  })

  it('lanza si slug llega null', () => {
    expect(() => mapearFilaGuia({ ...filaBase(), slug: null })).toThrow()
  })

  it('lanza si titulo llega null', () => {
    expect(() => mapearFilaGuia({ ...filaBase(), titulo: null })).toThrow()
  })

  it('lanza si cuerpo_html llega null', () => {
    expect(() => mapearFilaGuia({ ...filaBase(), cuerpo_html: null })).toThrow()
  })

  it('acepta cuerpo_html vacío sin lanzar', () => {
    const guia = mapearFilaGuia({ ...filaBase(), cuerpo_html: '' })
    expect(guia.cuerpo).toBe('')
  })

  it('lanza si categoria_etiqueta llega null', () => {
    expect(() => mapearFilaGuia({ ...filaBase(), categoria_etiqueta: null })).toThrow()
  })

  it('lanza si publicado_en llega null', () => {
    expect(() => mapearFilaGuia({ ...filaBase(), publicado_en: null })).toThrow()
  })
})

import { describe, expect, it } from 'vitest'
import { nombreArchivoDescarga } from './archivo-descarga'

const FECHA = new Date('2026-09-12T15:30:00Z')

describe('nombreArchivoDescarga', () => {
  it('arma el nombre con el tipo slugificado y la fecha en formato ISO', () => {
    expect(nombreArchivoDescarga('Título de propiedad', FECHA, 'application/pdf')).toBe(
      'titulo-de-propiedad-2026-09-12.pdf',
    )
  })

  it('reconoce las extensiones de imagen conocidas', () => {
    expect(nombreArchivoDescarga('Factura', FECHA, 'image/jpeg')).toBe('factura-2026-09-12.jpg')
    expect(nombreArchivoDescarga('Factura', FECHA, 'image/png')).toBe('factura-2026-09-12.png')
    expect(nombreArchivoDescarga('Factura', FECHA, 'image/webp')).toBe('factura-2026-09-12.webp')
  })

  it('ignora los parámetros del content-type al buscar la extensión', () => {
    expect(nombreArchivoDescarga('Factura', FECHA, 'application/pdf; charset=binary')).toBe(
      'factura-2026-09-12.pdf',
    )
  })

  it('cae a "bin" ante un content-type que no conoce', () => {
    expect(nombreArchivoDescarga('Factura', FECHA, 'application/octet-stream')).toBe(
      'factura-2026-09-12.bin',
    )
  })
})

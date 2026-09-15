import { describe, expect, it } from 'vitest'
import { sanitizarCuerpoGuia } from './html-guia'

describe('sanitizarCuerpoGuia', () => {
  it('deja pasar la estructura que produce el editor del CRM', () => {
    const html =
      '<h2>Título</h2><p>Un párrafo con <strong>negrita</strong> y ' +
      '<a href="https://example.com">un link</a>.</p><ul><li>uno</li></ul>'
    expect(sanitizarCuerpoGuia(html)).toBe(
      '<h2>Título</h2><p>Un párrafo con <strong>negrita</strong> y ' +
        '<a href="https://example.com" rel="noopener noreferrer">un link</a>.</p><ul><li>uno</li></ul>',
    )
  })

  it('deja pasar una tabla completa', () => {
    const html =
      '<table><thead><tr><th>A</th></tr></thead><tbody><tr><td>1</td></tr></tbody></table>'
    expect(sanitizarCuerpoGuia(html)).toBe(html)
  })

  it('deja pasar una imagen con las dimensiones que inyecta el CRM', () => {
    const html =
      '<img src="https://proyecto.supabase.co/storage/v1/object/public/web-articles/a.webp" ' +
      'alt="Una foto" width="1280" height="720" loading="lazy" decoding="async" />'
    expect(sanitizarCuerpoGuia(html)).toBe(html)
  })

  it('descarta una etiqueta que la allowlist no conoce, sin lanzar', () => {
    const html = '<video src="x.mp4"></video><p>texto</p>'
    const resultado = sanitizarCuerpoGuia(html)
    expect(resultado).not.toContain('<video')
    expect(resultado).toContain('<p>texto</p>')
  })

  it('descarta un script crudo en vez de dejarlo ejecutable', () => {
    const html = 'texto normal <script>alert(1)</script> más texto'
    const resultado = sanitizarCuerpoGuia(html)
    expect(resultado).not.toContain('<script')
    expect(resultado).not.toContain('alert(1)')
  })

  it('descarta un manejador de evento en vez de dejarlo ejecutable', () => {
    const html =
      '<img src="https://proyecto.supabase.co/storage/v1/object/public/web-articles/a.webp" onerror="alert(1)">'
    const resultado = sanitizarCuerpoGuia(html)
    expect(resultado).not.toContain('onerror')
  })

  it('tira el href de un enlace javascript: en vez de dejarlo navegable', () => {
    const html = '<a href="javascript:alert(1)">click</a>'
    const resultado = sanitizarCuerpoGuia(html)
    expect(resultado).not.toContain('javascript:')
    expect(resultado).not.toContain('href')
  })

  it('tira el src de una imagen data: en vez de incrustarla', () => {
    const html = '<img src="data:image/png;base64,aGVsbG8=" alt="x">'
    const resultado = sanitizarCuerpoGuia(html)
    expect(resultado).not.toContain('data:')
    expect(resultado).not.toContain('src')
  })

  it('descarta un iframe crudo en vez de dejarlo incrustado', () => {
    const html = '<iframe src="https://evil.example/"></iframe>'
    const resultado = sanitizarCuerpoGuia(html)
    expect(resultado).not.toContain('<iframe')
    expect(resultado).not.toContain('evil.example')
  })

  it('descarta class y style en vez de dejar pasar CSS del portapapeles', () => {
    const html = '<p class="mso-normal" style="color:red">texto</p>'
    expect(sanitizarCuerpoGuia(html)).toBe('<p>texto</p>')
  })

  it('no lanza con un cuerpo vacío', () => {
    expect(sanitizarCuerpoGuia('')).toBe('')
  })
})

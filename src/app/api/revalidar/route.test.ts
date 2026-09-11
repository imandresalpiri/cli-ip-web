import { beforeEach, describe, expect, it, vi } from 'vitest'

const revalidateTagSpy = vi.fn()
vi.mock('next/cache', () => ({ revalidateTag: revalidateTagSpy }))

const { POST } = await import('./route')

const SECRETO = 'el-secreto-de-prueba'

function pedido({ secreto = SECRETO, cuerpo }: { secreto?: string; cuerpo?: unknown } = {}) {
  const headers = new Headers()
  if (secreto) headers.set('x-secreto', secreto)
  return new Request('http://localhost/api/revalidar', {
    method: 'POST',
    headers,
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
  })
}

describe('POST /api/revalidar', () => {
  beforeEach(() => {
    revalidateTagSpy.mockClear()
    process.env['REVALIDATE_SECRET'] = SECRETO
  })

  it('sin cuerpo, revalida las cinco etiquetas (retrocompatible)', async () => {
    const respuesta = await POST(pedido())
    expect(respuesta.status).toBe(200)
    expect(revalidateTagSpy).toHaveBeenCalledTimes(5)
    expect(revalidateTagSpy).toHaveBeenCalledWith('catalogo', 'hours')
    expect(revalidateTagSpy).toHaveBeenCalledWith('asesores', 'hours')
    expect(revalidateTagSpy).toHaveBeenCalledWith('ajustes', 'max')
    expect(revalidateTagSpy).toHaveBeenCalledWith('preguntas', 'days')
    expect(revalidateTagSpy).toHaveBeenCalledWith('guias', 'days')
  })

  it('con una etiqueta válida, revalida solo esa con su perfil', async () => {
    const respuesta = await POST(pedido({ cuerpo: { etiquetas: ['ajustes'] } }))
    expect(respuesta.status).toBe(200)
    expect(revalidateTagSpy).toHaveBeenCalledTimes(1)
    expect(revalidateTagSpy).toHaveBeenCalledWith('ajustes', 'max')
  })

  it('con una etiqueta desconocida, responde 400 y no revalida nada', async () => {
    const respuesta = await POST(pedido({ cuerpo: { etiquetas: ['portal'] } }))
    expect(respuesta.status).toBe(400)
    expect(revalidateTagSpy).not.toHaveBeenCalled()
  })

  it('con el secreto correcto, responde 200', async () => {
    const respuesta = await POST(pedido({ secreto: SECRETO }))
    expect(respuesta.status).toBe(200)
  })

  it('con un secreto inválido, responde 401 sin mirar el cuerpo', async () => {
    const respuesta = await POST(
      pedido({ secreto: 'un-secreto-cualquiera', cuerpo: { etiquetas: ['portal'] } }),
    )
    expect(respuesta.status).toBe(401)
    expect(revalidateTagSpy).not.toHaveBeenCalled()
  })

  it('sin secreto, responde 401', async () => {
    const respuesta = await POST(pedido({ secreto: '' }))
    expect(respuesta.status).toBe(401)
    expect(revalidateTagSpy).not.toHaveBeenCalled()
  })
})

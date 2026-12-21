import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ErrorDeAsesores } from '@/entities/asesor/errores'
import type { FilaAsesor } from '@/entities/asesor/mapper'

// 'use cache' es una directiva del compilador de Next: en Vitest es un string
// suelto, y `cacheTag`/`cacheLife` exigen el contexto de Next. Lo que se prueba
// acá es el contrato de la función (error → lanza), no la caché en sí.
vi.mock('next/cache', () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }))

type Respuesta = { data: unknown; error: { message: string } | null }

// Cadena de PostgREST simulada: `listar` termina en `.order().order()` (que se
// espera con `await`), `porHandle` en `.eq().maybeSingle()`.
let respuesta: Respuesta = { data: [], error: null }
const not = vi.fn()
const cadena = {
  select: vi.fn(() => cadena),
  not: not.mockImplementation(() => cadena),
  eq: vi.fn(() => cadena),
  order: vi.fn(() => cadena),
  maybeSingle: vi.fn(() => Promise.resolve(respuesta)),
  then: (resolver: (r: Respuesta) => unknown) => Promise.resolve(respuesta).then(resolver),
}
const from = vi.fn(() => cadena)
vi.mock('@/infra/supabase/publico', () => ({ supabasePublico: { schema: () => ({ from }) } }))

const { asesorRepositorio } = await import('./asesores')

function fila(parcial: Partial<FilaAsesor> = {}): FilaAsesor {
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
    orden: null,
    ...parcial,
  }
}

beforeEach(() => {
  respuesta = { data: [], error: null }
})

describe('asesorRepositorio.listar', () => {
  it('lanza ErrorDeAsesores cuando Supabase responde con error', async () => {
    respuesta = { data: null, error: { message: 'relation "web.asesores" does not exist' } }

    const promesa = asesorRepositorio.listar()

    await expect(promesa).rejects.toBeInstanceOf(ErrorDeAsesores)
    await expect(promesa).rejects.toThrow('web.asesores')
  })

  it('devuelve [] cuando la respuesta es válida y no trae filas', async () => {
    respuesta = { data: [], error: null }

    await expect(asesorRepositorio.listar()).resolves.toEqual([])
  })

  it('mapea las filas a entidades del dominio', async () => {
    respuesta = {
      data: [fila(), fila({ id: 'id-2', handle: 'luis', nombre: 'Luis Rojas', cargo: 'Asesor' })],
      error: null,
    }

    const asesores = await asesorRepositorio.listar()

    expect(asesores.map((a) => a.handle)).toEqual(['ana', 'luis'])
    expect(asesores[1]).toMatchObject({ nombre: 'Luis Rojas', cargo: 'Asesor' })
  })

  it('conserva el filtro de WhatsApp público (docs/DECISIONES.md, 2026-09-10)', async () => {
    await asesorRepositorio.listar()

    expect(not).toHaveBeenCalledWith('whatsapp', 'is', null)
  })
})

describe('asesorRepositorio.porHandle', () => {
  it('lanza ErrorDeAsesores cuando Supabase responde con error', async () => {
    respuesta = { data: null, error: { message: 'timeout' } }

    await expect(asesorRepositorio.porHandle('ana')).rejects.toBeInstanceOf(ErrorDeAsesores)
  })

  it('devuelve null cuando el handle no existe', async () => {
    respuesta = { data: null, error: null }

    await expect(asesorRepositorio.porHandle('nadie')).resolves.toBeNull()
  })

  it('mapea la fila cuando existe', async () => {
    respuesta = { data: fila(), error: null }

    await expect(asesorRepositorio.porHandle('ana')).resolves.toMatchObject({ handle: 'ana' })
  })
})

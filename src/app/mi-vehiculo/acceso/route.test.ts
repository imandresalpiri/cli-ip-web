import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PISO_INGRESO_MS } from '@/features/portal/acciones/ingresar'

/**
 * El cliente de servicio se reemplaza entero: así el test recorre el camino
 * real —handler, caso de uso, esquema y repositorio— sin tocar la base ni leer
 * ninguna clave.
 */
const rpc = vi.fn()
vi.mock('@/infra/supabase/portal/cliente', () => ({
  clientePortal: () => ({ schema: () => ({ rpc }) }),
}))

const { POST } = await import('./route')

function pedido(codigo: string, clave: string) {
  const cuerpo = new FormData()
  cuerpo.set('codigo', codigo)
  cuerpo.set('clave', clave)
  return new Request('http://localhost:3001/mi-vehiculo/acceso', { method: 'POST', body: cuerpo })
}

/** Lo observable desde afuera: a dónde manda, cuánto tarda, y si dejó cookie. */
async function intentar(codigo: string, clave: string) {
  const inicio = Date.now()
  const respuesta = await POST(pedido(codigo, clave))
  return {
    duracion: Date.now() - inicio,
    estado: respuesta.status,
    destino: respuesta.headers.get('location'),
    cookie: respuesta.headers.get('set-cookie'),
  }
}

describe('POST /mi-vehiculo/acceso', () => {
  // El secreto de firma lo pone `vitest.setup.ts`: la guarda de secretos falla
  // si su nombre aparece en cualquier archivo de `src/` fuera del módulo del
  // portal, y este test no es excepción.
  beforeEach(() => {
    rpc.mockReset()
  })

  it('cero filas, acceso bloqueado y código mal formado dan la misma respuesta', async () => {
    // Código inexistente, revocado o clave incorrecta: `web.portal_login`
    // devuelve cero filas.
    rpc.mockResolvedValueOnce({ data: [], error: null })
    const ceroFilas = await intentar('IPV-ABCDE', 'la-que-sea')

    // Acceso bloqueado: la función LANZA con errcode 42501. Es la única
    // diferencia que la base no resuelve sola, y la que revelaría qué códigos
    // existen si el handler la dejara pasar.
    rpc.mockResolvedValueOnce({
      data: null,
      error: { code: '42501', message: 'Acceso bloqueado temporalmente.' },
    })
    const bloqueado = await intentar('IPV-ABCDE', 'la-que-sea')

    // Mal formado: ni siquiera sale a la red.
    const malFormado = await intentar('hola', 'la-que-sea')

    expect(bloqueado).toMatchObject({
      estado: ceroFilas.estado,
      destino: ceroFilas.destino,
      cookie: ceroFilas.cookie,
    })
    expect(malFormado).toMatchObject({
      estado: ceroFilas.estado,
      destino: ceroFilas.destino,
      cookie: ceroFilas.cookie,
    })
    expect(ceroFilas.destino).toBe('http://localhost:3001/mi-vehiculo?e=1')
    expect(ceroFilas.cookie).toBeNull()
    expect(rpc).toHaveBeenCalledTimes(2)
  })

  it('los tres caminos tardan al menos el piso, incluido el que no llega a la base', async () => {
    rpc.mockResolvedValue({ data: [], error: null })
    const ceroFilas = await intentar('IPV-ABCDE', 'la-que-sea')
    const malFormado = await intentar('IPV-0OI11', 'la-que-sea')

    expect(ceroFilas.duracion).toBeGreaterThanOrEqual(PISO_INGRESO_MS)
    expect(malFormado.duracion).toBeGreaterThanOrEqual(PISO_INGRESO_MS)
  })

  it('con clave correcta deja la cookie y manda al cambio de clave si es el primer ingreso', async () => {
    rpc.mockResolvedValue({
      data: [
        {
          lead_id: 'c0000000-0000-0000-0000-000000000001',
          nombre: 'María Elena Mamani',
          debe_cambiar_clave: true,
        },
      ],
      error: null,
    })

    const entrada = await intentar('IPV-PRUEB', 'clave-de-prueba-1234')

    expect(entrada.destino).toBe('http://localhost:3001/mi-vehiculo/clave')
    expect(entrada.cookie).toContain('ipv_sesion_cliente=')
    expect(entrada.cookie).toContain('HttpOnly')
    expect(entrada.cookie).toContain('Secure')
    expect(entrada.cookie).toContain('SameSite=lax')
    expect(entrada.cookie).toContain('Path=/mi-vehiculo')
    expect(entrada.cookie).toContain('Max-Age=7200')
  })

  it('el código se normaliza antes de consultar: minúsculas y espacios entran igual', async () => {
    rpc.mockResolvedValue({ data: [], error: null })
    await intentar('  ipv-prueb  ', 'la-que-sea')

    expect(rpc).toHaveBeenCalledWith('portal_login', {
      p_access_code: 'IPV-PRUEB',
      p_password: 'la-que-sea',
    })
  })

  it('un POST declarado desde otro origen se rechaza sin tocar la base', async () => {
    const cuerpo = new FormData()
    cuerpo.set('codigo', 'IPV-PRUEB')
    cuerpo.set('clave', 'clave-de-prueba-1234')
    const respuesta = await POST(
      new Request('http://localhost:3001/mi-vehiculo/acceso', {
        method: 'POST',
        body: cuerpo,
        headers: { origin: 'https://sitio-de-otro.example' },
      }),
    )

    expect(respuesta.status).toBe(403)
    expect(rpc).not.toHaveBeenCalled()
  })
})

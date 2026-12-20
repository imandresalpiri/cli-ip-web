import { beforeEach, describe, expect, it, vi } from 'vitest'

/**
 * Mismo criterio que `acceso/route.test.ts`: se reemplaza el cliente de
 * servicio entero (acá con `rpc` y `storage`), así el test recorre el camino
 * real —handler, acción, esquema y repositorio— sin tocar la base.
 */
const rpc = vi.fn()
const from = vi.fn()
const createSignedUrl = vi.fn()
vi.mock('@/infra/supabase/portal/cliente', () => ({
  clientePortal: () => ({ schema: () => ({ rpc }), storage: { from } }),
}))

const leerSesionActual = vi.fn()
vi.mock('@/infra/supabase/portal/sesion-actual', () => ({ leerSesionActual }))

const { GET } = await import('./route')

const SESION_OK = {
  leadId: 'c0000000-0000-0000-0000-000000000001',
  nombre: 'María Elena Mamani',
  debeCambiarClave: false,
}

const ID_DOCUMENTO = 'd0000000-0000-0000-0000-000000000005'

// Forma real de `vehicle_documents.storage_path`, sin prefijo de bucket —
// `uploadVehicleDocument` en el CRM lo arma como `${vehicleId}/${ts}-${nombre}`.
const STORAGE_PATH = `${ID_DOCUMENTO}/1757684551000-titulo-de-propiedad.pdf`

function pedido(id: string) {
  return GET(new Request(`http://localhost:3001/mi-vehiculo/documentos/${id}`), {
    params: Promise.resolve({ id }),
  })
}

const DESTINO_FALLIDO = 'http://localhost:3001/mi-vehiculo?d=1'

function observable(respuesta: Response) {
  return {
    estado: respuesta.status,
    destino: respuesta.headers.get('location'),
    contentType: respuesta.headers.get('content-type'),
    contentDisposition: respuesta.headers.get('content-disposition'),
  }
}

function mockDocumentoEncontrado(tipo: string, storagePath = STORAGE_PATH) {
  rpc.mockResolvedValue({ data: [{ storage_path: storagePath, tipo }], error: null })
}

function mockFetchExitoso(contentType: string) {
  const respuesta = new Response(new ReadableStream(), { headers: { 'content-type': contentType } })
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respuesta))
}

let spyConsoleError: ReturnType<typeof vi.spyOn> | null = null

function resetearMocks() {
  rpc.mockReset()
  from.mockReset().mockReturnValue({ createSignedUrl })
  createSignedUrl.mockReset()
  leerSesionActual.mockReset()
  vi.stubGlobal('fetch', vi.fn())
  // Spía nueva en cada test: reusar la misma acumularía las llamadas de los
  // tests anteriores y los `not.toHaveBeenCalled()` darían falsos negativos.
  spyConsoleError?.mockRestore()
  spyConsoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined)
}

describe('GET /mi-vehiculo/documentos/[id] — caminos que vuelven al expediente', () => {
  beforeEach(resetearMocks)

  it('sin sesión redirige a ?d=1 sin llamar al RPC', async () => {
    leerSesionActual.mockResolvedValue(null)

    const respuesta = await pedido(ID_DOCUMENTO)

    expect(respuesta.status).toBe(303)
    expect(respuesta.headers.get('location')).toBe(DESTINO_FALLIDO)
    expect(rpc).not.toHaveBeenCalled()
  })

  it('con debeCambiarClave en true da la misma redirección sin llamar al RPC', async () => {
    leerSesionActual.mockResolvedValue({ ...SESION_OK, debeCambiarClave: true })

    const respuesta = await pedido(ID_DOCUMENTO)

    expect(respuesta.status).toBe(303)
    expect(respuesta.headers.get('location')).toBe(DESTINO_FALLIDO)
    expect(rpc).not.toHaveBeenCalled()
  })

  it('un id con formato inválido da la misma redirección sin llamar al RPC', async () => {
    leerSesionActual.mockResolvedValue(SESION_OK)

    const respuesta = await pedido('no-es-un-uuid')

    expect(respuesta.status).toBe(303)
    expect(respuesta.headers.get('location')).toBe(DESTINO_FALLIDO)
    expect(rpc).not.toHaveBeenCalled()
  })

  // Inexistente, de otro lead, no visible y tipo no permitido son, los
  // cuatro, cero filas de `web.portal_document_path`: un solo caso alcanza.
  // Es un resultado de AUTORIZACIÓN, no un fallo — no se loguea nada.
  it('el RPC sin filas (inexistente, de otro lead, no visible o tipo no permitido) da la misma redirección, sin loguear', async () => {
    leerSesionActual.mockResolvedValue(SESION_OK)
    rpc.mockResolvedValue({ data: [], error: null })

    const respuesta = await pedido(ID_DOCUMENTO)

    expect(respuesta.status).toBe(303)
    expect(respuesta.headers.get('location')).toBe(DESTINO_FALLIDO)
    expect(createSignedUrl).not.toHaveBeenCalled()
    expect(console.error).not.toHaveBeenCalled()
  })

  it('un error real del RPC (no cero filas) da la misma redirección pero lo deja logueado', async () => {
    leerSesionActual.mockResolvedValue(SESION_OK)
    rpc.mockResolvedValue({ data: null, error: { message: 'conexión perdida' } })

    const respuesta = await pedido(ID_DOCUMENTO)

    expect(respuesta.status).toBe(303)
    expect(respuesta.headers.get('location')).toBe(DESTINO_FALLIDO)
    expect(console.error).toHaveBeenCalled()
  })

  it('un fallo al firmar la URL da la misma redirección y lo deja logueado', async () => {
    leerSesionActual.mockResolvedValue(SESION_OK)
    mockDocumentoEncontrado('Título de propiedad')
    createSignedUrl.mockResolvedValue({ data: null, error: { message: 'no autorizado' } })

    const respuesta = await pedido(ID_DOCUMENTO)

    expect(respuesta.status).toBe(303)
    expect(respuesta.headers.get('location')).toBe(DESTINO_FALLIDO)
    expect(console.error).toHaveBeenCalled()
  })

  it('un fetch que no responde ok da la misma redirección y lo deja logueado', async () => {
    leerSesionActual.mockResolvedValue(SESION_OK)
    mockDocumentoEncontrado('Título de propiedad')
    createSignedUrl.mockResolvedValue({
      data: { signedUrl: 'https://storage.example/firmada' },
      error: null,
    })
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 500 })))

    const respuesta = await pedido(ID_DOCUMENTO)

    expect(respuesta.status).toBe(303)
    expect(respuesta.headers.get('location')).toBe(DESTINO_FALLIDO)
    expect(console.error).toHaveBeenCalled()
  })

  it('las respuestas de fallo son indistinguibles entre sí, autorización o infraestructura', async () => {
    leerSesionActual.mockResolvedValueOnce(null)
    const sinSesion = await pedido(ID_DOCUMENTO)

    leerSesionActual.mockResolvedValue(SESION_OK)
    rpc.mockResolvedValueOnce({ data: [], error: null })
    const ceroFilas = await pedido(ID_DOCUMENTO)

    rpc.mockResolvedValueOnce({ data: null, error: { message: 'conexión perdida' } })
    const errorRpc = await pedido(ID_DOCUMENTO)

    const formatoInvalido = await pedido('no-es-un-uuid')

    expect(observable(ceroFilas)).toEqual(observable(sinSesion))
    expect(observable(errorRpc)).toEqual(observable(sinSesion))
    expect(observable(formatoInvalido)).toEqual(observable(sinSesion))
  })
})

describe('GET /mi-vehiculo/documentos/[id] — camino feliz', () => {
  beforeEach(resetearMocks)

  it('firma contra el bucket vehicle-files con el storage_path completo, sin recortar', async () => {
    leerSesionActual.mockResolvedValue(SESION_OK)
    mockDocumentoEncontrado('Título de propiedad')
    createSignedUrl.mockResolvedValue({
      data: { signedUrl: 'https://storage.example/firmada' },
      error: null,
    })
    mockFetchExitoso('application/pdf')

    const respuesta = await pedido(ID_DOCUMENTO)

    expect(respuesta.status).toBe(200)
    expect(from).toHaveBeenCalledWith('vehicle-files')
    expect(createSignedUrl).toHaveBeenCalledWith(STORAGE_PATH, 60)
    expect(console.error).not.toHaveBeenCalled()
  })

  it('el content-disposition sale del tipo y la fecha, nunca del nombre de archivo', async () => {
    leerSesionActual.mockResolvedValue(SESION_OK)
    mockDocumentoEncontrado('Título de propiedad')
    createSignedUrl.mockResolvedValue({
      data: { signedUrl: 'https://storage.example/firmada' },
      error: null,
    })
    mockFetchExitoso('application/pdf')

    const respuesta = await pedido(ID_DOCUMENTO)

    expect(respuesta.headers.get('content-type')).toBe('application/pdf')
    expect(respuesta.headers.get('content-disposition')).toMatch(
      /^attachment; filename="titulo-de-propiedad-\d{4}-\d{2}-\d{2}\.pdf"$/,
    )
    expect(respuesta.headers.get('content-disposition')).not.toContain('1757684551000')
    expect(rpc).toHaveBeenCalledWith('portal_document_path', {
      p_lead_id: SESION_OK.leadId,
      p_document_id: ID_DOCUMENTO,
    })
  })
})

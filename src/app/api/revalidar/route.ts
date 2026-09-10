import { revalidateTag } from 'next/cache'
import { NextResponse } from 'next/server'
import { ETIQUETAS, Entrada, PERFIL_POR_ETIQUETA } from './esquemas/entrada'

export async function POST(request: Request) {
  const secreto = request.headers.get('x-secreto')
  const esperado = process.env['REVALIDATE_SECRET']

  if (!secreto || !esperado || secreto !== esperado) {
    return NextResponse.json({ ok: false }, { status: 401 })
  }

  const texto = await request.text()
  let cuerpo: unknown = {}
  if (texto.length > 0) {
    try {
      cuerpo = JSON.parse(texto)
    } catch {
      return NextResponse.json({ ok: false }, { status: 400 })
    }
  }

  const resultado = Entrada.safeParse(cuerpo)
  if (!resultado.success) {
    return NextResponse.json({ ok: false }, { status: 400 })
  }

  const etiquetas = resultado.data.etiquetas ?? ETIQUETAS
  for (const etiqueta of etiquetas) {
    revalidateTag(etiqueta, PERFIL_POR_ETIQUETA[etiqueta])
  }

  return NextResponse.json({ ok: true })
}

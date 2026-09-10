import { createHash, timingSafeEqual } from 'node:crypto'
import { revalidateTag } from 'next/cache'
import { NextResponse } from 'next/server'
import { ETIQUETAS, Entrada, PERFIL_POR_ETIQUETA } from './esquemas/entrada'

// `!==` sobre strings corta en el primer byte distinto y filtra el prefijo
// del secreto por timing. Se digiere primero (SHA-256) para que además la
// longitud del buffer no diga nada de la longitud real del secreto.
function secretosCoinciden(a: string, b: string): boolean {
  const hashA = createHash('sha256').update(a).digest()
  const hashB = createHash('sha256').update(b).digest()
  return timingSafeEqual(hashA, hashB)
}

export async function POST(request: Request) {
  const secreto = request.headers.get('x-secreto')
  const esperado = process.env['REVALIDATE_SECRET']

  if (!secreto || !esperado || !secretosCoinciden(secreto, esperado)) {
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

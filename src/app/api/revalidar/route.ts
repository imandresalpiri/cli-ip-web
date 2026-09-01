import { revalidateTag } from 'next/cache'
import { NextResponse } from 'next/server'

export function POST(request: Request) {
  const secreto = request.headers.get('x-secreto')
  const esperado = process.env['REVALIDATE_SECRET']

  if (!secreto || !esperado || secreto !== esperado) {
    return NextResponse.json({ ok: false }, { status: 401 })
  }

  revalidateTag('catalogo', 'hours')
  return NextResponse.json({ ok: true })
}

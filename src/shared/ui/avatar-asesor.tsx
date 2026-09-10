import Image from 'next/image'

type Props = {
  nombre: string
  avatarUrl: string | null
  /** 88px en la fila del listado, 160px en la lámina del perfil. */
  tamano?: number
}

function iniciales(nombre: string): string {
  const partes = nombre.trim().split(/\s+/)
  const primera = partes[0]?.[0] ?? ''
  const ultima = partes.length > 1 ? (partes[partes.length - 1]?.[0] ?? '') : ''
  return (primera + ultima).toUpperCase()
}

export function AvatarAsesor({ nombre, avatarUrl, tamano = 88 }: Props) {
  const estilo = { width: tamano, height: tamano }

  if (avatarUrl) {
    return (
      <Image
        src={avatarUrl}
        alt=""
        width={tamano}
        height={tamano}
        style={estilo}
        className="ring-(--regla) shrink-0 rounded-full object-cover object-top ring-1"
      />
    )
  }

  return (
    <div
      aria-hidden="true"
      style={estilo}
      className="etiqueta bg-papel-hondo text-tinta ring-(--regla) flex shrink-0 items-center justify-center rounded-full ring-1"
    >
      {iniciales(nombre)}
    </div>
  )
}

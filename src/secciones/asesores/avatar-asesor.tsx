import Image from 'next/image'

type Props = {
  nombre: string
  avatarUrl: string | null
}

function iniciales(nombre: string): string {
  const partes = nombre.trim().split(/\s+/)
  const primera = partes[0]?.[0] ?? ''
  const ultima = partes.length > 1 ? (partes[partes.length - 1]?.[0] ?? '') : ''
  return (primera + ultima).toUpperCase()
}

export function AvatarAsesor({ nombre, avatarUrl }: Props) {
  if (avatarUrl) {
    return (
      <Image
        src={avatarUrl}
        alt=""
        width={88}
        height={88}
        className="ring-(--regla) size-[88px] shrink-0 rounded-full object-cover object-top ring-1"
      />
    )
  }

  return (
    <div
      aria-hidden="true"
      className="etiqueta bg-papel-hondo text-tinta ring-(--regla) flex size-[88px] shrink-0 items-center justify-center rounded-full ring-1"
    >
      {iniciales(nombre)}
    </div>
  )
}

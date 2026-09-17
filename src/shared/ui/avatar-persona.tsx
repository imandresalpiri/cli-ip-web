type Props = {
  nombre: string
  avatarUrl: string | null
  /** 88px en la fila de asesores, 160px en la lámina de perfil, 32px en la firma de una guía. */
  tamano?: number
}

function iniciales(nombre: string): string {
  const partes = nombre.trim().split(/\s+/)
  const primera = partes[0]?.[0] ?? ''
  const ultima = partes.length > 1 ? (partes[partes.length - 1]?.[0] ?? '') : ''
  return (primera + ultima).toUpperCase()
}

/**
 * Compartido entre `entities/asesor` y el autor de `entities/guia`: los dos
 * salen de `profiles` (avatar + nombre + iniciales de respaldo), así que es
 * el mismo componente, no una copia. Movido de `avatar-asesor.tsx` cuando
 * apareció el segundo consumidor real que no es un asesor.
 */
export function AvatarPersona({ nombre, avatarUrl, tamano = 88 }: Props) {
  const estilo = { width: tamano, height: tamano }

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt=""
        width={tamano}
        height={tamano}
        loading="lazy"
        decoding="async"
        style={estilo}
        className="ring-(--velo) shrink-0 rounded-full object-cover object-top ring-1"
      />
    )
  }

  return (
    <div
      aria-hidden="true"
      style={estilo}
      className="etiqueta bg-papel-hondo text-tinta ring-(--velo) flex shrink-0 items-center justify-center rounded-full ring-1"
    >
      {iniciales(nombre)}
    </div>
  )
}

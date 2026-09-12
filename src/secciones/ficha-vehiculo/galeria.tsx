'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { calcularBadgeCierre, type BadgeCierre as BadgeCierreValor } from '@/shared/fecha'
import type { OrigenVehiculo } from '@/shared/tipos/dominio'
import { BadgeCierre } from '@/shared/ui/badge-cierre'

type Props = {
  imagenes: string[]
  titulo: string
  lote: string | null
  origen: OrigenVehiculo
  finSubastaUtc: string | null
}

function Miniatura({
  imagen,
  posicion,
  activa,
  total,
  onSeleccionar,
  onNavegar,
  botonRef,
}: {
  imagen: string
  posicion: number
  activa: boolean
  total: number
  onSeleccionar: () => void
  onNavegar: (direccion: 1 | -1) => void
  botonRef: (elemento: HTMLButtonElement | null) => void
}) {
  return (
    <li>
      <button
        ref={botonRef}
        type="button"
        onClick={onSeleccionar}
        onKeyDown={(evento) => {
          if (evento.key === 'ArrowRight') {
            evento.preventDefault()
            onNavegar(1)
          } else if (evento.key === 'ArrowLeft') {
            evento.preventDefault()
            onNavegar(-1)
          }
        }}
        aria-label={`Foto ${(posicion + 1).toString()} de ${total.toString()}`}
        aria-current={activa}
        className="relative block h-13.5 w-19 shrink-0 border-2 border-transparent data-[activa=true]:border-tinta"
        data-activa={activa}
      >
        <Image src={imagen} alt="" fill sizes="76px" className="object-cover" />
      </button>
    </li>
  )
}

export function Galeria({ imagenes, titulo, lote, origen, finSubastaUtc }: Props) {
  const [indice, setIndice] = useState(0)
  const [badgeCierre, setBadgeCierre] = useState<BadgeCierreValor | null>(null)
  const botonesRef = useRef<(HTMLButtonElement | null)[]>([])

  useEffect(() => {
    const cuadro = requestAnimationFrame(() => {
      setBadgeCierre(calcularBadgeCierre(finSubastaUtc, origen, Date.now()))
    })
    return () => cancelAnimationFrame(cuadro)
  }, [finSubastaUtc, origen])

  if (imagenes.length === 0) {
    return (
      <div className="bg-papel-hondo border-(--linea) aspect-16/10 w-full rounded-(--radius-panel) border" />
    )
  }

  const activa = imagenes[indice]

  function navegar(desde: number, direccion: 1 | -1) {
    const siguiente = Math.max(0, Math.min(imagenes.length - 1, desde + direccion))
    setIndice(siguiente)
    botonesRef.current[siguiente]?.focus()
  }

  return (
    <div>
      <div className="relative aspect-16/10 w-full overflow-hidden rounded-(--radius-panel)">
        {activa ? (
          <Image
            src={activa}
            alt={titulo}
            fill
            priority={indice === 0}
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        ) : null}
        <div className="absolute inset-x-2 top-2 flex items-center gap-1.5">
          {lote ? (
            <span className="etiqueta bg-papel/90 rounded-chico px-1.5 py-0.5">Lote {lote}</span>
          ) : null}
          {imagenes.length > 1 ? (
            <span className="etiqueta bg-papel/90 rounded-chico px-1.5 py-0.5">
              FOTO {indice + 1} DE {imagenes.length}
            </span>
          ) : null}
        </div>
        <span className="absolute right-2 top-2">
          <BadgeCierre badge={badgeCierre} />
        </span>
      </div>
      {imagenes.length > 1 ? (
        <ul className="mt-3 flex gap-2 overflow-x-auto">
          {imagenes.map((imagen, posicion) => (
            <Miniatura
              key={imagen}
              imagen={imagen}
              posicion={posicion}
              activa={posicion === indice}
              total={imagenes.length}
              onSeleccionar={() => setIndice(posicion)}
              onNavegar={(direccion) => navegar(posicion, direccion)}
              botonRef={(elemento) => {
                botonesRef.current[posicion] = elemento
              }}
            />
          ))}
        </ul>
      ) : null}
    </div>
  )
}

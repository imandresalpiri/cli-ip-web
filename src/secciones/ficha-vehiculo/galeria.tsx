'use client'

import Image from 'next/image'
import { useState } from 'react'

type Props = { imagenes: string[]; titulo: string }

export function Galeria({ imagenes, titulo }: Props) {
  const [indice, setIndice] = useState(0)

  if (imagenes.length === 0) {
    return <div className="bg-papel-hondo border-(--regla) aspect-4/3 w-full border" />
  }

  const activa = imagenes[indice]

  return (
    <div>
      <div className="border-(--regla) relative aspect-4/3 w-full border">
        {activa ? (
          <Image
            src={activa}
            alt={titulo}
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        ) : null}
      </div>
      {imagenes.length > 1 ? (
        <ul className="mt-3 flex gap-2 overflow-x-auto">
          {imagenes.map((imagen, posicion) => (
            <li key={imagen}>
              <button
                type="button"
                onClick={() => setIndice(posicion)}
                aria-label={`Foto ${(posicion + 1).toString()} de ${imagenes.length.toString()}`}
                aria-current={posicion === indice}
                className="border-(--control) relative block size-16 shrink-0 border data-[activa=true]:border-tinta"
                data-activa={posicion === indice}
              >
                <Image src={imagen} alt="" fill sizes="64px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

'use client'

import { useState, type FormEvent } from 'react'
import { useQueryStates } from 'nuqs'
import { parsersFiltrosCatalogo } from '../esquemas/filtros'

/** Filtra por título, marca o modelo, con un solo criterio de texto — no es
 * el buscador global que la cabecera descarta a propósito
 * (`design/direccion-de-arte.md`, «Sin buscador en la cabecera»), es una
 * faceta más de esta pantalla. Se aplica al enviar (Enter o el botón), nunca
 * por tecla: mismo contrato que el panel de filtros — sin debounce, sin
 * navegar en cada `onChange`. `useQueryStates` lee y escribe la URL de la
 * página donde se monta, así que no necesita un `basePath` propio como los
 * enlaces server-rendered del resto del catálogo. */
export function BuscadorCatalogo() {
  const [aplicado, setEstado] = useQueryStates(parsersFiltrosCatalogo, { shallow: false })

  // Mismo patrón que `useFiltrosPendientes`: si `q` cambia por otro camino
  // (un chip, «QUITAR TODOS», atrás del navegador), el campo se resincroniza
  // durante el render, no con un efecto aparte.
  const qAplicado = aplicado.q ?? ''
  const [valor, setValor] = useState(qAplicado)
  const [sincronizado, setSincronizado] = useState(qAplicado)
  if (qAplicado !== sincronizado) {
    setSincronizado(qAplicado)
    setValor(qAplicado)
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const limpio = valor.trim()
    // Sin esto, enviar sin haber cambiado nada navegaría igual y volvería a
    // la página 1 de una búsqueda en la que el visitante ya estaba parado.
    if (limpio === qAplicado) return
    void setEstado({ q: limpio.length > 0 ? limpio : null, pagina: null })
  }

  return (
    <form role="search" onSubmit={enviar} className="flex gap-2">
      <label className="dato flex h-10 min-w-0 flex-1 items-center border border-(--cota) bg-papel px-3">
        <span className="sr-only">Buscar por título, marca o modelo</span>
        <input
          type="search"
          value={valor}
          onChange={(evento) => setValor(evento.target.value)}
          placeholder="Buscar por título, marca o modelo"
          className="min-w-0 flex-1 outline-none"
        />
      </label>
      <button
        type="submit"
        className="etiqueta border-(--cota) hover:bg-papel-hondo h-10 shrink-0 border px-4"
      >
        Buscar
      </button>
    </form>
  )
}

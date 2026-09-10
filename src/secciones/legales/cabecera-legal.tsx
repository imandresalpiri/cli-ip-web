type Props = {
  titulo: string
  bajada: string
}

export function CabeceraLegal({ titulo, bajada }: Props) {
  return (
    <div className="border-(--regla) relative border-b py-12">
      <div className="guias" aria-hidden="true" />
      <div className="px-margen relative mx-auto max-w-(--ancho-max)">
        <p className="etiqueta">Legal</p>
        <h1 className="display mt-2 text-carbon">{titulo}</h1>
        <p className="mt-4 max-w-prose text-(--tenue)">{bajada}</p>
      </div>
    </div>
  )
}

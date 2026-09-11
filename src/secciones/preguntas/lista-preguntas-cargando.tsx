export function ListaPreguntasCargando() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-8">
      {Array.from({ length: 4 }, (_, indice) => (
        <div key={indice} className="border-(--regla) border-t pt-6">
          <div className="bg-papel-hondo h-5 w-2/3 animate-pulse" />
          <div className="bg-papel-hondo mt-3 h-4 w-full animate-pulse" />
          <div className="bg-papel-hondo mt-2 h-4 w-4/5 animate-pulse" />
        </div>
      ))}
    </div>
  )
}

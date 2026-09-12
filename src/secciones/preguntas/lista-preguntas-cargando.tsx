export function ListaPreguntasCargando() {
  return (
    <div aria-hidden="true" className="flex flex-wrap gap-10">
      <div className="bg-papel-hondo h-48 w-full max-w-50 flex-[1_1_200px] animate-pulse" />
      <div className="flex min-w-0 flex-[4_1_520px] flex-col gap-8">
        {Array.from({ length: 4 }, (_, indice) => (
          <div key={indice} className="border-(--linea) border-t pt-6">
            <div className="bg-papel-hondo h-5 w-2/3 animate-pulse" />
            <div className="bg-papel-hondo mt-3 h-4 w-full animate-pulse" />
            <div className="bg-papel-hondo mt-2 h-4 w-4/5 animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  )
}

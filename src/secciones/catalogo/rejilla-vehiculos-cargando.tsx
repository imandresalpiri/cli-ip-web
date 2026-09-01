export function RejillaVehiculosCargando() {
  return (
    <ul aria-hidden="true" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 8 }, (_, indice) => (
        <li key={indice} className="border-(--regla) border p-3">
          <div className="bg-papel-hondo aspect-4/3 w-full animate-pulse" />
          <div className="bg-papel-hondo mt-3 h-4 w-3/4 animate-pulse" />
          <div className="bg-papel-hondo mt-2 h-4 w-1/2 animate-pulse" />
        </li>
      ))}
    </ul>
  )
}

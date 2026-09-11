export function ListaGuiasCargando() {
  return (
    <ul aria-hidden="true">
      {Array.from({ length: 4 }, (_, indice) => (
        <li key={indice} className="border-(--regla) border-t py-4">
          <div className="bg-papel-hondo h-3 w-16 animate-pulse" />
          <div className="bg-papel-hondo mt-3 h-5 w-2/3 animate-pulse" />
          <div className="bg-papel-hondo mt-2 h-4 w-full animate-pulse" />
        </li>
      ))}
    </ul>
  )
}

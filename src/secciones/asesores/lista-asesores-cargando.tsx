export function ListaAsesoresCargando() {
  return (
    <ul aria-hidden="true">
      {Array.from({ length: 4 }, (_, indice) => (
        <li
          key={indice}
          className="border-(--regla) grid grid-cols-[88px_1fr] items-center gap-x-4 gap-y-2 border-t py-4"
        >
          <div className="bg-papel-hondo size-[88px] animate-pulse rounded-full" />
          <div>
            <div className="bg-papel-hondo h-4 w-1/3 animate-pulse" />
            <div className="bg-papel-hondo mt-2 h-3 w-1/4 animate-pulse" />
          </div>
        </li>
      ))}
    </ul>
  )
}

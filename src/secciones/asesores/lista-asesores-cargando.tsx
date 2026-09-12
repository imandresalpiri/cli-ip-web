export function ListaAsesoresCargando() {
  return (
    <ul aria-hidden="true" className="grid grid-cols-[repeat(auto-fill,minmax(285px,1fr))] gap-6">
      {Array.from({ length: 4 }, (_, indice) => (
        <li
          key={indice}
          className="border-(--linea) rounded-(--radius-panel) flex flex-col items-center gap-3 border p-6"
        >
          <div className="bg-papel-hondo size-18.5 animate-pulse rounded-full" />
          <div className="w-full">
            <div className="bg-papel-hondo mx-auto h-4 w-2/3 animate-pulse" />
            <div className="bg-papel-hondo mx-auto mt-2 h-3 w-1/2 animate-pulse" />
          </div>
        </li>
      ))}
    </ul>
  )
}

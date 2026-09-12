/** La fila real de lo que el sitio pone hoy, y solo eso — `.claude/rules/legales.md`. */
export function TablaCookies() {
  return (
    <div className="border-(--linea) rounded-(--radius-panel) mt-4 overflow-x-auto border">
      <table className="w-full border-collapse text-left">
        <thead className="bg-papel-hondo">
          <tr className="border-(--linea-2) border-b">
            <th scope="col" className="etiqueta px-4 py-3">
              Cookie
            </th>
            <th scope="col" className="etiqueta px-4 py-3">
              Tipo
            </th>
            <th scope="col" className="etiqueta px-4 py-3">
              Para qué
            </th>
            <th scope="col" className="etiqueta px-4 py-3">
              Vida
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="dato px-4 py-3">visitante</td>
            <td className="dato px-4 py-3">Técnica, propia</td>
            <td className="dato px-4 py-3">
              Que te toque el mismo asesor si volvés, y medición agregada
            </td>
            <td className="dato px-4 py-3">1 año</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

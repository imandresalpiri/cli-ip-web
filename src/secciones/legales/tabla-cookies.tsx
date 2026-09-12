/**
 * Las filas reales de lo que el sitio pone hoy, y solo eso —
 * `.claude/rules/legales.md`. Una fila se agrega en el mismo commit que pone la
 * cookie, nunca antes: una tabla que anuncia lo que todavía no existe es una
 * política falsa.
 */
const COOKIES = [
  {
    nombre: 'visitante',
    tipo: 'Técnica, propia',
    para: 'Que te toque el mismo asesor si volvés, y medición agregada',
    vida: '1 año',
  },
  {
    nombre: 'ipv_sesion_cliente',
    tipo: 'Técnica, propia, estrictamente necesaria',
    para: 'Mantener abierta tu sesión en el acceso de cliente. Solo se pone si entrás a /mi-vehiculo',
    vida: '2 horas, se renueva mientras estés usando el acceso',
  },
]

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
          {/* El separador va solo entre filas: la cabecera ya trae su propio
              borde inferior y doblarlo se ve como una línea gruesa. */}
          {COOKIES.map((cookie, i) => (
            <tr key={cookie.nombre} className={i > 0 ? 'border-(--linea-2) border-t' : undefined}>
              <td className="dato px-4 py-3">{cookie.nombre}</td>
              <td className="dato px-4 py-3">{cookie.tipo}</td>
              <td className="dato px-4 py-3">{cookie.para}</td>
              <td className="dato px-4 py-3">{cookie.vida}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

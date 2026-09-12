/**
 * La pantalla que se ve al entrar, mientras el expediente no está construido.
 *
 * `docs/CONVERSION.md` trata «el acceso de cliente cuando todavía no hay
 * novedades» como una de las cuatro piezas de diseño del sitio: una pantalla
 * vacía parece rota. Esta dice qué pasa y qué sigue, aunque todavía no tenga
 * ningún dato del vehículo que mostrar.
 */
export function Bienvenida({ nombre }: { nombre: string }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-(--radius-panel) border border-(--linea) bg-papel shadow-(--shadow-carta) p-6">
        <p className="etiqueta">Sesión abierta</p>
        <p className="display mt-2 text-carbon">Hola, {nombre}</p>
        <p className="mt-4 max-w-prose text-(--tenue)">
          Tu acceso quedó listo. El seguimiento de tu vehículo —en qué estado está, dónde va y qué
          documentos hay cargados— se publica en esta misma pantalla en la próxima entrega.
        </p>
        <p className="dato mt-4 text-(--tenue)">
          Mientras tanto, cualquier novedad te la cuenta tu asesor por WhatsApp, como hasta ahora.
        </p>
      </div>

      <form method="post" action="/mi-vehiculo/salida">
        <button
          type="submit"
          className="etiqueta rounded-(--radius) border border-(--cota) px-5 py-3 text-carbon"
        >
          Cerrar sesión
        </button>
      </form>
    </div>
  )
}

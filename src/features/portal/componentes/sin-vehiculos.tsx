import { LaminaVacia } from '@/shared/ui/lamina-vacia'

/**
 * El estado de cero vehículos en el expediente — uno de los cuatro momentos
 * de `docs/CONVERSION.md` que hay que tratar como diseño, no como pantalla
 * vacía. Reusa la lámina compartida de «Vacíos y 404» y el tono tranquilo que
 * tenía `Bienvenida` (el placeholder que esta pantalla reemplaza).
 */
export function SinVehiculos() {
  return (
    <LaminaVacia>
      <p className="etiqueta">Sin vehículos todavía</p>
      <p className="max-w-prose text-(--tenue)">
        Todavía no hay ningún vehículo cargado en tu expediente. En cuanto tu asesor confirme uno,
        aparece acá con su estado y su seguimiento.
      </p>
      <p className="dato text-(--tenue)">
        Mientras tanto, cualquier novedad te la cuenta tu asesor por WhatsApp, como hasta ahora.
      </p>
    </LaminaVacia>
  )
}

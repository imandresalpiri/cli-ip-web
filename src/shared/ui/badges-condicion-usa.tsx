import { BadgeCondicion } from './badge-condicion'

/** Los dos badges de condición reales de `usa`, con su texto declarativo
 * (`design/direccion-de-arte.md`, «La tarjeta de lote»): `✓ Enciende y
 * anda`/`✕ No enciende`, `✓ Con llave`/`✕ Sin llave` — nunca «SÍ»/«NO»
 * sueltos. `china` y `oficina` no los reciben, son estructuralmente `null`
 * ahí: ver `ChipEstadoOrigen` en `origen-vehiculo.tsx`. */
export function BadgesCondicionUsa({
  enciendeYAnda,
  tieneLlave,
}: {
  enciendeYAnda: boolean | null
  tieneLlave: boolean | null
}) {
  return (
    <>
      <BadgeCondicion
        valor={enciendeYAnda}
        etiquetaVerdadero="Enciende y anda"
        etiquetaFalso="No enciende"
      />
      <BadgeCondicion valor={tieneLlave} etiquetaVerdadero="Con llave" etiquetaFalso="Sin llave" />
    </>
  )
}

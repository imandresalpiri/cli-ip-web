import { BotonContactar } from '@/features/contacto/componentes/boton-contactar'
import { solicitarAsesor } from './acciones'

/** El contacto de la página de un enlace viejo: `boton_general` (no hay un
 * vehículo al que atar el mensaje) y, con `?asesor=` publicado, directo a esa
 * persona. */
export function BotonContactarFicha({
  rutaOrigen,
  asesor,
}: {
  rutaOrigen: string
  asesor: { nombre: string; handle: string } | null
}) {
  const accion = solicitarAsesor.bind(null, {
    fuente: 'boton_general',
    rutaOrigen,
    asesorHandle: asesor?.handle,
  })
  return (
    <BotonContactar
      accion={accion}
      {...(asesor ? { etiqueta: `Contactar a ${asesor.nombre}` } : {})}
    />
  )
}

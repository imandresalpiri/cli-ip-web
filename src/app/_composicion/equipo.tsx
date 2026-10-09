import { connection } from 'next/server'
import { BotonContactar } from '@/features/contacto/componentes/boton-contactar'
import { asesorRepositorio } from '@/infra/repositorios/asesores'
import { Equipo, EquipoNoDisponible } from '@/secciones/home/equipo'
import { TarjetaAsesor } from '@/shared/ui/tarjeta-asesor'
import { solicitarAsesor } from './acciones'

const LIMITE_EQUIPO = 4

/**
 * El bloque «Equipo» de home. Va tras su propio `<Suspense>` para que una
 * falla de lectura de asesores no tumbe el home entero, y para que `listar()`
 * lanzando se muestre como «no pudimos cargar», no como un equipo vacío.
 */
export async function EquipoConectado() {
  let asesores
  try {
    asesores = await asesorRepositorio.listar()
  } catch {
    // Misma razón que en `/asesores`: que el mensaje no se congele en el HTML
    // prerenderizado.
    await connection()
    return <EquipoNoDisponible />
  }

  return (
    <Equipo>
      {asesores.slice(0, LIMITE_EQUIPO).map((asesor) => {
        // 'perfil_asesor', no una fuente nueva: es el mismo contacto directo
        // a un asesor puntual (`asesorHandle`) que ya usa `/a/[handle]`, solo
        // que disparado desde la tarjeta de «Equipo» en vez del perfil.
        const accionContacto = solicitarAsesor.bind(null, {
          fuente: 'perfil_asesor',
          rutaOrigen: '/',
          asesorHandle: asesor.handle,
        })
        return (
          <TarjetaAsesor
            key={asesor.id}
            asesor={asesor}
            botonContacto={
              <BotonContactar accion={accionContacto} etiqueta={`Contactar a ${asesor.nombre}`} />
            }
          />
        )
      })}
    </Equipo>
  )
}

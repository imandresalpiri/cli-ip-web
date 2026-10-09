import { connection } from 'next/server'
import { Suspense } from 'react'
import type { ReactNode } from 'react'
import { BotonContactar } from '@/features/contacto/componentes/boton-contactar'
import { RegistradorEvento } from '@/features/medicion/componentes/registrador-evento'
import { asesorRepositorio } from '@/infra/repositorios/asesores'
import { AsesoresError } from '@/shared/ui/asesores-error'
import { AsesoresVacio } from '@/secciones/asesores/asesores-vacio'
import { CabeceraAsesores } from '@/secciones/asesores/cabecera-asesores'
import { ListaAsesores } from '@/secciones/asesores/lista-asesores'
import { ListaAsesoresCargando } from '@/secciones/asesores/lista-asesores-cargando'
import { construirBreadcrumbListJsonLd } from '@/shared/breadcrumb'
import { urlSitio } from '@/shared/config'
import { JsonLd } from '@/shared/ui/jsonld'
import { TarjetaAsesor } from '@/shared/ui/tarjeta-asesor'
import { registrarEvento, solicitarAsesor } from '../_composicion/acciones'

const breadcrumb = construirBreadcrumbListJsonLd([
  { nombre: 'Inicio', url: `${urlSitio}/` },
  { nombre: 'Asesores', url: `${urlSitio}/asesores` },
])

async function ResultadoAsesores({ botonContacto }: { botonContacto: ReactNode }) {
  let asesores
  try {
    asesores = await asesorRepositorio.listar()
  } catch {
    // `await connection()` saca este bloque del shell prerenderizado: sin él,
    // una falla durante el build quedaría congelada en el HTML estático. Con
    // él, el mensaje solo existe en una petición real, y la próxima vuelve a
    // intentar la lectura (la excepción no se cachea).
    await connection()
    return <AsesoresError href="/asesores" />
  }
  if (asesores.length === 0) return <AsesoresVacio botonContacto={botonContacto} />
  return (
    <ListaAsesores>
      {asesores.map((asesor) => {
        // 'perfil_asesor', no una fuente nueva: es el mismo contacto directo
        // a un asesor puntual (`asesorHandle`) que ya usa `/a/[handle]`, solo
        // que disparado desde la tarjeta del listado en vez del perfil.
        const accionContacto = solicitarAsesor.bind(null, {
          fuente: 'perfil_asesor',
          rutaOrigen: '/asesores',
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
    </ListaAsesores>
  )
}

export default function Page() {
  const accionEvento = registrarEvento.bind(null, { tipo: 'page_view', rutaOrigen: '/asesores' })
  const accionContacto = solicitarAsesor.bind(null, { fuente: 'listado', rutaOrigen: '/asesores' })
  const botonContacto = <BotonContactar accion={accionContacto} />

  return (
    <>
      <RegistradorEvento accion={accionEvento} />
      <JsonLd data={breadcrumb} />
      <CabeceraAsesores botonContacto={botonContacto} />
      <div className="px-margen py-seccion mx-auto max-w-(--ancho-max)">
        <Suspense fallback={<ListaAsesoresCargando />}>
          <ResultadoAsesores botonContacto={botonContacto} />
        </Suspense>
      </div>
    </>
  )
}

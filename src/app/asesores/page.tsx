import { Suspense } from 'react'
import type { ReactNode } from 'react'
import { BotonContactar } from '@/features/contacto/componentes/boton-contactar'
import { RegistradorEvento } from '@/features/medicion/componentes/registrador-evento'
import { asesorRepositorio } from '@/infra/repositorios/asesores'
import { AsesoresVacio } from '@/secciones/asesores/asesores-vacio'
import { CabeceraAsesores } from '@/secciones/asesores/cabecera-asesores'
import { ListaAsesores } from '@/secciones/asesores/lista-asesores'
import { ListaAsesoresCargando } from '@/secciones/asesores/lista-asesores-cargando'
import { construirBreadcrumbListJsonLd } from '@/shared/breadcrumb'
import { urlSitio } from '@/shared/config'
import { JsonLd } from '@/shared/ui/jsonld'
import { registrarEvento, solicitarAsesor } from '../_composicion/acciones'

const breadcrumb = construirBreadcrumbListJsonLd([
  { nombre: 'Inicio', url: `${urlSitio}/` },
  { nombre: 'Asesores', url: `${urlSitio}/asesores` },
])

async function ResultadoAsesores({ botonContacto }: { botonContacto: ReactNode }) {
  const asesores = await asesorRepositorio.listar()
  if (asesores.length === 0) return <AsesoresVacio botonContacto={botonContacto} />
  return <ListaAsesores asesores={asesores} />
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
      <div className="px-margen py-seccion relative mx-auto max-w-(--ancho-max)">
        <div className="guias" aria-hidden="true" />
        <Suspense fallback={<ListaAsesoresCargando />}>
          <ResultadoAsesores botonContacto={botonContacto} />
        </Suspense>
      </div>
    </>
  )
}

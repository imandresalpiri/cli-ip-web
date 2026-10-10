import { Suspense } from 'react'
import { BotonContactar } from '@/features/contacto/componentes/boton-contactar'
import { fotoPerfil } from '@/entities/vehiculo/foto-perfil'
import { tableroSubastas } from '@/entities/vehiculo/tablero-subastas'
import { RegistradorEvento } from '@/features/medicion/componentes/registrador-evento'
import { vehiculoRepositorio } from '@/infra/repositorios/vehiculos'
import { ComoFunciona } from '@/secciones/home/como-funciona'
import { FranjaReloj } from '@/secciones/home/franja-reloj'
import { Hero } from '@/secciones/home/hero'
import { HojaCondicion } from '@/secciones/home/hoja-condicion'
import { Plano } from '@/secciones/home/plano'
import { TableroSubastas } from '@/secciones/home/tablero-subastas'
import { TresOrigenes } from '@/secciones/home/tres-origenes'
import { registrarEvento, solicitarAsesor } from './_composicion/acciones'
import { EquipoConectado } from './_composicion/equipo'
import { InventarioSinRemateConectado } from './_composicion/inventario-sin-remate'
import { portadaHome } from './_composicion/portada'
import { SelloHojaConectado } from './_composicion/sello-hoja'

export default async function Home() {
  const [portada, conteo] = await Promise.all([
    portadaHome(),
    vehiculoRepositorio.conteoPorOrigen(),
  ])
  // Sin subastas abiertas, el lote en stock; sin eso tampoco, el más reciente
  // (que puede ser una subasta cerrada o sin fecha): el hero nunca queda sin
  // datos si hay algo publicado (`docs/DECISIONES.md`, 2026-09-01).
  const vehiculoHero =
    portada.destacado ?? portada.enStock ?? (await vehiculoRepositorio.masReciente())
  // La hoja presenta el lote del reloj o, sin subastas abiertas, el lote en
  // stock. Es siempre el mismo lote del hero, así que su botón de contacto usa
  // la misma acción; una subasta cerrada o sin fecha no tiene hoja en la home.
  const loteHoja = portada.destacado ?? portada.enStock

  const accionContacto = solicitarAsesor.bind(null, {
    fuente: 'boton_general',
    rutaOrigen: '/',
    vehiculoId: vehiculoHero?.id,
    origen: vehiculoHero?.origen,
  })
  const accionEvento = registrarEvento.bind(null, { tipo: 'page_view', rutaOrigen: '/' })

  return (
    <>
      <RegistradorEvento accion={accionEvento} />
      <div className="flex min-h-[calc(100svh-var(--alto-cabecera))] flex-col">
        <Hero
          conteo={portada.conteo}
          totalLotes={conteo.total}
          botonContacto={<BotonContactar accion={accionContacto} />}
          figura={
            vehiculoHero ? (
              <Plano vehiculo={vehiculoHero} fotoPerfil={fotoPerfil(vehiculoHero)} />
            ) : null
          }
        />
        <FranjaReloj
          cierres={portada.proximosCierres}
          enStock={portada.enStock}
          ahoraMs={portada.ahoraMs}
        />
      </div>
      <TableroSubastas tablero={tableroSubastas(portada.abiertas, portada.ahoraMs)} />
      {loteHoja ? (
        <HojaCondicion
          vehiculo={loteHoja}
          sello={<SelloHojaConectado vehiculo={loteHoja} ahoraMs={portada.ahoraMs} />}
          botonContacto={<BotonContactar accion={accionContacto} />}
        />
      ) : null}
      <InventarioSinRemateConectado
        stock={portada.stock}
        excluirId={loteHoja?.id}
        ahoraMs={portada.ahoraMs}
      />
      <ComoFunciona />
      <TresOrigenes porOrigen={conteo.porOrigen} />
      <Suspense fallback={null}>
        <EquipoConectado />
      </Suspense>
    </>
  )
}

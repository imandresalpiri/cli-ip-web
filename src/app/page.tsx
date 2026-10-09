import { Suspense } from 'react'
import { BotonContactar } from '@/features/contacto/componentes/boton-contactar'
import { RegistradorEvento } from '@/features/medicion/componentes/registrador-evento'
import { vehiculoRepositorio } from '@/infra/repositorios/vehiculos'
import { ComoFunciona } from '@/secciones/home/como-funciona'
import { Hero } from '@/secciones/home/hero'
import { TresOrigenes } from '@/secciones/home/tres-origenes'
import { registrarEvento, solicitarAsesor } from './_composicion/acciones'
import { BarraVentaConectada } from './_composicion/barra-venta'
import { CierranHoyConectada } from './_composicion/cierran-hoy'
import { EquipoConectado } from './_composicion/equipo'
import { LotesDestacadosConectada } from './_composicion/lotes-destacados'

export default async function Home() {
  const [destacados, conteo] = await Promise.all([
    vehiculoRepositorio.destacados(1),
    vehiculoRepositorio.conteoPorOrigen(),
  ])
  const vehiculoHero = destacados[0] ?? (await vehiculoRepositorio.masReciente())

  const accionContacto = solicitarAsesor.bind(null, {
    fuente: 'boton_general',
    rutaOrigen: '/',
    vehiculoId: vehiculoHero?.id,
    origen: vehiculoHero?.origen,
  })
  const accionEvento = registrarEvento.bind(null, { tipo: 'page_view', rutaOrigen: '/' })

  return (
    <>
      <Suspense fallback={null}>
        <BarraVentaConectada />
      </Suspense>
      <RegistradorEvento accion={accionEvento} />
      <Hero
        vehiculo={vehiculoHero}
        totalLotes={conteo.total}
        botonContacto={<BotonContactar accion={accionContacto} />}
      />
      <Suspense fallback={null}>
        <CierranHoyConectada />
      </Suspense>
      <Suspense fallback={null}>
        <LotesDestacadosConectada vehiculoHeroId={vehiculoHero?.id} />
      </Suspense>
      <ComoFunciona />
      <TresOrigenes porOrigen={conteo.porOrigen} />
      <Suspense fallback={null}>
        <EquipoConectado />
      </Suspense>
    </>
  )
}

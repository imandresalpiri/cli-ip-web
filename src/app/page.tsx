import { Suspense } from 'react'
import { BotonContactar } from '@/features/contacto/componentes/boton-contactar'
import { RegistradorEvento } from '@/features/medicion/componentes/registrador-evento'
import { vehiculoRepositorio } from '@/infra/repositorios/vehiculos'
import { ComoFunciona } from '@/secciones/home/como-funciona'
import { HeroHojaTecnica } from '@/secciones/home/hero-hoja-tecnica'
import { InventarioReciente } from '@/secciones/home/inventario-reciente'
import { BarraVentaConectada } from './_composicion/barra-venta'
import { registrarEvento, solicitarAsesor } from './_composicion/acciones'

export default async function Home() {
  const [destacados, listado] = await Promise.all([
    vehiculoRepositorio.destacados(1),
    vehiculoRepositorio.listar(),
  ])
  const vehiculoHero = destacados[0] ?? (await vehiculoRepositorio.masReciente())
  const recientes = listado.filter((v) => v.id !== vehiculoHero?.id).slice(0, 6)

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
      <HeroHojaTecnica
        vehiculo={vehiculoHero}
        botonContacto={<BotonContactar accion={accionContacto} />}
      />
      <ComoFunciona />
      <InventarioReciente vehiculos={recientes} />
    </>
  )
}

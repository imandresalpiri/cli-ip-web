// Lectura de solo lectura de los lotes publicados, vía PostgREST y con las
// mismas credenciales públicas que usa el sitio (`infra/supabase/publico.ts`).
// Los e2e del catálogo no asumen qué hay en la base: piden aquí un lote de
// cada tipo y se saltan, con su motivo, cuando la base no lo tiene
// (`design/arquitectura-informacion-catalogo.md`, G).

export type LotePublicado = {
  origen: 'usa' | 'china' | 'oficina'
  slug: string
  titulo: string
  imagen: string | null
  fin_subasta_utc: string | null
  precio_usd: number | null
}

/** El id de un lote dentro de `?comparar=`, el mismo que arma la bandeja. */
export function idComparacion(lote: Pick<LotePublicado, 'origen' | 'slug'>): string {
  return `${lote.origen}:${lote.slug}`
}

/** Todo lo que publica la vista, también lo cerrado: el CRM todavía la publica. */
async function lotesEnLaVista(): Promise<LotePublicado[]> {
  const url = process.env['NEXT_PUBLIC_SUPABASE_URL']
  const key = process.env['NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY']
  if (!url || !key) return []

  const respuesta = await fetch(
    `${url}/rest/v1/vehiculos?select=origen,slug,titulo,imagen,fin_subasta_utc,precio_usd&order=slug`,
    { headers: { apikey: key, 'Accept-Profile': 'web' } },
  )
  if (!respuesta.ok) return []
  return (await respuesta.json()) as LotePublicado[]
}

function estaCerrado(lote: LotePublicado, ahora: number): boolean {
  return (
    lote.origen === 'usa' &&
    lote.fin_subasta_utc != null &&
    new Date(lote.fin_subasta_utc).getTime() <= ahora
  )
}

/** Lo que el sitio muestra: los lotes de la vista menos las subastas cerradas
 * (`docs/DECISIONES.md`, 2026-12-22). */
export async function lotesPublicados(): Promise<LotePublicado[]> {
  const ahora = Date.now()
  return (await lotesEnLaVista()).filter((lote) => !estaCerrado(lote, ahora))
}

/** Las subastas que la vista publica y que ya cerraron: el sitio no las
 * muestra en ningún lado. */
export async function lotesCerrados(): Promise<LotePublicado[]> {
  const ahora = Date.now()
  return (await lotesEnLaVista()).filter((lote) => estaCerrado(lote, ahora))
}

/** Una subasta con cierre en el futuro, un lote de oficina y uno de China:
 * la mezcla de subasta y stock de `/comparar`. `null` en cada hueco que la
 * base no pueda llenar. */
export async function loteDeCadaOrigen(): Promise<{
  usaAbierta: LotePublicado | null
  oficina: LotePublicado | null
  china: LotePublicado | null
  oficinaOtra: LotePublicado | null
}> {
  const lotes = await lotesPublicados()
  const ahora = Date.now()
  const oficinas = lotes.filter((lote) => lote.origen === 'oficina')
  return {
    usaAbierta:
      lotes.find(
        (lote) =>
          lote.origen === 'usa' &&
          lote.fin_subasta_utc != null &&
          new Date(lote.fin_subasta_utc).getTime() > ahora,
      ) ?? null,
    oficina: oficinas[0] ?? null,
    oficinaOtra: oficinas[1] ?? null,
    china: lotes.find((lote) => lote.origen === 'china') ?? null,
  }
}

/** Las subastas con cierre en el futuro, por cierre ascendente: el mismo orden
 * que el reloj y el tablero de la home. */
export async function subastasAbiertas(): Promise<LotePublicado[]> {
  const ahora = Date.now()
  return (await lotesPublicados())
    .filter(
      (lote) =>
        lote.origen === 'usa' &&
        lote.fin_subasta_utc != null &&
        new Date(lote.fin_subasta_utc).getTime() > ahora,
    )
    .sort((a, b) => (a.fin_subasta_utc ?? '').localeCompare(b.fin_subasta_utc ?? ''))
}

/** El inventario sin remate: unidades en oficina y de catálogo China. */
export async function stockPublicado(): Promise<LotePublicado[]> {
  return (await lotesPublicados()).filter((lote) => lote.origen !== 'usa')
}

/** El tamaño de la ventana de cada una de las cuatro medidas del documento:
 * 375 (teléfono), 768 (tableta), 1280 y 1920 (escritorio). */
export const ANCHOS = [375, 768, 1280, 1920] as const

import type { NextConfig } from 'next'

type PatronRemoto = NonNullable<NonNullable<NextConfig['images']>['remotePatterns']>[number]

// El dominio del proyecto de Supabase, para las fotos del catálogo.
const remotePatterns: PatronRemoto[] = [
  { protocol: 'https', hostname: '**.supabase.co', pathname: '/storage/v1/object/public/**' },
]

// picsum.photos: lo usa el seed local del CRM para las fotos y los avatares
// de prueba (docs/ESTADO.md, «Descubierto sobre la marcha»), nunca las fotos
// reales — esas salen de Supabase Storage, arriba. Un host acá vuelve al
// optimizador de Next un proxy abierto hacia ese dominio, y es superficie
// pública que ni el auditor ni `pnpm superficie` cubren porque ambos grepean
// src/ y no esta configuración. Por eso solo entra en desarrollo: el job
// `remotePatterns` de CI (.github/workflows/ci.yml) lo permite únicamente
// porque este `if` lo mantiene fuera del build de producción.
if (process.env.NODE_ENV === 'development') {
  remotePatterns.push({ protocol: 'https', hostname: 'picsum.photos' })
}

const nextConfig: NextConfig = {
  // Desde el día uno: migrar a Cache Components después duele.
  // Consecuencia: `export const dynamic`, `revalidate` y `fetchCache` son error
  // de build, y `new Date()` en el shell prerenderizado también.
  cacheComponents: true,
  typedRoutes: true,
  experimental: { typedEnv: true },

  images: {
    // AVIF quedó desactivado por el parche de seguridad de agosto de 2026
    // (GHSA-2xp9-vwfh-vxw4). WebP es el plan.
    formats: ['image/webp'],
    remotePatterns,
  },
}

export default nextConfig

import type { NextConfig } from 'next'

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
    // El dominio del proyecto de Supabase, para las fotos del catálogo.
    // Se completa en la fase 0 con el host real.
    //
    // picsum.photos NO va acá aunque el seed local lo use para avatares
    // (docs/ESTADO.md, «Descubierto sobre la marcha»): un host en esta lista
    // vuelve al optimizador de Next un proxy abierto hacia ese dominio, y es
    // superficie pública que ni el auditor ni `pnpm superficie` cubren, porque
    // ambos grepean src/ y no esta configuración. El job `superficie` de CI
    // falla si aparece un host fuera de la lista permitida.
    remotePatterns: [
      { protocol: 'https', hostname: '**.supabase.co', pathname: '/storage/v1/object/public/**' },
      // { protocol: 'https', hostname: 'picsum.photos' },
    ],
  },
}

export default nextConfig

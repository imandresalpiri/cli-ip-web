import Image from 'next/image'

/** Decorativa: el `h1` de la cabecera ya dice el título en texto. */
export function PortadaGuia({ portada }: { portada: string }) {
  return (
    <Image
      src={portada}
      alt=""
      width={960}
      height={540}
      sizes="(min-width: 768px) 680px, 100vw"
      className="aspect-video w-full max-w-prose object-cover"
    />
  )
}

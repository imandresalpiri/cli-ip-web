/** Decorativa: el `h1` de la cabecera ya dice el título en texto. */
export function PortadaGuia({ portada }: { portada: string }) {
  return (
    <img
      src={portada}
      alt=""
      width={960}
      height={540}
      loading="lazy"
      decoding="async"
      className="rounded-(--radius-panel) aspect-video w-full max-w-190 object-cover"
    />
  )
}

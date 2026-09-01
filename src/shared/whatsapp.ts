export function construirEnlaceWhatsApp(numero: string, mensaje: string): string {
  const limpio = numero.replace(/[^\d]/g, '')
  return `https://wa.me/${limpio}?text=${encodeURIComponent(mensaje)}`
}

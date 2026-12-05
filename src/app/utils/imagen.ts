/**
 * utils/imagen.ts · Ayudantes para las FOTOS de los productos
 * ---------------------------------------------------------------------
 *  Las fotos del celular pesan varios MB. Antes de guardarlas las
 *  achicamos (máx. 800 px) y las pasamos a JPEG: así ocupan ~60 KB y
 *  caben sin problema en @capacitor/preferences junto con los productos.
 *  Analogía: imprimir la foto en tamaño carnet en lugar de póster.
 * =====================================================================
 */

/** Archivo elegido (galería o cámara) → texto "data:image/jpeg;base64,..." listo para guardar */
export async function achicarImagen(archivo: File, ladoMax = 800, calidad = 0.82): Promise<string> {
  const url = URL.createObjectURL(archivo);
  try {
    const img = await cargarImagen(url);
    const escala = Math.min(1, ladoMax / Math.max(img.naturalWidth, img.naturalHeight));
    const lienzo = document.createElement('canvas');
    lienzo.width = Math.round(img.naturalWidth * escala);
    lienzo.height = Math.round(img.naturalHeight * escala);
    const ctx = lienzo.getContext('2d')!;
    ctx.fillStyle = '#ffffff';                                    // fondo blanco (por si era PNG transparente)
    ctx.fillRect(0, 0, lienzo.width, lienzo.height);
    ctx.drawImage(img, 0, 0, lienzo.width, lienzo.height);
    return lienzo.toDataURL('image/jpeg', calidad);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Cualquier imagen (assets/…, data:…) → bytes JPEG para meterla en el PDF */
export async function bytesJpeg(url: string): Promise<Uint8Array | null> {
  try {
    const bytes = new Uint8Array(await (await fetch(url)).arrayBuffer());
    if (bytes[0] === 0xff && bytes[1] === 0xd8) return bytes;   // ya es JPEG
    // PNG, WEBP…: la dibujamos en un lienzo y la exportamos como JPEG
    const img = await cargarImagen(url);
    const lienzo = document.createElement('canvas');
    lienzo.width = img.naturalWidth; lienzo.height = img.naturalHeight;
    const ctx = lienzo.getContext('2d')!;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, lienzo.width, lienzo.height);
    ctx.drawImage(img, 0, 0);
    const jpeg = lienzo.toDataURL('image/jpeg', 0.85);
    return new Uint8Array(await (await fetch(jpeg)).arrayBuffer());
  } catch {
    return null;
  }
}

function cargarImagen(url: string): Promise<HTMLImageElement> {
  return new Promise((ok, falla) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => falla(new Error('No se pudo leer la imagen'));
    img.src = url;
  });
}

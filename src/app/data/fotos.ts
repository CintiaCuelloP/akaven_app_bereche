/**
 * Foto de un producto: primero la que subió el usuario; si no hay,
 * una de ejemplo de assets; si tampoco, null (la pantalla muestra sus iniciales)
 */
export function fotoProducto(nombre: string, imagen?: string): string | null {
  if (imagen) return imagen;
  return nombre.startsWith('Arroz') ? 'assets/img/prod-arroz.jpg' : null;
}

/** "Arroz extra" → "AE" */
export function iniciales(nombre: string): string {
  return nombre.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase();
}

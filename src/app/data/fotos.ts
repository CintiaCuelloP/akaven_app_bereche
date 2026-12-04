/** Foto de un producto, si tenemos una; si no, la pantalla muestra sus iniciales */
export function fotoProducto(nombre: string): string | null {
  return nombre.startsWith('Arroz') ? 'assets/img/prod-arroz.jpg' : null;
}

/** "Arroz extra" → "AE" */
export function iniciales(nombre: string): string {
  return nombre.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase();
}

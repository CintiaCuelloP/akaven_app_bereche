/**
 * =====================================================================
 *  services/exportar.service.ts · EXPORTAR la lista de productos a PDF
 * ---------------------------------------------------------------------
 *  1. Consigue el logo y las fotos de cada producto
 *  2. Arma el PDF (utils/reporte-productos.ts)
 *  3. Lo entrega:
 *     - en el CELULAR: lo guarda con @capacitor/filesystem y abre el menú
 *       "Compartir" (@capacitor/share) → WhatsApp, Drive, Gmail, Archivos…
 *     - en la PC (navegador): lo descarga
 * =====================================================================
 */
import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { Producto } from '../models/producto';
import { armarReporte } from '../utils/reporte-productos';
import { bytesJpeg } from '../utils/imagen';
import { fotoProducto } from '../data/fotos';

@Injectable({ providedIn: 'root' })
export class ExportarService {
  /** Crea el PDF y lo comparte/descarga. Devuelve el nombre del archivo */
  async productosPdf(productos: Producto[], filtro?: string): Promise<string> {
    const bytes = await armarReporte({
      productos,
      filtro,
      logo: await bytesJpeg('assets/img/logo-azul.jpg'),
      cargarFoto: (p) => {
        const url = fotoProducto(p.nombre, p.imagen);
        return url ? bytesJpeg(url) : Promise.resolve(null);
      },
    });

    const hoy = new Date();
    const nombre = `Lista_productos_AKAVEN_${hoy.getFullYear()}-${dos(hoy.getMonth() + 1)}-${dos(hoy.getDate())}_${dos(hoy.getHours())}${dos(hoy.getMinutes())}.pdf`;

    if (Capacitor.isNativePlatform()) {
      // Guardamos en la carpeta temporal de la app y abrimos "Compartir"
      const { uri } = await Filesystem.writeFile({ path: nombre, data: aBase64(bytes), directory: Directory.Cache });
      await Share.share({
        title: 'Lista de productos AKAVEN',
        text: `Lista de productos (${productos.length}) · AKAVEN Tiendita`,
        files: [uri],
        dialogTitle: 'Guardar o enviar el PDF',
      }).catch(() => {});                          // si el usuario cierra el menú no es un error
    } else {
      // Navegador: descarga directa
      const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'application/pdf' }));
      const enlace = document.createElement('a');
      enlace.href = url; enlace.download = nombre;
      enlace.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }
    return nombre;
  }
}

function dos(n: number): string { return String(n).padStart(2, '0'); }

/** Bytes → texto base64 (Filesystem guarda archivos binarios en base64) */
function aBase64(bytes: Uint8Array): string {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

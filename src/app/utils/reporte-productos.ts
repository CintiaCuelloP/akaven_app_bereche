/**
 * =====================================================================
 *  utils/reporte-productos.ts · Arma el PDF "Lista de productos"
 * ---------------------------------------------------------------------
 *  Recibe la lista y dibuja: cabecera con el logo, resumen (totales),
 *  tabla con foto, categoría, precio, stock y valor, y pie de página.
 *  Si la tabla no entra en una hoja, sigue en la siguiente.
 *
 *  No sabe nada del celular: solo dibuja. Quien lo llama le pasa una
 *  función para conseguir las fotos (cargarFoto) y luego guarda el PDF.
 * =====================================================================
 */
import { A4, PdfMini } from './pdf-mini';
import { Producto } from '../models/producto';

export interface DatosReporte {
  productos: Producto[];
  /** Texto opcional que explica qué se filtró, p. ej. "Categoría: Bebidas" */
  filtro?: string;
  /** Logo de la tienda (JPEG) */
  logo?: Uint8Array | null;
  /** Devuelve la foto JPEG de un producto, o null si no tiene */
  cargarFoto: (p: Producto) => Promise<Uint8Array | null>;
  fecha?: Date;
}

// Colores de la marca AKAVEN
const AZUL = '#1551A9', AMARILLO = '#FCD739', VERDE = '#8CC342', ROJO = '#D92632';
const TINTA = '#14233D', GRIS = '#6B7688', LINEA = '#E8ECF3', FONDO = '#F5F8FD';

const COLOR_CATEGORIA: Record<string, [string, string]> = {          // [fondo, letra]
  Abarrotes: [AMARILLO, '#0D2F63'], Bebidas: [AZUL, '#FFFFFF'], 'Lácteos': ['#DBE6F8', AZUL],
  Limpieza: [VERDE, '#10290A'], Otros: ['#ECEFF4', TINTA],
};

// Medidas de la hoja (en pt)
const M = 36;                                   // margen
const ANCHO = A4.ancho - M * 2;                 // ancho útil
const FILA = 38;                                // alto de cada fila de la tabla
const ALTO_ENCABEZADO_TABLA = 24;
const LIMITE = A4.alto - 52;                    // hasta dónde se puede dibujar (deja sitio al pie)
const INICIO_PRIMERA = 262;                     // donde empieza la tabla en la hoja 1
const INICIO_OTRAS = 92;                        // donde empieza la tabla en las demás hojas

/** Columnas de la tabla: [título, x, ancho, alineación] */
const COLS = {
  num:   { t: '#',          x: M + 8,   w: 18,  a: 'izquierda' as const },
  foto:  { t: 'Foto',       x: M + 30,  w: 30,  a: 'izquierda' as const },
  nom:   { t: 'Producto',   x: M + 70,  w: 170, a: 'izquierda' as const },
  cat:   { t: 'Categoría',  x: M + 248, w: 82,  a: 'izquierda' as const },
  pre:   { t: 'Precio',     x: M + 392, w: 56,  a: 'derecha' as const },
  stock: { t: 'Stock',      x: M + 446, w: 46,  a: 'derecha' as const },
  valor: { t: 'Valor',      x: M + ANCHO - 8, w: 70, a: 'derecha' as const },
};

export async function armarReporte(d: DatosReporte): Promise<Uint8Array> {
  const pdf = new PdfMini();
  const fecha = d.fecha ?? new Date();
  const lista = d.productos;

  // ---------- 1. Fotos: las registramos una sola vez ----------
  const logoId = d.logo ? pdf.agregarJpeg(d.logo) : null;
  const fotos = new Map<number, string>();
  for (const p of lista) {
    try {
      const bytes = await d.cargarFoto(p);
      const id = bytes ? pdf.agregarJpeg(bytes) : null;
      if (id) fotos.set(p.id, id);
    } catch { /* sin foto: se dibujan las iniciales */ }
  }

  // ---------- 2. ¿Cuántas hojas saldrán? (para el "Página 1 de N") ----------
  const filasPrimera = Math.floor((LIMITE - 46 - INICIO_PRIMERA - ALTO_ENCABEZADO_TABLA) / FILA);
  const filasOtras = Math.floor((LIMITE - 46 - INICIO_OTRAS - ALTO_ENCABEZADO_TABLA) / FILA);
  const totalHojas = lista.length <= filasPrimera ? 1 : 1 + Math.ceil((lista.length - filasPrimera) / filasOtras);

  // ---------- 3. Hoja 1: cabecera grande + resumen ----------
  pdf.nuevaPagina();
  pdf.rect(0, 0, A4.ancho, 104, { relleno: AZUL });
  pdf.rect(0, 104, A4.ancho, 5, { relleno: AMARILLO });
  if (logoId) {
    pdf.rect(M - 2, 22, 64, 64, { relleno: '#FFFFFF', radio: 14 });
    pdf.imagen(logoId, M + 2, 26, 56, 56);
  }
  const xt = logoId ? M + 78 : M;
  pdf.texto('Lista de productos', xt, 52, { tam: 24, negrita: true, color: '#FFFFFF' });
  pdf.texto('AKAVEN Tiendita · Inventario de la tienda', xt, 72, { tam: 11, color: AMARILLO });
  pdf.texto('Generado el', A4.ancho - M, 48, { tam: 9, color: '#C9D9F2', alinear: 'derecha' });
  pdf.texto(fechaTexto(fecha), A4.ancho - M, 63, { tam: 11, negrita: true, color: '#FFFFFF', alinear: 'derecha' });

  let y = d.filtro ? 136 : 122;
  if (d.filtro) {
    pdf.texto('Filtro aplicado: ' + d.filtro, M, y, { tam: 9.5, color: GRIS });
    y += 6;
  }

  // Tarjetas de resumen
  const unidades = lista.reduce((s, p) => s + p.stock, 0);
  const valor = lista.reduce((s, p) => s + p.precio * p.stock, 0);
  const bajos = lista.filter((p) => p.stock < 5).length;
  const tarjetas: [string, string, string][] = [
    ['Productos', String(lista.length), AZUL],
    ['Unidades en stock', String(unidades), AZUL],
    ['Valor del inventario', soles(valor), '#2E7D32'],
    ['Con stock bajo (< 5)', String(bajos), bajos ? ROJO : GRIS],
  ];
  const gap = 10, wT = (ANCHO - gap * 3) / 4, yT = y + 12;
  tarjetas.forEach(([titulo, dato, color], i) => {
    const x = M + i * (wT + gap);
    pdf.rect(x, yT, wT, 70, { relleno: FONDO, borde: LINEA, radio: 10 });
    pdf.rect(x, yT + 12, 4, 46, { relleno: color, radio: 2 });
    pdf.texto(titulo, x + 14, yT + 24, { tam: 8.5, color: GRIS });
    pdf.texto(pdf.recortar(dato, wT - 22, 19, true), x + 14, yT + 52, { tam: 19, negrita: true, color });
  });

  pdf.texto('Detalle de productos', M, INICIO_PRIMERA - 12, { tam: 13, negrita: true, color: TINTA });
  y = INICIO_PRIMERA;
  let hoja = 1;
  encabezadoTabla(pdf, y);
  y += ALTO_ENCABEZADO_TABLA;

  // ---------- 4. Filas ----------
  if (!lista.length) {
    pdf.texto('No hay productos para mostrar.', A4.ancho / 2, y + 30, { tam: 11, color: GRIS, alinear: 'centro' });
    y += 50;
  }
  lista.forEach((p, i) => {
    if (y + FILA > LIMITE - 46) {                      // no entra: pie, hoja nueva y repetimos el encabezado
      pie(pdf, hoja, totalHojas);
      pdf.nuevaPagina();
      hoja++;
      cabeceraChica(pdf, fecha);
      y = INICIO_OTRAS;
      encabezadoTabla(pdf, y);
      y += ALTO_ENCABEZADO_TABLA;
    }
    if (i % 2 === 1) pdf.rect(M, y, ANCHO, FILA, { relleno: FONDO });
    const centro = y + FILA / 2;

    pdf.texto(String(i + 1), COLS.num.x, centro + 3.5, { tam: 9, color: GRIS });

    // Foto o iniciales
    const fx = COLS.foto.x, fy = y + 4, fl = 30;
    const [fondoCat, letraCat] = COLOR_CATEGORIA[p.categoria] ?? COLOR_CATEGORIA['Otros'];
    const foto = fotos.get(p.id);
    if (foto) {
      pdf.imagen(foto, fx, fy, fl, fl, true);
      pdf.rect(fx, fy, fl, fl, { borde: LINEA, grosor: 0.8 });
    } else {
      pdf.rect(fx, fy, fl, fl, { relleno: fondoCat, radio: 7 });
      pdf.texto(iniciales(p.nombre), fx + fl / 2, fy + 19, { tam: 10, negrita: true, color: letraCat, alinear: 'centro' });
    }

    // Nombre + fecha de registro
    pdf.texto(pdf.recortar(p.nombre, COLS.nom.w, 10, true), COLS.nom.x, centro - 1, { tam: 10, negrita: true, color: TINTA });
    pdf.texto('Registrado ' + fechaCorta(p.creadoEn), COLS.nom.x, centro + 10, { tam: 7.5, color: GRIS });

    // Categoría como "etiqueta" de color
    const anchoEt = Math.min(pdf.ancho(p.categoria, 8, true) + 14, COLS.cat.w);
    pdf.rect(COLS.cat.x, centro - 8, anchoEt, 16, { relleno: fondoCat, radio: 8 });
    pdf.texto(p.categoria, COLS.cat.x + anchoEt / 2, centro + 3, { tam: 8, negrita: true, color: letraCat, alinear: 'centro' });

    pdf.texto(soles(p.precio), COLS.pre.x, centro + 3.5, { tam: 10, color: TINTA, alinear: 'derecha' });
    const bajo = p.stock < 5;
    pdf.texto(String(p.stock), COLS.stock.x, centro + (bajo ? 0 : 3.5), { tam: 10, negrita: true, color: bajo ? ROJO : TINTA, alinear: 'derecha' });
    if (bajo) pdf.texto('stock bajo', COLS.stock.x, centro + 10, { tam: 6.5, color: ROJO, alinear: 'derecha' });
    pdf.texto(soles(p.precio * p.stock), COLS.valor.x, centro + 3.5, { tam: 10, negrita: true, color: TINTA, alinear: 'derecha' });

    pdf.linea(M, y + FILA, M + ANCHO, y + FILA, LINEA, 0.6);
    y += FILA;
  });

  // ---------- 5. Fila de totales ----------
  if (lista.length) {
    pdf.rect(M, y + 6, ANCHO, 30, { relleno: AZUL, radio: 8 });
    pdf.texto('TOTAL', COLS.nom.x, y + 25, { tam: 10, negrita: true, color: '#FFFFFF' });
    pdf.texto(`${lista.length} producto${lista.length === 1 ? '' : 's'}`, COLS.cat.x, y + 25, { tam: 9, color: '#C9D9F2' });
    pdf.texto(String(unidades), COLS.stock.x, y + 25, { tam: 10, negrita: true, color: '#FFFFFF', alinear: 'derecha' });
    pdf.texto(soles(valor), COLS.valor.x, y + 25, { tam: 10.5, negrita: true, color: AMARILLO, alinear: 'derecha' });
  }
  pie(pdf, hoja, totalHojas);

  return pdf.generar();
}

// ------------------------------------------------------------------ partes que se repiten
function encabezadoTabla(pdf: PdfMini, y: number): void {
  pdf.rect(M, y, ANCHO, ALTO_ENCABEZADO_TABLA, { relleno: '#DBE6F8', radio: 6 });
  for (const c of Object.values(COLS)) {
    pdf.texto(c.t.toUpperCase(), c.x, y + 15.5, { tam: 7.5, negrita: true, color: AZUL, alinear: c.a });
  }
}

function cabeceraChica(pdf: PdfMini, fecha: Date): void {
  pdf.rect(0, 0, A4.ancho, 56, { relleno: AZUL });
  pdf.rect(0, 56, A4.ancho, 3, { relleno: AMARILLO });
  pdf.texto('Lista de productos', M, 34, { tam: 15, negrita: true, color: '#FFFFFF' });
  pdf.texto('AKAVEN Tiendita · ' + fechaTexto(fecha), A4.ancho - M, 34, { tam: 9, color: '#C9D9F2', alinear: 'derecha' });
}

function pie(pdf: PdfMini, hoja: number, total: number): void {
  const y = A4.alto - 30;
  pdf.linea(M, y - 12, A4.ancho - M, y - 12, LINEA, 0.8);
  pdf.texto('AKAVEN Tiendita · Lista de productos', M, y, { tam: 8, color: GRIS });
  pdf.texto(`Página ${hoja} de ${total}`, A4.ancho - M, y, { tam: 8, negrita: true, color: GRIS, alinear: 'derecha' });
}

// ------------------------------------------------------------------ formatos
function soles(v: number): string {
  return 'S/ ' + v.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function dos(n: number): string { return String(n).padStart(2, '0'); }

function fechaTexto(f: Date): string {
  return `${dos(f.getDate())}/${dos(f.getMonth() + 1)}/${f.getFullYear()} ${dos(f.getHours())}:${dos(f.getMinutes())}`;
}

function fechaCorta(iso: string): string {
  const f = new Date(iso);
  return isNaN(f.getTime()) ? '' : `${dos(f.getDate())}/${dos(f.getMonth() + 1)}/${f.getFullYear()}`;
}

function iniciales(nombre: string): string {
  return nombre.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
}

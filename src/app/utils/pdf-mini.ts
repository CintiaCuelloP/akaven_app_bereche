/**
 * =====================================================================
 *  utils/pdf-mini.ts · Generador de PDF pequeñito (sin librerías)
 * ---------------------------------------------------------------------
 *  Un PDF es un archivo de texto con "objetos" numerados: páginas,
 *  fuentes, imágenes y el dibujo de cada página (rectángulos, textos…).
 *  Esta clase escribe esos objetos por nosotros.
 *
 *  Uso:
 *    const pdf = new PdfMini();
 *    pdf.nuevaPagina();
 *    pdf.texto('Hola', 40, 60, { tam: 18, negrita: true, color: '#1551A9' });
 *    const bytes = pdf.generar();          // Uint8Array listo para guardar
 *
 *  Coordenadas en puntos (1 pt = 1/72 de pulgada), desde la esquina
 *  SUPERIOR izquierda. Hoja A4 = 595 × 842 pt.
 *  Fuente: Helvetica (viene en todos los lectores de PDF), con tildes y ñ.
 * =====================================================================
 */

export const A4 = { ancho: 595.28, alto: 841.89 };

export interface OpcionesTexto {
  tam?: number;                       // tamaño de letra en pt
  negrita?: boolean;
  color?: string;                     // '#RRGGBB'
  alinear?: 'izquierda' | 'centro' | 'derecha';
}

export interface OpcionesRect {
  relleno?: string;                   // color de fondo
  borde?: string;                     // color del borde
  grosor?: number;                    // grosor del borde
  radio?: number;                     // esquinas redondeadas
}

interface ImagenPdf { id: string; ancho: number; alto: number; componentes: number; datos: Uint8Array; }

/** Ancho de cada letra (códigos 32 a 255, en milésimas del tamaño) · Helvetica normal y negrita */
const ANCHOS_NORMAL = [
  278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,
  584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,
  667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,
  278,556,500,722,500,500,500,334,260,334,584,556,556,0,222,556,333,1000,556,556,333,1000,667,333,1000,0,611,0,
  0,222,222,333,333,350,556,1000,333,1000,500,333,944,0,500,667,278,333,556,556,556,556,260,556,333,737,370,556,
  584,333,737,552,400,549,333,333,333,576,537,333,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,
  667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,
  556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,549,611,556,556,556,556,500,556,500,
];
const ANCHOS_NEGRITA = [
  278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,
  584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,
  667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,
  333,611,556,778,556,556,500,389,280,389,584,556,556,0,278,556,500,1000,556,556,333,1000,667,333,1000,0,611,0,
  0,278,278,500,500,350,556,1000,333,1000,556,333,944,0,500,667,278,333,556,556,556,556,280,556,333,737,370,556,
  584,333,737,552,400,549,333,333,333,576,556,333,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,
  667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,
  556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,549,611,611,611,611,611,556,611,556,
];

/** Letras especiales de Windows-1252 (la codificación que usa Helvetica en el PDF) */
const ESPECIALES: Record<string, number> = {
  '€': 0x80, '‚': 0x82, 'ƒ': 0x83, '„': 0x84, '…': 0x85, '†': 0x86, '‡': 0x87, 'ˆ': 0x88, '‰': 0x89, 'Š': 0x8a,
  '‹': 0x8b, 'Œ': 0x8c, 'Ž': 0x8e, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97,
  '˜': 0x98, '™': 0x99, 'š': 0x9a, '›': 0x9b, 'œ': 0x9c, 'ž': 0x9e, 'Ÿ': 0x9f,
};

/** Convierte una letra a su código (las que no existen en la fuente se cambian por "?") */
function codigo(letra: string): number {
  const c = letra.codePointAt(0) ?? 63;
  if (ESPECIALES[letra]) return ESPECIALES[letra];
  if ((c >= 32 && c <= 126) || (c >= 160 && c <= 255)) return c;
  return 63;
}

export class PdfMini {
  private paginas: string[] = [];              // dibujo de cada página
  private imagenes: ImagenPdf[] = [];
  private actual = '';

  /** Empieza una hoja nueva (la anterior queda guardada) */
  nuevaPagina(): void {
    if (this.actual) this.paginas.push(this.actual);   // guarda la hoja que se estaba dibujando
    this.actual = '';
  }

  get numeroPaginas(): number { return this.paginas.length + 1; }

  // ------------------------------------------------------------------ medidas
  /** Cuánto mide un texto de ancho (en pt) */
  ancho(texto: string, tam = 10, negrita = false): number {
    const tabla = negrita ? ANCHOS_NEGRITA : ANCHOS_NORMAL;
    let total = 0;
    for (const letra of texto) total += tabla[codigo(letra) - 32] || 556;
    return (total * tam) / 1000;
  }

  /** Recorta el texto con "…" si no entra en el ancho dado */
  recortar(texto: string, anchoMax: number, tam = 10, negrita = false): string {
    if (this.ancho(texto, tam, negrita) <= anchoMax) return texto;
    let t = texto;
    while (t.length > 1 && this.ancho(t + '…', tam, negrita) > anchoMax) t = t.slice(0, -1);
    return t.trimEnd() + '…';
  }

  // ------------------------------------------------------------------ dibujo
  texto(texto: string, x: number, y: number, o: OpcionesTexto = {}): void {
    const tam = o.tam ?? 10;
    const ancho = this.ancho(texto, tam, o.negrita);
    const xi = o.alinear === 'derecha' ? x - ancho : o.alinear === 'centro' ? x - ancho / 2 : x;
    const fuente = o.negrita ? 'F2' : 'F1';
    this.actual += `BT /${fuente} ${n(tam)} Tf ${this.rgb(o.color ?? '#14233D', 'rg')} ` +
      `${n(xi)} ${n(A4.alto - y)} Td (${this.escapar(texto)}) Tj ET\n`;
  }

  rect(x: number, y: number, w: number, h: number, o: OpcionesRect = {}): void {
    let cmd = '';
    if (o.relleno) cmd += this.rgb(o.relleno, 'rg') + ' ';
    if (o.borde) cmd += this.rgb(o.borde, 'RG') + ` ${n(o.grosor ?? 1)} w `;
    const yb = A4.alto - y - h;                 // el PDF mide desde ABAJO
    cmd += o.radio ? this.caminoRedondeado(x, yb, w, h, o.radio) : `${n(x)} ${n(yb)} ${n(w)} ${n(h)} re `;
    cmd += o.relleno && o.borde ? 'B' : o.relleno ? 'f' : 'S';
    this.actual += cmd + '\n';
  }

  linea(x1: number, y1: number, x2: number, y2: number, color = '#E8ECF3', grosor = 1): void {
    this.actual += `${this.rgb(color, 'RG')} ${n(grosor)} w ${n(x1)} ${n(A4.alto - y1)} m ${n(x2)} ${n(A4.alto - y2)} l S\n`;
  }

  circulo(cx: number, cy: number, r: number, relleno: string): void {
    this.rect(cx - r, cy - r, r * 2, r * 2, { relleno, radio: r });
  }

  // ------------------------------------------------------------------ imágenes
  /** Registra una foto JPEG (bytes) y devuelve su nombre, o null si no es JPEG */
  agregarJpeg(datos: Uint8Array): string | null {
    const medidas = medidasJpeg(datos);
    if (!medidas) return null;
    const id = 'Im' + (this.imagenes.length + 1);
    this.imagenes.push({ id, datos, ...medidas });
    return id;
  }

  /** Dibuja una foto ya registrada. "cubrir": recorta para llenar el cuadro sin deformarse */
  imagen(id: string, x: number, y: number, w: number, h: number, cubrir = false): void {
    const img = this.imagenes.find((i) => i.id === id);
    if (!img) return;
    let dw = w, dh = h, dx = x, dy = y;
    const escala = cubrir ? Math.max(w / img.ancho, h / img.alto) : Math.min(w / img.ancho, h / img.alto);
    dw = img.ancho * escala; dh = img.alto * escala;
    dx = x + (w - dw) / 2; dy = y + (h - dh) / 2;
    const recorte = cubrir ? `${n(x)} ${n(A4.alto - y - h)} ${n(w)} ${n(h)} re W n ` : '';
    this.actual += `q ${recorte}${n(dw)} 0 0 ${n(dh)} ${n(dx)} ${n(A4.alto - dy - dh)} cm /${id} Do Q\n`;
  }

  // ------------------------------------------------------------------ armar el archivo
  /** Devuelve el PDF completo como bytes */
  generar(): Uint8Array {
    const paginas = [...this.paginas, this.actual];
    const partes: (string | Uint8Array)[] = [];
    const posiciones: number[] = [];
    let largo = 0;
    const escribir = (p: string | Uint8Array) => { partes.push(p); largo += typeof p === 'string' ? latin1(p).length : p.length; };
    const objeto = (num: number, cuerpo: string | (string | Uint8Array)[]) => {
      posiciones[num] = largo;
      escribir(`${num} 0 obj\n`);
      (Array.isArray(cuerpo) ? cuerpo : [cuerpo]).forEach(escribir);
      escribir('\nendobj\n');
    };

    // Números de objeto: 1 catálogo · 2 páginas · 3-4 fuentes · luego imágenes · luego páginas y su contenido
    const primeraImagen = 5;
    const primeraPagina = primeraImagen + this.imagenes.length;
    const idsPaginas = paginas.map((_, i) => primeraPagina + i * 2);

    escribir('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    objeto(1, '<< /Type /Catalog /Pages 2 0 R >>');
    objeto(2, `<< /Type /Pages /Kids [${idsPaginas.map((i) => i + ' 0 R').join(' ')}] /Count ${paginas.length} >>`);
    objeto(3, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    objeto(4, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');

    this.imagenes.forEach((img, i) => {
      const color = img.componentes === 1 ? '/DeviceGray' : img.componentes === 4 ? '/DeviceCMYK' : '/DeviceRGB';
      const invertir = img.componentes === 4 ? ' /Decode [1 0 1 0 1 0 1 0]' : '';
      objeto(primeraImagen + i, [
        `<< /Type /XObject /Subtype /Image /Width ${img.ancho} /Height ${img.alto} /ColorSpace ${color}` +
        ` /BitsPerComponent 8 /Filter /DCTDecode${invertir} /Length ${img.datos.length} >>\nstream\n`,
        img.datos, '\nendstream',
      ]);
    });

    const recursosImg = this.imagenes.map((img, i) => `/${img.id} ${primeraImagen + i} 0 R`).join(' ');
    paginas.forEach((contenido, i) => {
      const id = idsPaginas[i];
      objeto(id, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${A4.ancho} ${A4.alto}] ` +
        `/Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject << ${recursosImg} >> >> /Contents ${id + 1} 0 R >>`);
      const bytes = latin1(contenido);
      objeto(id + 1, [`<< /Length ${bytes.length} >>\nstream\n`, bytes, '\nendstream']);
    });

    // Índice (xref): dónde empieza cada objeto, para que el lector lo encuentre rápido
    const total = primeraPagina + paginas.length * 2;
    const inicioXref = largo;
    let xref = `xref\n0 ${total}\n0000000000 65535 f \n`;
    for (let i = 1; i < total; i++) xref += String(posiciones[i]).padStart(10, '0') + ' 00000 n \n';
    escribir(xref + `trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${inicioXref}\n%%EOF\n`);

    // Unimos todas las partes en un solo arreglo de bytes
    const salida = new Uint8Array(largo);
    let pos = 0;
    for (const p of partes) { const b = typeof p === 'string' ? latin1(p) : p; salida.set(b, pos); pos += b.length; }
    return salida;
  }

  // ------------------------------------------------------------------ ayudantes
  private escapar(texto: string): string {
    let s = '';
    for (const letra of texto) {
      const c = codigo(letra);
      if (c === 40 || c === 41 || c === 92) s += '\\' + String.fromCharCode(c);       // ( ) \
      else s += String.fromCharCode(c);
    }
    return s;
  }

  private rgb(hex: string, op: 'rg' | 'RG'): string {
    const v = hex.replace('#', '');
    const r = parseInt(v.slice(0, 2), 16) / 255, g = parseInt(v.slice(2, 4), 16) / 255, b = parseInt(v.slice(4, 6), 16) / 255;
    return `${n(r)} ${n(g)} ${n(b)} ${op}`;
  }

  private caminoRedondeado(x: number, y: number, w: number, h: number, r: number): string {
    r = Math.min(r, w / 2, h / 2);
    const k = r * 0.5523;                      // "magia" para que la curva parezca un círculo
    return `${n(x + r)} ${n(y)} m ${n(x + w - r)} ${n(y)} l ${n(x + w - r + k)} ${n(y)} ${n(x + w)} ${n(y + r - k)} ${n(x + w)} ${n(y + r)} c ` +
      `${n(x + w)} ${n(y + h - r)} l ${n(x + w)} ${n(y + h - r + k)} ${n(x + w - r + k)} ${n(y + h)} ${n(x + w - r)} ${n(y + h)} c ` +
      `${n(x + r)} ${n(y + h)} l ${n(x + r - k)} ${n(y + h)} ${n(x)} ${n(y + h - r + k)} ${n(x)} ${n(y + h - r)} c ` +
      `${n(x)} ${n(y + r)} l ${n(x)} ${n(y + r - k)} ${n(x + r - k)} ${n(y)} ${n(x + r)} ${n(y)} c h `;
  }
}

/** Número con máximo 2 decimales (el PDF no necesita más) */
function n(v: number): string { return String(Math.round(v * 100) / 100); }

/** Texto → bytes (cada letra ya es un código de 0 a 255) */
function latin1(s: string): Uint8Array {
  const b = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 0xff;
  return b;
}

/** Lee ancho, alto y canales de un JPEG (busca el marcador SOF) */
function medidasJpeg(d: Uint8Array): { ancho: number; alto: number; componentes: number } | null {
  if (d[0] !== 0xff || d[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < d.length) {
    if (d[i] !== 0xff) { i++; continue; }
    const marcador = d[i + 1];
    const largo = (d[i + 2] << 8) | d[i + 3];
    if (marcador >= 0xc0 && marcador <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marcador)) {
      return { alto: (d[i + 5] << 8) | d[i + 6], ancho: (d[i + 7] << 8) | d[i + 8], componentes: d[i + 9] };
    }
    i += 2 + largo;
  }
  return null;
}

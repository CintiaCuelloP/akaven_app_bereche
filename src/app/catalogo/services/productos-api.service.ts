/**
 * =====================================================================
 *  services/productos-api.service.ts · El "mensajero" que habla con la API
 * ---------------------------------------------------------------------
 *  Analogía: el delivery. Las pantallas le dicen QUÉ quieren
 *  ("tráeme los productos de la página 2") y el servicio sabe A DÓNDE
 *  llamar y CÓMO pedirlo. Las pantallas nunca escriben URLs.
 *
 *  HttpClient devuelve un Observable; con firstValueFrom() lo convertimos
 *  en una Promise para usar async/await (más fácil de leer).
 * =====================================================================
 */
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { API_URL, TAMANO_PAGINA } from '../core/api.config';
import { Categoria, Orden, Producto, RespuestaProductos } from '../models/producto.model';

/** Campos que pedimos en las listas: menos datos = carga más rápida */
const CAMPOS_LISTA = 'id,title,price,discountPercentage,rating,thumbnail,category,stock';

@Injectable({ providedIn: 'root' })
export class ProductosApiService {
  private http = inject(HttpClient);

  /** Arma los parámetros ?limit=12&skip=24&select=...&sortBy=price&order=asc */
  private parametros(pagina: number, orden: Orden): HttpParams {
    let p = new HttpParams()
      .set('limit', TAMANO_PAGINA)
      .set('skip', pagina * TAMANO_PAGINA)          // página 0 → skip 0 · página 1 → skip 12 …
      .set('select', CAMPOS_LISTA);
    if (orden === 'precio-asc') p = p.set('sortBy', 'price').set('order', 'asc');
    if (orden === 'precio-desc') p = p.set('sortBy', 'price').set('order', 'desc');
    if (orden === 'rating') p = p.set('sortBy', 'rating').set('order', 'desc');
    return p;
  }

  /** GET /products · todos los productos, por páginas */
  listar(pagina = 0, orden: Orden = 'relevancia'): Promise<RespuestaProductos> {
    return firstValueFrom(this.http.get<RespuestaProductos>(`${API_URL}/products`, { params: this.parametros(pagina, orden) }));
  }

  /** GET /products/category/:slug · productos de una categoría */
  porCategoria(slug: string, pagina = 0, orden: Orden = 'relevancia'): Promise<RespuestaProductos> {
    return firstValueFrom(this.http.get<RespuestaProductos>(`${API_URL}/products/category/${slug}`, { params: this.parametros(pagina, orden) }));
  }

  /** GET /products/search?q=texto · búsqueda */
  buscar(texto: string, pagina = 0): Promise<RespuestaProductos> {
    const params = this.parametros(pagina, 'relevancia').set('q', texto);
    return firstValueFrom(this.http.get<RespuestaProductos>(`${API_URL}/products/search`, { params }));
  }

  /** GET /products/:id · un producto completo */
  obtener(id: number): Promise<Producto> {
    return firstValueFrom(this.http.get<Producto>(`${API_URL}/products/${id}`));
  }

  /** GET /products/categories · lista de categorías para el menú */
  async categorias(): Promise<Categoria[]> {
    const lista = await firstValueFrom(this.http.get<(Categoria | string)[]>(`${API_URL}/products/categories`));
    // La API devuelve objetos { slug, name }; por si alguna versión devuelve solo textos, los convertimos
    return lista.map((c) => (typeof c === 'string' ? { slug: c, name: c } : { slug: c.slug, name: c.name }));
  }

  /** POST /carts/add · "enviar el pedido" (DummyJSON lo simula: responde como si lo guardara) */
  crearPedido(items: { id: number; quantity: number }[]): Promise<{ id: number; total: number; discountedTotal: number; totalQuantity: number }> {
    return firstValueFrom(this.http.post<{ id: number; total: number; discountedTotal: number; totalQuantity: number }>(
      `${API_URL}/carts/add`, { userId: 1, products: items }));
  }
}

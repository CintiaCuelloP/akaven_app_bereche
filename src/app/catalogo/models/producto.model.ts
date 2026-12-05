/**
 * =====================================================================
 *  models/producto.model.ts · La FORMA de los datos que envía la API
 * ---------------------------------------------------------------------
 *  Estas interfaces se escriben MIRANDO el JSON real de la API
 *  (ábrelo en el navegador: https://dummyjson.com/products/1).
 *  Solo declaramos los campos que vamos a usar; el resto se ignora.
 * =====================================================================
 */

/** Producto tal como llega en las LISTAS (pedimos solo algunos campos con ?select=) */
export interface ProductoResumen {
  id: number;
  title: string;
  price: number;
  discountPercentage: number;
  rating: number;
  thumbnail: string;             // URL de la imagen pequeña
  category: string;
  stock: number;
}

/** Producto COMPLETO (GET /products/:id) */
export interface Producto extends ProductoResumen {
  description: string;
  brand?: string;                // ? = opcional: algunos productos no tienen marca
  images: string[];
  tags: string[];
  warrantyInformation: string;
  shippingInformation: string;
  returnPolicy: string;
  availabilityStatus: string;
  minimumOrderQuantity: number;
  dimensions: { width: number; height: number; depth: number };
  weight: number;
  reviews: Resena[];
}

export interface Resena {
  rating: number;
  comment: string;
  date: string;
  reviewerName: string;
}

/** Respuesta PAGINADA de la API: la lista + datos para saber si hay más */
export interface RespuestaProductos {
  products: ProductoResumen[];
  total: number;                 // cuántos productos existen en total
  skip: number;                  // cuántos se saltaron (desde dónde empieza esta página)
  limit: number;                 // cuántos vinieron en esta página
}

export interface Categoria {
  slug: string;                  // identificador para la URL: "smartphones"
  name: string;                  // nombre para mostrar: "Smartphones"
}

/** Cómo ordenar la lista (la API acepta ?sortBy=price&order=asc) */
export type Orden = 'relevancia' | 'precio-asc' | 'precio-desc' | 'rating';

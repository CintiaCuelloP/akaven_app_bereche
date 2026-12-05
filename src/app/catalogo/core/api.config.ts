/**
 * core/api.config.ts · Dirección de la API en UN solo lugar
 * Si mañana cambias de servidor, solo cambias esta línea.
 * DummyJSON: API pública y gratuita de pruebas (productos, categorías, carritos…).
 * Documentación: https://dummyjson.com/docs/products
 */
export const API_URL = 'https://dummyjson.com';

/** Cuántos productos pedimos por "página" (para el scroll infinito) */
export const TAMANO_PAGINA = 12;

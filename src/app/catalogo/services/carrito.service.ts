/**
 * =====================================================================
 *  services/carrito.service.ts · El carrito de compras
 * ---------------------------------------------------------------------
 *  Vive en el celular (signals + Preferences). Lo usan: el botón del
 *  carrito en la barra superior (badge), el detalle (Agregar) y el
 *  modal del carrito. Como es providedIn: 'root', todos ven el MISMO.
 * =====================================================================
 */
import { Injectable, computed, signal } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { ProductoResumen } from '../models/producto.model';

export interface ItemCarrito { producto: ProductoResumen; cantidad: number; }
const CLAVE = 'micatalogo.carrito';

@Injectable({ providedIn: 'root' })
export class CarritoService {
  private readonly _items = signal<ItemCarrito[]>([]);
  readonly items = this._items.asReadonly();
  readonly unidades = computed(() => this._items().reduce((s, i) => s + i.cantidad, 0));
  readonly total = computed(() => this._items().reduce((s, i) => s + precioFinal(i.producto) * i.cantidad, 0));

  /** Al iniciar: recupera el carrito guardado */
  async cargar(): Promise<void> {
    const { value } = await Preferences.get({ key: CLAVE });
    if (value) this._items.set(JSON.parse(value));
  }

  agregar(producto: ProductoResumen, cantidad = 1): void {
    const existe = this._items().some((i) => i.producto.id === producto.id);
    this._items.update((lista) => existe
      ? lista.map((i) => (i.producto.id === producto.id ? { ...i, cantidad: i.cantidad + cantidad } : i))
      : [...lista, { producto, cantidad }]);
    this.guardar();
  }

  cambiar(id: number, delta: number): void {
    this._items.update((lista) => lista
      .map((i) => (i.producto.id === id ? { ...i, cantidad: i.cantidad + delta } : i))
      .filter((i) => i.cantidad > 0));                     // si llega a 0, se quita
    this.guardar();
  }

  vaciar(): void { this._items.set([]); this.guardar(); }

  private guardar(): void {
    Preferences.set({ key: CLAVE, value: JSON.stringify(this._items()) });
  }
}

/** Precio con descuento aplicado (la API da el precio original y el % de descuento) */
export function precioFinal(p: { price: number; discountPercentage: number }): number {
  return Math.round(p.price * (1 - p.discountPercentage / 100) * 100) / 100;
}

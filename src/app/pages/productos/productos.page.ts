/**
 * =====================================================================
 *  pages/productos/productos.page.ts · LISTAR, BUSCAR y ELIMINAR
 * =====================================================================
 */
import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  IonHeader, IonToolbar, IonContent, IonSearchbar, IonList, IonItem, IonItemSliding, IonItemOptions,
  IonItemOption, IonLabel, IonBadge, IonIcon, IonFab, IonFabButton, IonRefresher, IonRefresherContent,
  IonSegment, IonSegmentButton, IonButton, AlertController, ToastController, LoadingController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { add, trash, cubeOutline, swapVertical, documentText } from 'ionicons/icons';
import { Banner, CarruselComponent } from '../../components/carrusel.component';
import { fotoProducto, iniciales } from '../../data/fotos';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { ProductosService } from '../../services/productos.service';
import { ExportarService } from '../../services/exportar.service';
import { CATEGORIAS, Categoria, Producto } from '../../models/producto';

type Orden = 'recientes' | 'nombre' | 'precio';

@Component({
  selector: 'app-productos',
  templateUrl: './productos.page.html',
  imports: [CurrencyPipe, RouterLink, IonHeader, IonToolbar, IonContent, IonSearchbar, IonList, IonItem,
    IonItemSliding, IonItemOptions, IonItemOption, IonLabel, IonBadge, IonIcon, IonFab, IonFabButton, IonRefresher,
    IonRefresherContent, IonSegment, IonSegmentButton, IonButton, CarruselComponent],
})
export class ProductosPage {
  servicio = inject(ProductosService);
  private alertas = inject(AlertController);
  private toast = inject(ToastController);
  private cargando = inject(LoadingController);
  private exportar = inject(ExportarService);

  /** Texto del buscador */
  texto = signal('');
  /** Reto 1: categoría elegida en el segmento */
  categoria = signal<'Todas' | Categoria>('Todas');
  /** Reto 2: criterio de orden */
  orden = signal<Orden>('recientes');
  nombreOrden: Record<Orden, string> = { recientes: 'Recientes', nombre: 'Nombre A-Z', precio: 'Menor precio' };

  categorias = CATEGORIAS;
  foto = fotoProducto;
  iniciales = iniciales;
  promos: Banner[] = [
    { titulo: 'Fresco y rápido', texto: 'Tu tienda AKAVEN en el celular', imagen: 'assets/img/prod-canasta.jpg', alt: 'Canasta de abarrotes', tono: 'azul' },
    { titulo: '¡Pide hoy!', texto: 'Abarrotes, frutas y bebidas', imagen: 'assets/img/clienta.jpg', alt: 'Clienta con su carrito', tono: 'verde' },
    { titulo: 'Ofertas de Navidad', texto: 'Panetones y mucho más', imagen: 'assets/img/prod-paneton.jpg', alt: 'Panetón', tono: 'amarillo' },
  ];

  /** Lista filtrada y ordenada: se recalcula sola al escribir, filtrar, ordenar o cambiar los productos */
  filtrados = computed(() => {
    const lista = this.servicio.productos().filter((p) =>
      (this.categoria() === 'Todas' || p.categoria === this.categoria()) &&
      p.nombre.toLowerCase().includes(this.texto().toLowerCase()));   // filter() devuelve una copia
    if (this.orden() === 'nombre') lista.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    if (this.orden() === 'precio') lista.sort((a, b) => a.precio - b.precio);
    return lista;
  });

  constructor() {
    addIcons({ add, trash, cubeOutline, swapVertical, documentText });
    this.servicio.cargar();                 // LISTAR: lee los productos guardados en el celular
  }

  /** (ionInput): se ejecuta mientras escribes en el buscador */
  alBuscar(evento: CustomEvent): void {
    this.texto.set(evento.detail.value ?? '');
  }

  alCambiarCategoria(evento: CustomEvent): void {
    this.categoria.set(evento.detail.value);
  }

  /** Cada toque pasa al siguiente criterio */
  cambiarOrden(): void {
    const ciclo: Orden[] = ['recientes', 'nombre', 'precio'];
    this.orden.update((o) => ciclo[(ciclo.indexOf(o) + 1) % ciclo.length]);
  }

  /** ELIMINAR: primero pregunta, luego borra y vibra */
  async eliminar(p: Producto, fila: IonItemSliding): Promise<void> {
    await fila.close();
    const alerta = await this.alertas.create({
      header: '¿Eliminar producto?',
      message: `Se eliminará "${p.nombre}".`,
      buttons: [{ text: 'Cancelar', role: 'cancel' }, { text: 'Eliminar', role: 'destructive' }],
    });
    await alerta.present();
    const { role } = await alerta.onDidDismiss();
    if (role !== 'destructive') return;

    await this.servicio.eliminar(p.id);
    await Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {});   // vibra en el celular (en la PC no hace nada)
    console.log('Producto eliminado:', p);                                   // míralo en chrome://inspect
    (await this.toast.create({ message: `"${p.nombre}" eliminado`, duration: 1500, color: 'medium' })).present();
  }

  /** EXPORTAR: arma un PDF con la lista que se está viendo y lo comparte (celular) o descarga (PC) */
  async exportarPdf(): Promise<void> {
    const loading = await this.cargando.create({ message: 'Creando PDF…' });
    await loading.present();
    try {
      // Explicamos en el PDF si la lista está filtrada
      const partes: string[] = [];
      if (this.categoria() !== 'Todas') partes.push(`Categoría: ${this.categoria()}`);
      if (this.texto()) partes.push(`búsqueda "${this.texto()}"`);
      if (this.orden() !== 'recientes') partes.push(`orden: ${this.nombreOrden[this.orden()]}`);
      const nombre = await this.exportar.productosPdf(this.filtrados(), partes.join(' · ') || undefined);
      await loading.dismiss();
      (await this.toast.create({ message: `PDF listo: ${nombre}`, duration: 2000, color: 'success' })).present();
    } catch (e) {
      await loading.dismiss();                         // ¡cerrar el loading SIEMPRE, también si falla!
      console.error('Error al exportar', e);
      (await this.toast.create({ message: 'No se pudo crear el PDF', duration: 2000, color: 'danger' })).present();
    }
  }

  /** Jalar hacia abajo para refrescar */
  async refrescar(evento: CustomEvent): Promise<void> {
    await new Promise((ok) => setTimeout(ok, 600));       // pequeña pausa para que se vea la animación
    (evento.target as HTMLIonRefresherElement).complete();
  }
}

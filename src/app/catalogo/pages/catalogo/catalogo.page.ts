/**
 * =====================================================================
 *  pages/catalogo/catalogo.page.ts · LISTA con SCROLL INFINITO
 * ---------------------------------------------------------------------
 *  La API tiene ~200 productos. No los pedimos todos de golpe: pedimos
 *  12, y cuando el usuario llega al final de la lista, pedimos 12 más.
 *  Analogía: el buffet que va reponiendo bandejas a medida que se vacían.
 *
 *  La MISMA página sirve para:
 *    /catalogo               → todos los productos
 *    /categoria/smartphones  → solo una categoría (llega "slug" como input)
 * =====================================================================
 */
import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import {
  IonHeader, IonToolbar, IonButtons, IonMenuButton, IonTitle, IonContent, IonGrid, IonRow, IonCol, IonInfiniteScroll,
  IonInfiniteScrollContent, IonRefresher, IonRefresherContent, IonSkeletonText, IonCard, IonCardContent, IonButton, IonIcon,
  IonChip, IonLabel, IonNote, ActionSheetController, ToastController, InfiniteScrollCustomEvent, RefresherCustomEvent,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { swapVertical, cloudOfflineOutline, refresh } from 'ionicons/icons';
import { ProductosApiService } from '../../services/productos-api.service';
import { CarritoService } from '../../services/carrito.service';
import { Orden, ProductoResumen, RespuestaProductos } from '../../models/producto.model';
import { TarjetaProductoComponent } from '../../components/tarjeta-producto/tarjeta-producto.component';
import { BotonCarritoComponent } from '../../components/boton-carrito/boton-carrito.component';

const NOMBRES_ORDEN: Record<Orden, string> = {
  'relevancia': 'Relevancia', 'precio-asc': 'Menor precio', 'precio-desc': 'Mayor precio', 'rating': 'Mejor calificados',
};

@Component({
  selector: 'app-catalogo',
  templateUrl: './catalogo.page.html',
  styleUrls: ['./catalogo.page.scss'],
  imports: [IonHeader, IonToolbar, IonButtons, IonMenuButton, IonTitle, IonContent, IonGrid, IonRow, IonCol,
    IonInfiniteScroll, IonInfiniteScrollContent, IonRefresher, IonRefresherContent, IonSkeletonText, IonCard,
    IonCardContent, IonButton, IonIcon, IonChip, IonLabel, IonNote, TarjetaProductoComponent, BotonCarritoComponent],
})
export class CatalogoPage implements OnInit {
  private api = inject(ProductosApiService);
  private carrito = inject(CarritoService);
  private hojaAcciones = inject(ActionSheetController);
  private toast = inject(ToastController);

  /** Route param: /categoria/:slug (si no viene, es el catálogo completo) */
  slug = input<string>();

  // ---------------- ESTADO de la pantalla ----------------
  productos = signal<ProductoResumen[]>([]);
  total = signal(0);
  pagina = signal(0);
  orden = signal<Orden>('relevancia');
  cargando = signal(true);                    // primera carga (muestra el esqueleto)
  error = signal<string | null>(null);

  /** ¿Quedan productos por pedir? (si ya tenemos todos, se apaga el scroll infinito) */
  hayMas = computed(() => this.productos().length < this.total());
  titulo = computed(() => this.slug() ? this.bonito(this.slug()!) : 'Catálogo online');
  nombreOrden = computed(() => NOMBRES_ORDEN[this.orden()]);
  esqueletos = Array.from({ length: 6 });

  constructor() { addIcons({ swapVertical, cloudOfflineOutline, refresh }); }

  ngOnInit(): void { this.cargar(); }

  /** Pide una página a la API (según haya categoría o no) */
  private pedir(pagina: number): Promise<RespuestaProductos> {
    return this.slug()
      ? this.api.porCategoria(this.slug()!, pagina, this.orden())
      : this.api.listar(pagina, this.orden());
  }

  /** Carga desde cero (al entrar, al refrescar o al cambiar el orden) */
  async cargar(): Promise<void> {
    this.cargando.set(true);
    this.error.set(null);
    try {
      const r = await this.pedir(0);
      this.productos.set(r.products);
      this.total.set(r.total);
      this.pagina.set(0);
    } catch {
      this.error.set('No pudimos conectarnos con la tienda. Revisa tu internet.');
    } finally {
      this.cargando.set(false);
    }
  }

  /** SCROLL INFINITO: el usuario llegó al final → pedimos la siguiente página y la AGREGAMOS */
  async cargarMas(evento: InfiniteScrollCustomEvent): Promise<void> {
    try {
      const siguiente = this.pagina() + 1;
      const r = await this.pedir(siguiente);
      this.productos.update((lista) => [...lista, ...r.products]);   // agregar al final, no reemplazar
      this.pagina.set(siguiente);
    } catch {
      (await this.toast.create({ message: 'No se pudieron cargar más productos', duration: 1500 })).present();
    } finally {
      evento.target.complete();                                       // "listo, ya puedes volver a avisarme"
    }
  }

  async refrescar(evento: RefresherCustomEvent): Promise<void> {
    await this.cargar();
    evento.target.complete();
  }

  /** ACTION SHEET: menú de opciones que sube desde abajo (como el "Compartir" del celular) */
  async elegirOrden(): Promise<void> {
    const hoja = await this.hojaAcciones.create({
      header: 'Ordenar por',
      buttons: [
        ...(Object.keys(NOMBRES_ORDEN) as Orden[]).map((o) => ({
          text: (o === this.orden() ? '✓ ' : '') + NOMBRES_ORDEN[o],
          handler: () => { this.orden.set(o); this.cargar(); },
        })),
        { text: 'Cancelar', role: 'cancel' },
      ],
    });
    await hoja.present();
  }

  /** Recibe el aviso (output) de la tarjeta hija */
  async alAgregar(p: ProductoResumen): Promise<void> {
    this.carrito.agregar(p);
    (await this.toast.create({ message: `🛒 "${p.title}" agregado`, duration: 1200, position: 'top' })).present();
  }

  /** "home-decoration" → "Home decoration" */
  private bonito(slug: string): string {
    const t = slug.replace(/-/g, ' ');
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
}

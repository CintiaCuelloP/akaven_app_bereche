/**
 * =====================================================================
 *  components/carrito-modal · MODAL tipo "hoja" (sheet) con breakpoints
 * ---------------------------------------------------------------------
 *  Un modal es una pantalla que se abre ENCIMA de la actual sin cambiar
 *  la URL. El tipo "sheet" sube desde abajo y se puede arrastrar entre
 *  alturas (breakpoints): 0 = cerrado, 0.5 = mitad, 0.9 = casi completo.
 *  Analogía: una cortina enrollable: la subes hasta donde quieras.
 *
 *  Aquí también hacemos un POST a la API (crear el pedido) mostrando
 *  un ion-loading mientras esperamos la respuesta.
 * =====================================================================
 */
import { Component, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent, IonList, IonItem, IonThumbnail, IonLabel,
  IonIcon, IonFooter, IonNote, ModalController, LoadingController, AlertController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addCircle, removeCircle, close, cartOutline, trash } from 'ionicons/icons';
import { CarritoService, precioFinal } from '../../services/carrito.service';
import { ProductosApiService } from '../../services/productos-api.service';

@Component({
  selector: 'app-carrito-modal',
  templateUrl: './carrito-modal.component.html',
  styles: [`.total { font-size: 18px; font-weight: 800; color: var(--ion-color-primary); }
            .mc-vacio { text-align: center; padding: 40px 20px; color: var(--ion-color-medium); }
            .mc-vacio ion-icon { font-size: 64px; }
            ion-thumbnail { --border-radius: 12px; background: #EEF4FC; }`],
  imports: [CurrencyPipe, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent, IonList, IonItem,
    IonThumbnail, IonLabel, IonIcon, IonFooter, IonNote],
})
export class CarritoModalComponent {
  carrito = inject(CarritoService);
  private api = inject(ProductosApiService);
  private modalCtrl = inject(ModalController);   // ⚠️ no llamarlo "modal": Ionic reserva ese nombre
  private cargando = inject(LoadingController);
  private alertas = inject(AlertController);
  precioFinal = precioFinal;

  constructor() { addIcons({ addCircle, removeCircle, close, cartOutline, trash }); }

  cerrar(): void { this.modalCtrl.dismiss(); }

  /** POST /carts/add con un "cargando…" encima de todo */
  async confirmar(): Promise<void> {
    const loading = await this.cargando.create({ message: 'Enviando pedido…' });
    await loading.present();
    try {
      const items = this.carrito.items().map((i) => ({ id: i.producto.id, quantity: i.cantidad }));
      const r = await this.api.crearPedido(items);          // ← respuesta del servidor
      await loading.dismiss();
      this.carrito.vaciar();
      const alerta = await this.alertas.create({
        header: '¡Pedido enviado! 🎉',
        message: `Pedido N.° ${r.id} · ${r.totalQuantity} unidades · Total $${r.discountedTotal.toFixed(2)}`,
        buttons: ['Genial'],
      });
      await alerta.present();
      this.modalCtrl.dismiss();
    } catch {
      await loading.dismiss();
      (await this.alertas.create({ header: 'Sin conexión', message: 'No se pudo enviar el pedido. Revisa tu internet.', buttons: ['OK'] })).present();
    }
  }
}

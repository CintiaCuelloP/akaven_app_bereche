/**
 * services/carrito-modal.service.ts · Abre el modal del carrito desde cualquier pantalla
 * ModalController crea el modal POR CÓDIGO (sin escribir <ion-modal> en cada página).
 */
import { Injectable, inject } from '@angular/core';
import { ModalController } from '@ionic/angular/standalone';
import { CarritoModalComponent } from '../components/carrito-modal/carrito-modal.component';

@Injectable({ providedIn: 'root' })
export class CarritoModalService {
  private modal = inject(ModalController);

  async abrir(): Promise<void> {
    const m = await this.modal.create({
      component: CarritoModalComponent,
      breakpoints: [0, 0.5, 0.9],       // alturas a las que se puede arrastrar
      initialBreakpoint: 0.9,           // altura con la que aparece
      handle: true,                     // la "rayita" para arrastrar
      expandToScroll: false,            // el footer (total + Confirmar) queda visible en cualquier altura
    });
    await m.present();
  }
}

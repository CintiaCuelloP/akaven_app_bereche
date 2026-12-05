/**
 * components/boton-carrito · Botón del carrito con contador (para la barra superior)
 * Se usa en varias pantallas: <app-boton-carrito slot="end" />
 */
import { Component, inject } from '@angular/core';
import { IonButtons, IonButton, IonIcon, IonBadge } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { cart } from 'ionicons/icons';
import { CarritoService } from '../../services/carrito.service';
import { CarritoModalService } from '../../services/carrito-modal.service';

@Component({
  selector: 'app-boton-carrito',
  template: `
    <ion-buttons>
      <ion-button (click)="modal.abrir()" aria-label="Abrir carrito">
        <ion-icon slot="icon-only" name="cart"></ion-icon>
        @if (carrito.unidades() > 0) { <ion-badge color="primary">{{ carrito.unidades() }}</ion-badge> }
      </ion-button>
    </ion-buttons>`,
  styles: [`ion-badge { position: absolute; top: 2px; right: 0; font-size: 10px; }`],
  imports: [IonButtons, IonButton, IonIcon, IonBadge],
})
export class BotonCarritoComponent {
  carrito = inject(CarritoService);
  modal = inject(CarritoModalService);
  constructor() { addIcons({ cart }); }
}

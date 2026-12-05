/**
 * =====================================================================
 *  components/tarjeta-producto · Componente REUTILIZABLE con input y output
 * ---------------------------------------------------------------------
 *  Uso:  <app-tarjeta-producto [producto]="p" (agregar)="alAgregar($event)" />
 *    input()  → datos que BAJAN del padre al hijo (el producto a mostrar)
 *    output() → avisos que SUBEN del hijo al padre ("tocaron Agregar")
 *  Analogía: la tarjeta es un empleado: recibe la mercadería (input) y
 *  cuando un cliente pide algo, avisa al jefe (output); el jefe decide.
 * =====================================================================
 */
import { Component, input, output } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { IonCard, IonCardContent, IonButton, IonIcon, IonBadge, IonImg } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { cartOutline } from 'ionicons/icons';
import { ProductoResumen } from '../../models/producto.model';
import { precioFinal } from '../../services/carrito.service';
import { EstrellasComponent } from '../estrellas/estrellas.component';

@Component({
  selector: 'app-tarjeta-producto',
  templateUrl: './tarjeta-producto.component.html',
  styleUrls: ['./tarjeta-producto.component.scss'],
  imports: [CurrencyPipe, RouterLink, IonCard, IonCardContent, IonButton, IonIcon, IonBadge, IonImg, EstrellasComponent],
})
export class TarjetaProductoComponent {
  producto = input.required<ProductoResumen>();
  agregar = output<ProductoResumen>();
  precioFinal = precioFinal;                 // para usar la función en el HTML

  constructor() { addIcons({ cartOutline }); }

  alTocarAgregar(): void {
    this.agregar.emit(this.producto());      // ¡aviso al padre!
  }
}

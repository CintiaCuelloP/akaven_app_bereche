/**
 * components/estrellas/estrellas.component.ts · Componente REUTILIZABLE
 * ---------------------------------------------------------------------
 * Muestra la calificación con estrellas: <app-estrellas [valor]="4.3" />
 * input() = dato que le pasa el componente "padre" (como el parámetro de una función).
 */
import { Component, computed, input } from '@angular/core';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { star, starHalf, starOutline } from 'ionicons/icons';

@Component({
  selector: 'app-estrellas',
  template: `
    <span class="estrellas">
      @for (e of iconos(); track $index) { <ion-icon [name]="e"></ion-icon> }
      @if (mostrarNumero()) { <small>{{ valor().toFixed(1) }}</small> }
    </span>`,
  styles: [`.estrellas { display: inline-flex; align-items: center; gap: 1px; color: #FFB300; font-size: 14px; }
            small { color: var(--ion-color-medium); margin-left: 4px; font-size: 12px; }`],
  imports: [IonIcon],
})
export class EstrellasComponent {
  valor = input.required<number>();          // obligatorio
  mostrarNumero = input(true);               // opcional, por defecto true

  /** 4.3 → ['star','star','star','star','star-half'] */
  iconos = computed(() => [1, 2, 3, 4, 5].map((i) =>
    this.valor() >= i ? 'star' : this.valor() >= i - 0.5 ? 'star-half' : 'star-outline'));

  constructor() { addIcons({ star, starHalf, starOutline }); }
}

/**
 * splash.component.ts · EFECTO DE INICIO de AKAVEN
 * El fondo y el logo cambian de color: azul → amarillo → verde → azul,
 * y al final la pantalla se desvanece para mostrar la app.
 */
import { Component, OnDestroy, signal } from '@angular/core';

@Component({
  selector: 'app-splash',
  template: `
    @if (visible()) {
      <div class="splash" [class.salir]="saliendo()" aria-label="Cargando AKAVEN">
        @for (f of fondos; track $index) {
          <img [src]="f" alt="" [class.activo]="$index <= paso()" />
        }
      </div>
    }
  `,
})
export class SplashComponent implements OnDestroy {
  readonly fondos = [
    'assets/img/splash-azul.jpg',
    'assets/img/splash-amarillo.jpg',
    'assets/img/splash-verde.jpg',
    'assets/img/splash-azul.jpg',
  ];
  paso = signal(0);          // color que se está mostrando
  saliendo = signal(false);  // activa el desvanecido final
  visible = signal(true);    // al terminar, se quita del HTML

  private relojes = [
    setTimeout(() => this.paso.set(1), 800),
    setTimeout(() => this.paso.set(2), 1600),
    setTimeout(() => this.paso.set(3), 2400),
    setTimeout(() => this.saliendo.set(true), 3200),
    setTimeout(() => this.visible.set(false), 3700),
  ];

  ngOnDestroy(): void {
    this.relojes.forEach(clearTimeout);
  }
}

/**
 * splash.component.ts · EFECTO DE INICIO de AKAVEN
 * El fondo y el logo cambian de color: azul → amarillo → verde → azul,
 * y al final la pantalla se desvanece para mostrar la app.
 *
 * Mejoras:
 *  - Ocupa TODA la pantalla (incluida la barra de estado y el notch).
 *  - El logo es un dibujo vectorial (SVG): se ve nítido en cualquier celular,
 *    ya no se pixela como las imágenes .jpg anteriores.
 *  - Los colores se hacen con CSS, así que no hay que cargar imágenes.
 */
import { Component, OnDestroy, signal } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';

@Component({
  selector: 'app-splash',
  template: `
    @if (visible()) {
      <div class="splash" [class.salir]="saliendo()" aria-label="Cargando AKAVEN">
        @for (t of temas; track $index) {
          <div class="capa {{ t }}" [class.activo]="$index <= paso()"></div>
        }
        <div class="splash-centro">
          <svg class="splash-logo {{ temas[paso()] }}" viewBox="30 -30 690 520"
               role="img" aria-label="AKAVEN">
          <g class="lineas"><rect x="165" y="166" width="135" height="30" rx="15"/><rect x="50" y="254" width="250" height="30" rx="15"/><rect x="165" y="346" width="135" height="30" rx="15"/></g>
          <path class="asa" d="M268 104 H334 L346 162" fill="none" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>
          <path class="cesta" d="M330 158 H682 L640 352 H330 Z" stroke-width="16" stroke-linejoin="round"/>
          <g class="ruedas"><circle cx="365" cy="425" r="48"/><circle cx="502" cy="425" r="48"/></g>
          <path class="texto" d="M395.31600000000003 276.808H380.12L377.684 284.0H367.302L382.03400000000005 243.284H393.51800000000003L408.25 284.0H397.752ZM392.764 269.152 387.718 254.246 382.73 269.152ZM436.322 284.0 422.634 266.02V284.0H412.716V243.284H422.634V261.148L436.206 243.284H447.86400000000003L432.088 263.236L448.444 284.0ZM478.488 276.808H463.292L460.856 284.0H450.474L465.206 243.284H476.69L491.422 284.0H480.924ZM475.936 269.152 470.89 254.246 465.902 269.152ZM534.11 243.284 519.668 284.0H507.256L492.81399999999996 243.284H503.36999999999995L513.462 274.024L523.612 243.284ZM548.146 251.23V259.466H561.428V267.122H548.146V276.054H563.1679999999999V284.0H538.228V243.284H563.1679999999999V251.23ZM606.03 284.0H596.112L579.524 258.886V284.0H569.606V243.284H579.524L596.112 268.514V243.284H606.03Z"/>
          <path d="M410 214 C386 150 410 84 492 50 C540 30 566 18 580 -8 C612 96 572 196 410 214 Z" fill="#7DB342" stroke="#fff" stroke-width="7" stroke-linejoin="round"/>
          <path d="M416 206 C470 150 520 90 562 22" stroke="#A5D46A" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>
          </svg>
          <div class="splash-carga"><span></span></div>
        </div>
      </div>
    }
  `,
})
export class SplashComponent implements OnDestroy {
  readonly temas = ['azul', 'amarillo', 'verde', 'azul'];
  paso = signal(0);          // color que se está mostrando
  saliendo = signal(false);  // activa el desvanecido final
  visible = signal(true);    // al terminar, se quita del HTML

  private relojes = [
    setTimeout(() => this.paso.set(1), 800),
    setTimeout(() => this.paso.set(2), 1600),
    setTimeout(() => this.paso.set(3), 2400),
    setTimeout(() => this.saliendo.set(true), 3200),
    setTimeout(() => { this.visible.set(false); this.mostrarBarra(); }, 3700),
  ];

  constructor() {
    this.ocultarBarra();
  }

  /** En el celular escondemos la barra de estado para que el inicio sea pantalla completa. */
  private async ocultarBarra() {
    if (!Capacitor.isNativePlatform()) return;
    try {
      await StatusBar.setOverlaysWebView({ overlay: true });
      await StatusBar.hide();
    } catch {}
  }

  /** Al entrar a la tienda, la barra vuelve con el azul de AKAVEN. */
  private async mostrarBarra() {
    if (!Capacitor.isNativePlatform()) return;
    try {
      await StatusBar.setOverlaysWebView({ overlay: false });
      await StatusBar.setBackgroundColor({ color: '#1551A9' });
      await StatusBar.setStyle({ style: Style.Dark });
      await StatusBar.show();
    } catch {}
  }

  ngOnDestroy(): void {
    this.relojes.forEach(clearTimeout);
  }
}

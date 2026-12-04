/**
 * carrusel.component.ts · Carrusel de banners reutilizable
 * Se desliza con el dedo (scroll-snap) y además avanza solo cada pocos segundos.
 */
import { Component, ElementRef, OnDestroy, OnInit, input, signal, viewChild } from '@angular/core';

export interface Banner {
  imagen: string;
  alt: string;
  titulo?: string;
  texto?: string;
  tono?: 'azul' | 'amarillo' | 'verde';
}

@Component({
  selector: 'app-carrusel',
  template: `
    <div class="carrusel" [class.alto]="alto()" #pista (scroll)="alDeslizar()">
      @for (b of banners(); track b.imagen) {
        <div class="diapo">
          @if (b.titulo) {
            <div class="promo" [class]="'promo ' + b.tono">
              <div><h2>{{ b.titulo }}</h2><p>{{ b.texto }}</p></div>
              <img [src]="b.imagen" [alt]="b.alt" />
            </div>
          } @else {
            <div class="afiche">
              <img class="fondo" [src]="b.imagen" alt="" />
              <img class="frente" [src]="b.imagen" [alt]="b.alt" />
            </div>
          }
        </div>
      }
    </div>
    <div class="puntos">
      @for (b of banners(); track b.imagen) {
        <button type="button" [class.activo]="$index === actual()" (click)="ir($index)"
                [attr.aria-label]="'Ver banner ' + ($index + 1)"></button>
      }
    </div>
  `,
})
export class CarruselComponent implements OnInit, OnDestroy {
  banners = input.required<Banner[]>();
  alto = input(false);
  intervalo = input(3500);

  actual = signal(0);
  private pista = viewChild.required<ElementRef<HTMLDivElement>>('pista');
  private reloj?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    this.reloj = setInterval(() => this.ir((this.actual() + 1) % this.banners().length), this.intervalo());
  }

  ngOnDestroy(): void {
    clearInterval(this.reloj);
  }

  ir(i: number): void {
    const el = this.pista().nativeElement;
    el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' });
  }

  alDeslizar(): void {
    const el = this.pista().nativeElement;
    if (el.clientWidth) this.actual.set(Math.round(el.scrollLeft / el.clientWidth));
  }
}

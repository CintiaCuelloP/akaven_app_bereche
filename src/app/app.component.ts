/**
 * src/app/app.component.ts · COMPONENTE RAÍZ (el "marco" de toda la app)
 *  <ion-app>            → contenedor obligatorio de toda app Ionic
 *  <ion-router-outlet>  → "ventana" donde se dibuja la pantalla actual
 *  <app-splash>         → efecto de inicio de colores, encima de todo
 */
import { Component } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { SplashComponent } from './components/splash.component';

@Component({
  selector: 'app-root',
  template: `
    <ion-app>
      <ion-router-outlet></ion-router-outlet>
      <app-splash></app-splash>
    </ion-app>
  `,
  imports: [IonApp, IonRouterOutlet, SplashComponent],
})
export class AppComponent {}

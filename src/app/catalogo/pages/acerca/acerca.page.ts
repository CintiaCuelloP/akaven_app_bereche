/**
 * pages/acerca/acerca.page.ts · Información de la app y de la API
 */
import { Component } from '@angular/core';
import {
  IonHeader, IonToolbar, IonButtons, IonMenuButton, IonTitle, IonContent, IonList, IonItem, IonLabel, IonNote, IonListHeader,
} from '@ionic/angular/standalone';
import { API_URL, TAMANO_PAGINA } from '../../core/api.config';

@Component({
  selector: 'app-acerca',
  template: `
    <ion-header><ion-toolbar color="secondary">
      <ion-buttons slot="start"><ion-menu-button></ion-menu-button></ion-buttons>
      <ion-title>Acerca de</ion-title>
    </ion-toolbar></ion-header>
    <ion-content>
      <ion-list [inset]="true">
        <ion-list-header><ion-label>AKAVEN Tiendita</ion-label></ion-list-header>
        <ion-item><ion-label>Versión</ion-label><ion-note slot="end">2.0.0</ion-note></ion-item>
        <ion-item><ion-label>API</ion-label><ion-note slot="end">{{ api }}</ion-note></ion-item>
        <ion-item><ion-label>Productos por página</ion-label><ion-note slot="end">{{ pagina }}</ion-note></ion-item>
        <ion-item><ion-label class="ion-text-wrap"><p>Une MiTiendita (inventario guardado en el celular) y MiCatálogo (productos de una API REST). App de práctica · Desarrollo de Aplicaciones Móviles con Ionic · IESTP Gilda Liliana Ballivián Rosado. Los datos son de prueba (DummyJSON) y los pedidos no son reales.</p></ion-label></ion-item>
      </ion-list>
    </ion-content>`,
  imports: [IonHeader, IonToolbar, IonButtons, IonMenuButton, IonTitle, IonContent, IonList, IonItem, IonLabel, IonNote, IonListHeader],
})
export class AcercaPage {
  api = API_URL;
  pagina = TAMANO_PAGINA;
}

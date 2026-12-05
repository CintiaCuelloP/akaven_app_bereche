/**
 * =====================================================================
 *  pages/registrar/registrar.page.ts · REGISTRAR y EDITAR
 * ---------------------------------------------------------------------
 *  La misma pantalla sirve para dos cosas:
 *    /tabs/registrar  → crear un producto nuevo
 *    /editar/5        → editar el producto 5 (llega el parámetro id)
 * =====================================================================
 */
import { Component, OnInit, inject, input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton, IonInput, IonSelect, IonSelectOption,
  IonButton, IonIcon, IonSpinner, NavController, ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { save, images, camera, trash } from 'ionicons/icons';
import { achicarImagen } from '../../utils/imagen';
import { Haptics } from '@capacitor/haptics';
import { ProductosService } from '../../services/productos.service';
import { CATEGORIAS, ProductoNuevo } from '../../models/producto';

@Component({
  selector: 'app-registrar',
  templateUrl: './registrar.page.html',
  imports: [FormsModule, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton, IonInput, IonSelect,
    IonSelectOption, IonButton, IonIcon, IonSpinner],
})
export class RegistrarPage implements OnInit {
  private servicio = inject(ProductosService);
  private nav = inject(NavController);
  private toast = inject(ToastController);

  /** Parámetro de la URL /editar/:id (si no viene, estamos registrando) */
  id = input<string>();
  categorias = CATEGORIAS;

  /** Datos enlazados al formulario con [(ngModel)] */
  datos: ProductoNuevo = this.vacio();

  get editando(): boolean { return !!this.id(); }

  /** Mientras se procesa la foto elegida */
  procesandoFoto = false;

  constructor() { addIcons({ save, images, camera, trash }); }

  async ngOnInit(): Promise<void> {
    await this.servicio.cargar();
    const p = this.editando ? this.servicio.buscar(Number(this.id())) : undefined;   // Number(): la URL trae texto
    if (p) this.datos = { nombre: p.nombre, categoria: p.categoria, precio: p.precio, stock: p.stock, imagen: p.imagen };
  }

  async guardar(): Promise<void> {
    // Convertimos a número por si el input entrega texto
    const datos = { ...this.datos, precio: Number(this.datos.precio), stock: Number(this.datos.stock) };
    console.log('Guardando', datos);                   // práctica 5.2: míralo en chrome://inspect
    const error = this.editando
      ? await this.servicio.actualizar(Number(this.id()), datos)
      : await this.servicio.registrar(datos);

    if (error) {                                       // la validación falló: avisamos y no salimos
      (await this.toast.create({ message: error, duration: 2000, color: 'warning' })).present();
      return;
    }
    // Reto 4: vibración inteligente al registrar un producto con poco stock
    if (!this.editando && datos.stock < 5) {
      await Haptics.vibrate({ duration: 500 }).catch(() => {});
      console.log('Vibración: stock bajo', datos.stock);
    }
    (await this.toast.create({ message: this.editando ? 'Cambios guardados ✔' : 'Producto registrado ✔', duration: 1500, color: 'success' })).present();
    this.datos = this.vacio();                          // limpia el formulario
    this.nav.navigateRoot('/tabs/productos');           // vuelve a la lista
  }

  /**
   * FOTO: se ejecuta cuando eliges una imagen (galería o cámara).
   * <input type="file"> funciona en el navegador y también en el celular (Capacitor abre la galería o la cámara).
   */
  async alElegirFoto(evento: Event): Promise<void> {
    const input = evento.target as HTMLInputElement;
    const archivo = input.files?.[0];
    input.value = '';                                  // permite volver a elegir la misma foto
    if (!archivo) return;
    if (!archivo.type.startsWith('image/')) {
      (await this.toast.create({ message: 'Elige un archivo de imagen', duration: 1800, color: 'warning' })).present();
      return;
    }
    this.procesandoFoto = true;
    try {
      this.datos = { ...this.datos, imagen: await achicarImagen(archivo) };   // la achicamos antes de guardarla
    } catch {
      (await this.toast.create({ message: 'No se pudo leer la foto', duration: 1800, color: 'danger' })).present();
    } finally {
      this.procesandoFoto = false;
    }
  }

  quitarFoto(): void {
    this.datos = { ...this.datos, imagen: undefined };
  }

  private vacio(): ProductoNuevo {
    return { nombre: '', categoria: 'Abarrotes', precio: 0, stock: 0, imagen: undefined };
  }
}

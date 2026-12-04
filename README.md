# AKAVEN Tiendita (sesión maratón MiTiendita)

App de práctica con CRUD de productos y celular por USB, con el diseño AKAVEN.

## Instalar en el celular por USB
1. En el celular activa Opciones de desarrollador y Depuración USB.
2. Conecta el cable y acepta "¿Permitir la depuración USB?".
3. En esta carpeta:

       npm install
       npm run build
       npx cap sync android
       npx cap run android

4. Para depurar: Chrome > chrome://inspect > inspect.

## Lo que pide la guía y dónde está
- Listar, buscar y eliminar deslizando: pestaña Productos
- Registrar y editar con validación: pestaña Registrar y detalle
- Los productos se guardan con @capacitor/preferences
- Datos del celular, vibrar y mensaje a la consola: pestaña Mi celular
- Reto 1, filtro por categoría: Productos
- Reto 2, ordenar por precio o nombre: Productos
- Reto 3, stock bajo (menor a 5): Mi celular
- Reto 4, vibrar al registrar con stock bajo: `registrar.page.ts`
- Reto 5, nombre "AKAVEN Tiendita" e ícono propio
- Entrega pendiente: captura desde el celular y subir a GitHub

Los banners son publicidad de Metro: reemplazarlos por banners propios antes de publicar la app.

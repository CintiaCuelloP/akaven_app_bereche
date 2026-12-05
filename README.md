# AKAVEN Tiendita - app 1 de classroom

App de práctica con CRUD de productos y celular por USB, con el diseño AKAVEN. 

## Instalar en el celular por USB
1. En el celular activa Opciones de desarrollador y Depuración USB.
2. Conecta el cable y acepta "¿Permitir la depuración USB?".
3. En esta carpeta (la primera vez, `npm install` instala también los plugins nuevos `@capacitor/filesystem` y `@capacitor/share`):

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
- Reto 3, stock bajo: Mi celular
- Reto 4, vibrar al registrar con stock bajo: `registrar.page.ts`
- Reto 5, nombre "AKAVEN Tiendita" e ícono propio
- Entrega pendiente: captura desde el celular y subir a GitHub

Los banners son borradores, el diseño puede cambiar :v


## Novedades
- **Exportar a PDF:** botón **PDF** en Mi tienda, junto a "Ordenar". Genera una lista con logo, resumen
  (productos, unidades, valor del inventario, stock bajo), tabla con foto, categoría, precio, stock y valor,
  y el total. Exporta lo que se ve en la lista (respeta búsqueda, categoría y orden).
  En el celular abre "Compartir" (WhatsApp, Drive, Gmail, Archivos…); en la PC se descarga.
  El PDF se arma sin librerías: `utils/pdf-mini.ts` (generador) y `utils/reporte-productos.ts` (diseño).
- **Foto de cada producto:** en Registrar/Editar, botones **Galería** y **Cámara**. La foto se achica
  (máx. 800 px, JPEG) antes de guardarse con Preferences: `utils/imagen.ts`.
- **Pantalla de inicio** a pantalla completa con el logo en vectores (nítido).

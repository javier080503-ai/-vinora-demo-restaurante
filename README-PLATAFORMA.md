# Maíz de Luna · demostración estática

La carpeta `demo-publica` contiene el sitio estático. La portada comercial es `index.html`; la experiencia aprobada de mesa está en `mesa.html` y la nueva gestión local en `gestion.html`. La página de gestión anterior se conserva en `admin.html`. Las rutas de mesa antiguas como `#menu` se redirigen a `mesa.html#menu`; el inicio sin hash ahora abre el sitio comercial. La dirección propuesta para placas NFC/QR es `https://javier080503-ai.github.io/-vinora-demo-restaurante/mesa.html`. El cambio no se ha publicado automáticamente.

## Ejecutar en el equipo

Desde la carpeta raíz del proyecto, ejecuta `node server.cjs` si está disponible; consulta la dirección que indique. Otra opción, desde `demo-publica`, es `py -m http.server 8000` y abrir `http://localhost:8000/`. Se necesita un servidor HTTP local para que el navegador permita cargar los JSON; GitHub Pages sirve estos mismos archivos sin Node ni PHP. Para revisar el módulo en mesa, abre `http://localhost:8000/mesa.html`.

## Datos y límites

El catálogo parte de los JSON existentes y sus cambios se almacenan en `localStorage`; pedidos, reservas, avisos y configuración se guardan en otra estructura local versionada. Las imágenes seleccionadas se reducen y guardan en IndexedDB. Todo es local al navegador y al origen de la página: localhost y GitHub Pages no comparten datos, tampoco dos dispositivos ni navegadores diferentes. Borrar datos del navegador puede eliminar esta información. Los pedidos y reservas son ficticios, no se envían ni notifican fuera del navegador; no introduzcas datos personales o de salud reales. La gestión está abierta y no proporciona autenticación ni seguridad de producción. Las imágenes originales incluyen servicios externos y requieren conexión; hay una imagen de sustitución local para los productos de la experiencia en mesa.

## Estado de implementación

La ampliación aún necesita pruebas integrales antes de publicar. El panel nuevo cubre las operaciones principales, pero quedan pendientes filtros y edición completa de reservas, fotografías adicionales por producto, restauración automática de respaldos, traducciones completas de la nueva interfaz y pruebas de todos los flujos en dispositivos físicos. La gestión previa en `admin.html` conserva la edición local del Wi-Fi. No se debe tratar esta versión como un sistema listo para operación real.

## Preparar GitHub Pages

Cuando las pruebas pendientes estén completas, revisa el contenido de `demo-publica` y su repositorio Git independiente, comprueba `git status` y los cambios, y publica esa carpeta como raíz de un repositorio estático. En GitHub, selecciona **Settings → Pages → Deploy from a branch**, la rama publicada y la carpeta `/ (root)`; guarda y espera la URL que muestra Pages. No se ha ejecutado `git push` ni se ha desplegado nada durante esta preparación. Comprueba la portada, `mesa.html`, las rutas hash y las imágenes desde un teléfono antes de actualizar placas NFC/QR.

## Conservación y copia de datos

Esta iteración añade únicamente campos opcionales a `business.content` dentro de `vinora-platform-v1`. La lectura combina la configuración existente con valores predeterminados, sin cambiar identificadores ni escribir migraciones automáticas. El catálogo mantiene `vinora-maiz-demo-v1`; las fotografías siguen en `vinora-demo-media` de IndexedDB. Se conservan las traducciones guardadas al editar los campos en español. Los productos y categorías incluidos en los datos originales se archivan para que no reaparezcan al cargar los datos semilla; las referencias históricas de pedidos y reservas no se eliminan.

Antes de una edición importante, abre **Gestión → Negocio → Descargar copia local** en el navegador que contiene los datos. Se descarga un JSON con las estructuras y las fotografías de ese navegador. Consérvalo fuera de un repositorio público: puede incluir los datos introducidos en la demostración. La restauración automática de ese archivo todavía no está implementada; la copia es una medida de recuperación y no sincroniza dispositivos. No se deben introducir datos personales reales.

El panel no conecta Google Analytics: sus indicadores y gráficas utilizan únicamente solicitudes locales y la sección de Analytics indica que está pendiente de una integración privada.

## Promociones y campos de Negocio

En Gestión → Promociones, desactivar conserva la promoción y permite volver a activarla. Eliminar solicita confirmación y comprueba referencias en pedidos, reservaciones, carrito, productos y otras promociones; si encuentra una, pide archivarla para preservar el historial. Las promociones iniciales que se eliminan en este navegador se identifican mediante `deletedPromotions` en `vinora-maiz-demo-v1`, para que no reaparezcan al recargar los datos de ejemplo. El JSON estático original no se modifica. Al restaurar explícitamente los datos originales también se restablecen las promociones de ejemplo.

La información de servicios, estacionamiento, accesibilidad y recomendaciones se conserva en la configuración local, pero ya no se muestra en la portada al eliminar la sección «Planea tu visita». La fotografía principal de portada todavía es una imagen de muestra y no se edita desde Negocio. Los cambios no alteran datos guardados automáticamente. La experiencia en mesa conserva su sección de promociones.

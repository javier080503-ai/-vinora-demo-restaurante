# Maíz de Luna · demostración estática

La carpeta `demo-publica` contiene el sitio estático. La portada comercial es `index.html`; la experiencia aprobada de mesa está en `mesa.html` y la nueva gestión local en `gestion.html`. La página de gestión anterior se conserva en `admin.html`. Las rutas de mesa antiguas como `#menu` se redirigen a `mesa.html#menu`; el inicio sin hash ahora abre el sitio comercial. La dirección propuesta para placas NFC/QR es `https://javier080503-ai.github.io/-vinora-demo-restaurante/mesa.html`. El cambio no se ha publicado automáticamente.

## Ejecutar en el equipo

Desde la carpeta raíz del proyecto, ejecuta `node server.cjs` si está disponible; consulta la dirección que indique. Otra opción, desde `demo-publica`, es `py -m http.server 8000` y abrir `http://localhost:8000/`. Se necesita un servidor HTTP local para que el navegador permita cargar los JSON; GitHub Pages sirve estos mismos archivos sin Node ni PHP. Para revisar el módulo en mesa, abre `http://localhost:8000/mesa.html`.

## Datos y límites

El catálogo parte de los JSON existentes y sus cambios se almacenan en `localStorage`; pedidos, reservas, avisos y configuración se guardan en otra estructura local versionada. Las imágenes seleccionadas se reducen y guardan en IndexedDB. Todo es local al navegador y al origen de la página: localhost y GitHub Pages no comparten datos, tampoco dos dispositivos ni navegadores diferentes. Borrar datos del navegador puede eliminar esta información. Los pedidos y reservas son ficticios, no se envían ni notifican fuera del navegador; no introduzcas datos personales o de salud reales. La gestión está abierta y no proporciona autenticación ni seguridad de producción. Las imágenes originales incluyen servicios externos y requieren conexión; hay una imagen de sustitución local para los productos de la experiencia en mesa.

## Estado de implementación

La ampliación aún necesita pruebas integrales antes de publicar. El panel nuevo cubre las operaciones principales, pero quedan pendientes filtros y edición completa de reservas, fotografía adicional y vista previa inmediata, exportación/restablecimiento de la nueva estructura, información completa del negocio, traducciones completas de la nueva interfaz, y pruebas de imágenes y de todos los flujos en dispositivos. La gestión previa en `admin.html` conserva la edición local del Wi-Fi. No se debe tratar esta versión como un sistema listo para operación real.

## Preparar GitHub Pages

Cuando las pruebas pendientes estén completas, revisa el contenido de `demo-publica` y su repositorio Git independiente, comprueba `git status` y los cambios, y publica esa carpeta como raíz de un repositorio estático. En GitHub, selecciona **Settings → Pages → Deploy from a branch**, la rama publicada y la carpeta `/ (root)`; guarda y espera la URL que muestra Pages. No se ha ejecutado `git push` ni se ha desplegado nada durante esta preparación. Comprueba la portada, `mesa.html`, las rutas hash y las imágenes desde un teléfono antes de actualizar placas NFC/QR.

# Catálogo Ferro MJ

Sitio estático sin dependencias. Abre `index.html` en un navegador o publica la carpeta completa en un servicio de páginas estáticas.

## Actualizar productos y precios

Edita `catalogo.js`. Cada producto tiene una referencia (`ref`), descripción (`name`), precio en pesos (`price`) y sección (`category`). Los valores posibles para `category` son:

- `herramienta-electrica`
- `herramienta-manual`
- `varios`

El catálogo inicial se generó a partir de los 3.100 productos de `prueba.xlsx`. Las secciones se asignaron automáticamente por las palabras de las descripciones; puedes cambiar la categoría de cualquier producto en `catalogo.js`.

## Agregar fotos

Crea una carpeta llamada `images` junto a `index.html` y guarda cada foto como `REFERENCIA.jpg`. Por ejemplo, la foto del producto con referencia `4061420` se llamaría `images/4061420.jpg`. Las referencias con caracteres especiales se convierten a guiones en el nombre del archivo; por ejemplo, `QFB135-1/2` se convierte en `QFB135-1-2.jpg`. Si no hay foto, se muestra un marcador con las iniciales del producto.
"# ferro-mj" 

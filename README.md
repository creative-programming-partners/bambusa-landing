# Bambusa · Menaje de bambú para hoteles y restaurantes (landing)

Propuesta de landing page de CPPC Studio. Sitio estático: HTML, CSS y JavaScript, sin build.

## Qué tiene
- Hero con video de fondo (`assets/hero.mp4`).
- Secciones con scroll animado, catálogo interactivo y ficha de producto con video 360° (`assets/plato-360.mp4`), cambio de acabado/grabado/cantidad y precio al instante.
- Cotización en un clic.

## Ver en local
```bash
npx serve .        # o: python -m http.server 8000
```

## Estructura
```
index.html · styles.css · script.js · assets/ (fotos y videos)
```

## Notas
- Imágenes y videos generados con Google Flow. Precios y datos de muestra.
- `window.__rec` es un gancho que se usó para grabar la página cuadro a cuadro en un video; en uso normal no hace nada.

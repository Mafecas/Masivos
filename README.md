# Del terreno al valor · Atlas de campo

Atlas interactivo de zonas homogéneas físicas y geoeconómicas en Santa Isabel (Bogotá), La Yeguera (Subachoque), La Vega y la finca La Primavera (vereda San Juan).

Universidad Distrital Francisco José de Caldas · Grupo 025-64 · Docente Yonny Silva
María Fernanda Castro Casallas · Andrés Ricardo Romero Rodríguez · Camilo Arévalo Sánchez

## Abrir

Abre `Atlas_de_campo.html` en el navegador. La vista 3D necesita conexión a internet (imagen satelital Esri, relieve AWS Terrain Tiles y edificaciones OpenFreeMap).

## Estructura

- `Atlas_de_campo.html` — presentación final.
- `original.html` — versión base.
- `src/v3.css`, `src/v3.js` — capa de diseño, contenido y visor 3D.
- `src/data3.json` — geometrías y fotos derivadas de las geodatabases.
- `src/build.py` — genera la presentación: `python src/build.py src/data3.json`.

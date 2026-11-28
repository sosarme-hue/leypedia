# Leypedia: código fuente

La web publicada son los archivos de la raíz. Se generan con:

    python3 _fuente/build.py <carpeta_salida>

- `content.py` y `pages2.py`: textos de cada página en castellano y catalán.
- `app.js`: generador de contratos (solo en el navegador) y lectura del BOE.
- `boe.php`: lee la API de datos abiertos del BOE y guarda una copia diaria en `api/cache`.
- `htaccess`: cabeceras de seguridad y redirección a https.
- `prerender.js`: después del build escribe dentro de la página el texto de los 5 contratos con plantilla propia (necesita node y playwright). Los demás contratos ya salen escritos desde `contratos3.py`. Así Google lee el modelo sin ejecutar JavaScript.
- Las fichas de personajes llevan `noindex` y no van en el sitemap: su biografía completa está en la página de su época. Si una ficha se amplía (más de 400 palabras), quita `noindex=True` en `enciclo.py`.

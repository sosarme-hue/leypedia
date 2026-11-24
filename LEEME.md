# Classicapedia · ocultar a Google las fichas cortas (rama de subida, no fusionar)

Motivo: AdSense rechazó classicapedia.com por «contenido de poco valor» (18-11-2026).
Se despliega en la carpeta `_noindex/` de classicapedia.com (hosting_git_deploy-website-repository).

- `aplicar.php?k=…&modo=prueba`: solo cuenta las fichas de `b/` y `en/b/` con menos de 200 palabras de biografía.
- `aplicar.php?k=…`: les añade `<meta name="robots" content="noindex, follow">` y las quita de los `sitemap*.xml`
  (copia de los sitemaps en `copias/`, lista en `ocultas.txt`). Las fichas siguen en la web.
- `deshacer.php?k=…`: quita la etiqueta y restaura los sitemaps.
- Ojo: si otra herramienta vuelve a generar los sitemaps de Classicapedia, tiene que excluir las URLs de `ocultas.txt`.

(La versión anterior de esta rama, ya aplicada en `_adsense/`, puso el código de AdSense y los textos legales.)

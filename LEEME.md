# Classicapedia · hreflang absolutas y buscador sin indexar (rama de subida, no fusionar)

Se despliega en la carpeta `_hreflang/` de classicapedia.com (hosting_git_deploy-website-repository).

- `aplicar.php?k=…&modo=prueba`: solo cuenta y enseña ejemplos.
- `aplicar.php?k=…`: cambia en cada página la etiqueta `hreflang` relativa por tres absolutas (es, en, x-default)
  y añade `noindex, follow` a `explorar.html` y `en/explorar.html`. Guarda las líneas originales en `cambios.txt`.
- `deshacer.php?k=…`: restaura lo de `cambios.txt`.
- La clave no está en el repo (solo su hash).
- Ojo: si otra herramienta regenera las páginas, tiene que escribir las hreflang absolutas.

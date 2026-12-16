# Classicapedia · concentrar a Google en las páginas buenas (rama de subida, no fusionar)

Se despliega en la carpeta `_seo/` de classicapedia.com (hosting_git_deploy-website-repository).

- `aplicar.php?k=…&modo=prueba`: solo cuenta y enseña ejemplos.
- `aplicar.php?k=…&desde=0` (y los lotes siguientes que enlaza la página): en las 11.451 páginas indexables
  quita los enlaces a páginas con `noindex` (en listas de relacionados quita el elemento; en el resto deja el texto)
  y añade autoría visible + JSON-LD (Article, autor Alejandro Rosàs Navarro) en fichas `b/` y posts `p/`, es y en.
  Guarda una copia comprimida de cada página cambiada en `copia/`.
- Se puede repetir cuando se publiquen páginas nuevas: solo cambia lo pendiente.
- `deshacer.php?k=…`: restaura las copias.
- La clave no está en el repo (solo su hash).

# Mythicapedia · arreglos SEO (rama de subida, no fusionar)

Se despliega con hosting_git_deploy-website-repository en `public_html/_arreglo-seo/` de mythicapedia.com.
La carpeta no es accesible desde la web (`.htaccess`). `aplicar.php` lo ejecuta una tarea programada temporal
y aplica cada `lote*.json` una sola vez. Comprueba el md5 de cada archivo antes de tocarlo y guarda una copia
de todo lo que cambia en `/home/u235595016/copias-mythica/<lote>.zip`.

- lote1: redirección 301 de www a la versión sin www (al principio del `.htaccess`), `noindex, follow` en las
  fichas de menos de 250 palabras (1.600 en castellano y 1.921 en inglés), sin hreflang hacia ellas, y sitemap
  sin esas fichas ni fechas (`sitemap-auto-1.xml` y la copia antigua `sitemap-1.xml`).
- lote2: 20 fichas ampliadas en castellano e inglés (Zeus, Odín, Thor, Loki, Ra, Anubis, Isis, Osiris, Horus, Quetzalcóatl,
  Amaterasu, Shiva, Ganesha, Medusa, Minotauro, Cerbero, Polifemo, Gilgamesh, Cú Chulainn, Fenrir), 6 fichas inglesas que
  estaban vacías traducidas, 84 fichas con la entrada mal partida reordenadas, y sitemap recalculado. Va después de lote1.
- Para deshacer un lote: descomprimir su zip sobre `public_html/`.

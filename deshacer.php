<?php
// Deshace aplicar.php: quita la etiqueta noindex de las fichas y restaura los sitemaps desde copias/.
header('Content-Type: text/html; charset=utf-8');
if (($_GET['k'] ?? '') !== '8e66c4ae32ad962e8690a970') { http_response_code(403); exit('No autorizado'); }
set_time_limit(900); $raiz = dirname(__DIR__); $n = 0;
foreach (['b', 'en/b'] as $dir) foreach (glob("$raiz/$dir/*.html") as $f) {
  $h = file_get_contents($f); if (strpos($h, '<meta name="robots" content="noindex, follow">') === false) continue;
  file_put_contents($f, str_replace("\n" . '<meta name="robots" content="noindex, follow">', '', $h)); $n++;
}
foreach (glob(__DIR__ . '/copias/sitemap*.xml') as $c) copy($c, "$raiz/" . basename($c));
@unlink(__DIR__ . '/hecho.txt');
echo "<p style='font:20px sans-serif;text-align:center;margin-top:20vh'>Deshecho: $n fichas vuelven a estar visibles para Google.</p>";

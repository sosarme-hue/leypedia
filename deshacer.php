<?php
// Deshace aplicar.php: vuelve a poner las etiquetas hreflang originales y quita el noindex del buscador.
header('Content-Type: text/html; charset=utf-8');
if (hash('sha256', $_GET['k'] ?? '') !== '82411de0b9753c1227f78e3b1bbd548dd4c73a2132cbb036371d2fb1af7f4833') { http_response_code(403); exit('No autorizado'); }
set_time_limit(1800);
$raiz = dirname(__DIR__);
if (!is_file(__DIR__ . '/cambios.txt')) exit('No hay nada que deshacer.');
$n = 0; $err = 0;
foreach (file(__DIR__ . '/cambios.txt', FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $l) {
  [$ruta, $orig] = explode("\t", $l, 2); $p = "$raiz/$ruta"; $h = @file_get_contents($p);
  if ($h === false) { $err++; continue; }
  if ($orig === 'NOINDEX') $h2 = str_replace('<meta name="robots" content="noindex, follow">' . "\n", '', $h);
  else {
    $h2 = preg_replace('/<link rel="alternate" hreflang="es" href="https:[^"]+">\n<link rel="alternate" hreflang="en" href="https:[^"]+">\n<link rel="alternate" hreflang="x-default" href="https:[^"]+">\n/', $orig . "\n", $h, 1, $c);
    if (!$c) $h2 = preg_replace('/(<link rel="canonical")/', $orig . "\n" . '$1', $h, 1);
  }
  if (file_put_contents($p, $h2) === false) $err++; else $n++;
}
rename(__DIR__ . '/hecho.txt', __DIR__ . '/hecho-deshecho.txt');
echo "<p style='font:20px sans-serif;text-align:center;margin-top:20vh'>Deshecho: $n páginas restauradas, $err errores.</p>";

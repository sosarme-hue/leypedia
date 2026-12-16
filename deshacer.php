<?php
// Restaura las páginas originales desde copia/*.gz (las que cambió aplicar.php).
header('Content-Type: text/html; charset=utf-8');
if (hash('sha256', $_GET['k'] ?? '') !== '53230d2c809902a99e9f8f62a17d73f0752288d237ebdd37a312916433b162fd') { http_response_code(403); exit('No autorizado'); }
set_time_limit(1800);
$raiz = getenv('RAIZ') ?: dirname(__DIR__); $base = __DIR__ . '/copia/'; $n = 0; $err = 0;
if (!is_dir($base)) exit('No hay copias.');
$it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($base, FilesystemIterator::SKIP_DOTS));
foreach ($it as $f) {
  if (substr($f->getFilename(), -3) !== '.gz') continue;
  $ruta = substr(str_replace('\\', '/', $f->getPathname()), strlen($base), -3);
  $h = gzdecode(file_get_contents($f->getPathname()));
  if ($h === false || file_put_contents("$raiz/$ruta", $h) === false) $err++; else $n++;
}
@unlink(__DIR__ . '/inventario.json');
echo "<p style='font:20px sans-serif;text-align:center;margin-top:20vh'>Restauradas $n páginas. Errores: $err</p>";

<?php
// Classicapedia · arreglar las etiquetas hreflang y ocultar el buscador a Google.
// 1) Cambia la etiqueta <link rel="alternate" hreflang> relativa de cada página por tres absolutas
//    (es, en y x-default), como pide Google. Si la otra versión no existe, quita la etiqueta.
// 2) Añade noindex, follow a explorar.html y en/explorar.html (el buscador interno).
// Modo prueba (&modo=prueba): solo cuenta y enseña ejemplos, no cambia nada.
// Deshacer: deshacer.php (restaura las líneas originales guardadas en cambios.txt).
header('Content-Type: text/html; charset=utf-8');
if (hash('sha256', $_GET['k'] ?? '') !== '82411de0b9753c1227f78e3b1bbd548dd4c73a2132cbb036371d2fb1af7f4833') { http_response_code(403); exit('No autorizado'); }
set_time_limit(1800); ini_set('memory_limit', '512M');
const BASE = 'https://classicapedia.com/';
const META = '<meta name="robots" content="noindex, follow">';
$raiz = dirname(__DIR__); $prueba = ($_GET['modo'] ?? '') === 'prueba';
if (!$prueba && file_exists(__DIR__ . '/hecho.txt')) exit('<p style="font:20px sans-serif;text-align:center;margin-top:20vh">Ya se aplicó antes. No se ha tocado nada.</p>');

function limpia($rel) { // normaliza a ruta relativa a la raíz y quita index.html
  $partes = [];
  foreach (explode('/', $rel) as $p) {
    if ($p === '' || $p === '.') continue;
    if ($p === '..') { array_pop($partes); continue; }
    $partes[] = $p;
  }
  $r = implode('/', $partes);
  if ($r === 'index.html') return '';
  if (substr($r, -11) === '/index.html') return substr($r, 0, -10);
  return $r;
}

$total = 0; $cambiadas = 0; $quitadas = 0; $err = 0; $ejemplos = []; $log = [];
$it = new RecursiveIteratorIterator(new RecursiveCallbackFilterIterator(
  new RecursiveDirectoryIterator($raiz, FilesystemIterator::SKIP_DOTS),
  function ($f) { $n = $f->getFilename(); return !($f->isDir() && ($n[0] === '_' || $n[0] === '.' || in_array($n, ['assets', 'lib', 'pf', 'r', 'r2']))); }
));
foreach ($it as $f) {
  if ($f->getExtension() !== 'html') continue;
  $ruta = str_replace('\\', '/', substr($f->getPathname(), strlen($raiz) + 1));
  $h = file_get_contents($f->getPathname()); if ($h === false) { $err++; continue; }
  if (!preg_match('/^<link rel="alternate" hreflang="(es|en)" href="(?!https?:)([^"]+)">\n/m', $h, $m)) continue;
  $total++;
  $yo = limpia($ruta);
  $otro = limpia(dirname($ruta) . '/' . $m[2]);
  $existeOtro = is_file($raiz . '/' . ($otro === '' || substr($otro, -1) === '/' ? $otro . 'index.html' : $otro));
  if ($existeOtro) {
    $es = $m[1] === 'es' ? $otro : $yo; $en = $m[1] === 'en' ? $otro : $yo;
    $nuevo = '<link rel="alternate" hreflang="es" href="' . BASE . $es . "\">\n"
           . '<link rel="alternate" hreflang="en" href="' . BASE . $en . "\">\n"
           . '<link rel="alternate" hreflang="x-default" href="' . BASE . $es . "\">\n";
    $cambiadas++;
  } else { $nuevo = ''; $quitadas++; }
  if (count($ejemplos) < 6 && ($quitadas === 1 && !$existeOtro || mt_rand(0, 4000) === 0))
    $ejemplos[] = "<b>$ruta</b><br>antes: " . htmlspecialchars(trim($m[0])) . '<br>después: ' . ($nuevo === '' ? '(se quita: la otra versión no existe)' : nl2br(htmlspecialchars(trim($nuevo))));
  if ($prueba) continue;
  $log[] = $ruta . "\t" . rtrim($m[0], "\n");
  if (file_put_contents($f->getPathname(), str_replace($m[0], $nuevo, $h)) === false) $err++;
}
$buscador = [];
foreach (['explorar.html', 'en/explorar.html'] as $b) {
  $p = "$raiz/$b"; $h = @file_get_contents($p);
  if ($h === false || strpos($h, 'name="robots"') !== false) continue;
  $buscador[] = $b;
  if ($prueba) continue;
  $h2 = preg_replace('/(<meta name="viewport"[^>]*>)/', '$1' . "\n" . META, $h, 1, $c);
  if (!$c || file_put_contents($p, $h2) === false) $err++; else $log[] = "$b\tNOINDEX";
}
if (!$prueba) {
  file_put_contents(__DIR__ . '/cambios.txt', implode("\n", $log) . "\n");
  file_put_contents(__DIR__ . '/hecho.txt', date('c') . "\npaginas=$total hreflang_arreglado=$cambiadas hreflang_quitado=$quitadas buscador_noindex=" . count($buscador) . " errores=$err\n");
}
echo '<div style="font:17px/1.5 sans-serif;max-width:900px;margin:6vh auto">';
echo $prueba ? '<h2>Prueba (no se ha cambiado nada)</h2>' : ($err ? '<h2>Hecho con ' . $err . ' errores. Avisa a Claude.</h2>' : '<h2>✅ ¡Listo!</h2>');
echo "<p>Páginas con hreflang relativo: $total<br>Arregladas (es + en + x-default absolutas): $cambiadas<br>Quitadas porque la otra versión no existe: $quitadas<br>Buscador con noindex: " . (implode(', ', $buscador) ?: 'ninguno') . "</p>";
echo '<p style="font-size:14px">' . implode('<br><br>', $ejemplos) . '</p></div>';

<?php
// Classicapedia · ocultar a Google las fichas cortas (menos de MIN palabras de biografía).
// Añade <meta name="robots" content="noindex, follow"> a esas fichas de b/ y en/b/ y las quita de los sitemaps.
// Las fichas siguen en la web. Modo prueba (&modo=prueba): solo cuenta, no cambia nada.
// Deshacer: deshacer.php (quita la etiqueta y restaura los sitemaps desde copias/).
header('Content-Type: text/html; charset=utf-8');
if (($_GET['k'] ?? '') !== '8e66c4ae32ad962e8690a970') { http_response_code(403); exit('No autorizado'); }
set_time_limit(900); ini_set('memory_limit', '512M');
const MIN = 200;
const META = '<meta name="robots" content="noindex, follow">';
$raiz = dirname(__DIR__); $prueba = ($_GET['modo'] ?? '') === 'prueba';
if (!$prueba && file_exists(__DIR__ . '/hecho.txt')) exit('<p style="font:20px sans-serif;text-align:center;margin-top:20vh">Ya se aplicó antes. No se ha tocado nada.</p>');
function palabras($html) {
  if (!preg_match('/<div class="texto"[^>]*>/', $html, $m, PREG_OFFSET_CAPTURE)) return -1;
  $ini = $m[0][1]; $prof = 0; $pos = $ini;
  while (preg_match('/<(\/?)div\b[^>]*>/i', $html, $t, PREG_OFFSET_CAPTURE, $pos)) {
    $prof += $t[1][0] === '/' ? -1 : 1; $pos = $t[0][1] + strlen($t[0][0]);
    if ($prof === 0) break;
  }
  $txt = html_entity_decode(strip_tags(substr($html, $ini, $pos - $ini)), ENT_QUOTES, 'UTF-8');
  return count(preg_split('/\s+/u', trim($txt), -1, PREG_SPLIT_NO_EMPTY));
}
$ocultas = []; $total = 0; $sintexto = 0; $err = 0; $ejemplos = [];
foreach (['b' => 'https://classicapedia.com/b/', 'en/b' => 'https://classicapedia.com/en/b/'] as $dir => $url) {
  foreach (glob("$raiz/$dir/*.html") as $f) {
    $total++; $h = file_get_contents($f); $n = palabras($h);
    if ($n < 0) { $sintexto++; continue; }
    if ($n >= MIN || strpos($h, 'name="robots"') !== false) continue;
    $ocultas[] = $url . basename($f);
    if (count($ejemplos) < 15 && mt_rand(0, 200) === 0) $ejemplos[] = "$dir/" . basename($f) . " ($n palabras)";
    if ($prueba) continue;
    $nuevo = preg_replace('/(<meta name="viewport"[^>]*>)/', '$1' . "\n" . META, $h, 1, $c);
    if (!$c || file_put_contents($f, $nuevo) === false) $err++;
  }
}
$quitadas = 0;
if (!$prueba) {
  $set = array_flip($ocultas); @mkdir(__DIR__ . '/copias', 0755, true);
  foreach (glob("$raiz/sitemap*.xml") as $s) {
    $x = file_get_contents($s); if (strpos($x, '<urlset') === false) continue;
    copy($s, __DIR__ . '/copias/' . basename($s));
    $x2 = preg_replace_callback('/<url>\s*<loc>([^<]+)<\/loc>.*?<\/url>\s*/s', function ($m) use ($set, &$quitadas) {
      if (isset($set[trim($m[1])])) { $quitadas++; return ''; } return $m[0]; }, $x);
    file_put_contents($s, $x2);
  }
  file_put_contents(__DIR__ . '/ocultas.txt', implode("\n", $ocultas) . "\n");
  file_put_contents(__DIR__ . '/hecho.txt', date('c') . "\nfichas=$total ocultas=" . count($ocultas) . " sin_texto=$sintexto errores=$err quitadas_sitemap=$quitadas\n");
}
echo '<div style="font:18px/1.5 sans-serif;max-width:700px;margin:10vh auto">';
echo $prueba ? '<h2>Prueba (no se ha cambiado nada)</h2>' : ($err ? '<h2>Hecho con ' . $err . ' errores. Avisa a Claude.</h2>' : '<h2>✅ ¡Listo!</h2>');
echo "<p>Fichas revisadas: $total<br>Fichas cortas ocultadas a Google: " . count($ocultas) . "<br>Quitadas de los sitemaps: $quitadas</p>";
echo '<p>Ejemplos: ' . htmlspecialchars(implode(', ', $ejemplos)) . '</p></div>';

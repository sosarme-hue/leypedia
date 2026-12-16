<?php
// Classicapedia · concentrar a Google en las páginas buenas.
// 1) En las páginas indexables, quita los enlaces que llevan a páginas con noindex (fichas cortas y posts ocultos).
//    En las listas de fichas y artículos relacionados quita el elemento entero; en el resto deja el nombre como texto.
// 2) En las fichas (b/) y posts (p/) indexables, en español e inglés, añade una línea de autoría visible
//    bajo el título y datos estructurados (JSON-LD) con autor y editor.
// No toca las páginas con noindex, ni explorar.html (el buscador), ni las carpetas que empiezan por _.
// Modo prueba (&modo=prueba): solo cuenta y enseña ejemplos.
// Por lotes: &desde=0, &desde=2500, ... (la propia página enlaza al lote siguiente).
// Se puede repetir (p. ej. tras publicar posts nuevos): solo cambia lo que aún no esté hecho.
// Deshacer: deshacer.php (restaura las copias comprimidas de copia/).
header('Content-Type: text/html; charset=utf-8');
if (hash('sha256', $_GET['k'] ?? '') !== '53230d2c809902a99e9f8f62a17d73f0752288d237ebdd37a312916433b162fd') { http_response_code(403); exit('No autorizado'); }
set_time_limit(1800); ini_set('memory_limit', '768M');
const BASE = 'https://classicapedia.com/';
const LOTE = 2500;
$raiz = getenv('RAIZ') ?: dirname(__DIR__);
$prueba = ($_GET['modo'] ?? '') === 'prueba';
$desde = max(0, (int)($_GET['desde'] ?? 0));
$hoy = date('Y-m-d');

function limpia($rel) {
  $partes = [];
  foreach (explode('/', $rel) as $p) {
    if ($p === '' || $p === '.') continue;
    if ($p === '..') { array_pop($partes); continue; }
    $partes[] = $p;
  }
  return implode('/', $partes);
}
function destino($href, $dir) {
  $href = preg_replace('/[#?].*$/s', '', html_entity_decode($href));
  if ($href === '' ) return null;
  if (stripos($href, BASE) === 0) return limpia(substr($href, strlen(BASE)));
  if (preg_match('#^(https?:|mailto:|tel:|javascript:|//)#i', $href)) return null;
  if ($href[0] === '/') return limpia($href);
  return limpia(($dir === '.' || $dir === '' ? '' : $dir . '/') . $href);
}

// 1. Inventario: qué páginas tienen noindex (se guarda para los lotes siguientes)
$inv = __DIR__ . '/inventario.json';
if ($desde === 0 || !is_file($inv)) {
  $noidx = []; $buenas = [];
  $it = new RecursiveIteratorIterator(new RecursiveCallbackFilterIterator(
    new RecursiveDirectoryIterator($raiz, FilesystemIterator::SKIP_DOTS),
    function ($f) { $n = $f->getFilename(); return !($f->isDir() && ($n[0] === '_' || $n[0] === '.' || in_array($n, ['assets', 'lib', 'pf', 'r', 'r2']))); }
  ));
  foreach ($it as $f) {
    if ($f->getExtension() !== 'html') continue;
    $ruta = str_replace('\\', '/', substr($f->getPathname(), strlen($raiz) + 1));
    $fh = fopen($f->getPathname(), 'r'); $cab = fread($fh, 1024); fclose($fh);
    if (preg_match('/<meta name="robots" content="noindex/i', $cab)) {
      if (!preg_match('#(^|/)explorar\.html$#', $ruta)) $noidx[$ruta] = 1;
    } else $buenas[] = $ruta;
  }
  sort($buenas);
  file_put_contents($inv, json_encode(['noidx' => $noidx, 'buenas' => $buenas]));
} else { $d = json_decode(file_get_contents($inv), true); $noidx = $d['noidx']; $buenas = $d['buenas']; }

$total = count($buenas);
$lista = $prueba ? $buenas : array_slice($buenas, $desde, LOTE);
$cambiadas = 0; $enlQuitados = 0; $liQuitados = 0; $autoria = 0; $err = 0; $ejemplos = [];

foreach ($lista as $ruta) {
  $p = "$raiz/$ruta"; $h = @file_get_contents($p); if ($h === false) { $err++; continue; }
  $dir = dirname($ruta); $orig = $h; $nq = 0; $nl = 0;
  // a) Listas de fichas y artículos (<ul class="rel">): quitar el <li> entero si apunta a una página oculta;
  //    si la lista se queda vacía, quitar la sección.
  $h = preg_replace_callback('#<ul class="rel">.*?</ul>#s', function ($m) use ($dir, $noidx, &$nl) {
    return preg_replace_callback('#<li><a href="([^"]*)">[^<]*</a>(?:\s*<span class="mat">[^<]*</span>)?</li>#', function ($x) use ($dir, $noidx, &$nl) {
      $t = destino($x[1], $dir); if ($t !== null && isset($noidx[$t])) { $nl++; return ''; } return $x[0];
    }, $m[0]);
  }, $h);
  $h = preg_replace('#<section id="[^"]*"(?: data-ind="[^"]*")?><h2>[^<]*</h2><ul class="rel"></ul>(?:<p><a href="[^"]*">[^<]*</a></p>)?</section>#', '', $h);
  // b) Resto de enlaces a páginas ocultas: dejar solo el texto
  $h = preg_replace_callback('#<a\b([^>]*?)\bhref="([^"]*)"([^>]*)>(.*?)</a>#s', function ($m) use ($dir, $noidx, &$nq) {
    $t = destino($m[2], $dir); if ($t === null || !isset($noidx[$t])) return $m[0];
    $nq++; return $m[4];
  }, $h);
  // c) Autoría visible + JSON-LD en fichas y posts
  $na = 0;
  if (preg_match('#^(en/)?(b|p)/[^/]+\.html$#', $ruta, $mm) && strpos($h, 'class="autoria"') === false) {
    $en = $mm[1] === 'en/'; $sobre = '../sobre.html';
    $estilo = $mm[2] === 'b' ? 'font-size:.82rem;line-height:1.4;color:#666;margin:8px 16px 0' : 'font-size:.85rem;color:#666;margin:6px 0';
    $linea = $en
      ? '<p class="autoria" style="' . $estilo . '">Written and edited by <a href="' . $sobre . '">Alejandro Rosàs</a>, founder of Classical Archive · Updated December 2026</p>'
      : '<p class="autoria" style="' . $estilo . '">Redacción y edición: <a href="' . $sobre . '">Alejandro Rosàs</a>, fundador de Classical Archive · Actualizado en diciembre de 2026</p>';
    $h2 = preg_replace('#</h1>#', '</h1>' . $linea, $h, 1, $c1);
    $titulo = preg_match('#<h1[^>]*>(.*?)</h1>#s', $h, $tt) ? trim(html_entity_decode(strip_tags($tt[1]))) : '';
    $ld = ['@context' => 'https://schema.org', '@type' => 'Article', 'headline' => $titulo,
      'inLanguage' => $en ? 'en' : 'es', 'mainEntityOfPage' => BASE . $ruta, 'dateModified' => $GLOBALS['hoy'],
      'author' => ['@type' => 'Person', 'name' => 'Alejandro Rosàs Navarro', 'url' => BASE . ($en ? 'en/' : '') . 'sobre.html'],
      'publisher' => ['@type' => 'Organization', 'name' => 'Classicapedia', 'url' => BASE]];
    $h2 = preg_replace('#</head>#', '<script type="application/ld+json" id="ld-autoria">' . json_encode($ld, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "</script>\n</head>", $h2, 1, $c2);
    if ($c1 && $c2) { $h = $h2; $na = 1; }
  }
  if ($h === $orig) continue;
  $cambiadas++; $enlQuitados += $nq; $liQuitados += $nl; $autoria += $na;
  if (count($ejemplos) < 8 && ($nq + $nl > 5 || mt_rand(0, 800) === 0)) $ejemplos[] = "$ruta: $nq enlaces convertidos en texto, $nl relacionadas quitadas" . ($na ? ', autoría añadida' : '');
  if ($prueba) continue;
  $copia = __DIR__ . '/copia/' . $ruta . '.gz';
  if (!is_file($copia)) { @mkdir(dirname($copia), 0755, true); if (file_put_contents($copia, gzencode($orig, 6)) === false) { $err++; continue; } }
  if (file_put_contents($p, $h) === false) $err++;
}
$fin = $prueba || $desde + LOTE >= $total;
if (!$prueba) file_put_contents(__DIR__ . '/hecho.txt', date('c') . " desde=$desde paginas=" . count($lista) . " cambiadas=$cambiadas enlaces=$enlQuitados relacionadas=$liQuitados autoria=$autoria errores=$err\n", FILE_APPEND);
echo '<div style="font:17px/1.5 sans-serif;max-width:900px;margin:6vh auto">';
echo $prueba ? '<h2>Prueba (no se ha cambiado nada)</h2>' : ($err ? "<h2>Lote hecho con $err errores. Avisa a Claude.</h2>" : ($fin ? '<h2>✅ ¡Listo! Último lote hecho.</h2>' : '<h2>Lote hecho</h2>'));
echo '<p>Páginas con noindex (no se tocan): ' . count($noidx) . "<br>Páginas indexables: $total<br>Revisadas en esta pasada: " . count($lista) . " (desde $desde)<br>Cambiadas: $cambiadas<br>Enlaces a páginas ocultas convertidos en texto: $enlQuitados<br>Elementos de listas relacionadas quitados: $liQuitados<br>Fichas y posts con autoría añadida: $autoria</p>";
if (!$fin) { $sig = $desde + LOTE; echo '<p id="siguiente"><a href="?k=' . htmlspecialchars($_GET['k']) . "&desde=$sig\">Siguiente lote (desde $sig)</a></p>"; }
echo '<p style="font-size:14px">' . implode('<br>', array_map('htmlspecialchars', $ejemplos)) . '</p></div>';

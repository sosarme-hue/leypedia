<?php
// Mythicapedia · arreglos SEO (28-11-2026). Solo desde la línea de comandos (tarea programada temporal).
// Vive en public_html/_arreglo-seo/. Aplica cada lote*.json una sola vez (marca hecho-<lote>.txt).
// Antes de tocar un archivo comprueba que su md5 es el esperado; si no, lo salta y lo anota.
// Copia de todo lo que cambia en un solo zip: /home/<usuario>/copias-mythica/<lote>.zip (fuera de las webs).
// No borra nada.
if (php_sapi_name() !== 'cli') { http_response_code(403); exit('No autorizado'); }
date_default_timezone_set('Europe/Madrid');
$aqui = __DIR__; $raiz = dirname(__DIR__);
if (!is_file("$raiz/index.html") || strpos(file_get_contents("$raiz/index.html"), 'Mythicapedia') === false) exit("Raíz inesperada: $raiz\n");
$copias = (getenv('COPIAS') ?: dirname($raiz, 3) . '/copias-mythica'); @mkdir($copias, 0755, true);
$lotes = glob("$aqui/lote*.json"); sort($lotes);
$META = '<meta name="robots" content="noindex, follow">';
foreach ($lotes as $lf) {
  $L = json_decode(file_get_contents($lf), true); $id = $L['lote'];
  if (file_exists("$aqui/hecho-$id.txt")) continue;
  $log = []; $salt = []; $n = 0;
  $zip = new ZipArchive(); $zp = "$copias/$id.zip";
  if ($zip->open($zp, ZipArchive::CREATE) !== true) exit("No se pudo crear $zp\n");
  $guarda = function ($rel) use ($zip, $raiz) { if (is_file("$raiz/$rel") && $zip->locateName($rel) === false) $zip->addFromString($rel, file_get_contents("$raiz/$rel")); };
  $nuevo = [];
  foreach ($L['ops'] as $o) {
    $f = "$raiz/{$o['f']}";
    if (!empty($o['crear'])) { if (file_exists($f)) { $salt[] = "ya existe {$o['f']}"; continue; } }
    else {
      if (!is_file($f)) { $salt[] = "no existe {$o['f']}"; continue; }
      if (md5_file($f) !== $o['md5']) { $salt[] = "cambiado {$o['f']}"; continue; }
    }
    if (isset($o['payload'])) $c = file_get_contents("$aqui/payload/{$o['payload']}");
    else {
      $c = file_get_contents($f);
      foreach (($o['quitar'] ?? []) as $s) $c = str_replace($s, '', $c);
      if (!empty($o['noindex']) && strpos($c, 'name="robots"') === false) {
        $c = preg_replace('/(<meta name="viewport"[^>]*>)/', '$1' . $META, $c, 1, $k);
        if (!$k) { $salt[] = "sin viewport {$o['f']}"; continue; }
      }
    }
    $nuevo[$o['f']] = $c;
  }
  foreach (($L['sitemaps'] ?? []) as $s) { $nuevo[$s] = file_get_contents("$aqui/payload/" . $L['sitemap_src']); }
  if (!empty($L['htaccess'])) {
    $h = is_file("$raiz/.htaccess") ? file_get_contents("$raiz/.htaccess") : '';
    if (strpos($h, 'BEGIN www-a-sin-www') === false) $nuevo['.htaccess'] = file_get_contents("$aqui/payload/htaccess-www.txt") . $h;
  }
  foreach (array_keys($nuevo) as $rel) $guarda($rel);
  if (!$zip->close()) exit("No se pudo cerrar $zp\n");
  $chk = new ZipArchive(); $chk->open($zp); $enzip = $chk->numFiles; $chk->close();
  foreach ($nuevo as $rel => $c) {
    @mkdir(dirname("$raiz/$rel"), 0755, true);
    if (file_put_contents("$raiz/$rel.tmp-seo", $c) !== false && rename("$raiz/$rel.tmp-seo", "$raiz/$rel")) $n++;
    else $salt[] = "no se pudo escribir $rel";
  }
  $r = date('c') . " · $id · escritos $n · copia $zp ($enzip archivos) · saltados " . count($salt) . ($salt ? ': ' . implode('; ', array_slice($salt, 0, 50)) : '') . "\n";
  file_put_contents("$aqui/hecho-$id.txt", $r); file_put_contents("$aqui/registro.log", $r, FILE_APPEND); echo $r;
}
echo date('c') . " · fin\n";

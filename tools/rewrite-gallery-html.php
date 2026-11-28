<?php
$path = dirname(__DIR__) . '/index.php';
$f = file_get_contents($path);

for ($i = 1; $i <= 21; $i++) {
    $patterns = [
        'href="assets/images/gallery/' . $i . '.jpg" data-pswp-width="1600" data-pswp-height="1066" data-cropped="true" aria-label="Open gallery image ' . $i . '">
<img src="assets/images/gallery/' . $i . '.jpg" alt="Kiara gallery ' . $i . '" width="800" height="533" loading="eager" decoding="async">',
        'href="assets/images/gallery/' . $i . '.jpg" data-pswp-width="1600" data-pswp-height="1066" data-cropped="true" aria-label="Open gallery image ' . $i . '">
<img src="assets/images/gallery/' . $i . '.jpg" alt="Kiara gallery ' . $i . '" width="800" height="533" loading="lazy" decoding="async">',
    ];
    $new = 'href="assets/images/gallery/' . $i . '.webp" data-pswp-width="1080" data-pswp-height="1350" data-cropped="true" aria-label="Open gallery image ' . $i . '">
<img src="assets/images/gallery/thumbs/' . $i . '.webp" alt="Kiara gallery ' . $i . '" width="800" height="1000" loading="lazy" decoding="async">';

    $ok = false;
    foreach ($patterns as $old) {
        if (strpos($f, $old) !== false) {
            $f = str_replace($old, $new, $f);
            $ok = true;
            break;
        }
    }
    echo ($ok ? 'OK ' : 'MISS ') . $i . PHP_EOL;
}

file_put_contents($path, $f);

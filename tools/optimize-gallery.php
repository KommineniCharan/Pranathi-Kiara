<?php
/**
 * Gallery: full WebP + 800px thumbs. Originals copied to backup first by caller.
 * Run: php tools/optimize-gallery.php
 */
$srcDir = dirname(__DIR__) . '/assets/images/gallery';
$thumbDir = $srcDir . '/thumbs';
if (!is_dir($thumbDir)) {
    mkdir($thumbDir, 0755, true);
}

$qFull = 82;
$qThumb = 78;
$thumbMaxW = 800;

foreach (glob($srcDir . '/*.jpg') ?: [] as $jpg) {
    $base = pathinfo($jpg, PATHINFO_FILENAME);
    $im = @imagecreatefromjpeg($jpg);
    if (!$im) {
        echo "fail $jpg\n";
        continue;
    }
    imagepalettetotruecolor($im);
    $w = imagesx($im);
    $h = imagesy($im);

    $fullWebp = $srcDir . '/' . $base . '.webp';
    imagewebp($im, $fullWebp, $qFull);

    if ($w > $thumbMaxW) {
        $nw = $thumbMaxW;
        $nh = (int) round($h * ($thumbMaxW / $w));
        $thumb = imagecreatetruecolor($nw, $nh);
        imagecopyresampled($thumb, $im, 0, 0, 0, 0, $nw, $nh, $w, $h);
        $thumbWebp = $thumbDir . '/' . $base . '.webp';
        imagewebp($thumb, $thumbWebp, $qThumb);
        imagedestroy($thumb);
    } else {
        $thumbWebp = $thumbDir . '/' . $base . '.webp';
        imagewebp($im, $thumbWebp, $qThumb);
    }

    echo sprintf(
        "%s: %dx%d jpg %dKB -> full webp %dKB; thumb %dKB\n",
        $base,
        $w,
        $h,
        (int) round(filesize($jpg) / 1024),
        (int) round(filesize($fullWebp) / 1024),
        (int) round(filesize($thumbWebp) / 1024)
    );
    imagedestroy($im);
}

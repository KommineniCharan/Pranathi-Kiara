<?php
/**
 * One-shot: WebP + light JPEG recompress for hero banners.
 * Run: php tools/optimize-banners.php
 */
$dir = dirname(__DIR__) . '/assets/images/banners';
$files = glob($dir . '/*.jpg');
$qWebp = 82;
$qJpeg = 85;

foreach ($files as $jpg) {
    $base = basename($jpg, '.jpg');
    $webp = $dir . '/' . $base . '.webp';
    $info = @getimagesize($jpg);
    if (!$info) {
        echo "skip $jpg\n";
        continue;
    }
    $im = imagecreatefromjpeg($jpg);
    if (!$im) {
        echo "fail read $jpg\n";
        continue;
    }
    imagepalettetotruecolor($im);
    imagealphablending($im, true);
    imagesavealpha($im, true);
    imagewebp($im, $webp, $qWebp);

    $tmp = $jpg . '.opt.jpg';
    imagejpeg($im, $tmp, $qJpeg);
    $orig = filesize($jpg);
    $newJ = filesize($tmp);
    $newW = filesize($webp);
    if ($newJ < $orig * 0.95) {
        rename($tmp, $jpg);
        echo sprintf(
            "%s.jpg: %dKB -> %dKB; webp %dKB\n",
            $base,
            (int) round($orig / 1024),
            (int) round(filesize($jpg) / 1024),
            (int) round($newW / 1024)
        );
    } else {
        unlink($tmp);
        echo sprintf(
            "%s.jpg: kept %dKB; webp %dKB\n",
            $base,
            (int) round($orig / 1024),
            (int) round($newW / 1024)
        );
    }
    imagedestroy($im);
}

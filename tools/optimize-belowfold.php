<?php
/**
 * WebP + light JPEG recompress for amenities / whychoose / about.
 * Run: php tools/optimize-belowfold.php
 */
$dirs = [
    dirname(__DIR__) . '/assets/images/amenities',
    dirname(__DIR__) . '/assets/images/whychoose',
    dirname(__DIR__) . '/assets/images/about',
];
$qWebp = 80;
$qJpeg = 84;

foreach ($dirs as $dir) {
    foreach (glob($dir . '/*.{jpg,jpeg,JPG,JPEG}', GLOB_BRACE) ?: [] as $jpg) {
        $base = pathinfo($jpg, PATHINFO_FILENAME);
        $webp = dirname($jpg) . '/' . $base . '.webp';
        $im = @imagecreatefromjpeg($jpg);
        if (!$im) {
            echo "fail $jpg\n";
            continue;
        }
        imagepalettetotruecolor($im);
        imagewebp($im, $webp, $qWebp);
        $tmp = $jpg . '.opt.jpg';
        imagejpeg($im, $tmp, $qJpeg);
        $orig = filesize($jpg);
        $newW = filesize($webp);
        if (filesize($tmp) < $orig * 0.95) {
            rename($tmp, $jpg);
            echo sprintf(
                "%s: %dKB -> %dKB; webp %dKB\n",
                basename($jpg),
                (int) round($orig / 1024),
                (int) round(filesize($jpg) / 1024),
                (int) round($newW / 1024)
            );
        } else {
            unlink($tmp);
            echo sprintf(
                "%s: kept %dKB; webp %dKB\n",
                basename($jpg),
                (int) round($orig / 1024),
                (int) round($newW / 1024)
            );
        }
        imagedestroy($im);
    }
}

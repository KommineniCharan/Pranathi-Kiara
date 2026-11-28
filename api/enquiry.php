<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    header('Access-Control-Allow-Methods: POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Accept');
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'message' => 'Method not allowed']);
    exit;
}

$configPath = __DIR__ . '/config.php';
if (!is_file($configPath)) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'message' => 'Server configuration missing.']);
    exit;
}

$config = require $configPath;

$raw = file_get_contents('php://input');
$data = json_decode($raw ?: '[]', true);
if (!is_array($data) || $data === []) {
    $data = $_POST;
}

function respond(int $code, array $payload): void
{
    http_response_code($code);
    echo json_encode($payload);
    exit;
}

function client_ip(): string
{
    return $_SERVER['HTTP_CF_CONNECTING_IP']
        ?? $_SERVER['HTTP_X_FORWARDED_FOR']
        ?? $_SERVER['REMOTE_ADDR']
        ?? '0.0.0.0';
}

function rate_limited(array $config): bool
{
    $dir = dirname(__DIR__) . '/leads';
    if (!is_dir($dir)) {
        mkdir($dir, 0750, true);
    }
    $ip = preg_replace('/[^a-zA-Z0-9\.:_-]/', '', client_ip()) ?: 'unknown';
    $file = $dir . '/rate_' . md5($ip) . '.json';
    $now = time();
    $window = (int) ($config['rate_limit']['window_seconds'] ?? 3600);
    $max = (int) ($config['rate_limit']['max'] ?? 5);
    $hits = [];
    if (is_file($file)) {
        $hits = json_decode((string) file_get_contents($file), true) ?: [];
    }
    $hits = array_values(array_filter($hits, static fn ($t) => is_int($t) && ($now - $t) < $window));
    if (count($hits) >= $max) {
        return true;
    }
    $hits[] = $now;
    file_put_contents($file, json_encode($hits), LOCK_EX);
    return false;
}

function verify_recaptcha(array $config, string $token): bool
{
    if (!empty($config['recaptcha']['skip_verify'])) {
        return true;
    }
    $secret = (string) ($config['recaptcha']['secret_key'] ?? '');
    if ($secret === '' || $token === '') {
        return false;
    }
    $payload = http_build_query([
        'secret' => $secret,
        'response' => $token,
        'remoteip' => client_ip(),
    ]);
    $ctx = stream_context_create([
        'http' => [
            'method' => 'POST',
            'header' => "Content-Type: application/x-www-form-urlencoded\r\n",
            'content' => $payload,
            'timeout' => 8,
        ],
    ]);
    $result = @file_get_contents('https://www.google.com/recaptcha/api/siteverify', false, $ctx);
    if ($result === false) {
        return false;
    }
    $json = json_decode($result, true);
    if (empty($json['success'])) {
        return false;
    }
    $score = (float) ($json['score'] ?? 0);
    $min = (float) ($config['recaptcha']['min_score'] ?? 0.5);
    return $score >= $min;
}

function append_csv(array $row): void
{
    $dir = dirname(__DIR__) . '/leads';
    if (!is_dir($dir)) {
        mkdir($dir, 0750, true);
    }
    $file = $dir . '/leads.csv';
    $isNew = !is_file($file);
    $fp = fopen($file, 'ab');
    if ($fp === false) {
        return;
    }
    flock($fp, LOCK_EX);
    if ($isNew) {
        fputcsv($fp, array_keys($row));
    }
    fputcsv($fp, array_values($row));
    flock($fp, LOCK_UN);
    fclose($fp);
}

// Honeypot
if (!empty($data['company'])) {
    respond(200, ['ok' => true, 'message' => 'Thank you.']);
}

if (rate_limited($config)) {
    respond(429, ['ok' => false, 'message' => 'Too many requests. Please try again later.']);
}

$name = trim((string) ($data['name'] ?? ''));
$phone = preg_replace('/\D+/', '', (string) ($data['phone'] ?? '')) ?? '';
$email = trim((string) ($data['email'] ?? ''));
$configChoice = trim((string) ($data['configuration'] ?? ''));
$interested = trim((string) ($data['interested'] ?? ''));
$countryCode = trim((string) ($data['country_code'] ?? '+91'));
$message = trim((string) ($data['message'] ?? ''));
if (strlen($message) > 500) {
    $message = substr($message, 0, 500);
}
$intent = trim((string) ($data['intent'] ?? 'enquire'));
if ($intent === 'visit') {
    $intent = 'site-visit';
}
$source = trim((string) ($data['source'] ?? 'unknown'));
$visitDate = trim((string) ($data['visit_date'] ?? ''));
$visitTime = trim((string) ($data['visit_time'] ?? ''));
$token = trim((string) ($data['recaptcha_token'] ?? ''));

$allowedConfigs = [
    '2.5 BHK',
    '3 BHK',
    '3BHK | 1915 SFT | Price@1.46 Cr*',
    '3BHK | 1965 SFT | Price@1.50 Cr*',
    '3BHK | 2035 SFT | Price@1.55 Cr*',
];

$allowedVisitTimes = [
    '10:00 AM',
    '11:00 AM',
    '12:00 PM',
    '01:00 PM',
    '02:00 PM',
    '03:00 PM',
    '04:00 PM',
    '05:00 PM',
    '06:00 PM',
];

if (strlen($name) < 2) {
    respond(422, ['ok' => false, 'message' => 'Please enter your name.']);
}
if (!preg_match('/^[6-9]\d{9}$/', $phone)) {
    respond(422, ['ok' => false, 'message' => 'Enter a valid 10-digit Indian mobile number.']);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(422, ['ok' => false, 'message' => 'Enter a valid email address.']);
}
if (!in_array($interested, ['Yes', 'No'], true)) {
    respond(422, ['ok' => false, 'message' => 'Please tell us if you are interested in buying.']);
}
if (!in_array($configChoice, $allowedConfigs, true)) {
    respond(422, ['ok' => false, 'message' => 'Please select your preferred flat type and budget.']);
}
if ($intent === 'site-visit' && $visitDate === '') {
    respond(422, ['ok' => false, 'message' => 'Please choose a preferred visit date.']);
}
if ($intent === 'site-visit' && ($visitTime === '' || !in_array($visitTime, $allowedVisitTimes, true))) {
    respond(422, ['ok' => false, 'message' => 'Please choose a preferred visit time.']);
}
if (!verify_recaptcha($config, $token)) {
    respond(422, ['ok' => false, 'message' => 'Spam check failed. Please refresh and try again.']);
}

$row = [
    'created_at' => date('c'),
    'name' => $name,
    'phone' => $phone,
    'country_code' => $countryCode !== '' ? $countryCode : '+91',
    'email' => $email,
    'interested' => $interested,
    'configuration' => $configChoice,
    'message' => $message,
    'intent' => $intent,
    'source' => $source,
    'visit_date' => $visitDate,
    'visit_time' => $visitTime,
    'utm_source' => trim((string) ($data['utm_source'] ?? '')),
    'utm_medium' => trim((string) ($data['utm_medium'] ?? '')),
    'utm_campaign' => trim((string) ($data['utm_campaign'] ?? '')),
    'utm_term' => trim((string) ($data['utm_term'] ?? '')),
    'keyword' => trim((string) ($data['keyword'] ?? '')),
    'matchtype' => trim((string) ($data['matchtype'] ?? '')),
    'device' => trim((string) ($data['device'] ?? '')),
    'SRD_val' => trim((string) ($data['SRD_val'] ?? '')),
    'fullurl' => trim((string) ($data['fullurl'] ?? '')),
    'referrer' => trim((string) ($data['referrer'] ?? '')),
    'ip' => client_ip(),
    'user_agent' => substr((string) ($_SERVER['HTTP_USER_AGENT'] ?? ''), 0, 250),
];

append_csv($row);

$mailSent = false;
$smtpPass = (string) ($config['smtp']['password'] ?? '');

if ($smtpPass !== '') {
    require_once __DIR__ . '/lib/PHPMailer/Exception.php';
    require_once __DIR__ . '/lib/PHPMailer/PHPMailer.php';
    require_once __DIR__ . '/lib/PHPMailer/SMTP.php';

    $mail = new PHPMailer\PHPMailer\PHPMailer(true);
    try {
        $mail->isSMTP();
        $mail->Host = $config['smtp']['host'];
        $mail->SMTPAuth = true;
        $mail->Username = $config['smtp']['username'];
        $mail->Password = $smtpPass;
        $mail->SMTPSecure = $config['smtp']['secure'] ?: PHPMailer\PHPMailer\PHPMailer::ENCRYPTION_SMTPS;
        $mail->Port = (int) $config['smtp']['port'];
        $mail->CharSet = 'UTF-8';

        $mail->setFrom($config['smtp']['from_email'], $config['smtp']['from_name']);
        foreach ($config['mail']['to'] as $to) {
            $mail->addAddress($to);
        }
        foreach ($config['mail']['cc'] as $cc) {
            $mail->addCC($cc);
        }
        $mail->addReplyTo($email, $name);

        $mail->Subject = sprintf('[Kiara Lead] %s — %s (%s)', $intent, $name, $configChoice);
        $bodyLines = [];
        foreach ($row as $k => $v) {
            $bodyLines[] = strtoupper(str_replace('_', ' ', $k)) . ': ' . $v;
        }
        $mail->Body = implode("\n", $bodyLines);
        $mail->send();
        $mailSent = true;
    } catch (Throwable $e) {
        $mailSent = false;
        file_put_contents(
            dirname(__DIR__) . '/leads/mail-errors.log',
            date('c') . ' ' . $e->getMessage() . PHP_EOL,
            FILE_APPEND
        );
    }
}

$brochure = null;
if ($intent === 'brochure') {
    $brochurePath = dirname(__DIR__) . '/brochure/kiara-brochure.pdf';
    if (is_file($brochurePath)) {
        $brochure = 'brochure/kiara-brochure.pdf';
    }
}

$message = $intent === 'site-visit'
    ? 'Thank you. Our team will confirm your site visit shortly.'
    : ($intent === 'brochure'
        ? ($brochure ? 'Thank you. Your brochure download will begin shortly.' : 'Thank you. Our team will share the brochure shortly.')
        : 'Thank you. Our team will contact you shortly.');

respond(200, [
    'ok' => true,
    'message' => $message,
    'mail_sent' => $mailSent,
    'brochure' => $brochure,
]);

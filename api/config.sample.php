<?php
/**
 * Copy this file to config.php and fill in real credentials.
 * config.php is gitignored and must never be committed.
 */
return [
    'smtp' => [
        'host' => 'mail.pranathiconstructions.com',
        'port' => 465,
        'secure' => 'ssl', // ssl or tls
        'username' => 'sales@pranathiconstructions.com',
        'password' => 'CHANGE_ME',
        'from_email' => 'sales@pranathiconstructions.com',
        'from_name' => 'Pranathi Kiara Website',
    ],
    'mail' => [
        'to' => ['sales@pranathiconstructions.com'],
        'cc' => ['salesmanager@pranathiconstructions.com'],
    ],
    'recaptcha' => [
        // Existing site key is public; secret must be set here.
        'site_key' => '6LdJe9YpAAAAAEUlKpB8PvHTKa7IeZCn45I8WP0H',
        'secret_key' => 'CHANGE_ME',
        'min_score' => 0.5,
        // Set true while developing locally without a secret key.
        'skip_verify' => true,
    ],
    'rate_limit' => [
        'max' => 5,
        'window_seconds' => 3600,
    ],
    'brochure_url' => '../brochure/kiara-brochure.pdf',
];

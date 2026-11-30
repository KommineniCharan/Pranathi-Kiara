<?php
/**
 * Capture campaign / UTM params for enquiry forms.
 */
$utm_source       = isset($_GET['utm_source']) ? trim((string) $_GET['utm_source']) : '';
$utm_medium       = isset($_GET['utm_medium']) ? trim((string) $_GET['utm_medium']) : '';
$utm_campaign     = isset($_GET['utm_campaign']) ? trim((string) $_GET['utm_campaign']) : '';
$utm_adgroup_name = isset($_GET['utm_adgroup_name']) ? trim((string) $_GET['utm_adgroup_name']) : '';
$utm_keyword      = isset($_GET['utm_keyword']) ? trim((string) $_GET['utm_keyword']) : '';
$utm_term         = isset($_GET['utm_term']) ? trim((string) $_GET['utm_term']) : '';
$keyword          = isset($_GET['keyword']) ? trim((string) $_GET['keyword']) : '';
$matchtype    = isset($_GET['matchtype']) ? trim((string) $_GET['matchtype']) : '';
$device       = isset($_GET['device']) ? trim((string) $_GET['device']) : '';
$SRD_val      = isset($_GET['SRD_val'])
  ? trim((string) $_GET['SRD_val'])
  : (isset($_GET['srd']) ? trim((string) $_GET['srd']) : '');

$scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
$host = $_SERVER['HTTP_HOST'] ?? '';
$uri = $_SERVER['REQUEST_URI'] ?? '';
$fullurl = $host !== '' ? ($scheme . '://' . $host . $uri) : '';

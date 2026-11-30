<?php
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;
require 'vendor/autoload.php';

$name        = isset($_POST['name']) ? trim($_POST['name']) : '';
$raw_name    = $name;
$email       = isset($_POST['email']) ? trim($_POST['email']) : '';
$countryCode = isset($_POST['countryCode']) ? trim($_POST['countryCode']) : (isset($_POST['country_code']) ? trim($_POST['country_code']) : '');
$phone       = isset($_POST['phone']) ? trim($_POST['phone']) : '';
$location    = isset($_POST['location']) ? trim($_POST['location']) : (isset($_POST['interested']) ? trim($_POST['interested']) : '');
$flattype    = isset($_POST['flattype']) ? trim($_POST['flattype']) : (isset($_POST['interested']) ? trim($_POST['interested']) : '');
$budget      = isset($_POST['budget']) ? trim($_POST['budget']) : (isset($_POST['configuration']) ? trim($_POST['configuration']) : '');
$utm_source        = isset($_POST['utm_source']) ? trim($_POST['utm_source']) : '';
$utm_medium        = isset($_POST['utm_medium']) ? trim($_POST['utm_medium']) : '';
$utm_campaign      = isset($_POST['utm_campaign']) ? trim($_POST['utm_campaign']) : '';
$utm_adgroup_name  = isset($_POST['utm_adgroup_name']) ? trim($_POST['utm_adgroup_name']) : '';
$utm_keyword       = isset($_POST['utm_keyword']) ? trim($_POST['utm_keyword']) : '';
$utm_term          = isset($_POST['utm_term']) ? trim($_POST['utm_term']) : '';
$keyword           = isset($_POST['keyword']) ? trim($_POST['keyword']) : '';
$matchtype         = isset($_POST['matchtype']) ? trim($_POST['matchtype']) : '';
$device            = isset($_POST['device']) ? trim($_POST['device']) : '';
$SRD_val           = isset($_POST['SRD_val']) ? trim($_POST['SRD_val']) : '';
$fullurl           = isset($_POST['fullurl']) ? trim($_POST['fullurl']) : '';


if($email && $phone)
{
 
date_default_timezone_set("Asia/Kolkata");

$subject = 'Enquiry for Pranathi Kiara';

$message = "<!DOCTYPE HTML>
<html xmlns='http://www.w3.org/1999/xhtml'>

<head>

<meta http-equiv='Content-Type' content='text/html; charset=utf-8'>

<meta name='viewport' content='width=device-width; initial-scale=1.0; maximum-scale=1.0;'>
<title>Email Template</title>
<style type='text/css'>
body {
width: 100%;
background-color: #EFEFEF;
margin: 0;
padding: 0;
-webkit-font-smoothing: antialiased;
}
html {
width: 100%;
}
table {
font-size: 14px;
border: 0;
}
@media only screen and (max-width: 640px) {
.header-bg {
width: 440px !important;
height: 10px !important;
}
.main-header {
line-height: 28px !important;
}
.main-subheader {
line-height: 28px !important;
}
.container {
width: 440px !important;
}
.container-middle {
width: 420px !important;
}
.mainContent {
width: 400px !important;
}
.main-image {
width: 400px !important;
height: auto !important;
}
.banner {
width: 400px !important;
height: auto !important;
}
.section-item {
width: 400px !important;
}
.section-img {
width: 400px !important;
height: auto !important;
}
.prefooter-header {
padding: 0 10px !important;
line-height: 24px !important;
}
.prefooter-subheader {
padding: 0 10px !important;
line-height: 24px !important;
}
.top-bottom-bg {
width: 420px !important;
height: auto !important;
}
}

@media only screen and (max-width: 479px) {

.header-bg {
width: 280px !important;
height: 10px !important;
}
.top-header-left {
width: 260px !important;
text-align: center !important;
}
.top-header-right {
width: 260px !important;
}
.main-header {
line-height: 28px !important;
text-align: center !important;
}
.main-subheader {
line-height: 28px !important;
text-align: center !important;
}

.logo {
width: 260px !important;
}
.nav {
width: 260px !important;
}
.container {
width: 280px !important;
}
.container-middle {
width: 260px !important;
}
.mainContent {
width: 240px !important;
}
.main-image {
width: 240px !important;
height: auto !important;
}
.banner {
width: 240px !important;
height: auto !important;
}

.section-item {
width: 240px !important;
}
.section-img {
width: 240px !important;
height: auto !important;
}

.prefooter-header {
padding: 0 10px !important;
line-height: 28px !important;
}
.prefooter-subheader {
padding: 0 10px !important;
line-height: 28px !important;
}

.top-bottom-bg {
width: 260px !important;
height: auto !important;
}
}

</style>
</head>

<body leftmargin='0' topmargin='0' marginwidth='0' marginheight='0'>
<table border='0' width='100%' cellpadding='0' cellspacing='0'>
<tr>
<td height='20'></td>
</tr>
<tr>
<td>
<table border='0' width='560' align='center' cellpadding='0' cellspacing='0' class='container-middle'>
<tr>
<td>
<table border='0' align='left' cellpadding='0' cellspacing='0' class='top-header-left'>
<tr>
<td align='center'>
<table border='0' cellpadding='0' cellspacing='0' class='date'>
<tr>
<td>
<img editable='true' mc:edit='icon1' style='display: block;' src='http://www.mrcreativedemo.com/verified_enquiry/img/grank-logo.png' alt='icon 1' />
</td>
</tr>
</table>
</td>
</tr>
</table>
<table border='0' align='right' cellpadding='0' cellspacing='0' class='top-header-right'>
<tr>
<td align='center'>
<table border='0' cellpadding='0' cellspacing='0' align='center' class='tel'>
<tr>
<td>
&nbsp;
</td>
<td>&nbsp;&nbsp;</td>
<td mc:edit='tel' style='color: #fefefe; font-size: 11px; font-weight: normal; font-family: Helvetica, Arial, sans-serif;'>
<singleline>
<img editable='true' mc:edit='icon1' style='display: block;' src='http://www.mrcreativedemo.com/verified_enquiry/img/google-partner-logo.jpg' alt='icon 1' />
</singleline>
</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
<tr>
<td height='10'></td>
</tr>
<tr>
<td width='100%' align='center' valign='top'>
<table border='0' width='600' cellpadding='0' cellspacing='0' align='center' class='container' bgcolor='ffffff'>
<tr>
<td><img style='display: block;' src='http://www.mrcreativedemo.com/verified_enquiry/img/top-header-bg.png' alt='' class='header-bg' /></td>
</tr>
<tr bgcolor='2780cb'>
<td height='5'></td>
</tr>
<tr bgcolor='2780cb'>
<td align='center'>
<table border='0' width='560' align='center' cellpadding='0' cellspacing='0' class='container-middle'>
<tr>
<td>
<table border='0' align='left' cellpadding='0' cellspacing='0' class='top-header-left'>
<tr>
<td align='center'>
<table border='0' cellpadding='0' cellspacing='0' class='date'>
<tr>
<td>
<img editable='true' mc:edit='icon1' width='13' style='display: block;' src='http://www.mrcreativedemo.com/verified_enquiry/img/icon-cal.png' alt='icon 1' />
</td>
<td>&nbsp;&nbsp;</td>
<td mc:edit='date' style='color: #fefefe; font-size: 11px; font-weight: normal; font-family: Helvetica, Arial, sans-serif;'>
<singleline>
".date('d l')."
</singleline>
</td>
</tr>
</table>
</td>
</tr>
</table>
<table border='0' align='right' cellpadding='0' cellspacing='0' class='top-header-right'>
<tr>
<td align='center'>
<table border='0' cellpadding='0' cellspacing='0' align='center' class='tel'>
<tr>
<td>
&nbsp;
</td>
<td>&nbsp;&nbsp;</td>
<td mc:edit='tel' style='color: #fefefe; font-size: 11px; font-weight: normal; font-family: Helvetica, Arial, sans-serif;'>
<singleline>
".date('F Y')."
</singleline>
</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
<tr bgcolor='2780cb'>
<td height='10'></td>
</tr>
</table>

<table width='600' border='0' cellpadding='0' cellspacing='0' align='center' class='container' bgcolor='ffffff'>
<tr bgcolor='ffffff'>
<td height='40'></td>
</tr>

</table>
</td>
</tr>
<tr bgcolor='ffffff'>
<td height='40' style='text-align:center;'> Enquiry For Pranathi Kiara </td>
</tr>
<tr>
<td>
<table border='0' width='560' align='center' cellpadding='0' cellspacing='0' class='container-middle'>
<tr>
<td align='center'><img style='display: block;' width='560' height='auto' src='http://www.mrcreativedemo.com/verified_enquiry//img/top-rounded-bg.png' alt='' class='top-bottom-bg' /></td>
</tr>
<tr bgcolor='ffffff'>
<td height='7'></td>
</tr>
<tr bgcolor='ffffff'>
<td height='20'></td>
</tr>
<tr bgcolor='ffffff'>
<td>
<table width='528' border='0' align='center' cellpadding='0' cellspacing='0' class='mainContent'>

<tr>
<td mc:edit='subtitle1' class='main-subheader' style='color: #555; font-size: 13px; font-weight: normal; font-family: Helvetica, Arial, sans-serif;'>
<multiline>
<i>Name : ".$name."</i>
</multiline>
</td>
</tr>

<tr>
<td height='20'></td>
</tr>
<tr>
<td mc:edit='subtitle1' class='main-subheader' style='color: #555; font-size: 13px; font-weight: normal; font-family: Helvetica, Arial, sans-serif;'>
<multiline>
<i>Email: ".$email."</i>
</multiline>
</td>
</tr>

<tr>
<td height='20'></td>
</tr>
<tr>
<td mc:edit='subtitle1' class='main-subheader' style='color: #555; font-size: 13px; font-weight: normal; font-family: Helvetica, Arial, sans-serif;'>
<multiline>
<i>Phone: ".$countryCode." ".$phone."</i>
</multiline>
</td>
</tr>

<tr>
<td height='20'></td>
</tr>
<tr>
<td mc:edit='subtitle1' class='main-subheader' style='color: #555; font-size: 13px; font-weight: normal; font-family: Helvetica, Arial, sans-serif;'>
<multiline>
<i>Intrested Location : ".$location."</i>
</multiline>
</td>
</tr>

<tr>
<td height='20'></td>
</tr>


<tr>
<td mc:edit='subtitle1' class='main-subheader' style='color: #555; font-size: 13px; font-weight: normal; font-family: Helvetica, Arial, sans-serif;'>
<multiline>
<i>Flat Type : ".$flattype."</i>
</multiline>
</td>
</tr>

<tr>
<td height='20'></td>
</tr>

<tr>
<td mc:edit='subtitle1' class='main-subheader' style='color: #555; font-size: 13px; font-weight: normal; font-family: Helvetica, Arial, sans-serif;'>
<multiline>
<i>Intrested Budget : ".$budget."</i>
</multiline>
</td>
</tr>

<tr>
<td height='20'></td>
</tr>

<tr>
<td mc:edit='subtitle1' class='main-subheader' style='color: #555; font-size: 13px; font-weight: normal; font-family: Helvetica, Arial, sans-serif;'>
<multiline>
<i>UTM Campaign: ".$utm_campaign."</i>
</multiline>
</td>
</tr>

<tr>
<td height='20'></td>
</tr>

<tr>
<td mc:edit='subtitle1' class='main-subheader' style='color: #555; font-size: 13px; font-weight: normal; font-family: Helvetica, Arial, sans-serif;'>
<multiline>
<i>UTM Adgroup Name: ".$utm_adgroup_name."</i>
</multiline>
</td>
</tr>

<tr>
<td height='20'></td>
</tr>

<tr>
<td mc:edit='subtitle1' class='main-subheader' style='color: #555; font-size: 13px; font-weight: normal; font-family: Helvetica, Arial, sans-serif;'>
<multiline>
<i>UTM Keyword: ".$utm_keyword."</i>
</multiline>
</td>
</tr>

<tr>
<td height='20'></td>
</tr>


<tr>
<td mc:edit='subtitle1' class='main-subheader' style='color: #555; font-size: 13px; font-weight: normal; font-family: Helvetica, Arial, sans-serif;'>
<multiline>
<i>SRD Value: ".$SRD_val."</i>
</multiline>
</td>
</tr>


<tr>
<td height='20'></td>
</tr>
<tr>
<td mc:edit='subtitle1' class='main-subheader' style='color: #555; font-size: 13px; font-weight: normal; font-family: Helvetica, Arial, sans-serif;'>
<multiline>
<i>Full Url: ".$fullurl."</i>
</multiline>
</td>
</tr>


<tr>
<td height='20'></td>
</tr>


</table>
</td>
</tr>
<tr bgcolor='ffffff'>
<td height='25'></td>
</tr>
<tr>
<td align='center'><img style='display: block;' width='560' height='auto' src='http://www.mrcreativedemo.com/verified_enquiry/img/bottom-rounded-bg.png' alt='' class='top-bottom-bg' /></td>
</tr>
<tr bgcolor='2780cb'>
<td height='14'></td>
</tr>
<tr bgcolor='2780cb'>
<td mc:edit='copy3' align='center' style='color: #eee; font-size: 10px; font-weight: normal; font-family: Helvetica, Arial, sans-serif;'>
<multiline>
Copyright ".date('Y')." . All Rights Reserved
</multiline>
</td>
</tr>
<tr>
<td><img style='display: block;' src='http://www.mrcreativedemo.com/verified_enquiry/img/bottom-footer-bg.png' alt='' class='header-bg' /></td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
<tr>
<td height='30'></td>
</tr>
</table>

</body>
</html>";


// --- reCAPTCHA v3 (configurable; do not weaken for performance) ---
$RECAPTCHA_SECRET = '6LdJe9YpAAAAAKbof2pp-E7LrjPYyaIIBqwG54XO';
$RECAPTCHA_MIN_SCORE = 0.5; // raise/lower here if genuine leads are blocked or spam rises
$RECAPTCHA_EXPECTED_ACTION = 'enquiry';
$RECAPTCHA_ALLOWED_HOSTNAMES = [
  'localhost',
  '127.0.0.1',
  'pranathiconstructions.com',
  'www.pranathiconstructions.com',
];

$captchaToken = trim((string) ($_POST['token'] ?? $_POST['recaptcha_token'] ?? ''));
$captchaOk = false;
$captchaFailReason = 'Captcha Verification Failed';

if ($captchaToken === '') {
  $captchaFailReason = 'Captcha token missing. Please refresh and try again.';
} else {
  $ch = curl_init();
  curl_setopt_array($ch, [
    CURLOPT_URL => 'https://www.google.com/recaptcha/api/siteverify',
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => [
      'secret' => $RECAPTCHA_SECRET,
      'response' => $captchaToken,
      'remoteip' => $_SERVER['REMOTE_ADDR'] ?? '',
    ],
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 10,
  ]);
  $output = curl_exec($ch);
  curl_close($ch);
  $json = json_decode($output);

  if (!$json || empty($json->success)) {
    $captchaFailReason = 'Captcha Verification Failed';
  } else {
    $hostname = strtolower((string) ($json->hostname ?? ''));
    $action = (string) ($json->action ?? '');
    $score = isset($json->score) ? (float) $json->score : 0.0;
    $hostAllowed = in_array($hostname, $RECAPTCHA_ALLOWED_HOSTNAMES, true);

    if (!$hostAllowed) {
      $captchaFailReason = 'Captcha hostname mismatch.';
    } elseif ($action !== $RECAPTCHA_EXPECTED_ACTION) {
      $captchaFailReason = 'Captcha action mismatch.';
    } elseif ($score < $RECAPTCHA_MIN_SCORE) {
      $captchaFailReason = 'Captcha score too low. Please try again or call sales.';
    } else {
      $captchaOk = true;
    }
  }
}

if (!$captchaOk) {
  echo $captchaFailReason;
} else {


$name = str_ireplace(' ', '-', $name);
$dropdown = str_ireplace(' ', '-', $dropdown);

// RealxAPI integration Starts // Don't remove this part.

$comments = array();
if (!empty($location)) { $comments[] = "Tellapur 3BHK: " . $location; }
if (!empty($budget)) { $comments[] = "Budget: " . $budget; }
if (!empty($flattype)) { $comments[] = "Flat Type: " . $flattype; }
if (!empty($countryCode)) { $comments[] = "Country Code: " . $countryCode; }
if (!empty($fullurl)) { $comments[] = "Full URL: " . $fullurl; }
if (!empty($keyword)) { $comments[] = "Keyword: " . $keyword; }
if (!empty($utm_keyword)) { $comments[] = "UTM Keyword: " . $utm_keyword; }
if (!empty($utm_adgroup_name)) { $comments[] = "UTM Adgroup: " . $utm_adgroup_name; }
if (!empty($utm_campaign)) { $comments[] = "UTM Campaign: " . $utm_campaign; }
if (!empty($utm_term)) { $comments[] = "UTM Term: " . $utm_term; }
if (!empty($utm_medium)) { $comments[] = "UTM Medium: " . $utm_medium; }
if (!empty($device)) { $comments[] = "Device: " . $device; }
$lead_comment = !empty($comments) ? implode(" | ", $comments) : "Lead comes from Website";

$postRequest = array(
    "business_group" => "PRANATHI",
    "source" => "Website",
	"source_id" => "7",
	"key" => "C6Hc9SvYWKyl576zhbEI",
	"lead_name" => $name,
	"primary_email" => $email,
	"primary_phone" => $phone,
	"project_name" => "",
	"lead_comment" => $lead_comment,
	"utm_source" => $utm_source,
	"utm_campaign" => $utm_campaign,
	"utm_medium" => $utm_medium
);
$data_string = json_encode($postRequest);  
$cURLConnection = curl_init('https://apps.realxerp.com/ApiPushToRealx');
curl_setopt($cURLConnection, CURLOPT_POSTFIELDS, $data_string);
curl_setopt($cURLConnection, CURLOPT_RETURNTRANSFER, true);
$apiResponse = curl_exec($cURLConnection);
curl_close($cURLConnection);
// RealxAPI integration Ends

// Log response for tracking & verification
$log_entry = "[" . date('Y-m-d H:i:s') . "] RealX Response: " . $apiResponse . " | Lead: " . $raw_name . " (" . $phone . ")\n";
@file_put_contents(__DIR__ . '/crm_log.txt', $log_entry, FILE_APPEND);

$mail = new PHPMailer();		
$mail->From      = 'pranathiconstruc@crystal.herosite.pro';		
$mail->FromName  = "Pranathi Kiara";		
$mail->Subject   = $subject;		
$mail->Body      = $message;		
$mail->SetFrom( "pranathiconstruc@crystal.herosite.pro", 'Pranathi Kiara');

$mail->AddAddress('sales@pranathiconstructions.com', 'Pranathi Kiara');
$mail->AddBCC('gaganatummala@grank.co.in', 'Pranathi Kiara');
$mail->AddBCC('leadtest@grank.co.in', 'Pranathi Kiara');
$mail->AddBCC('ganeshryakala@grank.co.in', 'Pranathi Kiara'); 
$mail->AddBCC('server@grank.co.in', 'Pranathi Kiara'); 


$mail->IsHTML(true);

  if($mail->send())
  {
    // 1. Existing Sell.Do CRM API Integration (Retained)
    $leaddata = array (
        "sell_do" => array(
            "analytics" => array("utm_content" => '', "utm_term" => ($utm_term ?: $keyword), "utm_source" => $utm_source),
            "campaign" => array("srd" => $SRD_val),
            "form" => array(
                "requirement" => array("property_type" => "flat"), 
                "custom" => array(
                  "custom_are_you_interested_in_buying_property_in_tellapurr"=>$location,
                  "custom_are_you_interested_in_buying_a_three_bhk_apartment_starting_from_one_twenty_crore"=>$flattype,
                  "custom_select_your_prefered_flat_type_and_preferred_budget"=>$budget
                ),  
                "lead" => array ("name" =>$name, "phone" =>$phone,"email"=>$email)
            )
        ),
        "api_key" =>'2f602e29b1cea4d8323f6e452a2b4a61'
    );
    $ch = curl_init('https://app.sell.do/api/leads/create.json');
    curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, 0);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, 0);
    curl_setopt($ch, CURLOPT_POST, 1);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($leaddata));
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, 1);
    curl_setopt($ch, CURLOPT_FOLLOWLOCATION, 1);
    curl_setopt($ch, CURLOPT_HTTPHEADER, array('Content-Type: application/json'));
    curl_setopt($ch, CURLOPT_TIMEOUT, 15);
    $response = curl_exec($ch);
    curl_close($ch);

    header('Location: thankyou.php');
  } else {
   echo "Email Not Sent!!. Please try again";
  }

}

}else
{
echo "Email or Phone Number is empty";
}
?>

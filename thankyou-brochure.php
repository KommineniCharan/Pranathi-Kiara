<?php require_once __DIR__ . '/includes/tracking.php'; ?>
<!DOCTYPE html>
<html lang="en">
<head>
<?php
$pageTitle = 'Brochure Requested | Pranathi Kiara';
$pageDescription = 'Thank you for requesting the Pranathi Kiara brochure. Our team will contact you shortly.';
$loadGtmImmediate = true;
include __DIR__ . '/includes/toplinks.php';
?>
<meta name="robots" content="noindex, follow">
</head>
<body data-recaptcha-sitekey="6LdJe9YpAAAAAEUlKpB8PvHTKa7IeZCn45I8WP0H" data-ga4="G-Y6CH04XQFZ" class="page-thankyou">
<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-N3BMFQ9" height="0" width="0" style="display:none;visibility:hidden" title="Google Tag Manager"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->
<?php include __DIR__ . '/includes/header.php'; ?>

<main id="top" class="thankyou">
  <div class="thankyou__card will-animate">
    <div class="thankyou__logos">
      <img src="assets/images/brand/kiara-logo.png" alt="Pranathi Kiara" width="160" height="46">
      <img src="assets/images/brand/pranathi-logo.webp" alt="Pranathi Constructions" width="160" height="46">
    </div>
    <p class="eyebrow">Brochure requested</p>
    <h1 class="display">Thank you</h1>
    <p class="thankyou__lede">Your brochure request for Pranathi Kiara is with our team. We’ll share the details shortly and connect with you on a call or WhatsApp.</p>
    <div class="thankyou__actions">
      <a class="btn-kiara btn-kiara--ink" href="./">Back to Kiara</a>
      <a class="btn-kiara btn-kiara--ghost" href="https://wa.me/918977526002" target="_blank" rel="noopener noreferrer">WhatsApp us</a>
    </div>
    <p class="thankyou__meta">Or call <a href="tel:+918977526002">+91 89775 26002</a></p>
  </div>
</main>

<script>
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: 'form_submit_thankyou_brochure' });
</script>

<?php include __DIR__ . '/includes/footer.php'; ?>
</body>
</html>

<div class="preloader" id="preloader" aria-hidden="true">
  <div class="text-center">
    <img class="preloader__icon" src="assets/images/brand/favicon.png" alt="" width="48" height="48" id="preloaderIcon">
    <div class="preloader__mark" id="preloaderMark"><span>KIARA</span></div>
    <div class="preloader__line" id="preloaderLine"></div>
  </div>
</div>
<script>
/* Phase 3: never block mobile LCP with the theatrical preloader */
(function () {
  var p = document.getElementById('preloader');
  if (!p) return;
  var skip = false;
  try { skip = sessionStorage.getItem('kiara-preloader') === '1'; } catch (e) {}
  if (skip || window.matchMedia('(max-width: 991.98px)').matches) {
    p.classList.add('is-done');
    try { sessionStorage.setItem('kiara-preloader', '1'); } catch (e) {}
  }
})();
</script>

<div class="cursor" id="cursor" aria-hidden="true"></div>

<header class="site-header" id="siteHeader">
  <div class="site-header__inner">
    <div class="site-header__left">
      <a class="brand brand--kiara" href="#top" aria-label="Pranathi Kiara">
        <img src="assets/images/brand/kiara-logo.png" alt="Kiara" width="190" height="54" onerror="this.style.display='none'">
      </a>
    </div>

    <nav class="nav-kiara" id="primaryNav" aria-label="Primary">
      <a class="nav-link-kiara" href="#top">Home</a>
      <a class="nav-link-kiara" href="#story">About</a>
      <a class="nav-link-kiara" href="#trust">Why Kiara</a>
      <a class="nav-link-kiara" href="#floor-plans">Floor Plans</a>
      <a class="nav-link-kiara" href="#amenities">Amenities</a>
      <a class="nav-link-kiara" href="#location">Location</a>
      <a class="nav-link-kiara" href="#specs">Specifications</a>
      <a class="nav-link-kiara" href="#progress">Construction</a>
      <a class="nav-link-kiara" href="#faq">FAQs</a>
      <a class="nav-link-kiara" href="#contact">Reach Us</a>
      <a class="nav-link-kiara nav-link-kiara--mobile-only" href="tel:918977526002">Call Sales</a>
    </nav>

    <div class="site-header__right">
      <a class="brand brand--pranathi" href="https://www.pranathiconstructions.com/" target="_blank" rel="noopener noreferrer" aria-label="Pranathi Constructions">
        <img src="assets/images/brand/pranathi-logo.webp" alt="Pranathi Constructions" width="190" height="54">
      </a>
      <button type="button" class="nav-toggle" id="navToggle" aria-label="Open menu" aria-controls="primaryNav" aria-expanded="false">
        <span class="nav-toggle__bar" aria-hidden="true"></span>
        <span class="nav-toggle__bar" aria-hidden="true"></span>
        <span class="nav-toggle__bar" aria-hidden="true"></span>
      </button>
    </div>
  </div>
</header>
<div class="site-header-offset" aria-hidden="true"></div>

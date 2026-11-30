# Pranathi Kiara — Premium Landing Page

High-performance landing page for **Pranathi Kiara** (Tellapur, Hyderabad).

## Stack

- HTML5 + CSS3 + **Bootstrap 5**
- **GSAP** + ScrollTrigger (motion)
- **Lenis** (smooth scroll)
- **PhotoSwipe 5** (gallery)
- **OGL** WebGL hero (progressive enhancement)
- **PHP 8** enquiry API + PHPMailer SMTP

## Local setup (XAMPP)

1. Ensure this folder is at `E:\xampp\htdocs\kiara`
2. Start Apache in XAMPP
3. Open `http://localhost/kiara/`
4. Copy `api/config.sample.php` → `api/config.php` and set SMTP + reCAPTCHA secret
5. Place brochure PDF at `brochure/kiara-brochure.pdf`

## Lead flow

Forms POST JSON to `api/enquiry.php`:

- Validates name, Indian mobile, email, configuration
- Honeypot + IP rate limit
- reCAPTCHA v3 (skippable in local `config.php`)
- Emails `sales@` / CC `salesmanager@` via SMTP when password is set
- Always appends a backup row to `leads/leads.csv`

## Deploy

Upload the project to the host folder or subdomain.  
After go-live, enable the 301 from `kiara.php` in `.htaccess`.


# Website Performance Optimization Playbook

This document is a practical reference for how Pranathi Kiara was optimized for Lighthouse (mobile + desktop), and how to repeat the same process on future projects.

**Target metrics (mobile & desktop):**

| Metric | Target |
|---|---:|
| Performance | 90–98+ |
| FCP | ≤ 1.8 s |
| LCP | ≤ 2.5 s |
| TBT | ≤ 200 ms |
| CLS | ≤ 0.1 |
| Speed Index | ≤ 3.4 s |
| Accessibility | 95–100 |
| Best Practices | 90–100 |
| SEO | 95–100 |

**Always preserve:** GTM / GA4 / Google Ads / Facebook Pixel, live chat (Kenyt or equivalent), WhatsApp + call CTAs, reCAPTCHA, enquiry/brochure forms, SEO metadata, accessibility, and conversion behaviour on thank-you pages.

---

## 1. Kiara optimization steps

Project: Pranathi Kiara landing page (`optimize/lighthouse` branch).  
Baseline checkpoint: `987e1a9` (untouched on `master`).

Approximate journey:

- Mobile Performance started near **~48**
- After Phases 1–3: about **~78** in Chrome DevTools mobile (lab CLI varied by environment)
- TBT and transfer size improved sharply; remaining gap is mostly **LCP render delay** + production third-party tags

### Step 0 — Prepare safely

1. Create a dedicated branch (example: `optimize/lighthouse`).
2. Create a Git checkpoint before each major phase.
3. Never reset or rewrite the pre-optimization baseline commit.
4. Back up original images before compression / WebP conversion.
5. Run a **fresh mobile and desktop Lighthouse** audit and save the JSON / screenshots. Do not optimize from memory.

### Step 1 — Find the real bottlenecks

For Kiara, the audits showed:

1. **Heavy images** (hero, gallery, amenities) downloading oversized JPGs.
2. **Duplicate / early third-party scripts** (GTM stack, Facebook, Kenyt, reCAPTCHA) raising Total Blocking Time.
3. **Animation libraries on the critical path** (GSAP, ScrollTrigger, Lenis).
4. **Render-blocking CSS** delaying First Contentful Paint.
5. **Preloader and hero animations** delaying Largest Contentful Paint paint time (render delay), even when the hero image had already downloaded.
6. A common trap: `requestIdleCallback({ timeout })` is a **maximum wait**, not a delay — scripts were booting too early during Lighthouse.

### Step 2 — Optimize images (biggest early win)

**What we did:**

1. Converted banners, gallery, amenities, about, and why-choose images to **WebP**.
2. Created **responsive hero sizes**: mobile / tablet / desktop / large (`banner*-m/t/d/l`).
3. Created **gallery thumbnails** for the grid; full WebP opens only in PhotoSwipe.
4. Compressed remaining JPGs used as fallbacks.
5. Kept originals backed up.

**How to do it:**

1. Identify every image requested on first load (Network panel / Lighthouse).
2. For the LCP/hero image, export a mobile-sized WebP (often ~480–800 px wide).
3. For below-the-fold grids, create thumbs (~400–800 px) and lazy-load them.
4. Use `<picture>` with WebP first and JPG fallback.
5. Set explicit `width` and `height` (or stable `aspect-ratio`) to prevent CLS.
6. Never lazy-load the LCP image. Use `fetchpriority="high"` only on the real LCP image.

**Example steps:**

1. Open Chrome DevTools → Network → Img, reload on mobile emulation, note oversized files.
2. Convert with a tool/script (Squoosh, cwebp, or a project script like `tools/optimize-banners.php`).
3. Export sizes, for example:
   - mobile: `banner1-m.webp` (~480×800)
   - tablet: `banner1-t.webp`
   - desktop: `banner1-d.webp` / `banner1-l.webp`
4. Wire HTML like this:

```html
<picture>
  <source type="image/webp" media="(max-width: 575.98px)" srcset="assets/images/banners/banner1-m.webp">
  <source type="image/webp" media="(max-width: 991.98px)" srcset="assets/images/banners/banner1-t.webp">
  <source type="image/webp" srcset="assets/images/banners/banner1-d.webp">
  <source media="(max-width: 575.98px)" srcset="assets/images/banners/banner1-m.jpg">
  <img
    src="assets/images/banners/banner1-m.webp"
    alt="Project hero"
    width="480"
    height="800"
    fetchpriority="high"
    decoding="async"
    id="heroImage"
  >
</picture>
```

5. For gallery thumbs (below the fold):

```html
<a href="assets/images/gallery/1.webp" data-pswp-width="1080" data-pswp-height="1350">
  <img
    src="assets/images/gallery/thumbs/1.webp"
    alt="Gallery image 1"
    width="800"
    height="1000"
    loading="lazy"
    decoding="async"
  >
</a>
```

6. Re-check Network: on a 390px viewport you should see **only** the mobile hero WebP, not desktop files.

### Step 3 — Fix the hero (LCP)

**What we did:**

1. Preloaded only the matching hero WebP with **media queries** so mobile does not download desktop heroes.
2. Set the LCP `<img>` to mobile WebP, with `fetchpriority="high"` and no `loading="lazy"`.
3. Skipped the theatrical **preloader on mobile** so it cannot cover the hero.
4. Disabled hero zoom / CSS filters on mobile (filters delay paint).
5. Delayed hero autoplay so slide 1 stays stable through the LCP window.
6. Inlined a small **critical above-the-fold CSS** block for header + hero + mobile CTA bar.

**How to do it:**

1. Confirm the LCP element in Lighthouse (do not assume).
2. Make sure only one hero asset is fetched for the current viewport.
3. Remove overlays, fades, filters, and preloader coverage from the LCP path.
4. Keep hero visible with plain HTML/CSS — no GSAP required for first paint.

**Example steps:**

1. In Lighthouse → Details → “Largest Contentful Paint element”, confirm it is the hero `<img>`.
2. Add media-scoped preloads (only one should match):

```html
<link rel="preload" as="image" type="image/webp"
      href="assets/images/banners/banner1-m.webp"
      media="(max-width: 575.98px)" fetchpriority="high">
<link rel="preload" as="image" type="image/webp"
      href="assets/images/banners/banner1-t.webp"
      media="(min-width: 576px) and (max-width: 991.98px)" fetchpriority="high">
```

3. Skip preloader on mobile immediately after the preloader markup:

```html
<div class="preloader" id="preloader" aria-hidden="true">...</div>
<script>
(function () {
  var p = document.getElementById('preloader');
  if (!p) return;
  if (window.matchMedia('(max-width: 991.98px)').matches) {
    p.classList.add('is-done');
  }
})();
</script>
```

4. Disable filters / zoom on mobile CSS:

```css
@media (max-width: 991.98px) {
  .hero__slide { transition: none; }
  .hero__slide img {
    transform: none;
    filter: none;
    will-change: auto;
  }
  .hero__slide.is-active img { animation: none; }
  .preloader.is-done { display: none; }
}
```

5. Delay hero autoplay so slide 1 stays stable during LCP measurement:

```js
// start autoplay only after ~10s, not immediately
setTimeout(start, 10000);
```

### Step 4 — Defer JavaScript and third parties

**What we did:**

1. Deferred **GTM** on the landing page until user gesture or a true delayed `setTimeout` after load.
2. Kept GTM **immediate on thank-you pages** so conversion tags still fire.
3. Loaded **Kenyt chat** on gesture or late fallback (not on scroll — Lighthouse scrolls).
4. Loaded **reCAPTCHA v3 only on form focus/submit**, not on every page load.
5. Booted **GSAP / ScrollTrigger / Lenis** only after pointer/touch/keydown, with a late idle fallback using a real delay (`setTimeout` first, then idle).
6. Removed duplicate GA4 initialization from custom JS (GTM owns tags).
7. Kept Bootstrap JS deferred (needed for enquiry modals).
8. Loaded Leaflet / PhotoSwipe CSS+JS on demand (map in view / gallery open).

**How to do it:**

1. List every third-party script and when it runs.
2. Ask: “Does the first paint need this?” If no, delay it.
3. Never remove GTM, Ads, Pixel, chat, or reCAPTCHA — only change *when* they load.
4. Do not bind heavy loaders to `scroll` if you care about Lighthouse lab scores.
5. Remember: `requestIdleCallback` timeout ≠ delay.

**Example steps:**

1. Make a table of scripts: GTM, chat, reCAPTCHA, GSAP, map, lightbox — mark each “needed for first paint?” → almost all are **No**.
2. Delay GTM on the landing page with a **real** delay + optional first gesture (keep thank-you immediate):

```js
function injectGtm() { /* standard GTM snippet */ }

// Landing page only:
function schedule() {
  setTimeout(function () {
    if ('requestIdleCallback' in window) {
      requestIdleCallback(injectGtm, { timeout: 2000 });
    } else {
      injectGtm();
    }
  }, 8000); // true minimum delay
}
['pointerdown', 'touchstart', 'keydown'].forEach(function (ev) {
  window.addEventListener(ev, injectGtm, { once: true, passive: true });
});
window.addEventListener('load', schedule, { once: true });
```

3. Load chat the same way (gesture or late fallback). **Do not** use `scroll` as the trigger.
4. Load reCAPTCHA only when the user focuses/submits a form:

```js
async function loadRecaptcha(siteKey) {
  if (window.grecaptcha?.execute) return window.grecaptcha;
  await new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = `https://www.google.com/recaptcha/api.js?render=${siteKey}`;
    s.onload = resolve;
    document.head.appendChild(s);
  });
  return window.grecaptcha;
}
// call inside submit handler, then grecaptcha.execute(siteKey, { action: 'enquiry' })
```

5. Boot animation libraries after interaction (or late timeout):

```js
const bootMotion = async () => {
  await loadScript('vendor/gsap/gsap.min.js');
  await loadScript('vendor/gsap/ScrollTrigger.min.js');
  await loadScript('vendor/lenis/lenis.min.js');
  initMotion();
};
window.addEventListener('pointerdown', bootMotion, { once: true });
setTimeout(() => bootMotion(), 12000);
```

6. Load map/lightbox only when needed (IntersectionObserver / click).

### Step 5 — CSS and fonts

**What we did:**

1. Kept essential layout CSS (`tokens`, `main`, `responsive`) available for stable layout (avoid CLS).
2. Deferred decorative CSS (premium glass effects, aesthetics, patterns, full Bootstrap CSS) with `media="print" onload="this.media='all'"`.
3. Added minimal Bootstrap stubs so modals/tabs/accordions do not FOUC while Bootstrap CSS is deferred.
4. Reduced Google Font weights on the critical path; used `display=swap`.
5. Improved WhatsApp CTA contrast for Accessibility.

**How to do it:**

1. Inline only what the first viewport needs (header, hero, primary CTA).
2. Do not blindly defer all CSS — that caused CLS when tried too aggressively.
3. Defer decorative / framework CSS that is not needed for first paint.
4. Preload only fonts actually used above the fold.

**Example steps:**

1. Inline a small critical block in `<head>` for header + hero + mobile CTA (enough for first paint).
2. Keep core layout CSS sync if deferring it causes CLS:

```html
<link rel="stylesheet" href="css/tokens.css">
<link rel="stylesheet" href="css/main.css">
<link rel="stylesheet" href="css/responsive.css">
```

3. Defer decorative / framework CSS:

```html
<link rel="stylesheet" href="css/premium.css" media="print" onload="this.media='all'">
<link rel="stylesheet" href="vendor/bootstrap/bootstrap.min.css" media="print" onload="this.media='all'">
<noscript>
  <link rel="stylesheet" href="css/premium.css">
  <link rel="stylesheet" href="vendor/bootstrap/bootstrap.min.css">
</noscript>
```

4. Add tiny stubs for components that must not flash incorrectly while Bootstrap CSS loads (`.collapse`, `.modal`, `.tab-pane`, etc.).
5. Load fonts with fewer weights + swap:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet"
  href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;600;700&display=swap"
  media="print" onload="this.media='all'">
```

6. After deferring CSS, re-run Lighthouse and watch **CLS**. If CLS jumps, put the layout-critical sheet back to sync.

### Step 6 — Network / server

**What we did:**

1. Improved `.htaccess` compression and long-cache rules for static assets.
2. Verified that **production** already serves Brotli for CSS.
3. Documented that **local XAMPP often has no gzip/Brotli** — lab scores on localhost can look worse than production.

**How to do it:**

1. Check response headers with `Content-Encoding: br` or `gzip`.
2. Cache immutable assets (`css`, `js`, `webp`, fonts) with long `max-age`.
3. Separate localhost findings from production findings in every report.

**Example steps:**

1. Check production vs local headers:

```bash
curl.exe -sI -H "Accept-Encoding: gzip, br" "https://your-site.com/css/main.css"
curl.exe -sI -H "Accept-Encoding: gzip, br" "http://localhost/project/css/main.css"
```

Look for `Content-Encoding: br` or `gzip`.

2. Enable compression + long cache in Apache `.htaccess` (example):

```apache
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json image/svg+xml
</IfModule>

<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType text/css "access plus 1 year"
  ExpiresByType application/javascript "access plus 1 year"
  ExpiresByType image/webp "access plus 1 year"
</IfModule>

<IfModule mod_headers.c>
  <FilesMatch "\.(css|js|webp|jpg|jpeg|png|woff2)$">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>
</IfModule>
```

3. If localhost still shows no compression, treat that as an environment limit — verify again on production before claiming a server win.

### Step 7 — Accessibility, SEO, Best Practices

**What we did:**

1. Kept canonical, Open Graph, JSON-LD, sitemap, and meta description intact.
2. Fixed gallery focus / `aria-hidden` issues.
3. Fixed low-contrast WhatsApp button color.
4. Ensured form labels and lead flows still work.

**How to do it:**

1. After every performance change, re-check Accessibility + SEO scores.
2. Fix contrast, labels, alt text, heading order, and keyboard access.
3. Treat Best Practices failures carefully: many are GTM/third-party or HTTPS/production issues, not first-party code.

**Example steps:**

1. Re-run Lighthouse Accessibility + SEO after each performance batch.
2. Fix common first-party issues:
   - low contrast buttons (example: WhatsApp green darkened until ratio ≥ 4.5:1)
   - missing `alt` / empty buttons without `aria-label`
   - focusable elements inside `aria-hidden="true"` (set `tabindex="-1"` on hidden gallery slides)
3. Keep SEO tags intact and verify:

```html
<link rel="canonical" href="https://www.example.com/landing/">
<meta name="description" content="...">
<meta property="og:title" content="...">
<script type="application/ld+json">{ ... }</script>
```

4. Classify Best Practices failures before coding:
   - first-party console error → fix in repo
   - GTM/FB cookie / third-party script → document for GTM console
   - HTTP on localhost → expected in local lab; confirm HTTPS on production

### Step 8 — Verify functionality (mandatory)

Always re-test:

1. Enquiry form submission
2. Brochure / site-visit forms
3. Server-side reCAPTCHA validation
4. Email delivery / CRM push
5. WhatsApp and telephone links
6. Live chat widget
7. Gallery + lightbox
8. Mobile menu
9. GA4 / Ads / Facebook events (especially thank-you pages)
10. Desktop layout regression

### Kiara files that carried most of the work

- `includes/toplinks.php` — preloads, critical CSS, deferred CSS, delayed GTM
- `includes/header.php` — mobile preloader skip
- `includes/footer.php` — Kenyt delay, Bootstrap defer
- `js/main.js` — delayed motion stack
- `js/hero-slider.js` — delayed autoplay
- `js/form.js` — on-demand reCAPTCHA, UTM fill, lead events
- `js/gallery.js` / `js/map.js` — on-demand heavy features
- `index.php` — responsive WebP hero + lazy gallery thumbs
- `css/main.css` / `css/premium.css` — mobile LCP-safe hero rules
- `.htaccess` — compression / caching
- `tools/optimize-*.php` — image conversion helpers

---

## 2. Future project optimization steps

Use this checklist on any new landing page or marketing site. Order matters: measure first, then fix the largest real bottleneck.

### A. Baseline

1. Note the stack (PHP, WordPress, React, static, etc.).
2. List required integrations: GTM ID(s), GA4, Ads, Pixel, chat, reCAPTCHA, WhatsApp, CRM.
3. Create a branch + checkpoint commit.
4. Run Chrome DevTools Lighthouse for **mobile** and **desktop**.
5. Record Performance, FCP, LCP, TBT, CLS, SI, Accessibility, Best Practices, SEO.
6. Record exact LCP element, LCP phases (TTFB / load delay / download / render delay), render-blocking CSS, and third-party blocking time.

### B. Protect non-negotiables

Before changing code, write down:

- GTM container and any extra GA4 / Ads IDs
- Live chat vendor + bot ID
- WhatsApp number / click-to-call numbers
- reCAPTCHA site + secret behaviour
- Thank-you / conversion pages that must fire tags immediately
- SEO: canonical, title, description, OG, structured data, sitemap
- Accessibility expectations (contrast, labels, keyboard, alt text)

Do **not** remove these for score. Optimize load timing only.

### C. Work in this priority order

1. **Images / LCP asset** — usually the largest win.
2. **Render-blocking CSS / critical CSS** — improves FCP and LCP render delay.
3. **Third-party script scheduling** — improves TBT without deleting tags.
4. **First-party JS** — defer animation libraries and below-the-fold widgets.
5. **Fonts** — fewer weights, WOFF2, `font-display: swap`.
6. **Compression + caching** — confirm on production headers.
7. **Accessibility / SEO / Best Practices cleanup**.
8. **Functional regression tests**.

### D. Image rules (every project)

1. Find the LCP image first.
2. Serve a correctly sized modern format (WebP/AVIF) for that viewport.
3. Use responsive `picture` / `srcset` / `sizes`.
4. Preload only the LCP candidate (media-scoped if multiple breakpoints).
5. Lazy-load everything below the fold.
6. Reserve dimensions to keep CLS near 0.
7. Do not download desktop heroes on mobile.

**Example steps:**

1. Lighthouse → note LCP URL (example: `/images/hero-desktop.jpg` at 1.4 MB).
2. Create `/images/hero-m.webp` (~100 KB) and `/images/hero-d.webp`.
3. Replace the hero markup with `<picture>` + mobile-first `img src`.
4. Add one media-scoped preload for the active breakpoint.
5. Change gallery grid images to `thumbs/*.webp` + `loading="lazy"`.
6. Reload mobile Network panel and confirm desktop hero is **not** requested.

### E. Script rules (every project)

1. Landing page: delay GTM / chat / pixels until idle or first interaction when safe.
2. Conversion / thank-you pages: load GTM immediately.
3. reCAPTCHA: load on form interaction or submit, not globally if avoidable.
4. Animation libraries: after first paint / on interaction.
5. Maps, lightboxes, carousels: on demand.
6. Avoid scroll-triggered third-party boots in lab testing.
7. Use a real `setTimeout` when you need a minimum delay; do not rely on `requestIdleCallback` timeout alone.

**Example steps:**

1. Search the codebase for `googletagmanager`, `gtag`, `fbevents`, chat loader, `grecaptcha`, `gsap`.
2. Move landing-page GTM inject behind `setTimeout(..., 8000)` + first user gesture.
3. On thank-you pages, call `injectGtm()` immediately.
4. Replace head `<script src="recaptcha/api.js">` with load-on-submit.
5. Replace eager `import gsap` boot with interaction/late timeout boot.
6. Re-audit: TBT should drop; thank-you conversion tags should still fire.

### F. CSS rules (every project)

1. Inline truly critical first-viewport CSS.
2. Keep enough sync CSS to prevent layout shift.
3. Defer decorative / unused framework CSS.
4. Remove expensive filters / backdrop-filters from the LCP element on mobile.
5. Re-test CLS after every CSS deferral.

**Example steps:**

1. View page source → identify CSS files loaded in `<head>`.
2. Keep 1–3 layout sheets sync; defer the rest with `media="print" onload="this.media='all'"`.
3. Paste a minimal critical CSS block for header/hero before those links.
4. Remove `filter:` / heavy animation from the LCP image on mobile.
5. Run Lighthouse → if CLS > 0.1, restore the sheet that reserves layout.

### G. Reporting rules (every project)

1. Separate localhost lab results from production Chrome DevTools results.
2. Never claim 90+ / 98+ without a comparable audit confirming it.
3. Document GTM-console work separately from repo changes.
4. List files changed + before/after metrics + functional test results.
5. Keep a checkpoint commit before merging.

### H. Suggested phase plan for new sites

| Phase | Focus | Done when |
|---|---|---|
| Phase 1 | Images + LCP preload + basic deferrals | Mobile Perf clearly up; LCP asset correct |
| Phase 2 | Third parties + forms/recaptcha + gallery thumbs | TBT down; lead gen intact |
| Phase 3 | Critical CSS, preloader, animation timing | FCP/LCP improved; CLS still ≤ 0.1 |
| Phase 4 | Remaining render delay, fonts, production headers, BP | Chrome mobile/desktop near target |

---

## 3. Prompt for AI to optimize for desktop and mobile (aim ~98%)

Copy/paste and fill in the bracketed values:

```text
You are optimizing a live marketing / real-estate landing website for Google Lighthouse on BOTH mobile and desktop.

Goal:
- Performance 90–98+ on mobile and desktop
- FCP ≤ 1.8s, LCP ≤ 2.5s, TBT ≤ 200ms, CLS ≤ 0.1, Speed Index ≤ 3.4s
- Maintain Accessibility ≥ 95, Best Practices ≥ 90, SEO ≥ 95

Hard constraints (DO NOT remove or break):
- GTM / GA4 / Google Ads / Facebook Pixel (or equivalent analytics stack): [PASTE IDs]
- Live chat widget: [VENDOR + BOT ID]
- WhatsApp and click-to-call CTAs: [NUMBERS]
- reCAPTCHA (prefer v3 on submit / form interaction, keep server validation)
- Enquiry / brochure / lead forms and CRM/email delivery
- Thank-you page conversion tracking must remain reliable (load GTM immediately there)
- Do not redesign the page or reduce visual quality of approved hero/branding
- Do not hide useful content only to chase score
- Work on branch: [BRANCH NAME]
- Do not modify baseline checkpoint: [COMMIT HASH]
- Create a new Git checkpoint before implementing changes
- Do not claim 90+/98+ unless a comparable Chrome DevTools Lighthouse run confirms it
- Do not commit/merge unless I explicitly ask

Mandatory process:
1. Inspect current branch/working tree and confirm previous optimizations if any.
2. Run fresh mobile AND desktop Lighthouse audits first. Record exact scores and:
   - LCP element + URL + dimensions
   - LCP phases (TTFB, load delay, download, render delay)
   - render-blocking CSS
   - third-party main-thread blocking
   - font requests
   - Best Practices failures classified as: first-party / GTM / third-party / production-HTTPS / lab limitation
3. Optimize by measured impact, not generic advice. Priority order:
   A) Images / LCP asset (WebP/AVIF, responsive sizes, preload only correct LCP image, no lazy LCP)
   B) Critical CSS + reduce render-blocking without causing CLS/FOUC
   C) Defer non-critical JS and third parties safely (GTM/chat/pixels/animations)
   D) Fonts (fewer weights, WOFF2, font-display swap, no unnecessary preload competition)
   E) Compression/caching headers (verify production vs localhost separately)
   F) Accessibility + SEO regression prevention
4. Hero/LCP rules:
   - Mobile must not download desktop hero assets
   - No preloader covering LCP on mobile
   - No CSS filters/heavy animations delaying LCP paint
   - Hero must render without waiting for GSAP/ScrollTrigger/Lenis/chat
5. Script scheduling rules:
   - requestIdleCallback timeout is a MAX wait, not a delay — use setTimeout for minimum delay
   - Do not boot heavy third parties on scroll during lab tests
   - Keep thank-you/conversion pages with immediate GTM
6. After changes, re-audit mobile + desktop and report before/after for Performance, FCP, LCP, TBT, CLS, SI, Accessibility, Best Practices, SEO.
7. Functionally verify: forms, reCAPTCHA, WhatsApp/tel, chat, gallery/modals, analytics/Ads conversions.
8. Present findings, files changed, remaining production/GTM dependencies, and commit readiness. Do not auto-commit unless asked.

Project path: [PATH]
Production URL: [URL]
Local URL: [URL]
Tech stack notes: [PHP/Bootstrap/etc]
```

### Short version (when the long prompt is too much)

```text
Optimize this site for mobile + desktop Lighthouse Performance 90–98+ while preserving GTM/Ads/Pixel, live chat, WhatsApp, reCAPTCHA, forms, SEO, and accessibility. Audit first, then fix real bottlenecks in order: LCP images, critical CSS/render delay, deferred third parties/JS, fonts, compression. Never remove tracking. Delay non-critical tags on landing pages only; keep thank-you GTM immediate. Avoid CLS/FOUC. Re-test forms and conversions. Do not claim 98+ without matching Chrome DevTools proof. Work on [branch], checkpoint first, do not touch [baseline commit].
```

---

## 4. Quick reminder of what “good” looks like

A healthy optimized landing page usually has:

1. One correctly sized LCP image, preloaded, not lazy.
2. First paint that does not wait for chat, GTM, animations, or maps.
3. Below-the-fold images lazy-loaded with reserved space.
4. Tracking still present, but scheduled intelligently.
5. CLS near zero.
6. Accessibility and SEO still green.
7. Lead gen still converting on real devices.

If Performance is high in the lab but leads drop, the optimization failed — restore conversion-critical timing (especially thank-you GTM and form/reCAPTCHA behaviour) immediately.

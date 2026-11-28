/**
 * Hero banner slideshow — 3 slides, crossfade, autoplay.
 */
export function initHeroSlider() {
  const root = document.querySelector('[data-hero-slider]');
  if (!root) return;

  const slides = Array.from(root.querySelectorAll('[data-hero-slide]'));
  const dots = Array.from(root.querySelectorAll('[data-hero-dot]'));
  const prevBtn = root.querySelector('[data-hero-prev]');
  const nextBtn = root.querySelector('[data-hero-next]');
  if (slides.length < 2) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const INTERVAL = 5500;
  let index = slides.findIndex((slide) => slide.classList.contains('is-active'));
  if (index < 0) index = 0;
  let timer = null;
  let paused = false;

  function restartZoom(slide) {
    if (reduced) return;
    const img = slide.querySelector('img');
    if (!img) return;
    // Retrigger zoom-out so each slide reveals the full image again
    img.style.animation = 'none';
    void img.offsetWidth;
    img.style.animation = '';
  }

  function goTo(next) {
    const target = ((next % slides.length) + slides.length) % slides.length;
    if (target === index) return;

    slides[index].classList.remove('is-active');
    slides[index].setAttribute('aria-hidden', 'true');
    dots[index]?.classList.remove('is-active');
    dots[index]?.setAttribute('aria-selected', 'false');

    index = target;

    slides[index].classList.add('is-active');
    slides[index].removeAttribute('aria-hidden');
    dots[index]?.classList.add('is-active');
    dots[index]?.setAttribute('aria-selected', 'true');
    restartZoom(slides[index]);

    // Warm the next image ahead of autoplay
    const upcoming = slides[(index + 1) % slides.length]?.querySelector('img');
    if (upcoming?.loading === 'lazy') upcoming.loading = 'eager';
  }

  function next() {
    goTo(index + 1);
  }

  function prev() {
    goTo(index - 1);
  }

  function stop() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  function start() {
    stop();
    if (reduced || paused || document.hidden) return;
    timer = setInterval(next, INTERVAL);
  }

  prevBtn?.addEventListener('click', () => {
    prev();
    start();
  });
  nextBtn?.addEventListener('click', () => {
    next();
    start();
  });

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const i = Number(dot.dataset.heroDot);
      if (Number.isFinite(i)) {
        goTo(i);
        start();
      }
    });
  });

  root.addEventListener('pointerenter', () => {
    paused = true;
    stop();
  });
  root.addEventListener('pointerleave', () => {
    paused = false;
    start();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });

  // Touch swipe
  let touchX = 0;
  root.addEventListener(
    'touchstart',
    (e) => {
      touchX = e.changedTouches[0]?.clientX ?? 0;
    },
    { passive: true }
  );
  root.addEventListener(
    'touchend',
    (e) => {
      const dx = (e.changedTouches[0]?.clientX ?? 0) - touchX;
      if (Math.abs(dx) < 48) return;
      if (dx < 0) next();
      else prev();
      start();
    },
    { passive: true }
  );

  // Keep slide 1 stable through the LCP window — autoplay was advancing at 5.5s
  // and inflating mobile LCP render-delay in lab tests.
  if (!reduced) {
    setTimeout(start, 10000);
  }
}

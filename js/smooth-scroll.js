function updateHash(hash) {
  if (!hash || hash === '#') return;
  try {
    if (window.history?.pushState) {
      window.history.pushState(null, '', hash);
    } else {
      window.location.hash = hash;
    }
  } catch (_) {
    /* ignore */
  }
}

export function initSmoothScroll() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const narrow = window.matchMedia('(max-width: 991.98px)').matches;

  // Prefer native scroll on touch / tablet for better cross-browser feel
  if (reduced || typeof Lenis === 'undefined' || coarse || narrow) {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (event) => {
        const hash = anchor.getAttribute('href');
        if (!hash || hash === '#') return;
        const scrollTarget =
          hash === '#masterplan'
            ? document.getElementById('floor-plans')
            : document.querySelector(hash);
        if (!scrollTarget) return;
        event.preventDefault();
        const header = document.getElementById('siteHeader');
        const offset = (header?.offsetHeight || 72) + 8;
        const top = scrollTarget.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
        updateHash(hash);
      });
    });
    return null;
  }

  const lenis = new Lenis({
    duration: 1.1,
    smoothWheel: true,
    touchMultiplier: 1.4,
    // Let overflow:auto panels (e.g. location landmarks) scroll with the wheel
    allowNestedScroll: true,
    prevent: (node) =>
      Boolean(
        node?.closest?.(
          '[data-lenis-prevent],[data-lenis-prevent-wheel],.location-list,.pswp'
        )
      ),
  });

  lenis.on('scroll', () => {
    if (window.ScrollTrigger) ScrollTrigger.update();
  });

  if (typeof gsap !== 'undefined') {
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  } else {
    const raf = (time) => {
      lenis.raf(time);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#') return;
      const target =
        hash === '#masterplan'
          ? document.getElementById('floor-plans')
          : document.querySelector(hash);
      if (!target) return;
      event.preventDefault();
      const header = document.getElementById('siteHeader');
      const offset = -((header?.offsetHeight || 72) + 8);
      lenis.scrollTo(target, { offset });
      updateHash(hash);
    });
  });

  return lenis;
}

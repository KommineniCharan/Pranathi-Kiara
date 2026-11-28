export function initMotion() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Preloader
  const preloader = document.getElementById('preloader');
  const seen = sessionStorage.getItem('kiara-preloader') === '1';
  if (preloader) {
    if (reduced || seen) {
      preloader.classList.add('is-done');
    } else {
      const tl = gsap.timeline({
        onComplete: () => {
          preloader.classList.add('is-done');
          sessionStorage.setItem('kiara-preloader', '1');
        },
      });
      tl.to('#preloaderIcon', { opacity: 1, scale: 1, duration: 0.55, ease: 'expo.out' })
        .to('#preloaderMark span', { y: 0, duration: 0.7, ease: 'expo.out' }, '-=0.25')
        .to('#preloaderLine', { width: 72, duration: 0.5, ease: 'expo.out' }, '-=0.2')
        .to(preloader, { autoAlpha: 0, duration: 0.45, ease: 'power2.out' }, '+=0.15');
    }
  }

  // Header state
  const header = document.getElementById('siteHeader');
  ScrollTrigger.create({
    start: 40,
    onUpdate: (self) => {
      header?.classList.toggle('is-scrolled', self.scroll() > 40);
    },
  });

  if (reduced) {
    document.querySelectorAll('.will-animate, .clip-reveal, .reveal-line > span').forEach((el) => {
      el.style.opacity = '1';
      el.style.transform = 'none';
      el.style.clipPath = 'none';
    });
    return;
  }

  // Generic reveals
  document.querySelectorAll('.will-animate').forEach((el) => {
    if (el.closest('.hero')) return;
    gsap.to(el, {
      opacity: 1,
      y: 0,
      duration: 0.9,
      ease: 'expo.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
      },
    });
  });

  document.querySelectorAll('.clip-reveal').forEach((el) => {
    gsap.to(el, {
      clipPath: 'inset(0 0 0% 0)',
      duration: 1.2,
      ease: 'expo.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 80%',
      },
    });
    const img = el.querySelector('img');
    if (img) {
      gsap.to(img, {
        scale: 1,
        duration: 1.4,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 80%',
        },
      });
    }
  });

  // Counters
  document.querySelectorAll('[data-counter]').forEach((el) => {
    const end = parseFloat(el.dataset.value || '0');
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const obj = { val: 0 };
    ScrollTrigger.create({
      trigger: el,
      start: 'top 90%',
      once: true,
      onEnter: () => {
        gsap.to(obj, {
          val: end,
          duration: 1.4,
          ease: 'expo.out',
          onUpdate: () => {
            el.textContent = `${prefix}${obj.val.toFixed(decimals)}${suffix}`;
          },
        });
      },
    });
  });

  // Section index fade-in
  document.querySelectorAll('.section-index').forEach((el) => {
    gsap.from(el, {
      autoAlpha: 0,
      x: 40,
      duration: 1.1,
      ease: 'expo.out',
      scrollTrigger: {
        trigger: el.closest('section') || el,
        start: 'top 70%',
      },
    });
  });

  // Magnetic buttons
  if (window.matchMedia('(pointer:fine)').matches) {
    document.querySelectorAll('.magnetic').forEach((btn) => {
      const strength = 18;
      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        gsap.to(btn, { x: x / strength, y: y / strength, duration: 0.35, ease: 'expo.out' });
      });
      btn.addEventListener('pointerleave', () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.55, ease: 'expo.out' });
      });
    });
  }

  // Custom cursor
  const cursor = document.getElementById('cursor');
  if (cursor && window.matchMedia('(pointer:fine)').matches) {
    window.addEventListener('pointermove', (e) => {
      cursor.classList.add('is-on');
      gsap.to(cursor, { x: e.clientX, y: e.clientY, duration: 0.18, ease: 'power3.out' });
    });
    document.querySelectorAll('a, button, .amenity-card, .gallery-slide a').forEach((el) => {
      el.addEventListener('pointerenter', () => cursor.classList.add('is-hover'));
      el.addEventListener('pointerleave', () => cursor.classList.remove('is-hover'));
    });
  }
}

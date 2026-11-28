export function initGallery() {
  initGallerySlider();
  initGalleryLightbox();
  initPlansLightbox();
  initProgressLightbox();
}

function loadPhotoSwipeCss() {
  if (document.querySelector('link[data-photoswipe-css]')) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'vendor/photoswipe/photoswipe.css';
    link.setAttribute('data-photoswipe-css', '1');
    link.onload = () => resolve();
    link.onerror = () => resolve();
    document.head.appendChild(link);
  });
}

function loadPhotoSwipe() {
  return loadPhotoSwipeCss().then(() =>
    Promise.all([
      import('../vendor/photoswipe/photoswipe-lightbox.esm.min.js'),
      import('../vendor/photoswipe/photoswipe.esm.min.js'),
    ]).then(([{ default: PhotoSwipeLightbox }, { default: PhotoSwipe }]) => ({
      PhotoSwipeLightbox,
      PhotoSwipe,
    })),
  );
}

function bindPhotoSwipeGallery(root, childrenSelector = 'a') {
  if (!root) return;

  let loading = null;
  root.addEventListener('click', async (event) => {
    const link = event.target.closest(childrenSelector);
    if (!link || !root.contains(link)) return;
    if (link.dataset.skipLightbox === 'true') return;
    event.preventDefault();

    if (!loading) {
      loading = loadPhotoSwipe().then(({ PhotoSwipeLightbox, PhotoSwipe }) => {
        const lightbox = new PhotoSwipeLightbox({
          gallery: root,
          children: childrenSelector,
          pswpModule: PhotoSwipe,
        });
        lightbox.init();
        return lightbox;
      });
    }

    const lightbox = await loading;
    const links = [...root.querySelectorAll(childrenSelector)].filter(
      (el) => el.dataset.skipLightbox !== 'true',
    );
    const index = links.indexOf(link);
    lightbox.loadAndOpen(Math.max(0, index));
  });
}

function initGallerySlider() {
  const root = document.querySelector('[data-gallery-slider]');
  if (!root) return;

  const viewport = root.querySelector('.gallery-slider__viewport');
  const track = root.querySelector('[data-gallery-track]');
  const slides = Array.from(root.querySelectorAll('[data-gallery-slide]'));
  const dots = Array.from(root.querySelectorAll('[data-gallery-dot]'));
  const prevBtn = root.querySelector('[data-gallery-prev]')
    || document.querySelector('[data-gallery-prev]');
  const nextBtn = root.querySelector('[data-gallery-next]')
    || document.querySelector('[data-gallery-next]');

  if (!viewport || !track || slides.length < 2) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const INTERVAL = 6000;
  let index = slides.findIndex((slide) => slide.classList.contains('is-active'));
  if (index < 0) index = 0;
  let timer = null;
  let paused = false;
  let animating = false;
  let touchStartX = 0;
  let touchDeltaX = 0;
  let touching = false;

  function slideWidth() {
    return viewport.getBoundingClientRect().width;
  }

  function syncSlideFocus(slide, enabled) {
    slide.querySelectorAll('a, button').forEach((el) => {
      if (enabled) el.removeAttribute('tabindex');
      else el.setAttribute('tabindex', '-1');
    });
  }

  function setActive(target) {
    slides[index].classList.remove('is-active');
    slides[index].setAttribute('aria-hidden', 'true');
    syncSlideFocus(slides[index], false);
    dots[index]?.classList.remove('is-active');
    dots[index]?.setAttribute('aria-selected', 'false');

    index = target;

    slides[index].classList.add('is-active');
    slides[index].removeAttribute('aria-hidden');
    syncSlideFocus(slides[index], true);
    dots[index]?.classList.add('is-active');
    dots[index]?.setAttribute('aria-selected', 'true');

    slides[index].querySelectorAll('img[loading="lazy"]').forEach((img) => {
      img.loading = 'eager';
    });
  }

  // Initial a11y: only the active slide's links are tabbable
  slides.forEach((slide, i) => {
    const on = i === index;
    if (!on) slide.setAttribute('aria-hidden', 'true');
    syncSlideFocus(slide, on);
  });

  function offsetFor(target) {
    return -(target * slideWidth());
  }

  function moveTo(target, { instant = false } = {}) {
    const x = offsetFor(target);

    if (instant || reduced) {
      track.classList.add('is-instant');
      track.style.transform = `translate3d(${x}px, 0, 0)`;
      void track.offsetWidth;
      track.classList.remove('is-instant');
      animating = false;
      return;
    }

    animating = true;
    track.style.transform = `translate3d(${x}px, 0, 0)`;
  }

  function onTransitionEnd(event) {
    if (event.target !== track || event.propertyName !== 'transform') return;
    animating = false;
  }

  function goTo(next, { forceInstant = false } = {}) {
    const target = ((next % slides.length) + slides.length) % slides.length;
    if (target === index) return;

    const last = slides.length - 1;
    const wrapping = (index === last && target === 0) || (index === 0 && target === last);

    setActive(target);
    moveTo(target, { instant: forceInstant || wrapping });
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
    if (reduced || paused || document.hidden || touching) return;
    timer = setInterval(next, INTERVAL);
  }

  moveTo(index, { instant: true });
  track.addEventListener('transitionend', onTransitionEnd);

  prevBtn?.addEventListener('click', () => {
    if (animating) return;
    prev();
    start();
  });
  nextBtn?.addEventListener('click', () => {
    if (animating) return;
    next();
    start();
  });

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const i = Number(dot.dataset.galleryDot);
      if (Number.isNaN(i) || animating) return;
      goTo(i);
      start();
    });
  });

  root.addEventListener('mouseenter', () => {
    paused = true;
    stop();
  });
  root.addEventListener('mouseleave', () => {
    paused = false;
    start();
  });
  root.addEventListener('focusin', () => {
    paused = true;
    stop();
  });
  root.addEventListener('focusout', (event) => {
    if (!root.contains(event.relatedTarget)) {
      paused = false;
      start();
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });

  window.addEventListener(
    'resize',
    () => {
      moveTo(index, { instant: true });
    },
    { passive: true },
  );

  root.addEventListener(
    'touchstart',
    (event) => {
      touching = true;
      touchStartX = event.changedTouches[0]?.clientX || 0;
      touchDeltaX = 0;
      stop();
      track.classList.add('is-instant');
    },
    { passive: true },
  );

  root.addEventListener(
    'touchmove',
    (event) => {
      if (!touching) return;
      const x = event.changedTouches[0]?.clientX || 0;
      touchDeltaX = x - touchStartX;
      const drag = Math.max(-slideWidth() * 0.35, Math.min(slideWidth() * 0.35, touchDeltaX));
      track.style.transform = `translate3d(${offsetFor(index) + drag}px, 0, 0)`;
    },
    { passive: true },
  );

  root.addEventListener(
    'touchend',
    () => {
      touching = false;
      track.classList.remove('is-instant');
      void track.offsetWidth;

      if (Math.abs(touchDeltaX) > 56) {
        if (touchDeltaX < 0) next();
        else prev();
      } else {
        moveTo(index);
      }
      start();
    },
    { passive: true },
  );

  start();
}

function initGalleryLightbox() {
  bindPhotoSwipeGallery(document.getElementById('galleryGrid'), 'a');
}

function initPlansLightbox() {
  bindPhotoSwipeGallery(document.getElementById('floorPlansLightbox'), 'a.plan-frame__link');
}

function initProgressLightbox() {
  document.querySelectorAll('[data-progress-lightbox]').forEach((grid) => {
    bindPhotoSwipeGallery(grid, 'a.progress-slides__link');
  });
}

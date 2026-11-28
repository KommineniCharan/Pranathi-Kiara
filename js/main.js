import { initSmoothScroll } from './smooth-scroll.js';
import { initMotion } from './motion.js';
import { initHeroSlider } from './hero-slider.js';
import { initWebGLHero } from './webgl-hero.js';
import { initForms } from './form.js';
import { initGallery } from './gallery.js';
import { initUI, initAnalytics } from './ui.js';
import { initLocationMap } from './map.js';

function whenReady(fn) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', fn, { once: true });
  } else {
    fn();
  }
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if ([...document.scripts].some((s) => s.src && s.src.includes(src))) {
      resolve();
      return;
    }
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.body.appendChild(s);
  });
}

async function loadMotionStack() {
  await loadScript('vendor/gsap/gsap.min.js');
  await loadScript('vendor/gsap/ScrollTrigger.min.js');
  await loadScript('vendor/lenis/lenis.min.js');
}

function dismissPreloaderFallback() {
  const preloader = document.getElementById('preloader');
  if (!preloader || preloader.classList.contains('is-done')) return;
  preloader.classList.add('is-done');
  try {
    sessionStorage.setItem('kiara-preloader', '1');
  } catch {
    /* ignore */
  }
}

function scheduleIdle(fn, timeoutMs) {
  if ('requestIdleCallback' in window) {
    requestIdleCallback(() => {
      fn();
    }, { timeout: timeoutMs });
  } else {
    setTimeout(fn, Math.min(timeoutMs, 1500));
  }
}

whenReady(() => {
  // Critical path: UI, hero, forms, gallery — do not wait on GSAP
  initUI();
  initHeroSlider();
  initForms();
  initGallery();
  initAnalytics();
  initLocationMap();

  // Ensure preloader never blocks LCP if motion stack is deferred
  setTimeout(dismissPreloaderFallback, 1400);

  const bootMotion = async () => {
    try {
      await loadMotionStack();
      initSmoothScroll();
      initMotion();
      initWebGLHero();
    } catch (err) {
      console.warn(err);
      dismissPreloaderFallback();
    }
  };

  const start = () => scheduleIdle(bootMotion, 2200);
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
});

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
    setTimeout(fn, Math.min(timeoutMs, 2000));
  }
}

whenReady(() => {
  // Never leave the preloader covering LCP (mobile already skipped inline)
  dismissPreloaderFallback();

  // Critical path — no animation libraries
  initUI();
  initHeroSlider();
  initForms();
  initGallery();
  initAnalytics();
  initLocationMap();

  let motionStarted = false;
  const bootMotion = async () => {
    if (motionStarted) return;
    motionStarted = true;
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

  // Motion: real user gestures only — do NOT bind scroll (Lighthouse scrolls and would boot GSAP mid-LCP)
  const onInteract = () => {
    bootMotion();
    window.removeEventListener('pointerdown', onInteract);
    window.removeEventListener('touchstart', onInteract);
    window.removeEventListener('keydown', onInteract);
  };
  window.addEventListener('pointerdown', onInteract, { once: true });
  window.addEventListener('touchstart', onInteract, { once: true, passive: true });
  window.addEventListener('keydown', onInteract, { once: true });

  // requestIdleCallback timeout is a MAX wait — use setTimeout for a true minimum delay
  const startLate = () => {
    setTimeout(() => scheduleIdle(bootMotion, 2000), 12000);
  };
  if (document.readyState === 'complete') startLate();
  else window.addEventListener('load', startLate, { once: true });
});

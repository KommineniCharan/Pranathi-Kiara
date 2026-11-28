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

function waitForGsap() {
  return new Promise((resolve) => {
    if (window.gsap && window.ScrollTrigger) return resolve();
    const t = setInterval(() => {
      if (window.gsap && window.ScrollTrigger) {
        clearInterval(t);
        resolve();
      }
    }, 20);
    setTimeout(() => {
      clearInterval(t);
      resolve();
    }, 3000);
  });
}

whenReady(async () => {
  initUI();
  initHeroSlider();
  initForms();
  initGallery();
  initAnalytics();
  initLocationMap();
  await waitForGsap();
  initSmoothScroll();
  initMotion();
  initWebGLHero();
});

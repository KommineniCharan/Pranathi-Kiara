export function initUI() {
  // Mobile navigation
  const header = document.getElementById('siteHeader');
  const navToggle = document.getElementById('navToggle');
  const primaryNav = document.getElementById('primaryNav');
  const headerOffset = document.querySelector('.site-header-offset');

  // Keep hero / content clear of the fixed header using measured height
  const syncHeaderOffset = () => {
    if (!header) return;
    const h = Math.ceil(header.getBoundingClientRect().height);
    if (h > 0) {
      document.documentElement.style.setProperty('--header-offset', `${h}px`);
      if (headerOffset) headerOffset.style.height = `${h}px`;
    }
  };

  syncHeaderOffset();
  window.addEventListener('resize', syncHeaderOffset, { passive: true });
  window.addEventListener('orientationchange', () => {
    window.setTimeout(syncHeaderOffset, 120);
  });
  if (document.fonts?.ready) {
    document.fonts.ready.then(syncHeaderOffset).catch(() => {});
  }

  const closeNav = () => {
    header?.classList.remove('is-nav-open');
    navToggle?.setAttribute('aria-expanded', 'false');
    navToggle?.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('nav-lock');
  };

  const openNav = () => {
    header?.classList.add('is-nav-open');
    navToggle?.setAttribute('aria-expanded', 'true');
    navToggle?.setAttribute('aria-label', 'Close menu');
    document.body.classList.add('nav-lock');
  };

  navToggle?.addEventListener('click', () => {
    if (header?.classList.contains('is-nav-open')) closeNav();
    else openNav();
  });

  primaryNav?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => closeNav());
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeNav();
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 992) closeNav();
    syncHeaderOffset();
  });

  // Close mobile nav on orientation change / outside tap
  document.addEventListener('pointerdown', (e) => {
    if (!header?.classList.contains('is-nav-open')) return;
    const t = e.target;
    if (t instanceof Node && (header.contains(t) || primaryNav?.contains(t))) return;
    closeNav();
  });

  // About section read more
  document.querySelectorAll('[data-story-more]').forEach((wrap) => {
    const toggle = wrap.querySelector('[data-story-more-toggle]');
    const panel = wrap.querySelector('.story__more-panel');
    const label = wrap.querySelector('[data-story-more-label]');
    if (!toggle || !panel) return;

    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      const next = !open;
      toggle.setAttribute('aria-expanded', String(next));
      panel.hidden = !next;
      if (label) label.textContent = next ? 'Read less' : 'Read more';
    });
  });

  // Construction progress tabs
  const buttons = document.querySelectorAll('[data-progress]');
  const panels = document.querySelectorAll('[data-progress-panel]');
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.progress;
      buttons.forEach((b) => b.classList.toggle('is-active', b === btn));
      panels.forEach((panel) => {
        panel.hidden = panel.dataset.progressPanel !== id;
      });
    });
  });

  // Why Kiara interactive advantages
  const whyRoot = document.querySelector('[data-why-kiara]');
  if (whyRoot) {
    const items = Array.from(whyRoot.querySelectorAll('[data-why-item]'));
    const images = Array.from(whyRoot.querySelectorAll('[data-why-image]'));
    const kicker = whyRoot.querySelector('[data-why-kicker]');

    const activate = (index) => {
      items.forEach((item, i) => {
        const on = i === index;
        item.classList.toggle('is-active', on);
        item.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      images.forEach((img, i) => {
        img.classList.toggle('is-active', i === index);
      });
      const active = items[index];
      if (kicker && active) {
        const title = active.querySelector('strong')?.textContent?.trim();
        if (title) kicker.textContent = title;
      }
    };

    items.forEach((item) => {
      const index = Number(item.dataset.whyItem);
      item.addEventListener('mouseenter', () => activate(index));
      item.addEventListener('focus', () => activate(index));
      item.addEventListener('click', () => activate(index));
    });
  }

  // Amenities full-viewport: hover/tap card swaps background image
  const amenitiesVista = document.querySelector('[data-amenities-vista]');
  if (amenitiesVista) {
    const items = Array.from(amenitiesVista.querySelectorAll('[data-amenity-item]'));
    const images = Array.from(amenitiesVista.querySelectorAll('[data-amenity-image]'));

    const activateAmenity = (index) => {
      items.forEach((item, i) => {
        const on = i === index;
        item.classList.toggle('is-active', on);
        item.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      images.forEach((img, i) => {
        img.classList.toggle('is-active', i === index);
      });
    };

    items.forEach((item) => {
      const index = Number(item.dataset.amenityItem);
      if (!Number.isFinite(index)) return;
      item.addEventListener('mouseenter', () => activateAmenity(index));
      item.addEventListener('focus', () => activateAmenity(index));
      item.addEventListener('click', () => activateAmenity(index));
    });
  }

  // Open Master Plan tab when nav/footer links to #masterplan
  const openMasterPlanTab = () => {
    const tab = document.getElementById('masterplanTab');
    if (!tab || typeof bootstrap === 'undefined') return;
    bootstrap.Tab.getOrCreateInstance(tab).show();
  };

  document.querySelectorAll('a[href="#masterplan"]').forEach((anchor) => {
    anchor.addEventListener('click', () => {
      openMasterPlanTab();
    });
  });

  if (window.location.hash === '#masterplan') {
    openMasterPlanTab();
  }
}

export function initAnalytics() {
  const id = document.body.dataset.ga4;
  if (!id) return;

  const load = () => {
    if (window.__gaLoaded) return;
    window.__gaLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
    document.head.appendChild(s);
    window.gtag('js', new Date());
    window.gtag('config', id, { anonymize_ip: true });
  };

  const onInteract = () => {
    load();
    window.removeEventListener('scroll', onInteract);
    window.removeEventListener('pointerdown', onInteract);
  };
  window.addEventListener('scroll', onInteract, { once: true, passive: true });
  window.addEventListener('pointerdown', onInteract, { once: true });
  if ('requestIdleCallback' in window) {
    requestIdleCallback(load, { timeout: 4000 });
  } else {
    setTimeout(load, 4000);
  }
}

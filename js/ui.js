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
    const id = btn.dataset.progress;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', btn.classList.contains('is-active') ? 'true' : 'false');
    btn.setAttribute('id', `progress-tab-${id}`);
    const panel = document.querySelector(`[data-progress-panel="${id}"]`);
    if (panel) {
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', `progress-tab-${id}`);
      btn.setAttribute('aria-controls', panel.id || `progress-panel-${id}`);
      if (!panel.id) panel.id = `progress-panel-${id}`;
    }
    btn.addEventListener('click', () => {
      buttons.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      panels.forEach((p) => {
        p.hidden = p.dataset.progressPanel !== id;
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
        const on = i === index;
        img.classList.toggle('is-active', on);
        // Decorative carousel frames only — never hide the interactive list buttons
        img.setAttribute('aria-hidden', on ? 'false' : 'true');
      });
      const active = items[index];
      if (kicker && active) {
        const title = active.querySelector('strong')?.textContent?.trim();
        if (title) kicker.textContent = title;
      }
    };

    {
      const initial = items.findIndex((item) => item.classList.contains('is-active'));
      activate(initial >= 0 ? initial : 0);
    }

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
        const on = i === index;
        img.classList.toggle('is-active', on);
        img.setAttribute('aria-hidden', on ? 'false' : 'true');
      });
    };

    {
      const initial = items.findIndex((item) => item.classList.contains('is-active'));
      activateAmenity(initial >= 0 ? initial : 0);
    }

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

/**
 * Analytics bootstrap.
 * GA4 G-Y6CH04XQFZ (and Ads/FB) are owned by GTM-N3BMFQ9 — do not inject a
 * second gtag/js for the same measurement ID (duplicate page_view).
 * Lead events are pushed to dataLayer / gtag when GTM has provided it.
 */
export function initAnalytics() {
  window.dataLayer = window.dataLayer || [];
}

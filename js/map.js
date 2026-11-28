let leafletLoader = null;
let leafletCssLoaded = false;

function loadLeafletCss() {
  if (leafletCssLoaded || document.querySelector('link[data-leaflet-css]')) {
    leafletCssLoaded = true;
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'vendor/leaflet/leaflet.css';
    link.setAttribute('data-leaflet-css', '1');
    link.onload = () => {
      leafletCssLoaded = true;
      resolve();
    };
    link.onerror = () => resolve();
    document.head.appendChild(link);
  });
}

function loadLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  if (leafletLoader) return leafletLoader;

  leafletLoader = loadLeafletCss().then(
    () =>
      new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'vendor/leaflet/leaflet.js';
        script.async = true;
        script.onload = () => {
          if (window.L) resolve(window.L);
          else reject(new Error('Leaflet failed to load'));
        };
        script.onerror = () => reject(new Error('Leaflet failed to load'));
        document.head.appendChild(script);
      }),
  );

  return leafletLoader;
}

function haversineKm(a, b) {
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function initLocationMap() {
  const facade = document.getElementById('mapFacade');
  const mapEl = document.getElementById('kiaraMap');
  const items = Array.from(document.querySelectorAll('.location-list__item[data-lat][data-lng]'));

  if (!facade || !mapEl) return;

  const project = {
    name: facade.dataset.projectName || 'Pranathi Kiara',
    lat: Number(facade.dataset.projectLat),
    lng: Number(facade.dataset.projectLng),
  };

  if (!Number.isFinite(project.lat) || !Number.isFinite(project.lng)) return;

  let map = null;
  let projectMarker = null;
  let placeMarker = null;
  let routeLine = null;
  let distanceLabel = null;
  let ready = false;
  let booting = null;

  function clearRoute() {
    if (!map) return;
    if (routeLine) {
      map.removeLayer(routeLine);
      routeLine = null;
    }
    if (placeMarker) {
      map.removeLayer(placeMarker);
      placeMarker = null;
    }
    if (distanceLabel) {
      map.removeLayer(distanceLabel);
      distanceLabel = null;
    }
    items.forEach((item) => item.classList.remove('is-active'));
  }

  function showProjectHome() {
    if (!map || !projectMarker) return;
    clearRoute();
    map.setView([project.lat, project.lng], 14, { animate: true });
    projectMarker.openPopup();
  }

  function showPlace(item) {
    if (!ready || !map) return;

    const lat = Number(item.dataset.lat);
    const lng = Number(item.dataset.lng);
    const name = item.dataset.placeName || item.textContent.trim();
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

    clearRoute();
    item.classList.add('is-active');

    const dest = { lat, lng };
    const km = haversineKm(project, dest);
    const distanceText = km < 10 ? `${km.toFixed(1)} km` : `${Math.round(km)} km`;

    routeLine = window.L.polyline(
      [
        [project.lat, project.lng],
        [dest.lat, dest.lng],
      ],
      {
        color: '#b89b5e',
        weight: 3,
        opacity: 0.95,
        dashArray: '8 10',
        lineCap: 'round',
      },
    ).addTo(map);

    placeMarker = window.L.circleMarker([dest.lat, dest.lng], {
      radius: 9,
      color: '#0f100d',
      weight: 2,
      fillColor: '#b89b5e',
      fillOpacity: 1,
    })
      .addTo(map)
      .bindPopup(`<strong>${name}</strong><br>${distanceText} from Kiara`)
      .openPopup();

    const mid = {
      lat: (project.lat + dest.lat) / 2,
      lng: (project.lng + dest.lng) / 2,
    };

    distanceLabel = window.L.marker([mid.lat, mid.lng], {
      interactive: false,
      icon: window.L.divIcon({
        className: 'kiara-map-distance',
        html: `<span>${distanceText}</span>`,
        iconSize: [72, 28],
        iconAnchor: [36, 14],
      }),
    }).addTo(map);

    map.fitBounds(routeLine.getBounds(), {
      padding: [48, 48],
      maxZoom: 14,
      animate: true,
      duration: 0.75,
    });
  }

  function bootMap() {
    if (ready) return Promise.resolve();
    if (booting) return booting;

    booting = (async () => {
      try {
        const L = await loadLeaflet();

        map = L.map(mapEl, {
          scrollWheelZoom: false,
          zoomControl: true,
        }).setView([project.lat, project.lng], 14);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
          subdomains: 'abc',
          maxZoom: 19,
          crossOrigin: true,
        }).addTo(map);

        projectMarker = L.circleMarker([project.lat, project.lng], {
          radius: 11,
          color: '#fff',
          weight: 3,
          fillColor: '#8b1e1e',
          fillOpacity: 1,
        })
          .addTo(map)
          .bindPopup(`<strong>${project.name}</strong><br>Tellapur, Hyderabad`);

        ready = true;
        requestAnimationFrame(() => {
          map.invalidateSize();
          projectMarker.openPopup();
        });
      } catch (err) {
        console.error(err);
        booting = null;
      }
    })();

    return booting;
  }

  items.forEach((item) => {
    item.addEventListener('mouseenter', async () => {
      await bootMap();
      showPlace(item);
    });
    item.addEventListener('focus', async () => {
      await bootMap();
      showPlace(item);
    });
    item.addEventListener('click', async () => {
      await bootMap();
      showPlace(item);
    });
    item.addEventListener('mouseleave', () => {
      // Keep the last hovered route visible for context
    });
  });

  document.querySelectorAll('[data-bs-toggle="tab"]').forEach((tab) => {
    tab.addEventListener('shown.bs.tab', () => {
      if (ready && map) {
        map.invalidateSize();
        if (!placeMarker) showProjectHome();
      }
    });
  });

  // Boot when the map section enters the viewport (or on place interaction above)
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          bootMap().then(() => {
            if (ready && map) map.invalidateSize();
          });
          io.disconnect();
        });
      },
      { rootMargin: '200px 0px', threshold: 0.05 },
    );
    io.observe(facade);
  } else {
    bootMap();
  }
}
